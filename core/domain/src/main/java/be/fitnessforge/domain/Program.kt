package be.fitnessforge.domain

import be.fitnessforge.model.*
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import kotlinx.serialization.json.*

fun parsePlan(text:String):Plan {
    val json=Json.parseToJsonElement(text).jsonObject
    val groups=json.getValue("groups").jsonObject
    fun parse(items:JsonElement)=items.jsonArray.map { row ->
        val v=row.jsonArray
        val code=v[0].jsonPrimitive.content
        val rep=when(code){
            "F6" -> RepUnit.SECONDS
            "F5","R1","G1" -> RepUnit.REPS_PER_LIMB
            else -> RepUnit.REPS
        }
        val load=when(code){
            "G1","F6","M1" -> LoadUnit.BODYWEIGHT
            "M2" -> LoadUnit.PER_DUMBBELL
            else -> LoadUnit.TOTAL
        }
        fun int(n:Int)=v[n].jsonPrimitive.int
        Slot(code,int(1),int(2),int(3),int(4),int(5),v.getOrNull(6)?.jsonPrimitive?.boolean?:false,
            rep,load,groups.filterValues{JsonPrimitive(code) in it.jsonArray}.keys.toList(),
            v.getOrNull(7)?.jsonPrimitive?.content.orEmpty()).also {
                require(it.groups.isNotEmpty() && it.sets>0 && it.min in 1..it.max && it.restMin in 1..it.restMax)
            }
    }
    val days=json.getValue("days").jsonObject
    return Plan(json.getValue("id").jsonPrimitive.content,
        Template.entries.associateWith{parse(days.getValue(it.name))},
        json.getValue("choices").jsonObject.mapValues{parse(it.value)},groups.keys.toList())
}

fun next(history:List<Session>):Template {
    val last=history.filter{it.finished!=null}.maxByOrNull{it.finished!!} ?: return Template.A
    return Template.entries[(last.day.ordinal+1)%Template.entries.size]
}
fun week(start:LocalDate,now:LocalDate)=(1+ChronoUnit.DAYS.between(start,now)/7).coerceIn(1,8).toInt()
fun startSession(plan:Plan,day:Template,now:Long,week:Int)=Session(
    day=day,started=now,week=week,slots=plan.slots.getValue(day),version=plan.version)

fun Session.pause(now:Long)=if(active) copy(pausedAt=now,rest=rest.freeze(now)) else this
fun Session.resume(now:Long):Session {
    val paused=pausedAt ?: return this
    if(finished!=null) return this
    return copy(pausedAt=null,inactive=inactive+(now-paused).coerceAtLeast(0),rest=rest.restart(now))
}
fun Session.replace(i:Int,slot:Slot):Session {
    if(!active || entries.any{it.key.first==i && it.value.saved!=null}) return this
    return copy(slots=slots.toMutableList().apply{set(i,slot)},entries=entries.filterKeys{it.first!=i})
}

fun valid(slot:Slot,e:Entry):Boolean {
    if(slot.bilateralCheck && !(e.left && e.right))return false
    if(e.count.toIntOrNull() !in 1..3600) return false
    if(e.reserve.isNotEmpty() && e.reserve.toIntOrNull() !in 0..10) return false
    if(slot.body) return e.kg.isEmpty()
    val value=e.kg.replace(',','.').toDoubleOrNull() ?: return false
    return value in 0.0..1500.0 && e.kg.matches(Regex("[0-9]+([.,][0-9]{1,2})?"))
}
fun addLoad(value:String,delta:Double):String {
    val current=value.replace(',','.').toBigDecimalOrNull()?:java.math.BigDecimal.ZERO
    return (current+delta.toBigDecimal()).coerceIn(java.math.BigDecimal.ZERO,1500.toBigDecimal()).stripTrailingZeros().toPlainString()
}
fun Session.draft(i:Int,j:Int,e:Entry):Session {
    if(!active || slots[i].skipped || j !in 0 until slots[i].sets || entry(i,j).saved!=null) return this
    return copy(entries=entries+((i to j) to e.copy(saved=null)))
}
fun Session.record(i:Int,j:Int,now:Long):Session {
    val e=entry(i,j)
    if(!active || slots[i].skipped || j !in 0 until slots[i].sets || e.saved!=null || !valid(slots[i],e))return this
    return copy(entries=entries+((i to j) to e.copy(saved=now)),rest=Rest(now+slots[i].restMin*1000L))
}
fun weekStats(all:List<Session>,today:LocalDate):Stats {
    val current=all.filter{it.finished!=null && ChronoUnit.DAYS.between(LocalDate.parse(it.finishDate),today) in 0L..6L}
    val groups=current.flatMap { s ->
        s.entries.filterValues{it.saved!=null}.keys.flatMap{s.slots[it.first].groups}
    }.groupingBy{it}.eachCount()
    return Stats(current.sumOf{it.done},groups,current.size,current.sumOf{it.cardio.toIntOrNull()?:0})
}
