const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, VirtualConsole } = require('jsdom');

function refinementRules() {
  const css = fs.readFileSync('site-theme.css', 'utf8');
  const marker = '/* Weekly Torah Class — illustrated page refinement, December 2026.';
  const start = css.indexOf(marker);
  assert.notEqual(start, -1, 'the page refinement exists');
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.message));
  const dom = new JSDOM('<!doctype html><style></style>', { virtualConsole });
  const style = dom.window.document.querySelector('style');
  const end = css.indexOf('WELCOME SECTION', start);
  assert.ok(end > start, 'the later, unrelated Welcome rules are not part of the Torah test');
  const nextBlock = css.lastIndexOf('/*', end);
  assert.ok(nextBlock > start, 'the section boundary is a CSS comment');
  style.textContent = css.slice(start, nextBlock);
  assert.ok(style.sheet, 'the refinement stylesheet parses');
  assert.deepEqual(errors, []);
  return { dom, rules: Array.from(style.sheet.cssRules) };
}

test('phone simplification is confined to phones and overrides the dark card text', () => {
  const css = fs.readFileSync('torah-schedule-polish-20261203.css', 'utf8');
  const mobile = css.slice(css.indexOf('/* A quieter phone layout.'));
  const dom = new JSDOM('<!doctype html><style></style>');
  try {
    const style = dom.window.document.querySelector('style');
    style.textContent = mobile;
    const rules = Array.from(style.sheet.cssRules);
    assert.equal(rules.length, 1, 'no overrides escape the phone breakpoint');
    assert.equal(rules[0].conditionText, '(max-width: 600px)');
    const children = Array.from(rules[0].cssRules);
    for (const rule of children) {
      assert.match(rule.selectorText, /^body #torah-v2 /);
    }
    for (const selector of ['.next-copy .kicker', '.next-copy time', '.next-copy h2']) {
      const rule = children.find(item => item.selectorText === 'body #torah-v2 ' + selector);
      assert.equal(rule.style.getPropertyPriority('color'), 'important', 'light desktop colors must not survive on the ivory card');
    }
  } finally { dom.window.close(); }
});

test('Weekly Torah Class refinement stays scoped inside its page root', () => {
  const { dom, rules } = refinementRules();
  try {
    function checkRules(items) {
      for (const rule of items) {
        if (rule.selectorText) {
          for (const selector of rule.selectorText.split(',')) {
            assert.match(selector.trim(), /^body #torah-v2(?:\s|$)/);
          }
        }
        if (rule.cssRules) checkRules(Array.from(rule.cssRules));
      }
    }
    checkRules(rules);
  } finally {
    dom.window.close();
  }
});

test('light text on burgundy panels overrides shared important paragraph colors', () => {
  const { dom, rules } = refinementRules();
  try {
    const expected = new Map([
      ['body #torah-v2 .next-copy .kicker', '#e5caa9'],
      ['body #torah-v2 .next-copy time', '#f0e1d9'],
      ['body #torah-v2 .next-copy h2', '#fffdf9'],
      ['body #torah-v2 .next-copy .next-description', '#f2e7e2'],
      ['body #torah-v2 .facts .kicker', '#60303b']
    ]);
    for (const [selector, color] of expected) {
      const rule = rules.find(item => item.selectorText === selector);
      assert.ok(rule, selector);
      assert.equal(rule.style.getPropertyValue('color'), color, selector);
      assert.equal(rule.style.getPropertyPriority('color'), 'important', selector);
    }
  } finally {
    dom.window.close();
  }
});
