//! Small Rust/WASM metadata matcher for external subtitle lookup.
//! Fetching remains in Android (the platform HTTP client); never embed provider credentials here.
use std::cell::RefCell;
const MAX_TEXT: usize = 2048;
thread_local! { static TEXT: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) }; }

#[unsafe(no_mangle)]
pub extern "C" fn subtitle_text_reserve(length: usize) -> *mut u8 {
    if length == 0 || length > MAX_TEXT { return std::ptr::null_mut(); }
    TEXT.with_borrow_mut(|buf| {
        buf.resize(length, 0);
        buf.as_mut_ptr()
    })
}

fn input_string(length: usize) -> Option<String> {
    if length == 0 || length > MAX_TEXT { return None; }
    TEXT.with_borrow(|buf| {
        (buf.len() == length).then(|| std::str::from_utf8(buf).ok().map(str::to_owned)).flatten()
    })
}

fn prefixed_number(text: &str, prefix: &str, max: u32) -> Option<u32> {
    text.match_indices(prefix).find_map(|(index, _)| {
        if text[..index].ends_with(char::is_alphanumeric) {
            return None;
        }
        let rest = text[index + prefix.len()..].trim_start_matches([' ', '-', '_', '.', ':', '#']);
        number_at_start(rest, max)
    })
}

fn number_at_start(text: &str, max: u32) -> Option<u32> {
    let end = text.bytes().take_while(u8::is_ascii_digit).count();
    let number = text[..end].parse::<u32>().ok()?;
    (1..=max).contains(&number).then_some(number)
}

fn prefixed_season_number(text: &str, prefix: &str, max: u32) -> Option<u32> {
    text.match_indices(prefix).find_map(|(index, _)| {
        if text[..index].ends_with(char::is_alphanumeric) {
            return None;
        }
        let rest = text[index + prefix.len()..].trim_start_matches([' ', '-', '_', '.', ':', '#']);
        let end = rest.bytes().take_while(u8::is_ascii_digit).count();
        let number = rest[..end].parse::<u32>().ok()?;
        (number <= max).then_some(number)
    })
}

pub(crate) fn season_hint(text: &str) -> Option<u32> {
    let s = text.to_lowercase();
    for word in ["season", "temporada", "saison", "series"] {
        if let Some(n) = prefixed_season_number(&s, word, 99) { return Some(n); }
        if let Some(pos) = s.find(word) {
            let prev = s[..pos].split_whitespace().last().unwrap_or("");
            let digits: String = prev.chars().take_while(char::is_ascii_digit).collect();
            if let Ok(n) = digits.parse::<u32>() {
                if (0..100).contains(&n) { return Some(n); }
            }
        }
    }
    // Handles S02E01 and S2E1, but not unrelated title letters/digits.
    let b = s.as_bytes();
    for i in 0..b.len() {
        if b[i] != b's' || (i > 0 && b[i-1].is_ascii_alphanumeric()) { continue; }
        let mut j = i + 1;
        while j < b.len() && b[j].is_ascii_digit() && j <= i + 2 { j += 1; }
        if j > i + 1 && j < b.len() && b[j] == b'e' {
            if let Ok(n) = s[i+1..j].parse::<u32>() {
                if (0..100).contains(&n) { return Some(n); }
            }
        }
    }
    if let Some(pos) = s.find('第') {
        let tail = &s[pos + '第'.len_utf8()..];
        let digits: String = tail.chars().take_while(char::is_ascii_digit).collect();
        if tail[digits.len()..].starts_with('期') {
            if let Ok(n) = digits.parse::<u32>() { return Some(n); }
        }
    }
    None
}

