package com.reotaku.nativeapp

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import coil.compose.AsyncImage

internal val Night = Color(0xFF090A0D)
internal val Panel = Color(0xFF17191F)
internal val Ink = Color(0xFFF6F4F2)
internal val Quiet = Color(0xFFB8B9C1)
internal val Accent = Color(0xFFFFD1B9)
internal val Gutter = 20.dp
internal val Card = RoundedCornerShape(16.dp)
internal val Language = staticCompositionLocalOf { "es" }
private val UiStrings = staticCompositionLocalOf<Map<String, List<String>>> { emptyMap() }
private val LanguageColumns = listOf("es", "en", "ja", "pt", "fr", "it", "de")

@Composable internal fun t(es: String, en: String): String {
    val language = Language.current
    if (language == "es") return es
    if (language == "en") return en
    return UiStrings.current[es]?.getOrNull(LanguageColumns.indexOf(language)) ?: en
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
        )
        val translations = resources.openRawResource(R.raw.ui_strings).bufferedReader().useLines { lines ->
            lines.map { it.split('|') }.associateBy { it.first() }
        }
        setContent {
            val model:ReotakuModel=viewModel()
            MaterialTheme(colorScheme=darkColorScheme(primary=Ink,onPrimary=Night,background=Night,onBackground=Ink,surface=Panel,onSurface=Ink,onSurfaceVariant=Quiet)) {
                CompositionLocalProvider(Language provides model.language, UiStrings provides translations){ Reotaku(model) }
            }
        }
    }
}

@Composable private fun Reotaku(model:ReotakuModel) {
    LaunchedEffect(Unit){if(model.setup==Setup.Complete)model.refresh()}
    BackHandler(model.watch!=null || model.detail!=null || model.settings || model.account || model.setup in listOf(Setup.Language,Setup.Profile)){
        when {
            model.watch!=null -> model.closePlayer()
            model.settings -> model.settings=false
            model.account -> model.account=false
            model.detail!=null -> model.closeDetail()
            model.setup==Setup.Profile -> model.setup=Setup.Language
            else -> model.setup=Setup.Welcome
        }
    }
    Surface(Modifier.fillMaxSize(),color=Night) {
        val watch=model.watch
        val item=model.detail
        when {
            model.setup!=Setup.Complete -> SetupScreen(model)
            watch!=null -> key(watch.anime.id,watch.episode,watch.dub){ PlayerScreen(model,watch) }
            model.settings -> SettingsScreen(model)
            model.account -> ProfileScreen(model,false)
            item!=null -> key(item.id){ TitleScreen(model,item) }
            else -> Tabs(model)
        }
    }
}

@Composable private fun Tabs(model:ReotakuModel){
    Scaffold(containerColor=Night,bottomBar={TabBar(model)}){padding->
        Column(Modifier.fillMaxSize().padding(bottom=padding.calculateBottomPadding())){
            Row(Modifier.fillMaxWidth().statusBarsPadding().height(56.dp).padding(horizontal=Gutter),
                verticalAlignment=Alignment.CenterVertically){
                Text("RE:OTAKU",fontSize=23.sp,fontWeight=FontWeight.Black,letterSpacing=(-.8).sp)
                Spacer(Modifier.weight(1f))
                IconButton({model.go(Tab.Browse)}){Icon(Icons.Default.Search,t("Buscar","Search"))}
                IconButton({model.settings=true}){Icon(Icons.Default.Settings,t("Ajustes","Settings"))}
                IconButton({model.account=true}){
                    if (model.avatar != null) {
                        AsyncImage(model.avatar,t("Perfil","Profile"),Modifier.size(29.dp).clip(CircleShape),contentScale=ContentScale.Crop)
                    } else Icon(Icons.Default.Person,t("Perfil","Profile"))
                }
            }
            Box(Modifier.fillMaxWidth().weight(1f)){
                when(model.tab){
                    Tab.Home -> Home(model)
                    Tab.Browse -> Browse(model)
                    Tab.Genres -> Genres(model)
                    Tab.Latest,Tab.Schedule -> AiringScreen(model,model.tab==Tab.Latest)
                    Tab.Library -> Library(model)
                }
            }
        }
    }
}

@Composable private fun TabBar(model:ReotakuModel){
    val icons=listOf(Icons.Default.Home,Icons.Default.Search,Icons.Default.PlayArrow,Icons.Default.Menu,Icons.Default.DateRange,Icons.Default.Favorite)
    val labels=listOf(t("Inicio","Home"),t("Explorar","Browse"),t("Novedades","Latest"),t("Géneros","Genres"),t("Calendario","Schedule"),t("Biblioteca","Library"))
    val shape=RoundedCornerShape(24.dp)
    Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal=12.dp,vertical=7.dp).clip(shape)
        .background(Panel).border(1.dp,Color(0xFF30323A),shape).padding(4.dp).selectableGroup()){
        Tab.entries.forEachIndexed{index,tab->
            val selected=model.tab==tab
            Column(Modifier.weight(1f).heightIn(min=52.dp).clip(RoundedCornerShape(19.dp))
                .background(if(selected)Color(0xFF353741)else Color.Transparent)
                .selectable(selected,role=Role.Tab,onClick={model.go(tab)}).padding(horizontal=2.dp,vertical=6.dp),
                horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.Center){
                Icon(icons[index],null,Modifier.size(20.dp),tint=if(selected)Ink else Quiet)
                Text(labels[index],fontSize=9.sp,maxLines=1,overflow=TextOverflow.Ellipsis)
            }
        }
    }
}

