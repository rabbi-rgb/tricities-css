const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { eventId, init, mount } = require('../community-shabbat-event.js');

const origin = 'https://www.jewishtricities.com';
const proposed = {id:'10000', title:'Community Friday Night Dinner', date:'Friday, January 8, 2027', tagline:'Good food. Good company. Shabbat together.', intro:['Join us for a Shabbat meal and good conversation with our Jewish community.'], details:[{label:'Where',value:'Coquitlam'},{label:'When',value:''}], image:{src:'/hero.webp',srcset:'/hero-480.webp 480w, /hero.webp 800w',sizes:'(max-width: 700px) 100vw, 50vw',width:800,height:450,alt:'A Shabbat table set with candles'}};
// Native nesting observed on the public Babka event. IDs and input values below are synthetic.
const fixture = `<header id="native-header"></header><div id="event"><form id="RegisterSinglePage" action="/native-registration" method="post"><div id="RegisterBody"><div id="Performances"><select name="category" id="native-category"><option value="adult">Adult</option></select><input id="native-name" name="name" required></div></div><div id="SecondaryFormItems"><div id="Summary"><input id="TotalDonation" name="TotalDonation" value="10"></div><div id="Payment"><button id="native-submit">Submit</button></div></div></form></div><footer id="native-footer"></footer>`;
const openPage = (route = '/tools/events/register_cdo/eventid/10000', html = fixture) => new JSDOM(html,{url:origin+route}).window.document;

test('routing matches only exact event paths or a unique legacy eventid',()=>{
  assert.equal(eventId(origin+'/tools/events/register_cdo/eventid/10000/?ref=preview'),'10000');
  assert.equal(eventId(origin+'/tools/events/register.asp?eventid=10000'),'10000');
  for(const path of ['/ShabbatNight','/tools/events/register.asp?eventid=10000&eventid=24379','/tools/events/register_cdo/code/secret','/tools/events/register_cdo/eventid/10000/receipt','/about?eventid=10000']) assert.equal(eventId(origin+path),null);
});

test('native form, contact fields, payment controls and listener identity are preserved',()=>{
 const d=openPage(); const form=d.getElementById('RegisterSinglePage');
 const before=form.outerHTML; const beforeNodes=[...form.querySelectorAll('*')]; const submit=d.querySelector('#native-submit'); let actions=0;
 submit.addEventListener('click',e=>{e.preventDefault(); actions++;});
 const invitation=mount(d,proposed); assert.ok(invitation); assert.equal(invitation.nextElementSibling,form);
 assert.equal(form.outerHTML,before); assert.deepEqual([...form.querySelectorAll('*')],beforeNodes);
 assert.equal(form.checkValidity(),false); submit.click(); assert.equal(actions,1);
 assert.equal(d.querySelector('#TotalDonation').value,'10');
 assert.equal(d.querySelectorAll('form').length,1);
 assert.equal(d.querySelector('a').getAttribute('href'),'#RegisterSinglePage');
 assert.equal(invitation.querySelector('h1').textContent,proposed.title);
 assert.equal(invitation.querySelector('img').getAttribute('srcset'),proposed.image.srcset);
 assert.equal(invitation.querySelectorAll('dt').length,1);
});

test('initialization is idempotent and never changes a user-entered amount',()=>{
 const d=openPage(); const first=mount(d,proposed); d.querySelector('#TotalDonation').value='17';
 assert.equal(mount(d,proposed),first); assert.equal(d.querySelectorAll('#tc-community-shabbat-intro').length,1);
 assert.equal(d.querySelector('#TotalDonation').value,'17');
});

test('other Shabbat events, generic routes, incomplete form and receipts remain unchanged',()=>{
 for(const d of [openPage('/tools/events/register_cdo/eventid/24379'),openPage('/tools/events/register_cdo/eventid/23975'),openPage('/ShabbatNight'),openPage('/tools/events/register_cdo/eventid/10000',fixture.replace('id="Performances"','id="closed"')),openPage('/tools/events/register_cdo/eventid/10000',fixture.replace('<form id','<form class="view_receipt" id'))]) {
  const before=d.body.innerHTML; assert.equal(mount(d,proposed),null); assert.equal(d.body.innerHTML,before);
 }
});

