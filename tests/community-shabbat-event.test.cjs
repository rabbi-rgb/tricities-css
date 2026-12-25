const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { eventId, init, mount, mountReceipt } = require('../community-shabbat-event.js');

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


const receiptPath = '/tools/events/register_cdo/code/' + 'a'.repeat(64); // Synthetic, not a real receipt URL.
const rebook = 'http://JewishTriCities.com/tools/events/register.asp?eventid=24617&new=true';
function receiptFixture(href = rebook) {
  return `<div id="co_content_container"><header class="article-header cf"><h1 class="js-page-title">Community Friday Night Dinner</h1></header>
    <form id="RegisterSinglePage" class="view_receipt" method="post"><div id="RegisterHeader"><a id="ICalDownload">Calendar</a></div>
    <div id="RegisterBody"><div><div class="thank_you">Thank you, your reservation has been received!</div></div>
    <div class="clearfix"><a id="receipt-print">Print this page</a></div><div id="ReservationSummary"><table class="item-table"><tr><td>Sample Guest</td><td>$0.00</td></tr></table></div>
    <div class="clearfix"><a href="${href.replaceAll('&','&amp;')}"><div id="AnotherReservationButton_wrapper"><button type="button" id="AnotherReservationButton">Make additional reservations</button></div></a></div></div></form></div>`;
}
const excludedReceipts = [
  [receiptPath, receiptFixture(rebook.replace('24617','24537'))],
  [receiptPath, receiptFixture(rebook + '&eventid=24617')],
  [receiptPath, receiptFixture(rebook + '&new=false')],
  [receiptPath, receiptFixture(rebook.replace('JewishTriCities.com','other.example'))],
  [receiptPath, receiptFixture(rebook.replace('JewishTriCities.com','other.example@JewishTriCities.com'))],
  [receiptPath, receiptFixture(rebook.replace('register.asp','calendar.asp'))],
  [receiptPath, receiptFixture().replace('class="view_receipt"','')],
  [receiptPath, receiptFixture().replace('class="item-table"','')],
  [receiptPath, receiptFixture().replace('id="AnotherReservationButton"','')],
  [receiptPath, receiptFixture().replace('id="AnotherReservationButton_wrapper"','')],
  [receiptPath, receiptFixture().replace('<form','<a href="/tools/events/register.asp?eventid=24617">Link outside form</a><form').replace('eventid=24617&amp;','eventid=24537&amp;')],
  [receiptPath, receiptFixture(rebook.replace('24617','246170'))],
  [receiptPath + '/extra', receiptFixture()],
  ['/tools/events/register_cdo/code/24617', receiptFixture()]
];

