import * as T from 'three'
const {PI}=Math
const clamp=t=>Math.max(0,Math.min(1,t))
// Periodic surface with shared vertices and continuous normals at the back seam.
export function skinMesh(n,m,fn){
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
export function spline(rows,y){
 let k=0
 while(k<rows.length-2&&rows[k+1][0]<y)k++
 const b=rows[k],c=rows[k+1],a=rows[Math.max(0,k-1)],d=rows[Math.min(rows.length-1,k+2)]
 const length=c[0]-b[0],t=clamp((y-b[0])/length),h=t*t*(3-2*t)
 return b.slice(1).map((v,j)=>{
  let i=j+1
  return v*(1-h)+c[i]*h+length*t*(1-t)*((1-t)*(c[i]-a[i])/(c[0]-a[0])-t*(d[i]-v)/(d[0]-b[0]))
 })
}
