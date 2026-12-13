package be.fitnessforge.data

import android.content.Context
import androidx.room.*
import be.fitnessforge.model.*
import be.fitnessforge.domain.parsePlan
import org.json.JSONArray
import org.json.JSONObject

@Entity(tableName="session")
data class WorkoutRow(
    @PrimaryKey val id:String,val version:String,val day:String,val week:Int,val started:Long,
    val pausedAt:Long?,val inactive:Long,val finished:Long?,val finishDate:String,
    val restUntil:Long,val restHeld:Long,val note:String,val cardio:String
)
@Entity(tableName="session_exercise",primaryKeys=["sessionId","position"],
    foreignKeys=[ForeignKey(entity=WorkoutRow::class,parentColumns=["id"],childColumns=["sessionId"],onDelete=ForeignKey.CASCADE)])
data class MovementRow(
    val sessionId:String,val position:Int,val code:String,val sets:Int,val low:Int,val high:Int,
    val restMin:Int,val restMax:Int,val optional:Boolean,val unit:String,val load:String,
    val muscles:String,val condition:String,val skipped:Boolean
)
@Entity(tableName="set_entry",primaryKeys=["sessionId","position","number"],
    foreignKeys=[ForeignKey(entity=MovementRow::class,parentColumns=["sessionId","position"],
        childColumns=["sessionId","position"],onDelete=ForeignKey.CASCADE)])
data class SetRow(
    val sessionId:String,val position:Int,val number:Int,
    val kg:String,val reps:String,val reserve:String,val machine:String,val setting:String,
    val note:String,val leftDone:Boolean,val rightDone:Boolean,val perSide:Boolean,val saved:Long?
)
data class Snapshot(
    @Embedded val row:WorkoutRow,
    @Relation(parentColumn="id",entityColumn="sessionId") val movements:List<MovementRow>,
    @Relation(parentColumn="id",entityColumn="sessionId") val sets:List<SetRow>
) {
    fun session()=with(row) {
        Session(id,version,Template.valueOf(day),week,started,
            movements.sortedBy{it.position}.map{
                Slot(it.code,it.sets,it.low,it.high,it.restMin,it.restMax,it.optional,RepUnit.valueOf(it.unit),
                    LoadUnit.valueOf(it.load),it.muscles.split('|'),it.condition,it.skipped)
            },
            sets.associate{(it.position to it.number) to Entry(it.kg,it.reps,it.reserve,it.machine,it.setting,it.note,
                it.leftDone,it.rightDone,it.perSide,it.saved)},
            pausedAt,inactive,finished,finishDate,Rest(restUntil,restHeld),note,cardio)
    }
}
@Dao
abstract class ForgeDao {
    @Transaction @Query("SELECT * FROM session ORDER BY started DESC")
    abstract suspend fun all():List<Snapshot>
    @Upsert abstract suspend fun put(row:WorkoutRow)
    @Query("DELETE FROM session_exercise WHERE sessionId=:id")
    abstract suspend fun clearSlots(id:String)
    @Insert abstract suspend fun putMovements(movements:List<MovementRow>)
    @Insert abstract suspend fun putSets(sets:List<SetRow>)

    // The entire change, including pausing another workout, is committed together.
    @Transaction
    open suspend fun store(changed:List<Session>) {
        for(s in changed) with(s) {
            put(WorkoutRow(id,version,day.name,week,started,pausedAt,inactive,finished,finishDate,rest.until,rest.held,note,cardio))
            clearSlots(id)
            putMovements(slots.mapIndexed { i,m ->
                MovementRow(id,i,m.code,m.sets,m.min,m.max,m.restMin,m.restMax,m.optional,m.unit.name,
                    m.load.name,m.groups.joinToString("|"),m.condition,m.skipped)
            })
            putSets(entries.map { (key,e) ->
                SetRow(id,key.first,key.second,e.kg,e.count,e.reserve,e.machine,e.setting,e.note,e.left,e.right,e.perSide,e.saved)
            })
        }
    }
}

@Database(entities=[WorkoutRow::class,MovementRow::class,SetRow::class],version=1,exportSchema=true)
abstract class ForgeDatabase:RoomDatabase() {
    abstract fun workouts():ForgeDao
    companion object {
        fun open(context:Context)=Room.databaseBuilder(context.applicationContext,ForgeDatabase::class.java,"forge-pilot.db").build()
    }
}
class Repository(private val context:Context) {
    private val db=ForgeDatabase.open(context)
    private fun asset(path:String)=context.assets.open(path).bufferedReader().use{it.readText()}
    private fun JSONArray.objects()=List(length()){getJSONObject(it)}
    fun catalog():Map<String,Exercise>{
        val guide=JSONArray(asset("guide/exercises.json")).objects().associateBy{it.getString("id")}
        return JSONObject(asset("catalogue.json")).getJSONArray("exercises").objects().associate { obj ->
            val code=obj.getString("id")
            val plate=obj.getJSONObject("photo")
            code to Exercise(code,obj.getString("title"),obj.getString("group"),obj.getString("source"),
                plate.getString("tip"),obj.getString("error"),obj.getString("fix"),plate.getString("action"),
                obj.getJSONArray("steps").objects().map{Cue(it.getString("label"),it.getString("text"),it.getString("breath"))},
                plate.getString("layout")=="stack",plate.getInt("step"),
                guide[code]?.let { item -> listOf("setup","instructions","check","warning").map { item.optString(it) } }.orEmpty())
        }
    }
    fun plan()=parsePlan(checkNotNull(javaClass.getResourceAsStream("/programs/fitness-forge-3j.v1.json")).bufferedReader().use{it.readText()})
    suspend fun read()=db.workouts().all().map{it.session()}
    suspend fun write(changed:List<Session>)=db.workouts().store(changed)
    fun close()=db.close()
}
