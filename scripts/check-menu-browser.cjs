/* Real Chromium CSS regression on captured, public navigation markup. Vendor menu
 * display and selection signals are simulated, not a test of vendor event code. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const read=p=>fs.readFileSync(p,'utf8');
const shared=read('deployment/chabadone-header.html').match(/site-shared-design-[a-f0-9]+\.css/)[0];
const css=['site-shell.css',shared].map(p=>'<style>'+read(p)+'</style>').join('');
const fixture=(read('tests/fixtures/shabbat-menu-nav.html')+read('tests/fixtures/programs-nav.html')).replace(/ onmouse(?:over|out)="[^"]*"/g,'');
const shabbatSel='td.co_menu_item[aid="6488377"]';
const expected=['7769685','7769691','7769692','7425496','7769693','7769694','7769695','7769696','7769698','7769712','7769714','7769710','7769707','7769701','7769703'];
const markup='<!doctype html><html><head><base href="https://www.jewishtricities.com/"><style>body{margin:0}#header{position:relative;width:100%;height:80px} #co_menu_container{position:relative;margin-left:auto;margin-right:164px;width:max-content} #tabContentMain td.co_menu_item{position:relative;height:56px;width:120px} .co_menu_content{position:absolute;top:100%;left:0}.co_submenu_container{position:relative}.menu_child{display:none}.menu_child table{position:absolute}.menu_child.selected:not(.empty){display:block;position:absolute}.co_column a.item{display:block}.menu_child.empty{display:none!important}</style>'+css+'</head><body class="cco_body sites-article"><div id="header"><div id="co_menu_container"><table><tbody><tr id="tabContentMain">'+fixture+'</tr></tbody></table></div></div><script>'+read('site-shared-navigation.js')+'</script></body></html>';
const sel='td.co_menu_item[aid="7769683"]';
(async()=>{
 const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,args:['--no-sandbox']}:{});
 try{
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
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