test('editable model content does not become markup or alter the native form',()=>{
 const d=openPage();const host=mount(d,{...proposed,title:'<span>Example</span>',intro:['<script>Do not interpret as HTML</script>']});
 assert.equal(host.querySelector('h1').textContent,'<span>Example</span>');assert.equal(host.querySelector('h1 > span'),null);assert.equal(host.querySelector('script'),null);
});


test('configured January event initializes itself, but historical events do not', async () => {
  for (const id of ['24617', '24379', '23975']) {
    const doc = openPage('/tools/events/register_cdo/eventid/' + id);
    init(doc);
    await new Promise(resolve => doc.addEventListener('DOMContentLoaded', resolve, {once:true}));
    const intro = doc.querySelector('#tc-community-shabbat-intro');
    if (id === '24617') {
      assert.ok(intro);
      assert.equal([...intro.querySelectorAll('dt')].find(n => n.textContent === 'When').nextElementSibling.textContent, '5:00 PM');
      assert.match(intro.textContent, /Contributions are optional/);
      assert.ok(intro.querySelector('img').src.startsWith('https://cdn.jsdelivr.net/'));
    } else assert.equal(intro, null);
  }
});


test('CMS loader adds exactly two immutable-candidate assets on the exact event and none elsewhere', () => {
  const file = require('node:fs').readFileSync(require('node:path').join(__dirname, '../deployment/chabadone-footer.html'), 'utf8');
  const block = file.match(/<script id="tc-community-shabbat-loader">([\s\S]*?)<\/script>/)[1];
  const vm = require('node:vm');
  function route(pathname, search = '') {
    const recorded = [];
    vm.runInNewContext(block, {location:{pathname,search}, URLSearchParams, window:{tcLoadPageAsset:(...args) => recorded.push(args)}});
    return recorded;
  }
  for (const [path, query] of [['/tools/events/register_cdo/eventid/24617'], ['/tools/events/register.asp','?eventid=24617']]) {
    const results = route(path, query);
    assert.deepEqual(results.map(x => x[0]), ['event:24617','event:24617']);
    assert.deepEqual(results.map(x => x[1]), ['link','script']);
    const [css, js] = [results[0][2].href, results[1][2].src];
    assert.match(css, /@[a-f0-9]{40}\/community-shabbat-event\.css$/);
    assert.equal(js, css.replace(/\.css$/, '.js'));
  }
  for (const [path, query] of [['/'], ['/ShabbatNight'], ['/tools/events/register_cdo/eventid/23975'], ['/tools/events/register_cdo/eventid/24379'], ['/tools/events/register_cdo/code/24617'], ['/tools/events/register_cdo/eventid/24617/code/test'], ['/tools/events/register.asp','?eventid=24617&eventid=23975'], ['/tools/events/register.asp','?eventid=23975'], ['/tools/events/register.asp'], ['/tools/events/register_cdo/eventid/246170']]) assert.equal(route(path,query).length, 0);
});


