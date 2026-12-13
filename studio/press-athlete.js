// F1 has its own fitted figure. The profile measurements below use the first
// 435 px per metre reference. Depth, limb rotations and contacts are in 3D.
import * as T from 'three'
import {sample} from './finish.js'
import {spline,skinMesh} from './sections.js'
import {P,mix,off,move,rod,ball,geometry,obj,attach,rad} from './model.js'

const {sin,cos,abs,exp,sqrt,PI}=Math
const minmax=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
const smooth=x=>minmax(x)**2*(3-2*minmax(x))
const bell=(x,w)=>exp(-((x/w)**2))
const scale=1000/435
export function rgb(x,y){
 const c=sample('F1',x,y)
 // Retain small contrast differences in beard, hair, cloth and skin as
 // the vertex colours are spatially filtered during rasterization.
 const neighbour=sample('F1',x-1.08,y).add(sample('F1',x+1.08,y))
   .add(sample('F1',x,y-1.08)).add(sample('F1',x,y+1.08)).multiplyScalar(.25)
 const grain=sin(x*15.37+y*2.35)*sin(y*11.51+x*4.63)
 if(Math.abs(neighbour.r-c.r)<.14&&Math.abs(neighbour.g-c.g)<.11){
  c.multiplyScalar(1.71).sub(neighbour.multiplyScalar(.71))
 }
 c.r=Math.max(.001,c.r);c.g=Math.max(.001,c.g);c.b=Math.max(.001,c.b)
 return c.multiplyScalar(1+grain*.075)
}
const tone=n=>new T.Color(n)
const skin=c=>c.r>c.g*1.16&&c.g>c.b*1.17&&c.r>.064
const fabric=c=>c.r>c.g*2.7&&c.b<c.r*.19
const material=new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.88})
// The reference already contains broad illumination. Retain the directional
// component of the scene so creases and muscle contours follow the light.
material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
  'outgoingLight = 0.74*diffuseColor.rgb + 0.26*outgoingLight;\n#include <opaque_fragment>')
}
export const surface=(g,o)=>{
 const mesh=obj(g,0xffffff,o)
 mesh.material=material
 return mesh
}
function cast(name,origin,n,m,fn){
 return surface(geometry('press-'+name,()=>skinMesh(n,m,fn)),origin)
}
// Cross sections are right and left limits, sagittal centre depth and
// transverse radius. The photo was taken 12 degrees off profile, 9 degrees up.
function profile(x,y,z,centre,c){
 const u=(x-531+.207912*centre)/.978148
 return [u*scale,(390-y+.03252*u+.15302*centre)/.98769*scale,z*scale,c]
}
function loft(id,origin,rows,n,m,paint,side=1){
 return cast(id+side,origin,n,m,(v,t)=>{
  const y=rows[0][0]+(1-t)*(rows.at(-1)[0]-rows[0][0])
  const [lo,hi,z,r]=spline(rows,y)
  const f=cos(v),k=side*sin(v),x=(lo+hi+f*(hi-lo))*.5
  const p={x,y,lo,hi,z,r,f,k,v,depth:z+k*r}
  const c=paint(p)
  return profile(p.x,p.y,side*p.depth,z,c)
 })
}
export function head(h,t,free=false){
 // Zygoma, temples, cheeks, bridge of the nose, lips and chin have independent
 // relief. Preserve the eye line while the thorax expands against the pad.
 const outline=[
  [45,442,446,0,1],[46,426,454,0,10],[49,413,463,0,17],
  [55,401,470,0,23],[62,394,473,0,28],[69,390,472,0,31],
  [76,388,476,0,34],[84,388,480,0,36],[90,389,482,0,37],
  [94,390,481,0,37],[98,391,481,0,37],[104,394,486,0,36],
  [111,399,492,0,35],[114,401,491,0,35],[117,403,485,0,35],
  [121,406,487,0,34],[125,410,489,0,33],[128,414,487,0,32],
  [131,421,488,0,31],[135,427,486,0,30],[139,434,489,0,29],
  [145,447,489,0,24],[149,458,485,0,17],[151,469,482,0,10],[152,477,478,0,.7]]
 const nod=.007*sin(t*PI*2)
 const face=loft(free?'free-portrait':'portrait',h,outline,218,180,p=>{
  const {f,k,y,v,lo,hi}=p,d=abs(p.depth)
  const nose=spline([[45,0],[86,1],[93,2],[97,5],[111,16],[114,15],[117,8],[123,5],[128,4],[136,1],[152,0]],y)[0]
  const front=smooth((f-.05)/.75)
  const socket=bell(y-98,5)*bell(d-16,8)
  const cheek=bell(y-108,9)*bell(d-20,9)
  p.x+=front*(.009*d*d*smooth((y-68)/21)*smooth((146-y)/18)-nose*(1-bell(d,6))-2.3*socket+1.6*cheek)
  const crest=sin(9*v+.15*y)+.55*cos(21*v+.4*y)+.28*sin(48*v-.53*y)
  const scalp=smooth((83-20*f-y)/10)
  p.y+=scalp*crest*.35
  p.x+=scalp*f*crest*.35
  p.depth+=scalp*k*crest*.29
  const tx=minmax(p.x-.173*d,lo+2.55,hi-1.75)
  const ty=minmax(y+.046*d,48.5,148)
  const profileColor=rgb(tx,ty)
  const frontColor=sample('F5',379.45-p.depth*.985,128.8+(y-98)*1.12)
  const c=profileColor.clone().lerp(frontColor,.95*smooth((f-.66)/.265)*smooth((y-57)/19))
  if(c.b>c.r*.91||c.g>c.r*.914)c.setHex(y<74||f<-.25?0x3c2a22:0xb17960)
  if(y<90&&c.r>.18&&f<.26)c.setHex(0x402c22)
  if(y>137&&f<.12)c.lerp(tone(0x49271c),.79)
  const hairline=66+3.1*cos(k*8)+.53*cos(k*23)-.45*sin(k*7)
  const crown=smooth((hairline-y)/6)*smooth((f-.62)/.28)
  c.lerp(rgb(440+21*k,58+3*sin(7*k)),crown)
  if(free){
   const hair=rgb(430+21*k+3*sin(v*6),57+7*sin(2*v)+4*cos(y*.068))
   c.lerp(hair,smooth((-f-.25)/.54)*smooth((103-y)/15))
   c.lerp(hair,.63*smooth((f-.65)/.25)*smooth((68-y)/6))
  }
  c.multiplyScalar((1+.08*scalp*sin(61*v+.57*y))*(1-.09*socket+.04*cheek))
  return c
 })
 face.rotation.z=nod
 face.position.x+=.53*nod
 face.position.y+=.21*nod
 for(const s of [-1,1]){
  const ear=loft('ear',h,[[99,422,423,34,1],[102,416,429,34,5],[109,415,433,34,7],[118,420,436,34,6],[124,427,435,34,4],[126,431,433,34,1]],44,40,p=>{
   p.depth+=p.k*1.1*(1-2*bell(p.y-112,6)*bell(p.x-425,5))
   return rgb(p.x-3,p.y+1)
  },s)
  ear.rotation.copy(face.rotation)
  ear.position.copy(face.position)
 }
}
function trunk(h,t){
 const breath=.0045*cos(2*PI*t)
 loft('neck',h,[[96,415,448,0,20],[120,409,461,0,25],[139,417,467,0,25],[154,418,468,0,26],[166,412,474,0,29],[183,407,484,0,37],[195,424,475,0,36]],88,92,p=>{
  const {x,y,k,f}=p
  const band=bell(x-437-.58*(y-135),4)*bell(y-158,22)
  p.depth+=k*band*1.5
  const c=rgb(minmax(x,420,466),minmax(y,145,160))
  return (skin(c)?c:tone(0xbd8062)).multiplyScalar(.84+.07*f+.085*band-.39*bell(y-140,10))
 })
 head(h,t)
 const jersey=loft('jersey',h,[
  [165,421,453,0,23],[171,414,473,0,44],[177,410,482,0,64],
  [189,403,497,0,79],[206,398,513,0,91],[231,400,529,0,92],
  [249,405,535,0,88],[265,413,537,0,85],[283,422,542,0,80],
  [302,429,546,0,76],[319,436,555,0,73],[336,443,563,0,71],
  [352,450,569,0,74],[367,457,576,0,78],[384,463,577,0,79],
  [400,469,567,0,78],[419,477,549,0,66],[423,484,540,0,50]
 ],156,208,p=>{
  const {x,y,f,k,v}=p
  const taut=bell(y-329,56),wrinkle=sin(.44*y+.132*x-4*k)+1.4*sin(.245*y+.075*x+k)
  const fold=taut*wrinkle+.47*sin(.29*y-.12*x+3*v)*bell(y-242,44)
  const chest=bell(y-238,24)*bell(abs(k)-.46,.32)
  p.depth+=k*fold
  p.x+=f*(fold*.51+3*chest)
  const u=x-.14*abs(p.depth),v0=y+.113*abs(p.depth)
  let c=rgb(u,v0)
  if(!fabric(c)){
   // The folded back and underarm are occluded on the side reference.
   const yy=minmax(y,185,349)
   const xx=473+(yy-187)*.29+12*f
   c=rgb(xx,yy)
   if(!fabric(c))c=rgb(498+14*f,237+28*k)
  }
  const front=smooth((f-.65)/.28)
  const colour=rgb(499+15*k+minmax(y-257,0,85)*.31,minmax(y,208,334))
  if(fabric(colour))c.lerp(colour,front)
  const seam=bell(x-445-.56*(y-176),1.1)*bell(y-188,11)*smooth(abs(k)*2.1)
  const shade=.91+.115*f+.060*fold-.21*bell(f+.81,.24)-.21*seam
  return c.multiplyScalar(shade)
 })
 jersey.scale.x=1+breath
 jersey.scale.z=1+breath*1.25
 jersey.position.x+=.16*breath
 // A raised, elliptical rib-knit collar, dipping toward the sternum.
 cast('collar',h,100,12,(v,t)=>{
  const a=2*PI*t,x=446+(32+1.1*cos(a))*cos(v),z=(33+1.25*cos(a))*sin(v)
  const y=169+6.6*cos(v)+2.5*sin(a)+1.75*sin(v)**2
  return profile(x,y,z,0,tone(0xd94f24).multiplyScalar(1-.17*sin(a)+.11*cos(v)))
 })
}

