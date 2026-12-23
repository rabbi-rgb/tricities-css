const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM,VirtualConsole}=require('jsdom');
const markup=fs.readFileSync('deployment/chabadone-homepage-native.html','utf8');
const source=fs.readFileSync('homepage-v3.js','utf8');
function fixture(html=markup){
 const errors=[], requests=[];
 const dom=new JSDOM('<body class="cco_body home"><div id="BodyContainer"><div class="body_wrapper"><div class="hp-table">'+html+'<div class="hp-row hp-row-first"><div class="promo_slider"></div></div><div class="hp-row"><div class="hp_subscribe"><div id="formContainer"><form action="/subscribe"><input name="Fname" id="Fname"><input name="Email" id="Email"></form></div><small id="response"></small></div></div></div></div></div></body>',{url:'https://www.jewishtricities.com/',runScripts:'outside-only',virtualConsole:new VirtualConsole().on('jsdomError',e=>errors.push(e.message))});
 const win=dom.window;win.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});win.ResizeObserver=class{observe(){} disconnect(){}};win.HTMLElement.prototype.scrollTo=function(){};win.HTMLElement.prototype.scrollBy=function(){};win.fetch=async path=>{requests.push(path);return {ok:true,text:async()=>''}};Object.defineProperty(win.navigator,'connection',{value:{saveData:true}});
 return {dom,win,doc:win.document,errors,requests};
}
test('native HTML is editor-compatible and renders before script; images defer extra requests',()=>{
 const {dom,doc}=fixture();
 const root=doc.querySelector('#tc-home-v3');
 assert.equal(root.children.length,9);
 assert.equal(root.querySelectorAll(':scope > .hero > .hero-slide').length,3);
 assert.equal(root.querySelectorAll('.program-grid > .program').length,6);
 assert.equal(root.querySelectorAll('section,article,template,script,style,svg').length,0);
 assert.equal(root.querySelectorAll('.hero-slide img[src]').length,1);
 assert.equal(root.querySelectorAll('.gallery img[src]').length,4);
 assert.equal(root.querySelectorAll('.program img[srcset]').length,6);
 assert.equal(root.querySelectorAll('h1').length,1);
 dom.window.close();
});
test('native initialization preserves CMS root and form nodes, fetches calendar once, controls work',async()=>{
 const {dom,win,doc,requests,errors}=fixture();
 const root=doc.querySelector('#tc-home-v3'), form=doc.querySelector('form');
 form.querySelector('input').value='Test value';
 win.eval(source);await new Promise(r=>setTimeout(r,50));
 assert.deepEqual(errors,[]);
 assert.equal(doc.querySelector('#tc-home-v3'),root);
 assert.equal(root.dataset.tcHydration,'ready');
 assert.equal(root.querySelector('form'),form);
 assert.equal(form.querySelector('input').value,'Test value');
 assert.equal(requests.length,1);
 assert.match(requests[0],/^\/templates\/events.asp\?startDate=.*&endDate=/);
 assert.equal(root.querySelectorAll('.hero-controls .dot').length,3);
 root.querySelector('[data-go="1"]').click();
 assert.equal(root.querySelectorAll('.hero-slide')[1].hidden,false);
 assert.ok(root.querySelectorAll('.hero-slide img')[1].src);
 root.querySelector('.tc-gallery-toggle').click();
 assert.equal(root.querySelectorAll('.gallery img[src]').length,8);
 win.eval(source);await new Promise(r=>setTimeout(r,30));
 assert.equal(requests.length,1);
 assert.equal(root.querySelectorAll('.tc-gallery-toggle').length,1);
 assert.equal(root.querySelectorAll('.tc-v3-learning-controls').length,1);
 dom.window.close();
});
test('malformed CMS layout leaves native source widgets and form accessible',async()=>{
 const {dom,win,doc,requests}=fixture(markup.replace('class="program-grid"','class="bad-grid"'));
 const form=doc.querySelector('form');
 win.eval(source);await new Promise(r=>setTimeout(r,20));
 assert.equal(doc.querySelector('#tc-home-v3').hidden,true);
 assert.equal(doc.body.classList.contains('tc-home-native-ready'),false);
 assert.equal(doc.querySelector('.hp_subscribe form'),form);
 assert.equal(requests.length,0);
 dom.window.close();
});
