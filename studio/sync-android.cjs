// Synchronize only the 23 offline videos and the catalogue. Never touch the historical guide.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const update=process.argv.includes('--write')
const source='Demonstrations',app='app/src/main'
const catalog=JSON.parse(fs.readFileSync(source+'/catalogue.json','utf8'))
const ids=Array.from({length:19},(_,i)=>'F'+(i+1)).concat('R1','M1','M2','G1')
assert.deepEqual(new Set(catalog.exercises.map(d=>d.id)),new Set(ids))
assert.equal(catalog.exercises.length,ids.length)
assert.equal(catalog.visualRevision,5)
assert.equal(catalog.fps,30)
const digest=filename=>createHash('sha256').update(fs.readFileSync(filename)).digest('hex')
const files=catalog.exercises.map(d=>{
 assert.equal(d.file,'videos/'+d.id+'.mp4')
 const from=path.join(source,d.file)
 const to=path.join(app,'res','raw','forge_'+d.id.toLowerCase()+'.mp4')
 assert.ok(fs.statSync(from).size>50000,'Clip incomplet '+d.id)
 assert.ok(fs.existsSync(path.join(app,'assets','photos',d.id+'.webp')))
 return [from,to]
})
files.push([source+'/catalogue.json',app+'/assets/catalogue.json'])
for(const [from,to] of files){
 const expected=digest(from)
 if(update&&(!fs.existsSync(to)||digest(to)!==expected))fs.copyFileSync(from,to)
 assert.equal(digest(to),expected,to)
}
console.log('Android · 23 clips et catalogue identiques, SHA-256 vérifiés.')
