const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{once}=require('events')
const {bench}=require('./tooling.cjs'),{list,days}=require('./catalog.cjs')
const dir='Demonstrations',fps=24
const ffmpeg=process.env.FFMPEG||path.resolve('../AudioForge/src-tauri/binaries/ffmpeg.exe')
async function run(){
 for(const folder of ['videos','etapes'])fs.mkdirSync(dir+'/'+folder,{recursive:true})
 fs.writeFileSync(dir+'/catalogue.json',JSON.stringify({version:1,lang:'fr',fps,days,exercises:list},null,2))
 const [browser,page]=await bench()
 await page.evaluate(()=>{
  let video=document.querySelector('#grid'),c=video.getContext('2d'),sc=document.querySelector('#screen')
  video.width=video.height=1000
  window.still=(d,t)=>{
   draw(d.id,t)
   return sc.toDataURL('image/webp',.92).split(',')[1]
  }
  window.frame=(d,t)=>{
   const step=d.steps.findLast(s=>s.time<=t)
   const {x,y}=draw(d.id,t)
   const line=(txt,left,top,size,color='#fafafa',align='left',weight=700)=>{
    c.textAlign=align;c.fillStyle=color;c.font=weight+' '+size+'px Arial'
    while(c.measureText(txt).width>(align==='right'?300:840))c.font=weight+' '+(--size)+'px Arial'
    c.fillText(txt,left,top)
   }
   c.fillStyle='#14191f';c.fillRect(0,0,1000,1000)
   line(d.id,30,44,26,'#ff8350');line(d.title,121,44,30)
   line('FITNESS FORGE',967,44,21,'#c7cfd2','right',800)
   c.drawImage(sc,0,67)
   c.beginPath();c.arc(x,y+67,10,0,Math.PI*2);c.strokeStyle='#fff';c.lineWidth=7;c.stroke()
   c.strokeStyle='#006257';c.lineWidth=4;c.stroke()
   c.fillStyle='#626870';c.fillRect(0,867,1000,7);c.fillStyle='#ff743d';c.fillRect(0,867,1000*t,7)
   line(step.label.toUpperCase(),30,922,26,'#ff8955')
   line(step.breath,967,922,26,'#b2eee2','right')
   c.fillStyle='#fff';c.textAlign='left'
   let size=32
   do{c.font='600 '+size--+'px Arial'}while(c.measureText(step.text).width>942)
   c.fillText(step.text,30,972)
   return video.toDataURL('image/jpeg',.962).split(',')[1]
  }
 })
 for(const d of list){
  if(process.argv.length>2&&!process.argv.slice(2).includes(d.id))continue
  const p=dir+'/etapes/'+d.id
  fs.mkdirSync(p,{recursive:true})
  for(const [index,s] of d.steps.entries()){
   const img=await page.evaluate(([d,t])=>still(d,t),[d,s.at])
   fs.writeFileSync(p+'/'+(index+1)+'.webp',Buffer.from(img,'base64'))
  }
  const ff=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-an','-vcodec','libx264','-threads','4','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/'+d.file],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const done=once(ff,'close')
  const count=Math.round(d.duration*fps)
  for(let i=0;i<count;i+=6){
   const parts=await page.evaluate(([d,i,n])=>Array.from({length:Math.min(6,n-i)},(_,k)=>frame(d,(i+k)/(n-1))),[d,i,count])
   for(const jpeg of parts)if(!ff.stdin.write(Buffer.from(jpeg,'base64')))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  if((await done)[0])throw Error('Échec vidéo '+d.id)
  console.log(d.id,count,fs.statSync(dir+'/'+d.file).size)
 }
 await browser.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
