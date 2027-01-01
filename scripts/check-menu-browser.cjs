/* Real Chromium CSS regression on captured, public navigation markup. Vendor menu
 * display and selection signals are simulated, not a test of vendor event code. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const read=p=>fs.readFileSync(p,'utf8');
const shared=read('deployment/chabadone-header.html').match(/site-shared-design-[a-f0-9]+\.css/)[0];
const css=['site-shell.css',shared].map(p=>'<style>'+read(p)+'</style>').join('');
const fixture=read('tests/fixtures/programs-nav.html').replace(/ onmouse(?:over|out)="[^"]*"/g,'');
const expected=['7769685','7769691','7769692','7425496','7769693','7769694','7769695','7769696','7769698','7769712','7769714','7769710','7769707','7769701','7769703'];
const markup='<!doctype html><html><head><base href="https://www.jewishtricities.com/"><style>body{margin:0}#header{position:relative;width:100%;height:80px} #co_menu_container{position:relative;margin-left:auto;margin-right:164px;width:max-content} #tabContentMain td.co_menu_item{position:relative;height:56px;width:120px} .co_menu_content{position:absolute;top:100%;left:0}.co_submenu_container{position:relative}.menu_child{display:none}.menu_child table{position:absolute}.menu_child.selected:not(.empty){display:block;position:absolute}.co_column a.item{display:block}.menu_child.empty{display:none!important}</style>'+css+'</head><body class="cco_body sites-article"><div id="header"><div id="co_menu_container"><table><tbody><tr id="tabContentMain">'+fixture+'</tr></tbody></table></div></div><script>'+read('site-shared-navigation.js')+'</script></body></html>';
const sel='td.co_menu_item[aid="7769683"]';
async function checkHebrewSchool(browser) {
 const page = await browser.newPage();
 try {
  const links = ['Home','About','Hebrew Reading Program','Curriculum','Calendar','Photos'];
  await page.route('**/*',route=>route.abort());
  await page.setContent(`<!doctype html><link rel="canonical" href="https://www.jewishtricities.com/templates/section_cdo/aid/6326564/jewish/Hebrew-School.htm">
   <style>body{margin:0;font-family:Arial}#navigation,.NavButton{position:absolute;width:680px}#menu{margin-right:188px}#menu li{list-style:none}</style>
   <style>${read('hebrew-school.css')}</style><body class="section_root"><div id="chabad_body_page"><div id="chabad_head"><div>
   <div><div class="chabad_content_head">School</div></div>
   <div class="navLogo"><br><div class="NavButton"><a href="/Article.asp?AID=6458566">Register Here</a></div></div>
   <div id="navigation"><div class="chabad_menu_content"><ul id="menu">${links.map(label=>'<li><a href="#">'+label+'</a></li>').join('')}</ul></div></div>
   </div></div></div>`);
  for(const width of [320,390,768,820,941,1024,1280,1976]){
   await page.setViewportSize({width,height:850});
   const valid = await page.evaluate(()=>{
    const bar=document.querySelector('#navigation').getBoundingClientRect();
    const anchors=[...document.querySelectorAll('#chabad_head a')];
    const boxes=anchors.map(a=>a.getBoundingClientRect());
    return getComputedStyle(document.querySelector('.chabad_content_head')).boxShadow==='none' &&
      document.documentElement.scrollWidth<=innerWidth && boxes.every((r,i)=>
      r.left>=bar.left && r.right<=bar.right && r.top>=bar.top && r.bottom<=bar.bottom &&
      anchors[i].contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) &&
      (innerWidth<=940 || Math.abs(r.y-boxes[0].y)<2));
   });
   assert.ok(valid,'Check school links and registration at '+width);
  }
 } finally {await page.close();}
}

async function checkDonationFooter(browser) {
 const page = await browser.newPage();
 try {
  await page.route('**/*', route=>route.abort());
  await page.setContent(`<!doctype html><link rel="canonical" href="https://www.jewishtricities.com/templates/donate_cdo/aid/4970020/jewish/Donate.htm">
   ${css}<style>nav {position:fixed;height:100px} ${read('donation-form.css')}</style>
   <body class="cco_body"><footer id="footer"><div class="tc-footer-columns tc-footer-grid">
   <div class="footer3">Chabad of the Tri-Cities<br>Contact</div>
   <nav class="tc-footer-nav">Explore</nav><nav class="tc-footer-nav">Get Involved</nav>
   <div class="tc-footer-connected">Stay Connected</div></div></footer>`);
  for (const width of [320,390,768,820]) {
   await page.setViewportSize({width,height:844});
   const [contact,left,right,social] = await page.locator('.tc-footer-grid > *').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
   assert.ok(left.top>=contact.bottom && right.top>=contact.bottom && right.left>=left.right &&
     social.top>=Math.max(left.bottom,right.bottom), 'Donation footer overlap at '+width);
  }
 } finally { await page.close(); }
}

