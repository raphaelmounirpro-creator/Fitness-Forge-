package be.fitnessforge.exercises

import android.graphics.SurfaceTexture
import android.media.MediaPlayer
import android.net.Uri
import android.view.Surface
import android.view.TextureView
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import be.fitnessforge.designsystem.Radius

// A TextureView participates in Compose's scroll clipping, unlike the old separate video surface.
@Composable internal fun LocalClip(id:Int,failed:()->Unit){
    val context=LocalContext.current
    val owner=LocalLifecycleOwner.current
    val movie=remember(id){MediaPlayer()}
    var ready by remember(id){mutableStateOf(false)}
    var playing by remember(id){mutableStateOf(false)}
    var slow by remember(id){mutableStateOf(false)}
    var finished by remember(id){mutableStateOf(false)}
    val texture=remember(id){TextureView(context)}
    DisposableEffect(movie,owner){
        var released=false
        var output:Surface?=null
        fun detach(){
            if(!released)movie.setSurface(null)
            output?.release()
            output=null
        }
        fun attach(t:SurfaceTexture){
            if(released)return
            detach()
            output=Surface(t)
            movie.setSurface(output)
        }
        texture.surfaceTextureListener=object:TextureView.SurfaceTextureListener {
            override fun onSurfaceTextureAvailable(t:SurfaceTexture,w:Int,h:Int)=attach(t)
            override fun onSurfaceTextureSizeChanged(t:SurfaceTexture,w:Int,h:Int)=Unit
            override fun onSurfaceTextureUpdated(t:SurfaceTexture)=Unit
            override fun onSurfaceTextureDestroyed(t:SurfaceTexture):Boolean {detach();return true}
        }
        texture.surfaceTexture?.let(::attach)
        val listener=LifecycleEventObserver{_,event->
            if(event==Lifecycle.Event.ON_PAUSE && playing){
                movie.pause()
                playing=false
            }
        }
        owner.lifecycle.addObserver(listener)
        movie.setOnPreparedListener{
            ready=true
            if(owner.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)){
                it.start()
                playing=true
            }
        }
        movie.setOnCompletionListener{playing=false;finished=true}
        movie.setOnErrorListener{_,_,_->ready=false;playing=false;failed();true}
        runCatching {
            movie.setDataSource(context,Uri.parse("android.resource://"+context.packageName+"/"+id))
            movie.prepareAsync()
        }.onFailure{failed()}
        onDispose{
            released=true
            owner.lifecycle.removeObserver(listener)
            texture.surfaceTextureListener=null
            movie.release()
            detach()
        }
    }
    AndroidView(factory={texture},modifier=Modifier.fillMaxWidth().aspectRatio(1f).clip(Radius))
    Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(10.dp)){
        FilledTonalButton({
            if(playing) movie.pause()
            else {if(finished)movie.seekTo(0);movie.start();finished=false}
            playing=!playing
        },Modifier.weight(1f).heightIn(min=48.dp),enabled=ready){
            Text(str(when{playing->R.string.exercises_pause;finished->R.string.exercises_replay;else->R.string.exercises_play}))
        }
        OutlinedButton({
            val wasPlaying=playing
            movie.playbackParams=movie.playbackParams.setSpeed(if(slow)1f else .5f)
            if(!wasPlaying) movie.pause()
            slow=!slow
        },Modifier.weight(1f).heightIn(min=48.dp),enabled=ready&&!finished){
            Text(str(if(slow)R.string.exercises_normal else R.string.exercises_slow))
        }
    }
}
