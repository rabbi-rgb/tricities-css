const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
test('removing the JLI notice preserves the class dates and native registration frame', () => {
  const before = new JSDOM(fs.readFileSync('release-evidence/torah-before-finishing-20261203.html', 'utf8'));
  const after = new JSDOM(fs.readFileSync('release-evidence/torah-after-finishing-20261203.html', 'utf8'));
  try {
    const dates = d => [...d.window.document.querySelectorAll('[data-lesson] time')].map(e => e.dateTime);
    assert.deepEqual(dates(after), dates(before));
    assert.equal(after.window.document.querySelector('.schedule-break'), null);
    assert.equal(after.window.document.querySelector('#torah-native-form').outerHTML, before.window.document.querySelector('#torah-native-form').outerHTML);
    assert.match(after.window.document.querySelector('[data-register-link]').getAttribute('href'), /^#register$/);
  } finally { before.window.close(); after.window.close(); }
});
test('intro animation respects reduced-motion preferences and never hides content', () => {
  const dom = new JSDOM('<style></style>');
  try {
    const style = dom.window.document.querySelector('style');
    style.textContent = fs.readFileSync('torah-finishing.css', 'utf8');
    function inspect(rules, media = '') {
      for (const rule of rules) {
        if (rule.style?.getPropertyValue('animation')) assert.match(media, /prefers-reduced-motion: no-preference/);
        if (rule.style) assert.notEqual(rule.style.getPropertyValue('opacity'), '0');
        if (rule.cssRules) inspect([...rule.cssRules], rule.conditionText || media);
      }
    }
    inspect([...style.sheet.cssRules]);
  } finally { dom.window.close(); }
});
