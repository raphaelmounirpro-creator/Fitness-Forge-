import * as T from 'three'
import {sample} from './finish.js'
import {pressAthlete,head,leg,rgb,surface} from './press-athlete.js'
import {skinMesh,spline} from './sections.js'
import {P,off,move,mix,vec,rad,rod,geometry,attach} from './model.js'

// All sculpting controls are millimetres. +X faces forward, +Z is the athlete's right.
const Z=new T.Vector3(0,0,1),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
const {PI,sin,cos,abs,exp}=Math
const clamp=t=>Math.max(0,Math.min(1,t)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const bell=(x,w)=>exp(-((x/w)**2))
const unit=(a,b)=>b.clone().sub(a).normalize()
const perpendicular=(u,v)=>v.clone().addScaledVector(u,-u.dot(v)).normalize()
const basis=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
const cotton=c=>c.r>.25&&c.b<.19*c.r&&c.g<.37*c.r
const skin=c=>c.r>.13&&c.g>.27*c.r&&c.g<.86*c.r&&c.b<.86*c.g
const knit=(x,y)=>1+.026*sin(2.84*x+.53*y)*sin(2.75*y-.63*x)
function cast(id,o,n,m,fn,rotation){
 const mesh=surface(geometry(id,()=>skinMesh(n,m,fn)),o)
 if(rotation)mesh.quaternion.copy(rotation)
 return mesh
}
const rotate=a=>new T.Quaternion().setFromAxisAngle(Z,rad(a-90))

function trunk(p,t,info){
 const H=p.hip,S=p.shoulder,a=p.angle,U=vec(a),F=vec(a-90)
 const inhale=info.id==='F6'?cos(4*PI*t):cos(2*PI*t*(['F5','G1','R1'].includes(info.id)?2:1))*(info.id==='F7'||info.id==='F8'?-1:1)
 const corrections={F2:-4,F3:-3,F4:-3,F7:1,F8:-8,F12:-1,F13:2,F14:-4,F15:-4,F18:-3,R1:12}
 const neckAngle=(p.headAngle??a)+(corrections[info.id]??0)
 const neckRotation=rotate(neckAngle)
 // Collar, neck and head use the shoulder as the common pivot. Position the
 // base of the F1 skull just above C7, including the slight breathing nod.
 cast('neck',S,88,78,(v,r)=>{
  const y=5+179*r,k=sin(v),f=cos(v)
  const [front,back,w]=spline([[5,48,-64,66],[50,54,-58,62],[92,47,-50,55],[131,52,-56,53],[184,60,-53,51]],y)
  const tendon=bell(f-.6+(r-.62)*.81,.23)*bell(r-.62,.32)
  const c=rgb(442+16*f,157-5*r+2*k)
  c.multiplyScalar(.94-.24*bell(y-131,27)+.09*tendon-.17*bell(y-66,8))
  return [(front+back)*.5+f*((front-back)*.5+tendon*3),y,k*(w+2*tendon),c]
 },neckRotation)
 attach(P(-.224,.438),S,neckRotation,()=>head(P(),t,true))
 const sections=[
  [66,110,-109,171],[69,126,-128,196],[74,125,-128,195],[92,120,-122,186],
  [121,113,-113,167],[155,110,-105,155],[195,107,-102,155],[243,112,-105,161],
  [296,117,-111,179],[339,126,-119,194],[386,141,-124,204],[411,141,-125,211],
  [464,126,-122,220],[501,109,-117,227],[531,91,-103,232],[562,70,-87,225],[583,58,-72,199],[604,54,-58,113],[607,43,-50,76],[607.5,0,0,1]]
 const chest=cast('jersey',H,156,214,(v,r)=>{
  const y=66+541*r,c=cos(v),s=sin(v),[front,back,w]=spline(sections,y)
  const d=abs(s),pec=bell(d-.45,.33)*bell(y-407,56)
  const drape=bell(y-116,71)*smooth((y-69)/26)
  const folds=(3.1*sin(y*.096+4*s+3*c)+1.88*sin(y*.157-6*v)+1.10*cos(y*.24-9*s))*drape
   +1.45*sin(.116*y+10*s)*bell(d-.82,.13)*bell(y-270,89)
  const extra=folds+Math.max(0,c)*(pec*5.6-bell(d,.12)*bell(y-422,58)*6)
  // Register the frontal and side fabric to the sternum, armpit and waist.
  const q=clamp((y-68)/518)
  const yy=487-271*q
  const extent=spline([[0,79],[.3,69],[.6,72],[.87,84],[1,40]],q)[0]
  const u=378-s*extent*.94
  const col=sample('F5',u,yy)
  if(!cotton(col))col.copy(sample('F5',376+25*c,Math.min(482,yy+9)))
  const lateral=sample('F12',304+c*47+7*d,493-q*247)
  if(cotton(lateral))col.lerp(lateral,.86*smooth((d-.55)/.4))
  const seam=bell(d-(.41+.00255*(598-y)),.018)*smooth((y-415)/60)
  const hem=bell(y-73,2)+.55*bell(y-79,1.8)
  const crease=bell(y-372-17*s*s,13)*bell(d-.64,.24)*smooth(c+.11)
  const shade=.97+.085*c+.043*folds-.22*seam-.20*hem-.17*crease-.24*bell(d-1,.04)*bell(y-422,61)
  col.multiplyScalar(shade*knit(u,yy))
  return [(front+back)/2+c*((front-back)/2+extra),y,s*(w+extra),col]
 },rotate(a))
 chest.scale.x=1+.012*inhale
 chest.scale.z=1+.007*inhale
 if(p.waist){
  // Deform a private copy only for the kneeling crunch.
  const base=chest.geometry
  const g=geometry('flex',()=>base.clone()),buf=g.attributes.position
  const anchor=p.waist.clone().sub(H).applyAxisAngle(Z,rad(90-a))
  const lower=unit(H,p.waist).applyAxisAngle(Z,rad(90-a))
  for(let i=0;i<buf.count;i++){
   const x=base.attributes.position.getX(i),y=base.attributes.position.getY(i)
   const f=smooth((y-.14)/.19)
   buf.setXY(i,(lower.x*y+lower.y*x)*(1-f)+(anchor.x+x)*f,(lower.y*y-lower.x*x)*(1-f)+(anchor.y+y-.232)*f)
  }
  buf.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();chest.geometry=g
 }
 cast('collar',S,110,24,(v,t)=>{
  const angle=t*PI*2
  return [(65+3*cos(angle))*cos(v),59-7*cos(v)+3*sin(angle),sin(v)*(81+3*cos(angle)),
   new T.Color(0xdf5527).multiplyScalar(.96-.22*sin(angle)+.13*cos(v))]
 },rotate(a))
 cast('waist',H,96,60,(v,t)=>{
  const y=-137+239*t
  const [r,w]=spline([[-137,3,80],[-123,62,138],[-96,100,170],[-67,125,188],[-19,125,193],[30,124,187],[76,120,176],[102,103,159]],y)
  const c=sample('F5',325+sin(v)*31,602-95*t)
  if(c.r>.07||c.b<c.r)c.setHex(0x191f30)
  return [cos(v)*(r+2.1*sin(8*v+y*.099)),y,w*sin(v),c.multiplyScalar(.93+.14*cos(v*19+t*7))]
 },rotate(p.waist?Math.atan2(p.waist.y-H.y,p.waist.x-H.x)*180/PI:a))
}

// Elbow-centred coordinates on the F12 photograph. The outer shoulder and
// forearm have different cross sections on the radial and ulnar sides.
const anatomy=[
 [-.82,58,56,203,270,303],[-.65,62,57,201,270,315],[-.53,64,57,202,271,325],
 [-.38,61,51,209,271,345],[-.26,54,46,216,268,364],
 [-.14,45,41,221,264,380],[0,41,38,224,262,395],[.088,43,41,226,268,407],
 [.20,47,44,232,276,425],[.32,46,43,238,281,442],[.47,41,37,248,288,463],
 [.61,36,32,260,293,486],[.74,30,29,273,298,502],[.85,29,26,278,299,509],
 [.94,28,25,278,299,509],[1.026,17,18,278,299,509]]
function sleeve(l,axis){
 const cap=cast('sleeve',l.shoulder,110,106,(v,t)=>{
  const y=-54+192*t
  const [radius]=spline([[-54,1],[-47,36],[-34,58],[-17,69],[2,77],[43,77],[89,74],[126,72],[135,71],[138,55]],y)
  const f=cos(v),k=sin(v),x=233+f*minWidth(t)
  const u=234+89*t
  const fold=(1.03*sin(.13*y+5*v)+1.2*sin(7*v-.177*y))*bell(y-59,65)
  const c=sample('F12',x,u)
  if(!cotton(c))c.copy(rgb(427+17*f,205+57*t))
  const hem=bell(y-129,2)*.24+bell(y-136,1.8)*.21
  c.multiplyScalar((.96+.065*fold-hem+.068*f)*knit(x,u))
  return [f*(radius+fold),y,k*(radius+fold),c]
 })
 cap.quaternion.setFromUnitVectors(Y,axis)
}
function minWidth(t){return 9+25*smooth(t*3.1)}
function arm(l,id){
 const {side:s,shoulder,elbow,hand}=l
 const upper=unit(shoulder,elbow),fore=unit(elbow,hand)
 sleeve(l,upper)
 const n=72,m=108
 const g=geometry('flexor'+s,()=>skinMesh(n,m,(v,j)=>{
  const t=-.82+1.846*j
  const [,,left,right,y]=spline(anatomy,t)
  const f=cos(v),k=-sin(v),x=.5*(left+right)+.48*f*(right-left)
  const sx=clamp((t+.46)/1.21)
  const side=rgb(447+85*sx**1.82+11*f,286+114*sx)
  let c=sample('F12',x,Math.max(329,Math.min(y,503)))
  if(!skin(c))c=sample('F12',(left+right)*.5,Math.max(330,Math.min(y,499)))
  if(!skin(c))c=rgb(448+11*f,290+7*k)
  if(skin(side)&&side.g>side.r*.34)c.lerp(side,.24)
  // At the front, use the extended arm from the standing lateral raise.
  const second=sample('F5',t<0?262-15*t:261-25*t,clamp((t+.5)/1.31)*167+339)
  if(skin(second))c.lerp(second,.23*abs(f))
  const crease=bell(t-.04+.027*k,.034)*smooth(f+.16)
  const shade=.97+.06*f-.21*crease-.24*bell(t+.55,.084)+.054*sin(t*24+3*v)*bell(t-.35,.38)
  return [0,0,0,c.multiplyScalar(shade*(1+.036*sin(x*5.2)*cos(y*3.6)))]
 }))
 const bend=clamp(.5*(1-upper.dot(fore)))
 const normal=new T.Vector3().crossVectors(upper,fore)
 if(normal.lengthSq()<1e-6)normal.copy(perpendicular(upper,abs(upper.z)<.88?Z:X))
 normal.normalize()
 const pos=g.attributes.position
 const arc=.18,from=mix(elbow,shoulder,arc),to=mix(elbow,hand,arc)
 for(let j=0;j<=m;j++){
  const t=-.82+1.846*j/m
  const [depth,width]=spline(anatomy,t)
  const axis=mix(upper,fore,smooth((t+arc)/(2*arc))).normalize()
  const inner=new T.Vector3().crossVectors(normal,axis).normalize()
  const origin=t<0?mix(elbow,shoulder,-t):mix(elbow,hand,t)
  if(abs(t)<arc){
   const f=(t+arc)/(2*arc)
   origin.copy(mix(mix(from,elbow,f),mix(elbow,to,f),f))
  }
  for(let i=0;i<n;i++){
   const v=i*2*PI/n,f=cos(v),k=-sin(v)
   const biceps=bell(t+.425,.19)*bell(f-.79,.52)
   const triceps=bell(t+.472,.223)*bell(f+.88,.45)
   const extensor=bell(t-.262,.19)*bell(f+.29,.45)
   const ulna=bell(t,.08)*bell(f+1,.32)
   const tendon=bell(t-.595,.32)*bell(f-.36+.34*sin(t*5),.18)
   const crease=smooth(f+.08)*bell(t,.145)
   const radius=depth+ulna*6+extensor*3.3+tendon*2.7+biceps*(3+11*bend)+triceps*3.6
   const x=f*radius*(1-.38*crease*bend),z=k*(width+2.6*extensor+2.5*biceps)
   pos.setXYZ(j*n+i,origin.x+.001*(inner.x*x+normal.x*z),origin.y+.001*(inner.y*x+normal.y*z),origin.z+.001*(inner.z*x+normal.z*z))
  }
 }
 pos.needsUpdate=true
 g.computeVertexNormals();g.computeBoundingSphere()
 surface(g,P())
 if(s===1){
  const wrist=mix(elbow,hand,.784)
  const end=(t)=>move(wrist,fore,t)
  rod(end(-.010),end(.010),.0348,0x1f242a)
  rod(end(.007),end(.009),.0351,0x3e4651)
 }
 if(l.open||l.resting)openHand(l,fore)
 else grip(l,id,fore)
}

function grip(l,id,fore){
 const {side:s,hand:g}=l
 const horizontal=['F4','F5','F18','M2'].includes(id)
 const vertical=['F2','F9','F16','F19'].includes(id)
 let axis=horizontal?X.clone():vertical?Y.clone():Z.clone()
 if(id==='F3')axis=P(0,-.37*s,1).normalize()
 if(id==='F7')axis=P(.113,-.101,0).normalize()
 if(id==='F13')axis=P(.125,.162,s*(.084-abs(g.z))).normalize()
 // Local +X is the grip's long axis. +Y follows the wrist, +Z is the
 // back of the right hand. Reverse the thumb on underhand grips.
 if(id==='F7')axis.negate()
 if(['F3','F8','F10','F12','F14','F17','M1'].includes(id))axis.multiplyScalar(s)
 if(['F11','F15','R1'].includes(id))axis.multiplyScalar(-s)
 if(abs(axis.dot(fore))>.994)axis=perpendicular(fore,abs(fore.z)>.94?Y:Z)
 const up=perpendicular(axis,fore).negate()
 const normal=new T.Vector3().crossVectors(axis,up).normalize()
 const fit=basis(axis,up,normal)
 // Attach the wrist to the forearm and curl each digit around the handle.
 const radius=({M1:35,R1:31,F7:25,F2:24,F13:16,M2:18}[id]??19)
 attach(P(),g,fit,()=>{
  cast('palm-'+radius+'-'+s,P(),78,63,(v,t)=>{
   const y=-7+80*t,f=cos(v),k=sin(v)*s
   const [w,r]=spline([[-7,32,8],[3,42,13],[15,45,17],[31,41,20],[47,34,23],[63,28,21],[73,22,17]],y)
   const z=s*(k*r+(radius+6)*(1-smooth(t*.99)))
   const c=rgb(564+f*17-t*6,439-t*18)
   if(!skin(c))c.copy(rgb(563+8*f,429))
   c.multiplyScalar(.94+.09*k+.08*sin(13*f+4*t)*bell(t-.31,.34))
   return [w*f,y,z,c]
  })
  for(let i=0;i<4;i++){
   const x=(i-1.5)*20.4
   cast('finger-'+radius+'-'+i+'-'+s,P(),36,48,(v,t)=>{
    const a=-.42+(2.67+.12*sin(1.7*i))*t
    const fold=bell(t-.36,.034)+.75*bell(t-.71,.043)
    const r=(10.7-.64*abs(i-1.55))*(1+.085*fold)*(1-.98*smooth((t-.86)/.14))
    const offset=radius+8+(1-t)*4-r*sin(v)*s
    const c=rgb(561+12*cos(v),431+15*t)
    if(!skin(c))c.copy(rgb(567,441))
    return [x+r*cos(v)+1.55*sin(t*PI)+1.8*sin(i*1.52)*cos(a),-sin(a)*offset,s*cos(a)*offset,c.multiplyScalar(.96-.19*fold-.08*t)]
   })
  }
  cast('thumb-'+radius+'-'+s,P(),42,44,(v,t)=>{
   const y=49-t*62
   const w=14*(1-.955*smooth((t-.78)/.22))
   return [31+10*sin(t*PI)+w*cos(v),y,-s*(radius+8)*smooth(t*1.52)-w*sin(v),
    rgb(561+9*cos(v),425+12*t).multiplyScalar(.92-.13*bell(t-.52,.044))]
  })
 })
}

function openHand(l,fore){
 const {hand:g,side:s}=l
 const angle=l.resting?-22:clamp(fore.x)*8
 const dir=vec(angle),up=vec(90+angle)
 const rotation=l.resting?basis(dir,Z.clone().multiplyScalar(s),up.clone().multiplyScalar(-s)):basis(dir,up,Z)
 if(l.resting)rotation.premultiply(new T.Quaternion().setFromAxisAngle(Y,s*1.10))
 // Local X points from the wrist to the fingertips. Place the underside
 // on the mat in the quadruped and plank poses.
 const root=l.resting?off(g,.007,.015,-.005*s):off(g,0,-.005)
 attach(P(),root,rotation,()=>{
  cast('open-hand',P(),68,58,(v,t)=>{
   const x=-54+105*t
   const [w,h]=spline([[-54,1,1],[-45,21,15],[-21,33,19],[15,45,19],[40,44,16],[51,33,9]],x)
   const z=-w*sin(v)
   const c=rgb(565+z*.31,422+16*t)
   if(!skin(c))c.copy(rgb(563,426))
   return [x,h*cos(v)-5*t,z,c.multiplyScalar(.94+.13*cos(v)+.08*sin(.33*z))]
  })
  for(let i=0;i<5;i++){
   const thumb=i===4,z=(i-1.5)*20*s
   const tip=[111,121,115,98,56][i]
   cast('finger'+i+'-'+s,P(),36,40,(v,t)=>{
    const x=(thumb?-17:32)*(1-t)+tip*t
    const radius=(thumb?13:10.1)*(1-.17*t)*(1-.94*smooth((t-.895)/.105))
    const joint=bell(t-.43,.037)+bell(t-.71,.03)
    const col=rgb(558+8*cos(v),431+15*t).multiplyScalar(.92-.19*joint+.12*cos(v))
    const y=-9-(thumb?6:5)*sin(t*PI*.57)
    return [x,y+radius*cos(v), (thumb?-s*(32+31*smooth(t)):z*(1+.19*t))-radius*sin(v),col]
   })
  }
 })
}

export function athlete(p,info,t){
 if(info.id==='F1')return pressAthlete(p,t)
 trunk(p,t,info)
 for(const l of p.limbs){
  leg(l,false)
  arm(l,info.id)
 }
}
