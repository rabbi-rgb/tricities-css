const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname,'../homepage-polish.js'),'utf8');
const shared = source.slice(source.indexOf('/* Shared Welcome navigation'));
function page(id) {
  const dom = new JSDOM('<article class="content"><div class="tc-welcome-page"><form class="userform-form" id="'+id+'"><input id="input_5" name="optin" type="checkbox" checked><button id="input_2" type="submit">Send</button></form></div></article>', {url:'https://www.jewishtricities.com/'+id,runScripts:'outside-only'});
  dom.window.eval(shared);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return dom;
}
test('Welcome navigation and compact layout are limited to Welcome pages', () => {
  for (const id of ['5827405','6319373','7769248','7769613','5918232','7769253','6736431']) {
    const dom=page(id); const d=dom.window.document;
    assert.ok(d.documentElement.classList.contains('tc-welcome-layout'));
    assert.equal(d.querySelectorAll('.tc-welcome-section-nav').length,1);
    assert.equal(d.querySelector('.tc-welcome-section-nav a[href="/6319373"]').textContent,'Meet Us');
    assert.ok(d.querySelector('#tc-welcome-compact-css').textContent.includes('max-width: 860px'));
    assert.equal(d.querySelector('.tc-welcome-section-nav [aria-current]').getAttribute('href'),'/'+(id==='6736431'?'7769253':id));
    dom.window.close();
  }
  for (const id of ['5995797','7769586','7769683']) {
    const dom=page(id); assert.equal(dom.window.document.querySelector('#tc-welcome-compact-css'),null);
    assert.equal(dom.window.document.querySelector('#input_5').checked,true);
    dom.window.close();
  }
});
test('Newcomer opt-in is initially off, but later user choice is retained', () => {
  const dom=page('7769613'); const input=dom.window.document.querySelector('#input_5');
  assert.equal(input.checked,false); assert.equal(input.defaultChecked,false);
  input.checked=true;
  dom.window.dispatchEvent(new dom.window.Event('load'));
  assert.equal(input.checked,true);
  assert.equal(dom.window.document.querySelectorAll('#tc-welcome-compact-css').length,1);
  dom.window.close();
});

test('Welcome hero uses a directional editorial overlay and responsive centered title', () => {
  const dom=page('5827405');
  const css=dom.window.document.querySelector('#tc-welcome-compact-css').textContent;
  assert.match(css, /welcome-community-group\.webp/);
  assert.match(css, /background-position: center, center 42%/);
  assert.match(css, /background-position: center, center 36%/);
  assert.ok(css.includes('clamp(285px, 26vw, 380px)'));
  assert.ok(css.includes('clamp(210px, 58vw, 265px)'));
  assert.ok(css.includes('linear-gradient(90deg, rgba(13,36,39,.94)'));
  assert.equal((css.match(/text-align: center !important/g)||[]).length,2);
  assert.ok(!css.includes('text-align: left !important'));
  assert.ok(css.includes('font-weight: 500 !important'));
  assert.ok(css.includes('max-width: 860px !important'));
  assert.ok(css.includes('padding-top: 8px !important'));
  assert.ok(css.includes('align-items: center !important'));
  assert.ok(css.includes('font-size: clamp(40px, 10vw, 52px)'));
  assert.ok(css.includes('white-space: normal !important'));
  dom.window.close();
});
