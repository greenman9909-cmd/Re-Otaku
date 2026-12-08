package com.reotaku.nativeapp

import android.app.Application
import android.content.Context
import android.net.Uri
import android.text.Html
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.reotaku.app.AnimexSource
import kotlinx.coroutines.*
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URI

data class Anime(val id: Int, val name: String, val poster: String?, val banner: String?,
    val synopsis: String, val score: Int, val year: Int, val episodes: Int, val aired: Int,
    val genres: List<String>) {
    val art get() = banner ?: poster
    fun json() = JSONObject().put("id", id).put("name", name).put("poster", poster).put("banner", banner)
        .put("synopsis", synopsis).put("score", score).put("year", year).put("episodes", episodes)
        .put("aired", aired).put("genres", JSONArray(genres))
}
data class Airing(val anime: Anime, val episode: Int, val time: Long)
data class Watch(val anime: Anime, val episode: Int, val dub: Boolean = false)
data class Progress(val watch: Watch, val position: Long, val duration: Long)
data class Caption(val uri: Uri, val language: String, val label: String)
data class Stream(val uri: Uri, val fallback: Boolean = false, val captions: List<Caption> = emptyList(), val introEnd: Long? = null)
enum class Tab { Home, Browse, Latest, Genres, Schedule, Library }
enum class Setup { Welcome, Language, Profile, Complete }

private fun JSONObject.obj(name:String) = optJSONObject(name) ?: JSONObject()
private fun JSONObject.string(name:String) = if (isNull(name)) null else optString(name).takeIf(String::isNotBlank)
private fun JSONArray?.objects() = this?.let { a -> (0 until a.length()).mapNotNull(a::optJSONObject) }.orEmpty()
private fun anime(j:JSONObject):Anime {
    val title=j.obj("title")
    val poster=j.obj("coverImage")
    val total=j.optInt("episodes")
    val next=j.obj("nextAiringEpisode").optInt("episode")
    return Anime(j.getInt("id"), j.string("name") ?: title.string("english") ?: title.optString("romaji"),
        j.string("poster") ?: poster.string("extraLarge"), j.string("banner") ?: j.string("bannerImage"),
        j.string("synopsis") ?: Html.fromHtml(j.string("description").orEmpty(),Html.FROM_HTML_MODE_COMPACT).toString().trim(),
        j.optInt("score",j.optInt("averageScore")),j.optInt("year",j.optInt("seasonYear")),total,
        j.optInt("aired",if(next>0) next-1 else total),
        j.optJSONArray("genres")?.let { a->(0 until a.length()).map(a::getString) }.orEmpty())
}
private class Catalogue {
    private val fields="id title { english romaji } coverImage { extraLarge } bannerImage description(asHtml:false) averageScore seasonYear episodes genres nextAiringEpisode { episode }"
    suspend fun browse(page:Int=1, term:String="", genre:String?=null, trending:Boolean=false):Pair<List<Anime>,Boolean> {
        val query="""query(§p:Int,§s:String,§g:String,§o:[MediaSort]){
            Page(page:§p,perPage:24){pageInfo{hasNextPage}
            media(type:ANIME,isAdult:false,search:§s,genre:§g,sort:§o){$fields}}}""".replace('§','$')
        val order=if(term.isNotEmpty()) "SEARCH_MATCH" else if(trending) "TRENDING_DESC" else "POPULARITY_DESC"
        val vars=JSONObject().put("p",page).put("o",JSONArray().put(order))
        if(term.isNotEmpty())vars.put("s",term)
        if(genre!=null)vars.put("g",genre)
        val result=graph(query,vars).obj("Page")
        return result.optJSONArray("media").objects().map(::anime) to result.obj("pageInfo").optBoolean("hasNextPage")
    }
    suspend fun get(id:Int):Anime = anime(graph("query(§i:Int){Media(id:§i,type:ANIME){ $fields }}".replace('§','$'),JSONObject().put("i",id)).getJSONObject("Media"))
    suspend fun airing(start:Long,end:Long,recent:Boolean):List<Airing> {
        val sort=if(recent) "TIME_DESC" else "TIME"
        val query="""query(§from:Int,§to:Int){
            Page(perPage:50){airingSchedules(airingAt_greater:§from,airingAt_lesser:§to,sort:$sort){
            episode airingAt media { $fields isAdult }}}}""".replace('§','$')
        return graph(query,JSONObject().put("from",start).put("to",end)).obj("Page")
            .optJSONArray("airingSchedules").objects().mapNotNull { it->
                val item=it.optJSONObject("media") ?: return@mapNotNull null
                if(item.optBoolean("isAdult")) null else Airing(anime(item),it.getInt("episode"),it.getLong("airingAt"))
            }
    }
    private suspend fun graph(query:String,vars:JSONObject):JSONObject=withContext(Dispatchers.IO) {
        val connection=URI("https://graphql.anilist.co").toURL().openConnection() as HttpURLConnection
        try {
            connection.connectTimeout=7000
            connection.readTimeout=8500
            connection.requestMethod="POST"
            connection.doOutput=true
            connection.setRequestProperty("Content-Type","application/json")
            connection.setRequestProperty("Accept","application/json")
            connection.outputStream.use { it.write(JSONObject().put("query",query).put("variables",vars).toString().toByteArray()) }
            if(connection.responseCode !in 200..299) throw IOException("AniList HTTP " + connection.responseCode)
            connection.inputStream.bufferedReader().use { JSONObject(it.readText()) }.getJSONObject("data")
        } finally {connection.disconnect()}
    }
}
suspend fun resolveStream(watch:Watch,custom:String):Stream=withContext(Dispatchers.IO) {
    val audio=if(watch.dub) "dub" else "sub"
    if(custom.isNotBlank()){
        val uri=Uri.parse(custom.replace("{anilist}",watch.anime.id.toString()).replace("{episode}",watch.episode.toString()).replace("{lang}",audio))
        if(uri.scheme!="https"||uri.host.isNullOrBlank())throw IOException("Invalid HTTPS HLS URL")
        return@withContext Stream(uri)
    }
    val request=Uri.parse(AnimexSource.LOCAL_ORIGIN+"/api/source").buildUpon()
        .appendQueryParameter("anilist",watch.anime.id.toString()).appendQueryParameter("episode",watch.episode.toString())
        .appendQueryParameter("lang",audio).build()
    val reply=AnimexSource.source(request)
    val data=reply.body.bufferedReader().use { JSONObject(it.readText()) }.getJSONObject("source")
    val captions=data.optJSONArray("subtitles").objects().mapNotNull {
        val uri=it.string("url")?.let(Uri::parse)?.takeIf { u->u.scheme=="https" } ?: return@mapNotNull null
        Caption(uri,it.optString("lang",it.optString("language")),it.optString("label"))
    }
    val intro=data.optJSONObject("intro")?.optDouble("end")?.takeIf(Double::isFinite)?.let{(it*1000).toLong()}
    Stream(Uri.parse(data.getString("url")),data.optBoolean("audioFallback"),captions,intro)
}