// Chest, sleeve, forearm and each finger have distinct sections. The palm
// encloses the grip with the thumb on the opposite side to the four fingers.
function arm(h,s){
 loft('sleeve',h,[
  [187,428,430,77,2],[189,417,440,78,15],[195,407,452,80,23],
  [205,401,461,82,29],[218,397,466,84,33],[236,397,469,85,34],
  [251,401,470,87,34],[263,407,473,89,33],[276,414,476,91,32],[279,418,472,91,29]
 ],112,103,p=>{
  const {f,x,v,k}=p
  const drape=.72*sin(p.y*.38-x*.13+2*v)+.51*sin(.23*p.y-x*.19+v)
  const seam=smooth((p.y-240)/33)
  p.y-=seam*(5+6*f)
  p.depth+=k*drape
  p.x+=f*drape
  const c=rgb(x-.11*k*26,p.y+.10*k*28)
  return (fabric(c)?c:rgb(419+11*f,minmax(p.y,205,269)))
   .multiplyScalar((.96+.065*drape+.08*f)*(1-.18*bell(p.y+5+6*f-276,1.15)))
 },s)
 loft('arm',h,[
  [245,416,461,89,22],[262,413,469,90,27],[273,416,473,91,28],
  [288,422,477,93,29],[305,431,481,95,27],[318,437,482,97,24],
  [326,441,486,99,22],[336,446,495,100,21],[343,451,501,101,21],
  [353,457,510,102,22],[368,470,521,103,22],[380,481,530,104,21],
  [390,493,538,104,19],[402,511,551,105,17],[412,527,560,106,16],
  [422,538,568,106,15],[430,548,574,106,12],[436,562,575,106,7]
 ],108,210,p=>{
  const {y,f,x,k}=p
  const elbow=bell(y-337,8),tendon=bell(f-.06-.38*sin(y*.039),.21)*bell(y-372,36)
  const bicep=bell(y-304,20)*bell(f-.64,.34)
  p.depth+=k*(1.9*tendon+2.3*bicep)
  p.x+=f*(1.6*bicep+1.2*elbow)
  const u=x-.136*k*p.r,v=y+.08*k*p.r
  let c=rgb(u,v)
  if(!skin(c))c=rgb(minmax(x,p.lo+6,p.hi-5),minmax(y,284,400))
  if(!skin(c))c=rgb(448+11*f,290+7*k)
  if(c.g<c.r*.275)c.copy(rgb(447+9*f,298))
  if(f>.57)c.lerp(rgb(minmax((p.lo+p.hi)*.5,428,525),minmax(p.y,287,389)),smooth((f-.57)/.36)*.8)
  const crease=bell(y-331-.34*(x-473),2.6)*bell(f-.57,.49)
  return c.multiplyScalar(.94+.05*f+.065*tendon-.14*crease-.2*bell(y-272+6*f,5))
 },s)
 palm(h,s)
 // Fitted band with separate metal keeper, normal to the wrist.
 if(s===1){
  const wrist=off(h,.093,-.035,.243),dir=P(.77,-.64,.045).normalize()
  rod(move(wrist,dir,-.011),move(wrist,dir,.011),.0447,0x1d2126)
  rod(move(wrist,dir,.007),move(wrist,dir,.009),.045,0x41454e)
 }
}
function palm(h,s){
 loft('palm',h,[
  [399,536,546,105,8],[406,533,555,106,13],[414,534,564,106,16],
  [423,539,580,107,19],[432,542,588,108,20],[438,544,591,109,20],
  [442,548,589,110,18],[446,552,585,111,12],[448,556,580,111,4]
 ],80,65,p=>{
  const {x,y,k,f}=p
  let c=rgb(x-1,y)
  if(!skin(c))c=rgb(565+9*f,429+4*k)
  p.depth+=k*1.1*cos(.64*x-.4*y)*bell(y-432,10)
  return c.multiplyScalar((.98+.08*f)*(s===1?1:.80))
 },s)
 for(let i=0;i<4;i++){
  const u=548.4+10.55*i,y0=431.3-1.6*i,y1=[453,456,457,453][i]
  const radius=[4.9,5.55,5.5,5.1][i]
  const z=119+.55*i
  const rows=[[y0,u-3,u+2,z-3,3],[y0+5,u-radius+1,u+radius+1,z,5],
   [y0+10,u+3-radius,u+3+radius,z+1,5.4],[y1-7,u+6-radius,u+6+radius,z-1,5.4],
   [y1-3,u+8-radius*.85,u+8+radius*.85,z-4,5.3],[y1,u+6,u+12,z-9,6.1],
   [y1+.8,u+7,u+11,z-10,3.5],[y1+1.4,u+9,u+10,z-10,.5]]
  loft('digit'+i,h,rows,44,44,p=>{
   const {x,y,f,k}=p
   let c=rgb(x-2.1,y+.6)
   if(!skin(c))c=rgb(560+5*f,438)
   const crease=bell(y-y1+7-f,1.05)
   return c.multiplyScalar((.84+.13*k+.08*f)*(1-.225*crease))
  },s)
 }
 for(let i=0;i<4;i++){
  const grip=off(h,.11+.021*i,-.096+.003*abs(i-1.6),s*.246)
  ball(grip,.011,.011,.02,0xae6d49)
 }
 const thumb=off(h,.17,-.068,s*.219)
 ball(thumb,.027,.014,.012,0xb47c5c,-27)
}

