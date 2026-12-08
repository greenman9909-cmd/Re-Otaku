package com.reotaku.nativeapp

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable internal fun Browse(model:ReotakuModel){
    Column(Modifier.fillMaxSize()){
        Heading(t("Explorar","Browse"))
        OutlinedTextField(model.query,{model.search(it)},Modifier.fillMaxWidth().padding(horizontal=Gutter),
            singleLine=true,placeholder={Text(t("Buscar anime","Search anime"))},leadingIcon={Icon(Icons.Default.Search,null)},
            trailingIcon={if(model.query.isNotEmpty())IconButton({model.search("")}){Icon(Icons.Default.Close,t("Borrar","Clear"))}},shape=Card)
        model.genre?.let{genre-> FilterChip(true,{model.search(filter=null)},{Text(genreName(genre))},
            modifier=Modifier.padding(horizontal=Gutter),trailingIcon={Icon(Icons.Default.Close,t("Quitar filtro","Clear filter"),Modifier.size(16.dp))}) }
        if(model.results.isEmpty())PageState(model.browseStatus.first,model.browseStatus.second,t("No hay resultados.","No results."),{model.search()})
        else LazyVerticalGrid(columns=GridCells.Adaptive(110.dp),contentPadding=PaddingValues(Gutter),
            horizontalArrangement=Arrangement.spacedBy(12.dp),verticalArrangement=Arrangement.spacedBy(15.dp)){
            items(model.results,key=Anime::id){Poster(it,model::open)}
            if(model.more)item(span={GridItemSpan(maxLineSpan)}){
                Box(Modifier.fillMaxWidth().padding(8.dp),contentAlignment=Alignment.Center){
                    if(model.browseStatus.first)CircularProgressIndicator(Modifier.size(24.dp),strokeWidth=2.dp)
                    else TextButton({model.search(append=true)}){Text(t("Ver más","Load more"))}
                }
            }
        }
    }
}

