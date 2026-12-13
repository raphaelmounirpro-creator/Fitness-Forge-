const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const ffmpeg=process.env.FFMPEG||path.resolve('../AudioForge/src-tauri/binaries/ffmpeg.exe')
const work='.checks/chapters'
const {exercises,fps}=require('../Demonstrations/catalogue.json')
assert.equal(exercises.length,23)
let time=0
const files=[],chapters=[';FFMETADATA1','title=Fitness Forge · Les 23 exercices','artist=Fitness Forge']
for(const d of exercises){
 assert.match(d.id,/^[FRGM]\d+$/)
 assert.equal(d.file,'videos/'+d.id+'.mp4')
 const end=time+d.duration*1000
 files.push("file '../../Demonstrations/"+d.file+"'")
 chapters.push('[CHAPTER]','TIMEBASE=1/1000','START='+time,'END='+end,'title='+d.id+' · '+d.title)
 time=end
}
fs.mkdirSync(work,{recursive:true})
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync(work+'/liste.txt',files.join('\n')+'\n')
fs.writeFileSync(work+'/index.txt',chapters.join('\n')+'\n')
const target='dist/Fitness-Forge-23-demonstrations.mp4'
const run=args=>execFileSync(ffmpeg,['-hide_banner','-xerror','-loglevel','error',...args],{windowsHide:true,maxBuffer:12e6})
run(['-y','-f','concat','-safe','0','-i',work+'/liste.txt','-f','ffmetadata','-i',work+'/index.txt',
 '-map','0:v:0','-map_metadata','1','-map_chapters','1','-c:v','copy','-movflags','+faststart',target])
const info=run(['-i',target,'-f','ffmetadata','pipe:1']).toString('utf8')
assert.equal((info.match(/\[CHAPTER\]/g)||[]).length,23)
for(const d of exercises)assert.ok(info.includes('title='+d.id+' · '+d.title))
const pixels=run(['-i',target,'-an','-vf','scale=12:12','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','-'])
assert.equal(pixels.length/144,time/1000*fps)
console.log('Vidéo complète décodée, 23 chapitres vérifiés,',time/1000,'secondes.')
