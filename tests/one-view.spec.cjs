// @ts-check
const { test, expect } = require('@playwright/test');
const offline=async page=>page.route(u=>!/127\.0\.0\.1|localhost/.test(u.hostname),r=>r.abort());
const SIZES=[[1901,830],[1440,780],[1366,650]];
// a title and what belongs to it are read together: no scrolling back up to remember the question
const VIEWS=[['index.html',['land','season','tg-home']],['summer.html',['.tg-hero','.tb']],['great-rift.html',['.dp','stay']],['care.html',['with-you']],['serengeti.html',['.dp','an-here']]];
for(const [w,h] of SIZES)test(`title and content fit one view at ${w} by ${h}`,async({page})=>{
  await page.setViewportSize({width:w,height:h});await offline(page);
  for(const [url,ids] of VIEWS){
    await page.goto(url);await page.waitForTimeout(500);
    for(const id of ids){
      const r=await page.evaluate(id=>{const s=id[0]==='.'?document.querySelector('main '+id):document.getElementById(id)||document.querySelector('.'+id);if(!s)return null;
        const c=getComputedStyle(s);return (s.offsetHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom))/innerHeight;},id);
      expect(r,`${url} ${id} exists`).not.toBeNull();expect(r,`${url} ${id}`).toBeLessThanOrEqual(h<700?1.12:1);
    }
  }
});
test('the header steps aside going down and is back going up',async({page})=>{
  await page.setViewportSize({width:1440,height:800});await offline(page);await page.goto('care.html');await page.waitForTimeout(400);
  await page.mouse.move(700,400);await page.mouse.wheel(0,1400);await expect(page.locator('.eh-bar')).toHaveClass(/eh-up/);await expect(page.locator('.eh-bar')).toBeHidden();
  await page.mouse.wheel(0,-300);await expect(page.locator('.eh-bar')).toBeVisible();await expect(page.locator('#ehTrigger')).toBeVisible();
});
test('a page that moves by itself keeps its menu',async({page})=>{
  await page.setViewportSize({width:390,height:844});await offline(page);await page.goto('begin.html');
  await page.evaluate(()=>scrollTo(0,900));await page.waitForTimeout(700);await expect(page.locator('#ehTrigger')).toBeVisible();
});
test('no navy anywhere in the house colours',async()=>{
  const fs=require('fs'),bad=[];
  for(const f of fs.readdirSync('assets/css').filter(f=>f.endsWith('.css')&&f!=='enkiama.css'&&f!=='tanzania.css')){
    const t=fs.readFileSync('assets/css/'+f,'utf8');
    for(const m of t.matchAll(/#([0-9a-f]{6})\b|rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/gi)){
      const [r,g,b]=m[1]?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)):[+m[2],+m[3],+m[4]];
      if(b>r+8&&b>g+4)bad.push(f+' '+m[0]);
    }
  }
  expect(bad).toEqual([]);
});
