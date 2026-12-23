const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const css = fs.readFileSync('site-theme.css', 'utf8');
const spacing = css.split('/* Reduce top space above Hebrew School registration form */')[1]
  .split('/* ============================================================')[0];

function page(classes, school, protectedClass = "") {
  return new JSDOM(`<!doctype html><html class="${protectedClass}"><head><style>
    .master-content-wrapper {padding-top:40px;padding-bottom:40px}
    .article-header {padding-top:40px;padding-bottom:40px}
    ${spacing}</style></head><body class="${classes}">
    ${school ? '<div class="chabad_content_head"></div><form id="6458566"></form>' : ''}
    <div class="master-content-wrapper"><div class="article-header"><h1 class="article-header__title">Page title</h1></div></div>
    </body></html>`);
}

test('registration spacing preserves native article, regular page and protected minisite headers', () => {
  for (const classes of ['cco_body sites-article home', 'cco_body sites-article', 'cco_body tc-chai', 'cco_body tc-high-holidays-minisite']) {
    const dom = page(classes, false);
    for (const selector of ['.article-header', '.master-content-wrapper']) {
      assert.equal(dom.window.getComputedStyle(dom.window.document.querySelector(selector)).paddingTop, '40px', classes);
    }
    dom.window.close();
  }
});

test('Hebrew School registration retains its compact spacing', () => {
  const dom = page('cco_body form secure section_branch sites-article', true);
  for (const selector of ['.article-header', '.master-content-wrapper']) {
    assert.equal(dom.window.getComputedStyle(dom.window.document.querySelector(selector)).paddingTop, '10px');
  }
  dom.window.close();
});

test('mobile local-navigation hiding does not match other section titles', () => {
  const mobile = css.split('/* Hide unwanted mobile local navigation title at bottom of pages */')[1].split('/* Subscribe thank-you message */')[0];
  const selector = mobile.slice(mobile.indexOf('{') + 1, mobile.indexOf('{', mobile.indexOf('{') + 1)).trim();
  const dom = new JSDOM('<!doctype html><html><body class="cco_body sites-article"><div class="section_title" id="article-title">Article section</div><div class="co_local_menu"><div class="section_title" id="menu-title">Local navigation</div></div></body></html>');
  assert.equal(dom.window.document.querySelector('#article-title').matches(selector), false);
  assert.equal(dom.window.document.querySelector('#menu-title').matches(selector), true);
  dom.window.close();
});

// Production protection markers live on the html element, including forms.
test('protected custom sites never inherit school header spacing, even with the school form', () => {
  for (const marker of ['tc-chai', 'tc-high-holidays-minisite']) {
    const dom = page('cco_body form sites-article', true, marker);
    assert.equal(dom.window.getComputedStyle(dom.window.document.querySelector('.article-header')).paddingTop, '40px');
    dom.window.close();
  }
});

test('Hebrew School header has room for long names without changing other native themes', () => {
  const rule = css.slice(css.indexOf('/* Native Hebrew School theme:'));
  const school = new JSDOM(`<!doctype html><html><head><link rel="stylesheet" href="/themes/hebrew_school/new-styles.css"><style>${rule}</style></head><body><div id="chabad_head"><div class="chabad_content_head"><div class="chabad_titles"><p class="HeaderTitle">Tri-City Chabad Hebrew Schools</p></div></div></div></body></html>`);
  const title = school.window.document.querySelector('.HeaderTitle');
  assert.equal(school.window.getComputedStyle(title).marginLeft, 'auto');
  assert.equal(school.window.getComputedStyle(title).lineHeight, '1.15');
  school.window.document.querySelector('link').remove();
  assert.notEqual(school.window.getComputedStyle(title).lineHeight, '1.15');
  school.window.close();
});

test('phone recipe categories stack within the content width', () => {
  const start = css.indexOf('@media screen and (max-width: 640px) {', css.indexOf('content="420700"'));
  const media = css.slice(start, css.indexOf('\n}\n', start) + 3);
  const body = media.slice(media.indexOf('{') + 1, media.lastIndexOf('}'));
  const dom = new JSDOM(`<!doctype html><html><head><meta name="scope-aid" content="102819"><style>${body}</style></head><body><table id="BodyWrapper" class="co_index double nested"><tbody><tr class="row"><td class="item left_column">Latkes</td><td class="separator"></td><td class="item right_column">Doughnuts</td></tr></tbody></table></body></html>`);
  for (const item of dom.window.document.querySelectorAll('td.item')) {
    assert.equal(dom.window.getComputedStyle(item).display, 'block');
    assert.equal(dom.window.getComputedStyle(item).width, '100%');
  }
  assert.equal(dom.window.getComputedStyle(dom.window.document.querySelector('td.separator')).display, 'none');
  dom.window.close();
});

