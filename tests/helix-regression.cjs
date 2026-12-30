const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:4173/';const prefix=process.argv[3]||'review/local-helix';
fs.mkdirSync(require('node:path').dirname(prefix),{recursive:true});
const projects=['docops','repoguard','winder','am-investment','trading'];const titles=['DocOps','RepoGuard AI','Winder Enterprise','AM Investment','Agentic Trading'];
(async()=>{

 const args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgpu'];
 const proxy=process.env.PLAYWRIGHT_PROXY&&new URL(process.env.PLAYWRIGHT_PROXY);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args});
 const results=[];
 for(const [name,w,h,touch] of [['desktop',1440,900,false],['small',360,780,true],['phone',390,844,true],['tablet',768,1024,true],['wide-phone',925,2048,true]]){
  let context;
  try {
   const config={viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:touch,hasTouch:touch,reducedMotion:'no-preference'};
   if(/^https:/.test(base)&&proxy)Object.assign(config,{ignoreHTTPSErrors:true,proxy:{server:proxy.origin,...(proxy.username?{username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)}:{})}});
   context=await browser.newContext(config);const p=await context.newPage();const errors=[];
   p.on('pageerror',e=>errors.push(e.message));const resp=await p.goto(base,{waitUntil:'networkidle',timeout:45000});assert.ok(resp?.ok());
   assert.equal(await p.locator('[data-render-status]').getAttribute('data-render-status'),'paused');assert.equal(await p.locator('.helix-controls').count(),0,'no duplicated bottom dock');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
   const geom=await p.locator('.helix-track').evaluate(el=>{const scene=el.querySelector('.vertical-orbit');return{start:el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(scene).top)||0),travel:el.offsetHeight-scene.offsetHeight}});
   assert.ok(geom.travel>=400&&geom.travel<=700,'compact bounded scroll runway');const sequence=[];
   for(const i of [0,1,2,3,4,3,2,1,0]){
    await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),geom.start+geom.travel*i/4);
    await p.waitForFunction(i=>document.querySelector('.vertical-orbit').dataset.orbitActive===String(i),i,{timeout:3500});
    await p.waitForTimeout(180);const state=await p.locator('.vertical-orbit').evaluate(el=>{
     const active=el.querySelector('.orbit-tile[data-active=true]'),photo=el.querySelector('.orbit-center img'),ar=active.getBoundingClientRect(),pr=photo.getBoundingClientRect(),sr=el.getBoundingClientRect();
     return {title:el.querySelector('.orbit-active-detail strong').textContent,activeAlt:active.querySelector('img').alt,activeSrc:active.querySelector('img').getAttribute('src'),visible:[...el.querySelectorAll('.orbit-tile')].filter(x=>getComputedStyle(x).visibility==='visible').length,photoLoaded:photo.complete&&photo.naturalWidth>0,photoHeight:pr.height,stageHeight:sr.height,portraitCenter:pr.x+pr.width/2,stageCenter:sr.x+sr.width/2,activeCenter:ar.x+ar.width/2,activeY:ar.y,sceneY:sr.y,activeWidth:ar.width,stageWidth:sr.width,photoRect:pr.toJSON(),opacity:getComputedStyle(active).opacity,rearLayers:[...el.querySelectorAll('.orbit-tile[data-active=false]')].map(c=>+getComputedStyle(c).zIndex)};
    });
    assert.equal(state.title,titles[i]);assert.ok(state.activeAlt.includes(titles[i]));assert.ok(state.activeSrc.includes(projects[i]));assert.ok(state.visible>=2&&state.visible<=3);assert.equal(state.opacity,'1');assert.ok(state.rearLayers.every(z=>z<8),'rear layers must be behind the portrait');
    assert.ok(state.photoLoaded&&state.photoHeight/state.stageHeight>.73,'large portrait');assert.ok(Math.abs(state.portraitCenter-state.stageCenter)<3,'centered portrait');assert.ok(Math.abs(state.activeCenter-state.stageCenter)>state.stageWidth*.18,'active screen winds to side');
    sequence.push(i);if([0,2,3,4].includes(i)&&sequence.length<=5&&['desktop','phone','wide-phone'].includes(name))await p.locator('.vertical-orbit').screenshot({path:prefix+'-'+name+'-'+i+'.png',timeout:30000});
   }
   const idle=await p.locator('.orbit-tile[data-active=true]').getAttribute('style');await p.waitForTimeout(450);assert.equal(await p.locator('.orbit-tile[data-active=true]').getAttribute('style'),idle,'no idle autoplay');
   const fieldnotes=await p.locator('.fieldnote').count();assert.equal(fieldnotes,5);
   for(let i=0;i<5;i++){const row=p.locator('.fieldnote').nth(i);await row.scrollIntoViewIfNeeded();await row.locator('img').evaluate(img=>img.decode().catch(()=>{}));const d=await row.evaluate(el=>({slug:el.dataset.project,title:el.querySelector('h3').textContent,bar:el.querySelector('.fieldnote-screen-bar b').textContent,src:el.querySelector('img').getAttribute('src'),loaded:el.querySelector('img').naturalWidth>0,font:parseFloat(getComputedStyle(el.querySelector('.fieldnote-copy p')).fontSize),cols:getComputedStyle(el).gridTemplateColumns}));assert.equal(d.slug,projects[i]);assert.equal(d.title,titles[i]);assert.equal(d.bar,titles[i]);assert.ok(d.src.includes(projects[i])&&d.loaded);assert.ok(d.font>=15);if(touch)assert.equal(d.cols.split(' ').length,1,'touch fieldnotes stacked')}
   if(name==='phone'||name==='wide-phone'){await p.locator('.fieldnote').nth(1).screenshot({path:prefix+'-'+name+'-fieldnote.png'});await p.locator('.fieldnote').nth(3).screenshot({path:prefix+'-'+name+'-am-fieldnote.png'})}const am=p.locator('[data-project=am-investment]');assert.equal(await am.getByRole('link',{name:'Official web app'}).getAttribute('href'),'https://am.asrax.in/');assert.equal(await am.getByRole('link',{name:'Google Play'}).getAttribute('href'),'https://play.google.com/store/apps/details?id=com.asrax.aminvestment');assert.equal(await am.getByRole('link',{name:'App Store'}).getAttribute('href'),'https://apps.apple.com/us/app/am-investment/id6814531859');assert.match(await am.locator('.fieldnote-credit').innerText(),/Public launch screenshot.*web dashboard/);
   assert.ok(await p.locator('.vertical-orbit').evaluate(el=>el.getBoundingClientRect().bottom<0),'sticky scene naturally released');
   await p.getByRole('link',{name:'Back to top'}).last().click();await p.waitForFunction(()=>scrollY<80,undefined,{timeout:5000});await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),geom.start+geom.travel*.5);await p.waitForTimeout(200);await p.getByRole('link',{name:'PROJECT DETAILS',exact:true}).click();await p.waitForFunction(()=>Math.abs(document.querySelector('#project-fieldnotes').getBoundingClientRect().top)<150,undefined,{timeout:5000});
   for(const section of ['#research','#stack','#contact']){const el=p.locator(section);await el.scrollIntoViewIfNeeded();assert.ok(await el.isVisible());assert.ok(await el.evaluate(e=>parseFloat(getComputedStyle(e).opacity)>0),'lower section reachable')}
   await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),geom.start+geom.travel);await p.waitForTimeout(200);const gap=await p.evaluate(()=>document.querySelector('#project-fieldnotes').getBoundingClientRect().top-document.querySelector('.vertical-orbit').getBoundingClientRect().bottom);assert.ok(gap<100,'no dead gap after scene');if(name==='phone'||name==='wide-phone')await p.screenshot({path:prefix+'-'+name+'-exit.png'});
   const touchResults=[];
   if(touch){
    const session=await context.newCDPSession(p);
    async function swipe(x,from,to,label,direction=1){const old=await p.evaluate(()=>scrollY);await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});for(let i=1;i<=12;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:from+(to-from)*i/12}]});await p.waitForTimeout(18)}await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(280);const now=await p.evaluate(()=>scrollY);assert.ok((now-old)*direction>50,label+' touch did not scroll');touchResults.push({label,old,now})}
    await p.evaluate(()=>scrollTo(0,0));await swipe(Math.round(w*.5),Math.round(h*.65),Math.round(h*.2),'hero');
    await p.evaluate(y=>scrollTo(0,y),geom.start+geom.travel*.35);await p.waitForTimeout(250);const photo=await p.locator('.orbit-center').boundingBox();await swipe(Math.round(photo.x+photo.width*.5),Math.min(h-30,Math.round(photo.y+photo.height*.8)),Math.max(30,Math.round(photo.y+photo.height*.2)),'portrait');
    await p.evaluate(y=>scrollTo(0,y),geom.start+geom.travel*.4);await p.waitForTimeout(250);const card=await p.locator('.orbit-tile[data-active=true]').boundingBox();await swipe(Math.round(card.x+card.width*.5),Math.min(h-30,Math.round(card.y+card.height*.8)),Math.max(30,Math.round(card.y+card.height*.2)),'card');
    await p.evaluate(y=>scrollTo(0,y),geom.start+geom.travel-30);await swipe(Math.round(w*.48),Math.round(h*.73),Math.round(h*.15),'exit scene');await swipe(Math.round(w*.48),Math.round(h*.22),Math.round(h*.72),'reverse scroll',-1);
   }
   assert.equal(errors.length,0);
   const timing=await p.evaluate(async ({start,travel})=>{const t=[];let previous=performance.now();for(let i=0;i<24;i++){window.scrollTo(0,start+travel*i/23);await new Promise(resolve=>setTimeout(resolve,25));const now=performance.now();t.push(now-previous);previous=now}t.sort((a,b)=>a-b);return{median:+t[Math.floor(t.length*.5)].toFixed(1),p95:+t[Math.floor(t.length*.95)].toFixed(1)}},geom);
   results.push({name,w,h,touch,travel:geom.travel,exitGap:Math.round(gap),sequence,touchResults,timing,errors,passed:true});console.log(JSON.stringify(results.at(-1)));await context.close();
  }catch(e){console.log('FAIL',name,e.stack);if(context){try{await context.pages()[0].screenshot({path:prefix+'-'+name+'-failure.png'})}catch{}await context.close()}throw e}
 }
 await browser.close();fs.writeFileSync(prefix+'-results.json',JSON.stringify(results,null,2));console.log('PASS all 5 viewports and fieldnote sequence');
})().catch(e=>{console.error(e);process.exit(1)})
