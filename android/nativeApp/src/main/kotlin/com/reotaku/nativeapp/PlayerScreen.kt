package com.reotaku.nativeapp

import android.app.Activity
import android.content.pm.ActivityInfo
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.BaseDataSource
import androidx.media3.datasource.DataSource
import androidx.media3.datasource.DataSpec
import androidx.media3.datasource.DefaultDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.ui.PlayerView
import com.reotaku.app.AnimexSource
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import java.io.EOFException
import java.io.IOException
import java.io.InputStream

@androidx.annotation.OptIn(UnstableApi::class)
private class PlaybackDataSource(private val fallback: DataSource) : BaseDataSource(true) {
    private var servingRelay = false
    private var current: Uri? = null
    private var relay: InputStream? = null
    private var relayStarted = false
    private var remaining = C.LENGTH_UNSET.toLong()
    override fun open(dataSpec: DataSpec): Long {
        val uri = dataSpec.uri
        servingRelay = uri.scheme == "https" && uri.host == Uri.parse(AnimexSource.LOCAL_ORIGIN).host && uri.path == "/api/hls"
        if (!servingRelay) return fallback.open(dataSpec)
        current = uri
        transferInitializing(dataSpec)
        val response = AnimexSource.relay(uri)
        if (response.status !in 200..299) {
            response.body.close()
            throw IOException("Playback relay HTTP " + response.status)
        }
        relay = response.body
        var skip = dataSpec.position
        try {
            while (skip > 0) {
                val step = response.body.skip(skip)
                if (step > 0) skip -= step
                else if (response.body.read() == -1) throw EOFException()
                else skip--
            }
        } catch (error: IOException) {
            response.body.close()
            relay = null
            throw error
        }
        remaining = dataSpec.length
        relayStarted = true
        transferStarted(dataSpec)
        return remaining
    }
    override fun read(buffer: ByteArray, offset: Int, length: Int): Int {
        if (!servingRelay) return fallback.read(buffer, offset, length)
        if (length == 0) return 0
        if (remaining == 0L) return C.RESULT_END_OF_INPUT
        val count = if (remaining == C.LENGTH_UNSET.toLong()) length else minOf(remaining, length.toLong()).toInt()
        val read = relay?.read(buffer, offset, count) ?: C.RESULT_END_OF_INPUT
        if (read > 0) {
            if (remaining != C.LENGTH_UNSET.toLong()) remaining -= read
            bytesTransferred(read)
        }
        return read
    }
    override fun getUri(): Uri? = if (servingRelay) current else fallback.uri
    override fun close() {
        if (!servingRelay) { fallback.close(); return }
        try { relay?.close() }
        finally {
            relay = null
            current = null
            if (relayStarted) { relayStarted = false; transferEnded() }
        }
    }
}

