const test=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
const raw=fs.readFileSync('site-nonhome-runtime.js','utf8');
const source=raw.slice(raw.indexOf('/* Shared Welcome navigation'),raw.indexOf('/* Programs directory and dedicated'));
const routes={5827405:'welcome',6319373:'meet',7769248:'offer',5918232:'chabad',6736431:'photos',7769613:'new'};
function page(id,body){
 const dom=new JSDOM('<div id="BodyContainer"><div id="co_content_container"><article class="content">'+body+'</article></div></div>',{url:'https://www.jewishtricities.com/templates/articlecco_cdo/aid/'+id+'/jewish/Welcome.htm',runScripts:'outside-only'});
 const {document:d}=dom.window;
 const controls=[...d.querySelectorAll('input,button')];
 dom.window.eval(source);
 d.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
 const box=d.querySelector('#input_5');
 if(box){assert.equal(box.checked,false);box.checked=true;}
 dom.window.dispatchEvent(new dom.window.Event('load'));
 if(box)assert.equal(box.checked,true);
 controls.forEach(el=>assert.ok(d.contains(el)));
 return dom;
}
test('Welcome editorial layout requires the corresponding native content and keeps controls and pagination',()=>{
 for(const [id,kind] of Object.entries(routes)){
  const markup=kind==='new'?'<form class="userform-form" id="7769613"><div id="text_9"></div><input type="checkbox" id="input_5" name="optin" checked><button>Send</button></form>':kind==='photos'?'<div class="article-body"></div><div class="article_index_container"><input name="pageNumber"><div class="article_index"></div></div>':'<div class="tc-welcome-page tw-page tw-'+kind+'"></div>';
  const dom=page(id,markup),d=dom.window.document;
  assert.ok(d.documentElement.classList.contains('tw-view-'+kind));
  assert.equal(d.querySelectorAll('.tc-welcome-section-nav').length,1);
  assert.equal(d.querySelectorAll('.tc-welcome-section-nav a').length,6);
  assert.equal(d.querySelectorAll('.tc-welcome-section-nav [aria-current]').length,1);
  assert.equal(d.querySelectorAll('.tw-albums').length,kind==='photos'?1:0);
  assert.equal(d.querySelector('#tc-welcome-compact-css'),null);
  dom.window.close();
 }
 for(const id of ['5995797','5827405','7769586','7769683','7769613']){
  const dom=page(id,'<div>Unrelated or legacy content</div>');
  assert.ok(!dom.window.document.documentElement.classList.contains('tw-editorial'));
  dom.window.close();
 }
});

test('Welcome design is independent of runtime class changes and emoji fonts',()=>{
 const css=fs.readFileSync('welcome-editorial.css','utf8');
 assert.doesNotMatch(css,/tw-editorial|tw-view-|[↗→]/);
 assert.match(css,/a\.tw-row::after/);
 assert.match(css,/clip-path:polygon/);
 assert.match(css,/\.tw-split.*display:grid/);
 assert.match(css,/master-content-wrapper.*clip-path:inset/);
 assert.doesNotMatch(source,/welcomeStyle\(/);
});

test('Only article queries can select a Welcome section',()=>{
 for(const [path,expected] of [['/article.asp?aid=5827405',1],['/donate?aid=5827405',0],['/7769683?aid=5827405',0]]){
  const dom=new JSDOM('<article class="content"><div class="tw-page tw-welcome"></div></article>',{url:'https://www.jewishtricities.com'+path,runScripts:'outside-only'});
  dom.window.eval(source);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  assert.equal(dom.window.document.querySelectorAll('.tc-welcome-section-nav').length,expected);
  dom.window.close();
 }
});