// The public 24617 form places the interactive iCal link in a sibling column of RegisterHeader.
test('native calendar control remains in the visible header with its original listener', () => {
  const fs = require('node:fs');
  const css = fs.readFileSync(require('node:path').join(__dirname, '../community-shabbat-event.css'), 'utf8');
  function run(extra = '') {
    const header = `<div id="RegisterHeader" class="clearfix blue f-small"><div class="clearfix float_left regular column1"><div><div class="medium bold event_name">Community Friday Night Dinner</div><div class="event_description">Welcome to the dinner.${extra}</div></div></div><div class="clearfix float_left medium column2"><div class="clearfix large bold heading">Event Info:</div><div class="clearfix medium medium_vertical_margin"><div class="g100 no_margin float_left bold label">Date</div><div class="clearfix ical_link"><a id="ICalDownload" href="#calendar"><div class="float_left">Jan 8, 2027 5:00PM</div></a></div></div></div></div>`;
    const d = openPage('/tools/events/register_cdo/eventid/10000', `<style>${css}</style>` + fixture.replace('<div id="RegisterBody">', header + '<div id="RegisterBody">'));
    const f = d.getElementById('RegisterSinglePage');
    const before = f.outerHTML;
    const ical = d.getElementById('ICalDownload');
    let clicks = 0;
    ical.addEventListener('click', e => { e.preventDefault(); ++clicks; });
    assert.ok(mount(d, proposed));
    assert.equal(f.outerHTML, before);
    assert.strictEqual(d.getElementById('ICalDownload'), ical);
    assert.ok(ical.closest('.column2'));
    for (let node = ical; node; node = node.parentElement) assert.notEqual(d.defaultView.getComputedStyle(node).display, 'none');
    assert.equal(d.defaultView.getComputedStyle(f.querySelector('.column1')).display, extra ? 'block' : 'none');
    ical.click();
    assert.equal(clicks, 1);
  }
  run();
  run('<a href="#extra">Other native action</a>');
});

test('live outer title-only sibling hides only after the invitation mounts', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '../community-shabbat-event.css'), 'utf8');
  const wrap = (extra = '') => `<style>${css}</style><div id="co_content_container"><div class="clearfix"><div class="master-content-wrapper g960"><header class="article-header cf"><h1 class="article-header__title js-page-title">Community Friday Night Dinner</h1><div>${extra}</div></header></div><div class="body_wrapper co_body">${fixture}</div></div></div>`;
  const d = openPage('/tools/events/register_cdo/eventid/10000', wrap());
  const titledWrapper = d.querySelector('.master-content-wrapper');
  assert.notEqual(d.defaultView.getComputedStyle(titledWrapper).display, 'none', 'native title is visible with no JavaScript');
  const model = {...proposed, suppressDuplicateTitle:true};
  assert.ok(mount(d, model));
  assert.equal(d.defaultView.getComputedStyle(titledWrapper).display, 'none');
  assert.notEqual(d.defaultView.getComputedStyle(d.querySelector('.body_wrapper')).display, 'none');
  for (const markup of ['<a href="#platform">Native action</a>', '<h2>Other native heading</h2>', '<div role="switch" aria-checked="false">Native option</div>', 'Native notice text']) {
    const unrelated = openPage('/tools/events/register_cdo/eventid/10000', wrap(markup));
    assert.ok(mount(unrelated, model));
    assert.notEqual(unrelated.defaultView.getComputedStyle(unrelated.querySelector('.master-content-wrapper')).display, 'none');
    const legacy = openPage('/tools/events/register_cdo/eventid/10000', `<style>${css}</style><div class="master-content-wrapper"><header class="article-header"><h1 class="js-page-title">Community Friday Night Dinner</h1><div>${markup}</div></header>${fixture}</div>`);
    assert.ok(mount(legacy, model));
    assert.notEqual(legacy.defaultView.getComputedStyle(legacy.querySelector('.article-header')).display, 'none');
  }
  const legacy = openPage('/tools/events/register_cdo/eventid/10000', `<style>${css}</style><div class="master-content-wrapper"><header class="article-header"><h1 class="js-page-title">Community Friday Night Dinner</h1><div>  </div></header>${fixture}</div>`);
  assert.ok(mount(legacy, model));
  assert.equal(legacy.defaultView.getComputedStyle(legacy.querySelector('.article-header')).display, 'none');
  assert.notEqual(legacy.defaultView.getComputedStyle(legacy.querySelector('form')).display, 'none');
  const other = openPage('/tools/events/register_cdo/eventid/24379', wrap());
  assert.equal(mount(other, model), null);
  assert.notEqual(other.defaultView.getComputedStyle(other.querySelector('.master-content-wrapper')).display, 'none');
});

