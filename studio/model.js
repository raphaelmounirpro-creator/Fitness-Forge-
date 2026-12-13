import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {pose} from './poses.js'
import {studioLight} from './studio-light.js'
export const P=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), off=(p,...args)=>p.clone().add(P(...args)),
  move=(p,v,d)=>p.clone().addScaledVector(v,d), mix=(a,b,t)=>a.clone().lerp(b,t),
  rad=a=>a*Math.PI/180, vec=(a,r=1)=>P(Math.cos(rad(a))*r,Math.sin(rad(a))*r,0)
const y=P(0,1,0), z=P(0,0,1), up=P(0,1,0)
export function joint(a,b,l,r,pole){
 const v=b.clone().sub(a),d=v.length(); v.normalize()
 const j=(d*d+l*l-r*r)/(2*d)
 const o=pole.clone().addScaledVector(v,-pole.dot(v)).normalize()
 return move(move(a,v,j),o,Math.sqrt(Math.max(0,l*l-j*j)))
}
export const ink=0x202126, frame=0x37383c,steel=0xb3b6b9, pad=0x292a30, accent=0x67696d, rubber=0x16171b, cream=0xf5f8f6
import {athlete} from './athlete.js'
export {obj,geometry}
const shapes=new Map(),paint=new Map()
function geometry(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
const sphere=new T.SphereGeometry(1,28,18),cube=new RoundedBoxGeometry(1,1,1,2,.085),cyl=new T.CylinderGeometry(1,1,1,28)
function material(col){
 if(!paint.has(col))paint.set(col,new T.MeshStandardMaterial({color:col,roughness:col===steel?.24:col===frame?.34:col===ink?.38:col===pad?.49:.73,metalness:col===steel?.88:col===frame?.66:col===ink?.55:.025}))
 return paint.get(col)
}
let pool=[],cursor=0
// Fit a multi-mesh part to a joint in the current pose. Only transform the
// meshes emitted by this call, never the cached, shared source geometries.
export function attach(pivot,target,rotation,build){
 const start=cursor
 build()
 for(let i=start;i<cursor;i++){
  const m=pool[i]
  m.position.sub(pivot).applyQuaternion(rotation).add(target)
  m.quaternion.premultiply(rotation)
 }
}
function obj(g,c,p,x=1,h=1,w=1,axis=null,turn=0){
 let m=pool[cursor++]
 if(!m){m=new T.Mesh(g,material(c));pool.push(m);model.add(m);m.castShadow=true;m.receiveShadow=true}
 m.visible=true;m.geometry=g;m.material=material(c);m.position.copy(p);m.scale.set(x,h,w)
 if(axis)m.quaternion.setFromUnitVectors(up,axis.clone().normalize())
 else m.rotation.set(0,0,rad(turn))
 return m
}
export const ball=(p,x,h,w,c,t=0)=>obj(sphere,c,p,x,h,w,null,t)
export const box=(p,x,h,w,c,t=0)=>obj(cube,c,p,x,h,w,null,t)
export function rod(a,b,r,c){return obj(cyl,c,mix(a,b,.5),r,Math.max(.0001,a.distanceTo(b)),r,b.clone().sub(a))}
export function beam(a,b,w,d,c=frame){return obj(cube,c,mix(a,b,.5),w,a.distanceTo(b),d,b.clone().sub(a))}
export function cross(p,w,r,c){return rod(off(p,0,0,-w/2),off(p,0,0,w/2),r,c)}
const scene=new T.Scene(),model=new T.Group()
scene.add(model)
const cam=new T.OrthographicCamera(-1,1,1,-1,.01,45)
let renderer,studio
function setup(canvas){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.VSMShadowMap
 // Large white cards for broad reflections along the graphite powder coating.
 const room=new T.Scene()
 room.background=new T.Color(0x48515d)
 const card=(x,y,z,w,h,power)=>{
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(power,power,power)}))
  panel.position.set(x,y,z);panel.lookAt(0,0,0);room.add(panel)
 }
 card(3,3,2,2.4,5,3.8);card(-3,1,-1,.85,5,3);card(0,5,0,5,4,2)
 card(-1,1,4,3.7,2.6,.68);card(-.4,.4,-4,4,.85,1.3)
 const gen=new T.PMREMGenerator(renderer)
 scene.environment=gen.fromScene(room,.05).texture;gen.dispose()
 scene.environmentIntensity=.58
 scene.background=new T.Color(0xe4ecef)
 scene.add(new T.HemisphereLight(0xfffaf7,0xb5b6bc,.97))
 const fill=new T.DirectionalLight(0xffeedf,.4)
 fill.position.set(1,1,3);scene.add(fill)
 const key=new T.DirectionalLight(0xfff8ef,1.56)
 key.position.set(2.6,6,3);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-2.3,right:2.3,top:2.6,bottom:-2.3,near:.1,far:16})
 key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00015;key.shadow.normalBias=.005
 key.shadow.radius=9;key.shadow.blurSamples=16;scene.add(key)
 const rim=new T.DirectionalLight(0xe1efff,1.2);rim.position.set(-2,3,-4);scene.add(rim)
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.16,color:0x151925,depthWrite:true}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;scene.add(floor)
 scene.fog=new T.Fog(0xe4ecef,8.95,12)
 if(renderer.extensions.has('EXT_color_buffer_float'))studio=studioLight(renderer)
}
export function render(canvas,info,t,rotation=0,zoom=1,tilt=0){
 if(!renderer)setup(canvas)
 const {width:w,height:h}=canvas
 if(renderer.getSize(new T.Vector2()).x!==w||renderer.getSize(new T.Vector2()).y!==h)renderer.setSize(w,h,false)
 cursor=0
 const p=pose(info.id,t)
 athlete(p,info,t)
 for(let i=cursor;i<pool.length;i++)pool[i].visible=false
 let [cx,cy,height,az,el]=info.camera
 const center=P(cx,cy,0), a=rad(az+rotation), b=rad(Math.min(78,Math.max(3,el+tilt)))
 if(zoom>1){
  // Keep the useful area within the close-up, especially for ankle and knee work.
  const targets={M1:[0,.13],M2:[0,.13],F4:[.498,.539],F18:[.498,.54],F5:[0,1.42],
   F2:[.143,1.05],F3:[0,1.28],F10:[-.308,1.02],F12:[.12,1.29],F13:[.19,1.24],
   F15:[0,1.25],F16:[.33,1.43],F19:[.019,.795],F1:[-.18,.55]}
  if(targets[info.id])center.lerp(P(...targets[info.id]),Math.min(1,1.55*(zoom-1)))
 }
 const size=height/zoom/2*Math.max(1,1.24*h/w)
 Object.assign(cam,{left:-size*w/h,right:size*w/h,bottom:-size,top:size})
 cam.position.copy(center).add(P(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(7.5))
 cam.lookAt(center);cam.updateProjectionMatrix()
 if(studio)studio(scene,cam,w,h)
 else renderer.render(scene,cam)
 const point=p.focus.clone().project(cam)
 return {x:(1+point.x)*w/2,y:(1-point.y)*h/2,pose:p}
}
export function checkFigure(){
 for(const mesh of pool){
  if(!mesh.visible)continue
  const {center,radius}=mesh.geometry.boundingSphere
  if(![...center,radius,...mesh.matrixWorld.elements].every(Number.isFinite))
   throw Error('Maillage ou transformation incorrecte')
 }
}
export function track(id,side){
 const samples=[]
 const key={F1:'hip',F4:'ankle',F6:'hip',F7:'hip',F8:'hip',F11:'hip',F18:'ankle',F19:'shoulder',R1:'ankle',M1:'ankle',M2:'ankle'}[id]||'hand'
 for(let j=0;j<=32;j++){
  const t=(id==='F6'?.29:.48)*j/32
  const dual=['F5','R1','G1'].includes(id)
  // Sample the same solved poses as the player without altering its current frame.
  const prev=cursor
  const p=pose(id,dual?(t+(side<0?1:0))*.5:t)
  for(let i=prev;i<cursor;i++)pool[i].visible=false
  cursor=prev
  const v=p.limbs[side===1?1:0][key].clone().project(cam)
  samples.push([(1+v.x)*renderer.domElement.width/2,(1-v.y)*400])
 }
 return samples
}
