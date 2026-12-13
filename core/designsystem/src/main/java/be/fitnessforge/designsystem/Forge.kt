package be.fitnessforge.designsystem

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.util.LruCache
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.graphics.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import be.fitnessforge.model.*
import kotlinx.coroutines.*

val Orange=Color(0xFFFF8050)
val Mint=Color(0xFF91E5CF)
val Dim=Color(0xFFB7C1C9)
val Ink=Color(0xFF101316)
val Panel=Color(0xFF1D2227)
val Line=Color(0xFF343E45)
val Radius=RoundedCornerShape(19.dp)

@Composable fun ForgeTheme(content:@Composable ()->Unit){
    MaterialTheme(colorScheme=darkColorScheme(primary=Orange,onPrimary=Ink,secondary=Mint,
        background=Ink,onBackground=Color.White,surface=Panel,onSurface=Color.White,
        surfaceVariant=Line,onSurfaceVariant=Dim,outline=Color(0xFF89969C),
        secondaryContainer=Line,onSecondaryContainer=Color.White),content=content)
}
@Composable fun Title(s:String, size:Int=26) {
    Text(s,fontSize=size.sp,lineHeight=(size+5).sp,fontWeight=FontWeight.Bold,letterSpacing=(-0.55).sp)
}
@Composable fun Detail(s:String,color:Color=Dim) { Text(s,fontSize=14.sp,lineHeight=20.sp,color=color) }
@Composable fun Tag(s:String,color:Color=Orange) {
    Text(s.uppercase(),fontSize=12.sp,lineHeight=17.sp,letterSpacing=1.sp,fontWeight=FontWeight.Bold,color=color)
}
@Composable fun Page(key:Any,content:@Composable ColumnScope.()->Unit) {
    key(key) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(18.dp,12.dp,18.dp,26.dp),
            verticalArrangement=Arrangement.spacedBy(14.dp),content=content)
    }
}
@Composable fun Header(title:String,onBack:(()->Unit)?=null,aside:@Composable ()->Unit={}) {
    Row(Modifier.fillMaxWidth().heightIn(min=48.dp),verticalAlignment=Alignment.CenterVertically){
        if(onBack!=null) IconButton(onClick=onBack){Icon(Icons.AutoMirrored.Filled.ArrowBack,str(R.string.designsystem_back))}
        Box(Modifier.weight(1f)){Title(title,22)}
        aside()
    }
}
@Composable fun Block(modifier:Modifier=Modifier,content:@Composable ColumnScope.()->Unit) {
    Column(modifier.fillMaxWidth().background(Panel,Radius).padding(16.dp),
        verticalArrangement=Arrangement.spacedBy(10.dp),content=content)
}
@Composable fun Action(label:String,enabled:Boolean=true,click:()->Unit){
    Button(click,Modifier.fillMaxWidth().heightIn(min=55.dp),enabled=enabled,shape=RoundedCornerShape(15.dp)){
        Text(label,fontWeight=FontWeight.Bold,fontSize=17.sp)
    }
}
@Composable fun Choices(labels:List<String>,selected:Int,select:(Int)->Unit) {
    Row(Modifier.fillMaxWidth().background(Panel, RoundedCornerShape(15.dp)).padding(4.dp),horizontalArrangement=Arrangement.spacedBy(4.dp)){
        labels.forEachIndexed{i,label->
            val on=selected==i
            val colors=ButtonDefaults.buttonColors(containerColor=if(on) Orange else Panel,contentColor=if(on) Ink else Dim)
            Button({select(i)},Modifier.weight(1f).heightIn(min=48.dp),shape=RoundedCornerShape(12.dp),
                colors=colors,contentPadding=PaddingValues(3.dp)) {Text(label,fontWeight=FontWeight.Bold)}
        }
    }
}

