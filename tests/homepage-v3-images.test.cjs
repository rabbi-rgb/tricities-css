const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const source=fs.readFileSync('homepage-v3.js','utf8');
const html=JSON.parse(source.match(/page.innerHTML = (".*");/)[1]);
const makeDOM=()=>new JSDOM('<body><main id="tc-home-v3">'+html+'</main><div class="hp-table"><div class="sneak_peek"><h6><a href="/6488377">Shabbat</a></h6><img src="https://w2.chabad.org/media/images/1402/OaeF14026884.png"></div></div></body>',{url:'https://www.jewishtricities.com/',runScripts:'outside-only'});
test('only the primary hero has initial src; secondary slides load on navigation or after primary hero',()=>{
 const dom=makeDOM(), doc=dom.window.document, slides=doc.querySelectorAll('.hero-slide img');
 assert.equal(slides[0].getAttribute('fetchpriority'),'high');assert.equal(slides[0].loading || slides[0].getAttribute('loading'),'eager');
 assert.ok([...slides].slice(1).every(i=>!i.hasAttribute('src')&&i.dataset.slideSrc));
 assert.match(source,/loadSlideImage\(incoming, 'high'\)/);
 assert.match(source,/primaryHero\?\.addEventListener\('load', warmSecondarySlides/);
 dom.window.close();
});
test('program selects responsive images before initial src and preserves CMS edits and fallback',async()=>{
 const dom=makeDOM(),win=dom.window,doc=win.document;
 const fn=source.slice(source.indexOf('  function connectProgramImages('),source.indexOf('  function install()',source.indexOf('  function connectProgramImages(')));
 const root=doc.getElementById('tc-home-v3'), img=root.querySelector('#programs a[href*="6488377"] img');
 assert.ok(img);assert.equal(img.hasAttribute('src'),false);
 win.eval(fn+';connectProgramImages(document.getElementById("tc-home-v3"));');
 assert.match(img.src,/program-shabbat-480w\.webp$/);assert.match(img.srcset,/800w\.webp 800w/);assert.match(img.srcset,/1672w/);
 img.dispatchEvent(new win.Event('error'));assert.equal(img.src,'https://w2.chabad.org/media/images/1402/OaeF14026884.png');assert.equal(img.hasAttribute('srcset'),false);
 const native=doc.querySelector('.sneak_peek img');native.src='https://w2.chabad.org/media/images/999/new-photo.png';await new Promise(r=>setTimeout(r,0));
 assert.equal(img.src,native.src);assert.equal(img.hasAttribute('srcset'),false);
 dom.window.close();
});
test('gallery initial markup has no src for hidden or fallback photos and expansion hydrates extra pictures',()=>{
 const dom=makeDOM(),imgs=dom.window.document.querySelectorAll('.gallery img');
 assert.equal(imgs.length,8);assert.ok([...imgs].every(i=>!i.hasAttribute('src')&&i.dataset.gallerySrc));
 assert.match(source,/slice\(0,4\)\).*image.src = image.dataset.gallerySrc/);
 assert.match(source,/if \(open\).*image.src = image.dataset.gallerySrc/);dom.window.close();
});
test('event crops are chosen ahead of image src and revert to original on error',()=>{
 const dom=makeDOM(),win=dom.window;
 const start=source.indexOf('    const eventCrops ='),end=source.indexOf('    function renderEvents',start);
 const fn=win.eval(source.slice(start,end)+';setEventImage;');
 const image=win.document.createElement('img'),original='https://jewishtricities.com/media/images/1378/CeXQ13786743.png';
 fn(image,original,'Flyer');assert.match(image.src,/home-coffee-1\.webp/);assert.equal(image.dataset.tcPhoto,'coffee');
 image.dispatchEvent(new win.Event('error'));assert.equal(image.src,original);assert.equal(image.alt,'Flyer');
 const newer=win.document.createElement('img');fn(newer,'https://jewishtricities.com/media/images/123/new.png','New');assert.match(newer.src,/new\.png$/);assert.equal(newer.alt,'New');dom.window.close();
});

