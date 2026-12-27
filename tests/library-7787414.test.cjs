const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'deployment/library-7787414-native.html'),'utf8');
const script=fs.readFileSync(path.join(root,'library-7787414.js'),'utf8');
function fixture(url='https://www.jewishtricities.com/7787414'){
  const dom=new JSDOM(source,{url,runScripts:'outside-only'});
  const dialog=dom.window.HTMLDialogElement.prototype;
  dialog.showModal=function(){this.open=true};
  dialog.close=function(){this.open=false;this.dispatchEvent(new dom.window.Event('close'))};
  dom.window.eval(script);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return dom;
}
const click=(d,name)=>[...d.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||b.textContent)===name).click();
const inventory=(d,suffix='')=>d.querySelectorAll(`#tcl-lending li${suffix},#tcl-reference li${suffix}`);
const status=d=>d.querySelector('.tcl-status').textContent;
const visible=(d,id)=>d.querySelectorAll(`#${id} li:not([hidden])`).length;
const runSearch=(dom,q)=>{const search=dom.window.document.querySelector('input[type=search]');search.value=q;search.dispatchEvent(new dom.window.Event('input'));};
test('native fallback has a single title, the complete lending collection, direct jumps and contact link',()=>{
  const dom=new JSDOM(source),d=dom.window.document;
  assert.equal(d.querySelectorAll('h1').length,1);
  assert.equal(d.querySelector('h1').textContent,'Tri-Cities Jewish Library');
  assert.equal(visible(d,'tcl-lending'),197);
  assert.equal(d.querySelector('#tcl-reference'),null);
  assert.ok(d.querySelector('.tcl-fallback-links a[href="#tcl-lending"]'));
  assert.ok(![...d.querySelectorAll('#tcl-lending strong')].some(x=>x.textContent.includes('Schottenstein Edition Talmud Bavli')));
  for(const title of ["Sefer HaMitzvos","אגרות מלך","קובץ חיבורים נושאים בחסידות","מנחת חינוך","לקוטי שיחות","ביאור תניא","ששה סדרי משנה – באר מרים"])assert.ok(![...d.querySelectorAll('#tcl-lending strong')].some(x=>x.textContent===title),title);
  assert.ok(d.querySelector('a[href="/tools/feedback.asp"]'));
  assert.equal(d.querySelectorAll('form,input,script,.tcl-shelf-photo').length,0);
  dom.window.close();
});
test('filters, clears and does not duplicate controls',()=>{
  const dom=fixture(),d=dom.window.document;
  assert.ok(d.querySelector('[aria-label="Search catalogue"]'));
  runSearch(dom,'zzzznotabook');
  assert.equal(inventory(d,':not([hidden])').length,0);
  assert.match(status(d),/No matching books/);
  runSearch(dom,'');click(d,'Halacha & Hebrew sefarim');
  assert.equal(status(d),'12 catalogue entries');
  assert.equal(d.querySelector('[aria-label="Collection"]'),null);
  assert.equal(d.querySelector('[aria-label="Halacha & Hebrew sefarim"]').getAttribute('aria-pressed'),'true');
  click(d,'Clear filters');
  assert.equal(status(d),'197 catalogue entries');
  assert.equal(d.querySelector('[aria-label="All categories"]').getAttribute('aria-pressed'),'true');
  assert.equal(d.activeElement.getAttribute('aria-label'),'Search catalogue');
  dom.window.eval(script);
  assert.equal(d.querySelectorAll('.tcl-tools').length,1);
  dom.window.close();
});
test('all 197 books can enter the bag; removal and contact route are intact',()=>{
  const dom=fixture(),d=dom.window.document;
  assert.equal(d.querySelectorAll('#tcl-lending li button').length,197);
  for(const title of ['Kehot Chumash','Headlines','Lessons in Tanya'])assert.ok(d.querySelector('button[aria-label="Add to bag: '+title+'"]'));
  assert.equal(d.querySelectorAll('#tcl-reference li button').length,0);
  const [first,second]=d.querySelectorAll('#tcl-lending li');
  first.querySelector('button').click();second.querySelector('button').click();
  assert.equal(first.querySelector('button').getAttribute('aria-pressed'),'true');
  click(d,'Book bag (2)');
  assert.ok(d.querySelector('dialog').open);
  assert.match(d.querySelector('dialog ol').textContent,/A Little Boy Named Avram/);
  click(d,'Remove from bag: '+first.querySelector('strong').textContent);
  assert.equal(first.querySelector('button').getAttribute('aria-pressed'),'false');
  assert.equal(d.querySelector('dialog ol').children.length,1);
  assert.equal(d.querySelector('dialog .tcl-action').textContent,'Continue to request form');
  assert.equal(d.querySelectorAll('form').length,0);
  click(d,'Close book bag');assert.equal(d.activeElement.getAttribute('aria-label'),'Book bag (1)');
  dom.window.close();
});
test('initializes only on known public and editor article routes',()=>{
  for(const [path,expected] of [['/library',true],['/templates/articlecco_cdo/aid/7787414/jewish/Library.htm',true],['/net/templates/articlecco.asp?AID=7787414&preview=sitecontrol',true],['/article.asp?aid=7787414',true],['/article.asp?aid=7787414&AID=123',false],['/tools/feedback.htm?aid=7787414',false],['/templates/articlecco_cdo/aid/77874141/jewish/Other.htm',false]]){
    const d=fixture('https://www.jewishtricities.com'+path);
    assert.equal(!!d.window.document.querySelector('.tcl-tools'),expected,path);
    d.window.close();
  }
});
test('search and category mode show every matching book, rather than being capped by shelf previews',()=>{
  const dom=fixture(),d=dom.window.document;
  runSearch(dom,'steinsaltz');
  assert.equal(inventory(d,':not([hidden])').length,7);
  assert.equal(status(d),'7 catalogue entries');
  click(d,'Clear filters');click(d,"Children's books");
  assert.equal(visible(d,'tcl-lending'),30);
  assert.equal(visible(d,'tcl-reference'),0);
  click(d,'Torah, Tanach & commentary');
  assert.equal(visible(d,'tcl-lending'),15);
  assert.ok(!d.querySelector('button[aria-label="Add to bag: Kehot Chumash"]').parentElement.hidden);
  dom.window.close();
});
test('shelf expansion reveals the full shelf and collapses without changing the catalogue count',()=>{
  const dom=fixture(),d=dom.window.document;
  const b=d.querySelector('.tcl-see-all'),shelf=d.getElementById(b.getAttribute('aria-controls'));
  assert.equal(shelf.querySelectorAll('li:not([hidden])').length,5);
  assert.equal(b.getAttribute('aria-expanded'),'false');
  b.click();assert.equal(b.getAttribute('aria-expanded'),'true');
  assert.equal(shelf.querySelectorAll('li:not([hidden])').length,30);
  assert.equal(status(d),'197 catalogue entries');
  b.click();assert.equal(shelf.querySelectorAll('li:not([hidden])').length,5);
  dom.window.close();
});
test('browse shows all books, focuses search and preserves the no-script anchors',()=>{
  const dom=fixture(),d=dom.window.document;
  click(d,'Halacha & Hebrew sefarim');
  d.querySelector('.tcl-intro a[href="#tcl-lending"]').click();
  assert.equal(status(d),'197 catalogue entries');
  assert.equal(d.activeElement.getAttribute('aria-label'),'Search catalogue');
  assert.ok(d.querySelector('.tcl-fallback-links').hidden);
  assert.deepEqual([...d.querySelectorAll('.tcl-intro-links a')].map(a=>a.textContent.replace(/\s+/g,' ')),['Browse the shelves','How borrowing works']);
  dom.window.close();
});

