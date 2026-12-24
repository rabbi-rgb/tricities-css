/* Run in a real Chromium browser on a deterministic local fixture, not production.
   All network requests are mocked: never submit a live form or depend on external CDN speed. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('playwright');
const read = path => fs.readFileSync(path,'utf8');
const markup = read('deployment/chabadone-homepage-native.html');
const header = read('deployment/chabadone-header.html');
const shared = header.match(/site-shared-design-[a-f0-9]+\.css/)?.[0];
assert.ok(shared, 'shared stylesheet pin must resolve');
// Minimal vendor-form box model in the synthetic fixture; native platform CSS is not bundled.
const css = ['site-shell.css',shared,'homepage-v3.css'].map(path=>'<style>'+read(path)+'</style>').join('');
const source = read('homepage-v3.js');
const footerMarkup=read('tests/fixtures/footer-native.html');
const sharedNav=read('site-shared-navigation.js');
const widths = [320,390,768,820,1024,1280];
const nativeSource = '<div class="hp-row hp-row-first"><div class="promo_slider"></div></div><div class="hp-row"><div class="hp_subscribe"><div id="formContainer"><form action="/subscribe" method="post"><fieldset><label for="Fname">First name</label><input name="Fname" id="Fname"><label for="Lname">Last name</label><input name="Lname" id="Lname"><label for="Email">Email</label><input type="email" name="Email" id="Email"><input type="submit" id="submit" value="Subscribe"></fieldset></form></div><small id="response"></small></div></div>';
const heroGuard=header.match(/<style id="tc-home-first-paint">([\s\S]*?)<\/style>/)?.[1];
const guard=header.match(/<script id="tc-home-first-paint-runtime">([\s\S]*?)<\/script>/)?.[1];
assert.ok(heroGuard && guard,'legacy first paint guard required');
const html=(script)=>'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;} #BodyContainer>.body_wrapper::before{content:"Hebrew mark";position:absolute} .hp_subscribe input{box-sizing:border-box;} </style>'+css+'<style>'+heroGuard+'</style><script>'+guard+'</script></head><body class="cco_body home"><div id="BodyContainer"><div class="body_wrapper"><div class="hp-table"><div class="hp-row"><div class="hp_content_wrapper"><div class="widget_content">'+markup+'</div></div></div>'+nativeSource+'</div></div></div>'+ (script?'<script>window.originalRoot=document.querySelector("#tc-home-v3");window.originalForm=document.querySelector("form");window.originalForm.querySelector("input").value="Fixture";</script><script src="/homepage-v3.js" defer></script>':'')+'</body></html>';
async function fixture(browser,width,{js=true,fail=false,height=900,touch=false}={}){
 const context=await browser.newContext({viewport:{width,height},javaScriptEnabled:js,reducedMotion:'reduce',...(touch?{isMobile:true,hasTouch:true}:{})});
 const page=await context.newPage(), errors=[], requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*', async route=>{
  const url=new URL(route.request().url());
  if(url.origin==='https://fixture.invalid'&&url.pathname==='/')return route.fulfill({contentType:'text/html',body:html(js)});
  if(url.origin==='https://fixture.invalid'&&url.pathname==='/homepage-v3.js')return route.fulfill({contentType:'application/javascript',body:source});
  if(url.pathname==='/templates/events.asp'){requests.push(url.href); return route.fulfill({status:fail?503:200,contentType:'text/html',body:''});}
  if(route.request().resourceType()==='image')return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="720" height="405"><rect width="720" height="405" fill="#d9e4e5"/></svg>'});
  return route.abort();
 });
 await page.goto('https://fixture.invalid/',{waitUntil:'domcontentloaded'});
 return {context,page,errors,requests};
}
async function layout(page,width){
 const result=await page.evaluate(()=>{const r=document.querySelector('#tc-home-v3'),h=r.querySelector('h1'),box=h.getBoundingClientRect(), root=r.getBoundingClientRect();return {viewport:document.documentElement.clientWidth,documentWidth:document.documentElement.scrollWidth,rootWidth:root.width,heading:{left:box.left,right:box.right,height:box.height},visible:getComputedStyle(r).visibility,heroHeight:r.querySelector('.hero').getBoundingClientRect().height,overflowing:[...document.querySelectorAll('body *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.right>document.documentElement.clientWidth+1&&getComputedStyle(e).position!=='absolute';}).slice(0,8).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className),right:e.getBoundingClientRect().right}))};});
 assert.equal(result.viewport,width,'viewport was not applied');
 assert.ok(result.documentWidth<=width+1, 'horizontal overflow '+JSON.stringify(result));
 assert.ok(result.rootWidth<=width+1&&result.rootWidth>=width*.9,'native root width '+JSON.stringify(result));
 assert.equal(result.visible,'visible');
 assert.deepEqual(await page.locator('#BodyContainer > .body_wrapper').evaluate(e=>{
  const mark=getComputedStyle(e,'::before');return [mark.content,mark.display];
 }),['none','none'],'native Hebrew pseudo-element absent with or without JS');
 assert.deepEqual(await page.locator('.hero-slide').first().getByRole('link',{name:'Get to Know Us'}).evaluate(e=>{
  const c=getComputedStyle(e);return [c.backgroundColor,c.color];
 }),['rgb(69, 114, 41)','rgb(255, 255, 255)'],'green welcome CTA at all widths');
 assert.ok(result.heading.height>0&&result.heading.left>=-1&&result.heading.right<=width+1,'hero heading clips '+JSON.stringify(result));
 assert.ok(result.heroHeight>100&&result.heroHeight<1300,'unexpected hero height '+JSON.stringify(result));
}
async function mobileHero(browser,width,height){
 const {page,context}=await fixture(browser,width,{height,touch:true});
 try {
  await page.waitForFunction(()=>document.querySelector('#tc-home-v3')?.dataset.tcDesign);
  const hero=page.locator('#tc-v3-top'), dot=hero.locator('[data-go="0"]');
  assert.ok((await hero.boundingBox()).height>=height*.76-1);
  if(height>=800)assert.ok((await page.locator('#events-heading').boundingBox()).y<height,'start of Upcoming Events still visible');
  assert.ok((await dot.boundingBox()).width>=44&&(await dot.boundingBox()).height>=44);
  const button=hero.getByRole('link',{name:'Get to Know Us',exact:true});
  assert.deepEqual(await button.evaluate(e=>{const css=getComputedStyle(e);return [css.backgroundColor,css.color,css.borderTopLeftRadius]}),['rgb(69, 114, 41)','rgb(255, 255, 255)','999px']);
  assert.equal(await hero.locator('[data-step="1"]').isVisible(),false);
  const cdp=await context.newCDPSession(page);
  const swipe=async (x,y,endX,endY)=>{
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(endX-x)*i/6,y:y+(endY-y)*i/6}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  await swipe(width-28,115,25,118);
  await page.waitForFunction(()=>document.querySelector('[data-go="1"]').getAttribute('aria-current')==='true');
  await swipe(25,115,width-28,118);
  await page.waitForFunction(()=>document.querySelector('[data-go="0"]').getAttribute('aria-current')==='true');
  await swipe(27,205,27,65);
  assert.equal(await dot.getAttribute('aria-current'),'true','vertical scroll does not change slide');
  const other=hero.locator('[data-go="2"]');
  await other.focus(); await page.keyboard.press('Enter');
  assert.equal(await other.getAttribute('aria-current'),'true','carousel can be operated with the keyboard');
  console.log(`PASS mobile swipe, keyboard and hero height ${width}×${height}`);
 }finally{await context.close();}
}
async function stickyDonateGeometry(browser,width){
 const {page,context}=await fixture(browser,width,{touch:true});
 try{
  await page.evaluate(()=>{
   const header=document.createElement('header');header.id='header';
   header.innerHTML='<div class="header-wrapper"><div class="branding-search"><div id="header_branding"><a class="site_title" href="/">Tri-Cities Chabad</a></div></div><a class="tc-mobile-gift" href="/4970020">Donate</a><button class="cs-mobile-menu-open js-mobile-menu-open" aria-label="Open menu"></button></div>';
   document.body.prepend(header);
  });
  const button=page.getByRole('link',{name:'Donate',exact:true}).filter({visible:true}).first();
  const measure=()=>button.evaluate(a=>{
   const r=a.getBoundingClientRect(),paint=getComputedStyle(a,'::before');
   return {w:r.width,h:r.height,radius:paint.borderRadius,top:paint.top,bottom:paint.bottom,bg:paint.backgroundColor,href:a.getAttribute('href')};
  });
  const top=await measure();
  await page.locator('#header').evaluate(el=>el.classList.add('on-scroll'));
  const sticky=await measure();
  assert.ok(top.w>=44&&top.h===44);
  assert.deepEqual({...sticky,bg:top.bg},top,'sticky and top donate target and pill paint have the same geometry and href');
  assert.deepEqual([top.radius,top.top,top.bottom,top.bg,sticky.bg,sticky.href],['999px','5px','5px','rgba(0, 0, 0, 0)','rgb(69, 114, 41)','/4970020']);
  console.log(`PASS same-size sticky and top Donate pills ${width}px`);
 }finally{await context.close();}
}
async function footerLayout(browser,width){
 const context=await browser.newContext({viewport:{width,height:900}});
 const page=await context.newPage();
 try{
  await page.route('**/*',r=>r.abort());
  await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style>'+css+'</head><body class="cco_body home tc-home-v3-active">'+footerMarkup+'</body></html>');
  await page.addScriptTag({content:sharedNav});
  const data=await page.evaluate(()=>{
   const grid=document.querySelector('.tc-footer-grid'),bar=document.querySelector('.tc-footer-bottom');
   const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,r:r.right};};
   return {icons:[...grid.querySelectorAll('.cs-f-social-icons a')].map(a=>({glyph:getComputedStyle(a,'::before').fontSize,...rect(a)})),width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,grid:rect(grid),bar:rect(bar),cols:[...grid.children].map(rect),targets:[...grid.querySelectorAll('a'),...bar.querySelectorAll('a')].map(a=>({name:a.textContent||a.getAttribute('aria-label'),...rect(a)}))};
  });
  assert.equal(data.width,width);
  assert.equal(data.icons.length,3);
  assert.ok(data.icons.every(i=>i.glyph==='20px'&&i.w===44&&i.h===44),JSON.stringify(data.icons));
  assert.ok(data.scrollWidth<=width+1,JSON.stringify(data));
  assert.ok(Math.abs(data.grid.x-data.bar.x)<1 && Math.abs(data.grid.w-data.bar.w)<1,JSON.stringify(data));
  const [contact,explore,involved,social]=data.cols;
  if(width>960){
   assert.ok(data.cols.every(c=>Math.abs(c.y-contact.y)<2),JSON.stringify(data));
   assert.ok(contact.w>explore.w && contact.w>involved.w && contact.w>social.w,JSON.stringify(data));
  }else{
   assert.ok(explore.y>=contact.b&&Math.abs(explore.y-involved.y)<2&&social.y>=Math.max(explore.b,involved.b),JSON.stringify(data));
   assert.ok(data.targets.every(t=>t.h>=44&&t.w>=44),JSON.stringify(data));
  }
  console.log('PASS responsive footer '+width+'px');
 }finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox']});
 try {
  for(const width of widths){
   const {context,page,errors,requests}=await fixture(browser,width);
   try{
  for(const w of [320,390,768,1024])await stickyDonateGeometry(browser,w);
    await page.waitForFunction(()=>document.querySelector('#tc-home-v3')?.dataset.tcHydration==='ready');
    await page.waitForFunction(()=>document.querySelector('#event-track')?.getAttribute('aria-busy')!=='true');
    await layout(page,width);
    assert.equal(await page.locator('#tc-home-v3').count(),1);
    assert.equal(await page.evaluate(()=>window.originalRoot===document.querySelector('#tc-home-v3')&&window.originalForm===document.querySelector('#tc-home-v3 form')&&window.originalForm.querySelector('input').value==='Fixture'),true,'root or native form replaced');
    assert.equal(requests.length,1,'calendar request budget');
    const range=new URL(requests[0]).searchParams;
    assert.ok(range.has('startDate')&&range.has('endDate'),'calendar range parameters missing');
    const [start,end]=['startDate','endDate'].map(key=>new Date(range.get(key)));
    assert.ok(!isNaN(start)&&!isNaN(end),'calendar range parameters missing');
    assert.ok((end-start)/86400000>=89&&(end-start)/86400000<=93,'homepage calendar must cover three months');
    assert.equal(await page.locator('.hp-table > .hp-row .hp_subscribe').isVisible(),false);
    assert.equal(await page.locator('.gallery img[src]').count(),4);
    await page.locator('[data-go="1"]').click();
    assert.equal(await page.locator('.hero-slide').nth(1).isVisible(),true);
    await page.getByRole('button',{name:'Show more photos',exact:true}).click();
    assert.equal(await page.locator('.gallery img[src]').count(),8);
    await page.getByRole('button',{name:'Show fewer photos',exact:true}).click();
    assert.equal(await page.locator('.gallery > a:visible').count(),4);
    assert.deepEqual(errors,[]);
    console.log('PASS hydrated homepage '+width+'px');
   }finally{await context.close();}
  }
  for(const [width,height] of [[360,800],[390,844],[430,932],[360,460]]) await mobileHero(browser,width,height);
  for(const width of widths) await footerLayout(browser,width);
  const nojs=await fixture(browser,390,{js:false});
  try{await layout(nojs.page,390);assert.equal(await nojs.page.locator('#tc-home-v3 h1').isVisible(),true);assert.equal(await nojs.page.locator('.hp_subscribe form').isVisible(),true);assert.equal(nojs.requests.length,0);console.log('PASS JavaScript disabled: native hero and signup visible');}finally{await nojs.context.close();}
  const failed=await fixture(browser,390,{fail:true});
  try{await failed.page.waitForFunction(()=>document.querySelector('#tc-home-v3')?.dataset.tcHydration==='ready');await failed.page.waitForFunction(()=>document.querySelector('#event-track')?.getAttribute('aria-busy')!=='true');assert.equal(failed.requests.length,1);assert.equal(await failed.page.locator('#tc-home-v3 form').isVisible(),true);assert.equal(await failed.page.locator('.event-card-all').isVisible(),true);assert.deepEqual(failed.errors,[]);console.log('PASS calendar failure keeps events link and signup');}finally{await failed.context.close();}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
