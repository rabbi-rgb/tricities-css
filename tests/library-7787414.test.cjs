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
test('native fallback has both complete collections and contact link',()=>{
  const dom=new JSDOM(source);
  const d=dom.window.document;
  assert.equal(d.querySelectorAll('#tcl-lending li').length,179);
  assert.equal(d.querySelectorAll('#tcl-reference li').length,27);
  assert.ok(d.querySelector('a[href="/tools/feedback.asp"]'));
  assert.equal(d.querySelectorAll('form,input,script').length,0);
  dom.window.close();
});
test('filters, clears, and does not duplicate controls',()=>{
  const dom=fixture(),d=dom.window.document;
  const search=d.querySelector('input[type=search]'), collection=d.querySelector('select');
  assert.ok(search);
  search.value='zzzznotabook';search.dispatchEvent(new dom.window.Event('input'));
  assert.equal(d.querySelectorAll('#tcl-lending li:not([hidden]),#tcl-reference li:not([hidden])').length,0);
  search.value='';search.dispatchEvent(new dom.window.Event('input'));
  collection.value='reference';collection.dispatchEvent(new dom.window.Event('change'));
  assert.equal(d.querySelectorAll('#tcl-reference li:not([hidden])').length,27);
  assert.ok(d.getElementById('tcl-lending').hidden);
  [...d.querySelectorAll('button')].find(b=>b.textContent==='Clear filters').click();
  assert.equal(collection.value,'');
  assert.equal(d.querySelectorAll('#tcl-lending li:not([hidden]),#tcl-reference li:not([hidden])').length,206);
  dom.window.eval(script);
  assert.equal(d.querySelectorAll('.tcl-tools').length,1);
  dom.window.close();
});
test('only lending books can enter the request bag; no simulated submission',()=>{
  const dom=fixture(),d=dom.window.document;
  assert.equal(d.querySelectorAll('#tcl-lending button').length,179);
  assert.equal(d.querySelectorAll('#tcl-reference button').length,0);
  const first=d.querySelector('#tcl-lending li');
  first.querySelector('button').click();
  assert.equal(first.querySelector('button').getAttribute('aria-pressed'),'true');
  d.querySelector('.tcl-actions .tcl-action').click();
  assert.ok(d.querySelector('dialog').open);
  assert.ok(d.querySelector('dialog textarea').value.includes(first.querySelector('strong').textContent));
  assert.equal(d.querySelector('dialog a').getAttribute('href'),'/tools/feedback.asp');
  assert.equal(d.querySelectorAll('form').length,0);
  dom.window.close();
});

test('initializes only on known public and editor article routes',()=>{
  for(const [path,expected] of [['/library',true],['/templates/articlecco_cdo/aid/7787414/jewish/Library.htm',true],['/net/templates/articlecco.asp?AID=7787414&preview=sitecontrol',true],['/article.asp?aid=7787414',true],['/article.asp?aid=7787414&AID=123',false],['/tools/feedback.htm?aid=7787414',false],['/templates/articlecco_cdo/aid/77874141/jewish/Other.htm',false]]){
    const d=fixture('https://www.jewishtricities.com'+path);
    assert.equal(!!d.window.document.querySelector('.tcl-tools'),expected,path);
    d.window.close();
  }
});
test('searches by author and subject and canonical inventory data stays visible',()=>{
  const dom=fixture(), d=dom.window.document;
  const search=d.querySelector('input[type=search]'), [collection,category]=d.querySelectorAll('select');
  const fire=(el,type)=>el.dispatchEvent(new dom.window.Event(type));
  for(const query of ['steinsaltz','jewish philosophy']){
    search.value=query;fire(search,'input');
    assert.ok(d.querySelectorAll('#tcl-lending li:not([hidden])').length>0);
  }
  search.value='';fire(search,'input');
  collection.value='reference';fire(collection,'change');
  assert.equal(category.querySelector('option[value="Children\'s books"]'),null);
  assert.equal(d.querySelectorAll('#tcl-reference .tcl-card-kind').length,27);
  assert.ok(d.querySelector('#tcl-lending .tcl-card-author').textContent.includes('Steinsaltz'));
  category.selectedIndex=1;fire(category,'change');
  assert.ok(d.querySelectorAll('#tcl-reference li:not([hidden])').length<27);
  dom.window.close();
});

test('both hero links select their collection, expose controls and preserve no-script anchors',()=>{
  const dom=fixture(), d=dom.window.document;
  for(const [name,count] of [['reference',27],['lending',179]]){
    const link=d.querySelector('a[href="#tcl-'+name+'"]');
    assert.ok(link);
    link.click();
    assert.equal(d.querySelector('select').value,name);
    assert.equal(d.querySelector('.tcl-status').textContent,count+' catalogue entries');
    assert.equal(d.activeElement.textContent,'Browse the catalogue');
  }
  dom.window.close();
});
