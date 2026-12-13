import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {pose} from './poses.js'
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
export const ink=0x202c3b, frame=0x607380,steel=0xa3b3bd, pad=0x253d4a, accent=0x00a89e, rubber=0x101d29, cream=0xf5f8f6
import {athlete} from './athlete.js'
export {obj,geometry}
const shapes=new Map(),paint=new Map()
function geometry(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
const sphere=new T.SphereGeometry(1,28,18),cube=new RoundedBoxGeometry(1,1,1,2,.085),cyl=new T.CylinderGeometry(1,1,1,28)
function material(col){
 if(!paint.has(col))paint.set(col,new T.MeshStandardMaterial({color:col,roughness:col===steel?.29:.69,metalness:col===steel?.54:.04}))
 return paint.get(col)
}
let pool=[],cursor=0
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
let renderer
function setup(canvas){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 scene.background=new T.Color(0xe4ebe9)
 scene.add(new T.HemisphereLight(0xfffcf7,0xb5c7d8,1.63))
 const fill=new T.DirectionalLight(0xffede5,.63)
 fill.position.set(4,1,-1.5);scene.add(fill)
 let key=new T.DirectionalLight(0xfff4e3,1.96)
 key.position.set(3.2,5,2.6);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-2.3,right:2.3,top:2.65,bottom:-2.45,near:.1,far:16})
 key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00022;key.shadow.normalBias=.007
 key.shadow.radius=4;scene.add(key)
 const rim=new T.DirectionalLight(0xe3f6ff,2.6);rim.position.set(-2,3,-4);scene.add(rim)
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0xc2cecf,roughness:1}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;scene.add(floor)
 const grid=new T.GridHelper(16,32,0x6a8b94,0x6a8b94)
 grid.material.opacity=.13;grid.material.transparent=true;scene.add(grid)
 scene.fog=new T.Fog(0xe4ebe9,7.6,12)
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
 renderer.render(scene,cam)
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