test('CMS loader adds exactly two pinned assets only on the exact event and its proved receipts', () => {
  const file = require('node:fs').readFileSync(require('node:path').join(__dirname, '../deployment/chabadone-footer.html'), 'utf8');
  const block = file.match(/<script id="tc-community-shabbat-loader">([\s\S]*?)<\/script>/)[1];
  const vm = require('node:vm');
  function route(pathname, search = '', html = '') {
    const recorded = [];
    const document = openPage(pathname + search, html);
    vm.runInNewContext(block, {document, location:document.location, URL, URLSearchParams, window:{tcLoadPageAsset:(...args) => recorded.push(args)}});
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
  const receipt = route(receiptPath, '', receiptFixture());
  const registration = route('/tools/events/register_cdo/eventid/24617');
  assert.equal(receipt.length, 2);
  assert.deepEqual(receipt.map(x => x[0]), ['receipt', 'receipt']);
  assert.deepEqual(receipt.map(x => x[2].href || x[2].src), registration.map(x => x[2].href || x[2].src));
  assert.deepEqual(receipt.map(x => x[2].referrerpolicy), ['no-referrer','no-referrer']);
  for (const [path, html] of excludedReceipts) assert.equal(route(path, '', html).length, 0);

});


test('confirmed receipt gets a single presentation hero and its native receipt and controls are byte-for-byte unchanged', async () => {
  const d = openPage(receiptPath, receiptFixture());
  const form = d.querySelector('form');
  const old = form.outerHTML;
  const before = [...form.querySelectorAll('*')];
  let printed = 0;
  d.querySelector('#receipt-print').addEventListener('click', () => printed++);
  init(d);
  await new Promise(resolve => d.addEventListener('DOMContentLoaded', resolve, {once:true}));
  init(d);
  const hero = d.querySelector('#tc-community-shabbat-receipt');
  assert.ok(hero);
  assert.equal(d.querySelectorAll('#tc-community-shabbat-receipt').length, 1);
  assert.equal(hero.nextElementSibling, form);
  assert.equal(hero.hidden, true, 'no stylesheet means the native receipt remains visible instead');
  assert.equal(hero.querySelector('h1').textContent, 'Community Friday Night Dinner');
  assert.equal(hero.querySelector('img').referrerPolicy, 'no-referrer');
  assert.equal(d.querySelector('#tc-community-shabbat-intro'), null);
  assert.equal(old, form.outerHTML);
  assert.deepEqual([...form.querySelectorAll('*')], before);
  d.querySelector('#receipt-print').click();
  assert.equal(printed, 1);
  d.defaultView.close();
  for (const [path, html] of excludedReceipts) {
    const invalid = openPage(path, html);
    const htmlBefore = invalid.body.innerHTML;
    mountReceipt(invalid);
    assert.equal(invalid.body.innerHTML, htmlBefore);
    invalid.defaultView.close();
  }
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
  const style = d.createElement('style'); style.textContent = src.split('/* Confirmation only.')[0]; d.head.append(style);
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
  const tag = d.createElement('style'); tag.textContent = css.split('/* Confirmation only.')[0]; d.head.append(tag);
  const rules = [...tag.sheet.cssRules];
  const polishStart = rules.findIndex(r => r.selectorText?.endsWith(' + form#RegisterSinglePage') && r.style?.getPropertyValue('min-height') === '0');
  assert.ok(polishStart > 0);
  const flatten = arr => arr.flatMap(r => r.cssRules ? flatten([...r.cssRules]) : [r]);
  for (const rule of flatten(rules.slice(polishStart))) {
    // The only new hidden items are cosmetic: a blank list's legacy column labels and a decorative icon.
    if (rule.style.getPropertyValue('display') === 'none') {
      const emptyGuestsHeader = rule.selectorText.endsWith('#performance_33392[data-attendees-count="0"] #performance_33392_reservations > .clearfix.medium_top_margin:has(> .g120.bold, > .g140.bold):not(:has(input, select, textarea, button, a))');
      const decorativeAddIcon = rule.selectorText.endsWith('#performance_33392_additionalsToggle .toggle_message .fa-plus:empty::before');
      const replacedGuestNotice = rule.selectorText.endsWith('#ValidationNotice.tc-known-empty-guest-notice');
      assert.ok(emptyGuestsHeader || decorativeAddIcon || replacedGuestNotice || rule.selectorText.split(/,\s*/).every(x => x.trim().endsWith('::after')));
    }
    if (/\.toggle_options(?:$|:not)/.test(rule.selectorText)) assert.equal(rule.style.getPropertyValue('display'), '', 'leave the animated vendor picker display alone');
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

function contributionFixture(route = '/tools/events/register_cdo/eventid/24617', donation = '') {
  const categoryRow = (text, isPhone = false) => `<div class="reservation"><div class="medium_vertical_padding">${isPhone ? `<div class="float_right medium_horizontal_padding"><div class="inline_block">${text}</div></div>` : `<div class="g100">${text}</div>`}</div></div>`;
  const d = openPage(route, fixture.replace('<select name="category"', '<div id="performance_33392_reservations"></div><select name="category"').replace('<input id="TotalDonation" name="TotalDonation" value="10">', `<div class="clearfix large_top_margin medium_bottom_margin"><div class="label">Additional Donation</div><div class="left_margin"><input id="TotalDonation" name="donation" onchange="Events.updateDonation(event);" value="${donation}"></div></div><div id="Totals"><div>Total</div></div>`));
  const form = d.getElementById('RegisterSinglePage');
  const book = d.getElementById('performance_33392_reservations');
  const amount = d.getElementById('TotalDonation');
  const updates = [];
  const totals = d.getElementById('Totals');
  const w = d.defaultView;
  let ready = true;
  w.Order = { TotalDonation: Number(donation) || 0 };
  function handler() {
    if (!ready) return; // The vendor has not cached the input yet.
    w.Order.TotalDonation = Number(amount.value) || 0;
    totals.replaceChildren(Object.assign(d.createElement('div'), {textContent: 'Total: ' + amount.value}));
    updates.push(amount.value);
  }
  w.Events = { updateDonation: handler };
  amount.addEventListener('change', () => w.Events?.updateDonation());
  const start = () => new Promise(resolve => {
    init(d);
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', resolve, {once: true});
    else resolve();
  });
  return {d, form, book, amount, updates, categoryRow, start, w, handler, setReady: status => { ready = status; }};
}

test('only the exact dinner prefills the guest-based suggestion, and custom or zero choices win', async () => {
  const n = contributionFixture();
  await n.start();
  const use = n.form.querySelector('.tc-shabbat-contribution-suggested');
  const custom = n.form.querySelector('.tc-shabbat-contribution-custom');
  assert.equal(n.form.querySelector('.tc-shabbat-contribution-zero'), null);
  assert.equal(use.disabled, true);
  assert.deepEqual(n.updates, []);
  n.book.innerHTML = n.categoryRow('Adults (12+)') + n.categoryRow('Children (3–11)', true) + n.categoryRow('Under 3', true);
  await Promise.resolve();
  assert.match(use.textContent, /\$39\.00/);
  assert.equal(use.type, 'button');
  assert.deepEqual(n.updates, ['39.00']);
  assert.equal(n.form.querySelector('#TotalDonation'), n.amount);
  assert.equal(n.amount.name, 'donation');
  assert.equal(n.amount.getAttribute('onchange'), 'Events.updateDonation(event);');
  n.book.innerHTML = n.categoryRow('Adults (12+)', true) + n.categoryRow('Adults (12+)');
  await Promise.resolve();
  assert.match(use.textContent, /\$48\.00/);
  assert.equal(n.amount.value, '48.00');
  custom.click();
  assert.equal(n.d.activeElement, n.amount);
  n.amount.value = '10.75';
  n.amount.dispatchEvent(new n.d.defaultView.Event('input', {bubbles:true}));
  n.book.innerHTML += n.categoryRow('Children (3–11)');
  await Promise.resolve();
  assert.match(use.textContent, /\$63\.00/);
  assert.equal(n.amount.value, '10.75');
  n.amount.value = '0.00';
  n.amount.dispatchEvent(new n.w.Event('change', {bubbles:true}));
  assert.equal(n.w.Order.TotalDonation, 0);
  n.book.innerHTML = n.categoryRow('Adults (12+)');
  await Promise.resolve();
  assert.equal(n.amount.value, '0.00', 'guest changes never undo opt-out');
  use.click();
  assert.equal(n.amount.value, '24.00');
  assert.equal(use.getAttribute('aria-pressed'), 'true');
  n.book.innerHTML = '';
  await Promise.resolve();
  assert.equal(n.amount.value, '0.00', 'removing the final guest clears the auto-applied suggestion');
  await n.start();
  assert.equal(n.form.querySelectorAll('.tc-shabbat-contribution-controls').length, 1);
  n.book.innerHTML = n.categoryRow('Unrecognized category');
  await Promise.resolve();
  assert.equal(use.disabled, true);
  n.book.innerHTML = n.categoryRow('Under 3');
  await Promise.resolve();
  assert.match(use.textContent, /\$0\.00/);
  assert.equal(n.amount.value, '0.00');
  assert.equal(n.form.action, origin + '/native-registration');
});

test('sponsorships are opt-in, mutually exclusive, and state their full total before a native update', async () => {
  const n = contributionFixture();
  await n.start();
  const suggested = n.form.querySelector('.tc-shabbat-contribution-suggested');
  const guest = n.form.querySelector('.tc-shabbat-contribution-guest');
  const evening = n.form.querySelector('.tc-shabbat-contribution-evening');
  const custom = n.form.querySelector('.tc-shabbat-contribution-custom');
  assert.equal(guest.type, 'button');
  assert.equal(evening.type, 'button');
  assert.ok(guest.disabled && evening.disabled);
  assert.match(n.form.querySelector('.tc-shabbat-contribution-heading p').textContent, /made possible by donations/);
  n.book.innerHTML = n.categoryRow('Adults (12+)', true) + n.categoryRow('Children (3–11)');
  await Promise.resolve();
  assert.equal(n.amount.value, '39.00');
  assert.equal(guest.firstElementChild.textContent, 'Sponsor another guest: $63.00 total');
  assert.equal(evening.firstElementChild.textContent, 'Help sponsor this evening: $75.00 total');
  guest.click();
  assert.equal(n.amount.value, '63.00');
  assert.equal(n.w.Order.TotalDonation, 63);
  assert.equal(guest.getAttribute('aria-pressed'), 'true');
  evening.click();
  assert.equal(n.amount.value, '75.00', 'replaces the prior choice, does not stack add-ons');
  assert.equal(guest.getAttribute('aria-pressed'), 'false');
  assert.equal(evening.getAttribute('aria-pressed'), 'true');
  n.book.innerHTML += n.categoryRow('Adults (12+)');
  await Promise.resolve();
  assert.equal(n.amount.value, '75.00', 'never increase a confirmed total after a guest edit');
  assert.equal(custom.getAttribute('aria-pressed'), 'true');
  assert.equal(evening.firstElementChild.textContent, 'Help sponsor this evening: $99.00 total');
  suggested.click();
  assert.equal(n.amount.value, '63.00');
  n.amount.value = '0.00';
  n.amount.dispatchEvent(new n.w.Event('change', {bubbles:true}));
  assert.equal(n.w.Order.TotalDonation, 0);
  assert.deepEqual(n.updates, ['39.00', '63.00', '75.00', '63.00', '0.00']);
  n.w.close();
});

test('sponsorship preserves a restored total, rejects stale quotes, and cancels a queued choice after a guest edit', async () => {
  const n = contributionFixture(undefined, '48.00');
  n.book.innerHTML = n.categoryRow('Adults (12+)', true);
  await n.start();
  const guest = n.form.querySelector('.tc-shabbat-contribution-guest');
  const evening = n.form.querySelector('.tc-shabbat-contribution-evening');
  const custom = n.form.querySelector('.tc-shabbat-contribution-custom');
  assert.equal(n.amount.value, '48.00');
  assert.equal(custom.getAttribute('aria-pressed'), 'true', 'restore the amount without guessing the visitor’s intent');
  n.book.innerHTML += n.categoryRow('Children (3–11)', true);
  guest.click(); // label still reflects one guest until the observer runs
  assert.deepEqual(n.updates, [], 'never use a new amount against an old displayed quote');
  await Promise.resolve();
  delete n.w.Events;
  evening.click();
  assert.match(n.form.querySelector('.tc-shabbat-contribution-help').textContent, /has not updated/);
  n.book.innerHTML = n.categoryRow('Adults (12+)', true);
  await Promise.resolve();
  assert.equal(custom.getAttribute('aria-pressed'), 'true');
  n.w.Events = {updateDonation: n.handler};
  await new Promise(resolve => n.w.setTimeout(resolve, 190));
  assert.equal(n.amount.value, '48.00');
  assert.deepEqual(n.updates, []);
  n.w.close();
});

test('restored gifts remain untouched and the Babka reference, other events, and receipts never get the dinner card', async () => {
  const n = contributionFixture(undefined, '17.35');
  n.book.innerHTML = n.categoryRow('Adults (12+)', true);
  await n.start();
  assert.equal(n.amount.value, '17.35');
  assert.deepEqual(n.updates, []);
  const late = contributionFixture();
  await late.start();
  late.amount.value = '12.50';
  late.book.innerHTML = late.categoryRow('Adults (12+)');
  await Promise.resolve();
  assert.equal(late.amount.value, '12.50', 'late native restoration is not overwritten');
  assert.deepEqual(late.updates, []);
  for (const route of ['/tools/events/register_cdo/eventid/24525', '/tools/events/register_cdo/eventid/24379', '/tools/events/register_cdo/eventid/24617/jewish/Community-Friday-Night-Dinner.htm', '/tools/events/register_cdo/code/no-receipt']) {
    const v = contributionFixture(route);
    const old = v.form.outerHTML;
    await v.start();
    assert.equal(v.form.outerHTML, old);
  }
});


test('late native handler attachment, a pre-init no-op, a restored manual zero, and a queued sponsorship are safe', async () => {
  const wait = (w, ms) => new Promise(resolve => w.setTimeout(resolve, ms));
  const late = contributionFixture();
  late.book.innerHTML = late.categoryRow('Adults (12+)');
  late.setReady(false);
  await late.start();
  await wait(late.w, 25); // Window loaded; an exposed handler still cannot commit.
  assert.equal(late.amount.value, '');
  assert.equal(late.w.Order.TotalDonation, 0);
  assert.deepEqual(late.updates, []);
  late.setReady(true); // No row/total DOM mutation and no additional load event.
  await wait(late.w, 220);
  assert.equal(late.amount.value, '24.00');
  assert.equal(late.w.Order.TotalDonation, 24);
  assert.deepEqual(late.updates, ['24.00']);

  const restored = contributionFixture();
  restored.book.innerHTML = restored.categoryRow('Adults (12+)');
  restored.setReady(false);
  await restored.start();
  restored.amount.value = '17.25';
  restored.w.Order.TotalDonation = 17.25;
  restored.setReady(true);
  await wait(restored.w, 220);
  assert.equal(restored.amount.value, '17.25');
  assert.deepEqual(restored.updates, []);

  const zero = contributionFixture();
  zero.book.innerHTML = zero.categoryRow('Adults (12+)');
  // The vendor restores a stored zero as blank; the tab remembers manual zero.
  zero.w.sessionStorage.setItem('tc-shabbat-24617-zero-until', String(Date.now() + 60_000));
  await zero.start();
  assert.equal(zero.w.Order.TotalDonation, 0);
  assert.deepEqual(zero.updates, []);
  const custom = zero.form.querySelector('.tc-shabbat-contribution-custom');
  assert.equal(custom.getAttribute('aria-pressed'), 'true');
  custom.click();
  assert.ok(zero.w.sessionStorage.getItem('tc-shabbat-24617-zero-until'));
  zero.form.querySelector('.tc-shabbat-contribution-suggested').click();
  assert.equal(zero.w.Order.TotalDonation, 24);
  assert.equal(zero.w.sessionStorage.getItem('tc-shabbat-24617-zero-until'), null);

  const cancel = contributionFixture(undefined, '17.00');
  cancel.book.innerHTML = cancel.categoryRow('Adults (12+)');
  delete cancel.w.Events;
  await cancel.start();
  cancel.form.querySelector('.tc-shabbat-contribution-evening').click();
  cancel.amount.value = '11.50';
  cancel.amount.dispatchEvent(new cancel.w.Event('input', {bubbles:true}));
  cancel.w.Events = {updateDonation: cancel.handler};
  await wait(cancel.w, 220);
  assert.equal(cancel.amount.value, '11.50', 'manual entry cancels a queued sponsorship');
  assert.deepEqual(cancel.updates, []);
});


test('Jan 8 clarifies native labels and keeps every recognized native guest warning visible next to its field', async () => {
  const content = fixture.replace('<select name="category"', `<div class="regular">Please select the number of reservations you'd like to make:</div><div id="performance_33392_reservations"><div class="reservation"><span id="reservation_res1_index">1</span><input id="guestfirst" name="firstname_res1" aria-describedby="other-help"><input id="guestlast" name="lastname_res1"></div></div><div id="performance_33392_additionalsToggle"><div class="toggle_message"><i></i>Add additional reservations</div><div class="toggle_options" style="display:none"><div><div>Select a category</div><select id="performance_33392_priceCategory"></select></div><div><div>Reservations</div><select id="performance_33392_quantityOfAttendees"></select></div><button type="button" class="add_attendee"><span>Continue »</span></button></div></div><select name="category"`).replace('<div id="Payment">','<div id="Payment"><div id="ValidationNotice">First name for reservation #1 cannot be empty.<br>Please specify first name.</div>');
  const d = openPage('/tools/events/register_cdo/eventid/24617', content);
  const w = d.defaultView;
  const form = d.querySelector('form');
  const input = form.querySelector('#guestfirst');
  const native = form.querySelector('#ValidationNotice');
  const picker = form.querySelector('.toggle_options');
  init(d); init(d);
  await new Promise(resolve => w.setTimeout(resolve, 0));
  assert.equal(d.querySelector('form'), form);
  assert.equal(form.querySelector('#guestfirst'), input);
  assert.equal(form.querySelectorAll('label[for="guestfirst"]').length, 1);
  assert.equal(picker.style.display, 'none');
  assert.equal(picker.querySelector('#performance_33392_priceCategory').previousElementSibling.textContent, 'Guest category');
  assert.equal(picker.querySelector('#performance_33392_quantityOfAttendees').previousElementSibling.textContent, 'Guests');
  assert.equal(form.querySelector('#Performances > .regular').textContent, "Enter each guest's name.");
  const nativeButton = picker.querySelector('button.add_attendee');
  nativeButton.innerHTML = '<span>Add »</span>';
  await new Promise(resolve => w.setTimeout(resolve, 0));
  assert.equal(picker.querySelector('button.add_attendee'), nativeButton);
  assert.equal(nativeButton.textContent, 'Add guest');
  assert.equal(form.querySelector('.tc-guest-error')?.textContent, 'Enter a first name for guest 1.');
  assert.equal(native.classList.contains('tc-known-empty-guest-notice'), true);
  assert.match(native.textContent, /Please specify first name/);
  assert.equal(form.querySelector('.tc-guest-error').textContent, 'Enter a first name for guest 1.');
  assert.equal(input.getAttribute('aria-describedby'),'other-help guestfirst-tc-guest-error');
  assert.equal(input.classList.contains('tc-guest-field-error'),true);
  input.value = 'Rivka'; input.dispatchEvent(new w.Event('input', {bubbles:true}));
  assert.equal(form.querySelector('.tc-guest-error'), null);
  assert.equal(input.getAttribute('aria-describedby'), 'other-help');
  assert.equal(native.classList.contains('tc-known-empty-guest-notice'), false);
  native.innerHTML = 'Last name for reservation #1 cannot be empty.<br>Please specify last name.';
  await new Promise(resolve => w.setTimeout(resolve, 0));
  assert.equal(form.querySelector('.tc-guest-error')?.textContent, 'Enter a last name for guest 1.');
  assert.equal(native.classList.contains('tc-known-empty-guest-notice'), true);
  native.innerHTML = 'Last name for reservation #1 cannot be empty.<br>Please specify first name.';
  await new Promise(resolve => w.setTimeout(resolve, 0));
  assert.equal(form.querySelector('.tc-guest-error'), null);
  assert.equal(native.classList.contains('tc-known-empty-guest-notice'), false);
  assert.match(native.textContent, /Please specify first name/);
  native.innerHTML = 'Last name for reservation #1 cannot be empty.<br>Please specify last name.';
  await new Promise(resolve => w.setTimeout(resolve, 0));
  assert.equal(form.querySelector('.tc-guest-error')?.textContent, 'Enter a last name for guest 1.');
  native.style.display = 'none';
  await new Promise(resolve => w.setTimeout(resolve, 0));
  assert.equal(form.querySelector('.tc-guest-error'), null);
  assert.equal(native.classList.contains('tc-known-empty-guest-notice'), false);
  native.style.display = '';
  native.textContent = 'Enter a working email address.';
  await new Promise(resolve => w.setTimeout(resolve, 0));
  assert.equal(native.classList.contains('tc-known-empty-guest-notice'),false);
  assert.equal(native.textContent,'Enter a working email address.');
});