@androidx.annotation.OptIn(UnstableApi::class)
@Composable internal fun PlayerScreen(model: ReotakuModel, watch: Watch) {
    val context = LocalContext.current
    val owner = LocalLifecycleOwner.current
    val player = remember {
        val system = DefaultDataSource.Factory(context.applicationContext)
        val factory = DataSource.Factory { PlaybackDataSource(system.createDataSource()) }
        ExoPlayer.Builder(context).setMediaSourceFactory(DefaultMediaSourceFactory(factory)).build().apply {
            setAudioAttributes(AudioAttributes.DEFAULT, true)
            setHandleAudioBecomingNoisy(true)
        }
    }
    var source by remember { mutableStateOf<Stream?>(null) }
    var retry by remember { mutableIntStateOf(0) }
    var error by remember { mutableStateOf(false) }
    var ready by remember { mutableStateOf(false) }
    var playing by remember { mutableStateOf(false) }
    var full by remember { mutableStateOf(false) }
    var position by remember { mutableLongStateOf(0L) }
    var tracks by remember { mutableStateOf(false) }
    val sample = BuildConfig.DEBUG && watch.anime.id == 0
    val previous = remember(watch) { model.history.firstOrNull {
        it.watch.anime.id == watch.anime.id && it.watch.episode == watch.episode && it.watch.dub == watch.dub
    }?.takeIf { it.position < it.duration - 8000 }?.position ?: 0L }

    DisposableEffect(player, owner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_STOP) {
                player.pause()
                if (!sample) model.record(watch, player.currentPosition, player.duration)
            }
        }
        val listener = object : Player.Listener {
            override fun onPlayerError(errorCause: PlaybackException) {
                if(BuildConfig.DEBUG) android.util.Log.w("ReotakuPlayback", "Media3 error " + errorCause.errorCodeName)
                error = true
                ready = false
            }
            override fun onIsPlayingChanged(isPlaying: Boolean) {
                playing = isPlaying
                if(BuildConfig.DEBUG && isPlaying) android.util.Log.i("ReotakuPlayback", "Playing episode " + watch.episode + " titleId=" + watch.anime.id)
            }
            override fun onPlaybackStateChanged(playbackState: Int) { ready = playbackState == Player.STATE_READY || playbackState == Player.STATE_ENDED }
        }
        owner.lifecycle.addObserver(observer)
        player.addListener(listener)
        onDispose {
            if (!sample) model.record(watch, player.currentPosition, player.duration)
            owner.lifecycle.removeObserver(observer)
            player.removeListener(listener)
            player.release()
        }
    }
    LaunchedEffect(retry) {
        player.stop()
        error = false
        ready = false
        try {
            val resolved = if(sample) Stream(Uri.parse("asset:///sub/master.m3u8")) else resolveStream(watch, model.custom)
            source = resolved
            val selected = model.subtitles
            val captions = resolved.captions.map { caption ->
                MediaItem.SubtitleConfiguration.Builder(caption.uri)
                    .setMimeType(MimeTypes.TEXT_VTT).setLanguage(caption.language).setLabel(caption.label)
                    .setSelectionFlags(if(caption.language.startsWith(selected)) C.SELECTION_FLAG_DEFAULT else 0).build()
            }
            val start = if(retry == 0) previous else position
            player.setMediaItem(MediaItem.Builder().setUri(resolved.uri).setMimeType(MimeTypes.APPLICATION_M3U8)
                .setSubtitleConfigurations(captions).build(), start)
            player.trackSelectionParameters = player.trackSelectionParameters.buildUpon()
                .setPreferredTextLanguage(selected)
                .setTrackTypeDisabled(C.TRACK_TYPE_TEXT, selected.isEmpty()).build()
            player.prepare()
            player.playWhenReady = true
        } catch (cancel: CancellationException) { throw cancel }
        catch (_: Exception) { error = true }
    }
    LaunchedEffect(player) {
        var lastSaved = -1L
        while (true) {
            delay(500)
            if (player.playbackState == Player.STATE_READY || player.playbackState == Player.STATE_ENDED) {
                position = player.currentPosition
                if (!sample && position / 5000 != lastSaved) {
                    lastSaved = position / 5000
                    model.record(watch, position, player.duration)
                }
            }
        }
    }
    val activity = context as? Activity
    DisposableEffect(full, activity) {
        val window = activity?.window
        val insets = if (window != null) androidx.core.view.WindowCompat.getInsetsController(window, window.decorView) else null
        if (full) {
            activity?.requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
            insets?.hide(androidx.core.view.WindowInsetsCompat.Type.systemBars())
        }
        onDispose {
            if(full) {
                activity?.requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
                insets?.show(androidx.core.view.WindowInsetsCompat.Type.systemBars())
            }
        }
    }
    BackHandler(full) { full = false }

    Column(Modifier.fillMaxSize().then(if(full) Modifier else Modifier.statusBarsPadding().navigationBarsPadding())) {
        if (!full) Row(Modifier.fillMaxWidth().padding(horizontal=8.dp,vertical=5.dp),verticalAlignment=Alignment.CenterVertically) {
            IconButton(model::closePlayer){Icon(Icons.AutoMirrored.Filled.ArrowBack,t("Atrás","Back"))}
            Text(watch.anime.name,Modifier.weight(1f),fontSize=17.sp,fontWeight=FontWeight.Bold,maxLines=1)
            IconButton({tracks=true}){Icon(Icons.Default.Settings,t("Controles del vídeo","Video settings"))}
        }
        Box(if(full)Modifier.fillMaxSize().background(Night)else Modifier.fillMaxWidth().aspectRatio(16f/9f).background(Night)) {
            AndroidView(factory={ contextForView ->
                PlayerView(contextForView).apply {
                    this.player = player
                    setShowNextButton(false)
                    setShowPreviousButton(false)
                    setFullscreenButtonClickListener { full = it }
                }
            },update={ it.setFullscreenButtonState(full); it.keepScreenOn = playing },modifier=Modifier.fillMaxSize())
            if (error || !ready) Box(Modifier.align(Alignment.Center).padding(8.dp)) {
                PageState(!error,error,t("No se pudo reproducir el vídeo.","Couldn’t play this video.")){retry++}
            }
        }
        if (!full) Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(Gutter)) {
            Text(t("Episodio","Episode")+" "+watch.episode,fontSize=26.sp,fontWeight=FontWeight.Black)
            if(source?.fallback==true)Text(t("El doblaje no está disponible. Se reproduce el audio original.","Dub unavailable. Playing original audio."),Modifier.padding(top=6.dp),color=Quiet)
            Row(Modifier.padding(vertical=10.dp),horizontalArrangement=Arrangement.spacedBy(8.dp)){
                if(!sample){
                    FilterChip(!watch.dub,{model.play(watch.copy(dub=false))},{Text("SUB")})
                    FilterChip(watch.dub,{model.play(watch.copy(dub=true))},{Text("DUB")})
                }
                val skip = source?.introEnd
                if(skip!=null && position<skip)OutlinedButton({player.seekTo(skip)}){Text(t("Saltar intro","Skip opening"))}
            }
            if (!sample) Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.SpaceBetween){
                TextButton({model.play(watch.copy(episode=watch.episode-1))},enabled=watch.episode>1){Text(t("Anterior","Previous"))}
                TextButton({model.play(watch.copy(episode=watch.episode+1))},enabled=watch.episode<watch.anime.aired){Text(t("Siguiente","Next"))}
            }
        }
    }
    if(tracks)AlertDialog(onDismissRequest={tracks=false},title={Text(t("Velocidad y subtítulos","Speed and subtitles"))},text={
        Column {
            Row(horizontalArrangement=Arrangement.spacedBy(8.dp)){
                listOf(1f,1.25f,1.5f,2f).forEach{value->
                    TextButton({player.setPlaybackSpeed(value)}){Text(value.toString()+"×")}
                }
            }
            val isEnabled = C.TRACK_TYPE_TEXT !in player.trackSelectionParameters.disabledTrackTypes
            TextButton({
                val current = C.TRACK_TYPE_TEXT !in player.trackSelectionParameters.disabledTrackTypes
                player.trackSelectionParameters=player.trackSelectionParameters.buildUpon().setTrackTypeDisabled(C.TRACK_TYPE_TEXT,current).build()
                tracks=false
            }){Text(if(isEnabled)t("Apagar subtítulos","Turn subtitles off")else t("Activar subtítulos","Turn subtitles on"))}
        }
    },confirmButton={TextButton({tracks=false}){Text(t("Cerrar","Close"))}})
}