fn delimited_episode_number(text: &str) -> Option<u32> {
    // Anime subtitle releases often use "Show - 1122 [1080p]" rather than
    // an explicit "Episode 1122" or "E1122" marker. Accept a number after
    // a title separator only when the following character is not alphanumeric,
    // so a resolution suffix such as "- 1080p" is never mistaken for an episode.
    for marker in [" - ", " – ", " — "] {
        let mut matches: Vec<_> = text.match_indices(marker).collect();
        matches.reverse();
        for (index, _) in matches {
            let rest = text[index + marker.len()..].trim_start();
            let Some(number) = number_at_start(rest, 9999) else { continue };
            let digits = rest.bytes().take_while(u8::is_ascii_digit).count();
            if !rest[digits..].chars().next().is_some_and(char::is_alphanumeric) {
                return Some(number);
            }
        }
    }
    None
}

fn episode_hint(text: &str) -> Option<u32> {
    let s = text.to_ascii_lowercase();
    for marker in ["episode", "episodio", "ep.", "ep ", "ep_", "ep-"] {
        if let Some(n) = prefixed_number(&s, marker, 9999) { return Some(n); }
    }
    if let Some(n) = delimited_episode_number(&s) { return Some(n); }
    let b = s.as_bytes();
    for i in 0..b.len() {
        if b[i] != b'e' || (i > 0 && b[i-1].is_ascii_alphabetic()) { continue; }
        if let Some(n) = number_at_start(&s[i + 1..], 9999) {
            return Some(n);
        }
    }
    None
}

pub(crate) fn release_score_mapped(
    name: &str,
    tvdb_season: u32,
    tvdb_episode: u32,
    local_season: u32,
    local_episode: u32,
    absolute_episode: u32,
) -> i32 {
    if tvdb_season > 99 || tvdb_episode == 0 { return -1000; }
    let found_season = season_hint(name);
    let found_episode = episode_hint(name);

    // Anime metadata can describe the same episode in three valid ways:
    // AniList's local season/episode, TVDB's season/episode, or an absolute
    // episode number. Accept all supplied representations, but reject a
    // conflicting season or episode instead of silently choosing a nearby file.
    if found_season.is_some_and(|n| n != tvdb_season && n != local_season) {
        return -1000;
    }
    if found_episode.is_some_and(|n| {
        n != tvdb_episode && n != local_episode && n != absolute_episode
    }) {
        return -1000;
    }
    // A TVDB Specials episode can share its AniList-local number with a normal
    // main-series episode. Require S00 + the TVDB episode, or a unique absolute number.
    if tvdb_season == 0 {
        let special_match = found_season == Some(0) && found_episode == Some(tvdb_episode);
        let absolute_match = absolute_episode > 0 && found_episode == Some(absolute_episode);
        if !special_match && !absolute_match { return -1000; }
    }
    10 + if found_season.is_some() { 40 } else { 0 }
       + if found_episode.is_some() { 50 } else { 0 }
}

pub(crate) fn release_score(name: &str, season: u32, episode: u32) -> i32 {
    if season == 0 { return -1000; }
    release_score_mapped(name, season, episode, 0, episode, 0)
}

#[unsafe(no_mangle)]
pub extern "C" fn subtitle_detect_season(length: usize) -> u32 {
    input_string(length).and_then(|s| season_hint(&s)).unwrap_or(0)
}

#[unsafe(no_mangle)]
pub extern "C" fn subtitle_release_score(length: usize, season: u32, episode: u32) -> i32 {
    input_string(length).map_or(-1000, |s| release_score(&s, season, episode))
}