class ReotakuModel(app:Application):AndroidViewModel(app){
    private val prefs=app.getSharedPreferences("native-library",Context.MODE_PRIVATE)
    private val catalogue=Catalogue()
    private val seed = runCatching {
        app.resources.openRawResource(R.raw.catalogue_seed).bufferedReader().use { JSONArray(it.readText()) }
            .objects().map(::anime)
    }.getOrDefault(emptyList())
    val avatars: List<Pair<String,String>> = runCatching {
        app.resources.openRawResource(R.raw.avatars).bufferedReader().use { JSONArray(it.readText()) }
            .objects().map { it.getString("name") to it.getString("image") }
    }.getOrDefault(emptyList())
    var avatar by mutableStateOf(prefs.getString("avatar", null))
        private set
    var setup by mutableStateOf(if(prefs.getBoolean("onboarded",false))Setup.Complete else Setup.Welcome)
    var language by mutableStateOf(prefs.getString("language","es") ?: "es")
        private set
    var subtitles by mutableStateOf(prefs.getString("subtitles","es") ?: "es")
        private set
    var profile by mutableStateOf(prefs.getString("profile","") ?: "")
        private set
    var custom by mutableStateOf(prefs.getString("hls","") ?: "")
        private set
    var tab by mutableStateOf(Tab.Home)
        private set
    var detail by mutableStateOf<Anime?>(null)
        private set
    var watch by mutableStateOf<Watch?>(null)
        private set
    var settings by mutableStateOf(false)
    var account by mutableStateOf(false)
    var featured by mutableStateOf(readTitles("featured").ifEmpty { seed.take(5) })
        private set
    var popular by mutableStateOf(readTitles("popular").ifEmpty { seed.drop(2) })
        private set
    var results by mutableStateOf(emptyList<Anime>())
        private set
    var saved by mutableStateOf(readTitles("saved"))
        private set
    var history by mutableStateOf(readProgress())
        private set
    var schedule by mutableStateOf(emptyList<Airing>())
        private set
    var query by mutableStateOf("")
        private set
    var genre by mutableStateOf<String?>(null)
        private set
    var day by mutableStateOf(0)
        private set
    var homeStatus by mutableStateOf(false to false)
        private set
    var browseStatus by mutableStateOf(false to false)
        private set
    var scheduleStatus by mutableStateOf(false to false)
        private set
    var more by mutableStateOf(false)
        private set
    private var page=0
    private var homeJob:Job?=null
    private var browseJob:Job?=null
    private var scheduleJob:Job?=null
    private var detailJob:Job?=null

    fun refresh(){
        if(homeJob?.isActive==true)return
        homeJob=viewModelScope.launch{
            homeStatus=true to false
            try{
                coroutineScope{
                    val trends=async{catalogue.browse(trending=true).first}
                    val top=async{catalogue.browse().first}
                    trends.await().filter{it.art!=null}.take(5).takeIf(List<Anime>::isNotEmpty)?.let{featured=it;writeTitles("featured",it)}
                    top.await().takeIf(List<Anime>::isNotEmpty)?.let{popular=it;writeTitles("popular",it)}
                }
                homeStatus=false to false
            }catch(cancel:CancellationException){throw cancel}
            catch(_:Exception){homeStatus=false to true}
        }
    }

