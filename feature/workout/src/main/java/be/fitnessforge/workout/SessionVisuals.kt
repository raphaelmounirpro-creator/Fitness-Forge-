package be.fitnessforge.workout

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import be.fitnessforge.designsystem.*
import be.fitnessforge.model.*

internal val CanvasBlack=Color(0xFF0F1115)
internal val SurfaceTop=Color(0xFF1E2128)
internal val SurfaceBase=Color(0xFF171A20)
internal val Hairline=Color(0xFF383F4C)
internal val Subdued=Color(0xFFA8B2C1)
internal val Accent=Color(0xFFFF804B)
internal val Sea=Color(0xFF75C9B9)
internal val PanelBrush=Brush.verticalGradient(listOf(SurfaceTop,SurfaceBase))

// The light only spills outside the border. No device-specific blur or software layer.
internal fun Modifier.edgeLight(color:Color,radius:Dp,spread:Dp)=drawBehind {
    for (step in 1..8) {
        val offset=spread.toPx()*step/8
        drawRoundRect(color.copy(alpha=color.alpha*(9-step)/36f),
            topLeft=Offset(-offset,-offset),size=Size(size.width+2*offset,size.height+2*offset),
            cornerRadius=CornerRadius(radius.toPx()+offset), style=Stroke(spread.toPx()/7))
    }
}

@Composable internal fun SessionHeader(session:Session,pause:()->Unit,list:()->Unit,end:()->Unit) {
    val progress=session.done.toFloat()/session.total.coerceAtLeast(1)
    val scale=LocalDensity.current.fontScale
    val badge: @Composable ()->Unit = {
        val shape=RoundedCornerShape(9.dp)
        Column(Modifier.width(IntrinsicSize.Max)
            .background(Color(0xFF252A33),shape).border(1.dp,Color(0xFF414957),shape)
            .padding(horizontal=9.dp,vertical=5.dp),verticalArrangement=Arrangement.spacedBy(3.dp)) {
            Text(str(R.string.workout_progress,session.day.name,session.done,session.total).uppercase(),
                color=Subdued,fontSize=12.sp,lineHeight=15.sp,fontWeight=FontWeight.SemiBold)
            // Let the label set the badge width, leaving space for both actions.
            LinearProgressIndicator(progress={progress}, modifier=Modifier.fillMaxWidth().width(0.dp).height(6.dp),
                color=Accent,trackColor=CanvasBlack,gapSize=0.dp,drawStopIndicator={})
        }
    }
    Column(Modifier.fillMaxWidth().background(Brush.horizontalGradient(listOf(SurfaceBase,Color(0xFF181C24))))){
        BoxWithConstraints(Modifier.fillMaxWidth()){
            val stack=maxWidth/scale<345.dp
            Column {
                Row(Modifier.fillMaxWidth().heightIn(min=52.dp).padding(horizontal=4.dp),
                    verticalAlignment=Alignment.CenterVertically) {
                    IconButton(onClick=pause){Icon(Icons.AutoMirrored.Filled.ArrowBack,str(R.string.workout_pause),tint=Subdued)}
                    if(!stack) badge()
                    Spacer(Modifier.weight(1f))
                    TextButton(onClick=list,contentPadding=PaddingValues(horizontal=7.dp)){
                        Text(str(R.string.workout_list),color=Color.White,fontSize=15.sp)
                    }
                    TextButton(onClick=end,contentPadding=PaddingValues(horizontal=7.dp)){
                        Text(str(R.string.workout_finish),color=Subdued,fontSize=15.sp)
                    }
                }
                if(stack)Box(Modifier.padding(start=16.dp,end=16.dp,bottom=6.dp)){badge()}
            }
        }
        HorizontalDivider(color=Hairline)
    }
}

