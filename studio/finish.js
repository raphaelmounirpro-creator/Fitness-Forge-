// The studio references belong to this catalogue. Read once before building the meshes.
// Their RGB values are converted to linear reflectance, not pasted over the animation.
import {Color} from 'three'
const plates={}
const lut=Array.from({length:256},(_,i)=>new Color(i,i,i).multiplyScalar(1/255).convertSRGBToLinear().r)
export async function prepareStudio(lookup){
 await Promise.all(['F1','F5','F12'].map(async id=>{
  const pic=new Image()
  pic.src=lookup(id)
  await pic.decode()
  const [width,height]=id==='F1'?[1122,1402]:[1536,1024]
  if(pic.naturalWidth!==width||pic.naturalHeight!==height)throw Error('Dimensions de référence '+id)
  const c=document.createElement('canvas')
  c.width=id==='F1'?width:width/2;c.height=height
  const ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(pic,0,0)
  plates[id]=ctx.getImageData(0,0,c.width,c.height)
 }))
}
export function sample(id,x,y,neutral=0xb77a58){
 const plate=plates[id]
 if(!plate)return new Color(neutral)
 const {data,width}=plate,stride=4*width
 const a=x|0,b=y|0,f=x-a,g=y-b,index=(a+width*b)*4
 function bilinear(k){
  const n=index+k
  return ((1-f)*lut[data[n]]+f*lut[data[n+4]])*(1-g)+
    ((1-f)*lut[data[n+stride]]+f*lut[data[n+stride+4]])*g
 }
 return new Color(bilinear(0),bilinear(1),bilinear(2))
}
