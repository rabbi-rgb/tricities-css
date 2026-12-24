/* Real Chromium CSS regression on captured, public navigation markup. Vendor menu
 * display and selection signals are simulated, not a test of vendor event code. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const read=p=>fs.readFileSync(p,'utf8');
const shared=read('deployment/chabadone-header.html').match(/site-shared-design-[a-f0-9]+\.css/)[0];
const css=['site-shell.css',shared].map(p=>'<style>'+read(p)+'</style>').join('');
const fixture=(read('tests/fixtures/shabbat-menu-nav.html')+read('tests/fixtures/programs-nav.html')).replace(/ onmouse(?:over|out)="[^"]*"/g,'');
const shabbatSel='td.co_menu_item[aid="6488377"]';
const expected=['7769685','7769691','7769692','7425496','7769693','7769694','7769695','7769696','7769698','7769712','7769714','7769710','7769707','7769701','7769703'];
const markup='<!doctype html><html><head><base href="https://www.jewishtricities.com/"><style>body{margin:0}#header{position:relative;width:100%;height:80px} #co_menu_container{position:relative;margin-left:auto;margin-right:164px;width:max-content} #tabContentMain td.co_menu_item{position:relative;height:56px;width:120px} .co_menu_content{position:absolute;top:100%;left:0}.co_submenu_container{position:relative}.menu_child{display:none}.menu_child table{position:absolute}.menu_child.selected:not(.empty){display:block;position:absolute}.co_column a.item{display:block}.menu_child.empty{display:none!important}</style>'+css+'</head><body class="cco_body sites-article"><div id="header"><div id="co_menu_container"><table><tbody><tr id="tabContentMain">'+fixture+'</tr></tbody></table></div></div><script>'+read('site-shared-navigation.js')+'</script></body></html>';
const sel='td.co_menu_item[aid="7769683"]';
const welcome='<td class="co_menu_item" aid="5827405"><span class="parent"><a class="parent" href="/templates/articlecco_cdo/aid/5827405/jewish/Welcome.htm">Welcome</a></span></td>';
const candleFeed='<div class="hp-table"><div class="candlelighting"><div class="candlelighting_content"><div class="section_subheading">Tri-Cities, British Columbia, Canada</div><div class="times_wrapper"><div><small class="when_to_light">Light Candles at</small><a href="/calendar/candlelighting.htm"><span class="bold large">4:59 PM</span> - Friday, December 25</a></div><div><small class="when_to_light">Shabbat Ends</small><a href="/calendar/candlelighting.htm"><span class="bold large">6:13 PM</span> - Shabbat, December 26</a></div></div></div></div></div>';
const mobileMarkup=(styles=css,feed=candleFeed)=>`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=auto"><meta name="theme-color" content="#ffffff"><base href="https://www.jewishtricities.com/"><style>body{margin:0} .site-nav-wrapper{display:none} .cs-mobile-menu-open{display:block;margin-inline-start:auto} main{height:2000px}</style>${styles}</head><body class="cco_body"><div id="header"><div class="header-wrapper"><button type="button" class="cs-mobile-menu-open js-mobile-menu-open">Open menu</button><div class="site-nav-wrapper"><div id="co_menu_container_wrapper"><div id="co_menu_container"><table><tbody><tr id="tabContentMain">${welcome}${fixture}<td class="co_menu_item donate_link"><span class="parent"><a class="parent" href="/4970020">Donate</a></span></td></tr></tbody></table></div></div><div class="mobile-menu-bottom-links"><a href="/5827405">About</a><a href="/search">Search</a><a href="/tools/feedback.asp">Contact</a></div></div></div></div><main><button>Outside drawer</button>${feed}</main><script>document.querySelector('.js-mobile-menu-open').addEventListener('click',()=>document.body.classList.add('menu-open'))</script><script>${read('site-shared-navigation.js')}</script></body></html>`;
async function checkMobileDonate(browser,width){
 const page=await browser.newPage({viewport:{width,height:900},isMobile:true,hasTouch:true});
 try{
  await page.route('**/*',r=>r.abort());
  for(const [template,body,extra,style] of [
   ['article','sites-article','<article><h1>Welcome</h1></article>',css],
   ['calendar','home','<div class="hp-table"><h1>Calendar</h1></div>',css],
   ['photo gallery','sites-article','<div id="photos"></div>',css],
   ['Chai','sites-article','<div class="tc-chai"><form id="5995797"></form></div>',css],
   ['event registration','sites-article','<form id="RegisterBody"></form>',css],
   ['legacy registration/receipt','sites-article','<form id="RegisterSinglePage"></form>',['site-shell.css','site-polish-bundle.4e48c0370e624e0d.css','site-theme.css'].map(f=>'<style>'+read(f)+'</style>').join('')],
  ]){
   await page.setContent(mobileMarkup(style,extra).replace('<body class="cco_body">',`<body class="cco_body ${body}">`));
   const gift=page.locator('#header a.tc-mobile-gift');
   const measure=()=>gift.evaluate(e=>{
    const {width,height}=e.getBoundingClientRect(),p=getComputedStyle(e,'::before');
    return [width,height,p.top,p.bottom,p.borderRadius,p.backgroundColor,e.getAttribute('href')];
   });
   const top=await measure();
   await page.locator('#header').evaluate(e=>e.classList.add('on-scroll'));
   assert.deepEqual(await measure(),top,`${template} ${width}px: same Donate before and during sticky state`);
   assert.ok(top[0]>=44);
   assert.deepEqual(top.slice(1),[44,'5px','5px','999px','rgb(69, 114, 41)','https://www.jewishtricities.com/4970020'],`${template} ${width}px: green 34px pill in a 44px target`);
  }
  console.log(`Mobile Donate top/sticky passed for 6 template variants at ${width}px`);
 }finally{await page.close()}
}
async function checkMobileDrawer(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
 try{
  await page.route('**/*',r=>r.abort());
  await page.setContent(mobileMarkup());
  const opener=page.getByRole('button',{name:'Open menu'}), drawer=page.getByRole('dialog',{name:'Site menu'});
  const viewportMeta=page.locator('meta[name="viewport"]'), theme=page.locator('meta[name="theme-color"]');
  const viewportValues=()=>viewportMeta.evaluateAll(es=>es.map(e=>e.content));
  const initialViewport=await viewportValues();
  const pageColors=()=>page.evaluate(()=>[getComputedStyle(document.documentElement).backgroundColor,getComputedStyle(document.body).backgroundColor]);
  const originalColors=await pageColors();
  const polish=width<=700;
  assert.equal(await opener.evaluate(e=>getComputedStyle(e).webkitTapHighlightColor),'rgba(0, 0, 0, 0)','opening tap must not paint a square beneath the new close button');
  await opener.tap();
  assert.ok(await drawer.isVisible(),'the real button opened the custom modal');
  assert.ok(!await page.locator('body').evaluate(e=>e.classList.contains('menu-open')),'vendor click did not also open a second drawer');
  const close=drawer.getByRole('button',{name:'Close menu'});
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Close menu');
  {
   assert.equal(await close.evaluate(e=>getComputedStyle(e).outlineStyle),'none','tap and native focus do not show a white ring');
   assert.equal(await close.evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
   assert.deepEqual(await theme.evaluateAll(es=>es.map(e=>e.content)),['#ffffff'],'opening the drawer does not force a browser tint');
   assert.deepEqual(await viewportValues(),['width=device-width,initial-scale=1,viewport-fit=cover','width=device-width,initial-scale=1,viewport-fit=cover'],'all native viewport tags agree while open');
   assert.deepEqual(await drawer.evaluate(e=>{
    const backdrop=getComputedStyle(e,'::backdrop');
    const panel=getComputedStyle(e.querySelector('.tc-drawer-panel'));
    return [getComputedStyle(e).backgroundColor,backdrop.backgroundColor,backdrop.backdropFilter||backdrop.webkitBackdropFilter,
     backdrop.animationName,backdrop.animationDuration,panel.animationName,panel.animationDuration,
     panel.borderTopLeftRadius,panel.borderBottomLeftRadius,panel.borderTopRightRadius,panel.borderBottomRightRadius,panel.boxShadow];
   }),polish?['rgba(0, 0, 0, 0)','rgba(8, 28, 32, 0.65)','blur(6px)','tc-drawer-fade-in','0.25s','tc-drawer-slide-in','0.25s','16px','16px','0px','0px','rgba(0, 0, 0, 0.35) -8px 0px 28px 0px']:
   ['rgba(0, 0, 0, 0)','rgba(0, 0, 0, 0)','none','none','0s','none','0s','0px','0px','0px','0px','none'],'frost, motion, shadow and left corners apply only at 700px and below');
   assert.deepEqual(await pageColors(),originalColors,'page colors stay unchanged with menu open');
   const r=await drawer.boundingBox();assert.ok(r.x===0&&r.y===0&&Math.abs(width-r.width)<2&&Math.abs(height-r.height)<2);
  }
  const expectedLinks=await page.locator('#tabContentMain > td.co_menu_item:not(.donate_link)').evaluateAll(groups=>groups.flatMap(g=>{
   const tuple=a=>[a.textContent.trim().replace(/\s+/g,' '),a.getAttribute('href')];
   const out=[tuple(g.querySelector('span.parent a.parent'))];
   const entries=[...g.querySelectorAll('.column_wrapper > .co_column > a.item')];
   if(g.getAttribute('aid')==='7769683')entries.push(...entries.splice(entries.findIndex(a=>a.dataset.aid==='7425496'),1));
   for(const a of entries){
    out.push(tuple(a));
    const nest=document.getElementById(a.id.replace('menu_item','menu_child'));
    if(nest)for(const n of nest.querySelectorAll('a.child_item[href]:not([href=""])'))if(!n.getAttribute('href').includes('/templates/photogallery_cdo/'))out.push(tuple(n));
   }
   return out;
  }));
  assert.deepEqual(await drawer.locator('.tc-drawer-main a').evaluateAll(as=>as.map(a=>[a.textContent,a.getAttribute('href')])),expectedLinks,'same native destinations, only the requested mobile item moves');
  for(const heading of ['Shabbat & Synagogue','Children & Youth','Programs']){
   const toggle=drawer.getByRole('button',{name:`Expand ${heading} submenu`,exact:true});
   assert.equal(await toggle.getAttribute('aria-expanded'),'false');
   const parent=drawer.getByRole('link',{name:heading,exact:true});
   const titleColors=()=>parent.evaluate(e=>[getComputedStyle(e).color,getComputedStyle(e).webkitTextFillColor]);
   const white=['rgb(255, 255, 255)','rgb(255, 255, 255)'];
   assert.ok(await parent.isVisible(),'parent is a separate usable link');
   assert.deepEqual(await titleColors(),white);
   await toggle.tap();
   const collapse=drawer.getByRole('button',{name:`Collapse ${heading} submenu`,exact:true});
   const controls=await collapse.getAttribute('aria-controls');
   assert.equal(await collapse.getAttribute('aria-expanded'),'true');
   assert.ok(await drawer.locator('#'+controls).isVisible());
   const cream=['rgb(243, 227, 188)','rgb(243, 227, 188)'];
   assert.deepEqual(await titleColors(),polish?cream:white,'only an expanded title turns cream on narrow phones');
   if(heading!=='Programs'){
    await collapse.tap();assert.ok(!await drawer.locator('#'+controls).isVisible());
    assert.deepEqual(await titleColors(),white,'collapsed title returns to white');
    await toggle.tap();
   }
  }
  const programsList=drawer.locator('.tc-drawer-group');
  assert.deepEqual(await programsList.allTextContents(),['Jewish Living','Lifecycle','Community & Care']);
  const tea=drawer.getByRole('link',{name:'Torah and Tea',exact:true});
  assert.equal(await tea.evaluate(a=>a.closest('ul').parentNode.firstElementChild.textContent),'Upcoming Events');
  const order=()=>tea.evaluate(a=>a.closest('.tc-drawer-list').classList.contains('tc-drawer-programs-tail'));
  assert.equal(await order(),true);
  if(width===700){
   await page.setViewportSize({width:701,height});
   assert.equal(await order(),true,'same custom drawer order remains through the portrait breakpoint');
   await page.setViewportSize({width,height});
   assert.equal(await order(),true,'phone-only reorder is restored across the breakpoint');
  }
  assert.ok((await tea.boundingBox()).x>(await drawer.getByRole('link',{name:'Upcoming Events',exact:true}).boundingBox()).x,'nested destination visibly indented');
  const quick=drawer.locator('.tc-drawer-utilities a:visible');
  assert.deepEqual(await quick.evaluateAll(as=>as.map(a=>a.getAttribute('href'))),polish?['/search','/tools/feedback.asp']:['/5827405','/search','/tools/feedback.asp']);
  assert.equal(await drawer.getByText('This Shabbat',{exact:true}).count(),0,'no Shabbat card, even when a native candle widget is present');
  assert.equal(await page.locator('.candlelighting').count(),1,'native candle widget is not removed');
  if(polish){
   assert.equal(await drawer.locator('.tc-drawer-title').innerText(),'Tri-Cities Chabad');
   assert.ok(Math.abs((await drawer.locator('.tc-drawer-panel').boundingBox()).width-width*.88)<1);
   for(const p of await drawer.locator('.tc-drawer-parent').all())assert.ok((await p.boundingBox()).height>=60);
  }
  for(const a of await drawer.locator('.tc-drawer-children a:visible').all()){
   assert.equal(await a.evaluate(e=>getComputedStyle(e).minHeight),'46px','only submenu targets get the 46px floor');
  }
  assert.equal(await drawer.getByRole('link',{name:'Donate',exact:true}).getAttribute('href'),'/4970020');
  // Returning from 701px can restart the phone-only animation. Measure at rest.
  await page.waitForFunction(()=>!document.querySelector('.tc-drawer-panel').getAnimations().some(a=>a.playState==='running'));
  async function measure(){return drawer.evaluate(d=>{
   const rect=e=>e.getBoundingClientRect().toJSON();
   const s=d.querySelector('.tc-drawer-scroll'),t=d.querySelector('.tc-drawer-top'),b=d.querySelector('.tc-drawer-bottom');
   const bars=[t,s,b].map(rect), hit=(e)=>{const r=rect(e);return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
   const actions=[...d.querySelectorAll('a,button')].filter(a=>a.getClientRects().length);
   return {bars,scroll:s.scrollTop,full:s.scrollHeight-s.clientHeight,viewport:window.innerHeight,width:window.innerWidth,
     bottom:[...b.querySelectorAll('a')].filter(e=>e.getClientRects().length).map(e=>({hit:hit(e),rect:rect(e)})),closeHit:hit(t.querySelector('button')),
     small:actions.filter(x=>rect(x).height<44||rect(x).width<44).map(x=>x.textContent),overflow:s.scrollWidth>s.clientWidth};
  });}
  const start=await measure();
  assert.ok(start.full>0);
  for(const y of [Math.ceil(start.full/2),start.full]){
   await drawer.locator('.tc-drawer-scroll').evaluate((e,y)=>{e.scrollTop=y},y);
   const m=await measure();
   assert.equal(m.scroll,y);
   assert.deepEqual(m.bars,start.bars,'top and bottom stay put while the center actually scrolls');
   assert.ok(m.bars[0].bottom<=m.bars[1].top && m.bars[1].bottom<=m.bars[2].top,'three non-overlapping rows');
   assert.ok(Math.abs(m.bars[2].bottom-m.viewport)<2,'footer occupies the actual viewport bottom');
   assert.ok(!m.overflow&&m.closeHit&&m.bottom.every(x=>x.hit),'no clipping or lost targets');
   assert.ok(m.bottom[0].rect.bottom<=m.bottom[1].rect.top,'Donate and quick links occupy separate tap areas');
   assert.deepEqual(m.small,[],'all visible drawer controls at least 44 by 44');
  }
  const last=drawer.getByRole('link',{name:'Contact',exact:true});
  await last.focus(); await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Close menu');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Contact');
  await page.keyboard.press('Escape');
  await drawer.waitFor({state:'hidden'});
  await page.waitForFunction(()=>document.activeElement.matches('.js-mobile-menu-open')&&!document.documentElement.classList.contains('tc-mobile-drawer-open'));
  assert.deepEqual(await viewportValues(),initialViewport,'Escape restores the exact viewport metadata');
  assert.deepEqual(await theme.evaluateAll(es=>es.map(e=>e.content)),['#ffffff'],'original theme restored');
  {
   await opener.focus();
   assert.equal(await opener.evaluate(e=>e.matches(':focus-visible') && getComputedStyle(e).outlineStyle!=='none'),true,'hamburger still has a visible keyboard focus outline');
   await page.keyboard.press('Enter'); await drawer.waitFor({state:'visible'});
   assert.equal(await close.evaluate(e=>getComputedStyle(e).outlineStyle),'solid','keyboard opening keeps a visible close outline');
   await page.keyboard.press('Escape'); await drawer.waitFor({state:'hidden'});
  }
  if(polish){
   await page.emulateMedia({reducedMotion:'reduce'});
   await opener.tap();
   assert.deepEqual(await drawer.evaluate(e=>{
    const b=getComputedStyle(e,'::backdrop'),p=getComputedStyle(e.querySelector('.tc-drawer-panel'));
    return [b.animationName,p.animationName,b.backgroundColor,b.backdropFilter||b.webkitBackdropFilter];
   }),['none','none','rgba(8, 28, 32, 0.65)','blur(6px)'],'reduced motion keeps frost but skips the slide and fade');
  }else await opener.tap();
  await close.tap(); await drawer.waitFor({state:'hidden'});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.getByRole('button',{name:'Outside drawer'}).evaluate(e=>{
   e.style.cssText='position:fixed;left:0;top:45%;width:45px;height:10vh';
   e.addEventListener('click',()=>{e.dataset.activated='true'});
  });
  await opener.tap(); await page.touchscreen.tap(10,height/2); await drawer.waitFor({state:'hidden'});
  assert.equal(await page.getByRole('button',{name:'Outside drawer'}).getAttribute('data-activated'),null,'tap to dismiss must not click through');
  await opener.tap(); await page.setViewportSize({width:1280,height}); await drawer.waitFor({state:'hidden'});
  await page.setViewportSize({width,height});
  // Moved/added CMS links stay accessible without misleading group labels.
  await page.locator('td[aid="7769683"] .column_wrapper > .co_column').evaluate(column=>column.append(column.querySelector(':scope > a.item')));
  await opener.tap(); await drawer.getByRole('button',{name:'Expand Programs submenu'}).tap();
  assert.equal(await programsList.count(),0);
  assert.ok(await drawer.getByRole('link',{name:'Mezuzah',exact:true}).isVisible());
  await page.setContent(mobileMarkup(''));
  await opener.tap();
  assert.ok(!await drawer.isVisible(),'missing CSS keeps native menu usable');
  assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('menu-open')));
  console.log('Mobile drawer fixture passed at '+width+'×'+height);
 }finally{await page.close()}
}