test('mobile school homepage lets the title and subtitle flow inside the hero', () => {
  const start = css.indexOf('@media', css.indexOf('/* Keep the school homepage copy'));
  const rules = css.slice(start, css.indexOf('\n}\n', start) + 2);
  const declarations = rules.slice(rules.indexOf('{') + 1, rules.lastIndexOf('}'));
  const dom = new JSDOM(`<!doctype html><html><head><link rel="stylesheet" href="/themes/hebrew_school/new-styles.css"><style>${declarations}</style></head><body class="section_root mobile"><div id="chabad_body_page"><div id="chabad_head"><div class="chabad_content_head"><table><tbody><tr><td><p class="HeaderTitle">Tri-City Chabad Hebrew School</p></td></tr><tr><td class="chabad_text_head"><div class="HeaderDescription">Inspiring Jewish Pride and Identity in Jewish Children<br></div></td></tr></tbody></table></div></div></div></body></html>`);
  const { document } = dom.window;
  const style = (selector) => dom.window.getComputedStyle(document.querySelector(selector));

  assert.match(rules, /max-width: 767px/);
  assert.equal(style('.chabad_content_head').height, 'auto');
  assert.equal(style('.chabad_content_head').minHeight, '248px');
  assert.equal(style('.HeaderTitle').padding, '0px');
  assert.equal(style('.HeaderDescription').lineHeight, '1.35');

  document.body.classList.remove('section_root');
  assert.equal(style('.chabad_content_head').minHeight, '');
  dom.window.close();
});


test('school navigation wraps and registration stays in the normal flow on narrow screens', () => {
  const start = css.indexOf('/* The native school menu has a fixed');
  const end = css.indexOf('/* Light Up 2026 survey.', start);
  assert.ok(start >= 0 && end > start, 'the complete school-specific block exists');
  const rule = css.slice(start, end).trimEnd();
  assert.match(rule, /@media screen and \(max-width: 1024px\)\s*\{/);
  // jsdom does not evaluate media queries. Exercise all declarations inside this one,
  // rather than stripping the outer braces from the rest of the shared stylesheet.
  const body = rule.slice(rule.indexOf('{') + 1, rule.lastIndexOf('}'));
  const dom = new JSDOM(`<!doctype html><html><head><link rel="stylesheet" href="/themes/hebrew_school/new-styles.css"><style>${body}</style></head><body><div id="chabad_head"><div class="navLogo"><div class="NavButton"><a href="/6458566">Register Here</a></div></div><div id="navigation"><div class="chabad_menu_content"><ul id="menu"><li>Home</li><li>Curriculum</li></ul></div></div></div></body></html>`);
  const { document } = dom.window;
  const checks = [['#menu','flexWrap','wrap'],['.NavButton','position','static'],['#chabad_head','height','auto']];
  for (const [sel, name, expected] of checks) assert.equal(dom.window.getComputedStyle(document.querySelector(sel))[name], expected);
  for (const marker of ['tc-chai','tc-high-holidays-minisite']) {
    document.documentElement.classList.add(marker);
    for (const [sel, name, expected] of checks) assert.notEqual(dom.window.getComputedStyle(document.querySelector(sel))[name], expected, marker);
    document.documentElement.classList.remove(marker);
  }
  document.querySelector('link').remove();
  for (const [sel, name, expected] of checks) assert.notEqual(dom.window.getComputedStyle(document.querySelector(sel))[name], expected, 'without the Hebrew School stylesheet');
  dom.window.close();
});

test('syndicated home classes cannot turn the wordmark white without the Tri-Cities hero',()=>{
 const shared=css.split("/* Keep ChabadOne's menu")[1].split('/* Native Hebrew School theme:')[0];
 assert.doesNotMatch(shared,/body\.home |:not\(\.home/);
 assert.match(shared,/body:not\(:has\(#tc-home-v3 \.hero-slide\)\) #header #header_branding \.site_title/);
 assert.match(shared,/body #header\.on-scroll #header_branding \.site_title \{\s*color:#15697c!important;-webkit-text-fill-color:#15697c!important/);
});
