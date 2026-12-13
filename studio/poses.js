import {P,off,move,mix,vec,rad,joint,rod,beam,cross,box,ball,ink,frame,steel,pad,accent,rubber,cream} from './model.js'
const sides=[-1,1]
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(clamp(x)*Math.PI)
const step=(t,a,b)=>ease((t-a)/(b-a)),swing=t=>step(t,.18,.47)-step(t,.57,.935)
const thigh=.445,shin=.435,upper=.312,fore=.346,length=.535
const shift=(p,deg,l)=>move(p,vec(deg),l)
const grip=(p,w=.25)=>{
 cross(p,w,.019,rubber)
 for(const s of sides)cross(off(p,0,0,(w/2-.009)*s),.018,.021,steel)
}
const bolt=(p,w=.09)=>{
 cross(p,w,.047,ink);cross(p,w+.006,.032,steel);cross(p,w+.009,.013,frame);cross(p,w+.012,.009,steel)
}
function pulley(p,end){
 cross(p,.065,.064,ink);bolt(p,.074);rod(p,end,.006,rubber)
}
function rack(x,h,z=0,lift=0){
 box(P(x,.054,z),.408,.08,.323,ink)
 for(const dir of sides){
  const u=x+dir*.134
  box(P(u,.015,z),.12,.03,.325,rubber)
  box(P(u,h/2+.033,z),.052,h-.088,.118,frame)
  box(P(u,h*.52,z+.061),.03,h-.134,.006,steel)
  for(let i=0;i<11;i++)cross(P(u,.21+i*.093,z+.066),.006,.007,rubber)
  rod(P(x+dir*.057,.13,z),P(x+dir*.057,h-.06,z),.011,steel)
 }
 box(P(x,h-.014,z),.329,.082,.164,ink)
 box(P(x,h*.5,z-.08),.227,h-.096,.019,frame)
 for(let i=0;i<12;i++){
  const r=P(x,.118+i*.039+(i>=7?lift:0),z+.028)
  box(r,.193,.036,.189,ink)
  cross(off(r,0,0,.097),.007,.008,steel)
  if(i===7)cross(off(r,0,0,.113),.04,.013,accent)
 }
}
function seat(h,angle=90,back=true){
 const o=off(h,.118,-.142)
 box(o,.46,.085,.39,pad);box(off(o,0,-.045),.432,.027,.378,ink)
 box(off(o,0,.016),.461,.004,.391,frame)
 for(const dir of sides){
  box(off(o,.138*dir,-.067),.09,.043,.345,frame)
  cross(off(o,.138*dir,-.064,.177),.014,.011,steel)
 }
 beam(off(o,0,-.05),P(o.x,.04),.108,.115)
 box(P(o.x-.057,.037),.48,.075,.41,ink)
 if(back){
  let b=shift(h,angle+90,.165)
  box(shift(b,angle,.326),.087,.7,.39,pad,angle-90)
  box(shift(b,angle,.326),.007,.701,.391,frame,angle-90)
  box(shift(shift(b,angle,.321),angle+90,.048),.023,.66,.342,ink,angle-90)
  beam(off(o,-.08,-.06),shift(b,angle+90,.069),.063,.09)
  beam(shift(b,angle+90,.068),shift(shift(b,angle+90,.068),angle,.56),.052,.085)
 }
}
function base(x,w=.68,d=.64){
 box(P(x,.056),w,.077,d,ink)
 box(P(x,.098),w-.01,.012,d-.01,frame)
 for(const i of sides)for(const j of sides){
  let foot=P(x+i*(w/2-.065),0,j*(d/2-.055))
  rod(foot,off(foot,0,.028),.045,rubber)
  rod(off(foot,0,.103),off(foot,0,.106),.011,steel)
 }
}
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
function stackCable(x,end,high=false,z=0,lift=0){
 let q=P(x,high?2.06:.14,z)
 rack(x,high?2.15:1.55,z,lift);pulley(q,end)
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
  S=off(H,-.18,.462)
  seat(H,a);base(-.046,1.82,.617)
  box(P(.53,.48),.089,.68,.57,ink);box(P(.479,.48),.016,.647,.532,frame)
  for(let i=-3;i<=3;i++)box(P(.467,.48+i*.082),.009,.008,.5,steel)
  for(const s of sides){
   const b=P(.59,.625,s*.211),end=P(.768,.128,s*.211)
   beam(b,end,.062,.047,frame);bolt(b,.097);bolt(end,.084)
   beam(P(.536,.18,s*.208),P(.731,.18,s*.208),.048,.053)
  }
  focus=off(H,0,0,.17)
 }
 if(id==='F2'){
  rack(.585,1.505,-.607,.192*m)
  beam(P(-.38,.074,-.404),P(.55,.074,-.577),.066,.084,frame)
  cross(P(-.38,.074),.81,.041,frame)
  beam(P(-.38,.074),P(.115,.074),.06,.08,frame)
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
  const knee=P(.72-Math.sqrt(.98**2-(.298-.181*lift)**2),.079+.181*lift)
  a=Math.asin((.377-knee.y)/.98)*180/Math.PI
  H=shift(knee,a,thigh);headAngle=a
  S=shift(H,a,length);focus=off(H,0,0,.15)
 }
 if(id==='F7'){
  base(-.287,1.414,.76)
  // The yoke follows a rigid lever around one stationary axle.
  a=84-24*m;headAngle=87-3*m
  const axis=P(-.805,1.265),yoke=shift(axis,28-28*m,.902)
  H=shift(yoke,a,-.62)
  box(P(axis.x,.67),.116,1.18,.287,frame)
  beam(P(axis.x,.96),P(-.50,.11),.063,.207)
  box(axis,.166,.156,.465,ink);cross(axis,.514,.07,frame);bolt(axis,.528)
  for(let s of sides){
   const b=off(yoke,0,0,s*.175)
   beam(off(axis,0,0,s*.175),b,.076,.065,ink)
   box(off(b,0,.014),.31,.092,.112,pad,a-90)
   box(off(b,0,.03),.31,.004,.113,frame,a-90)
   const g=off(b,.19,-.104)
   rod(off(b,.061,.03),off(g,.075,-.063),.022,steel)
   rod(off(g,-.056,.053),off(g,.057,-.048),.025,rubber)
  }
  focus=off(H,0,0,.17)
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
  box(b,.303,.108,.307,pad);benchLeg(b)
  const belt=shift(H,a-90,.164)
  // The pad spans the pelvis. Both side handles sit outside the linkage.
  cross(belt,.427,.059,pad)
  cross(belt,.49,.022,steel)
  beam(P(-.53,.036),P(.37,.036),.067,.12)
  for(let s of sides){
   const z=.236*s,hinge=off(H,.018,-.153,z),pivot=off(S,.018,-.153,z)
   const anchor=off(H,.018,.005,z)
   beam(pivot,hinge,.052,.04);bolt(pivot,.057)
   beam(hinge,anchor,.051,.041)
   beam(anchor,off(belt,0,0,z),.055,.042);bolt(hinge,.053)
   const tip=off(H,.036,.023,.31*s)
   rod(anchor,off(tip,0,0,-.059*s),.019,steel)
   cross(tip,.14,.018,rubber)
   cross(off(tip,0,0,.069*s),.021,.02,steel)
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
  }else rack(.86,1.285,0,.187*m)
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
  beam(P(-.892,.042,-.229),P(.36,.042,-.229),.061,.068,ink)
  cross(P(-.87,.046),.524,.036,frame)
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
  if(id==='F1'){
   f=P(.367,.465,.156*s);tilt=90;legPole=P(0,1,0)
   g=off(H,.139,-.076,.244*s)
   pole=P(-.85,-.54,.14*s)
   rod(off(g,-.1),off(g,.101),.0165,rubber)
   for(const cap of [-1,1]){
    rod(off(g,cap*.081),off(g,cap*.103),.0175,steel)
    rod(off(g,cap*.079),off(g,cap*.082),.018,ink)
   }
   rod(off(g,.089),off(g,.089,-.149),.014,frame)
   rod(off(g,.089,-.149),off(g,.089,-.149,-.15*s),.014,frame)
  }
  if(['F4','F18'].includes(id)){k=off(h,thigh);let r=id==='F4'?-12-85*m:-92+81*m;f=shift(k,r,shin);tilt=r+83}
  if(id==='F6'){
   k=shift(h,a,-thigh)
   const rise=step(t,.10,.29)-step(t,.72,.92)
   // The toes roll on the mat while the forearms stay still.
   const delta=.205+.008*rise-k.y
   f=off(k,-Math.sqrt(shin*shin-delta*delta),delta);tilt=-79+17*rise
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
    bolt(pivot,.088)
   }else f=P(0,.156,.118*s)
   g=P(.606,1.219,s*.266)
  }
  if(['M1','M2'].includes(id)){
   tilt=-32*m
   const toe=P(.161,0,s*.128)
   f=shift(shift(toe,tilt,-.161),tilt+90,.093)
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
   const pivot=P(-.331,.771,.392*s),heel=off(g,-.025,-.138)
   const jointPost=P(-.395,.424,.392*s)
   beam(P(-.38,.074,.392*s),jointPost,.073,.071)
   beam(jointPost,pivot,.073,.071);bolt(pivot)
   beam(pivot,mix(pivot,heel,.72-.24*m),.071,.058,frame)
   beam(mix(pivot,heel,.59-.28*m),heel,.055,.041,ink)
   bolt(heel,.062)
   rod(heel,off(g,.012,.082),.022,steel)
   rod(off(g,-.022,-.122),off(g,.009,.065),.024,rubber);focus=off(S,0,0,.26)
  }
  if(id==='F3'){
   g=P(.187,1.618-.572*m,s*.435)
   pole=P(-.45,-1,.91*s)
   if(s===1){
    const c=P(g.x,g.y+.055);cross(c,.581,.017,steel)
    for(let n of sides)rod(off(c,0,0,.287*n),off(g,0,-.038,n*.532-g.z),.022,ink)
    rack(-.484,1.95,0,.224*m);beam(P(-.484,1.9),P(.187,1.9),.064,.075)
    pulley(P(.187,1.86),c)
   }
   focus=off(g,0,0,.025)
  }
  if(id==='F5'){
   const active=s===side,angle=rad(11+(active?77*m:0))
   e=off(b,.026,-.308*Math.cos(angle),s*.308*Math.sin(angle))
   g=off(e,.108,-.329*Math.cos(angle-.08),s*.329*Math.sin(angle-.08))
   if(!active){
    g=off(h,.092,.057,.091*s)
    e=joint(b,g,upper,fore,P(-.53,0,s))
   }else{
    const q=P(.22,.12,-s*.65)
    rack(.22,1.42,q.z,.235*m);pulley(q,g)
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
   stackCable(-.85,g,false,.721*s,.164*m);grip(g,.157)
   focus=g
  }
  if(id==='F11'){
   g=off(H,.036,.023,.31*s)
   pole=P(-.13,-1,.57*s)
  }
  if(id==='F12'||id==='F13'){
   let curl=id==='F12'
   e=shift(b,curl?-87:-91,upper)
   g=shift(e,curl?-69+123*m:9-82*m,curl?fore:Math.sqrt(fore**2-(.117-.103*m)**2))
   if(!curl)g.z=s*(.084+.103*m)
   if(s===1){
    if(curl){cross(P(g.x,g.y),.52,.019,steel);stackCable(.826,P(g.x,g.y),false,0,.26*m)}
    else {
     const tie=P(g.x+.125,g.y+.162)
     stackCable(.837,tie,true,0,.19*m)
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
   rack(-.449,1.75,1.001*s,.24*m)
   pulley(P(-.449,1.438,1.001*s),g);rod(off(g,0,-.08),off(g,0,.08),.018,ink)
   focus=e
  }
  if(id==='F19'){
   g=off(shift(S,headAngle,.196),.021,0,s*.119)
   pole=vec(a-124)
   const tie=shift(S,headAngle,.401)
   rod(g,off(tie,0,0,0),.018,ink)
   if(s===1)stackCable(.933,tie,true,0,.19*m)
   focus=off(waist,0,0,.172)
  }
  if(!g){
   g=off(h,.15,-.037,.13*s)
   pole=P(-.74,-.75,.41*s)
   rod(off(g,-.108),off(g,.096),.019,rubber)
   beam(off(g,.079),off(g,.079,-.146,-.053*s),.024,.028,frame)
  }
  if(!e)e=joint(b,g,upper,fore,pole)
  const resting=id==='F5'&&s!==side
  limbs.push({side:s,hip:h,knee:k,ankle:f,tilt,shoulder:b,elbow:e,hand:g,open,resting})
 }
 return {hip:H,shoulder:S,angle:a,headAngle,waist,focus:focus||H,limbs}
}
