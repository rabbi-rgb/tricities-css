const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const code = fs.readFileSync('torah-cohesion.js', 'utf8');
test('form refinement preserves native nodes, choices, submission contract and listeners', () => {
  const dom = new JSDOM('<div id="torah-v2"><p class="carousel-hint" id="hint">Swipe</p><div class="lesson-track" aria-describedby="hint"></div><iframe id="torah-native-form"></iframe></div>', { runScripts: 'outside-only' });
  const w = dom.window;
  const frame = w.document.querySelector('iframe');
  const d = frame.contentDocument;
  d.body.innerHTML = '<form id="7537433" action="/native-register" method="post"><input id="input_1" name="name"><input id="date-choice" type="checkbox" name="dates" checked><textarea name="q8_input8" id="input_8">Class dates: Dec 15, 2026</textarea><button type="submit">Save my seat</button></form>';
  const nodes = [...d.querySelectorAll('form,input,textarea,button')];
  let changes = 0;
  nodes[2].addEventListener('change', () => changes++);
  try {
    w.eval(code); w.eval(code); frame.dispatchEvent(new w.Event('load'));
    assert.deepEqual([...d.querySelectorAll('form,input,textarea,button')], nodes);
    assert.equal(d.querySelector('#date-choice').checked, true);
    assert.equal(d.querySelector('#input_8').value, 'Class dates: Dec 15, 2026');
    assert.equal(d.querySelector('form').getAttribute('action'), '/native-register');
    d.querySelector('#date-choice').dispatchEvent(new w.Event('change'));
    assert.equal(changes, 1);
    assert.equal(d.querySelectorAll('#torah-cohesive-form').length, 1);
    assert.equal(w.document.querySelector('.carousel-hint'), null);
    assert.equal(w.document.querySelector('.lesson-track').hasAttribute('aria-describedby'), false);
    const rules = [...d.querySelector('#torah-cohesive-form').sheet.cssRules];
    const selected = rules.find(r => r.selectorText === '#torah-class-dates label:has(:checked)');
    assert.equal(selected.style.getPropertyValue('background'), '#f3ece7');
  } finally { dom.window.close(); }
});
test('unrelated pages are untouched', () => {
  const dom = new JSDOM('<p>Other page</p>', { runScripts: 'outside-only' });
  try { const before = dom.window.document.documentElement.outerHTML; dom.window.eval(code); assert.equal(dom.window.document.documentElement.outerHTML, before); }
  finally { dom.window.close(); }
});
test('simplified essentials preserve every lesson date and the native form iframe', () => {
  const before = new JSDOM(fs.readFileSync('release-evidence/torah-before-cohesion-20261203.html', 'utf8'));
  const after = new JSDOM(fs.readFileSync('release-evidence/torah-after-cohesion-20261203.html', 'utf8'));
  try {
    const dates = d => [...d.window.document.querySelectorAll('[data-lesson] time')].map(e => e.dateTime);
    assert.deepEqual(dates(after), dates(before));
    assert.equal(after.window.document.querySelector('#torah-native-form').outerHTML, before.window.document.querySelector('#torah-native-form').outerHTML);
    assert.equal(after.window.document.querySelector('.facts'), null);
    assert.match(after.window.document.querySelector('.class-essentials').textContent, /7:30–8:30 PM.*Coquitlam or Zoom.*Free/);
  } finally { before.window.close(); after.window.close(); }
});