async function checkMobileDisclosures(browser, width, reduced, legacy = false, donation = false) {
 const page = await browser.newPage({viewport:{width,height:844},hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'});
 const styles = legacy ? ['site-shell.css','site-polish-bundle.4e48c0370e624e0d.css','site-theme.css'].map(p=>'<style>'+read(p)+'</style>').join('') : css;
 try {
  const donateUrl = 'https://www.jewishtricities.com/templates/donate_cdo/aid/4970020/jewish/Donate.htm';
  // Exact generic nav rule from the public Canada Donate template stylesheet.
  const vendor = donation ? '<style>nav {width:100%;height:100px;position:fixed;opacity:.9;box-shadow:#000 4px 4px 16px -4px;z-index:1}</style>' : '';
  const form = donation ? '<form id="js-donate-form" action="/donation-destination"><input name="amount" value="18"></form>' : '';
  const html = `<!doctype html><html><head><base href="https://www.jewishtricities.com/"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=auto"><style>body{margin:0}.site-nav-wrapper{display:none} .js-mobile-menu-open{display:block} main{min-height:140vh}</style>${styles}${vendor}</head><body class="cco_body"><div id="header"><div class="header-wrapper"><button class="js-mobile-menu-open cs-mobile-menu-open" type="button" aria-label="Open menu"></button><div class="site-nav-wrapper"><table><tbody><tr id="tabContentMain">${fixture}<td class="co_menu_item donate_link"><span class="parent"><a class="parent" href="https://www.jewishtricities.com/4970020">Donate</a></span></td></tr></tbody></table><div class="mobile-menu-bottom-links"><a href="https://www.jewishtricities.com/5827405">About</a><a href="https://www.jewishtricities.com/search">Search</a><a href="https://www.jewishtricities.com/tools/feedback.asp">Contact</a></div></div></div></div><main><button>Page content</button>${form}</main><script>${read('site-shared-navigation.js')}</script></body></html>`;
  await page.route('**/*', route=>route.request().url() === donateUrl && route.request().isNavigationRequest()
    ? route.fulfill({contentType:'text/html',body:html}) : route.abort());
  if (donation) await page.goto(donateUrl); else await page.setContent(html);
  const nativeForm = donation ? await page.locator('#js-donate-form').elementHandle() : null;
  const open = page.getByRole('button',{name:'Open menu'});
  const drawer = page.locator('.tc-mobile-drawer');
  const viewport = ()=>page.locator('meta[name="viewport"]').evaluateAll(es=>es.map(e=>e.content));
  const initialViewport = await viewport();
  const youth = drawer.getByRole('button',{name:'Expand Children & Youth submenu'});
  const school = drawer.getByRole('button',{name:'Expand Hebrew School submenu'});
  const reading = drawer.getByRole('link',{name:'Hebrew Reading Program'});
  const frames = page.evaluate(()=>new Promise(resolve=>{
   const modal = document.querySelector('.tc-mobile-drawer');
   let start;
   const samples = [];
   const collect = time => {
    if (modal.open) {
     start ??= time;
     samples.push({left:modal.querySelector('.tc-drawer-panel').getBoundingClientRect().left,scroll:modal.scrollLeft});
     if (time-start>390) return resolve(samples);
    }
    requestAnimationFrame(collect);
   };
   requestAnimationFrame(collect);
  }));
  await open.tap();
  assert.ok(await drawer.isVisible());
  assert.deepEqual(await viewport(),initialViewport,'opening must not reconfigure the viewport');
  const panel = drawer.locator('.tc-drawer-panel');
  assert.deepEqual(await panel.evaluate(el=>[getComputedStyle(el).animationName,getComputedStyle(el).animationDuration]),reduced?['none','0s']:['tc-drawer-slide-in','0.34s']);
  assert.equal(await drawer.evaluate(el=>getComputedStyle(el).overflowX),'clip','the modal must not be a horizontal scroll container');
  const samples = await frames;
  const settled = samples.at(-1).left;
  assert.ok(samples.every(({left,scroll},i)=>scroll===0 && left>=settled-1 && (!i || left<=samples[i-1].left+1)), 'drawer must move monotonically from the right without autofocus scrolling or snapping: '+JSON.stringify(samples));
  assert.equal(await school.isVisible(),false);
  await youth.tap();
  assert.equal(await school.getAttribute('aria-expanded'),'false');
  assert.equal(await reading.isVisible(),false);
  assert.match(await drawer.getByRole('link',{name:'Hebrew School',exact:true}).getAttribute('href'),/6326564/);
  assert.ok((await school.boundingBox()).width>=44);
  assert.ok((await school.boundingBox()).height>=44);
  await school.focus();
  await page.keyboard.press('Enter');
  const collapse = drawer.getByRole('button',{name:'Collapse Hebrew School submenu'});
  const controls = await collapse.getAttribute('aria-controls');
  assert.equal(await collapse.getAttribute('aria-expanded'),'true');
  assert.ok(await drawer.locator('#'+controls).isVisible());
  assert.ok(await reading.isVisible());
  await collapse.tap();
  assert.equal(await reading.isVisible(),false);
  await school.tap();
  await page.keyboard.press('Escape');
  await drawer.waitFor({state:'hidden'});
  assert.deepEqual(await viewport(),initialViewport,'closing leaves viewport settings intact');
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Open menu');
  await open.tap();
  await youth.tap();
  assert.equal(await school.getAttribute('aria-expanded'),'false','nested state resets on reopen');
  assert.equal(await reading.isVisible(),false);
  const landmarks = ['Primary navigation','Quick links'];
  for (const name of landmarks) {
   const section = drawer.getByRole('navigation',{name,exact:true});
   assert.equal(await section.evaluate(e=>e.localName),donation?'div':'nav');
   assert.notEqual(await section.evaluate(e=>getComputedStyle(e).position),'fixed');
  }
  if (donation) {
   const donate = drawer.getByRole('link',{name:'Donate',exact:true});
   assert.equal(await donate.getAttribute('href'),'https://www.jewishtricities.com/4970020');
   const pill = await donate.boundingBox();
   const close = drawer.getByRole('button',{name:'Close menu'});
   assert.ok(pill.height>=44 && pill.height<=64,`Donate button should not swell: ${pill.height}px`);
   const button = await close.boundingBox();
   assert.ok(pill.y>=button.y+button.height,'Donate button must not cover Close');
   await close.tap();
   await drawer.waitFor({state:'hidden'});
   assert.deepEqual(await nativeForm.evaluate(form=>[form===document.getElementById(form.id),form.getAttribute('action'),form.elements.amount.value]),[true,'/donation-destination','18']);
  }
  console.log(`Mobile disclosure fixture passed at ${width}px${reduced?' (reduced motion)':''}${legacy?' (legacy CSS)':''}${donation?' (Canada Donate vendor CSS)':''}`);
 } finally { await page.close(); }
}
async function checkLibraryPrograms(browser) {
 const nativeLink='<a class="item empty" href="/7787414" id="menu_item5-16" data-menu-level="2" data-aid="7787414"><img alt="" class="arrow off" /><span>Jewish Library</span></a>';
 for (const width of [390,1280]) for (const includeLibrary of [false,true]) {
  const page=await browser.newPage({viewport:{width,height:900}});
  page.setDefaultTimeout(4500);
  try {
   await page.route('**/*',r=>r.abort());
   const navFixture=includeLibrary ? fixture.replace(/(<a\b[^>]*data-aid=["']7769703["'][\s\S]*?<\/a>)/i,'$1'+nativeLink) : fixture;
   const hamburg='<button type="button" class="js-mobile-menu-open cs-mobile-menu-open" aria-label="Open menu">Menu</button>';
   const utilities='<div class="mobile-menu-bottom-links"><a href="/5827405">About</a><a href="/search">Search</a><a href="/tools/feedback.htm">Contact</a></div>';
   const donate='<td class="co_menu_item donate_link"><span class="parent"><a class="parent" href="/4970020">Donate</a></span></td>';
   const adapted=markup.replace('</head>','<style>@media(max-width:1024px){#co_menu_container.site-nav-wrapper{display:none!important}}</style></head>').replace(fixture,navFixture+donate).replace('<div id="header">','<div id="header"><div class="header-wrapper">').replace('<div id="co_menu_container">',hamburg+'<div id="co_menu_container" class="site-nav-wrapper">').replace('</table></div></div><script>','</table>'+utilities+'</div></div></div><main><p>Programs navigation preview</p></main><script>');
   await page.setContent(adapted);
   const column=page.locator(sel+' .column_wrapper > .co_column');
   assert.deepEqual(await column.locator(':scope > a.item').evaluateAll(as=>as.map(a=>a.dataset.aid)),includeLibrary?[...expected,'7787414']:expected);
   if(width===390){
    await page.getByRole('button',{name:'Open menu'}).click();
    const drawer=page.locator('.tc-mobile-drawer');
    await drawer.getByRole('button',{name:'Expand Programs submenu'}).click();
    const living=drawer.getByRole('list',{name:'Jewish Living'});
    assert.deepEqual(await living.getByRole('link').allTextContents(),includeLibrary?['Mezuzah','Tefillin','Keeping Kosher','Jewish Library']:['Mezuzah','Tefillin','Keeping Kosher']);
    assert.equal(await drawer.getByRole('list',{name:'Lifecycle'}).getByRole('link').count(),5);
    assert.equal(await drawer.getByRole('list',{name:'Community & Care'}).getByRole('link').count(),6);
    assert.equal(await drawer.locator('.tc-drawer-programs-tail > li > .tc-drawer-row > a').textContent(),'Upcoming Events');
   }else{
    const parent=page.locator(sel+' span.parent a.parent');
    await parent.hover();
    await page.locator(sel+' .co_submenu_container').evaluate(e=>{e.style.display='block';e.style.clip='auto';e.style.opacity='1'});
    assert.equal(await column.evaluate(e=>getComputedStyle(e).display),'grid');
    assert.deepEqual(await column.evaluate(e=>[getComputedStyle(e,'::before').content,getComputedStyle(e,'::after').content,getComputedStyle(e.parentElement,'::before').content]),['"Jewish Living"','"Lifecycle"','"Community & Care"']);
    if(includeLibrary){
     const actual=column.getByRole('link',{name:'Jewish Library'});
     assert.equal(await actual.getAttribute('href'),'/7787414');
     assert.equal(await actual.evaluate(e=>getComputedStyle(e,'::after').display),'none','native leaf must not show a submenu chevron');
     const library=await actual.boundingBox(), living=await column.getByRole('link',{name:'Keeping Kosher'}).boundingBox();
     assert.ok(Math.abs(library.x-living.x)<1 && library.y>living.y,'Library must stay in the Jewish Living column');
    }
   }
   if(process.env.TC_LIBRARY_EVIDENCE)await page.screenshot({path:process.env.TC_LIBRARY_EVIDENCE+'/programs-'+width+'-'+(includeLibrary?'after':'before')+'.png'});
  } finally {await page.close();}
 }
 console.log('Native Programs fixtures preserve mobile and desktop groups with or without Jewish Library');
}
// Reproduce the 18px overlap between native article origin and fixed header on mobile.
async function checkWelcomeAlignment(browser) {
 const page=await browser.newPage();
 try {
  await page.route('**/*',r=>r.abort());
  const tabs=['Welcome','Meet Us','What We Offer','New here?','About Chabad','Photos'];
  await page.setContent(`<!doctype html>${css}<style>${read('welcome-editorial.css')}body{margin:0}</style>
   <body class="cco_body"><div id="BodyContainer"><div id="co_content_container"><article class="content">
    <div class="tw-page tw-welcome"><div class="tw-split"><div>
    <h2 class="tw-title">Welcome to Tri‑Cities Chabad.</h2><p style="min-height:580px">Welcome</p></div>
    <div class="tw-figure"><img alt=""></div></div></div>
   </article></div></div>`);
  for(const width of [320,390,768,820,1024,1280,1680]){
   await page.setViewportSize({width,height:900});
   const box=await page.evaluate(labels=>{
    const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect();
    q('nav')?.remove();
    const before=rect('h2').top;
    const nav=document.createElement('nav');nav.className='tc-welcome-section-nav';
    for(const label of labels){const a=document.createElement('a');a.textContent=label;nav.append(a)}
    q('.tw-page').prepend(nav);
    return {shift:rect('h2').top-before,offset:rect('.tw-figure').top-rect('h2').top,
     centre:rect('nav a').left+rect('nav a:last-child').right-2*rect('nav').left-rect('nav').width,
     lines:rect('h2').height/parseFloat(getComputedStyle(q('h2')).lineHeight)};
   },tabs);
   assert.ok(Math.abs(box.shift)<1 && Math.abs(box.centre)<1,'stable centred tabs at '+width+JSON.stringify(box));
   if(width>760)assert.ok(Math.abs(box.offset)<1 && box.lines<=2.1,'title and photo at '+width+JSON.stringify(box));
  }
 } finally {await page.close()}
}

async function checkProgramsClearance(browser) {
 const directoryCSS=read('programs-directory.css');
 const ids=['tc-community-learning','tc-jewish-home','tc-life-cycle','tc-community-care'];
 const names=['Community &amp; learning','The Jewish home','Jewish life cycle','Community care'];
 const page=await browser.newPage({hasTouch:true});
 try {
  await page.route('**/*',r=>r.abort());
  await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
   ${css}<style>${directoryCSS}
    body{margin:0} #header{position:fixed!important;top:0!important;height:64px!important;width:100%;background:white;z-index:100}
    #BodyContainer{padding-top:46px!important} .tcp-group{min-height:950px}
   </style><body class="cco_body"><div id="header">Tri-Cities Chabad</div>
   <div id="BodyContainer"><div id="co_content_container"><article class="content"><div class="tcp-directory">
   <div class="tcp-nav">${ids.map((id,i)=>'<a href="#'+id+'">'+names[i]+'</a>').join('')}</div>
   <div class="tcp-grid">${Array.from({length:6},()=>'<a class="tcp-entry" href="#tc-community-care"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="><strong>Adult learning</strong></a>').join('')}</div>
   ${ids.map((id,i)=>'<div id="'+id+'" class="tcp-group"><h2>'+names[i]+'</h2></div>').join('')}
   </div></article></div></div>`);
  for(const width of [320,390,402,430,760,768,820,1024]){
   await page.setViewportSize({width,height:844});
   const cards=await page.locator('.tcp-grid img').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
   assert.equal(cards.length,6);
   assert.equal(new Set(cards.map(c=>c.left)).size,width<=760?1:3);
   assert.ok(cards.every(c=>Math.abs(c.width/c.height-4/3)<0.01 && c.right<=width+1));
   const links=page.locator('.tcp-nav a');
   const bottom=await page.locator('#header').evaluate(el=>el.getBoundingClientRect().bottom);
   for(const a of await links.all()){
    const box=await a.boundingBox();
    assert.ok(box.y>=bottom+10 && box.height>=44 && box.x+box.width<=width+1,'category clear of masthead at '+width);
   }
  }
  await page.setViewportSize({width:402,height:844});
  for(const id of ids){
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await page.locator('.tcp-nav a[href="#'+id+'"]').tap();
   await page.waitForFunction(key=>{const y=document.getElementById(key).getBoundingClientRect().top;return y>=64 && y<210;},id,{timeout:3000});
  }
 }finally{await page.close()}
}

(async()=>{
 const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,args:['--no-sandbox']}:{});
 try{
  await checkHebrewSchool(browser);
  await checkDonationFooter(browser);
  await checkWelcomeAlignment(browser);
  await checkProgramsClearance(browser);
  await checkLibraryPrograms(browser);
  if(process.env.TC_LIBRARY_FIXTURE_ONLY==='1')return;
  for(const [width,reduced,legacy] of [[320,false],[390,false],[820,false],[390,true],[390,false,true]]) await checkMobileDisclosures(browser,width,reduced,legacy);
  for(const width of [320,390,768,820,1024]) await checkMobileDisclosures(browser,width,false,false,true);
  if(process.env.TC_CHECK_WEBKIT==='1') {
   const safari = await webkit.launch();
   try { await checkMobileDisclosures(safari,390,false); } finally { await safari.close(); }
  }
  for(const width of [320,390,768,820,1024,1025,1280,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   await page.route('**/*',route=>route.abort());
   await page.setContent(markup);
   const group=page.locator(sel), panel=group.locator('.co_submenu_container'), column=group.locator('.column_wrapper > .co_column');
   assert.deepEqual(await column.locator(':scope > a.item').evaluateAll(as=>as.map(a=>a.dataset.aid)),expected);
   assert.equal(await panel.evaluate(e=>getComputedStyle(e).display),'none','closed vendor display');
   if(width<=1024){
    assert.equal(await column.evaluate(e=>getComputedStyle(e).display)==='grid',false,'desktop grid not active on mobile');
    assert.notEqual(await column.evaluate(e=>getComputedStyle(e,'::before').content),'"Jewish Living"');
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
    // Stale menu order must not acquire grid treatment.
    await column.evaluate(e=>{const a=e.querySelector(':scope > a.item[data-aid="7425496"]');e.append(a)});
    assert.notEqual(await column.evaluate(e=>getComputedStyle(e,'::before').content),'"Jewish Living"');
   }
   console.log('Menu fixture passed at '+width+'px');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
