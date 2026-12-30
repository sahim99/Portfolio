const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{

 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-webgpu']});
 const desktop=await browser.newPage({viewport:{width:1200,height:800}});const errors=[];desktop.on('pageerror',e=>errors.push(e.message));
 await desktop.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});assert.equal(await desktop.locator('[data-render-status]').getAttribute('data-render-status'),'paused');
 assert.equal(await desktop.locator('.orbit-tile').count(),5);await desktop.locator('.orbit-stage').scrollIntoViewIfNeeded();await desktop.waitForTimeout(600);
 const before=await desktop.locator('.orbit-tile').first().getAttribute('style');await desktop.waitForTimeout(800);assert.equal(await desktop.locator('.orbit-tile').first().getAttribute('style'),before,'no animation at rest');
 await desktop.mouse.wheel(0,330);await desktop.waitForTimeout(550);const after=await desktop.locator('.orbit-tile').first().getAttribute('style');assert.notEqual(after,before,'helix responds to scrolling');
 const beforeActive=await desktop.locator('.vertical-orbit').getAttribute('data-orbit-active');const next=desktop.getByRole('button',{name:'Next project'});if(await next.isEnabled()){await next.focus();await desktop.keyboard.press('Enter');assert.notEqual(await desktop.locator('.vertical-orbit').getAttribute('data-orbit-active'),beforeActive)}
 await desktop.locator('.orbit-stage').scrollIntoViewIfNeeded();
 const phone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});phone.on('pageerror',e=>errors.push(e.message));const session=await phone.context().newCDPSession(phone);
 await phone.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390);assert.equal(await phone.locator('[data-render-status]').getAttribute('data-render-status'),'paused');
 assert.equal(await phone.locator('.hero-visual canvas').evaluate(el=>getComputedStyle(el).display),'none');
 async function swipe(x,from,to,label){const old=await phone.evaluate(()=>scrollY);await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});for(let i=1;i<=12;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:from+(to-from)*i/12}]});await phone.waitForTimeout(22)}await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await phone.waitForTimeout(350);const now=await phone.evaluate(()=>scrollY);console.log(label,old,now);assert.ok(now>old+50,label+' native vertical scroll failed')}
 await swipe(190,535,160,'hero touch gesture');
 await phone.locator('.orbit-center').scrollIntoViewIfNeeded();await phone.waitForTimeout(250);const r=await phone.locator('.orbit-center').boundingBox();await swipe(Math.round(r.x+r.width/2),Math.min(790,Math.round(r.y+r.height*.8)),Math.max(50,Math.round(r.y+r.height*.15)),'portrait touch gesture');
 await phone.locator('.orbit-tile').first().scrollIntoViewIfNeeded();await phone.waitForTimeout(200);const c=await phone.locator('.orbit-tile').first().boundingBox();await swipe(Math.round(c.x+c.width/2),Math.min(800,Math.round(c.y+c.height*.8)),Math.max(50,Math.round(c.y+c.height*.1)),'project card touch gesture');
 assert.equal(await phone.locator('.orbit-tile').count(),5);assert.ok(await phone.locator('.orbit-tile').evaluateAll(els=>els.every(el=>getComputedStyle(el).visibility==='visible')));
 await phone.locator('.orbit-center').scrollIntoViewIfNeeded();
 await phone.locator('.hero').scrollIntoViewIfNeeded();await phone.getByRole('button',{name:'Play background animation'}).click();assert.equal(await phone.locator('[data-render-status]').getAttribute('data-render-status'),'lightweight');await swipe(190,535,160,'mobile lightweight animation touch');
 assert.equal(errors.length,0);await browser.close();console.log('PASS desktop scroll-linked helix, mobile real touch scroll, native project links, no JS errors');
})().catch(e=>{console.error(e);process.exit(1)})