test('native form design uses only the adjacent mounted invitation as its scope', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../community-shabbat-event.css'), 'utf8');
  const formCSS = src.split('/* Carry the invitation')[1];
  assert.ok(formCSS);
  const d = openPage();
  const style = d.createElement('style'); style.textContent = src; d.head.append(style);
  const offset = Array.from(style.sheet.cssRules).findIndex(r => r.selectorText?.endsWith(' + form#RegisterSinglePage'));
  assert.ok(offset > 0);
  function useScope(r) {
    if (r.cssRules) return [...r.cssRules].every(useScope);
    // Split only top-level commas. Function selector lists stay inside :is().
    let depth = 0;
    return r.selectorText.split(/(,|\(|\))/).reduce((b, t) => {
      if (t === '(') depth++;
      if (t === ')') depth--;
      if (t === ',' && depth === 0) b.push(''); else b[b.length-1] += t;
      return b;
    }, ['']).every(s => s.trim().startsWith('#tc-community-shabbat-intro + form#RegisterSinglePage'));
  }
  assert.ok([...style.sheet.cssRules].slice(offset).every(useScope));
  assert.match(formCSS, /button\.add_attendee\.button/);
  assert.match(formCSS, /button#SubmitButton/);
  const f = d.querySelector('form');
  assert.equal(d.defaultView.getComputedStyle(f).getPropertyValue('--tc-form-paper'), '');
  const before = f.outerHTML;
  assert.ok(mount(d, proposed));
  assert.equal(d.defaultView.getComputedStyle(f).getPropertyValue('--tc-form-paper'), '#fbf8f1');
  assert.equal(f.outerHTML, before);
});

test('polished registration layout leaves conditional controls to the native page', () => {
  const read = require('node:fs').readFileSync;
  const css = read(require('node:path').join(__dirname, '../community-shabbat-event.css'), 'utf8');
  const d = openPage();
  const tag = d.createElement('style'); tag.textContent = css; d.head.append(tag);
  const rules = [...tag.sheet.cssRules];
  const polishStart = rules.findIndex(r => r.selectorText?.endsWith(' + form#RegisterSinglePage') && r.style?.getPropertyValue('min-height') === '0');
  assert.ok(polishStart > 0);
  const flatten = arr => arr.flatMap(r => r.cssRules ? flatten([...r.cssRules]) : [r]);
  for (const rule of flatten(rules.slice(polishStart))) {
    // Only legacy clearfix pseudo-elements may be hidden. Conditional native controls remain vendor-owned.
    if (rule.style.getPropertyValue('display') === 'none') {
      assert.ok(rule.selectorText.split(/,\s*/).every(x => x.trim().endsWith('::after')));
    }
    for (const forbidden of ['visibility', 'pointer-events', 'order']) {
      assert.equal(rule.style.getPropertyValue(forbidden), '');
    }
  }
  const scoped = rules.slice(polishStart).filter(r => r.selectorText);
  assert.ok(scoped.some(r => r.selectorText.includes('#Totals > .clearfix') && r.style.getPropertyValue('display') === 'grid'));
  assert.ok(scoped.some(r => r.selectorText.includes('#Payment.credit_card #CreditCard')));
});

test('the native contact note clears the float without hiding real content in either column', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '../community-shabbat-event.css'), 'utf8');
  const contactRow = `<div class="clearfix small_vertical_padding">
    <div class="g140 ml140">&nbsp;</div>
    <div class="float_left left_margin"><div class="small small_top_margin"><span class="regular">*&nbsp;</span>Indicates a required field.</div></div>
  </div>`;
  const populatedRow = contactRow.replace('&nbsp;', '<label for="native-note-choice">Vendor option*</label><select id="native-note-choice" required><option>Yes</option></select>');
  const markup = `<style>${css}</style>` + fixture.replace('<div id="Payment">', `<div id="ReserversInformation">${contactRow}${populatedRow}</div><div id="Payment">${contactRow}`);
  for (const id of ['24617', '24379']) {
    const d = openPage(`/tools/events/register_cdo/eventid/${id}`, markup);
    const form = d.getElementById('RegisterSinglePage');
    const html = form.outerHTML;
    if (id === '24617') assert.ok(mount(d, {...proposed, id}));
    const selector = '#tc-community-shabbat-intro + form#RegisterSinglePage #ReserversInformation .small_vertical_padding > .left_margin:has(> .small.small_top_margin)';
    const rule = [...d.styleSheets[0].cssRules].find(r => r.selectorText === selector);
    assert.ok(rule);
    assert.deepEqual(Array.from(rule.style), ['clear']);
    assert.equal(rule.style.getPropertyValue('clear'), 'both');
    const matched = [...d.querySelectorAll(rule.selectorText)];
    assert.deepEqual(matched, id === '24617' ? [...d.querySelectorAll('#ReserversInformation .left_margin')] : []);
    assert.equal(matched.some(node => node.contains(d.querySelector('#native-note-choice'))), false);
    assert.equal(d.querySelector('#native-note-choice').required, true);
    assert.equal(matched.includes(d.querySelector('#Payment .left_margin')), false);
    assert.equal(form.outerHTML, html);
  }
});

