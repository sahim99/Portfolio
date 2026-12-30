// Browser smoke test; install Playwright locally with npm i --no-save playwright,
// then npx playwright install chromium. Start npm run preview before running.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:4173/';
try {
  const desktop=await browser.newPage({viewport:{width:1200,height:800},reducedMotion:'reduce'});
  const errors=[];desktop.on('pageerror',e=>errors.push(e.message));
  await desktop.goto(base);
  assert.match(await desktop.locator('h1').innerText(),/MD\s*Sahimuzzaman/);
  assert.equal(await desktop.locator('[data-render-status]').getAttribute('data-render-status'),'paused');
  await desktop.getByRole('link',{name:'Explore my work'}).click();
  await desktop.locator('.orbit-stage').scrollIntoViewIfNeeded();
  assert.equal(await desktop.locator('.orbit-tile').count(),5);
  await desktop.waitForFunction(()=>[...document.querySelectorAll('.orbit-tile img,.orbit-center img')].every(img=>img.complete&&img.naturalWidth>0));
  const old=await desktop.locator('.orbit-tile').first().getAttribute('style');
  await desktop.getByRole('button',{name:'Next project'}).focus();await desktop.keyboard.press('Enter');
  assert.notEqual(await desktop.locator('.orbit-tile').first().getAttribute('style'),old);
  assert.equal(await desktop.locator('.story-chapter').count(),5);
  await desktop.locator('.story-chapter').nth(2).scrollIntoViewIfNeeded();
  await desktop.waitForFunction(()=>document.querySelector('.story-screen img').getAttribute('src').includes('winder'));
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  mobile.on('pageerror',e=>errors.push(e.message));await mobile.goto(base);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  await mobile.getByRole('button',{name:'Open menu'}).click();
  await mobile.locator('#mobile-nav').getByRole('link',{name:'Work'}).click();
  assert.equal(await mobile.evaluate(()=>location.hash),'#projects');
  assert.equal(await mobile.locator('#mobile-nav').count(),0);
  assert.equal(errors.length,0);
  console.log('PASS: responsive layout, reduced motion, project images, keyboard orbit controls, scroll stories and mobile navigation.');
} finally {await browser.close()}
