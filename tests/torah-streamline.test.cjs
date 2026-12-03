const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync('release-evidence/torah-after-streamline-20261203.html', 'utf8');
function load(now) {
  const dom = new JSDOM(source, { runScripts: 'outside-only', url: 'https://www.jewishtricities.com/6736121' });
  const w = dom.window;
  const RealDate = w.Date;
  w.Date = class extends RealDate { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return new RealDate(now).getTime(); } };
  w.matchMedia = () => ({ matches: true });
  for (const script of w.document.scripts) w.eval(script.textContent);
  return dom;
}
test('the carousel is the only next-class feature and initializes without the banner', () => {
  const dom = load('2026-12-03T18:00:00Z');
  try {
    const d = dom.window.document;
    assert.equal(d.querySelector('[data-next-lesson]'), null);
    assert.equal(d.querySelectorAll('.lesson-carousel').length, 1);
    assert.equal(d.querySelectorAll('.lesson-track [data-lesson]').length, 11);
    assert.equal(d.querySelector('.is-featured-lesson time').dateTime, '2026-12-15');
    assert.equal(d.querySelector('#registration-view').hidden, false);
  } finally { dom.window.close(); }
});
for (const [now, next] of [
  ['2026-12-16T03:30:00Z', '2026-12-22'],
  ['2027-01-27T04:00:00Z', '2027-03-09'],
  ['2027-04-14T03:30:00Z', null]
]) {
  test('banner removal preserves automatic rollover at ' + now, () => {
    const dom = load(now);
    try {
      const d = dom.window.document;
      assert.equal(d.querySelector('.is-featured-lesson time')?.dateTime || null, next);
      assert.equal(d.querySelector('.lesson-carousel').hidden, !next);
      assert.equal(d.querySelector('#registration-view').hidden, !next);
      assert.equal(d.querySelector('[data-no-upcoming]').hidden, !!next);
    } finally { dom.window.close(); }
  });
}
