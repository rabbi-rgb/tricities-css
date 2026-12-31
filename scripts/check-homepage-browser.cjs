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
const html=(script)=>'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;} .hp_subscribe input{box-sizing:border-box;} </style>'+css+'<style>'+heroGuard+'</style><script>'+guard+'</script></head><body class="cco_body home"><div id="BodyContainer"><div class="body_wrapper"><div class="hp-table"><div class="hp-row"><div class="hp_content_wrapper"><div class="widget_content">'+markup+'</div></div></div>'+nativeSource+'</div></div></div>'+ (script?'<script>window.originalRoot=document.querySelector("#tc-home-v3");window.originalForm=document.querySelector("form");window.originalForm.querySelector("input").value="Fixture";</script><script src="/homepage-v3.js" defer></script>':'')+'</body></html>';
async function fixture(browser,width,{js=true,fail=false,reducedMotion='reduce',noObserver=false,saveData=false,events=false,height=900,shortFeed=false}={}){
 const context=await browser.newContext({viewport:{width,height},javaScriptEnabled:js,reducedMotion});
 if(noObserver) await context.addInitScript(()=>{delete window.IntersectionObserver;});
 if(saveData) await context.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
 const page=await context.newPage(), errors=[], requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*', async route=>{
  const url=new URL(route.request().url());
  if(url.origin==='https://fixture.invalid'&&url.pathname==='/')return route.fulfill({contentType:'text/html',body:shortFeed?html(js).replace('<div class="hp-row hp-row-first">','<ul class="latest_photos"><li><a href="/new1"><img src="/new1.jpg"></a></li><li><a href="/new2"><img src="/new2.jpg"></a></li></ul><div class="hp-row hp-row-first">'):html(js)});
  if(url.origin==='https://fixture.invalid'&&url.pathname==='/homepage-v3.js')return route.fulfill({contentType:'application/javascript',body:source});
  if(url.pathname==='/templates/events.asp'){
   requests.push(url.href);
   const date=new Intl.DateTimeFormat('en-US',{timeZone:'America/Vancouver',weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(new Date());
   const body=events?'<div id="calendar"><div class="list_item"><div class="date">'+date+'</div>'+['Event one','Event two','Event three','Event four'].map(t=>'<div class="category_item"><div class="event_name">'+t+'</div></div>').join('')+'</div></div>':'';
   return route.fulfill({status:fail?503:200,contentType:'text/html',body});
  }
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
 assert.ok(result.heading.height>0&&result.heading.left>=-1&&result.heading.right<=width+1,'hero heading clips '+JSON.stringify(result));
 assert.ok(result.heroHeight>100&&result.heroHeight<1300,'unexpected hero height '+JSON.stringify(result));
}
async function checkMotion(browser,width){
 const {context,page,errors,requests}=await fixture(browser,width,{reducedMotion:'no-preference',events:true});
 try{
  await page.waitForSelector('#tc-home-v3.tc-v3-hero-running');
  const photo=page.locator('.hero-slide').first().locator('img');
  const initial=await page.locator('h1').boundingBox();
  assert.match(await photo.evaluate(e=>getComputedStyle(e).animationName),/tc-v3-photo-drift/);
  assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationIterationCount),'infinite');
  assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationDirection),'alternate');
  assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationDuration),width<768?'13s':'11s');
  const sample = () => photo.evaluate(e=>{const m=new DOMMatrix(getComputedStyle(e).transform),b=e.getBoundingClientRect(),h=e.closest('.hero').getBoundingClientRect();return {scale:m.a,x:m.e,covered:b.left<=h.left+1&&b.right>=h.right-1&&b.top<=h.top+1&&b.bottom>=h.bottom-1};});
  const first=await sample();
  await page.waitForTimeout(1800);
  const second=await sample();
  assert.ok(second.scale-first.scale>(width<768?.004:.008)&&second.x-first.x>(width<768?.4:2), 'hero motion too subtle after 1.8s '+JSON.stringify({first,second}));
  assert.ok(first.covered&&second.covered,'hero crop exposed an edge');
  await layout(page,width);
  const final=await page.locator('h1').boundingBox();
  assert.ok(Math.abs(initial.x-final.x)<1&&Math.abs(initial.y-final.y)<1,'hero text moved');
  const button=page.getByRole('button',{name:'Pause background motion'});
  assert.equal(await page.locator('.hero .tc-v3-motion-toggle').count(),0,'pause control must not appear on hero');
  assert.equal(await page.locator('#tc-home-v3 > .tc-v3-motion-settings .tc-v3-motion-toggle').count(),1);
  const bounds=await button.boundingBox();assert.ok(bounds.width>=44&&bounds.height>=44&&bounds.x>=0&&bounds.x+bounds.width<=width,'pause control size/overflow');
  await button.click();
  await page.evaluate(()=>window.scrollTo(0,0));
  assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
  // CSS animation pause is committed on the next animation frame. Wait for the actual
  // Animation.ready promise before measuring the frozen time, rather than loosening tolerance.
  await photo.evaluate(async e=>{await e.getAnimations()[0].ready;});
  await page.waitForFunction(()=>{const a=document.querySelector('.hero-slide img').getAnimations()[0];return a&&!a.pending&&a.playState==='paused';});
  const pausedTime=await photo.evaluate(e=>e.getAnimations()[0].currentTime);
  await page.waitForTimeout(350);
  assert.ok(Math.abs(await photo.evaluate(e=>e.getAnimations()[0].currentTime)-pausedTime)<2,'hero continued after pause');
  await page.locator('[data-go="2"]').click();
  const nextPhoto=page.locator('.hero-slide').nth(2).locator('img');
  assert.equal(await nextPhoto.evaluate(e=>getComputedStyle(e).animationPlayState),'paused','pause lost on slide change');
  await page.locator('[data-go="0"]').click();
  await page.getByRole('button',{name:'Resume background motion'}).click();
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.waitForSelector('#tc-home-v3.tc-v3-hero-running');
  assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationPlayState),'running');
  const groups=page.locator('#programs > .wrap');
  const card=page.locator('#programs .program').first();
  assert.equal(await groups.evaluate(e=>getComputedStyle(e).opacity),'1','content hidden before scroll');
  assert.equal(await card.evaluate(e=>getComputedStyle(e).opacity),'1','card hidden before scroll');
  await page.waitForFunction(()=>document.querySelector('#event-track')?.getAttribute('aria-busy')!=='true');
  assert.equal(await page.locator('.event-card').count(),5);
  await page.evaluate(()=>{
   window.revealStarts=0;
   window.visibleFade=null;
   window.cardStarts=0;
   document.querySelector('#programs').addEventListener('animationstart',e=>{
    if(e.animationName.startsWith('tc-v3-section-reveal')){
     if(e.target.matches('.program'))window.cardStarts++;
     if(e.target===document.querySelector('#programs > .wrap')){window.revealStarts++;setTimeout(()=>{const cs=getComputedStyle(e.target);window.visibleFade={opacity:Number(cs.opacity),y:new DOMMatrix(cs.transform).f};},105);}
    }
   });
   const card=document.querySelector('#programs > .wrap'),r=card.getBoundingClientRect();
   window.scrollTo({top:window.scrollY+r.top-window.innerHeight+r.height*.005,behavior:'instant'});
  });
  await page.waitForTimeout(230);
  assert.equal(await page.evaluate(()=>window.revealStarts),0,'card revealed too early');
  assert.equal(await card.evaluate(e=>getComputedStyle(e).opacity),'1','peeking card hidden');
  await page.evaluate(()=>document.querySelector('#programs > .wrap').scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>window.revealStarts===1);
  assert.equal(await page.evaluate(()=>window.cardStarts),0);
  assert.equal(await groups.evaluate(e=>getComputedStyle(e).animationDuration),'0.62s');
  await page.waitForFunction(()=>window.visibleFade!==null);
  const fade=await page.evaluate(()=>window.visibleFade);
  assert.ok(fade.opacity>.25&&fade.opacity<.85&&fade.y>2&&fade.y<10,'fade already finished before visitor sees it '+JSON.stringify(fade));
  await page.waitForFunction(()=>!document.querySelector('#tc-home-v3').classList.contains('tc-v3-hero-running'));
  assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationPlayState),'paused','off-screen hero is still animating');
  await card.focus();
  assert.equal(await card.evaluate(e=>getComputedStyle(e).opacity),'1','keyboard focus cannot be dimmed');
  await page.waitForFunction(()=>!document.querySelector('#programs > .wrap').classList.contains('tc-v3-revealing'));
  if(width===1280){
   await page.waitForFunction(()=>!document.querySelector('#programs > .wrap').classList.contains('tc-v3-revealing'));
   for(const selector of ['.program','.gallery a']){
    const tile=page.locator('#tc-home-v3 '+selector).first();
    await tile.hover();
    const img=tile.locator('img');
    assert.equal(await img.evaluate(e=>getComputedStyle(e).transitionDuration),'0.46s');
    await img.evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));
    assert.equal(await img.evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).a),1.025);
   }
  }
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.waitForSelector('#tc-home-v3.tc-v3-hero-running');
  assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationPlayState),'running','hero failed to resume');
  await page.evaluate(()=>document.querySelector('#programs > .wrap').scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForTimeout(1400);
  assert.equal(await page.evaluate(()=>window.revealStarts),1,'section animation repeated');
  assert.equal(await page.locator('.subscribe > .wrap').evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.locator('[data-go="1"]').click();
  assert.equal(await page.locator('.tc-jli-winter-slide img').evaluate(e=>getComputedStyle(e).animationName),'none','course graphic must remain still');
  await page.locator('[data-go="2"]').click();
  assert.match(await nextPhoto.evaluate(e=>getComputedStyle(e).animationName),/tc-v3-photo-drift/);
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await nextPhoto.evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await page.locator('.tc-v3-motion-toggle').isVisible(),false);
  assert.equal(await groups.evaluate(e=>getComputedStyle(e).opacity),'1');
  assert.equal(requests.length,1);
  assert.deepEqual(errors,[]);
  console.log('PASS continuous hero, pause/resume, section/card reveal, reduced motion '+width+'px');
 }finally{await context.close();}
}
async function checkEventReveal(browser){
 const {context,page,errors,requests}=await fixture(browser,1280,{reducedMotion:'no-preference',events:true,height:650});
 try{
  await page.waitForSelector('#tc-home-v3.tc-v3-hero-running');
  await page.waitForFunction(()=>document.querySelector('#event-track')?.getAttribute('aria-busy')!=='true');
  await page.evaluate(()=>{
   window.eventReveals=[];
   document.querySelector('#events').addEventListener('animationstart',e=>{
    if(e.animationName==='tc-v3-section-reveal'&&e.target.matches('#events > .wrap'))window.eventReveals.push({delay:getComputedStyle(e.target).animationDelay,duration:getComputedStyle(e.target).animationDuration});
   });
   document.querySelector('#event-track').scrollIntoView({block:'center',behavior:'instant'});
  });
  await page.waitForFunction(()=>window.eventReveals.length===1);
  const delays=await page.evaluate(()=>window.eventReveals);
  assert.deepEqual(delays,[{delay:'0s',duration:'0.62s'}]);
  assert.ok(await page.locator('#events .event-card').evaluateAll(cards=>cards.every(c=>getComputedStyle(c).animationName==='none')));
  await layout(page,1280);
  assert.equal(requests.length,1);assert.deepEqual(errors,[]);
  console.log('PASS single events section reveal from below the fold');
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
    await page.waitForFunction(()=>document.querySelector('#tc-home-v3')?.dataset.tcHydration==='ready');
    await page.waitForFunction(()=>document.querySelector('#event-track')?.getAttribute('aria-busy')!=='true');
    await layout(page,width);
    assert.equal(await page.locator('#tc-home-v3').count(),1);
    assert.equal(await page.getByText('Get weekly events and community news in your inbox.', {exact:true}).count(),1);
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
    assert.deepEqual(await page.locator('.hero-controls .dot').evaluateAll(dots=>dots.map(dot=>dot.getAttribute('aria-label'))),['Welcome','The Missing Piece','Shabbat Morning Service','Hebrew School']);
    assert.equal(await page.getByRole('heading',{name:'The Missing Piece',exact:true}).isVisible(),true);
    assert.equal(await page.locator('.tc-jli-winter-slide a').getAttribute('href'),'/TMP');
    const course=await page.locator('.tc-jli-winter-slide').evaluate(e=>{const image=e.querySelector('img'), c=e.querySelector('.pill').getBoundingClientRect(),h=e.getBoundingClientRect(),dots=e.parentElement.querySelector('.hero-controls').getBoundingClientRect();return {tint:getComputedStyle(e,'::after').backgroundImage,shadow:getComputedStyle(e.querySelector('.hero-copy')).textShadow,cover:getComputedStyle(image).objectFit,imgW:image.getBoundingClientRect().width,heroW:h.width,imgH:image.getBoundingClientRect().height,heroH:h.height,gap:dots.top-c.bottom,ctaHeight:c.height};});
    assert.match(course.tint,/rgba\(9, 36, 70, 0\.59\)/);
    assert.match(course.shadow,/rgba\(4, 21, 44, 0\.85\)/);
    assert.ok(course.cover==='cover'&&course.imgW===course.heroW&&course.imgH===course.heroH&&course.gap>=8&&course.ctaHeight>=44,JSON.stringify(course));
    await page.getByRole('button',{name:'Show more photos',exact:true}).click();
    assert.equal(await page.locator('.gallery img[src]').count(),8);
    await page.getByRole('button',{name:'Show fewer photos',exact:true}).click();
    assert.equal(await page.locator('.gallery > a:visible').count(),4);
    assert.deepEqual(errors,[]);
    console.log('PASS hydrated homepage '+width+'px');
   }finally{await context.close();}
  }
  for(const width of [320,390,1280]) await checkMotion(browser,width);
  await checkEventReveal(browser);
  for(const width of [390,1280]){
   const {page,context}=await fixture(browser,width,{shortFeed:true});
   await page.waitForSelector('#tc-home-v3.tc-home-hydrated');
   const photos=await page.locator('.gallery > a:visible img').evaluateAll(imgs=>imgs.map(i=>i.src));
   assert.equal(photos.length,4);
   assert.equal(new Set(photos).size,4);
   assert.deepEqual(photos.slice(0,2).map(x=>new URL(x).pathname),['/new1.jpg','/new2.jpg']);
   assert.equal(await page.locator('.gallery img[src]').count(),4);
   await page.evaluate(()=>document.querySelector('.latest_photos').insertAdjacentHTML('beforeend','<li><a href="/late3"><img src="/late3.jpg"></a></li><li><a href="/late4"><img src="/late4.jpg"></a></li>'));
   await page.waitForSelector('.gallery a[href$="/late4"] img[src="/late4.jpg"]');
   assert.equal(await page.locator('.gallery img[src]').count(),4);
   await context.close();
   console.log('PASS short photo feed '+width);
  }
  const missing=await fixture(browser,390,{reducedMotion:'no-preference',noObserver:true});
  try{await missing.page.waitForSelector('#tc-home-v3.tc-home-hydrated'); assert.equal(await missing.page.locator('.tc-v3-motion-toggle').count(),0); assert.equal(await missing.page.locator('#programs > .wrap').evaluate(e=>getComputedStyle(e).opacity),'1'); assert.deepEqual(missing.errors,[]); console.log('PASS unsupported IntersectionObserver stays visible');}finally{await missing.context.close();}
  const saver=await fixture(browser,390,{reducedMotion:'no-preference',saveData:true});
  try{await saver.page.waitForSelector('#tc-home-v3.tc-home-hydrated');assert.equal(await saver.page.locator('.tc-v3-motion-toggle').count(),0);assert.equal(await saver.page.locator('.hero-slide img').first().evaluate(e=>getComputedStyle(e).animationName),'none');assert.deepEqual(saver.errors,[]);console.log('PASS data saver stays static');}finally{await saver.context.close();}
  for(const width of widths) await footerLayout(browser,width);
  const nojs=await fixture(browser,390,{js:false});
  try{await layout(nojs.page,390);assert.equal(await nojs.page.locator('#tc-home-v3 h1').isVisible(),true);assert.equal(await nojs.page.locator('.hp_subscribe form').isVisible(),true);assert.equal(nojs.requests.length,0);console.log('PASS JavaScript disabled: native hero and signup visible');}finally{await nojs.context.close();}
  const failed=await fixture(browser,390,{fail:true});
  try{await failed.page.waitForFunction(()=>document.querySelector('#tc-home-v3')?.dataset.tcHydration==='ready');await failed.page.waitForFunction(()=>document.querySelector('#event-track')?.getAttribute('aria-busy')!=='true');assert.equal(failed.requests.length,1);assert.equal(await failed.page.locator('#tc-home-v3 form').isVisible(),true);assert.equal(await failed.page.locator('.event-card-all').isVisible(),true);assert.deepEqual(failed.errors,[]);console.log('PASS calendar failure keeps events link and signup');}finally{await failed.context.close();}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