private val cache=object:LruCache<String,Bitmap>(32*1024*1024){
    override fun sizeOf(key:String,value:Bitmap)=value.byteCount
}
@Composable private fun rememberPhoto(item:Exercise,part:Int,small:Boolean):Bitmap? {
    val context=LocalContext.current
    val key=item.code+"-"+part+"-"+small
    val bitmap by key(key){ produceState(cache.get(key)){
        value=withContext(Dispatchers.IO){
            cache.get(key)?:run {
                val options=BitmapFactory.Options().apply{inSampleSize=if(small)4 else 1}
                val source=context.assets.open("photos/"+item.code+".webp").use{BitmapFactory.decodeStream(it,null,options)}!!
                val image=if(part==0) source else {
                    val w=if(item.stacked) source.width else source.width/2
                    val h=if(item.stacked) source.height/2 else source.height
                    Bitmap.createBitmap(source,if(part==2)source.width-w else 0,if(part==2)source.height-h else 0,w,h)
                }
                cache.put(key,image)
                image
            }
        }
    } }
    return bitmap
}

@Composable fun Photo(item:Exercise,part:Int,modifier:Modifier=Modifier,small:Boolean=false) {
    val bitmap=rememberPhoto(item,part,small)
    val shape=if(small)RoundedCornerShape(10.dp) else Radius
    Box(modifier.clip(shape).background(Color(0xFFE2EBEE)),contentAlignment=Alignment.Center){
        bitmap?.let { Image(it.asImageBitmap(),if(small)null else item.title,Modifier.fillMaxSize(),contentScale=ContentScale.Fit) }
    }
}

/** Wide preview for the workout. The full comparison stays available on the guide screen. */
@Composable fun WorkoutPhoto(item:Exercise,modifier:Modifier=Modifier){
    val bitmap=rememberPhoto(item,2,false)
    val studio=Color(0xFFDEE6EB)
    Box(modifier.background(studio),contentAlignment=Alignment.Center){
        bitmap?.let {
            Image(it.asImageBitmap(),null,Modifier.aspectRatio(it.width.toFloat()/it.height,
                matchHeightConstraintsFirst=true).graphicsLayer {
                // In the second F7 photo the standing headroom is empty above the lowered shoulders.
                if(item.code=="F7"){
                    scaleX=1.38f
                    scaleY=1.38f
                    translationY=-size.height*.08f
                }
            }.drawWithCache {
                // Feather just the studio margins where the portrait meets the wide banner.
                val clear=studio.copy(alpha=0f)
                val sides=Brush.horizontalGradient(0f to studio,.042f to clear,.958f to clear,1f to studio)
                onDrawWithContent { drawContent(); drawRect(sides) }
            },contentScale=ContentScale.Fit)
        }
        Box(Modifier.matchParentSize().background(Brush.horizontalGradient(listOf(
            Color(0x73526069),Color(0x11526069),Color(0x0C526069),Color(0x73526069)
        ))))
    }
}
@Composable fun Slot.target()=str(R.string.designsystem_setline,sets,min,max,str(when(unit) {
    RepUnit.SECONDS->R.string.designsystem_seconds
    RepUnit.REPS_PER_LIMB->R.string.designsystem_limbs
    RepUnit.REPS->R.string.designsystem_reps
}))
@Composable fun Slot.restLabel()=str(R.string.designsystem_rest,if(restMin==restMax)restMin.toString() else "$restMin–$restMax")
@Composable fun Slot.loadLabel(side:Boolean=false)=str(when(load){
    LoadUnit.PER_DUMBBELL->R.string.designsystem_dumbbell
    LoadUnit.BODYWEIGHT->R.string.designsystem_body
    else -> if(side)R.string.designsystem_loadside else R.string.designsystem_total
})
@Composable fun Slot.name(item:Exercise)=if(inclined)str(R.string.designsystem_inclined) else item.title
@Composable fun MoveRow(item:Exercise,slot:Slot?=null,mark:String?=null,click:()->Unit){
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).clickable(onClick=click).padding(vertical=7.dp),
        verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(12.dp)){
        Photo(item,2,Modifier.size(76.dp,70.dp),true)
        Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(3.dp)){
            Text(slot?.name(item)?:item.title,fontWeight=FontWeight.SemiBold,fontSize=16.sp)
            Detail(slot?.target()?:item.muscles)
            if(mark!=null) Detail(mark,Mint) else if(slot?.optional==true)Detail(str(R.string.designsystem_optional),Orange)
        }
        Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight,null,tint=Dim)
    }
}
