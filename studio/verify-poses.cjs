const {bench}=require('./tooling.cjs')
;(async()=>{
 const [b,p]=await bench()
 const result=await p.evaluate(selection=>{
 const errors=[]
 const sc=document.querySelector('#screen');sc.width=320;sc.height=256
 for(const id of selection.length?selection:ids){
  if(!ids.includes(id))throw Error('Exercice inconnu '+id)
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
   if(id==='F5'&&pose.limbs.filter(l=>l.resting).length!==1)throw Error('F5 · main libre')
   if(['F6','G1'].includes(id)&&!pose.limbs.every(l=>l.open))throw Error(id+' · main ouverte')
   if(!(x>=0&&x<=320&&y>=0&&y<=256))throw Error('Focus '+id)
   for(let limb of pose.limbs){
    if(id==='F11'){
     const {hand,elbow,side}=limb
     if(Math.abs(hand.x-pose.hip.x-.036)>1e-6||Math.abs(hand.y-pose.hip.y-.023)>1e-6||
        Math.abs(hand.z-.31*side)>1e-6||Math.abs(elbow.z)<.22)throw Error('F11 · prise latérale')
    }
    if(id==='F1'){
     const {hand,ankle,hip,side,knee}=limb
     if(Math.abs(hand.x-hip.x-.139)>1e-6||Math.abs(hand.y-hip.y+.076)>1e-6||
        Math.abs(hand.z-.244*side)>1e-6)throw Error('F1 · prise déplacée')
     if(Math.abs(ankle.x+.096-.463)>1e-6||Math.abs(ankle.y-.465)>1e-6||
        Math.abs(ankle.z-.156*side)>1e-6||limb.tilt!==90)throw Error('F1 · appui déplacé')
     if(knee.y<=ankle.y||knee.y<=hip.y)throw Error('F1 · flexion du genou')
    }
    const L=['hip','knee','ankle','shoulder','elbow','hand'].map(k=>limb[k])
    const D=[0,1,3,4].map((j,i)=>L[j].distanceTo(L[j+1])-[.445,.435,.312,id==='G1'?.29:.346][i])
    D.forEach((v,j)=>{if(!isFinite(v))throw Error('NaN '+id);max[j]=Math.max(v,max[j]);dif[j]=Math.min(v,dif[j])})
   }
  }
  if(Math.max(...max)>.002||Math.min(...dif)<-.005)errors.push([id,[...max,...dif].map(x=>Math.round(x*1000))])
 }
 return errors
 },process.argv.slice(2))
 console.log(JSON.stringify(result))
 if(result.length)process.exitCode=1
 await b.close()
})().catch(err=>{console.error(err);process.exit(1)})
