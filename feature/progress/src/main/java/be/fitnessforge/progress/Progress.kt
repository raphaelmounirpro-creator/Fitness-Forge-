package be.fitnessforge.progress

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.res.pluralStringResource as quantity
import androidx.compose.ui.unit.*
import be.fitnessforge.domain.*
import be.fitnessforge.model.*
import be.fitnessforge.designsystem.*
import java.time.LocalDate
import java.time.format.DateTimeFormatter

@Composable fun Progress(history:List<Session>,plan:Plan,catalog:Map<String,Exercise>){
    val today=LocalDate.now()
    val stats=weekStats(history,today)
    val journal=history.filter{it.finished!=null}.sortedByDescending{it.finished}
    var expanded by remember{mutableStateOf("")}
    Page("progress"){
        Header(str(R.string.progress_progress))
        Block{
            Tag(str(R.string.progress_recent),Mint)
            Title(quantity(R.plurals.progress_sessions,stats.sessions,stats.sessions),22)
            Detail(str(R.string.progress_counts,quantity(R.plurals.progress_sets,stats.total,stats.total),stats.cardio))
        }
        Title(str(R.string.progress_direct),20)
        val max=stats.groups.values.maxOrNull()?.coerceAtLeast(1)?:1
        plan.groups.forEach{muscle->
            val n=stats.groups[muscle]?:0
            Row(verticalAlignment=Alignment.CenterVertically){
                Box(Modifier.weight(1.2f)){Detail(muscle)}
                LinearProgressIndicator(progress={n.toFloat()/max},modifier=Modifier.weight(1f).height(7.dp),trackColor=Line,drawStopIndicator={})
                Spacer(Modifier.width(14.dp));Text(n.toString())
            }
        }
        Detail(str(R.string.progress_description))
        Title(str(R.string.progress_journal),22)
        if(journal.isEmpty())Detail(str(R.string.progress_empty))
        journal.forEach{s->
            Block(Modifier.clickable{expanded=if(expanded==s.id)"" else s.id}){
                val date=LocalDate.parse(s.finishDate).format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))
                Title(str(R.string.progress_line,s.day.name,date),18)
                Detail(str(R.string.progress_volume,quantity(R.plurals.progress_sets,s.done,s.done),(s.activeMs(0)/60000).toInt()),Mint)
                if(s.id==expanded){
                    if(s.note.isNotBlank())Text(s.note)
                    if(s.cardio.isNotBlank())Detail(str(R.string.progress_cardio,s.cardio))
                    s.slots.forEachIndexed{i,slot->
                        val saved=List(slot.sets){s.entry(i,it)}.filter{it.saved!=null}
                        if(saved.isNotEmpty()){
                            Text(slot.name(catalog.getValue(slot.code)))
                            saved.forEach{e->
                                val count=e.count+" "+str(when(slot.unit){
                                    RepUnit.SECONDS->R.string.progress_seconds
                                    RepUnit.REPS->R.string.progress_reps
                                    RepUnit.REPS_PER_LIMB->R.string.progress_perSide
                                })
                                Detail(listOf(count,if(slot.body)"" else e.kg+" "+slot.loadLabel(e.perSide),
                                    if(e.reserve.isBlank())"" else str(R.string.progress_rir,e.reserve),e.machine,e.setting,e.note)
                                    .filter{it.isNotBlank()}.joinToString(" · "))
                            }
                        }
                    }
                } else Detail(str(R.string.progress_detail),Orange)
            }
        }
    }
}