// A continuous, animated surface around each femur and tibia. The lateral
// axis follows the leg plane so that the kneecap points to the second toe.
export function leg(l,press=true){
 const {hip,knee,ankle,side:s}=l
 const femur=knee.clone().sub(hip).normalize(),tibia=ankle.clone().sub(knee).normalize()
 // The straight leg has no unique bend plane. Use the pelvis' transverse
 // axis in that case, also when the shin swings past vertical (leg curl).
 const normal=press?new T.Vector3().crossVectors(tibia,femur).normalize():P(0,0,1)
 const flex=minmax(1-femur.dot(tibia))
 const arc=.19,thighEdge=mix(knee,hip,arc),shinEdge=mix(knee,ankle,arc)
 const n=80,m=130
 const sections=[
  [-.57,81,75,0],[-.44,85,79,0],[-.33,80,74,1],[-.22,73,71,1],[-.15,66,66,1],
  [-.09,61,62,2],[-.035,60,61,4],[.012,60,61,4],[.08,54,55,1],
  [.15,55,54,-3],[.25,62,59,-9],[.335,65,58,-14],[.43,61,55,-14],
  [.55,52,48,-10],[.67,43,41,-7],[.78,34,35,-4],[.9,31,31,-1],[1,29,30,0],[1.04,3,4,0]]
 // The second half of F1 is the unobscured, extended leg. Sampling its
 // material by distance along the bone keeps pores, veins and highlights
 // attached to the surface during flexion.
 const source=[[-.57,450,1067,1136],[-.4,472,1063,1138],[-.27,494,1066,1133],
  [-.16,515,1067,1128],[-.06,535,1063,1126],[0,548,1061,1127],
  [.06,557,1064,1130],[.17,576,1074,1139],[.32,604,1084,1150],
  [.47,634,1097,1152],[.6,661,1105,1153],[.77,692,1117,1156],[1.04,705,1121,1157]]
 const g=geometry((press?'press-leg':'leg')+s,()=>skinMesh(n,m,(v,j)=>{
  const t=-.57+1.61*j,[x,a,b]=spline(source,t),f=cos(v)
  const c=rgb(minmax(x,469,694),a+2+(1-f)*.5*(b-a-4))
  if(!skin(c))c.copy(rgb(minmax(x,481,685),a+8+(1-f)*.5*(b-a-18)))
  if(!skin(c))c.copy(rgb(619,1117-16*f))
  if(!press){
   const y=minmax(673+216*t,644,838)
   const [mid,r]=spline([[644,324,26],[680,319,25],[715,313,22],[753,308,27],[792,305,23],[838,304,16]],y)
   const front=sample('F5',mid+sin(v)*r,y)
   if(skin(front))c.lerp(front,.78*smooth((f-.28)/.68))
   // Side lighting and the deeper shade behind the kneecap.
   c.multiplyScalar(.96+.08*s*-sin(v)-.12*bell(t,.10)*smooth(-f))
  }
  return [0,0,0,c.multiplyScalar((s===1?1:press?.87:.97)*(.96+.035*f))]
 }))
 const pos=g.attributes.position
 for(let j=0;j<=m;j++){
  const t=-.57+1.61*j/m
  const [radius,width,offset]=spline(sections,t)
  const axis=mix(femur,tibia,smooth((t+.20)/.40)).normalize()
  const front=new T.Vector3().crossVectors(normal,axis).normalize()
  const origin=t<0?mix(knee,hip,-t):mix(knee,ankle,t)
  if(abs(t)<arc){
   const q=(t+arc)/(2*arc)
   origin.copy(mix(mix(thighEdge,knee,q),mix(knee,shinEdge,q),q))
  }
  for(let i=0;i<n;i++){
   const v=i*2*PI/n,f=cos(v),k=-sin(v),inner=s*k
   const patella=bell(t,.1)*bell(1-f,.36)
   const vastus=bell(t+.245,.109)*bell(inner+.53,.42)
   const ridge=bell(t-.32,.29)*bell(f-.88,.13)
   const gastroc=bell(t-.3,.195)*bell(inner+.5,.4)*Math.max(0,-f)
   const volume=radius+patella*(7+3*flex)+vastus*6+ridge*2.7+gastroc*6
   const crush=1-.20*flex*bell(t,.19)*Math.max(0,-f)
   const point=move(move(origin,front,.001*(offset+f*volume*crush)),normal,.001*k*(width+4*vastus+3*gastroc))
   pos.setXYZ(j*n+i,point.x,point.y,point.z)
  }
 }
 pos.needsUpdate=true
 g.computeVertexNormals();g.computeBoundingSphere()
 surface(g,P())

 // Shorts follow the femur. The hem and side split move with the thigh,
 // and the folds near the hip tighten as the angle closes.
 const shorts=geometry('press-shorts'+s,()=>skinMesh(n,92,(v,t)=>{
  const f=cos(v),k=-sin(v)*s
  const x=382+t*65,y=1101-f*37+5*t
  let c=rgb(x,y)
  if(c.r>.046||c.r>c.b*.94)c=rgb(421+19*k,1104-29*f)
  if(c.r>.05||c.b<c.r)c=tone(0x1e2330)
  const edge=t>.966?.68:1
  const seam=1-.49*bell(f+.055+.096*t,.057)*smooth(k*3)+.21*bell(f+.025+.096*t,.03)*smooth(k*3)
  return [0,0,0,c.multiplyScalar(edge*seam*(1.01+.13*f+.17*sin(15*v+t*7)+.21*bell(t-.52,.19)*sin(29*t+13*v)))]
 }))
 const a=new T.Vector3().crossVectors(normal,femur).normalize()
 const b=shorts.attributes.position
 for(let j=0;j<=92;j++){
  const t=j/92,dist=-110+399*t
  const [width,depth]=spline([[-110,1,1],[-100,52,49],[-71,97,77],[-30,119,90],[34,127,99],
   [86,122,103],[183,110,99],[246,99,94],[267,102,97],[278,102,98],[283,101,96],[287,100,95],[289,73,71]],dist)
  for(let i=0;i<n;i++){
   const v=2*PI*i/n,f=cos(v),k=-sin(v)
   const crease=bell(t-.39,.31)*(2.4*sin(45*t+4*v)+3.6*sin(37*t+12*v+flex)+1.2*sin(71*t-5*v))
   const fold=crease+1.7*sin(11*v+5*t)+1.15*sin(23*v-3*t)
   const cut=22*bell(f+.36,.21)*smooth((t-.86)/.14)*Math.max(0,s*k)
   const point=move(hip,femur,.001*(dist-cut))
   point.addScaledVector(a,.001*f*(width+fold)).addScaledVector(normal,.001*k*(depth+fold))
   b.setXYZ(j*n+i,point.x,point.y,point.z)
  }
 }
 b.needsUpdate=true;shorts.computeVertexNormals();shorts.computeBoundingSphere()
 surface(shorts,P())
 const sock=cast('sock',ankle,96,60,(v,r)=>{
  const y=-14+140*r
  const [width]=spline([[-14,33],[0,32],[35,36],[62,38],[76,39],[101,43],[118,45],[122,44],[124,45],[126,37]],y)
  const rib=sin(38*v+.34*r),fold=1.3*sin(y*.27+3*v)*bell(y-56,26)
  const u=width+fold+.35*rib
  const c=tone(0xe4e4e6).multiplyScalar(.91+.12*rib+.038*fold-.21*bell(y-118,1.8))
  return [cos(v)*u,y,sin(v)*u,c]
 })
 sock.quaternion.setFromUnitVectors(P(0,1,0),tibia.clone().negate())
 if(press)trainer(ankle,s)
 else attach(ankle,ankle,new T.Quaternion().setFromAxisAngle(P(0,0,1),rad(l.tilt-90)),()=>{
  trainer(ankle,s)
  // Link heel and toe tread to the raised arch and curved toe cap.
  cast('sole',ankle,60,78,(v,t)=>{
   const x=-79+260*t
   const [w,h]=spline([[-79,8,7],[-68,35,3],[-32,44,3],[16,39,3],[64,34,10],[94,45,3],[137,49,3],[163,40,4],[181,8,13]],x)
   const y=h+(1+cos(v))*.5*(25-h)
   const c=new T.Color(y<8?0x181a1d:0xafa99f)
   return [96-y,x,w*Math.sign(sin(v))*abs(sin(v))**.45,c]
  })
 })
}