(async()=>{
 const mobileOnlyWebKit=process.env.TC_MENU_WEBKIT==='1';
 const browser=mobileOnlyWebKit ? await webkit.launch() : await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,args:['--no-sandbox']}:{});
 try{
  for(const width of [320,390,700,701,820,1024])await checkMobileDonate(browser,width);
  if(!mobileOnlyWebKit)for(const width of [320,390,768,820,1024,1025,1280,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   await page.route('**/*',route=>route.abort());
   await page.setContent(markup);
   const group=page.locator(sel), panel=group.locator('.co_submenu_container'), column=group.locator('.column_wrapper > .co_column');
   assert.deepEqual(await column.locator(':scope > a.item').evaluateAll(as=>as.map(a=>a.dataset.aid)),expected);
   assert.equal(await panel.evaluate(e=>getComputedStyle(e).display),'none','closed vendor display');
   if(width<=1024){
    assert.equal(await column.evaluate(e=>getComputedStyle(e).display)==='grid',false,'desktop grid not active on mobile');
    assert.notEqual(await column.evaluate(e=>getComputedStyle(e,'::before').content),'"Jewish Living"');
    // Simulate the vendor opening the mobile panel; the native destinations
    // must remain exposed by the existing mobile adaptation.
    for(const [aid,child] of [['6488377','7198842'],['6338510','6326570'],['7769683','7605692']]){
     const mobile=page.locator(`td.co_menu_item[aid="${aid}"] .co_submenu_container`);
     await mobile.evaluate(e=>{e.style.display='block';e.style.clip='auto';e.style.opacity='1'});
     const mobileLink=mobile.locator(`.tc-subpages a:is([href*="/aid/${child}/"],[href$="?aid=${child}"])`);
     assert.ok(await mobileLink.isVisible(),`mobile link ${child} visible at ${width}px`);
     await mobile.evaluate(e=>e.style.display='none');
    }
   }else{
    await panel.evaluate(e=>{e.style.display='block';e.style.clip='auto';e.style.opacity='1'});
    const result=await group.evaluate(g=>{
      const p=g.querySelector('.co_submenu_container'),c=p.querySelector('.column_wrapper > .co_column'),w=c.parentElement;
      const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}};
      return {panel:rect(p),parent:rect(g),heads:[getComputedStyle(c,'::before').content,getComputedStyle(c,'::after').content,getComputedStyle(w,'::before').content],links:[...c.querySelectorAll(':scope > a.item')].map(a=>({rect:rect(a),text:rect(a.querySelector('span')),white:getComputedStyle(a.querySelector('span')).whiteSpace})),grid:getComputedStyle(c).gridTemplateColumns};
    });
    assert.deepEqual(result.heads,['"Jewish Living"','"Lifecycle"','"Community & Care"']);
    assert.ok(result.panel.left>=0 && result.panel.right<=width+1,JSON.stringify(result.panel));
    assert.ok(Math.abs(result.panel.right-result.parent.right)<3,'right aligned '+JSON.stringify(result));
    assert.equal(result.grid.split(' ').length,3);
    for(const link of result.links){assert.equal(link.white,'normal');assert.ok(link.text.left>=link.rect.left-1&&link.text.right<=link.rect.right+1,'link text clipped');}
    assert.equal(result.links[0].rect.left,result.links[3].rect.left);
    assert.equal(result.links[4].rect.left,result.links[8].rect.left);
    assert.equal(result.links[9].rect.left,result.links[14].rect.left);
    const careGaps=result.links.slice(9).slice(1).map((link,i)=>link.rect.top-result.links[i+9].rect.top);
    assert.ok(careGaps.every(gap=>Math.abs(gap-careGaps[0])<1),'Community & Care row rhythm: '+careGaps);
    const fly=group.locator('#menu_child5-4');
    await fly.evaluate(e=>e.classList.add('selected'));
    const fr=await fly.boundingBox();
    assert.ok(fr&&fr.x>=0&&fr.x+fr.width<=result.panel.left+2,'left flyout fits '+JSON.stringify({fr,panel:result.panel}));
    await fly.evaluate(e=>e.classList.remove('selected'));
    // Real mouse hover must expose the native flyout even if the platform
    // does not mark it selected after a folder reorder.
    const event=column.locator('a.item[data-aid="7425496"]');
    await event.hover();
    assert.equal(await fly.evaluate(e=>getComputedStyle(e).visibility),'visible','pointer flyout visible');
    const hoverRect=await fly.boundingBox(), eventRect=await event.boundingBox();
    assert.ok(hoverRect&&hoverRect.x>=0&&hoverRect.x+hoverRect.width<=result.panel.left+2,'pointer flyout left');
    const nestedRect=await fly.locator('a.child_item').boundingBox();
    assert.ok(nestedRect&&hoverRect.height>=40&&nestedRect.y>=hoverRect.y&&nestedRect.y+nestedRect.height<=hoverRect.y+hoverRect.height+1,'native table remains inside visible flyout background');
    assert.ok(hoverRect.y<eventRect.y+eventRect.height&&hoverRect.y+hoverRect.height>eventRect.y,'flyout aligns to event');
    const crossingY=Math.round(Math.max(hoverRect.y,eventRect.y)+8);
    await page.mouse.move(eventRect.x+2,crossingY);
    await page.mouse.move(Math.round(hoverRect.x+hoverRect.width-2),crossingY,{steps:8});
    assert.equal(await fly.evaluate(e=>getComputedStyle(e).visibility),'visible','pointer can cross into flyout');
    await page.mouse.move(10,700);
    await panel.evaluate(e=>e.style.display='none');
    const parent=group.locator('span.parent a.parent');
    await parent.focus();await parent.press('ArrowDown');
    assert.equal(await panel.evaluate(e=>getComputedStyle(e).display),'block');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.aid),expected[0]);
    assert.ok(await group.locator('.tc-subpages').isVisible());
    await page.keyboard.press('Escape');
    assert.ok(await group.evaluate(e=>e.classList.contains('tc-key-closed')));
    assert.equal(await group.locator('.co_menu_content').evaluate(e=>getComputedStyle(e).display),'none');
    // Vendor's selected Hebrew School flyout must contain all six links
    // in flow and start beside the parent, not below it.
    const youth=page.locator('td.co_menu_item[aid="6338510"]'),yp=youth.locator('.co_submenu_container'),yf=youth.locator('#menu_child3-1');
    await yp.evaluate(e=>{e.style.display='block';e.style.clip='auto';e.style.opacity='1'});
    await yf.evaluate(e=>e.classList.add('selected'));
    const ypr=await yp.boundingBox(),yfr=await yf.boundingBox();
    assert.ok(ypr&&yfr&&Math.abs(yfr.y-ypr.y)<=3,'Hebrew School flyout top aligned');
    const ylinks=await yf.locator('a.child_item').all();
    // Captured CMS preview includes Register in addition to the six public links.
    assert.deepEqual(await yf.locator('a.child_item').evaluateAll(as=>as.map(a=>a.dataset.aid)),['7433287','6326572','6326568','6326569','6326570','6326571','6458566']);
    for(const l of ylinks){const b=await l.boundingBox();assert.ok(b&&b.y>=yfr.y&&b.y+b.height<=yfr.y+yfr.height+1,'Hebrew School link within white panel');}
    await yp.evaluate(e=>e.style.display='none');
    const shabbat=page.locator(shabbatSel), sp=shabbat.locator('.co_submenu_container');
    const trigger=shabbat.locator('a.item[data-aid="6488376"]'), sf=shabbat.locator('#menu_child2-2');
    const sponsor=sf.locator('a.child_item');
    await sp.evaluate(e=>{e.style.display='block';e.style.clip='auto';e.style.opacity='1'});
    assert.equal(await sponsor.getAttribute('href'),'/templates/articlecco_cdo/aid/7198842/jewish/Kiddush-Sponsor.htm');
    assert.ok(!(await sf.isVisible()),'Kiddush Sponsor flyout must not show before hover');
    await trigger.hover();
    assert.ok(!(await sf.evaluate(e=>e.classList.contains('selected'))),'fixture did not apply native selection');
    assert.ok(await sponsor.isVisible(),'pointer-only fallback opens the native Shabbat flyout');
    const [sb,tb,fb]=await Promise.all([sp.boundingBox(),trigger.boundingBox(),sf.boundingBox()]);
    assert.ok(sb.width>=260&&ypr.width>=260&&Math.abs(sb.width-ypr.width)<4,'small menus use the same width: '+JSON.stringify({sb,ypr}));
    assert.ok(fb.x>=sb.x+sb.width-2&&fb.x+fb.width<=width+1,'Shabbat flyout fits on the right: '+JSON.stringify({sb,fb,width}));
    const y=Math.round(Math.max(tb.y,fb.y)+9);
    await page.mouse.move(tb.x+tb.width-2,y);
    await page.mouse.move(fb.x+12,y,{steps:9});
    assert.ok(await sponsor.isVisible(),'Shabbat flyout stays open across the pointer gap');
    await page.mouse.move(10,700);
    assert.ok(!(await sponsor.isVisible()),'Shabbat flyout closes after leaving');
    await sp.evaluate(e=>e.style.display='none');
    const shabbatTab=shabbat.locator('span.parent a.parent');
    await shabbatTab.focus(); await shabbatTab.press('ArrowDown');
    await page.keyboard.press('Tab');await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'Kiddush Sponsor');
    await page.keyboard.press('Escape');
    assert.equal(await shabbat.locator('.co_menu_content').evaluate(e=>getComputedStyle(e).display),'none');
    // Stale menu order must not acquire grid treatment.
    await column.evaluate(e=>{const a=e.querySelector(':scope > a.item[data-aid="7425496"]');e.append(a)});
    assert.notEqual(await column.evaluate(e=>getComputedStyle(e,'::before').content),'"Jewish Living"');
   }
   console.log('Menu fixture passed at '+width+'px');
   await page.close();
  }
  for(const [width,height] of [[320,568],[360,800],[390,844],[430,932],[360,460],[700,800],[701,800],[768,390],[768,900],[820,1180],[844,390],[932,430],[1024,768]])await checkMobileDrawer(browser,width,height);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
