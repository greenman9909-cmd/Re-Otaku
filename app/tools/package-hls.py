"""Build a publishable RE:OTAKU VOD episode from a local media file."""
import argparse
from fractions import Fraction
import json
from pathlib import Path
import re
import subprocess
import tempfile
import time


def run(*args, **kwargs):
    return subprocess.run(args, check=True, **kwargs)


def inspect(path):
    result = run("ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path),
                 capture_output=True, text=True)
    return json.loads(result.stdout)["streams"]


def rendition_bitrate(height, fps, profile):
    if profile == "clarity":
        rate = 650 if height <= 360 else 2400 if height <= 720 else 4500
        return round(rate * (1.35 if fps > 30 else 1))
    return 450 if height <= 360 else 1400 if height <= 720 else 2650


def package(source, destination, captions, segment, preset, profile):
    streams = inspect(source)
    video = next((s for s in streams if s["codec_type"] == "video"
                  and not s.get("disposition", {}).get("attached_pic")), None)
    if not video:
        raise ValueError("The input must contain a video stream.")
    audio = next((s for s in streams if s["codec_type"] == "audio"), None)
    reported_rate = video.get("avg_frame_rate", "0/1")
    fps = float(Fraction(reported_rate)) if reported_rate != "0/0" else 0
    rotation = next((s["rotation"] for s in video.get("side_data_list", []) if "rotation" in s), 0)
    native_height = (video["width"] if rotation % 180 else video["height"]) & ~1
    if native_height < 2:
        raise ValueError("The input has invalid video dimensions.")
    top = min(native_height, 1080)
    heights = [height for height in (360, 720) if height < top] + [top]
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists():
        raise FileExistsError(f"Choose a new episode folder: {destination}")

    started = time.perf_counter()
    with tempfile.TemporaryDirectory(prefix=".reotaku-", dir=destination.parent) as folder:
        stage = Path(folder)
        scaled = [f"[v{i}]" for i in range(len(heights))]
        def scale(height):
            return f"scale=w='max(2,trunc(oh*dar/2)*2)':h={height},setsar=1"
        if len(heights) == 1:
            graph = f"[0:{video['index']}]{scale(top)}[v0]"
        else:
            graph = f"[0:{video['index']}]split={len(heights)}" + "".join(f"[in{i}]" for i in range(len(heights)))
            graph += "".join(f";[in{i}]{scale(height)}[v{i}]" for i, height in enumerate(heights))
        encode = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", "-i", str(source),
                  "-filter_complex_threads", "2", "-filter_complex", graph]
        variants = []
        for i, (height, stream) in enumerate(zip(heights, scaled)):
            bitrate = rendition_bitrate(height, fps, profile)
            encode += ["-map", stream]
            if audio:
                encode += ["-map", f"0:{audio['index']}"]
            encode += [f"-b:v:{i}", f"{bitrate}k", f"-maxrate:v:{i}", f"{round(bitrate * 1.35)}k",
                       f"-bufsize:v:{i}", f"{bitrate * 2}k", f"-threads:v:{i}", "2"]
            variants.append(f"v:{i}" + (f",a:{i}" if audio else ""))
        encode += ["-c:v", "libx264", "-preset", preset, "-pix_fmt", "yuv420p",
                   "-fps_mode", "passthrough",
                   "-sc_threshold", "0", "-flags", "+cgop", "-force_key_frames",
                   f"expr:gte(t,n_forced*{segment})"]
        if audio:
            encode += ["-c:a", "aac", "-ac", "2", "-ar", "48000", "-b:a", "96k"]
        encode += ["-f", "hls", "-hls_time", str(segment), "-hls_playlist_type", "vod",
                   "-hls_segment_type", "fmp4", "-hls_flags", "independent_segments+temp_file",
                   "-hls_fmp4_init_filename", "init_%v.mp4", "-master_pl_name", "master.m3u8",
                   "-hls_segment_filename", "v%v/part-%05d.m4s", "-var_stream_map", " ".join(variants), "v%v/index.m3u8"]
        run(*encode, cwd=stage)

        tracks = []
        for language, filename in captions.items():
            target = f"captions-{language}.vtt"
            run("ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", "-i", str(filename),
                "-map", "0:s:0", "-c:s", "webvtt", target, cwd=stage)
            tracks.append({"lang": language, "label": language, "url": target})
        (stage / "source.json").write_text(
            json.dumps({"version": 1, "kind": "hls", "url": "master.m3u8", "subtitles": tracks}, indent=2) + "\n",
            encoding="utf-8",
        )
        if not (stage / "master.m3u8").is_file():
            raise RuntimeError("The encoder produced no master playlist.")
        stage.rename(destination)
    print(json.dumps({"folder": str(destination), "heights": heights, "subtitleTracks": len(tracks),
                      "sourceFps": round(fps, 3) if fps else None, "profile": profile,
                      "encodeSeconds": round(time.perf_counter() - started, 2)}))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path, help="A new folder for this episode and audio version")
    parser.add_argument("--segment", type=int, choices=range(2, 7), default=4)
    parser.add_argument("--preset", choices=("ultrafast", "veryfast", "fast", "medium", "slow"), default="fast")
    parser.add_argument("--profile", choices=("balanced", "clarity"), default="balanced")
    parser.add_argument("--subtitle", nargs=2, action="append", default=[], metavar=("LANG", "FILE"))
    args = parser.parse_args()
    captions = {}
    for language, filename in args.subtitle:
        language = language.lower()
        if not re.fullmatch("[a-z]{2,3}", language) or language in captions:
            parser.error("Use a unique 2- or 3-letter language code for each subtitle.")
        captions[language] = Path(filename).resolve(strict=True)
    package(args.input.resolve(strict=True), args.output.resolve(), captions, args.segment, args.preset, args.profile)


if __name__ == "__main__":
    main()
