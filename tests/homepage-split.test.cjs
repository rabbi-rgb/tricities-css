const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const code=require('node:fs').readFileSync('homepage-polish.js','utf8').split('// Homepage only.')[1].split('(function applyHomepageDesign')[1];
test('homepage retains links, native form and late event dates',async()=>{
 const dom=new JSDOM('<main id="tc-home-v3"><div class="hero-slide"><p class="eyebrow"></p><h1></h1><p></p><div class="hero-actions"><a class="primary" href="/about"></a><a href="#events" class="ghost"></a></div></div><div id="event-track"></div><form><input name="email"></form></main>',{runScripts:'outside-only'});
 const d=dom.window.document, input=d.querySelector('input');
 const run=()=>dom.window.eval('(function applyHomepageDesign'+code);
 run();run();
 assert.equal(d.querySelectorAll('#tc-home-split').length,1);
 assert.equal(d.querySelector('.primary').getAttribute('href'),'/about');
 assert.equal(d.querySelector('.hero-actions a[href="#events"]'),null);
 assert.equal(d.querySelector('h1').textContent,'');
 assert.equal(input,d.querySelector('input'));
 d.querySelector('#event-track').innerHTML=['Sunday, December 20, 2026 · 3:00pm - 5:00pm','Multi-day','Friday, January 1, 2027 · Noon'].map((t,i)=>'<article class="event-card">'+(i===2?'':'<div class="event-media"></div>')+'<div class="event-copy"><time>'+t+'</time></div></article>').join('');
 await new Promise(r=>setImmediate(r));
 assert.equal(d.querySelectorAll('.tc-calendar').length,1);
 assert.equal(d.querySelector('.tc-calendar').textContent,'20Dec');
 assert.equal(d.querySelectorAll('time')[1].textContent,'Multi-day');
 assert.match(d.querySelectorAll('time')[2].textContent,/January/);
 dom.window.close();
});

test('homepage gallery remains accessible, footer links are actionable and signup is preserved',()=>{
 const dom=new JSDOM('<main id="tc-home-v3"><div class="hero-slide"><h1>Welcome</h1></div><section class="photos"><div class="section-head"></div><div class="gallery">'+
   '<a href="/photo">Photo</a>'.repeat(8)+'</div><div class="photos-foot"><a class="pill" href="/photos">More galleries</a></div></section><form><input name="email" value="example"></form></main><div id="footer"><div class="footer3"><b>info@jewishtricities.com | 604-787-5667</b></div></div>',{runScripts:'outside-only'});
 const d=dom.window.document,form=d.querySelector('form');
 for(let i=0;i<2;i++) dom.window.eval('(function applyHomepageDesign'+code);
 assert.equal(d.querySelectorAll('.tc-gallery-toggle').length,1);
 const toggle=d.querySelector('.tc-gallery-toggle');
 assert.equal(d.querySelectorAll('.gallery a[hidden]').length,4);
 toggle.click();
 assert.equal(d.querySelectorAll('.gallery a[hidden]').length,0);
 assert.equal(toggle.getAttribute('aria-expanded'),'true');
 toggle.click();
 assert.equal(d.querySelectorAll('.gallery a[hidden]').length,4);
 assert.equal(d.querySelector('.photos .section-head a').getAttribute('href'),'/photos');
 assert.equal(d.querySelector('#footer a').href,'mailto:info@jewishtricities.com');
 assert.equal(d.querySelector('#footer a:last-child').href,'tel:+16047875667');
 assert.equal(form,d.querySelector('form'));
 assert.equal(form.elements.email.value,'example');
 dom.window.close();
});

test('header controls and recurring event photos preserve the CMS menu, hero and fallback',()=>{
 const source='https://jewishtricities.com/media/images/1387/eluE13876768.png';
 const dom=new JSDOM('<div id="header"><button class="cs-mobile-menu-open"></button><button class="cs-mobile-menu-close" aria-label="Exit"></button></div><main id="tc-home-v3"><div class="hero-slide"><h1>Welcome</h1><img src="hero.png"></div><div id="event-track"><div class="event-media"><img alt="Original" src="'+source+'"><img src="https://jewishtricities.com/new.jpg"></div></div></main>',{runScripts:'outside-only'});
 const d=dom.window.document,open=d.querySelector('button'),hero=d.querySelector('.hero-slide').outerHTML;
 dom.window.eval('(function applyHomepageDesign'+code);
 assert.equal(d.querySelector('button'),open);
 assert.equal(open.getAttribute('aria-label'),'Open menu');
 assert.equal(d.querySelector('.cs-mobile-menu-close').getAttribute('aria-label'),'Exit');
 assert.equal(d.querySelector('.hero-slide').outerHTML,hero);
 const [img,other]=d.querySelectorAll('.event-media img');
 assert.match(img.src,/home-school-1.webp/);
 assert.equal(other.src,'https://jewishtricities.com/new.jpg');
 img.dispatchEvent(new dom.window.Event('error'));
 assert.equal(img.src,source);
 assert.equal(img.alt,'Original');
 assert.equal(img.hasAttribute('data-tc-photo'),false);
 dom.window.close();
});

