const fs=require('fs')
const {bundle,dep}=require('./tooling.cjs')
async function run(){
 const b=await dep('playwright').chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({viewport:{width:1100,height:635},deviceScaleFactor:1.4})
 await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:2px;background:#14191f;color:#fff;font:600 19px "Segoe UI"} canvas{width:549px;height:555px}b{color:#ff8755;text-transform:uppercase;letter-spacing:1.4px;font-size:15px;margin-right:15px}div{height:80px;display:flex;align-items:center;padding:0 27px}section{display:flex;flex-direction:column}</style><section><canvas id="v1" width="1098" height="1110"></canvas><div><b>01</b> Premier modèle</div></section><section><canvas id="v2" width="1098" height="1110"></canvas><div><b>02</b> Nouveau modèle</div></section>`)
 const base=fs.readFileSync('.checks/model-v1.js','utf8').replace("'./poses.js'","'./poses-v1.js'")
 const poses=fs.readFileSync('studio/poses.js','utf8').replace("'./model.js'","'./compare-v1.js'")
 fs.writeFileSync('.checks/compare-v1.js',base)
 fs.writeFileSync('.checks/poses-v1.js',poses)
 for(const [id,file] of [['v1','./.checks/compare-v1.js'],['v2','./studio/model.js']]){
  await p.addScriptTag({content:bundle("import {render} from '"+file+"';render(document.getElementById('"+id+"'),{camera:[.063,1.365,.824,46,5],id:'F12',duration:6.5},.38)")})
 }
 await p.screenshot({path:'Fitness_Forge_Avant_Apres.png'})
 await b.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
