const fs=require('fs'),path=require('path')
const dep=(name)=>{try{return require(name)}catch{return require(path.resolve(process.env.FORGE_DEPS||'../sitevoyage/node_modules',name))}}
const {chromium}=dep('playwright')
function bundle(source){return dep('esbuild').buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,format:'iife',minify:true,write:false,legalComments:'none'}).outputFiles[0].text}
async function bench(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 const page=await b.newPage({viewport:{width:1250,height:1550}})
 page.on('pageerror',console.error)
 await page.setContent('<body style="margin:0"><canvas id="screen" width="1000" height="800"></canvas><canvas id="grid"></canvas>')
 await page.evaluate(list=>{window.data=list},require('./catalog.cjs').list)
 await page.addScriptTag({content:bundle("import {prepareStudio} from './studio/finish.js';import {render,checkFigure} from './studio/model.js';window.loadStudio=prepareStudio;window.checkFigure=checkFigure;window.draw=(id,t,yaw=0)=>render(document.getElementById('screen'),window.data.find(d=>d.id===id),t,yaw);window.ids=window.data.map(d=>d.id)")})
 const plates=Object.fromEntries(['F1','F5','F12'].map(id=>[id,require('./photos.cjs').encode('Demonstrations/photos/'+id+'.png')]))
 await page.evaluate(plates=>loadStudio(id=>plates[id]),plates)
 return [b,page]
}
module.exports={dep,bundle,bench}
if(require.main===module) (async()=>{
 const [b,p]=await bench()
 const result=await p.evaluate(({from,n})=>{
   const c=document.querySelector('#grid'),sc=document.querySelector('#screen'),ct=c.getContext('2d')
   const ids0=ids.slice(from,from+n)
   c.width=1350;c.height=270*ids0.length;ct.font='bold 17px Arial';ct.fillStyle='#103748'
   for(let [i,id] of ids0.entries()){
    let times=['F5','R1','G1'].includes(id)?[0,.25,.75,.75]:id==='F17'?[0,.27,.5,.75]:[0,.29,.5,.5]
    times.forEach((v,j)=>{let r=draw(id,v,j===3?62:0);ct.drawImage(sc,j*337.5,i*270,337,269);ct.fillText(id,j*337.5+7,i*270+21)})
   }
   return c.toDataURL('image/jpeg',.91)
 },{from:+process.argv[2]||0,n:+process.argv[3]||8})
 fs.mkdirSync('.checks',{recursive:true})
 fs.writeFileSync('.checks/poses'+(process.argv[2]||0)+'.jpg',Buffer.from(result.split(',')[1],'base64'))
 await b.close()
})().catch(err=>{console.error(err);process.exit(1)})
