package be.fitnessforge.exercises

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.unit.*
import be.fitnessforge.model.*
import be.fitnessforge.designsystem.*
import java.text.Normalizer

private fun String.folded()=Normalizer.normalize(lowercase(),Normalizer.Form.NFD).replace(Regex("\\p{M}"),"")

@Composable fun Library(catalog:Map<String,Exercise>,open:(Exercise)->Unit){
    var query by rememberSaveable{mutableStateOf("")}
    val items=catalog.values.filter{(it.code+" "+it.title+" "+it.muscles).folded().contains(query.trim().folded())}
    Page("library"){
        Header(str(R.string.exercises_title)){Tag(items.size.toString()+" / "+catalog.size)}
        OutlinedTextField(query,{query=it},Modifier.fillMaxWidth(),singleLine=true,label={Text(str(R.string.exercises_search))},shape=Radius)
        if(items.isEmpty())Detail(str(R.string.exercises_empty))
        Column{items.forEach{item->MoveRow(item){open(item)}}}
    }
}
@Composable fun Guide(item:Exercise,videoId:Int,back:()->Unit){
    var part by rememberSaveable(item.code){mutableIntStateOf(0)}
    var video by rememberSaveable(item.code){mutableStateOf(false)}
    var failed by remember{mutableStateOf(false)}
    Page(item.code){
        Header(str(R.string.exercises_open),back)
        Tag(str(R.string.exercises_explain,item.code,item.muscles),Mint)
        Title(item.title)
        if(video){
            LocalClip(videoId){failed=true;video=false}
        } else {
            val wide=if(part==0)!item.stacked else item.stacked
            Photo(item,part,Modifier.fillMaxWidth().heightIn(max=440.dp).aspectRatio(if(wide)1.5f else 0.8f,true))
            Choices(listOf(str(R.string.exercises_compare),str(R.string.exercises_start),item.action),part){part=it}
            if(failed)Detail(str(R.string.exercises_videoFail))
        }
        val cue=when {video || part==0 -> item.cue;part==1->item.steps.first().text;else->item.steps[item.actionIndex].text}
        Text(cue,fontSize=16.sp)
        Action(str(if(video)R.string.exercises_photo else R.string.exercises_watch)){video=!video}
        Title(str(R.string.exercises_guide),21)
        item.steps.forEachIndexed{i,cue->
            Block{Tag((i+1).toString()+"  ·  "+cue.label);Text(cue.text);if(cue.breath.isNotBlank())Detail(cue.breath,Mint)}
        }
        Block{Tag(str(R.string.exercises_fix),Mint);Title(item.error+" ?",18);Text(item.fix)}
        if(item.guide.isNotEmpty()){
            Title(str(R.string.exercises_original),19)
            item.guide.filter{it.isNotBlank()}.forEach{Detail(it)}
        }
        Detail(item.source,Orange)
        Detail(str(R.string.exercises_note))
        OutlinedButton(back,Modifier.fillMaxWidth().heightIn(min=48.dp)){Text(str(R.string.exercises_close))}
    }
}
