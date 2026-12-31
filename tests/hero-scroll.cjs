const {chromium}=require("playwright");const assert=require("node:assert/strict");
const base=process.argv[2]||"http://127.0.0.1:4173/";
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{for(const [name,w,h,touch] of [["desktop",1440,900,false],["phone",390,844,true]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch});
 await ctx.addInitScript(()=>Object.defineProperty(navigator,"gpu",{value:undefined,configurable:true}));
 const p=await ctx.newPage();const requests=[],errors=[];p.on("request",r=>requests.push(r.url()));p.on("pageerror",e=>errors.push(e.message));
 await p.goto(base,{waitUntil:"networkidle"});
 await p.waitForFunction(()=>document.querySelector("[data-render-status]").dataset.renderStatus==="lightweight");
 const poster=p.locator(".black-hole-poster");const a=await poster.evaluate(e=>getComputedStyle(e).transform);await p.waitForTimeout(1000);const z=await poster.evaluate(e=>getComputedStyle(e).transform);assert.notEqual(a,z,"poster frozen on initial page");
 await p.getByRole("button",{name:"Pause background animation"}).click();await p.waitForTimeout(100);assert.equal(await p.locator("[data-render-status]").getAttribute("data-render-status"),"paused");
 await p.getByRole("button",{name:"Play background animation"}).click();await p.waitForFunction(()=>document.querySelector("[data-render-status]").dataset.renderStatus==="lightweight");
 await p.evaluate(()=>scrollTo({top:90,behavior:"instant"}));await p.waitForFunction(()=>document.querySelector("[data-render-status]").dataset.renderStatus==="paused",{},{timeout:1000});await p.waitForFunction(()=>document.querySelector("[data-render-status]").dataset.renderStatus==="lightweight",{},{timeout:3000});
 await p.locator("#contact").scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector("[data-render-status]").dataset.renderStatus==="paused");assert.equal(await poster.evaluate(e=>getComputedStyle(e).animationPlayState),"paused");
 assert.equal(requests.filter(u=>/\/assets\/renderer-/.test(u)).length,0,"GPU import on no-GPU path");assert.deepEqual(errors,[]);console.log(name,"PASS initial motion, play/pause, scroll pause and idle resume, offscreen pause");await ctx.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
