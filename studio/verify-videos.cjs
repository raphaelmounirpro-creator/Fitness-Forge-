const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const dir=process.env.FORGE_RENDER_DIR||'Demonstrations'
const data=JSON.parse(fs.readFileSync(dir+'/catalogue.json','utf8'))
const ffmpeg=process.env.FFMPEG||path.resolve('../AudioForge/src-tauri/binaries/ffmpeg.exe')
assert.equal(data.exercises.length,23)
assert.equal(data.fps,30)
const pixels=108*108*3,top=108*10*3,bottom=108*89*3
let frames=0,n=0
for(const d of data.exercises){
 const {status,stderr,stdout}=spawnSync(ffmpeg,['-hide_banner','-xerror','-loglevel','error','-i',dir+'/' +d.file,'-vf','scale=108:108','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],{windowsHide:true,maxBuffer:pixels*600})
 assert.equal(status,0,stderr.toString())
 const count=stdout.length/pixels
 assert.equal(count,data.fps*d.duration,d.id)
 // Ignore labels and time bar. Compare frames 400 ms apart in each half.
 const frame=i=>stdout.subarray(i*pixels,(i+1)*pixels)
 const moving=[0,0]
 for(let i=12;i<count;i++){
  const a=frame(i-12),b=frame(i)
  let diff=0
  for(let j=top;j<bottom;j+=3)diff+=Math.abs(a[j]-b[j])
  if(diff>6000)moving[Number(i>=count/2)]++
 }
 assert(moving.every(n=>n>3),d.id+' sans déplacement visible')
 for(const [index,s] of d.steps.entries()){
  assert.ok(s.time<=s.at && s.at<(d.steps[index+1]?.time??1),d.id+' '+s.label+' hors phase')
  const rgb=frame(Math.round(s.at*(count-1)))
  let orange=0
  for(let j=top;j<bottom;j+=3){
   if(rgb[j]>100&&rgb[j]>1.69*rgb[j+1]&&rgb[j+1]>1.3*rgb[j+2])orange++
  }
  assert.ok(orange>12,d.id+' '+s.label+' sans maillot orange visible')
  const webp=fs.readFileSync(dir+'/' +(s.image||'etapes/'+d.id+'/'+(index+1)+'.webp'))
  assert.equal(webp.subarray(8,12).toString(),'WEBP')
  n++
 }
 frames+=count
 console.log(d.id,count,moving)
}
assert.equal(n,83)
assert.equal(frames,7860)
console.log(frames,'images vidéo décodées,',n,'WebP')
