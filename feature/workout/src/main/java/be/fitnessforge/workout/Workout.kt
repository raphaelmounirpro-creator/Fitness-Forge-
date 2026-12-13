package be.fitnessforge.workout

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.*
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.*
import be.fitnessforge.model.*
import be.fitnessforge.domain.*
import be.fitnessforge.designsystem.*

fun clock(ms:Long):String {
    val seconds=ms.coerceAtLeast(0)/1000
    return "%02d:%02d".format(seconds/60,seconds%60)
}
@Composable private fun Toggle(label:String,checked:Boolean,edit:(Boolean)->Unit,modifier:Modifier=Modifier) {
    Row(modifier.heightIn(min=48.dp).clickable{edit(!checked)},verticalAlignment=Alignment.CenterVertically){
        Checkbox(checked,edit);Text(label)
    }
}
@Composable private fun Field(label:Int,value:String,edit:(String)->Unit) {
    OutlinedTextField(value,{edit(it.take(500))},Modifier.fillMaxWidth(),label={Text(str(label))},shape=Radius)
}
@Composable private fun Form(slot:Slot,e:Entry,edit:(Entry)->Unit){
    var expanded by rememberSaveable { mutableStateOf(false) }
    if(!slot.body) {
        NumberField(str(R.string.workout_load,slot.loadLabel(e.perSide)), e.kg, "0",
            suffix=str(R.string.workout_kg),decimal=true,delta={addLoad(e.kg,it*2.5)}){edit(e.copy(kg=it))}
    }else Tag(str(be.fitnessforge.designsystem.R.string.designsystem_body),Mint)
    val seconds=slot.unit==RepUnit.SECONDS
    val countLabel=str(when {
        seconds->R.string.workout_seconds
        slot.bilateralCheck->R.string.workout_side
        else->R.string.workout_reps
    })
    NumberField(countLabel,e.count,slot.min.toString(),
        suffix=if(seconds)str(R.string.workout_seconds_short)else "",delta={
            ((e.count.toIntOrNull()?:slot.min)+it*(if(seconds)5 else 1)).coerceIn(1,3600).toString()
        }){edit(e.copy(count=it))}
    if(slot.bilateralCheck){
        Detail(str(R.string.workout_both),Sea)
        Row(Modifier.fillMaxWidth()) {
            Toggle(str(R.string.workout_left),e.left,{edit(e.copy(left=it))},Modifier.weight(1f))
            Toggle(str(R.string.workout_right),e.right,{edit(e.copy(right=it))},Modifier.weight(1f))
        }
    }
    if(!slot.body)NumberField(str(R.string.workout_reserve_label),e.reserve,
        str(R.string.workout_reserve),optional=true,delta={
            ((e.reserve.toIntOrNull()?:0)+it).coerceIn(0,10).toString()
        }){edit(e.copy(reserve=it))}
    val attempted=e.count.isNotEmpty() && (slot.body || e.kg.isNotEmpty())
    if(attempted && !valid(slot,e.copy(left=true,right=true)))
        Detail(str(if(slot.body)R.string.workout_timeHelp else R.string.workout_help))
    Disclosure(expanded){expanded=!expanded}
    if(expanded){
        if(slot.load==LoadUnit.TOTAL) Toggle(str(R.string.workout_perSide),e.perSide,{edit(e.copy(perSide=it))})
        if(!slot.body){
            Detail(str(R.string.workout_rir))
            Field(R.string.workout_machine,e.machine){edit(e.copy(machine=it))}
            Field(R.string.workout_setting,e.setting){edit(e.copy(setting=it))}
        }
        Field(R.string.workout_note,e.note){edit(e.copy(note=it))}
    }
}

