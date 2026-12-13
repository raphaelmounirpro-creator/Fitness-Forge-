package be.fitnessforge.app

import android.os.Bundle
import androidx.activity.*
import androidx.activity.compose.*
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.automirrored.filled.List
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import be.fitnessforge.model.*
import be.fitnessforge.designsystem.*
import be.fitnessforge.home.*
import be.fitnessforge.workout.*
import be.fitnessforge.exercises.*
import be.fitnessforge.progress.Progress

class MainActivity:ComponentActivity(){
    override fun onCreate(savedInstanceState:Bundle?){
        super.onCreate(savedInstanceState)
        val bars=SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
        enableEdgeToEdge(statusBarStyle=bars,navigationBarStyle=bars)
        setContent{ ForgeTheme{ Root() } }
    }
}

@Composable private fun Root(vm:Coach=viewModel()){
    val u by vm.ui.collectAsStateWithLifecycle()
    val view=LocalView.current
    val inWorkout=u.live!=null && u.screen in listOf(Screen.WORK,Screen.LIST,Screen.FINISH)
    DisposableEffect(inWorkout){view.keepScreenOn=inWorkout;onDispose{view.keepScreenOn=false}}
    BackHandler(enabled=u.guide!=null || u.screen!=Screen.HOME){vm.back()}
    val tabs=listOf(Screen.HOME,Screen.CATALOG,Screen.PROGRESS)
    Scaffold(modifier=Modifier.imePadding(),bottomBar={
        if(u.screen in tabs && u.guide==null && u.plan!=null) NavigationBar(containerColor=Panel) {
            tabs.forEachIndexed{i,screen->
                NavigationBarItem(selected=u.screen==screen,onClick={vm.screen(screen)},
                    icon={Icon(listOf(Icons.Default.Home,Icons.AutoMirrored.Filled.List,Icons.Default.DateRange)[i],null)},
                    label={Text(str(listOf(R.string.home,R.string.library,R.string.progress)[i]))},
                    colors=NavigationBarItemDefaults.colors(indicatorColor=Orange,selectedIconColor=Ink,selectedTextColor=Orange))
            }
        }
    }) { padding->
        Column(Modifier.fillMaxSize().padding(padding),horizontalAlignment=Alignment.CenterHorizontally){
            if(u.writingError) {
                Text(str(R.string.writeFail),color=Orange)
                Button({vm.retry()}){Text(str(R.string.retry))}
            }
            Box(Modifier.widthIn(max=680.dp).fillMaxHeight()){
                val plan=u.plan
                val guide=u.guide
                val s=u.live
                when{
                    plan==null->Text(str(if(u.loadingError)R.string.problem else R.string.loading),Modifier.padding(28.dp))
                    guide!=null->Guide(guide,videos.getValue(guide.code),vm::back)
                    u.screen==Screen.PROGRAM->Program(u.weekNumber,vm::back)
                    u.screen==Screen.CATALOG->Library(u.catalog,vm::guide)
                    u.screen==Screen.PROGRESS->Progress(u.sessions,plan,u.catalog)
                    s!=null && u.screen==Screen.LIST->SeriesList(s,u.catalog,vm::back,vm::choose,vm::guide)
                    s!=null && u.screen==Screen.FINISH->Finish(s,vm::change,vm::back,vm::finish)
                    s!=null && u.screen==Screen.WORK->{
                        val pos=u.focus?:s.pending()
                        val prev=pos?.let{previous(u.sessions,s,it)}
                        Workout(s,plan,u.catalog,u.focus,prev,vm::change,vm::choose,
                            {vm.screen(Screen.LIST)},{vm.screen(Screen.FINISH)},vm::pause,vm::guide,{vm.screen(Screen.PROGRAM)})
                    }
                    else -> Home(plan,u.catalog,u.sessions,u.recommended,u.selected,u.weekNumber,
                        vm::select,vm::start,vm::guide){vm.screen(Screen.PROGRAM)}
                }
            }
        }
    }
}
private fun previous(history:List<Session>,active:Session,pos:Pair<Int,Int>):Entry? {
    val slot=active.slots[pos.first]
    val last=history.filter{it.finished!=null && it.version==active.version && slot in it.slots}.maxByOrNull{it.finished!!}?:return null
    return last.entry(last.slots.indexOf(slot),pos.second).takeIf{it.saved!=null}
}
