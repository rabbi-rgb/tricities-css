const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');

test('month groups follow availability and topic labels preserve native date submission', () => {
  const source = fs.readFileSync('release-evidence/torah-after-editorial.html', 'utf8');
  const dom = new JSDOM(source, { runScripts: 'outside-only', url: 'https://www.jewishtricities.com/6736121' });
  const w = dom.window;
  const RealDate = w.Date;
  w.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : ['2027-01-03T18:00:00Z'])); }
  };
  w.matchMedia = () => ({ matches: true });
  const frame = w.document.querySelector('#torah-native-form');
  const doc = frame.contentDocument;
  doc.append(doc.createElement('html'));
  doc.documentElement.innerHTML = '<head></head><body><form id="7537433" action="/register"><ul><li id="id_4"></li><li id="id_8"><textarea id="input_8" name="q8_input8"></textarea></li></ul></form></body>';
  const originalNotes = doc.querySelector('#input_8');
  try {
    for (const script of w.document.scripts) w.eval(script.textContent);
    const groups = [...doc.querySelectorAll('.torah-date-month')];
    assert.equal(groups.length, 4);
    assert.equal(groups[0].hidden, true);
    assert.equal(groups[1].hidden, false);
    assert.match(groups[1].textContent, /Before You Say a Word/);
    for (const input of [...groups[1].querySelectorAll('input')].slice(0, 2)) {
      input.checked = true;
      input.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
    assert.equal(doc.querySelector('#input_8'), originalNotes);
    assert.equal(originalNotes.value, 'Class dates: Jan 5, 2027 | Jan 12, 2027');
    assert.equal(originalNotes.form.getAttribute('action'), '/register');
  } finally {
    dom.window.close();
  }
});
