const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync('release-evidence/torah-before-carousel-20261203.html', 'utf8');
const script = fs.readFileSync('torah-carousel.js', 'utf8');
function setup() {
  const dom = new JSDOM(source, { runScripts: 'outside-only', url: 'https://www.jewishtricities.com/6736121' });
  const w = dom.window;
  w.matchMedia = () => ({ matches: true });
  const original = [...w.document.querySelectorAll('[data-lesson]')];
  const iframe = w.document.querySelector('#torah-native-form');
  w.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.matches('[data-lesson]')) {
      const track = this.parentElement;
      const items = [...track.children].filter(c => !c.hidden);
      const left = items.indexOf(this) * 320 - track.scrollLeft;
      return { left, right: left + 300, width: 300 };
    }
    return { left: 0, right: 620, width: 620 };
  };
  Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { get: () => 620 });
  Object.defineProperty(w.HTMLElement.prototype, 'scrollWidth', { get() { return [...this.children].filter(c => !c.hidden).length * 320 - 20; } });
  w.HTMLElement.prototype.scrollTo = function ({ left }) { this.scrollLeft = Math.max(0, Math.min(left, this.scrollWidth - this.clientWidth)); this.dispatchEvent(new w.Event('scroll')); };
  w.eval(script);
  return { dom, w, original, iframe, track: w.document.querySelector('.lesson-track') };
}
test('carousel preserves original lesson nodes, details, native form and JLI pause', () => {
  const { dom, w, original, iframe, track } = setup();
  try {
    assert.deepEqual([...track.children], original);
    assert.equal(w.document.querySelector('#torah-native-form'), iframe);
    assert.equal(track.querySelectorAll('details').length, 9);
    assert.equal(w.document.querySelector('[data-break-until]').parentElement.id, 'season');
    assert.match(original[0].querySelector('time').textContent, /2026/);
    w.eval(script);
    assert.equal(w.document.querySelectorAll('.lesson-carousel').length, 1);
  } finally { dom.window.close(); }
});
test('arrows and keyboard navigate without submitting or moving form focus', () => {
  const { dom, w, track } = setup();
  try {
    const buttons = [...w.document.querySelectorAll('.carousel-arrow')];
    assert.ok(buttons.every(b => b.type === 'button'));
    assert.equal(buttons[0].disabled, true);
    buttons[1].click();
    assert.equal(track.scrollLeft, 320);
    track.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    assert.equal(track.scrollLeft, 0);
    for (let i = 0; i < 15; i++) buttons[1].click();
    assert.equal(buttons[1].disabled, true);
    buttons[0].click();
    assert.equal(buttons[1].disabled, false);
  } finally { dom.window.close(); }
});
test('date rollover removes expired cards from navigation and handles season end', async () => {
  const { dom, w, original } = setup();
  try {
    original[0].hidden = true;
    await new Promise(resolve => w.setTimeout(resolve, 0));
    assert.match(w.document.querySelector('.carousel-position').textContent, /10$/);
    original.forEach(card => { card.hidden = true; });
    await new Promise(resolve => w.setTimeout(resolve, 0));
    assert.equal(w.document.querySelector('.lesson-carousel').hidden, true);
  } finally { dom.window.close(); }
});
