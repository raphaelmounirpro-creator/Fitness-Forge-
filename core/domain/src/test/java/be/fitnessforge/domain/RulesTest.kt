package be.fitnessforge.domain

import be.fitnessforge.model.*
import java.time.LocalDate
import org.junit.Assert.*
import org.junit.Test

class RulesTest {
    private val plan = parsePlan(checkNotNull(javaClass.getResourceAsStream("/programs/fitness-forge-3j.v1.json")).bufferedReader().readText())
    private fun session(day: Template = Template.A, start: Long = 1L) = startSession(plan, day, start, 1)
    private val day = LocalDate.of(2026, 12, 13)

    @Test fun weeklyVolume() {
        assertEquals(listOf(12, 10, 12), Template.entries.map { plan.slots.getValue(it).filterNot { s -> s.optional }.sumOf { s -> s.sets } })
        assertEquals(36, plan.slots.values.flatten().sumOf { it.sets })
        assertEquals(listOf("F7","F9","F2","R1","G1","F12","F13"), session(Template.B).slots.map { it.code })
        assertEquals(8, session().slots[1].min)
        assertEquals(10, session(Template.B).slots[2].min)
    }
    @Test fun lastFinishedDeterminesRotation() {
        val b = session(Template.B, 200).copy(finished=300)
        val a = session().copy(finished=400)
        assertEquals(Template.A, next(listOf(session(Template.C).copy(pausedAt=42))))
        assertEquals(Template.C, next(listOf(b)))
        assertEquals(Template.B, next(listOf(a,b)))
        assertEquals(Template.A, next(listOf(session(Template.C).copy(finished=700))))
    }
    @Test fun weeksUseCalendarDays() {
        assertEquals(1, week(day,day.minusDays(1)))
        assertEquals(1, week(day,day.plusDays(6)))
        assertEquals(2, week(day,day.plusDays(7)))
        assertEquals(8, week(day,day.plusDays(60)))
    }
    @Test fun bothSidesRequired() {
        val slots = plan.slots.values.flatten().filter { it.unit==RepUnit.REPS_PER_LIMB }
        assertEquals(setOf("F5","R1","G1"),slots.map{it.code}.toSet())
        for(s in slots) {
            val entry = Entry(count="10",kg=if(s.body) "" else "5",left=true)
            assertFalse(valid(s,entry))
            assertTrue(valid(s,entry.copy(right=true)))
        }
    }
    @Test fun loadStepsAcceptCommaAndStayBounded() {
        assertEquals("45",addLoad("42,5",2.5))
        assertEquals("0",addLoad("1",-2.5))
        assertEquals("1500",addLoad("1499",2.5))
        assertEquals("0.7",(1..7).fold("0"){v,_->addLoad(v,0.1)})
        for(value in listOf("-1","NaN","10000","", "12,5,1"))assertFalse(valid(session().slots.first(),Entry(count="12",kg=value)))
        assertTrue(valid(session().slots.first(),Entry(count="12",kg="12,5")))
    }
    @Test fun variantsUseTheirOwnUnitsAndLimits() {
        val m2=plan.choices(Template.A,5).single{it.code=="M2"}
        assertEquals(LoadUnit.PER_DUMBBELL,m2.load)
        assertFalse(valid(m2,Entry(count="12")))
        assertTrue(valid(m2,Entry(count="12",kg="4")))
        assertEquals(12,plan.choices(Template.B,0).single{it.code=="F18"}.min)
        assertEquals(RepUnit.SECONDS,plan.choices(Template.B,4).single{it.code=="F6"}.unit)
        assertEquals(10,plan.choices(Template.C,2).single{it.code=="F16"}.min)
    }
    @Test fun newSetStartsRestAndAdvancesOnlyOnce() {
        val s=session().draft(0,0,Entry(count="12",kg="30"))
        val saved=s.record(0,0,1000)
        assertEquals(121000L,saved.rest.until)
        assertEquals(0 to 1,saved.pending())
        assertEquals("",saved.entry(0,1).kg)
        assertEquals(1,saved.done)
        assertEquals(saved,saved.record(0,0,1900))
        assertEquals(saved,saved.replace(0,saved.slots[2]))
        assertEquals(saved,saved.record(0,1,1900))
    }
    @Test fun pausesAndRestSurviveRestart() {
        val live=session(start=1000).copy(rest=Rest(until=11000))
        val pause=live.pause(4000)
        assertEquals(7000L,pause.rest.remaining(79000))
        val resumed=pause.resume(10000)
        assertEquals(3000L,resumed.activeMs(10000))
        assertEquals(0L,resumed.rest.remaining(19000))
        assertEquals(7000L,resumed.rest.remaining(10000))
    }
    @Test fun actualUsesValidatedSetsOnly() {
        val a=session().draft(0,0,Entry(count="11",kg="15")).record(0,0,1)
        val done=a.copy(finished=2,finishDate=day.toString())
        assertEquals(0,weekStats(listOf(a),day).total)
        assertEquals(1,weekStats(listOf(done),day).total)
        assertEquals(1,weekStats(listOf(done),day).groups["Quadriceps"])
        assertEquals(1,weekStats(listOf(done),day).groups["Fessiers"])
        assertEquals(0,weekStats(listOf(done),day.plusDays(7)).total)
    }
}
