package be.fitnessforge.home

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.text.font.*
import androidx.compose.ui.unit.*
import be.fitnessforge.model.*
import be.fitnessforge.designsystem.*

@Composable fun Home(plan:Plan,catalog:Map<String,Exercise>,history:List<Session>,recommended:Template,
    day:Template,week:Int,select:(Template)->Unit,start:()->Unit,guide:(Exercise)->Unit,program:()->Unit) {
    val current=history.firstOrNull{it.day==day && it.finished==null}
    val slots=current?.slots?:plan.slots.getValue(day)
    val feature=slots[current?.pending()?.first?:0]
    val item=catalog.getValue(feature.code)
    Column(Modifier.fillMaxSize()) {
        Box(Modifier.weight(1f)){
            Page("home"){
                Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically){
                    Text("FITNESS ",fontWeight=FontWeight.Black,fontStyle=FontStyle.Italic,fontSize=20.sp)
                    Text("FORGE",color=Orange,fontWeight=FontWeight.Black,fontStyle=FontStyle.Italic,fontSize=20.sp)
                    Spacer(Modifier.weight(1f))
                    TextButton(program){Text(str(R.string.home_program))}
                }
                Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.SpaceBetween){
                    Tag(str(R.string.home_cycle,current?.week?:week),Mint)
                    Tag(str(when{
                        current?.active==true->R.string.home_active
                        current!=null->R.string.home_paused
                        recommended==day->R.string.home_recommended
                        else->R.string.home_remain
                    }))
                }
                Title(str(R.string.home_plan),30)
                Choices(Template.entries.map{it.name},day.ordinal){select(Template.entries[it])}
                Column(Modifier.fillMaxWidth().background(Panel,Radius)){
                    Box(Modifier.clickable{guide(item)}){
                        Photo(item,2,Modifier.fillMaxWidth().height(188.dp))
                    }
                    Column(Modifier.padding(16.dp),verticalArrangement=Arrangement.spacedBy(5.dp)){
                        Title(str(when(day){ Template.A->R.string.home_day_a;Template.B->R.string.home_middle;Template.C->R.string.home_last }),21)
                        Detail(when {
                            current!=null -> str(R.string.home_begin,current.done,current.total)
                            day==Template.B -> str(R.string.home_bday)
                            else -> str(R.string.home_recipe,slots.size,slots.sumOf{it.sets})
                        })
                    }
                }
                if(history.any{it.active && it.day!=day})Detail(str(R.string.home_same),Orange)
                Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically){
                    Box(Modifier.weight(1f)){Title(str(R.string.home_overview),20)}
                    TextButton(program){Text(str(R.string.home_warmShort))}
                }
                Column {
                    slots.forEachIndexed{i,s->
                        val n=current?.entries?.count{it.key.first==i && it.value.saved!=null}?:0
                        MoveRow(catalog.getValue(s.code),s,if(s.skipped)"—" else if(n>0)"$n / "+s.sets else null){guide(catalog.getValue(s.code))}
                    }
                }
            }
        }
        Box(Modifier.padding(16.dp,8.dp)){
            Action(str(if(current==null)R.string.home_go else R.string.home_resume,day.name),click=start)
        }
    }
}

@Composable fun Program(week:Int,back:()->Unit) {
    Page("program"){
        Header(str(R.string.home_title),back)
        Tag(str(R.string.home_cycle,week))
        Detail(str(R.string.home_optional))
        Block{Title(str(R.string.home_prep),19);Text(str(R.string.home_prepare))}
        Block{
            Title(str(R.string.home_rir),19)
            Text(str(R.string.home_rirText,if(week<=2)"3 à 4" else "2 à 3"))
            Title(str(R.string.home_after),19)
            Text(str(listOf(R.string.home_one,R.string.home_two,R.string.home_three,R.string.home_four)[(week-1)/2]),color=Mint)
        }
        Detail(str(R.string.home_recover))
    }
}
