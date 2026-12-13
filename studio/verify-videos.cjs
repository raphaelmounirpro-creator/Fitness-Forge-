const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const data=require('../Demonstrations/catalogue.json')
const ffmpeg=process.env.FFMPEG||path.resolve('../AudioForge/src-tauri/binaries/ffmpeg.exe')
assert.equal(data.exercises.length,23)
let frames=0,n=0
for(const d of data.exercises){
 const {status,stderr,stdout}=spawnSync(ffmpeg,['-hide_banner','-xerror','-loglevel','error','-i','Demonstrations/'+d.file,'-vf','scale=50:50','-pix_fmt','gray','-f','rawvideo','-'],{windowsHide:true,maxBuffer:4e6})
 assert.equal(status,0,stderr.toString())
 const count=stdout.length/2500
 assert.equal(count,Math.round(24*d.duration))
 // Measure movement within the illustration only, excluding subtitles and the progress bar.
 const region=buf=>buf.subarray(250,2075)
 let start=region(stdout),motion=0
 for(let i=1;i<count;i++){
  const frame=region(stdout.subarray(i*2500));let diff=0
  for(let j=0;j<frame.length;j++)diff+=Math.abs(frame[j]-start[j])
  motion=Math.max(motion,diff)
 }
 assert(motion>1200,d.id+' sans déplacement visible')
 for(let s of d.steps){
  const webp=fs.readFileSync('Demonstrations/'+s.image)
  assert.equal(webp.subarray(8,12).toString(),'WEBP')
  n++
 }
 frames+=count
 console.log(d.id,count,motion)
}
assert.equal(n,83)
console.log(frames,'images vidéo décodées,',n,'WebP')
