// The gallery replacement preserves the historical test entry point.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const base=process.argv[2]||"http://127.0.0.1:4173/";
const prefix=process.argv[3]||"review/gallery";
fs.mkdirSync(path.dirname(prefix),{recursive:true});
const projects=["docops","ai-web-scraper","winder","am-investment","repoguard","trading"];
const viewports=[["desktop",1440,900,false],["small",360,780,true],["phone",390,844,true],["tablet",768,1024,true],["tall",925,2048,true]];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const results=[];
 try{
 for(const [name,w,h,touch] of viewports){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:touch,hasTouch:touch});
  // Test the no-WebGPU path deterministically; don't claim hardware shader coverage.
  await ctx.addInitScript(()=>Object.defineProperty(navigator,"gpu",{value:undefined,configurable:true}));
  const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
  const response=await page.goto(base,{waitUntil:"networkidle"});assert.ok(response?.ok());
  await page.waitForFunction(()=>document.querySelector("[data-render-status]").dataset.renderStatus==="lightweight");
  const stage=page.locator(".ribbon-stage");
  const geometry=await stage.evaluate(e=>({top:e.getBoundingClientRect().top+scrollY,height:e.offsetHeight,width:e.offsetWidth}));
  const center=geometry.top+(geometry.height-h)/2;
  await page.evaluate(y=>scrollTo({top:y,behavior:"instant"}),center);await page.waitForTimeout(220);
  await stage.locator("img").evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),w,"horizontal overflow");
  assert.equal(await stage.locator(".ribbon-card").count(),6);assert.equal(await page.locator(".fieldnote").count(),6);
  const states=[];
  for(const [i,offset] of [-180,-120,-60,0,60,120,180,120,60,0,-60,-120,-180].entries()){
   await page.evaluate(y=>scrollTo({top:y,behavior:"instant"}),center+offset);await page.waitForTimeout(90);
   const cards=await stage.evaluate(e=>{const b=e.getBoundingClientRect();return [...e.querySelectorAll(".ribbon-card")].map(c=>{const r=c.getBoundingClientRect(),s=getComputedStyle(c);return {slug:c.dataset.project,x:r.x-b.x,y:r.y-b.y,w:r.width,h:r.height,visible:s.opacity==="1"&&s.visibility==="visible",loaded:c.querySelector("img").naturalWidth>0}})});
   assert.deepEqual(cards.map(c=>c.slug),projects);
   for(const c of cards){assert.ok(c.visible&&c.loaded,"project is hidden or missing");assert.ok(c.x>=-4&&c.x+c.w<=geometry.width+4&&c.y>=15&&c.y+c.h<=geometry.height,"clipped card")}
   for(const [a,b] of [[0,2],[2,4],[1,3],[3,5]])assert.ok(cards[b].y-(cards[a].y+cards[a].h)>=2,"same-side card collision");
   if(states.length)assert.ok(cards.every((c,k)=>Math.abs(c.x-states.at(-1)[k].x)<17&&Math.abs(c.y-states.at(-1)[k].y)<17),"jump at 60px scroll");
   states.push(cards);if(["desktop","phone"].includes(name)&&[0,3,6,9,12].includes(i))await page.screenshot({path:prefix+"-"+name+"-"+i+".png"});
  }
  assert.ok(Math.abs(states[0][0].x-states[6][0].x)+Math.abs(states[0][0].y-states[6][0].y)>1,"no scroll-linked motion");
  assert.ok(Math.abs(states[0][0].x-states.at(-1)[0].x)<1,"reverse scroll isn't deterministic");
  if(touch){
   const cdp=await ctx.newCDPSession(page);
   const swipe=async(start,end)=>{const old=await page.evaluate(()=>scrollY),x=Math.round(w/2);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y:start}]});for(let i=1;i<=12;i++){await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x,y:start+(end-start)*i/12}]});await page.waitForTimeout(18)}await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await page.waitForTimeout(260);return (await page.evaluate(()=>scrollY))-old};
   await page.evaluate(y=>scrollTo(0,y),center);await page.waitForTimeout(200);assert.ok(await swipe(h*.72,h*.23)>50,"forward touch scroll");assert.ok(await swipe(h*.23,h*.72)<-50,"reverse touch scroll");
  }else{await page.mouse.move(w/2,h/2);const before=await page.evaluate(()=>scrollY);await page.mouse.wheel(0,320);await page.waitForTimeout(300);assert.ok(await page.evaluate(()=>scrollY)>before+50)}
  for(const slug of projects){
   const card=page.locator('.ribbon-card[data-project="'+slug+'"]'),story=page.locator('.fieldnote[data-project="'+slug+'"]');
   assert.equal(await card.getAttribute("href"),"#project-"+slug);assert.equal(await card.locator("strong").innerText(),await story.locator("h3").innerText());
   // A real click must reach the matching fieldnote, in both directions,
   // even when the portrait partially overlaps the card.
   await page.evaluate(y=>scrollTo({top:y,behavior:"instant"}),center);
   await page.waitForTimeout(120);
   await card.click({timeout:5000});
   await page.waitForFunction(id=>location.hash==="#project-"+id,slug);
   await story.locator("img").evaluate(img=>img.decode());assert.ok(await story.locator("img").evaluate(img=>img.naturalWidth>0));
   assert.ok(await story.locator("h3").isVisible());
   if(name==="phone"&&["am-investment","ai-web-scraper"].includes(slug))await page.screenshot({path:prefix+"-fieldnote-"+slug+".png"});
  }
  await page.locator("#contact").scrollIntoViewIfNeeded();await page.waitForTimeout(250);
  assert.equal(await page.locator("[data-render-status]").getAttribute("data-render-status"),"paused");
  const gap=await page.evaluate(()=>document.querySelector("#project-fieldnotes").getBoundingClientRect().top-document.querySelector(".ribbon-stage").getBoundingClientRect().bottom);assert.ok(gap>=0&&gap<100,"blank runway");
  assert.deepEqual(errors,[]);results.push({name,w,h,gap,passed:true});console.log(JSON.stringify(results.at(-1)));await ctx.close();
 }
 const reduced=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 const rp=await reduced.newPage();await rp.goto(base,{waitUntil:"networkidle"});assert.equal(await rp.locator("[data-render-status]").getAttribute("data-render-status"),"paused");
 await rp.locator(".ribbon-stage").scrollIntoViewIfNeeded();await rp.waitForTimeout(160);const prev=await rp.locator(".ribbon-card").first().getAttribute("style");await rp.evaluate(()=>scrollBy(0,100));await rp.waitForTimeout(160);assert.equal(await rp.locator(".ribbon-card").first().getAttribute("style"),prev);await reduced.close();
 fs.writeFileSync(prefix+"-results.json",JSON.stringify(results,null,2));console.log("PASS: six projects, continuous reversible scroll, five responsive viewports, reduced motion.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
