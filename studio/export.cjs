const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{once}=require('events')
const {bench}=require('./tooling.cjs'),{list,days}=require('./catalog.cjs')
const dir=process.env.FORGE_RENDER_DIR||'Demonstrations',fps=30
const ffmpeg=process.env.FFMPEG||path.resolve('../AudioForge/src-tauri/binaries/ffmpeg.exe')
async function run(){
 for(const folder of ['videos','etapes'])fs.mkdirSync(dir+'/'+folder,{recursive:true})
 const selection=process.argv.slice(2)
 if(selection.some(id=>!list.some(d=>d.id===id)))throw Error('Exercice inconnu')
 if(!selection.length)fs.writeFileSync(dir+'/catalogue.json',JSON.stringify({version:1,lang:'fr',fps,days,exercises:list},null,2))
 const [browser,page]=await bench()
 await page.evaluate(()=>{
  let video=document.querySelector('#grid'),c=video.getContext('2d'),sc=document.querySelector('#screen')
  video.width=video.height=1080
  window.still=(d,t)=>{
   sc.width=1000;sc.height=800
   draw(d.id,t)
   return sc.toDataURL('image/webp',.94).split(',')[1]
  }
  window.frame=(d,t)=>{
   // Supersample skin and fabric detail without changing the player format.
   const scale=1.5
   if(sc.width!==1080*scale){sc.width=1080*scale;sc.height=850*scale}
   const step=d.steps.findLast(s=>s.time<=t)
   draw(d.id,t)
   const text=(message,left,top,size,color,align='left',weight=700,max=1000)=>{
    c.textAlign=align;c.fillStyle=color;c.font=weight+' '+size+'px Arial'
    while(c.measureText(message).width>max)c.font=weight+' '+(--size)+'px Arial'
    if(size<28)throw Error('Texte trop long '+d.id+' '+message)
    c.fillText(message,left,top)
   }
   // The entire movement is visible between the title and lower third.
   c.fillStyle='#e2e8eb';c.fillRect(0,0,1080,1080)
   c.imageSmoothingQuality='high'
   c.drawImage(sc,0,62,1080,850)
   const fade=c.createLinearGradient(0,43,0,103)
   fade.addColorStop(0,'#e2e8eb');fade.addColorStop(1,'rgba(226,232,235,0)')
   c.fillStyle=fade;c.fillRect(0,43,1080,60)
   c.fillStyle='#fa622b';c.beginPath()
   for(const [x,y] of [[43,19],[91,19],[85,30],[54,30],[51,36],[76,36],[70,47],[46,47],[40,59],[24,59]])c.lineTo(x,y)
   c.fill()
   text(d.title,107,54,41,'#19212b','left',700,837)
   text(d.id,1048,52,32,'#434e5d','right')
   c.fillStyle='#141820';c.fillRect(0,910,1080,170)
   c.fillStyle='#38414c';c.fillRect(0,904,1080,7)
   c.fillStyle='#ff6e38';c.fillRect(0,904,Math.round(1080*t),7)
   text(step.label.toLocaleUpperCase('fr-FR'),34,959,32,'#ff8b53','left',700,695)
   if(step.breath)text(step.breath,1046,959,32,'#8de1ce','right',700,295)
   // Keep lines balanced. Avoid shrinking 70-character cues to fit on one row.
   let size=40,lines
   do{
    c.font='600 '+size+'px Arial'
    const width=s=>c.measureText(s).width
    if(width(step.text)<=1010){lines=[step.text];break}
    const words=step.text.split(' ')
    let cost=Infinity
    for(let i=1;i<words.length;i++){
     const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ')
     const left=width(a),right=width(b)
     const score=Math.abs(left-right)+(a.match(/[.,]$/)?0:127)
     if(left<=1010&&right<=1010&&score<cost){cost=score;lines=[a,b]}
    }
    if(!lines)size--
   }while(!lines&&size>=30)
   if(!lines)throw Error('Légende non lisible '+d.id)
   lines.forEach((s,i)=>text(s,34,lines.length===1?1032:1007+45*i,size,'#fafbfc','left',600,1010))
   return video.toDataURL('image/jpeg',.99).split(',')[1]
  }
 })
 for(const d of list){
  if(selection.length&&!selection.includes(d.id))continue
  const p=dir+'/etapes/'+d.id
  fs.mkdirSync(p,{recursive:true})
  for(const [index,s] of d.steps.entries()){
   const img=await page.evaluate(([d,t])=>still(d,t),[d,s.at])
   fs.writeFileSync(p+'/'+(index+1)+'.webp',Buffer.from(img,'base64'))
  }
  const ff=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-an','-vcodec','libx264','-threads','4','-crf','16','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/'+d.file],{stdio:['pipe','ignore','inherit'],windowsHide:true})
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