test('attendee layout handles both native phone and desktop row shapes without editing fields', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '../community-shabbat-event.css'), 'utf8');
  const namesPhone = `<div class="clearfix small_top_padding small_horizontal_padding">
    <div class="inline_block small_bottom_margin"><input class="co_form_input" name="firstname_res1" placeholder="First Name"></div>
    <div class="inline_block small_bottom_margin"><input class="co_form_input" name="lastname_res1" placeholder="Last Name"></div>
    <div class="seat_selection inline_block" style="display:none"></div><div class="embedded_form clearfix"></div>
  </div>`;
  const phone = `<div class="inline_block" id="reservation_res1_index">1</div><div class="float_right medium_horizontal_padding"><div class="inline_block">Adults (12+)</div><div class="price-display" style="display:none"></div><button class="remove_reservation" type="button" value="res1">×</button></div>${namesPhone}`;
  const desktop = `<div class="g20" id="reservation_res1_index">1</div><div class="g120"><input class="co_form_input" name="firstname_res1"></div><div class="g140"><input class="co_form_input" name="lastname_res1"></div><div class="seat_selection" style="display:none"></div><div class="g100">Adults (12+)</div><div class="g40"><button class="remove_reservation" type="button" value="res1">×</button></div><div class="price-display" style="display:none"></div>`;
  for (const [shape, native] of [['phone', phone], ['desktop', desktop]]) {
    const markup = `<style>${css}</style>` + fixture.replace('<select name="category"', `<div id="performance_33392_reservations"><div class="reservation"><div class="medium_vertical_padding">${native}</div></div></div><select name="category"`);
    const d = openPage('/tools/events/register_cdo/eventid/24617', markup);
    const f = d.getElementById('RegisterSinglePage');
    const before = f.outerHTML;
    const inputs = [...f.querySelectorAll('.reservation input')];
    const remove = f.querySelector('.remove_reservation');
    let clicks = 0;
    remove.addEventListener('click', () => { clicks++; });
    assert.ok(mount(d, {...proposed, id:'24617'}));
    const rules = [...d.styleSheets[0].cssRules];
    const handset = rules.find(r => r.selectorText?.endsWith(':has(> .clearfix.small_top_padding.small_horizontal_padding)'));
    const small = rules.find(r => r.conditionText === '(max-width: 699px)');
    const compactDesktop = [...small.cssRules].find(r => r.selectorText?.endsWith(':has(> .g120 > input)'));
    assert.equal(d.querySelectorAll(handset.selectorText).length, shape === 'phone' ? 1 : 0);
    assert.equal(d.querySelectorAll(compactDesktop.selectorText).length, shape === 'desktop' ? 1 : 0);
    assert.deepEqual(inputs, [...f.querySelectorAll('.reservation input')]);
    assert.equal(f.querySelector('.remove_reservation'), remove);
    assert.equal(remove.type, 'button');
    assert.equal(remove.value, 'res1');
    assert.equal(f.outerHTML, before);
    remove.click();
    assert.equal(clicks, 1);
  }
});
