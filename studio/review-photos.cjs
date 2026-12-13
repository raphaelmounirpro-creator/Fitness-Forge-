const fs=require('fs'),{dep}=require('./tooling.cjs')
;(async()=>{
 const b=await dep('playwright').chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({viewport:{width:1250,height:940},offline:true})
 await p.setContent('<style>body{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font:bold 16px Arial;color:#18323a}img{width:100%;height:420px;object-fit:contain;display:block;background:#f1f3f5}</style><main style="display:contents"></main>')
 const ids=process.argv.slice(2)
 for(let i=0;i<ids.length;i+=6){
   const files=ids.slice(i,i+6).map(id=>[id,'data:image/png;base64,'+fs.readFileSync('Demonstrations/photos/'+id+'.png').toString('base64')])
   await p.evaluate(async arr=>{
     document.querySelector('main').replaceChildren()
     for(const [id,url] of arr){
       let d=document.createElement('div'), im=new Image()
       im.src=url;d.append(id,im);document.querySelector('main').append(d)
       await im.decode()
     }
   },files)
   await p.screenshot({path:'.checks/photos-'+ids[i]+'.jpg',quality:92})
 }
 await b.close()
})().catch(err=>{console.error(err);process.exit(1)})