#[unsafe(no_mangle)]
pub extern "C" fn subtitle_release_score_mapped(
    length: usize,
    tvdb_season: u32,
    tvdb_episode: u32,
    local_season: u32,
    local_episode: u32,
    absolute_episode: u32,
) -> i32 {
    input_string(length).map_or(-1000, |s| {
        release_score_mapped(
            &s, tvdb_season, tvdb_episode, local_season, local_episode, absolute_episode,
        )
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn season_two_titles() {
        assert_eq!(season_hint("Aoashi 2nd Season"), Some(2));
        assert_eq!(season_hint("Aoashi Season 2"), Some(2));
        assert_eq!(season_hint("Aoashi - Temporada 2"), Some(2));
        assert_eq!(season_hint("Aoashi.S02E01.1080p"), Some(2));
        assert_eq!(season_hint("アオアシ 第2期"), Some(2));
        assert_eq!(season_hint("Aoashi"), None);
    }
    #[test]
    fn rejects_another_season_or_episode() {
        assert_eq!(release_score("Aoashi.S01E01.1080p", 2, 1), -1000);
        assert_eq!(release_score("Aoashi.S02E02.1080p", 2, 1), -1000);
        assert_eq!(release_score("Aoashi.S02E01.1080p", 2, 1), 100);
        assert_eq!(release_score("Aoashi", 2, 1), 10);
    }

    #[test]
    fn validates_absolute_episode_numbers_without_truncation() {
        assert_eq!(release_score("One Piece - Episode 1122.srt", 1, 1122), 60);
        assert_eq!(release_score("One Piece - E1123.srt", 1, 1122), -1000);
        assert_eq!(episode_hint("episodio 231"), Some(231));
        assert_eq!(episode_hint("Episode 10000"), None);
        assert_eq!(episode_hint("Episode 0"), None);
        assert_eq!(episode_hint("misepisode 50"), None);
    }

    #[test]
    fn recognizes_dash_delimited_absolute_episode_numbers() {
        assert_eq!(episode_hint("One Piece - 1122"), Some(1122));
        assert_eq!(episode_hint("One Piece - 1122 [1080p].srt"), Some(1122));
        assert_eq!(episode_hint("One Piece - 1122.1080p.WEB-DL.srt"), Some(1122));
        assert_eq!(release_score("One Piece - 1122 [1080p].srt", 1, 1122), 60);
        assert_eq!(release_score("One Piece - 1123 [1080p].srt", 1, 1122), -1000);
        assert_eq!(episode_hint("One Piece - 1080p WEB-DL"), None);
        assert_eq!(episode_hint("The Final Season Part 2 - 1080p"), None);
    }

    #[test]
    fn split_cour_labels_are_not_mistaken_for_tv_seasons() {
        // Part/cour numbers are not TV season numbers. AniZip's per-episode season mapping
        // remains authoritative for split-cour shows such as The Final Season Part 2.
        assert_eq!(season_hint("Attack on Titan The Final Season Part 2"), None);
        assert_eq!(season_hint("Bleach Thousand-Year Blood War Cour 2"), None);
        assert_eq!(season_hint("Bleach Thousand-Year Blood War Season 2"), Some(2));
        assert_eq!(episode_hint("Bleach TYBW Part 2 Episode 14 1080p"), Some(14));
        assert_eq!(release_score("Bleach TYBW Part 2 Episode 14.srt", 4, 14), 60);
        assert_eq!(release_score("Bleach TYBW Part 2 Episode 13.srt", 4, 14), -1000);
    }

    #[test]
    fn season_zero_is_a_valid_specials_season() {
        assert_eq!(season_hint("One Piece S00E06.srt"), Some(0));
        assert_eq!(season_hint("One Piece Season 0 Episode 6"), Some(0));
        assert_eq!(release_score_mapped("One Piece S00E06.srt", 0, 6, 0, 103, 0), 100);
        assert_eq!(release_score_mapped("One Piece - 103 [1080p].srt", 0, 6, 0, 103, 0), -1000);
        assert_eq!(release_score_mapped("One Piece S01E06.srt", 0, 6, 0, 103, 0), -1000);
        assert_eq!(release_score_mapped("One Piece S00E07.srt", 0, 6, 0, 103, 0), -1000);
        assert_eq!(release_score_mapped("One Piece - 6 [1080p].srt", 0, 6, 0, 103, 0), -1000);
        assert_eq!(release_score_mapped("One Piece S00E39.srt", 0, 39, 0, 590, 590), 100);
        assert_eq!(release_score_mapped("One Piece - 590 [1080p].srt", 0, 39, 0, 590, 590), 60);
    }

    #[test]
    fn specials_do_not_match_ambiguous_local_main_series_numbers() {
        assert_eq!(release_score_mapped("One Piece S00E27.srt", 0, 27, 0, 0, 0), 100);
        assert_eq!(release_score_mapped("One Piece S01E27.srt", 0, 27, 0, 0, 0), -1000);
        assert_eq!(release_score_mapped("One Piece - 27 [1080p].srt", 0, 27, 0, 0, 0), -1000);
        assert_eq!(release_score_mapped("Naruto Shippuden S00E05.srt", 0, 5, 0, 0, 0), 100);
        assert_eq!(release_score_mapped("Naruto Shippuden - 5 [1080p].srt", 0, 5, 0, 0, 0), -1000);
    }

    #[test]
    fn accepts_local_tvdb_and_absolute_episode_numbering() {
        // Aoashi S2 E1: AniList-local and TVDB numbering happen to agree.
        assert_eq!(release_score_mapped("Aoashi.S02E01.1080p.srt", 2, 1, 2, 1, 25), 100);
        assert_eq!(release_score_mapped("Aoashi - 25 [1080p].srt", 2, 1, 2, 1, 25), 60);
        assert_eq!(release_score_mapped("Aoashi.S01E01.1080p.srt", 2, 1, 2, 1, 25), -1000);

        // Attack on Titan Final Season Part 2 E1 is TVDB S4 E17 / absolute E76.
        assert_eq!(release_score_mapped("Attack on Titan S04E17.srt", 4, 17, 0, 1, 76), 100);
        assert_eq!(release_score_mapped("Attack on Titan - 76 [1080p].srt", 4, 17, 0, 1, 76), 60);
        assert_eq!(release_score_mapped("Attack on Titan S04E16.srt", 4, 17, 0, 1, 76), -1000);

        // Bleach TYBW Separation E1 is TVDB S17 E14 / absolute E380.
        assert_eq!(release_score_mapped("Bleach S17E14.srt", 17, 14, 2, 1, 380), 100);
        assert_eq!(release_score_mapped("Bleach S02E01.srt", 17, 14, 2, 1, 380), 100);
        assert_eq!(release_score_mapped("Bleach - 380 [1080p].srt", 17, 14, 2, 1, 380), 60);
        assert_eq!(release_score_mapped("Bleach S17E13.srt", 17, 14, 2, 1, 380), -1000);
        assert_eq!(release_score_mapped("Bleach S02E02.srt", 17, 14, 2, 1, 380), -1000);

        // One Piece AniList E1122 is TVDB S22 E37 / absolute E1122.
        assert_eq!(release_score_mapped("One Piece - 1122 [1080p].srt", 22, 37, 0, 1122, 1122), 60);
        assert_eq!(release_score_mapped("One Piece S22E37.srt", 22, 37, 0, 1122, 1122), 100);
        assert_eq!(release_score_mapped("One Piece - 1123 [1080p].srt", 22, 37, 0, 1122, 1122), -1000);
        assert_eq!(release_score_mapped("One Piece S22E36.srt", 22, 37, 0, 1122, 1122), -1000);
        assert_eq!(release_score_mapped("One Piece - 1080p WEB-DL", 22, 37, 0, 1122, 1122), 10);

        // Naruto Shippuden E54 is TVDB S3 E1 / absolute E54.
        assert_eq!(release_score_mapped("Naruto Shippuden S03E01.srt", 3, 1, 0, 54, 54), 100);
        assert_eq!(release_score_mapped("Naruto Shippuden - 54.srt", 3, 1, 0, 54, 54), 60);
        assert_eq!(release_score_mapped("Naruto Shippuden S02E54.srt", 3, 1, 0, 54, 54), -1000);
    }
}
