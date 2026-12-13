import * as T from 'three'
import {P,off,move,mix,vec,rad,ink,cream,ball,rod,obj,geometry} from './model.js'

// All sculpting controls are millimetres. +X faces forward, +Z is the athlete's right.
const skin=0xc17f5c, dark=0x342422,top=0xe45124,trim=0xa63820,navy=0x20344b,cloth=0x182737
const Z=new T.Vector3(0,0,1),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
const {PI,sin,cos,abs,exp,sqrt,pow}=Math
const clamp=t=>Math.max(0,Math.min(1,t)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const gaussian=(x,y,w,h)=>exp(-((x/w)**2+(y/h)**2))
const unit=(a,b)=>b.clone().sub(a).normalize()
const perpendicular=(u,v)=>v.clone().addScaledVector(u,-u.dot(v)).normalize()
const color=hex=>new T.Color(hex)
const basis=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
const colors=new Map()
function paint(mesh,hex=0xffffff){
 if(!colors.has(hex))colors.set(hex,new T.MeshStandardMaterial({color:hex,vertexColors:true,roughness:.82,metalness:0}))
 mesh.material=colors.get(hex)
 return mesh
}
// Periodic surface with shared vertices and continuous normals at the back seam.
function skinMesh(n,m,fn){
 const pos=[],rgb=[],idx=[]
 for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
  const [x,y,z,c]=fn(2*PI*i/n,j/m)
  pos.push(x*.001,y*.001,z*.001);rgb.push(c.r,c.g,c.b)
  const a=j*n+i,b=j*n+(i+1)%n
  if(j<m)idx.push(a,a+n,b,b,a+n,b+n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals();return g
}
// Interpolate anatomical cross-sections, including the offset of their centres.
function spline(rows,y){
 let k=0
 while(k<rows.length-2&&rows[k+1][0]<y)k++
 const b=rows[k],c=rows[k+1],a=rows[Math.max(0,k-1)],d=rows[Math.min(rows.length-1,k+2)]
 const length=c[0]-b[0],t=clamp((y-b[0])/length),h=t*t*(3-2*t)
 return b.slice(1).map((v,j)=>{
  let i=j+1
  return v*(1-h)+c[i]*h+length*t*(1-t)*((1-t)*(c[i]-a[i])/(c[0]-a[0])-t*(d[i]-v)/(d[0]-b[0]))
 })
}
function surface(name,o,n,m,fn,angle=0){
 const g=geometry(name,()=>skinMesh(n,m,fn))
 return paint(obj(g,0xffffff,o,1,1,1,null,angle))
}
function oval(o,w,h,d,c,rotation){
 const m=ball(o,w,h,d,c)
 m.quaternion.copy(rotation)
 return m
}
function stroke(o,tip,r,c,ratio=1){
 const g=geometry('ellipsoid',()=>new T.SphereGeometry(1,12,8))
 return obj(g,c,mix(o,tip,.5),r,o.distanceTo(tip)*.5+r*.43,r*ratio,unit(o,tip))
}
const skull=[
 [-112,63,61,1],[-109,77,43,23],[-100,84,20,39],[-87,85,-19,54],[-76,84,-43,59],
 [-64,88,-62,61],[-48,87,-80,66],[-31,89,-91,71],[-16,88,-98,74],[-1,84,-101,74],
 [13,89,-101,74],[31,88,-98,76],[58,82,-93,74],[79,70,-80,66],[98,49,-58,51],[110,26,-32,29],[115,1,0,1]]
function cranium(a,y){
 const [front,rear,width]=spline(skull,y)
 const z=sin(a)*width,az=abs(z),f=cos(a),mask=smooth(f*2)
 let x=(front+rear)/2+f*(front-rear)/2
 // The front plane is flatter through the cheeks than a sphere.
 x+=mask*(.0042*z*z+gaussian(az-43,y+23,22,18)*5
 -gaussian(az-32,y+4,18,11)*5+gaussian(az-31,y-11,23,9)*4
 +gaussian(az,y+58,30,17)*3+gaussian(az,y+94,22,11)*5
 +gaussian(az,y+16,10,30)*10+gaussian(az,y+34,13,11)*13
 +gaussian(az-10,y+38,8,6)*8-gaussian(az,y+47,12,4)*2)
 return [x,z]
}
function sculpt(a,t){
 const y=t*227-112,[x,z]=cranium(a,y),f=cos(a),az=abs(z)
 const c=color(0xca8763)
 if(f>0){
  c.lerp(color(0xad533f),.31*gaussian(az-46,y+30,22,21))
  c.lerp(color(0x683932),.43*gaussian(az-32,y+1,19,11))
  c.lerp(color(0x9b4838),.54*gaussian(az,y+41,17,6))
  const beardTop=-56+.47*az+10*smooth((az-48)/20)-6*gaussian(az-20,0,18,1)
  const mouth=gaussian(az,y+65,22,12)
  const stubble=clamp((beardTop-y)/21)*(1-mouth)
  const moustache=.73*gaussian(az-13,y+56,13,5)
  const grain=sin(y*4+sin(z*26))*cos(z*2.7+sin(y*9))
  c.lerp(color(0x342323),clamp(stubble+moustache)*(.79+.14*grain))
 }
 c.multiplyScalar(.84+.16*clamp((y+110)/29))
 return [x,y,z,c]
}
function haircut(a,t){
 const f=cos(a),side=sin(a),fade=smooth((f-.07)/.62)
 const line=-36+45*smooth((f+.93)/.98)+55*fade-11*gaussian(f-.47,0,.15,1)+2*sin(8*a)+4*side
 const y=line+(115-line)*t
 const [x,z]=cranium(a,y)
 const wave=sin(41*a+12*t+2*sin(4*a+t))+sin(77*a+13*t)*.38
 const volume=smooth((y-13)/65)*smooth((116-y)/12)
 const r=(.5+smooth(t*8)*(1.6+volume*(6+4*f+wave*.83)))*smooth((115-y)/6)
 const c=color(0x2c2121).lerp(color(0x6a4839),.29*fade+.12*wave)
 c.lerp(color(0x99624b),.44*(1-fade)*(1-smooth(t*5)))
 const sweep=smooth((y-48)/52)*smooth((115-y)/14)
 return [x+r*f-6*t,y+smooth((y-37)/78)*(10+4*f*volume)+sweep*(8*f-4*side+wave),z+r*side+6*sweep,c]
}
function face(S,a,t,look,blink){
 const up=vec(a),forward=vec(a-90),C=move(move(S,up,.207),forward,.027)
 const at=(x,y,z=0)=>off(move(move(C,forward,x*.001),up,y*.001),0,0,z*.001)
 const q=basis(forward,up,Z)
 const ell=(x,y,z,w,h,d,c)=>oval(at(x,y,z),w*.001,h*.001,d*.001,c,q)
 surface('head',C,128,106,sculpt,a-90)
 surface('hair',C,136,50,haircut,a-90)
 for(const s of [-1,1]){
  ell(0,-18,73*s,14,28,10,skin)
  ell(3,-16,81*s,9,19,3,0x985442)
  ell(6,-21,82*s,6,11,3,0xc5825d)
  ell(14,-6,72*s,7,17,3,0x47312a)
  ell(101,-40,s*8,3,1.9,3.8,0x643229)
  const eye=at(77.9,-5.7,32*s)
  const normal=move(forward,Z,.31*s).normalize(),side=new T.Vector3().crossVectors(normal,up)
  const tilt=basis(normal,up,side)
  const ep=(x,y,z)=>move(move(move(eye,normal,x*.001),up,y*.001),side,z*.001*s)
  const open=1-blink
  if(open>.12){
   oval(eye,.0058,.00435*open,.013,0xc0ad9d,tilt)
   const iris=ep(5.2,.25*open,look-1)
   oval(iris,.0017,.0044*open,.005,0x37211c,tilt)
   oval(move(iris,normal,.0014),.0008,.0032*open,.003,0x100d0b,tilt)
   oval(ep(7,1.7*open,look),.0007,.0009*open,.0008,cream,tilt)
  }
  stroke(ep(3.7,.3,-12),ep(5.9,4.1*open,1),.00135,0x572c20)
  if(open>.12)stroke(ep(4,-1.7,-10),ep(4.6,-4.6*open,8),.00115,0x955843)
  stroke(ep(5.9,4.1*open,1),ep(3.2,1.6,13),.00125,0x572c20)
  stroke(ep(8.5,14,-17),ep(10,18,5),.0036,0x38211c,.86)
  stroke(ep(10,18,4),ep(5,14,21),.0032,0x38211c,.86)
  stroke(at(91,-64,0),at(86,-64,21*s),.0032,0x914839)
  stroke(at(92,-65,0),at(86,-64,21*s),.0015,0x592f28)
 }
 ell(90,-69,0,2.4,2.7,16,0xab604d)
}

// Torso and neck share a local frame. The crunch uses two frames and a smooth waist bend.
function trunk(p,t,info){
 const H=p.hip,S=p.shoulder,a=p.angle,U=vec(a),F=vec(a-90)
 const phase=t*(info.duration??6.5)
 const inhale=info.id==='F6'?cos(4*PI*t):cos(2*PI*t*(['F5','G1','R1'].includes(info.id)?2:1))*(info.id==='F7'||info.id==='F8'?-1:1)
 const breath=1+.016*inhale
 const neckAngle=(p.headAngle??a)+({F1:-11,F2:-4,F3:-2,F4:-3,F7:5,F8:-8,F12:-6,F13:2,F14:-4,F15:-3,F18:-3,R1:12,F17:0}[info.id]??0)+sin(2*PI*t)*.95
 const neckOrigin=move(S,vec(neckAngle-90),-.002)
 surface('neck',neckOrigin,40,22,(v,r)=>{
  const y=25+135*r,[f,b,w]=spline([[25,45,-54,61],[55,46,-50,56],[96,48,-53,51],[150,53,-52,54],[161,51,-50,52]],y)
  return [10*r+(f+b)/2+cos(v)*(f-b)/2,y,w*sin(v),color(skin).multiplyScalar(.79+.12*cos(v*5)**2)]
 },neckAngle-90)
 const sections=[
  [-17,101,-103,155],[-9,121,-123,183],[7,120,-124,184],[37,115,-119,181],[70,116,-112,171],
  [111,109,-112,161],[155,110,-105,155],[195,107,-102,155],[243,112,-105,161],
  [296,117,-111,179],[339,126,-119,194],[386,141,-124,204],[411,141,-125,211],
  [464,126,-122,220],[501,109,-117,227],[531,91,-103,232],[562,70,-87,225],[583,58,-72,199],[604,54,-58,113],[607,43,-50,76],[607.5,0,0,1]]
 const chest=surface('jersey',H,92,95,(v,r)=>{
  const y=-17+624*r,c=cos(v),s=sin(v),[front,back,w]=spline(sections,y)
  const d=abs(s),pec=gaussian(d-.4,y-415,.31,51)
  const folds=(1.74*sin(y*.097+s*2+c*2)+1.4*sin(.146*y+v*5))*exp(-(((y-88)/98)**2))
   +1.6*sin(.105*y+9*s)*gaussian(d-.84,y-274,.13,80)
  const extra=folds+Math.max(0,c)*(pec*5-gaussian(d,y-422,.12,57)*6)
  const tint=color(top)
  tint.lerp(color(0x812d22),smooth((d-.93)/.065)*.8)
  if(y<6)tint.lerp(color(trim),.65)
  tint.multiplyScalar((.89+.08*c+.05*sin(y*.113+v*4)*exp(-(((y-95)/95)**2)))*(1-.18*gaussian(0,y-368,1,16)*pec))
  // Fine raglan seam and a small high-contrast chest mark.
  const seam=abs(d-(.41+.00255*(598-y)))
  if(y>389&&seam<.03)tint.multiplyScalar(.88+.12*smooth(seam/.03))
  return [(front+back)/2+c*((front-back)/2+extra),y,s*(w+extra),tint]
 },a-90)
 chest.scale.x=breath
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
  buf.needsUpdate=true;g.computeVertexNormals();chest.geometry=g
 }
 const L=(x,y,z=0)=>off(move(move(S,F,x),U,y),0,0,z)
 if(!p.waist){
  const pt=(h,w)=>L((.128-.00012*(w-70)-(h-453)*.000334)*breath,(h-535)*.001,-w*.001)
  for(const [x,y,w] of [[61,466,39],[65,454,26],[69,442,12]]){
   stroke(pt(y,x),pt(y,x+w),.0037,cream)
  }
 }
 oval(L(.001,.067),.067,.008,.088,trim,basis(F,U,Z))
 oval(L(.002,.071),.062,.006,.078,0x732313,basis(F,U,Z))
 const pulse=(phase+.77)%3.44,blink=smooth(1-abs(pulse-2.71)/.09)
 face(S,neckAngle,t,.55*sin(phase*1.6),blink)
}
// Curved sections for long bones, with continuously varying cross-section at the joint.
function legOrArm(l,arm){
 const {side:s}=l
 const from=arm?l.shoulder:l.hip,hinge=arm?l.elbow:l.knee,to=arm?l.hand:l.ankle
 const a=unit(from,hinge),b=unit(hinge,to),mid=a.clone().add(b).normalize()
 const section=arm?[
  [-.78,58,56],[-.65,60,55],[-.49,57,51],[-.34,53,48],[-.21,46,43],[-.11,40,39],[0,38,38],
  [.085,41,40],[.20,46,44],[.33,46,42],[.53,39,35],[.66,33,30],[.78,27,26],[.84,28,26],[.95,29,25],[1,17,19]
 ]:[
  [-.85,89,80],[-.68,90,81],[-.57,92,85],[-.43,89,84],[-.31,85,79],[-.19,77,73],[-.093,65,66],[0,59,59],
  [.065,58,58],[.135,56,56],[.245,63,59],[.345,66,61],[.451,61,55],[.55,53,47],
  [.64,45,41],[.78,34,32],[.89,30,30],[.967,32,34],[1,32,33],[1.038,10,9]]
 const n=28,m=44
 const geo=geometry((arm?'arm':'leg')+s,()=>skinMesh(n,m,()=>[0,0,0,color(skin)]))
 const pos=geo.attributes.position,col=geo.attributes.color
 const bent=clamp((1-a.dot(b))*.5)
 const pole=a.clone().sub(b)
 if(pole.lengthSq()<1e-6)pole.copy(X)
 pole.normalize()
 const lat=perpendicular(mid,abs(mid.z)>.94?X:Z.clone().negate())
 for(let i=0;i<=m;i++){
  const t=section[0][0]+(section.at(-1)[0]-section[0][0])*i/m
  const f=smooth((t+.24)/.48)
  const d=mix(a,b,f).normalize()
  const u=perpendicular(d,abs(lat.dot(d))>.965?Y:lat)
  const v=new T.Vector3().crossVectors(d,u)
  const c=t<0?mix(hinge,from,-t):mix(hinge,to,t)
  const [radius,width]=spline(section,t)
  const tangent=arm?0:gaussian(0,t-.35,1,.21)*-.011
  const tone=color(skin).multiplyScalar(1-.12*gaussian(0,t,1,.09)-.12*gaussian(0,t+.43,1,.14))
  for(let j=0;j<n;j++){
   const idx=i*n+j,az=j*2*PI/n
   const dx=cos(az)*(radius*.001),dz=sin(az)*(width*.001)
   const axis=move(v.clone().multiplyScalar(dx),u,dz)
   const fold=clamp(-axis.dot(pole)/(.001*radius))*bent*gaussian(t,0,.18,1)
   const form=arm?0:.008*gaussian(az<PI?az:az-2*PI,t,.57,.087)
   const vv=c.clone().addScaledVector(axis,1-.34*fold).addScaledVector(v,tangent+form)
   pos.setXYZ(idx,vv.x,vv.y,vv.z)
   const sat=1-.28*fold+.028*cos(3*az)
   col.setXYZ(idx,tone.r*sat,tone.g*sat,tone.b*sat)
  }
 }
 pos.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 paint(obj(geo,0xffffff,P()))
}
function kit(l){
 const {side:s,hip:h,knee:k,ankle:f,tilt,shoulder:b,elbow:e,hand:g}=l
 const leg=unit(h,k),arm=unit(b,e)
 const pants=surface('shorts',h,48,38,(v,t)=>{
  const y=-94+389*t
  const [w]=spline([[-94,0],[-84,63],[-56,93],[-13,107],[84,111],[158,108],[246,99],[279,99],[294,101],[295,1]],y)
  const a=sin(v),r=w+sin(v*9+y*.025)*1.5+1.1*sin(y*.079+v*3)+1.4
  const c=color(navy)
  if(y>270)c.lerp(color(cloth),.85)
  if(y>283&&y<292)c.lerp(color(0x51677b),.8)
  if(abs(a)>.961&&y<284)c.lerp(color(0x101e2b),.77)
  return [cos(v)*(r+5),y,a*r*.952,c]
 })
 pants.quaternion.setFromUnitVectors(Y,leg)
 const sleeve=surface('sleeve',b,44,28,(v,r)=>{
  const y=-64+197*r
  const [w]=spline([[-64,2],[-54,40],[-35,64],[0,76],[44,74],[77,68],[114,66],[132,65],[133,0]],y)
  const c=color(y>119?trim:top)
  c.multiplyScalar(.94-.09*cos(.19*y+3*v)*gaussian(y,0,60,1))
  const radius=w+sin(v*4+y*.16)*.69
  return [cos(v)*radius,y,sin(v)*radius,c]
 })
 sleeve.quaternion.setFromUnitVectors(Y,arm)
 const ankle=unit(k,f)
 const sock=surface('sock',f,32,20,(v,r)=>{
  const y=-12+145*r,[radius]=spline([[-12,30],[0,35],[62,34],[105,39],[129,42],[133,39]],y)
  return [cos(v)*radius,y,sin(v)*radius,color(y>102&&y<109?navy:y>112&&y<117?top:cream)]
 })
 sock.quaternion.setFromUnitVectors(Y,ankle.negate())
 shoe(f,tilt,s)
}

function shoe(f,a,s){
 const axis=vec(a),up=vec(a+90)
 const at=(x,y,z=0)=>off(move(move(f,axis,x*.001),up,y*.001),0,0,s*z*.001)
 // Running shoe built along the heel-to-toe axis.
 const boot=surface('trainer',f,48,57,(v,t)=>{
  const x=-84+274*t
  const [cap,base,w]=spline([[-84,-35,-42,1],[-80,-14,-78,22],[-71,3,-92,34],[-53,9,-96,45],[-20,4,-96,49],[12,21,-95,47],[42,12,-92,44],[87,-18,-96,52],[118,-33,-96,56],[160,-41,-93,49],[182,-48,-80,29],[190,-59,-67,1]],x)
  const frac=(1+cos(v))*.5
  const y=base+(cap-base)*frac
  const c=color(y<base+6?0x192b35:y<base+23?cream:y<base+27?0x819199:0x233349)
  if(y>base+26&&x< -54)c.lerp(color(0xd44422),.93)
  if(y>base+26&&x>112)c.lerp(color(0x48576c),.76)
  return [-y,x,w*sin(v)*pow(1-.8*(frac-.4)**2,.5),c]
 })
 boot.rotation.z=rad(a-90)
 for(let i=0;i<5;i++){
  const h=14-i*7
  stroke(at(32+i*12,h,-25),at(39+i*12,h-4,24),.003,cream)
 }
 for(let i=0;i<3;i++)stroke(at(4+16*i,-54,47),at(20+16*i,-28,43),.0044,cream)
 stroke(at(-71,2),at(-66,21),.006,trim)
}
function hand(l,id){
 const {side:s,hand:g,elbow:e,open}=l
 const along=unit(e,g)
 if(open){
  const reach=clamp(along.x)
  const forward=vec(8*reach),up=vec(90+8*reach)
  const pt=(x,y,z)=>off(move(move(g,forward,x*.001),up,y*.001),0,0,z*s*.001)
  oval(pt(4,-3,0),.059,.024,.044,skin,basis(forward,up,Z))
  for(let i=0;i<4;i++){
   const z=(i-1.5)*19
   const x=[106,116,110,93][i]
   stroke(pt(32,-5,z),pt(72,-11,z*1.19),.0105,skin)
   stroke(pt(64,-11,z*1.19),pt(x,-13,z*1.39),.0093,skin)
  }
  stroke(pt(-14,-4,-27),pt(34,-13,-66),.014,skin)
  return
 }
 const horizontal=['F1','F4','F5','F18','M2'].includes(id)
 const vertical=['F9','F16','F19','F13'].includes(id)
 let axis=horizontal?X.clone():vertical?Y.clone():Z.clone()
 if(id==='F3')axis=P(0,-.37*s,1).normalize()
 if(id==='F13')axis=P(.125,.162,s*(.084-abs(g.z))).normalize()
 if(abs(axis.dot(along))>.94)axis=perpendicular(along,Z)
 if(horizontal&&s<0)axis.negate()
 const direction=perpendicular(axis,along)
 const n=new T.Vector3().crossVectors(direction,axis).normalize()
 if(['F12','F11','F3','F15','F10'].includes(id))n.negate()
 const at=(x,y,z)=>move(move(move(g,direction,x*.001),n,y*.001),axis,z*.001)
 stroke(move(g,along,-.069),at(3,19,0),.033,skin,1.08)
 const handZ=new T.Vector3().crossVectors(direction,n)
 oval(at(-11,21,0),.045,.019,.045,skin,basis(direction,n,handZ))
 for(let i=0;i<4;i++){
  const offset=(i-1.5)*19
  const xr=28-abs(i-1.4)*2
  const a=at(0,27,offset),b=at(xr,15,offset),c=at(xr,-11,offset),d=at(5,-23,offset)
  stroke(a,b,.012,skin);stroke(b,c,.011,skin);stroke(c,d,.01,skin)
 }
 const thumb=horizontal?-1:-s
 stroke(at(-33,13,thumb*24),at(-6,-19,thumb*39),.015,skin)
 stroke(at(-9,-17,thumb*39),at(16,-26,thumb*29),.012,skin)
}
export function athlete(p,info,t){
 const {hip:H,limbs,angle:a}=p
 trunk(p,t,info)
 ball(H,.136,.115,.182,navy,a-90)
 for(let l of limbs){
  // Soft shoulder cap follows the humerus underneath the fabric.
  const shoulder=mix(l.shoulder,l.elbow,.055)
  ball(shoulder,.073,.068,.071,top,a-90)
  legOrArm(l,false);legOrArm(l,true);kit(l)
  const {elbow:e,hand:g,side:s}=l
  if(s===1){
   rod(mix(e,g,.736),mix(e,g,.816),.034,0x1d2b37)
   rod(mix(e,g,.754),mix(e,g,.765),.0346,0x48535e)
  }
  hand(l,info.id)
 }
}