const actionPath='/templates/articlecco.asp?aid=7787465';
const formMarkup=(action=actionPath)=>`<div id="co_content_container"><div><form id="form1" method="post" action="${action}"><input name="Name" required><input name="Email" required><textarea name="Books" cols="32" rows="6" required></textarea><input type="hidden" name="FormCCOSubmited" value="true"><input type="submit" name="SubmitCCO" value="Submit"><input type="reset" id="reset1"></form></div></div>`;
const requestKey='tc.library.request.v1',requestRoute='/article.asp?aid=7787465#library-request';
const prettyRoute='/templates/articlecco_cdo/aid/7787465/jewish/Library-Book-Request.htm';
const negatives=['/tools/feedback.htm','/tools/feedback.htm#library-request','/Article.asp?aid=7787465#library-request','/article.asp?aid=7787465&foo=1#library-request','/article.asp?aid=7787465&aid=7787465#library-request','/article.asp?aid=7787464#library-request','/article.asp?aid=7787465',prettyRoute+'?#library-request',prettyRoute.toLowerCase()+'#library-request','/7787414#library-request'];
function requestFixture(path,markup=formMarkup(),payload={v:1,created:Date.now(),titles:['A Little Boy Named Avram','A to Z Meant to Be','אחד על אחד עם הרבי מליובאוויטש']}){
  const dom=new JSDOM(markup,{url:'https://www.jewishtricities.com'+path,runScripts:'outside-only'});
  dom.window.sessionStorage.setItem(requestKey,JSON.stringify(payload));
  return dom;
}
test('library handoff populates the dedicated POST form once without changing HTML or submitting',()=>{
  for(const route of [requestRoute,prettyRoute+'#library-request']){
    const dom=requestFixture(route),w=dom.window,d=w.document;
    const form=d.forms[0], field=form.elements.Books, children=[...form.children], markup=form.outerHTML;
    const values=[...form.elements].filter(e=>e!==field).map(e=>[e.value,e.checked]);
    let submitted=0;form.addEventListener('submit',e=>{e.preventDefault();submitted++;});
    form.submit=()=>{submitted++;};form.requestSubmit=()=>{submitted++;};
    field.value='My own note';
    w.eval(script);d.dispatchEvent(new w.Event('DOMContentLoaded'));
    assert.equal(d.forms[0],form);assert.deepEqual([...form.children],children);assert.equal(form.outerHTML,markup);
    assert.equal(form.elements.Books,field);assert.equal(form.getAttribute('method'),'post');assert.equal(form.getAttribute('action'),actionPath);
    assert.equal(field.value,'A Little Boy Named Avram\nA to Z Meant to Be\nאחד על אחד עם הרבי מליובאוויטש\nMy own note');
    assert.deepEqual([...form.elements].filter(e=>e!==field).map(e=>[e.value,e.checked]),values);
    assert.equal(submitted,0);assert.equal(w.sessionStorage.getItem(requestKey),null);
    assert.equal(w.location.hash,'');assert.match(form.nextElementSibling.textContent,/3 selected books/);
    w.eval(script);d.dispatchEvent(new w.Event('DOMContentLoaded'));assert.equal(d.querySelectorAll('#tcl-request-summary').length,1);
    dom.window.close();
  }
});
test('normal Contact Us, bare and duplicate query markers, case variants, and unrecognized forms are untouched',()=>{
  for(const [target,markup] of [...negatives.map(x=>[x,formMarkup()]),[requestRoute,formMarkup(actionPath+'&foo=1')],[requestRoute,formMarkup('/templates/articlecco.asp?aid=7787464')],[requestRoute,formMarkup().replace('name="Books"','name="Comment"')]]){
    const dom=requestFixture(target,markup),w=dom.window,d=w.document;const before=d.body.innerHTML;
    w.eval(script);d.dispatchEvent(new w.Event('DOMContentLoaded'));
    assert.equal(d.body.innerHTML,before,target);assert.equal(d.querySelector('textarea').value,'',target);dom.window.close();
  }
});
test('expired request handoff gives a truthful recovery message without filling the form',()=>{
  const dom=requestFixture(requestRoute,formMarkup(),{v:1,created:Date.now()-60*60*1000,titles:['A book']});
  const w=dom.window,d=w.document;w.eval(script);d.dispatchEvent(new w.Event('DOMContentLoaded'));
  assert.equal(d.forms[0].elements.Books.value,'');assert.match(d.forms[0].nextElementSibling.textContent,/not transferred/);dom.window.close();
});
test('shared loader fetches the handoff only for the exact dedicated form URI and marker',()=>{
  const header=fs.readFileSync(path.join(root,'deployment/chabadone-header.html'),'utf8');
  const template=new JSDOM(header).window.document;
  const router=template.querySelector('#tc-page-asset-router').outerHTML;
  const loader=[...template.scripts].find(x=>x.text.includes('"library-request","script"')).outerHTML;
  for(const [route,shouldLoad] of [[requestRoute,true],[prettyRoute+'#library-request',true],...negatives.map(x=>[x,false])]){
    const dom=new JSDOM(router+loader,{url:'https://www.jewishtricities.com'+route,runScripts:'dangerously'});
    assert.equal(!!dom.window.document.getElementById('tc-library-request'),shouldLoad,route);dom.window.close();
  }
});