// Separated outsole, articulated knit upper, heel cup and laces. The long
// axis stays vertical and the contact plane x = ankle.x + 0.096 is fixed.
function trainer(f,s){
 const shell=[
  [-89,32,1],[-86,60,21],[-79,80,31],[-62,98,42],[-41,101,47],
  [-19,109,52],[2,115,53],[24,120,54],[42,115,52],[60,96,49],
  [81,80,49],[106,63,54],[131,57,55],[156,54,49],[175,48,38],
  [186,39,26],[191,30,4]]
 const power=(u,b)=>Math.sign(u)*Math.pow(abs(u),b)
 const at=(x,y,z)=>off(f,.001*(96-y),.001*x,.001*s*z)
 const stitches=(points,size,colour)=>{
  let last
  for(const [x,y,z] of points){
   const q=at(x,y,z)
   if(last)rod(last,q,size*.001,colour)
   last=q
  }
 }
 cast('runner',f,84,135,(v,t)=>{
  const x=-89+280*t,[height,width]=spline(shell,x)
  const fraction=(1+power(cos(v),.63))*.5
  const bottom=5+7*bell(x-74,31)+24*bell(x-196,23)+8*bell(x+87,12)
  const y=bottom+(height-bottom)*fraction
  const z=width*power(sin(v),.5)*(1-.055*bell(fraction-1,.35))
  const welt=24+5*bell(x+54,40)+4*bell(x-67,30)+12*bell(x-189,23)
  const toe=smooth((x-114)/20)
  const knit=1+.14*sin(x*1.95+v*5)*cos(32*v-x*.029)
  let c=tone(0x282e3a).multiplyScalar(knit*(.8+.41*fraction))
  if(y<heelPanel(x))c.lerp(tone(0x11151e),.7)
  if(y<heelPanel(x)+2&&y>=heelPanel(x))c.setHex(0x474852)
  if(x>135&&y<42+24*smooth((x-150)/30))c.lerp(tone(0x0d1521),.68*toe)
  if(y<sidePanel(x))c.lerp(tone(0x141923),.65)
  if(y<sidePanel(x)+1.55&&y>=sidePanel(x))c.setHex(0x4c4947)
  if(y< welt+3)c.setHex(0x0d1017)
  if(y< welt)c.setHex(0xbab9b1).multiplyScalar(.85+.12*sin(1.13*y))
  if(y<12+13*bell(x-189,25))c.setHex(x< -63||x>134?0xbc5729:0x15181e)
  return [96-y,x,z,c]
 })
 function heelPanel(x){return 44+38*bell(x+71,41)+7*sin(x*.047)}
 function sidePanel(x){return 29+6*bell(x-30,44)}
 // Padded rim wraps around the ankle and covers the edge of the sock.
 cast('heel',f,80,40,(v,t)=>{
  const y=68+49*t,front=cos(v)
  const r=48+3*bell(y-110,4)-3*bell(y-117,2)
  return [96-y,54*front-9,r*sin(v),tone(y>114?0x343641:0x171d27)]
 })
 for(let j=0;j<2;j++){
  const u=j*12
  stitches([[-53+u,82,39],[-34+u,68,46],[-11+u,56,48],[18+u,46,48],[44+u,38,44]],1.5,0xa05d40)
 }
 stitches([[-30,36,47],[-6,47,49],[18,62,47],[35,80,43],[45,96,32]],1.7,0xb07452)
 stitches([[0,37,48],[22,52,47],[39,70,44],[51,88,33]],1.2,0x855136)
 for(let i=0;i<5;i++){
  const x=38+i*13,[height]=spline(shell,x)
  for(const j of [-1,1]){
   ball(at(x,height-10,32*j),.005,.005,.004,0x4b4d51)
   stitches([[x,height-9,32*j],[x+5,height+1,19*j],[x+8,height+1,-6*j],[x+12,height-15,-31*j]],2.75,0x0f1218)
  }
 }
 stitches([[27,112,9],[32,122,15],[45,130,21],[50,125,18],[46,120,14],[30,113,6]],2.1,0x1b1e24)
 stitches([[23,115,3],[7,124,3],[2,120,10],[8,116,14],[30,114,10]],2.3,0x1b1e24)
 stitches([[-74,78,-6],[-75,106,-3],[-68,116,0],[-60,97,5]],4,0x363944)
 for(let i=0;i<9;i++){
  const x=-69+i*11
  rod(at(x,3,-32),at(x,3,32),.003,0x151820)
 }
 for(let i=0;i<9;i++){
  const x=90+i*9
  rod(at(x,3,-35),at(x,3,35),.003,i>6?0xaf532f:0x1f232b)
 }
}

export function pressAthlete(p,t){
 const h=p.hip
 trunk(h,t)
 loft('pelvis',h,[[321,504,536,0,48],[342,484,557,0,68],[382,469,578,0,82],[404,470,584,0,86],
  [421,475,581,0,84],[432,487,567,0,73],[437,503,555,0,65],[439,518,545,0,48]],96,80,p=>{
  const c=rgb(415+27*p.f,1088+(p.y-354)*.46)
  return (c.r>.047||c.b<c.r?tone(0x191f30):c).multiplyScalar(.85+.12*sin(p.x*.31+p.y*.23))
 })
 for(const l of p.limbs){
  arm(h,l.side)
  leg(l)
 }
}
