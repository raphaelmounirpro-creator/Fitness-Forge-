const {bench}=require('./tooling.cjs'),fs=require('fs')
;(async()=>{
 const [b,p]=await bench()
 const result=await p.evaluate(()=>{
  const src=document.getElementById('screen'),sheet=document.getElementById('grid'),ctx=sheet.getContext('2d')
  sheet.width=1440;sheet.height=1080;src.width=3200;src.height=2560
  for(let i=0;i<3;i++){
   draw('F5',.25,[13,-26,-77][i])
   ctx.drawImage(src,1360,125,480,640,i*480,0,480,640)
  }
  src.width=1600;src.height=1280
  const samples=[['F12',.42,14],['F2',.45,22],['F6',.4,0]]
  samples.forEach(([id,t,a],i)=>{
    draw(id,t,a);ctx.drawImage(src,450,180,850,780,480*i,640,480,440)
  })
  return sheet.toDataURL('image/jpeg',.965)
 })
 fs.writeFileSync('.checks/portrait.jpg',Buffer.from(result.split(',')[1],'base64'))
 await b.close()
})().catch(err=>{console.error(err);process.exit(1)})
