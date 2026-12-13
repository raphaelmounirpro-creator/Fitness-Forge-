const {bench}=require('./tooling.cjs')
;(async()=>{
 const [b,p]=await bench()
 const result=await p.evaluate(()=>{
 const errors=[]
 const sc=document.querySelector('#screen');sc.width=320;sc.height=256
 for(const id of ids){
  const max=[0,0,0,0],dif=[0,0,0,0]
  let prev
  for(let i=0;i<=120;i++){
   const {pose,x,y}=draw(id,i/120)
   checkFigure()
   if(prev&&!(i===60&&['R1','F5'].includes(id))){
    for(let j=0;j<2;j++)for(let joint of ['hand','ankle','elbow','knee']){
     let delta=prev.limbs[j][joint].distanceTo(pose.limbs[j][joint])
     if(delta>.127)errors.push([id,i,joint,delta])
    }
   }
   prev=pose
   if(!(x>=0&&x<=320&&y>=0&&y<=256))throw Error('Focus '+id)
   for(let limb of pose.limbs){
    const L=['hip','knee','ankle','shoulder','elbow','hand'].map(k=>limb[k])
    const D=[0,1,3,4].map((j,i)=>L[j].distanceTo(L[j+1])-[.445,.435,.312,id==='G1'?.29:.346][i])
    D.forEach((v,j)=>{if(!isFinite(v))throw Error('NaN '+id);max[j]=Math.max(v,max[j]);dif[j]=Math.min(v,dif[j])})
   }
  }
  if(Math.max(...max)>.002||Math.min(...dif)<-.005)errors.push([id,[...max,...dif].map(x=>Math.round(x*1000))])
 }
 return errors
 })
 console.log(JSON.stringify(result))
 if(result.length)process.exitCode=1
 await b.close()
})().catch(err=>{console.error(err);process.exit(1)})