private val genres=listOf("Action","Adventure","Comedy","Drama","Fantasy","Horror","Mecha","Music","Mystery","Psychological","Romance","Sci-Fi","Slice of Life","Sports","Supernatural","Thriller")
private val spanish=listOf("Acción","Aventura","Comedia","Drama","Fantasía","Terror","Mecha","Música","Misterio","Psicológico","Romance","Ciencia ficción","Vida cotidiana","Deportes","Sobrenatural","Suspense")
@Composable private fun genreName(genre:String)=if(Language.current=="es")spanish.getOrNull(genres.indexOf(genre))?:genre else genre
@Composable internal fun Genres(model:ReotakuModel){
    Column{
        Heading(t("Géneros","Genres"))
        LazyVerticalGrid(columns=GridCells.Adaptive(145.dp),contentPadding=PaddingValues(Gutter),
            horizontalArrangement=Arrangement.spacedBy(10.dp),verticalArrangement=Arrangement.spacedBy(10.dp)){
            items(genres){genre->
                Row(Modifier.fillMaxWidth().heightIn(min=62.dp).clip(Card).background(Panel).clickable{model.genre(genre)}.padding(14.dp),
                    verticalAlignment=Alignment.CenterVertically){
                    Text(genreName(genre),Modifier.weight(1f),fontWeight=FontWeight.SemiBold)
                    Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight,null,tint=Quiet)
                }
            }
        }
    }
}
@Composable internal fun AiringScreen(model:ReotakuModel,recent:Boolean){
    Column(Modifier.fillMaxSize()){
        Heading(if(recent)t("Últimos episodios","Latest episodes")else t("Calendario","Schedule"))
        if(!recent){
            val locale=java.util.Locale.forLanguageTag(Language.current)
            LazyRow(contentPadding=PaddingValues(horizontal=Gutter),horizontalArrangement=Arrangement.spacedBy(8.dp)){
                items(7){day->
                    val date=java.util.Calendar.getInstance().apply{add(java.util.Calendar.DAY_OF_YEAR,day)}.time
                    FilterChip(model.day==day,{model.airing(day)},{Text(if(day==0)t("Hoy","Today")else java.text.SimpleDateFormat("EEE d",locale).format(date))})
                }
            }
        }
        if(model.schedule.isEmpty())PageState(model.scheduleStatus.first,model.scheduleStatus.second,t("No hay episodios en este periodo.","No episodes in this period."),{model.airing()})
        else LazyColumn(contentPadding=PaddingValues(Gutter),verticalArrangement=Arrangement.spacedBy(12.dp)){
            items(model.schedule){air->
                Row(Modifier.fillMaxWidth().clip(Card).background(Panel)
                    .clickable{if(recent)model.play(Watch(air.anime,air.episode))else model.open(air.anime)}.padding(9.dp),
                    verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(12.dp)){
                    Art(air.anime.art,Modifier.size(108.dp,64.dp).clip(Card))
                    Column(Modifier.weight(1f)){
                        Text(air.anime.name,maxLines=2,overflow=TextOverflow.Ellipsis,fontWeight=FontWeight.SemiBold)
                        Text(t("Episodio","Episode")+" "+air.episode+" · "+java.text.DateFormat.getTimeInstance(java.text.DateFormat.SHORT)
                            .format(java.util.Date(air.time*1000)),fontSize=12.sp,color=Quiet)
                    }
                    Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight,null)
                }
            }
        }
    }
}
@Composable internal fun Library(model:ReotakuModel){
    LazyColumn {
        item{Heading(t("Biblioteca","Library"))}
        if(model.history.isNotEmpty()){
            item{Heading(t("Seguir viendo","Continue watching"))}
            item{HistoryRail(model)}
        }
        if(model.saved.isNotEmpty()){
            item{Heading(t("Mi lista","My list"))}
            item{PosterRail(model.saved,model::open)}
        }else item{Text(t("Añade una serie desde su ficha.","Save a series from its details page."),Modifier.padding(Gutter),color=Quiet)}
    }
}
@Composable internal fun HistoryRail(model:ReotakuModel){
    LazyRow(contentPadding=PaddingValues(horizontal=Gutter),horizontalArrangement=Arrangement.spacedBy(12.dp)){
        items(model.history.take(12)){item->
            Column(Modifier.width(228.dp).clip(Card).background(Panel).clickable{model.play(item.watch)}){
                Art(item.watch.anime.art,Modifier.fillMaxWidth().height(126.dp))
                Text(item.watch.anime.name,Modifier.padding(start=11.dp,top=7.dp,end=8.dp),fontWeight=FontWeight.Bold,maxLines=1,overflow=TextOverflow.Ellipsis)
                Text(t("Episodio","Episode")+" "+item.watch.episode,Modifier.padding(start=11.dp,bottom=7.dp),color=Quiet,fontSize=12.sp)
                LinearProgressIndicator(progress={(item.position.toFloat()/item.duration).coerceIn(0f,1f)},Modifier.fillMaxWidth(),color=Accent)
            }
        }
    }
}
@Composable internal fun PosterRail(items:List<Anime>,open:(Anime)->Unit){
    LazyRow(contentPadding=PaddingValues(horizontal=Gutter),horizontalArrangement=Arrangement.spacedBy(12.dp)){
        items(items,key=Anime::id){Poster(it,open,Modifier.width(124.dp))}
    }
}
@Composable private fun Poster(item:Anime,open:(Anime)->Unit,modifier:Modifier=Modifier){
    Column(modifier.clip(Card).clickable{open(item)}){
        Art(item.poster,Modifier.fillMaxWidth().aspectRatio(2f/3f).clip(Card))
        Text(item.name,Modifier.padding(top=7.dp,start=2.dp),fontSize=13.sp,lineHeight=17.sp,fontWeight=FontWeight.SemiBold,
            maxLines=2,overflow=TextOverflow.Ellipsis)
    }
}
@Composable internal fun TitleScreen(model:ReotakuModel,item:Anime){
    var expanded by rememberSaveable(item.id){mutableStateOf(false)}
    var dub by rememberSaveable(item.id){mutableStateOf(false)}
    val saved=model.saved.any{it.id==item.id}
    LazyColumn(Modifier.statusBarsPadding().navigationBarsPadding()){
        item {
            Box(Modifier.fillMaxWidth().height(306.dp)){
                Art(item.art,Modifier.fillMaxSize())
                Box(Modifier.matchParentSize().background(Brush.verticalGradient(listOf(Color.Transparent,Night))))
                IconButton(model::closeDetail,Modifier.padding(8.dp).background(Night.copy(alpha=.75f),CircleShape)){
                    Icon(Icons.AutoMirrored.Filled.ArrowBack,t("Atrás","Back"))
                }
                Text(item.name,Modifier.align(Alignment.BottomStart).padding(Gutter),fontSize=31.sp,fontWeight=FontWeight.Black,maxLines=3)
            }
            Column(Modifier.padding(horizontal=Gutter),verticalArrangement=Arrangement.spacedBy(12.dp)){
                Metadata(item)
                Row(horizontalArrangement=Arrangement.spacedBy(8.dp)){
                    Button({model.play(Watch(item,1,dub))},Modifier.weight(1f).height(51.dp)){
                        Icon(Icons.Default.PlayArrow,null);Spacer(Modifier.width(8.dp));Text(t("Reproducir","Play"))
                    }
                    FilledTonalIconButton({model.bookmark(item)},Modifier.size(51.dp)){
                        Icon(if(saved)Icons.Default.Check else Icons.Default.Add,t("Mi lista","My list"))
                    }
                }
                if(item.synopsis.isNotBlank()){
                    Text(item.synopsis,color=Quiet,maxLines=if(expanded)Int.MAX_VALUE else 3,overflow=TextOverflow.Ellipsis,lineHeight=22.sp)
                    if(item.synopsis.length>160)TextButton({expanded=!expanded}){
                        Text(if(expanded)t("Ver menos","Show less")else t("Ver más","Read more"))
                    }
                }
            }
            Row(Modifier.fillMaxWidth().padding(horizontal=Gutter,vertical=8.dp),
                verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.SpaceBetween){
                Text(t("Episodios","Episodes"),fontSize=22.sp,fontWeight=FontWeight.Bold)
                FilterChip(dub,{dub=!dub},{Text(if(dub)"DUB"else"SUB")})
            }
        }
        items(item.aired.coerceAtLeast(1)){index->
            ListItem(headlineContent={Text(t("Episodio","Episode")+" "+(index+1))},
                trailingContent={Icon(Icons.Default.PlayArrow,null)},
                modifier=Modifier.clickable{model.play(Watch(item,index+1,dub))}.padding(horizontal=Gutter),
                colors=ListItemDefaults.colors(containerColor=Night))
            HorizontalDivider(Modifier.padding(horizontal=Gutter),color=Panel)
        }
    }
}
