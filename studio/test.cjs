const {dep}=require('./tooling.cjs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const url=pathToFileURL('Demonstrations/Fitness Forge - Gestes 3D.html').href
const {exercises,days}=require('../Demonstrations/catalogue.json')
const fs=require('fs')
;(async()=>{
 const b=await dep('playwright').chromium.launch({channel:'chrome',headless:true})
 const ctx=await b.newContext({viewport:{width:1440,height:940},offline:true})
 const page=await ctx.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(pathToFileURL('Demonstrations/Les 23 exercices.html').href)
 await page.evaluate(()=>Promise.all(Array.from(document.images,im=>im.decode())))
 assert.deepEqual(await page.locator('main a').evaluateAll(nodes=>nodes.map(a=>a.hash)),exercises.map(x=>'#'+x.id))
 for(const w of [320,390,800,1024,1440]){
  await page.setViewportSize({width:w,height:940})
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1),'Gallery overflow '+w)
 }
 await page.screenshot({path:'Fitness_Forge_23_exercices.jpg',quality:94,fullPage:true})
 await page.locator('main a').last().click()
 await page.waitForSelector('#photoAsset')
 assert.equal(await page.innerText('h1'),exercises.at(-1).title)
 console.log('Offline index OK, 23 links, PNG decode, mobile and navigation')
 await page.goto('about:blank')
 await page.goto(url)
 await page.waitForSelector('h1',{timeout:5000})
 assert(await page.isVisible('#photos'))
 assert.equal(new Set(exercises.map(x=>x.photo.file)).size,23)
 await page.evaluate(()=>Promise.all(Array.from(document.images).filter(im=>im.src).map(im=>im.decode())))
 await page.screenshot({path:'Fitness_Forge_Photos.png'})
 for(const x of exercises){
  const {photo}=x
  assert(fs.existsSync('Demonstrations/'+photo.file))
  await page.locator('[data-id='+x.id+']').click()
  assert.equal(await page.innerText('#caption'),photo.tip)
  await page.locator('#photoAsset').evaluate(im=>im.decode())
  for(const id of ['both','first','second']){
   if(id!=='both')await page.locator('#'+id).click()
   assert.equal(await page.getAttribute('#'+id,'aria-pressed'),'true')
   const [w,h,rx,ry,dx,dy]=await page.locator('#photoAsset').evaluate(im=>{
    const r=im.getBoundingClientRect(),t=im.parentNode.getBoundingClientRect()
    return [im.naturalWidth,im.naturalHeight,r.width/t.width,r.height/t.height,(t.x-r.x)/t.width,(t.y-r.y)/t.height]
   })
   assert.deepEqual([w,h],[photo.width,photo.height])
   const stack=photo.layout==='stack',one=id!=='both'
   assert(Math.abs(rx-(one&&!stack?2:1))<.01&&Math.abs(ry-(one&&stack?2:1))<.01,x.id+' cadre')
   assert(Math.abs(dx-(id==='second'&&!stack?1:0))<.01&&Math.abs(dy-(id==='second'&&stack?1:0))<.01,x.id+' position')
   if(one)assert.equal(await page.innerText('#caption'),x.steps[id==='first'?0:photo.step].text)
  }
 }
 await page.click('#bigPhoto');assert(await page.isHidden('#technical'))
 await page.click('#photoFrame');assert(await page.isVisible('#technical'))
 await page.click('[data-id=F17]')
 await page.locator('.step').nth(3).click()
 assert.equal(await page.getAttribute('#second','aria-pressed'),'true')
 await page.locator('.step').nth(1).click()
 assert(await page.isVisible('#screen'))
 assert.equal(await page.innerText('#caption'),exercises.find(d=>d.id==='F17').steps[1].text)
 await page.click('#showPhoto');await page.click('[data-id=F1]')
 for(let w of [1200,1024,900,740,390,320]){
  await page.setViewportSize({width:w,height:844})
  if(w===390)await page.screenshot({path:'.checks/photo-mobile.png',fullPage:true})
  for(let id of ['first','second','both']){
   await page.click('#'+id)
   assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1),'Photo overflow '+w)
  }
 }
 await page.setViewportSize({width:1440,height:940})
 await page.click('#showMotion')
 console.log('Offline photos OK, 23 PNG, 46 positions, phase text, comparison, zoom, mobile and 3D switch')
 await page.screenshot({path:'.checks/desktop.png'})
 for(let [width,height] of [[1440,940],[1366,768],[1536,864]]){
  await page.setViewportSize({width,height})
  const pos=await page.locator('#play').boundingBox()
  console.log('Commandes',width,height,Math.ceil(pos.y+pos.height))
  assert(pos.y+pos.height<=height,'Lecteur hors écran')
  if(width===1366)await page.screenshot({path:'.checks/compact.png'})
 }
 assert.equal(await page.locator('.item').count(),23)
 assert.equal(await page.locator('canvas').isVisible(),true)
 for(const x of exercises){
  assert(fs.existsSync('Demonstrations/'+x.file))
  await page.locator('[data-id='+x.id+']').click()
  assert.equal(await page.innerText('h1'),x.title)
  for(const [i,s] of x.steps.entries()){
   assert(fs.existsSync('Demonstrations/'+s.image))
   await page.locator('.step').nth(i).evaluate(b=>b.click())
   assert.equal(await page.innerText('#caption'),s.text)
  }
  await page.evaluate(()=>{for(let k of ['trace','front','profile','plus','minus','reset','trace'])document.getElementById(k).click()})
 }
 for(const day of Object.keys(days)){
  await page.locator('#days button').filter({hasText:new RegExp('^'+day+'$')}).click()
  assert.deepEqual(await page.locator('.item').evaluateAll(ns=>ns.map(n=>n.dataset.id)),days[day])
 }
 await page.click('#days button:first-child')
 await page.fill('#query','epaul')
 assert((await page.locator('.item').count())>=2)
 await page.fill('#query','')
 await page.click('[data-id=F4]');
 await page.selectOption('#speed','.5')
 await page.click('#play')
 await page.waitForFunction(()=>Number(document.getElementById('seek').value)>0,null,{timeout:4000})
 await page.click('#play')
 const before=Number(await page.inputValue('#seek'))
 assert(before>0&&before<22,'Arrêt après '+before+' images')
 assert.equal(await page.locator('#play').getAttribute('aria-label'),'Lire le geste')
 assert(await page.isVisible('#screen'))
 assert.equal(await page.locator('#speed').inputValue(),'.5')
 await page.click('#forward');assert.equal(Number(await page.inputValue('#seek')),before+1)
 await page.click('#back');assert.equal(Number(await page.inputValue('#seek')),before)
 await page.click('#trace');await page.locator('.step').nth(1).click()
 await page.click('#expand');await page.keyboard.press('Escape')
 for(let w of [1200,1024,900,740,390,320]){
  await page.setViewportSize({width:w,height:844})
  if(w===390)await page.screenshot({path:'.checks/mobile.png',fullPage:true})
  const width=await page.evaluate(()=>document.body.scrollWidth)
  assert(width<=w+1,'overflow '+width+' > '+w)
 }
 await page.click('#showList');await page.click('[data-id=F17]');assert.equal(await page.locator('.step').count(),7)
 await page.click('#about');await page.click('#dismiss')
 assert.deepEqual(errors,[])
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
 await page.goto(url+'?fallback=1#R1');assert(await page.isVisible('#photos'))
 await page.click('#showMotion');assert(await page.isVisible('#still'))
 await page.locator('.step').nth(1).click()
 await page.waitForFunction(()=>document.querySelector('#still').naturalWidth===1000)
 console.log('Offline 3D OK, all steps, mobile, controls, search, day order, WebP fallback OK')
 await b.close()
})().catch(err=>{console.error(err);process.exit(1)})