@Composable private fun Home(model:ReotakuModel){
    BoxWithConstraints(Modifier.fillMaxSize()){
        val height=(maxHeight*.94f).coerceIn(370.dp,660.dp)
        LazyColumn{
            if(model.featured.isNotEmpty())item("featured"){
                val items=model.featured
                val pager=rememberPagerState(pageCount={items.size})
                HorizontalPager(pager,beyondViewportPageCount=1,key={items[it].id}){i->
                    val anime=items[i]
                    Box(Modifier.fillMaxWidth().height(height)){
                        val portrait = if(anime.id==195604) "https://image.tmdb.org/t/p/w780/o24W3huCBpDA3mKxgNhvTpXJ8Ie.jpg" else anime.poster ?: anime.banner
                        Art(portrait,Modifier.fillMaxSize())
                        Box(Modifier.matchParentSize().background(Brush.verticalGradient(listOf(Night.copy(alpha=.12f),Color.Transparent,Night.copy(alpha=.56f),Night))))
                        Column(Modifier.align(Alignment.BottomCenter).widthIn(max=580.dp).padding(start=Gutter,end=Gutter,bottom=35.dp),
                            horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(11.dp)){
                            Text(anime.name,fontWeight=FontWeight.Black,fontSize=34.sp,lineHeight=38.sp,letterSpacing=(-.9).sp,
                                textAlign=TextAlign.Center,maxLines=3,overflow=TextOverflow.Ellipsis)
                            Metadata(anime)
                            if(anime.synopsis.isNotBlank())Text(anime.synopsis,color=Ink.copy(alpha=.86f),textAlign=TextAlign.Center,
                                fontSize=14.sp,lineHeight=19.sp,maxLines=3,overflow=TextOverflow.Ellipsis)
                            Row(horizontalArrangement=Arrangement.spacedBy(8.dp)){
                                Button({model.play(Watch(anime,1))},Modifier.weight(1f).height(51.dp)){
                                    Icon(Icons.Default.PlayArrow,null);Spacer(Modifier.width(6.dp));Text(t("Reproducir","Play"),fontWeight=FontWeight.Bold)
                                }
                                FilledIconButton({model.bookmark(anime)},Modifier.size(51.dp)){
                                    Icon(if(model.saved.any{it.id==anime.id})Icons.Default.Check else Icons.Default.Add,t("Mi lista","My list"))
                                }
                                FilledIconButton({model.open(anime)},Modifier.size(51.dp)){Icon(Icons.Default.Info,t("Detalles","Details"))}
                            }
                        }
                        Row(Modifier.align(Alignment.BottomCenter).padding(bottom=13.dp),horizontalArrangement=Arrangement.spacedBy(6.dp)){
                            repeat(items.size){n->Box(Modifier.width(if(i==n)17.dp else 5.dp).height(5.dp)
                                .background(if(i==n)Ink else Quiet.copy(alpha=.55f),CircleShape))}
                        }
                    }
                }
            } else item("loading"){Box(Modifier.fillMaxWidth().height(height),contentAlignment=Alignment.Center){
                PageState(!model.homeStatus.second,model.homeStatus.second,t("No se pudo cargar el catálogo.","Couldn’t load the catalogue."),model::refresh)
            }}
            if(model.history.isNotEmpty()){
                item("history-title"){Heading(t("Seguir viendo","Continue watching"))}
                item("history"){HistoryRail(model)}
            }
            if(model.popular.isNotEmpty()){
                item("popular-title"){Heading(t("Anime más visto","Most watched anime"))}
                item("popular"){PosterRail(model.popular,model::open)}
            }
            item("genres"){TextButton({model.go(Tab.Genres)},Modifier.padding(Gutter)){Text(t("Explorar por género","Browse by genre"))}}
        }
    }
}

@Composable internal fun Art(url:String?,modifier:Modifier){
    val source: Any? = if(url=="https://image.tmdb.org/t/p/w780/o24W3huCBpDA3mKxgNhvTpXJ8Ie.jpg") R.drawable.welcome_clover else url
    AsyncImage(model=source,contentDescription=null,modifier=modifier.background(Panel),contentScale=ContentScale.Crop)
}
@Composable internal fun Heading(label:String){
    Text(label,Modifier.padding(horizontal=Gutter,vertical=12.dp),fontSize=24.sp,fontWeight=FontWeight.Bold,letterSpacing=(-.5).sp)
}
@Composable internal fun Metadata(anime:Anime){
    Row(horizontalArrangement=Arrangement.spacedBy(7.dp)){
        val meta=listOfNotNull(
            (anime.score/10f).toString().takeIf{anime.score>0},
            anime.year.toString().takeIf{anime.year>0},
            (anime.episodes.toString()+" "+t("episodios","episodes")).takeIf{anime.episodes>0}
        )
        meta.forEachIndexed{index,value->Text(value,Modifier.background(Night.copy(alpha=.75f),CircleShape).padding(horizontal=13.dp,vertical=7.dp),
            color=if(index==0 && anime.score>0)Accent else Ink,fontSize=12.sp,fontWeight=FontWeight.Medium)}
    }
}
@Composable internal fun PageState(loading:Boolean,error:Boolean,message:String,retry:()->Unit){
    Box(Modifier.fillMaxWidth().padding(24.dp),contentAlignment=Alignment.Center){
        if(loading)CircularProgressIndicator(Modifier.size(28.dp),strokeWidth=2.dp)
        else Column(horizontalAlignment=Alignment.CenterHorizontally){
            Text(message,color=Quiet,textAlign=TextAlign.Center)
            if(error)TextButton(retry){Text(t("Reintentar","Retry"))}
        }
    }
}
