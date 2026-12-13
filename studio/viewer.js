import {render,track} from './model.js'
import {prepareStudio} from './finish.js'
import {exercises as list,days,fps} from './embedded.json'
const $=id=>document.getElementById(id)
const paths={info:'M12 11v6M12 7v.1M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0',x:'M5 5l14 14M19 5L5 19',search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',play:'M6 4l13 8-13 8Z',pause:'M7 5h2v14H7zM15 5h2v14h-2z',back:'M18 5L8 12l10 7zM5 5v14',forward:'M6 5l10 7-10 7zM19 5v14',loop:'M18 2l4 4-4 4M2 11v-1a4 4 0 014-4h16M6 22l-4-4 4-4m16-1v1a4 4 0 01-4 4H2',list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',expand:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',route:'M3 18C7 3 12 23 19 6M13 6h6v6',check:'M4 12l5 5L20 6'}
function icon(i){return '<svg viewBox="0 0 24 24" fill="'+(['play','pause'].includes(i)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(n=>{n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon));n.title=n.ariaLabel||n.innerText})
let d,filtered=list,filter='Tous',time=0,yaw=0,elevation=0,zoom=1,playing=false,loop=false,tracing=false,prevTick,lastPhase,previousPath,raf,fallback=false
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
let photo=true,panel=0
let ready=false
function useStills(error){
 console.warn('Mode pas à pas',error)
 fallback=true
 for(const id of ['screen','lines','tools','plus','minus'])$(id).style.display='none'
 $('still').hidden=false
}
prepareStudio(id=>list.find(x=>x.id===id).photo.src).catch(useStills)
 .finally(()=>{ready=true;if(!photo)display()})
const panels=['both','first','second']
function frame(node,x,position){
 const {width,height,layout}=x.photo,stack=layout==='stack'
 const horizontal=position&&!stack, vertical=position&&stack
 const style=node.style
 style.setProperty('--ratio',width/height*(vertical ? 2 : horizontal ? 0.5 : 1))
 style.setProperty('--width',horizontal?'200%':'100%')
 style.setProperty('--height',vertical?'200%':'100%')
 style.setProperty('--x',horizontal&&position===2?'-100%':'0%')
 style.setProperty('--y',vertical&&position===2?'-100%':'0%')
}
function showPhotos(){
 const {step,layout,action,tip}=d.photo
 const index=panel===2?step:0
 const phase=d.steps[index]
 const orientation=layout==='stack'?'Haut → bas':'Gauche → droite'
 frame($('photoFrame'),d,panel)
 $('photoAsset').alt=d.title+' · '+(panel?phase.text:'Départ puis '+action.toLowerCase()+'. '+tip)
 $('photoFrame').setAttribute('aria-describedby','photoAsset caption')
 $('second').textContent=action
 panels.forEach((id,i)=>$(id).setAttribute('aria-pressed',String(i===panel)))
 $('label').textContent=panel?(panel===1?'Départ':action):'Départ → '+action
 $('breath').textContent=panel?phase.breath:orientation
 $('caption').textContent=panel?phase.text:tip
 Array.from($('steps').children).forEach((el,i)=>el.setAttribute('aria-current',String(!!panel&&i===index)))
}
function setMode(isPhoto){
 pause();photo=isPhoto;lastPhase=null
 document.body.classList.toggle('photo',photo)
 $('showPhoto').setAttribute('aria-pressed',String(photo))
 $('showMotion').setAttribute('aria-pressed',String(!photo))
 if(d)display()
}
function seePanel(i){
 panel=i;time=i===2?d.steps[d.photo.step].at:0
 showPhotos()
}
panels.forEach((id,i)=>$(id).onclick=()=>seePanel(i))
$('showPhoto').onclick=()=>{
 if(!photo)panel=0
 setMode(true)
}
$('showMotion').onclick=()=>setMode(false)
$('photoFrame').onclick=$('bigPhoto').onclick=()=>$('expand').click()
function catalog(){
 const q=fold($('query').value)
 const input=days[filter]?days[filter].map(id=>list.find(x=>x.id===id)):list
 filtered=input.filter(x=>fold([x.id,x.title,x.group,x.id==='F2'?'développé pectoraux':x.id==='F9'?'low row':x.id==='G1'?'bird dog':x.id==='R1'?'kickback':''].join(' ')).includes(q))
 $('count').textContent=filtered.length+' / '+list.length
 $('library').replaceChildren()
 if(!filtered.length)$('library').textContent='Aucun résultat dans cette sélection.'
 for(let x of filtered){
  let el=document.createElement('button');el.className='item';el.dataset.id=x.id
  el.innerHTML='<span class="thumb"><img alt=""></span><div>'+x.title+'<small>'+x.id+' · '+x.group+'</small></div>'
  frame(el.firstChild,x,2);el.querySelector('img').src=x.photo.src
  el.onclick=()=>{choose(x);hideList();window.scrollTo(0,0)}
  $('library').append(el)
 }
 mark()
}
function mark(){
 for(let n of $('library').children)n.setAttribute('aria-current',n.dataset.id===d?.id?'true':'false')
 for(let n of $('days').children)n.setAttribute('aria-pressed',String(filter===n.innerText))
 for(let i of ['next','prev'])$(i).disabled=!filtered.length
}
for(const label of ['Tous','A','B','C']){
 const b=document.createElement('button');b.textContent=label;b.ariaLabel=label==='Tous'?'Tous les exercices':'Séance '+label
 b.onclick=()=>{filter=label;$('query').value='';catalog();$('library').scrollTop=0;if(!filtered.includes(d))choose(filtered[0])}
 $('days').append(b)
}
$('query').oninput=catalog
function reset(){yaw=elevation=0;zoom=1;display()}
function choose(x){
 pause();d=x;time=0;panel=0;lastPhase=null;previousPath=null
 $('photoAsset').src=d.photo.src
 $('photoNote').textContent='Illustrations générées par IA. '+(['F5','G1','R1'].includes(d.id)?'Regarde les deux côtés en 3D.':d.id==='F17'?'Passe en 3D pour suivre les six temps du rameur.':'Passe en 3D pour suivre le mouvement complet.')
 $('title').textContent=x.title
 $('meta').innerHTML='<b>'+d.id+'</b>'+d.group+(d.sessions.length?' · Séance'+(d.sessions.length>1?'s ':' ')+d.sessions.join(' et '):d.id==='F17'?' · Cardio':' · Variante')
 $('error').textContent=d.error+' ?';$('fix').textContent=d.fix
 $('source').textContent=d.source+' · Modèle générique à faire vérifier en salle.'
 $('seek').max=Math.round(d.duration*fps)
 $('steps').replaceChildren()
 for(let [i,s] of x.steps.entries()){
  const b=document.createElement('button');b.className='step'
  b.innerHTML='<span class="num">'+(i+1)+'</span><span><b>'+s.label+'</b>'+s.text+'</span>'
  b.onclick=()=>{
   if(photo&&(i===0||i===d.photo.step))seePanel(i===0?1:2)
   else{time=s.at;setMode(false)}
   if(matchMedia('(max-width:740px)').matches)$('player').scrollIntoView({block:'start'})
  }
  $('steps').append(b)
 }
 mark();reset()
}
function display(){
 if(photo)return showPhotos()
 if(!ready)return
 const it=d.steps.findLastIndex(s=>s.time<=time+.000001),s=d.steps[it]
 if(!fallback){
  try{
   const w=Math.min(3000,Math.max(1000,Math.round(800*$('picture').clientWidth/Math.max(1,$('view').clientHeight))))
   if($('screen').width!==w){
    $('screen').width=w
    // Keep the 3D floor continuous on wide screens without cropping the athlete.
    for(let id of ['screen','lines']){
     $(id).style.width=w/10+'%'
     $(id).style.left=(1000-w)/20+'%'
    }
    $('lines').setAttribute('viewBox','0 0 '+w+' 800')
    previousPath=null
   }
   const r=render($('screen'),d,time,yaw,zoom,elevation)
   $('pin').setAttribute('transform','translate('+r.x+' '+r.y+')')
   $('path').style.display=tracing?'':'none'
   const side=time<.5||!['R1','F5','G1'].includes(d.id)?1:-1
   const signature=[d.id,yaw,elevation,zoom,side].join(',')
   if(tracing&&signature!==previousPath){
    previousPath=signature
    const points=track(d.id,side)
    $('track').setAttribute('points',points.map(p=>p.join(',')).join(' '))
    const [x,y]=points.at(-1),[x0,y0]=points.at(-5)
    $('arrow').setAttribute('transform','translate('+x+' '+y+') rotate('+(Math.atan2(y-y0,x-x0)*180/Math.PI)+')')
   }
  }catch(e){useStills(e)}
 }
 if(fallback){$('still').src=d.images[it];$('still').alt=d.title+' · '+s.label+' · '+s.text}
 const hint=fallback?'Mode images · 3D indisponible sur cet appareil.':('Repère cerclé · '+d.focus+'. Fais glisser la scène pour changer d’angle.')
 if($('hint').textContent!==hint)$('hint').textContent=hint
 $('seek').value=Math.round(time*d.duration*fps)
 $('elapsed').textContent=(time*d.duration).toFixed(1).replace('.',',')+' / '+String(d.duration).replace('.',',')+' s'
 if(lastPhase!==s){
  lastPhase=s;$('label').textContent=s.label;$('caption').textContent=s.text;$('breath').textContent=s.breath
  $('screen').setAttribute('aria-label',d.title+' · '+s.text)
  Array.from($('steps').children).forEach((el,i)=>el.setAttribute('aria-current',i===it?'true':'false'))
 }
}
function status(){$('play').innerHTML=icon(playing?'pause':'play');$('play').title=$('play').ariaLabel=playing?'Pause':'Lire le geste'}
function pause(){playing=false;cancelAnimationFrame(raf);status()}
function tick(now){
 if(!playing)return
 // A queued frame can predate the play click when the GPU is busy.
 const elapsed=Math.max(0,Math.min(.1,(now-prevTick)/1000))
 time+=elapsed*Number($('speed').value)/d.duration;prevTick=Math.max(now,prevTick)
 if(time>=1){if(loop)time%=1;else{time=1;pause()}}
 display();if(playing)raf=requestAnimationFrame(tick)
}
$('play').onclick=()=>{if(playing)return pause();if(time>=1)time=0;playing=true;prevTick=performance.now();status();raf=requestAnimationFrame(tick)}
$('loop').onclick=()=>{loop=!loop;$('loop').setAttribute('aria-pressed',String(loop))}
$('trace').onclick=()=>{tracing=!tracing;$('trace').setAttribute('aria-pressed',String(tracing));display()}
$('seek').oninput=()=>{pause();time=$('seek').value/$('seek').max;display()}
for(let [id,delta] of [['forward',1],['back',-1]]){
 $(id).onclick=()=>{pause();const max=Number($('seek').max);time=Math.max(0,Math.min(1,(Math.round(time*max)+delta)/max));display()}
}
for(let [id,delta] of [['next',1],['prev',-1]]){
 $(id).onclick=()=>{if(!filtered.length)return
 const i=filtered.indexOf(d)
 choose(filtered[i<0?0:(i+delta+filtered.length)%filtered.length])
 $('library').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
 }
}
$('reset').onclick=reset
$('front').onclick=()=>{yaw=90-d.camera[3];elevation=0;display()}
$('profile').onclick=()=>{yaw=-d.camera[3];elevation=0;display()}
$('plus').onclick=()=>{zoom=Math.min(2.4,zoom+.2);display()}
$('minus').onclick=()=>{zoom=Math.max(.65,zoom-.2);display()}
$('expand').onclick=()=>{
 const large=document.body.classList.toggle('large')
 $('expand').innerHTML=icon(large?'x':'expand');$('expand').title=$('expand').ariaLabel=large?'Réduire':'Agrandir'
 $('bigPhoto').innerHTML=$('expand').innerHTML
 $('photoFrame').title=$('photoFrame').ariaLabel=$('bigPhoto').title=$('bigPhoto').ariaLabel=(large?'Réduire':'Agrandir')+' la planche'
 window.scrollTo(0,0)
}
let drag
$('view').onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,elevation];$('view').setPointerCapture(e.pointerId)}
$('view').onpointermove=e=>{if(!drag)return
 yaw=drag[2]-(e.clientX-drag[0])*.64;elevation=Math.max(-20,Math.min(63,drag[3]+(e.clientY-drag[1])*.34));display()
}
$('view').onlostpointercapture=()=>drag=null
$('about').onclick=()=>{pause();$('help').showModal()}
$('dismiss').onclick=()=>$('help').close()
$('showList').onclick=()=>{pause();$('side').classList.add('visible');$('detail').inert=true;$('closeList').focus()}
function hideList(){
 if(!$('side').classList.contains('visible'))return
 $('side').classList.remove('visible');$('detail').inert=false;$('showList').focus();window.scrollTo(0,0)
}
$('closeList').onclick=hideList
document.addEventListener('keydown',e=>{
 if($('help').open)return
 if(e.key==='Escape'){if(document.body.classList.contains('large'))$('expand').click();hideList();return}
 if(e.target.matches('input,button,select')||$('side').classList.contains('visible'))return
 if(photo&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();seePanel(e.key==='ArrowLeft'?1:2);return}
 if(photo&&e.key===' ')setMode(false)
 const id={ArrowLeft:'back',ArrowRight:'forward',' ':'play'}[e.key];if(id){e.preventDefault();$(id).click()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
setMode(true);catalog();choose(list.find(d=>d.id===location.hash.slice(1))||list[0])
if(location.hash)$('library').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
const observe=new ResizeObserver(()=>{if(!playing&&!photo)display()})
observe.observe($('view'));observe.observe($('picture'))