@Composable fun Workout(s:Session,plan:Plan,catalog:Map<String,Exercise>,pos:Pair<Int,Int>?,previous:Entry?,
    change:(Session)->Unit,pick:(Pair<Int,Int>?)->Unit,list:()->Unit,end:()->Unit,pause:()->Unit,
    guide:(Exercise)->Unit,program:()->Unit) {
    val target=pos?:s.pending()
    var options by remember{mutableStateOf(false)}
    val i=target?.first?:0
    val j=target?.second?:0
    val slot=s.slots[i]
    val item=catalog.getValue(slot.code)
    val e=s.entry(i,j)
    val correcting=e.saved!=null
    var adjusted by remember(s.id,i,j,e.saved){mutableStateOf(e)}
    val entry=if(correcting)adjusted else e
    val large=LocalDensity.current.fontScale>1.3f
    BoxWithConstraints(Modifier.fillMaxSize().background(CanvasBlack)) {
        val compact=maxHeight<460.dp || (large && maxHeight<650.dp)
        Column(Modifier.fillMaxSize()) {
            if(!compact) SessionHeader(s,pause,list,end)
            BoxWithConstraints(Modifier.weight(1f).fillMaxWidth()){
                val height=(maxHeight-459.dp).coerceIn(132.dp,(maxWidth*.465f).coerceIn(144.dp,255.dp))
                key(s.id,i,j,slot.code) {
                    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())){
                        if(compact) SessionHeader(s,pause,list,end)
                        Column(Modifier.fillMaxWidth().padding(16.dp,12.dp,16.dp,20.dp)){
                            if(target==null){
                                Title(str(R.string.workout_ready))
                                Spacer(Modifier.height(12.dp))
                                Action(str(R.string.workout_finish),click=end)
                            }else{
                                val canSwap=plan.choices(s.day,i).size>1 &&
                                    s.entries.none{it.key.first==i && it.value.saved!=null}
                                ExercisePreview(item,slot,height,canSwap,{options=true},{guide(item)})
                                Spacer(Modifier.height(12.dp))
                                Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically){
                                    SetBadge(j,slot.sets)
                                    if(slot.optional) {
                                        Spacer(Modifier.weight(1f))
                                        TextButton({change(s.replace(i,slot.copy(skipped=true)));pick(null)}){
                                            Text(str(R.string.workout_skipSet))
                                        }
                                    }
                                }
                                Spacer(Modifier.height(9.dp))
                                Column(verticalArrangement=Arrangement.spacedBy(8.dp)){
                                    Form(slot,entry){if(correcting)adjusted=it else change(s.draft(i,j,it))}
                                }
                                Spacer(Modifier.height(12.dp))
                                if(previous!=null){
                                    Block{
                                        Tag(str(R.string.workout_previous))
                                        Text(listOf(previous.machine,previous.setting,
                                            if(slot.body)"" else previous.kg+" "+slot.loadLabel(previous.perSide),
                                            previous.count+if(slot.unit==RepUnit.SECONDS)" s" else " ×",
                                            previous.reserve.takeIf{it.isNotBlank()}?.let{"RIR "+it}.orEmpty()
                                        ).filter{it.isNotBlank()}.joinToString(" · "))
                                        if(!slot.body && !correcting)TextButton({
                                            change(s.draft(i,j,e.copy(kg=previous.kg,machine=previous.machine,
                                                setting=previous.setting,perSide=previous.perSide)))
                                        }){Text(str(R.string.workout_repeat))}
                                    }
                                }
                                TextButton(program){Text(str(R.string.workout_setup))}
                                TextButton({change(s.copy(rest=Rest(System.currentTimeMillis()+slot.restMin*1000L)))}){
                                    Text(str(R.string.workout_startRest))
                                }
                            }
                            OutlinedButton(pause,Modifier.fillMaxWidth().heightIn(min=48.dp)){Text(str(R.string.workout_pause))}
                        }
                    }
                }
            }
            SessionDock(s.rest,{change(s.copy(rest=it))},
                if(target==null)null else str(if(correcting)R.string.workout_edit else R.string.workout_save),
                target!=null && valid(slot,entry)){
                if(target!=null){
                    if(correcting) change(s.copy(entries=s.entries+(target to entry)))
                    else change(s.record(i,j,System.currentTimeMillis()))
                    pick(null)
                }
            }
        }
    }
    if(options) AlertDialog(onDismissRequest={options=false},title={Title(str(R.string.workout_change),20)},text={
        Column(Modifier.verticalScroll(rememberScrollState()),verticalArrangement=Arrangement.spacedBy(9.dp)){
            if(e!=Entry())Detail(str(R.string.workout_sideWarning),Orange)
            plan.choices(s.day,i).forEach { opt ->
                val label=opt.name(catalog.getValue(opt.code))
                Title(label,18)
                Detail(str(R.string.workout_choiceLabel,opt.target(),opt.restLabel()))
                if(opt.condition.isNotBlank())Detail(opt.condition)
                if(opt.code=="F18" && s.slots[3].code=="R1") {
                    TextButton({
                        change(s.replace(i,opt).replace(3,plan.choices(s.day,3).first{it.code=="F11"}));options=false
                    },enabled=s.entries.none{it.key.first==3 && it.value.saved!=null}){Text(str(R.string.workout_standard))}
                    TextButton({change(s.replace(i,opt));options=false}){Text(str(R.string.workout_direct))}
                }else TextButton({change(s.replace(i,opt));options=false},enabled=opt.code!=slot.code){
                    Text(if(opt.code==slot.code)str(R.string.workout_selected) else str(R.string.workout_choose,label))
                }
            }
        }
    },confirmButton={TextButton({options=false}){Text(str(R.string.workout_cancel))}})
}

@Composable fun SeriesList(s:Session,catalog:Map<String,Exercise>,back:()->Unit,pick:(Pair<Int,Int>)->Unit,guide:(Exercise)->Unit){
    Page(s.id){
        Header(str(R.string.workout_title,s.day.name),back)
        Detail(str(R.string.workout_display))
        s.slots.forEachIndexed{i,slot->
            Block{
                val item=catalog.getValue(slot.code)
                MoveRow(item,slot){guide(item)}
                if(slot.skipped) Detail(str(be.fitnessforge.designsystem.R.string.designsystem_skip))
                else repeat(slot.sets){ j->
                    val e=s.entry(i,j)
                    OutlinedButton({pick(i to j)},Modifier.fillMaxWidth().heightIn(min=48.dp)){
                        Text(str(R.string.workout_set,j+1,slot.sets)+"  ·  "+if(e.saved==null)str(R.string.workout_pending) else str(R.string.workout_done))
                    }
                }
            }
        }
    }
}

@Composable fun Finish(s:Session,change:(Session)->Unit,back:()->Unit,finish:()->Unit){
    Page(s.id){
        Header(str(R.string.workout_summary,s.day.name),back)
        Title(str(R.string.workout_entry,s.done,s.total))
        Detail(str(R.string.workout_duration,clock(s.activeMs(System.currentTimeMillis()))),Mint)
        if(s.done==0)Detail(str(R.string.workout_empty),Orange)
        else if(s.done<s.total)Detail(str(R.string.workout_partial),Orange)
        OutlinedTextField(s.cardio,{v->if(v.isEmpty() || v.toIntOrNull() in 0..1440)change(s.copy(cardio=v))},
            Modifier.fillMaxWidth(),label={Text(str(R.string.workout_minutes))},keyboardOptions=KeyboardOptions(keyboardType=KeyboardType.Number))
        Field(R.string.workout_comments,s.note){change(s.copy(note=it))}
        Action(str(R.string.workout_end),s.done>0,finish)
        TextButton(back){Text(str(R.string.workout_returnSet))}
    }
}
