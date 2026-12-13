package be.fitnessforge.model

import java.util.UUID

enum class Template { A, B, C }
enum class LoadUnit { TOTAL, PER_SIDE, PER_DUMBBELL, BODYWEIGHT }
enum class RepUnit { REPS, SECONDS, REPS_PER_LIMB }

data class Cue(val label:String, val text:String, val breath:String)
data class Exercise(
    val code:String, val title:String, val muscles:String, val source:String,
    val cue:String, val error:String, val fix:String, val action:String, val steps:List<Cue>,
    val stacked:Boolean, val actionIndex:Int, val guide:List<String>
)

data class Slot(
    val code:String, val sets:Int, val min:Int, val max:Int, val restMin:Int, val restMax:Int,
    val optional:Boolean, val unit:RepUnit, val load:LoadUnit, val groups:List<String>,
    val condition:String="", val skipped:Boolean=false
) {
    val body get()=load==LoadUnit.BODYWEIGHT
    val bilateralCheck get()=unit==RepUnit.REPS_PER_LIMB
    val inclined get()=code=="F6" && condition.isNotEmpty()
}
data class Plan(
    val version:String, val slots:Map<Template,List<Slot>>, val alternatives:Map<String,List<Slot>>,
    val groups:List<String>
) {
    fun choices(day:Template,index:Int)=listOf(slots.getValue(day)[index])+alternatives[day.name+index].orEmpty()
}

data class Entry(
    val kg:String="", val count:String="", val reserve:String="", val machine:String="",
    val setting:String="", val note:String="", val left:Boolean=false, val right:Boolean=false,
    val perSide:Boolean=false, val saved:Long?=null
)
data class Rest(val until:Long=0,val held:Long=0) {
    fun remaining(now:Long)=if(held>0) held else (until-now).coerceAtLeast(0)
    fun freeze(now:Long)=Rest(held=remaining(now))
    fun restart(now:Long)=if(held>0) Rest(until=now+held) else this
    fun adjust(now:Long,seconds:Int):Rest {
        val duration=(remaining(now)+seconds*1000L).coerceIn(0L,3600000L)
        return when { duration==0L -> Rest(); held>0 -> Rest(held=duration); else -> Rest(now+duration) }
    }
}
data class Session(
    val id:String=UUID.randomUUID().toString(),val version:String,val day:Template,
    val week:Int,val started:Long,val slots:List<Slot>,val entries:Map<Pair<Int,Int>,Entry> = emptyMap(),
    val pausedAt:Long?=null,val inactive:Long=0,val finished:Long?=null,val finishDate:String="",
    val rest:Rest=Rest(),val note:String="",val cardio:String=""
) {
    val active get()=pausedAt==null && finished==null
    val done get()=entries.values.count{it.saved!=null}
    val total get()=slots.filterNot{it.skipped}.sumOf{it.sets}
    fun activeMs(now:Long)=((finished?:pausedAt?:now)-started-inactive).coerceAtLeast(0)
    fun entry(i:Int,j:Int)=entries[i to j]?:Entry()
    fun pending():Pair<Int,Int>? {
        for((i,slot) in slots.withIndex()) if(!slot.skipped)
            for(j in 0 until slot.sets) if(entry(i,j).saved==null) return i to j
        return null
    }
}
data class Stats(val total:Int,val groups:Map<String,Int>,val sessions:Int,val cardio:Int)