test('mobile gift, contact lines and single candle heading survive repeat setup',()=>{
 const dom=new JSDOM('<div id="header"><div class="header-wrapper"><button class="cs-mobile-menu-open"></button><div class="donate_link"><a class="parent" href="/4970020">Donate</a></div></div></div><main id="tc-home-v3"><div class="hero-slide"><h1>Welcome to Chabad of the Tri-Cities!</h1></div><div class="feeds"><div class="feed"><h2>Shabbat &amp; Holidays</h2><h3>Candle Lighting Times</h3></div></div></main><div id="footer"><div class="footer3"><b>Chabad | Tri-Cities, BC | info@jewishtricities.com | 604-787-5667</b></div></div>',{runScripts:'outside-only',url:'https://www.jewishtricities.com/'});
 const d=dom.window.document;
 for(let i=0;i<2;i++)dom.window.eval('(function applyHomepageDesign'+code);
 assert.equal(d.querySelectorAll('.tc-mobile-gift').length,1);
 assert.equal(d.querySelector('.tc-mobile-gift + button').getAttribute('aria-label'),'Open menu');
 assert.equal(d.querySelector('.tc-mobile-gift').href,d.querySelector('.donate_link a').href);
 assert.match(d.querySelector('h1').textContent,/Tri‑Cities/);
 assert.equal(d.querySelector('.feed').textContent,'Candle Lighting Times');
 assert.equal(d.querySelector('.footer3 b').children.length,4);
 assert.equal(d.querySelector('.footer3 b').textContent.includes('|'),false);
 dom.window.close();
});
test('inner pages receive one mobile gift and accessible footer without homepage content',()=>{
 const dom=new JSDOM('<div id="header"><div class="header-wrapper"><button class="cs-mobile-menu-open"></button><div class="donate_link"><a class="parent" href="/give">Donate</a></div></div></div><div id="footer"><div class="footer_inner_container"><div class="footer3"><b>Chabad | Tri-Cities, BC | info@jewishtricities.com | 604-787-5667</b></div></div></div>',{runScripts:'outside-only'});
 const d=dom.window.document;
 for(let i=0;i<2;i++) dom.window.eval('(function applyHomepageDesign'+code);
 assert.equal(d.querySelectorAll('.tc-mobile-gift').length,1);
 assert.equal(d.querySelector('.tc-mobile-gift').getAttribute('href'),'/give');
 assert.equal(d.querySelectorAll('.tc-footer-nav').length,1);
 const gift=d.querySelector('.tc-footer-nav a[href="/4970020"]');
 assert.equal(gift.textContent,'Donate');
 assert.equal(gift.className,d.querySelector('.tc-footer-nav a').className);
 assert.ok(d.querySelector('a[href="tel:+16047875667"]'));
 assert.ok(d.querySelector('a[href="mailto:info@jewishtricities.com"]'));
 assert.equal(d.querySelector('#tc-home-split'),null);
});
test('every recurring date retains its original event link, position and node on feed refresh',async()=>{
 const dom=new JSDOM('<main id="tc-home-v3"><div class="hero-slide"><h1>Welcome</h1></div><div id="event-track"></div></main>',{runScripts:'outside-only'});
 const d=dom.window.document, track=d.querySelector('#event-track');
 dom.window.eval('(function applyHomepageDesign'+code);
 for (const day of [8,15,22]) {
   track.insertAdjacentHTML('beforeend','<article class="event-card"><div class="event-media"></div><div class="event-copy"><time>Tuesday, December '+day+', 2026 · 7:30pm</time><h3>Weekly Torah Class</h3><a href="/class/'+day+'">Register</a></div></article>');
   const nodes=[...track.children];
   await new Promise(r=>setImmediate(r));
   assert.equal(track.children.length,(day-1)/7);
   nodes.forEach((node,i)=>assert.equal(track.children[i],node));
   assert.equal(track.lastElementChild.querySelector('a').getAttribute('href'),'/class/'+day);
   assert.doesNotMatch(track.textContent,/Every Tuesday/);
 }
 dom.window.close();
});
test('only the next standard weekly class is shown and the next date takes its place', async()=>{
 const dom=new JSDOM('<main id="tc-home-v3"><div class="hero-slide"><h1>Welcome</h1></div><div id="event-track"></div></main>',{runScripts:'outside-only',url:'https://www.jewishtricities.com/'});
 const d=dom.window.document, track=d.querySelector('#event-track');
 dom.window.eval('(function applyHomepageDesign'+code);
 const make=(date,path='/6736121',name='Weekly Torah Class')=>'<article class="event-card"><div class="event-copy"><time>'+date+'</time><h3>'+name+'</h3><a href="'+path+'">Info</a></div></article>';
 const tick=()=>new Promise(r=>setImmediate(r));
 track.innerHTML=make('Dec 22')+make('Dec 29')+make('Jan 5')+make('Jan 6','/6736121?register=1')+make('Jan 9','/6736121','Special class');
 await tick();
 assert.equal(track.children.length,5);
 assert.equal(track.querySelectorAll('.tc-later-class').length,2);
 assert.equal(track.querySelectorAll('.tc-weekly-label').length,1);
 assert.equal(track.querySelector('.tc-weekly-label').closest('article').querySelector('time').textContent,'Dec 22');
 const next=track.children[1];
 track.firstElementChild.remove();
 await tick();
 assert.equal(next,track.firstElementChild);
 assert.equal(next.classList.contains('tc-later-class'),false);
 assert.equal(next.querySelector('.tc-weekly-label').textContent,'Weekly');
 track.innerHTML=make('Jan 5')+make('Jan 12');
 await tick();
 assert.equal(track.firstElementChild.querySelector('time').textContent,'Jan 5');
 assert.equal(track.querySelectorAll('.tc-later-class').length,1);
 track.innerHTML=make('Dec 22','/calendar/view/day.asp?tdate=12/22/2026')+make('Dec 29','/calendar/view/day.asp?tdate=12/29/2026')+make('Special','/tools/events/register_cdo/eventid/12345');
 await tick();
 assert.equal(track.querySelectorAll('.tc-later-class').length,1);
 assert.equal(track.firstElementChild.querySelector('a').search,'?tdate=12/22/2026');
 assert.equal(track.lastElementChild.classList.contains('tc-later-class'),false);
 dom.window.close();
});
