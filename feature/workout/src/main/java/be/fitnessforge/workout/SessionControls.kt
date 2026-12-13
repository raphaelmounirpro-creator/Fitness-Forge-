package be.fitnessforge.workout

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource as str
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.*
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import be.fitnessforge.model.Rest
import kotlinx.coroutines.delay

@Composable private fun StepControl(plus:Boolean,active:Boolean,label:String,click:()->Unit){
    val action=str(if(plus)R.string.workout_plus else R.string.workout_minus,label)
    val color=if(active)Accent else Color(0xFF515A68)
    val shape=RoundedCornerShape(10.dp)
    val glow=if(active)Modifier.edgeLight(Accent.copy(alpha=.68f),10.dp,10.dp) else Modifier
    Box(Modifier.size(48.dp).clip(RoundedCornerShape(12.dp))
        .clickable(role=Role.Button,onClick=click).semantics{contentDescription=action},
        contentAlignment=Alignment.Center){
        Canvas(Modifier.size(40.dp).then(glow)
            .background(if(active)Color(0xFF53342B) else Color(0xFF2C333D),shape)
            .border(1.3.dp,color,shape)) {
            val stroke=2.dp.toPx()
            val extent=6.5.dp.toPx()
            val tint=if(active)Color(0xFFFFEDE4) else Color(0xFFDFE5ED)
            drawLine(tint,center-Offset(extent,0f),center+Offset(extent,0f),stroke,StrokeCap.Round)
            if(plus)drawLine(tint,center-Offset(0f,extent),center+Offset(0f,extent),stroke,StrokeCap.Round)
        }
    }
}

@Composable internal fun NumberField(
    label:String,value:String,placeholder:String,suffix:String="",decimal:Boolean=false,optional:Boolean=false,
    delta:(Int)->String,edit:(String)->Unit
){
    var focused by remember{mutableStateOf(false)}
    val focus=LocalFocusManager.current
    val highlighted=focused || decimal
    val shape=RoundedCornerShape(13.dp)
    val style=TextStyle(color=Color.White,fontSize=19.sp,lineHeight=22.sp,fontWeight=FontWeight.Bold,
        textAlign=TextAlign.Center)
    Row(Modifier.fillMaxWidth().background(PanelBrush,shape)
        .border(1.dp,if(focused) Accent else Hairline,shape)
        .padding(horizontal=9.dp,vertical=5.dp).heightIn(min=53.dp),
        verticalAlignment=Alignment.CenterVertically){
        StepControl(false,highlighted,label){focus.clearFocus();edit(delta(-1))}
        BasicTextField(
            value=value,
            onValueChange={text->
                if(text.length<=8 && text.all{it.isDigit() || (decimal && it in ".,")})edit(text)
            },
            modifier=Modifier.weight(1f).heightIn(min=48.dp)
                .onFocusChanged{focused=it.isFocused}.semantics{contentDescription=label},
            singleLine=true,textStyle=style,cursorBrush=SolidColor(Accent),
            visualTransformation=if(focused || value.isEmpty() || suffix.isEmpty()) VisualTransformation.None
                else VisualTransformation { original ->
                    TransformedText(original+AnnotatedString(" "+suffix),object:OffsetMapping{
                        override fun originalToTransformed(offset:Int)=offset
                        override fun transformedToOriginal(offset:Int)=offset.coerceAtMost(original.length)
                    })
                },
            keyboardOptions=KeyboardOptions(keyboardType=if(decimal)KeyboardType.Decimal else KeyboardType.Number,
                imeAction=ImeAction.Done),
            keyboardActions=KeyboardActions(onDone={focus.clearFocus()}),
            decorationBox={field->
                Column(Modifier.fillMaxWidth(),horizontalAlignment=Alignment.CenterHorizontally,
                    verticalArrangement=Arrangement.Center) {
                    // Hints never enter the saved draft or bypass validation.
                    val hint=value.isEmpty()&&!focused
                    Box(Modifier.fillMaxWidth(),contentAlignment=Alignment.Center){
                        if(hint)Text(listOf(placeholder,suffix).filter{it.isNotBlank()}.joinToString(" "),
                            Modifier.clearAndSetSemantics{},style=style.copy(fontSize=if(optional)16.sp else 19.sp,
                                color=if(optional)Color(0xFFE7E9ED) else Color(0xFFADB6C2)))
                        field()
                    }
                    if(!optional || !hint)Text(label,color=Subdued,fontSize=13.sp,lineHeight=17.sp,
                        textAlign=TextAlign.Center)
                }
            })
        StepControl(true,highlighted,label){focus.clearFocus();edit(delta(1))}
    }
}

@Composable internal fun Disclosure(expanded:Boolean,toggle:()->Unit){
    val shape=RoundedCornerShape(11.dp)
    Row(Modifier.fillMaxWidth().clip(shape).background(PanelBrush)
        .border(1.dp,Hairline,shape).clickable(role=Role.Button,onClick=toggle)
        .heightIn(min=48.dp).padding(horizontal=14.dp,vertical=5.dp),
        verticalAlignment=Alignment.CenterVertically){
        Text(str(R.string.workout_more),Modifier.weight(1f),fontSize=15.sp,
            fontWeight=FontWeight.Medium,lineHeight=20.sp)
        Canvas(Modifier.size(18.dp).rotate(if(expanded)180f else 0f)){
            val d=Offset(5.dp.toPx(),-2.dp.toPx())
            val base=center+Offset(0f,2.5.dp.toPx())
            drawLine(Subdued,base,center+d,1.8.dp.toPx(),StrokeCap.Round)
            drawLine(Subdued,base,center+d.copy(x=-d.x),1.8.dp.toPx(),StrokeCap.Round)
        }
    }
}

