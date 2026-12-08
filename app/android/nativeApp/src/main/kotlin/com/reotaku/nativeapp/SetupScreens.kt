package com.reotaku.nativeapp

import androidx.compose.animation.Crossfade
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

private data class LocaleOption(val code:String,val label:String,val greeting:String)
private val languages=listOf(
    LocaleOption("es","Español","Hola"),LocaleOption("en","English","Hello"),LocaleOption("ja","日本語","こんにちは"),
    LocaleOption("pt","Português","Olá"),LocaleOption("fr","Français","Bonjour"),LocaleOption("it","Italiano","Ciao"),
    LocaleOption("de","Deutsch","Hallo")
)
private val setupColor=Color(0xFF121216)

@Composable internal fun SetupScreen(model:ReotakuModel){
    when(model.setup){
        Setup.Welcome -> {
            var greeting by rememberSaveable{mutableIntStateOf(languages.indexOfFirst{it.code==model.language}.coerceAtLeast(0))}
            var paused by rememberSaveable{mutableStateOf(false)}
            LaunchedEffect(paused){if(!paused)while(true){delay(2400);greeting=(greeting+1)%languages.size}}
            Box(Modifier.fillMaxSize()){
                Image(painterResource(R.drawable.welcome_clover),null,Modifier.fillMaxSize(),contentScale=ContentScale.Crop)
                Box(Modifier.matchParentSize().background(Brush.verticalGradient(listOf(setupColor.copy(alpha=.50f),Color.Transparent,
                    Color.Transparent,setupColor.copy(alpha=.77f),setupColor))))
                Row(Modifier.fillMaxWidth().statusBarsPadding().padding(horizontal=Gutter),
                    horizontalArrangement=Arrangement.SpaceBetween,verticalAlignment=Alignment.CenterVertically){
                    Text("RE:OTAKU",fontSize=21.sp,fontWeight=FontWeight.Black)
                    TextButton({paused=!paused}){Text(if(paused)t("Reanudar","Resume")else t("Pausa","Pause"))}
                }
                Column(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(Gutter),horizontalAlignment=Alignment.CenterHorizontally){
                    Crossfade(greeting,label="greeting"){index->
                        val word=languages[index]
                        Text(word.greeting,fontFamily=if(word.code=="ja")FontFamily.Serif else FontFamily.Cursive,
                            fontSize=if(word.code=="ja")49.sp else 76.sp,modifier=Modifier.padding(bottom=24.dp))
                    }
                    Button({model.setup=Setup.Language},Modifier.fillMaxWidth().height(54.dp)){Text(t("Empezar","Get started"),fontSize=17.sp)}
                }
            }
        }
        Setup.Language -> {
            var selection by rememberSaveable{mutableStateOf(model.language)}
            Column(Modifier.fillMaxSize().background(setupColor).statusBarsPadding().navigationBarsPadding().padding(Gutter)){
                IconButton({model.setup=Setup.Welcome}){Icon(Icons.AutoMirrored.Filled.ArrowBack,t("Atrás","Back"))}
                Text(t("Idioma de la app","App language"),fontSize=30.sp,fontWeight=FontWeight.Bold,modifier=Modifier.padding(vertical=13.dp))
                LazyColumn(Modifier.weight(1f).selectableGroup(),verticalArrangement=Arrangement.spacedBy(2.dp)){
                    items(languages){option->
                        val active=selection==option.code
                        Row(Modifier.fillMaxWidth().heightIn(min=52.dp).clip(Card)
                            .background(if(active)Color(0xFF2C2C32)else Panel)
                            .selectable(active,role=Role.RadioButton,onClick={selection=option.code}).padding(horizontal=15.dp),
                            verticalAlignment=Alignment.CenterVertically){
                            Text(option.label,Modifier.weight(1f),fontWeight=if(active)FontWeight.Bold else FontWeight.Normal)
                            RadioButton(active,onClick=null)
                        }
                    }
                }
                Button({model.chooseLanguage(selection);model.setup=Setup.Profile},Modifier.fillMaxWidth().height(54.dp)){
                    Text(t("Continuar","Continue"),fontSize=17.sp)
                }
            }
        }
        Setup.Profile -> ProfileScreen(model,true)
        Setup.Complete -> Unit
    }
}
@Composable internal fun ProfileScreen(model:ReotakuModel,setup:Boolean){
    var name by rememberSaveable{mutableStateOf(model.profile)}
    var selectedAvatar by rememberSaveable{mutableStateOf(model.avatar)}
    Column(Modifier.fillMaxSize().background(setupColor).statusBarsPadding().navigationBarsPadding().padding(Gutter)){
        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.SpaceBetween,verticalAlignment=Alignment.CenterVertically){
            IconButton({if(setup)model.setup=Setup.Language else model.account=false}){Icon(Icons.AutoMirrored.Filled.ArrowBack,t("Atrás","Back"))}
            if(setup)TextButton({model.finishProfile("")}){Text(t("Ahora no","Not now"))}
        }
        Column(Modifier.fillMaxWidth().clip(Card).background(Brush.verticalGradient(listOf(Color(0xFF36526A),Panel))).padding(20.dp)){
            Box(Modifier.size(62.dp).background(Color(0xFF63809B),CircleShape),contentAlignment=Alignment.Center){
                if(selectedAvatar==null) Text(name.trim().firstOrNull()?.uppercase() ?: "?",fontSize=26.sp,fontWeight=FontWeight.Bold)
                else Art(selectedAvatar,Modifier.fillMaxSize().clip(CircleShape))
            }
            Spacer(Modifier.height(9.dp))
            Text(name.ifBlank{t("Tu nombre","Your name")},fontSize=22.sp,fontWeight=FontWeight.Bold)
            Text(t("Perfil local","Local profile"),color=Quiet)
        }
        Spacer(Modifier.height(20.dp))
        Text(if(setup)t("Crea tu perfil","Create your profile")else t("Perfil","Profile"),fontSize=28.sp,fontWeight=FontWeight.Bold)
        OutlinedTextField(name,{name=it.take(32)},Modifier.fillMaxWidth().padding(top=12.dp),label={Text(t("Nombre","Name"))},singleLine=true,shape=Card)
        if(model.avatars.isNotEmpty()){
            Text(t("Avatar","Avatar"),Modifier.padding(top=18.dp,bottom=8.dp),color=Quiet)
            LazyRow(horizontalArrangement=Arrangement.spacedBy(10.dp)){
                item{
                    Box(Modifier.size(55.dp).clip(CircleShape).background(Panel).selectable(selectedAvatar==null,role=Role.RadioButton,onClick={selectedAvatar=null}),contentAlignment=Alignment.Center){
                        Icon(Icons.Default.Person,t("Inicial","Initial"))
                    }
                }
                items(model.avatars){(label,url)->
                    Box(Modifier.size(55.dp).clip(CircleShape).border(if(selectedAvatar==url)2.dp else 0.dp,Ink,CircleShape)
                        .selectable(selectedAvatar==url,role=Role.RadioButton,onClick={selectedAvatar=url})){
                        coil.compose.AsyncImage(url,label,Modifier.fillMaxSize(),contentScale=ContentScale.Crop)
                    }
                }
            }
        }
        Spacer(Modifier.weight(1f))
        Button({model.finishProfile(name,selectedAvatar);model.account=false},Modifier.fillMaxWidth().height(54.dp),enabled=name.isNotBlank()){
            Text(if(setup)t("Continuar","Continue")else t("Guardar","Save"))
        }
    }
}
@Composable internal fun SettingsScreen(model:ReotakuModel){
    var uri by rememberSaveable{mutableStateOf(model.custom)}
    var error by rememberSaveable{mutableStateOf(false)}
    var stored by rememberSaveable{mutableStateOf(false)}
    LazyColumn(Modifier.statusBarsPadding().navigationBarsPadding(),contentPadding=PaddingValues(Gutter)){
        item{
            IconButton({model.settings=false}){Icon(Icons.AutoMirrored.Filled.ArrowBack,t("Atrás","Back"))}
            Text(t("Ajustes","Settings"),fontSize=30.sp,fontWeight=FontWeight.Bold)
        }
        item{LanguageSetting(t("Idioma de la app","App language"),model.language,model::chooseLanguage)}
        item{LanguageSetting(t("Subtítulos","Subtitles"),model.subtitles,model::chooseSubtitles)}
        item{
            Spacer(Modifier.height(18.dp))
            Text(t("Servidor HLS propio","Custom HLS server"),fontSize=21.sp,fontWeight=FontWeight.Bold)
            Text(t("Opcional. Usa {anilist}, {episode} y {lang}.","Optional. Use {anilist}, {episode}, and {lang}."),
                color=Quiet,modifier=Modifier.padding(vertical=8.dp))
            OutlinedTextField(uri,{uri=it;stored=false},Modifier.fillMaxWidth(),singleLine=true,isError=error,shape=Card,
                placeholder={Text("https://…/{anilist}/{episode}/{lang}/master.m3u8")})
            if(error)Text(t("La URL debe usar HTTPS.","The URL must use HTTPS."),color=MaterialTheme.colorScheme.error)
            Button({
                val parsed=android.net.Uri.parse(uri.trim())
                error=uri.isNotBlank()&&(parsed.scheme!="https"||parsed.host.isNullOrBlank())
                if(!error){model.setSource(uri);stored=true}
            },Modifier.padding(vertical=9.dp)){Text(if(stored)t("Guardado","Saved")else t("Guardar","Save"))}
            if(BuildConfig.DEBUG)TextButton({model.play(Watch(Anime(0,"HLS QA",null,null,"",0,0,1,1,emptyList()),1))}){
                Text(t("Probar vídeo local","Test local video"))
            }
        }
    }
}
@Composable private fun LanguageSetting(label:String,active:String,select:(String)->Unit){
    var expanded by remember{mutableStateOf(false)}
    Box{
        ListItem(headlineContent={Text(label)},supportingContent={Text(languages.firstOrNull{it.code==active}?.label ?: active)},
            trailingContent={Icon(Icons.Default.KeyboardArrowDown,null)},modifier=Modifier.clickable{expanded=true},
            colors=ListItemDefaults.colors(containerColor=Night))
        DropdownMenu(expanded,{expanded=false}){
            languages.forEach{option->DropdownMenuItem(text={Text(option.label)},onClick={select(option.code);expanded=false})}
        }
    }
    HorizontalDivider(color=Panel)
}
