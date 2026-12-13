package be.fitnessforge.app

import android.app.Application
import android.util.Log
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import be.fitnessforge.data.Repository
import be.fitnessforge.model.*
import be.fitnessforge.domain.*
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.*
import java.time.*

enum class Screen { HOME, CATALOG, PROGRESS, WORK, LIST, FINISH, PROGRAM }
data class Ui(
    val plan:Plan?=null, val catalog:Map<String,Exercise> = emptyMap(), val sessions:List<Session> = emptyList(),
    val selected:Template=Template.A, val screen:Screen=Screen.HOME, val parent:Screen=Screen.HOME,
    val guide:Exercise?=null, val focus:Pair<Int,Int>?=null, val loadingError:Boolean=false,
    val writingError:Boolean=false, val pending:Boolean=false
) {
    val live get()=sessions.firstOrNull{it.active}
    val recommended get()=live?.day?:sessions.filter{it.finished==null}.maxByOrNull{it.pausedAt?:0}?.day?:next(sessions)
    val weekNumber get()=sessions.minOfOrNull{it.started}?.let {
        week(Instant.ofEpochMilli(it).atZone(ZoneId.systemDefault()).toLocalDate(),LocalDate.now())
    }?:1
}
class Coach(application:Application):AndroidViewModel(application) {
    private val repo=Repository(application)
    private val state=MutableStateFlow(Ui())
    val ui=state.asStateFlow()
    private var current:Ui
        get()=state.value
        set(value){state.value=value}
    private val updates=Channel<Unit>(Channel.CONFLATED)
    private var stored=emptyList<Session>()

    init {
        viewModelScope.launch {
            try {
                val loaded=withContext(Dispatchers.IO){
                    val library=repo.catalog()
                    val plan=repo.plan()
                    for(day in Template.entries)for(i in plan.slots.getValue(day).indices)
                        require(plan.choices(day,i).all{it.code in library})
                    Ui(plan,library,repo.read())
                }
                stored=loaded.sessions
                current=loaded.copy(selected=loaded.recommended)
            } catch(e:Exception) {
                Log.e("Forge","Lecture locale impossible",e)
                current=Ui(loadingError=true)
                return@launch
            }
            // Only the latest complete state is needed. Never commit an older snapshot after a newer one.
            for(signal in updates) {
                val snapshot=current.sessions
                try {
                    val previous=stored.associateBy{it.id}
                    val changed=snapshot.filter{previous[it.id]!=it}
                    if(changed.isNotEmpty())withContext(Dispatchers.IO){repo.write(changed)}
                    stored=snapshot
                    current=current.copy(pending=current.sessions!=snapshot,writingError=false)
                } catch(e:Exception) {
                    if(e is CancellationException)throw e
                    Log.e("Forge","Écriture locale impossible",e)
                    current=current.copy(writingError=true)
                }
            }
        }
    }
    fun retry(){updates.trySend(Unit)}
    private fun save(sessions:List<Session>){
        current=current.copy(sessions=sessions,pending=true)
        retry()
    }
    fun select(day:Template){current=current.copy(selected=day)}
    fun screen(page:Screen){current=current.copy(screen=page,parent=current.screen)}
    fun guide(e:Exercise){current=current.copy(guide=e)}
    fun choose(pos:Pair<Int,Int>?){current=current.copy(screen=Screen.WORK,focus=pos)}
    fun change(s:Session) {
        val old=current.live?:return
        if(old.id!=s.id || old==s)return
        save(current.sessions.map{if(it.id==s.id)s else it})
    }
    fun start(){
        val now=System.currentTimeMillis()
        val day=current.selected
        val s=current.sessions.firstOrNull{it.day==day && it.finished==null}?.resume(now)
            ?: startSession(current.plan!!,day,now,current.weekNumber)
        val others=current.sessions.filterNot{it.id==s.id}.map{
            if(it.active)it.pause(now).copy(rest=Rest()) else it
        }
        save(listOf(s)+others)
        choose(null)
    }
    fun pause(){
        val s=current.live?:return
        change(s.pause(System.currentTimeMillis()))
        current=current.copy(screen=Screen.HOME,selected=s.day,focus=null)
    }
    fun finish(){
        val s=current.live?:return
        if(s.done==0)return
        change(s.copy(finished=System.currentTimeMillis(),finishDate=LocalDate.now().toString(),rest=Rest()))
        current=current.copy(screen=Screen.PROGRESS,selected=current.recommended,focus=null)
    }
    fun back(){
        when{
            current.guide!=null->current=current.copy(guide=null)
            current.screen==Screen.WORK->pause()
            current.screen==Screen.LIST || current.screen==Screen.FINISH->screen(Screen.WORK)
            current.screen==Screen.PROGRAM->screen(current.parent)
            else->screen(Screen.HOME)
        }
    }
}
