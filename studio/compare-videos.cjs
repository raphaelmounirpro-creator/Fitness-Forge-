// Compare two exports on a shared timeline. No previous version is required
// for the app, viewer or normal build. Run chapters.cjs first.
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const {exercises,fps}=require('../Demonstrations/catalogue.json')
assert.equal(exercises.length,23)
assert.equal(fps,30)
const ffmpeg=process.env.FFMPEG||path.resolve('../AudioForge/src-tauri/binaries/ffmpeg.exe')
const font=process.env.FORGE_FONT||'C:/Windows/Fonts/arialbd.ttf'
const before=process.argv[2]
assert.ok(before&&fs.statSync(before).isDirectory(),'Indiquer le répertoire des anciens MP4')
const work=path.resolve('.checks/comparison')
fs.mkdirSync(work,{recursive:true})
const lines=exercises.map(d=>{
 assert.match(d.id,/^[FRGM]\d+$/)
 const old=path.resolve(before,d.id+'.mp4')
 const current='Demonstrations/'+d.file
 assert.ok(!fs.readFileSync(old).equals(fs.readFileSync(current)),d.id+' identique')
 const rel=path.relative(work,old).replaceAll('\\','/')
 assert.ok(!rel.includes("'")&&!rel.includes('\n')&&!path.isAbsolute(rel))
 return "file '"+rel+"'"
})
fs.writeFileSync(work+'/previous.txt',lines.join('\n')+'\n')
const run=(args)=>execFileSync(ffmpeg,['-hide_banner','-xerror','-loglevel','error',...args],{windowsHide:true,maxBuffer:14e6})
const inputs=['-f','concat','-safe','0','-i',work+'/previous.txt','-i','dist/Fitness-Forge-23-demonstrations.mp4']
const typeface=path.resolve(font).replaceAll('\\','/').replace(':','\\:')
const label=(title,x,color)=>"drawtext=fontfile='"+typeface+"':text='"+title+"':fontsize=27:fontcolor="+color+":x="+x+":y=17"
const filters='[0:v]scale=800:800:flags=lanczos[l];[1:v]scale=800:800:flags=lanczos[r];'+
 '[l][r]hstack=inputs=2:shortest=1,pad=1600:856:0:56:color=0x141820,'+
 label('AVANT',25,'0xbac7d0')+','+label('NOUVEAU MODÈLE',825,'0xff8a55')+
 ',drawbox=x=798:y=0:w=4:h=856:color=0x333e47:t=fill[out]'
const output='dist/Fitness-Forge-23-avant-apres.mp4'
run(['-y',...inputs,'-filter_complex',filters,'-map','[out]','-an','-map_chapters','1',
 '-metadata','title=Fitness Forge · Comparaison des 23 exercices',
 '-c:v','libx264','-threads','5','-pix_fmt','yuv420p','-preset','veryfast','-crf','17','-movflags','+faststart',output])
const info=run(['-i',output,'-f','ffmetadata','pipe:1']).toString('utf8')
assert.equal((info.match(/\[CHAPTER\]/g)||[]).length,23)
for(const d of exercises)assert.ok(info.includes('title='+d.id+' · '+d.title))
const pixels=run(['-i',output,'-an','-vf','scale=12:12','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','-'])
assert.equal(pixels.length/144,exercises.reduce((total,d)=>total+d.duration*fps,0))
console.log('Comparatif décodé ·',pixels.length/144,'images · 23 chapitres')