test('verified real covers are decorative, lazy on cards, and not fabricated for conflicting records',()=>{
  const dom=new JSDOM(source), d=dom.window.document;
  const cards=[...d.querySelectorAll('img.tcl-cover')];
  assert.equal(cards.length,182);
  for(const img of cards){
    assert.match(img.getAttribute('src'),/^https:\/\//);
    assert.equal(img.getAttribute('loading'),'lazy');
    assert.equal(img.getAttribute('alt'),'');
    assert.equal(img.getAttribute('referrerpolicy'),'no-referrer');
    assert.ok(img.parentElement.querySelector('strong').textContent.trim());
  }
  const coverURLs=new Set(cards.map(x=>x.getAttribute('src')));
  const heroes=[...d.querySelectorAll('.tcl-real-covers img')];
  assert.equal(heroes.length,3);
  assert.ok(heroes.every(x=>coverURLs.has(x.getAttribute('src'))));
  assert.ok([...d.querySelectorAll('#tcl-lending li')].filter(x=>['All About Me','Yes, I Can!'].includes(x.querySelector('strong').textContent)).every(x=>!x.querySelector('img')));
  dom.window.close();
});
test('cover failure leaves the title and bag action available',()=>{
  const dom=fixture(),d=dom.window.document;
  const img=d.querySelector('#tcl-lending img.tcl-cover');
  img.dispatchEvent(new dom.window.Event('error'));
  assert.ok(img.hidden);assert.ok(img.parentElement.querySelector('strong').textContent);
  assert.ok(img.parentElement.querySelector('button'));
  dom.window.close();
});


test('editorial shelf fallback targets exactly missing or failed covers, without hiding titles',()=>{
  const css=fs.readFileSync(path.join(root,'library-7787414.css'),'utf8');
  const dom=fixture(), d=dom.window.document;
  const selector='#tc-library[data-tcl-ready=true] :is(#tcl-lending,#tcl-reference)>ul>li:not(:has(>img.tcl-cover:not([hidden])))';
  assert.ok(css.includes(selector+'::before'));
  assert.match(css,/content:"Cover unavailable"/);
  const without=[...d.querySelectorAll('#tcl-lending li')].find(x=>!x.querySelector('img'));
  const withCover=d.querySelector('#tcl-lending img.tcl-cover').parentElement;
  assert.ok(without.matches(selector));
  assert.ok(!withCover.matches(selector));
  withCover.querySelector('img').dispatchEvent(new dom.window.Event('error'));
  assert.ok(withCover.matches(selector));
  assert.ok(withCover.querySelector('strong').textContent);
  assert.ok(withCover.querySelector('button'));
  dom.window.close();
});

test('previous on-site reference markup is not enhanced by the new script',()=>{
  const dom=new JSDOM(source.replace('<p class="tcl-catalogue-note">','<div id="tcl-reference"><h3>Reference</h3><ul><li><strong>Old book</strong></li></ul></div><p class="tcl-catalogue-note">'),{url:'https://www.jewishtricities.com/7787414',runScripts:'outside-only'});
  dom.window.eval(script);dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  assert.equal(dom.window.document.querySelector('.tcl-tools'),null);
  dom.window.close();
});

test('reading details remain separate from bylines and mobile filter syncs with chips',()=>{
  const dom=fixture(),d=dom.window.document;
  assert.equal(d.querySelectorAll('#tcl-lending .tcl-book-details').length,192);
  assert.match(d.querySelector('#tcl-lending .tcl-book-details').textContent,/About this book/);
  const select=d.querySelector('.tcl-category-select');
  assert.ok(select);
  select.value=[...select.options].find(o=>o.textContent.includes('Halacha')).value;
  select.dispatchEvent(new dom.window.Event('change'));
  assert.equal(status(d),'12 catalogue entries');
  click(d,'Clear filters');
  assert.equal(select.selectedIndex,0);
  assert.equal(status(d),'197 catalogue entries');
  dom.window.close();
});