@Composable private fun Sliders(){
    Canvas(Modifier.size(15.dp)) {
        val stroke=1.2.dp.toPx()
        for(i in 0..2) {
            val y=size.height*(i+1)/4f
            val x=size.width*listOf(.63f,.28f,.72f)[i]
            drawLine(Accent,Offset(1f,y),Offset(size.width-1f,y),strokeWidth=stroke,cap=StrokeCap.Round)
            drawCircle(CanvasBlack,2.dp.toPx(),Offset(x,y))
            drawCircle(Accent,1.7.dp.toPx(),Offset(x,y),style=Stroke(stroke))
        }
    }
}

@Composable internal fun ExercisePreview(
    item:Exercise,slot:Slot,height:Dp,canSwap:Boolean,swap:()->Unit,open:()->Unit
){
    Title(slot.name(item),26)
    val edit: @Composable ()->Unit = {
        Row(Modifier.clip(RoundedCornerShape(8.dp)).clickable(role=Role.Button,onClick=swap)
            .heightIn(min=48.dp),horizontalArrangement=Arrangement.spacedBy(6.dp),
            verticalAlignment=Alignment.CenterVertically) {
            Sliders()
            Text(str(R.string.workout_variant),color=Accent,fontSize=13.sp,lineHeight=17.sp)
        }
    }
    val meta: @Composable ()->Unit = {
        val rest=slot.restLabel().replace(' ','\u00A0')
        Text(str(R.string.workout_meta,slot.target(),rest),color=Accent,
            fontSize=14.sp,lineHeight=19.sp)
    }
    BoxWithConstraints(Modifier.fillMaxWidth()){
        if(canSwap && maxWidth/LocalDensity.current.fontScale<320.dp){
            Column{meta(); edit()}
        }else{
            Row(Modifier.fillMaxWidth().heightIn(min=34.dp),verticalAlignment=Alignment.CenterVertically,
                horizontalArrangement=Arrangement.spacedBy(6.dp)){
                Box(Modifier.weight(1f)){meta()}
                if(canSwap)edit()
            }
        }
    }
    if(!canSwap)Spacer(Modifier.height(4.dp))
    val frame=RoundedCornerShape(16.dp)
    val overlay=RoundedCornerShape(9.dp)
    Box(Modifier.fillMaxWidth().height(height).clip(frame)
        .background(Brush.linearGradient(listOf(Color(0xFF3A4149),Color(0xFF23272D),Color(0xFF454B52))))
        .border(1.dp,Color(0xFF5C646B),frame)
        .clickable(role=Role.Button,onClick=open).padding(10.dp),contentAlignment=Alignment.Center){
        WorkoutPhoto(item,Modifier.matchParentSize().clip(RoundedCornerShape(11.dp)))
        Row(Modifier.edgeLight(Color(0xA6FB703B),9.dp,9.dp)
            .background(Brush.verticalGradient(listOf(Color(0xDC98583E),Color(0xEB844832))),overlay)
            .border(1.25.dp,Color(0xFFFF9E76),overlay).padding(horizontal=10.dp,vertical=6.dp),
            horizontalArrangement=Arrangement.spacedBy(5.dp),verticalAlignment=Alignment.CenterVertically) {
            Icon(Icons.Default.PlayArrow,null,Modifier.size(18.dp),tint=Color.White)
            Text(str(R.string.workout_info),color=Color.White,fontSize=15.sp,lineHeight=19.sp,
                fontWeight=FontWeight.SemiBold,textAlign=TextAlign.Center)
        }
    }
    Spacer(Modifier.height(12.dp))
    Text(if(slot.inclined) str(R.string.workout_inc) else item.cue,
        color=Color(0xFFB6C0CB),fontSize=15.sp,lineHeight=20.sp)
}

@Composable internal fun SetBadge(index:Int,count:Int){
    val shape=RoundedCornerShape(6.dp)
    Text(str(R.string.workout_set,index+1,count).uppercase(),
        Modifier.background(Color(0xFF152C29),shape).border(1.dp,Color(0xFF2C584F),shape)
            .padding(9.dp,3.dp),color=Sea,fontSize=12.sp,lineHeight=16.sp,fontWeight=FontWeight.SemiBold)
}