@Composable private fun RowScope.TimerButton(label:String,action:()->Unit,icon:Boolean=false,held:Boolean=false) {
    val wide=LocalDensity.current.fontScale>1.3f && held
    Row(Modifier.weight(if(wide)1.55f else 1f).heightIn(min=48.dp).clip(RoundedCornerShape(9.dp))
        .clickable(role=Role.Button,onClick=action),verticalAlignment=Alignment.CenterVertically,
        horizontalArrangement=Arrangement.Center){
        if(icon){
            if(held)Icon(Icons.Default.PlayArrow,null,Modifier.size(16.dp),tint=Accent)
            else Row(horizontalArrangement=Arrangement.spacedBy(3.dp)) {
                repeat(2){ Box(Modifier.size(3.dp,12.dp).background(Accent,RoundedCornerShape(1.dp))) }
            }
            Spacer(Modifier.width(6.dp))
        }
        Text(label,fontSize=if(wide)13.sp else 15.sp,color=Accent,fontWeight=FontWeight.SemiBold,textAlign=TextAlign.Center)
    }
}

@Composable internal fun SessionDock(
    rest:Rest,onRest:(Rest)->Unit,saveLabel:String?,enabled:Boolean,onSave:()->Unit
){
    var now by remember(rest){mutableLongStateOf(System.currentTimeMillis())}
    LaunchedEffect(rest){
        while(rest.held==0L && rest.remaining(now)>0L){
            delay(250)
            now=System.currentTimeMillis()
        }
    }
    val left=rest.remaining(now)
    if(left==0L && saveLabel==null)return
    val held=rest.held>0L
    val shell=RoundedCornerShape(topStart=18.dp,topEnd=18.dp)
    val focus=LocalFocusManager.current
    Column(Modifier.fillMaxWidth().clip(shell).background(PanelBrush)
        .drawBehind{
            drawRect(Brush.radialGradient(listOf(Color(0x2AFE7239),Color.Transparent),
                center=Offset(size.width/2,0f),radius=size.width*.39f))
        }
        .border(1.dp,Hairline,shell).padding(horizontal=16.dp).padding(bottom=12.dp)){
        if(left>0L){
            val large=LocalDensity.current.fontScale>1.3f
            Box(Modifier.fillMaxWidth().heightIn(min=50.dp)) {
                Text(str(R.string.workout_rest).uppercase(),Modifier.align(Alignment.CenterStart),
                    color=Sea,fontSize=if(large)12.sp else 14.sp,fontWeight=FontWeight.SemiBold)
                Text(clock(left+999),Modifier.align(Alignment.Center),fontSize=if(large)20.sp else 28.sp,
                    fontWeight=FontWeight.Bold,letterSpacing=(-.4).sp)
                IconButton(onClick={onRest(Rest())},modifier=Modifier.align(Alignment.CenterEnd)){
                    Icon(Icons.Default.Close,str(R.string.workout_clear),Modifier.size(25.dp)
                        .background(Color(0xFF303640),CircleShape).padding(5.dp),tint=Subdued)
                }
            }
            HorizontalDivider(color=Hairline)
            Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically){
                TimerButton(str(R.string.workout_reduce),{onRest(rest.adjust(System.currentTimeMillis(),-15))})
                VerticalDivider(Modifier.height(17.dp),color=Hairline)
                TimerButton(str(if(held)R.string.workout_resume else R.string.workout_pauseShort),{
                    val time=System.currentTimeMillis()
                    onRest(if(held)rest.restart(time)else rest.freeze(time))
                },true,held)
                VerticalDivider(Modifier.height(17.dp),color=Hairline)
                TimerButton(str(R.string.workout_extend),{onRest(rest.adjust(System.currentTimeMillis(),30))})
            }
        } else Spacer(Modifier.height(10.dp))
        if(saveLabel!=null) {
            val shape=RoundedCornerShape(12.dp)
            val brush=if(enabled)Brush.horizontalGradient(listOf(Color(0xFFFF713B),Color(0xFFFF6853)))
                else Brush.horizontalGradient(listOf(Color(0xFF60372D),Color(0xFF53302E)))
            val glow=if(enabled)Modifier.edgeLight(Color(0xAFF76135),12.dp,12.dp) else Modifier
            Box(Modifier.fillMaxWidth().then(glow).clip(shape).background(brush)
                .border(1.dp,if(enabled)Color(0xFFFFAA84) else Color(0xFF855348),shape)
                .clickable(enabled=enabled,role=Role.Button){focus.clearFocus();onSave()}
                .heightIn(min=48.dp).padding(8.dp),contentAlignment=Alignment.Center) {
                Text(saveLabel,color=if(enabled)Color.White else Color(0xFFE1BCB1),
                    fontWeight=FontWeight.Bold,fontSize=17.sp,lineHeight=21.sp,textAlign=TextAlign.Center)
            }
        }
    }
}