    fun go(target:Tab){
        closeDetail()
        tab=target
        if(target==Tab.Browse && results.isEmpty()) search()
        if(target==Tab.Latest || target==Tab.Schedule)airing(day)
    }

    fun search(text:String=query,filter:String?=genre,append:Boolean=false){
        if(append && (!more || browseStatus.first))return
        query=text
        genre=filter
        browseJob?.cancel()
        val next=if(append)page+1 else 1
        if(!append){results=emptyList();more=false}
        browseStatus=true to false
        browseJob=viewModelScope.launch{
            try{
                if(text.isNotBlank() && !append)delay(300)
                val (items,available)=catalogue.browse(next,text.trim(),filter)
                results=((if(append)results else emptyList())+items).distinctBy(Anime::id)
                page=next
                more=available
                browseStatus=false to false
            }catch(cancel:CancellationException){throw cancel}
            catch(_:Exception){
                if (!append) {
                    results = (popular + seed).distinctBy(Anime::id).filter {
                        (text.isBlank() || it.name.contains(text.trim(), ignoreCase = true)) &&
                            (filter == null || filter in it.genres)
                    }
                }
                browseStatus=false to true
            }
        }
    }
    fun genre(value:String){
        tab=Tab.Browse
        search("",value)
    }

    fun airing(offset:Int=day){
        day=offset
        scheduleJob?.cancel()
        schedule=emptyList()
        scheduleStatus=true to false
        val recent=tab==Tab.Latest
        scheduleJob=viewModelScope.launch{
            try{
                val now=System.currentTimeMillis()/1000
                val midnight=java.util.Calendar.getInstance().apply{
                    set(java.util.Calendar.HOUR_OF_DAY,0);set(java.util.Calendar.MINUTE,0)
                    set(java.util.Calendar.SECOND,0);set(java.util.Calendar.MILLISECOND,0)
                    add(java.util.Calendar.DAY_OF_YEAR,offset)
                }
                val start=midnight.timeInMillis/1000
                midnight.add(java.util.Calendar.DAY_OF_YEAR,1)
                schedule=if(recent)catalogue.airing(now-3*86400,now,true)
                    else catalogue.airing(start,midnight.timeInMillis/1000,false)
                scheduleStatus=false to false
            }catch(cancel:CancellationException){throw cancel}
            catch(_:Exception){scheduleStatus=false to true}
        }
    }

    fun open(item:Anime){
        closeDetail()
        detail=item
        detailJob=viewModelScope.launch{
            try{detail=catalogue.get(item.id)}catch(cancel:CancellationException){throw cancel}catch(_:Exception){}
        }
    }
    fun closeDetail(){detailJob?.cancel();detail=null}
    fun play(item:Watch){watch=item}
    fun closePlayer(){watch=null}
    fun bookmark(item:Anime){
        saved=if(saved.any{it.id==item.id})saved.filterNot{it.id==item.id} else listOf(item)+saved
        writeTitles("saved",saved)
    }
    fun record(item:Watch,position:Long,duration:Long){
        if(position<1000 || duration<=0)return
        history=(listOf(Progress(item,position,duration))+history.filterNot{it.watch.anime.id==item.anime.id && it.watch.episode==item.episode && it.watch.dub==item.dub}).take(30)
        prefs.edit().putString("history",JSONArray(history.map{
            JSONObject().put("anime",it.watch.anime.json()).put("episode",it.watch.episode).put("dub",it.watch.dub)
                .put("position",it.position).put("duration",it.duration)
        }).toString()).apply()
    }
    fun chooseLanguage(code:String){language=code;prefs.edit().putString("language",code).apply()}
    fun chooseSubtitles(code:String){subtitles=code;prefs.edit().putString("subtitles",code).apply()}
    fun finishProfile(name: String, selectedAvatar: String? = avatar) {
        profile = name.trim().take(32)
        avatar = selectedAvatar
        prefs.edit().putString("profile", profile).putString("avatar", avatar).putBoolean("onboarded", true).apply()
        setup=Setup.Complete
        refresh()
    }
    fun setSource(value:String){custom=value.trim();prefs.edit().putString("hls",custom).apply()}
    private fun writeTitles(key:String,items:List<Anime>){prefs.edit().putString(key,JSONArray(items.map(Anime::json)).toString()).apply()}
    private fun readTitles(key:String)=runCatching{JSONArray(prefs.getString(key,"[]")).objects().map(::anime)}.getOrDefault(emptyList())
    private fun readProgress()=runCatching{JSONArray(prefs.getString("history","[]")).objects().map{
        Progress(Watch(anime(it.getJSONObject("anime")),it.getInt("episode"),it.optBoolean("dub")),it.getLong("position"),it.getLong("duration"))
    }}.getOrDefault(emptyList())
}
