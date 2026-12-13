import {P,off,move,mix,vec,rad,joint,rod,beam,cross,box,ball,ink,frame,steel,pad,accent,rubber,cream} from './model.js'
const sides=[-1,1]
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(clamp(x)*Math.PI)
const step=(t,a,b)=>ease((t-a)/(b-a)),swing=t=>step(t,.11,.44)-step(t,.55,.935)
const thigh=.445,shin=.435,upper=.312,fore=.346,length=.535
const shift=(p,deg,l)=>move(p,vec(deg),l)
const grip=(p,w=.25)=>cross(p,w,.023,rubber)
const bolt=(p,w=.09)=>{cross(p,w,.043,ink);cross(p,w+.006,.024,accent);cross(p,w+.009,.012,steel)}
function pulley(p,end){
 cross(p,.065,.064,ink);bolt(p,.074);rod(p,end,.006,rubber)
}
function rack(x,h,z=0){
 box(P(x,.045,z),.42,.09,.26,ink)
 box(P(x,h/2,z),.104,h,.14,frame)
 box(P(x,h-.026,z),.109,.025,.146,accent)
 for(let i=0;i<8;i++)box(P(x,.14+i*.049,z),.145,.044,.23,pad)
}
function seat(h,angle=90,back=true){
 const o=off(h,.118,-.142)
 box(o,.46,.085,.39,pad);box(off(o,0,-.045),.432,.027,.378,ink)
 beam(off(o,0,-.05),P(o.x,.04),.108,.115)
 box(P(o.x,.037),.56,.075,.42,ink)
 if(back){
  let b=shift(h,angle+90,.165)
  box(shift(b,angle,.326),.08,.7,.39,pad,angle-90)
  beam(off(o,-.08,-.06),shift(b,angle+90,.069),.063,.09)
  beam(shift(b,angle+90,.068),shift(shift(b,angle+90,.068),angle,.56),.052,.085)
 }
}
function base(x,w=.68,d=.64){box(P(x,.047),w,.094,d,ink);box(P(x,.097),w-.02,.013,d-.02,frame)}
function upright(p,h,w=.07){beam(P(p.x,h,p.z),p,w,w);box(P(p.x,h+.024,p.z),.33,.047,.155,ink)}
function benchLeg(o){beam(off(o,0,-.04),P(o.x,.04),.086,.1);box(P(o.x,.035),.33,.07,.5,ink)}
function mat(x=0){box(P(x,.008),2.02,.016,.78,pad)}
function dumbbell(g){
 rod(off(g,-.16),off(g,.16),.017,steel)
 for(let i of sides){
  rod(off(g,i*.084),off(g,i*.157),.078,ink)
  rod(off(g,i*.154),off(g,i*.161),.052,frame)
  rod(off(g,i*.161),off(g,i*.164),.027,accent)
 }
}
function stackCable(x,end,high=false,z=0){
 let q=P(x,high?2.06:.14,z)
 rack(x,high?2.15:1.55,z);pulley(q,end)
}
export function pose(id,t){
 const dual=['R1','F5','G1'].includes(id),side=t<.5?1:-1
 const u=dual?(t<.5?t*2:2*t-1):t,m=swing(u)
 let a=90,H=P(0,.965),S,focus,waist,headAngle
 let seatHeight=.534,ankleY=.096,footX=.468
 const seated=['F2','F3','F4','F9','F15','F18'].includes(id)
 if(seated){H=P(0,['F4','F18'].includes(id)?.61:seatHeight);a=id==='F3'?97:['F9','F4','F18'].includes(id)?90:96;seat(H,a,!['F9','F3'].includes(id))}
 if(id==='F1'){
  H=P(-.19-.304*m,.538);a=112
  seat(H,a);box(P(0,.055),1.69,.105,.52,frame)
  box(P(.53,.48),.089,.68,.57,ink);box(P(.479,.48),.016,.647,.532,frame)
  for(let i=-3;i<=3;i++)box(P(.467,.48+i*.082),.009,.008,.5,steel)
  beam(P(.53,.11),P(.55,.65),.08,.15)
  focus=off(H,0,0,.17)
 }
 if(id==='F3'){
  box(P(.25,.683),.135,.098,.5,pad)
  beam(P(.365,.68,0),P(.365,.25,0),.046,.044)
 }
 if(['F4','F18'].includes(id)){
  let k=off(H,thigh),r=id==='F4'?-12-85*m:-92+81*m
  let roller=shift(shift(k,r,.347),r+(id==='F4'?-90:90),.113)
  cross(roller,.53,.069,pad);cross(roller,.558,.034,steel)
  const pivot=off(k,0,0,-.273)
  beam(pivot,off(roller,0,0,-.273),.055,.046,frame)
  beam(P(.17,.18,-.273),pivot,.075,.057)
  cross(P(.17,.18),.59,.029,frame);bolt(pivot)
  if(id==='F4'){
   cross(P(.31,.746),.48,.06,pad)
   beam(P(.31,.746,-.236),P(.31,.40,-.236),.035,.035)
  }
  focus=off(k,0,0,.18)
 }
 if(id==='F6'){
  // Fixed support points at the forearms and toes, knees supported on entry and exit.
  mat(.147)
  const lift=step(t,.1,.29)-step(t,.72,.92)
  const knee=P(-.245+.037*(1-lift),.079+.181*lift)
  a=Math.asin((.377-knee.y)/.98)*180/Math.PI
  H=shift(knee,a,thigh);headAngle=a
  S=shift(H,a,length);focus=off(H,0,0,.15)
 }
 if(id==='F7'){
  base(.03,.93,.75)
  H=P(-.075-.216*m,1.076-.374*m);a=84-16*m
  const axis=P(-.972,1.44)
  upright(axis,0,.108);cross(axis,.68,.039,steel)
  const yoke=shift(H,a,.62)
  for(let s of sides){
   const b=off(yoke,0,0,s*.175)
   beam(off(axis,0,0,s*.175),b,.06,.055)
   box(off(b,0,.014),.31,.08,.102,pad,a-90)
   beam(off(b,.06,.04),off(b,.19,-.104),.024,.027,steel)
   grip(off(b,.19,-.104),.12)
  }
  bolt(off(axis,0,0,.328));focus=off(H,0,0,.17)
 }
 if(id==='F8'){
  const D=vec(135),B=vec(225)
  a=135;H=move(P(-.20,.873),D,-.41*m)
  let padCenter=move(H,B,.164)
  box(move(padCenter,D,.29),.088,.784,.433,pad,45)
  const bottom=move(move(P(-.20,.873),B,.265),D,-.84)
  for(let s of sides){
   const rail=off(bottom,0,0,.193*s),top=move(rail,D,1.63)
   beam(rail,top,.062,.062,steel);upright(top,0)
   beam(rail,P(rail.x,.04,rail.z),.068,.068)
   const q=off(shift(H,a,.625),0,0,s*.19)
   box(q,.4,.10,.118,pad,45)
   const g=shift(q,45,.21)
   beam(q,g,.026,.031,steel);grip(g,.142)
  }
  const platform=shift(P(.432,.31),225,.097)
  box(platform,.59,.09,.726,ink,-45);upright(off(platform,0,-.035),0)
  focus=off(H,0,0,.19)
 }
 if(id==='F9'){
  box(P(.168,.935),.083,.343,.285,pad)
  beam(P(.215,.95),P(.69,.055),.067,.06)
  box(P(.56,.037),.57,.074,.68,ink)
 }
 if(id==='F10'){
  a=150;H=P(0,.5);seat(H,a)
 }
 if(id==='F11'){
  S=P(-.49,.534);a=151+29*m;H=shift(S,a,-length);headAngle=135+6*m
  const b=P(-.505,.368)
  box(b,.303,.108,.69,pad);benchLeg(b)
  const belt=shift(H,a-90,.136)
  cross(belt,.45,.061,pad)
  for(let s of sides){
   let pivot=P(-.53,.22,.266*s)
   beam(pivot,off(belt,0,0,.266*s),.051,.045);bolt(pivot)
   cross(belt,.574,.022,steel)
  }
  focus=off(H,0,0,.176)
 }
 if(id==='F14'||id==='F17'){
  const row=id==='F17',drive=step(t,.08,.26)-step(t,.795,.975)
  a=row?70+33*(step(t,.26,.38)-step(t,.67,.795)):92
  H=row?P(-.035-.459*drive,.41):P(-.397,.52)
  box(off(H,0,-.132),row?.284:.43,.075,.37,pad)
  box(P(-.369,H.y-.212),1.21,.081,.132,frame)
  for(let x of [-.889,.12])benchLeg(P(x,H.y-.213))
  const pivot=P(1.015,row?.463:.659)
  if(row){
   beam(P(.09,.055),P(.95,.055),.089,.115)
   cross(pivot,.345,.283,pad);cross(pivot,.377,.22,frame);cross(pivot,.388,.166,ink);cross(pivot,.402,.054,accent)
   beam(P(.91,.08),pivot,.1,.14)
   beam(off(pivot,0,.19),off(pivot,-.065,.603),.04,.04)
   box(off(pivot,-.065,.6),.065,.149,.185,ink,17)
  }else rack(.86,1.285)
 }
 if(id==='F16'){a=84;H=P(0,.932)}
 if(id==='F19'){
  mat(.06);H=P(-.176,.471)
  a=67-40*m
  waist=shift(H,76-18*m,.232);S=shift(waist,a,.302);headAngle=a-14
 }
 if(id==='R1'){
  a=54;H=P(0,.992)
  box(P(.435,1.268),.091,.337,.327,pad,-36)
  beam(P(.475,1.235),P(.72,.04),.09,.109)
  box(P(.36,.03),1.03,.06,.6,ink)
  cross(P(.606,1.219),.626,.031,pad)
  focus=off(H,0,0,.183)
 }
 if(id==='M1'||id==='M2'){
  let ankle=shift(shift(P(0,.096),0,.157),180-32*m,.157)
  ankle.y-=.096*(1-Math.cos(rad(32*m)))
  H=off(ankle,.012+.051*m,.878)
  if(id==='M1'){
   for(let s of sides)upright(P(.447,1.165,.307*s),0)
   cross(P(.447,1.165),.72,.035,pad)
  }
  focus=off(ankle,-.064,-.037,.174)
 }
 if(id==='G1'){mat(.041);H=P(-.24,.524);a=12.4;headAngle=6;focus=off(H,0,0,.15)}
 if(id==='F13'){a=83}
 S=S||shift(H,a,length)
 const limbs=[]
 for(let s of sides){
  const h=off(H,0,0,s*.102),b=off(S,0,0,s*.201)
  let k,f,tilt=0,e,g,open=false,pole=P(0,-1,.42*s),legPole=P(1,.26,0)
  f=P(.0,ankleY,.128*s)
  if(seated)f=P(footX,id==='F9'?.17:ankleY,.153*s)
  if(id==='F1'){f=P(.367,.465,.156*s);tilt=90;legPole=P(0,1,0)}
  if(['F4','F18'].includes(id)){k=off(h,thigh);let r=id==='F4'?-12-85*m:-92+81*m;f=shift(k,r,shin);tilt=r+83}
  if(id==='F6'){
   k=shift(h,a,-thigh)
   const rise=step(t,.10,.29)-step(t,.72,.92)
   const delta=.227-k.y
   f=off(k,-Math.sqrt(shin*shin-delta*delta),delta);tilt=-63
   e=P(b.x,.065,b.z);g=off(e,.344,-.015);open=true
  }
  if(id==='F7'){f=P(.018,.2,.148*s);g=off(shift(H,a,.62),.19,-.104,.175*s);pole=P(.13,-1,s*.45)}
  if(id==='F8'){f=P(.432,.31,.169*s);tilt=-45;g=off(shift(shift(H,a,.625),45,.21),0,0,s*.19);pole=P(.2,-1,.3*s);legPole=P(.65,1,0)}
  if(id==='F10')f=P(.402,.096,s*.181)
  if(id==='F11'){f=P(.48,.096,.156*s);legPole=P(0,1,0)}
  if(['F14','F17'].includes(id)){
   const row=id==='F17';f=P(row?.35:.411,row?.215:.294,.145*s);tilt=row?48:68
   legPole=P(0,1,0)
   const p=shift(f,tilt-90,.12)
   box(shift(p,tilt,.043),.347,.045,.147,ink,tilt)
   beam(off(p,0,-.017),P(.117,.14,s*.082),.044,.045)
   if(row)box(shift(f,tilt,.078),.05,.118,.145,pad,tilt)
  }
  if(id==='F16')f=P(.21*s,.096,.14*s)
  if(id==='F19'){k=P(.025,.079,h.z);f=off(k,-.434,.027);tilt=-165}
  if(id==='R1'){
   if(s===side){
    k=shift(h,-92-34*m,thigh);f=shift(k,-136-16*m,shin);tilt=-46-16*m
    const press=shift(f,tilt-90,.113)
    box(shift(press,tilt,.044),.32,.038,.175,frame,tilt)
    const pivot=P(-.87,.075,.105*s)
    beam(pivot,press,.043,.046)
    upright(pivot,0)
   }else f=P(0,.156,.118*s)
   g=P(.606,1.219,s*.266)
  }
  if(['M1','M2'].includes(id)){
   f=off(H,0,-.87,s*.128);tilt=-32*m
   if(id==='M1')g=P(.447,1.183,.202*s)
   else {g=off(b,.034,-.65,.08*s);pole=P(-1,0,0);dumbbell(g)}
  }
  if(id==='G1'){
   const extend=s===side?m:0,back=s!==side?m:0
   k=shift(h,-90-80*back,thigh)
   f=shift(k,176.5+13.5*back,shin);tilt=-166+80*back
   open=true;e=shift(b,-96+105*extend,upper);g=shift(e,-84+93*extend,.29)
  }
  if(!k)k=joint(h,f,thigh,shin,legPole)
  if(id==='F2'){
   g=off(b,.267+.369*m,-.096+.045*m-.024*Math.sin(Math.PI*m),s*(.125-.061*m))
   pole=P(-.5,-.69,.9*s)
   const top=P(.305,1.74,.493*s)
   const q=P(-.328,1.74,.493*s);upright(q,0);beam(q,top,.048,.045);beam(top,off(g,0,0,s*.16),.037,.041);bolt(top)
   grip(g,.339);focus=off(S,0,0,.26)
  }
  if(id==='F3'){
   g=P(.187,1.618-.572*m,s*.435)
   pole=P(-.45,-1,.91*s)
   if(s===1){
    const c=P(g.x,g.y+.055);cross(c,.581,.017,steel)
    for(let n of sides)rod(off(c,0,0,.287*n),off(g,0,-.038,n*.532-g.z),.022,ink)
    rack(-.484,1.95);beam(P(-.484,1.9),P(.187,1.9),.064,.075)
    pulley(P(.187,1.86),c)
   }
   focus=off(g,0,0,.025)
  }
  if(id==='F5'){
   const active=s===side,angle=rad(11+(active?77*m:0))
   e=off(b,.026,-.308*Math.cos(angle),s*.308*Math.sin(angle))
   g=off(e,.108,-.329*Math.cos(angle-.08),s*.329*Math.sin(angle-.08))
   if(active){
    const q=P(.22,.12,-s*.65)
    rack(.22,1.42,q.z);pulley(q,g)
    rod(off(g,-.08),off(g,.08),.019,ink)
    focus=e
   }
  }
  if(id==='F9'||id==='F14'||id==='F17'){
   const rowing=id==='F17',station=id==='F9'
   const pull=rowing?step(t,.38,.49)-step(t,.545,.67):m
   if(rowing){
    const height=.899-.067*pull
    const reach=Math.sqrt(.653**2-(height-b.y)**2)
    g=P(b.x+reach-(reach-.22)*pull,height,.216*s)
   }else g=off(b,.627-.434*pull,-.149-(station?.013:.092)*pull,(station?.078:-.102)*s)
   pole=P(-.41,-1,.502*s)
   if(station){
    const p=P(.548,.112,.337*s)
    beam(p,off(g,0,0,s*.052),.043,.05);bolt(p)
    rod(off(g,0,-.101),off(g,0,.101),.02,rubber)
   }else if(s===1){
    cross(P(g.x,g.y),rowing?.56:.303,.02,rubber)
    const c=P(g.x,g.y,0)
    if(rowing)rod(c,P(.992,.746),.007,ink)
    else pulley(P(.86,.812),c)
   }
   focus=station?off(S,.122,-.151,.11):e
  }
  if(id==='F10'){
   g=off(shift(b,a-90,.259+.376*m),0,0,s*(.143-.097*m))
   pole=P(-1,-.7,.93*s)
   stackCable(-.85,g,false,.721*s);grip(g,.157)
   focus=g
  }
  if(id==='F11'){
   g=off(shift(H,a-90,.155),0,0,s*.205)
   pole=P(-.17,-1,.51*s)
  }
  if(id==='F12'||id==='F13'){
   let curl=id==='F12'
   e=shift(b,curl?-87:-91,upper)
   g=shift(e,curl?-69+123*m:9-82*m,curl?fore:Math.sqrt(fore**2-(.117-.103*m)**2))
   if(!curl)g.z=s*(.084+.103*m)
   if(s===1){
    if(curl){cross(P(g.x,g.y),.52,.019,steel);stackCable(.826,P(g.x,g.y))}
    else {
     const tie=P(g.x+.125,g.y+.162)
     stackCable(.837,tie,true)
     for(let q of sides){
      const end=P(g.x,g.y,g.z*q)
      rod(tie,end,.017,ink);ball(off(end,-.025,-.04),.038,.036,.038,ink)
     }
    }
   }
   focus=e
  }
  if(id==='F15'){
   g=off(b,.136-.061*m+.062*Math.sin(Math.PI*m),.052+.586*m,s*(.203-.129*m))
   pole=P(.24,-1,s)
   const pivot=P(-.595,1.37,.412*s)
   upright(pivot,0)
   beam(pivot,off(g,0,0,s*.079),.044,.051);bolt(pivot)
   grip(g,.211);focus=off(b,0,0,.08*s)
  }
  if(id==='F16'){
   const angle=rad(20+82.5*m)
   e=off(b,.31*Math.sin(angle-.19),-.023,s*.31*Math.cos(angle-.19))
   g=off(e,.343*Math.sin(angle+.19),-.026,s*.343*Math.cos(angle+.19))
   rack(-.449,1.75,1.001*s)
   pulley(P(-.449,1.438,1.001*s),g);rod(off(g,0,-.08),off(g,0,.08),.018,ink)
   focus=e
  }
  if(id==='F19'){
   g=off(shift(S,headAngle,.196),.021,0,s*.119)
   pole=vec(a-124)
   const tie=shift(S,headAngle,.401)
   rod(g,off(tie,0,0,0),.018,ink)
   if(s===1)stackCable(.933,tie,true)
   focus=off(waist,0,0,.172)
  }
  if(!g){
   g=off(h,.15,-.037,.13*s)
   pole=P(-.74,-.75,.41*s)
   rod(off(g,-.108),off(g,.096),.019,rubber)
   beam(off(g,.079),off(g,.079,-.146,-.053*s),.024,.028,frame)
  }
  if(!e)e=joint(b,g,upper,fore,pole)
  limbs.push({side:s,hip:h,knee:k,ankle:f,tilt,shoulder:b,elbow:e,hand:g,open})
 }
 return {hip:H,shoulder:S,angle:a,headAngle,waist,focus:focus||H,limbs}
}
