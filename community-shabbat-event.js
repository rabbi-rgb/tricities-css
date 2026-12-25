/* Presentation for native ChabadOne Community Shabbat events. The platform owns registration and checkout. */
(function () {
  'use strict';
  const wrapperId = 'tc-community-shabbat-intro';
  const images = 'https://cdn.jsdelivr.net/gh/rabbi-rgb/tricities-css@ac816202cfb3e793c01dcd0798f12b96075da37a/images/';
  const january = {
    id: '24617',
    title: 'Community Friday Night Dinner',
    date: 'Friday, January 8, 2027',
    tagline: 'Good food. Good company. Shabbat together.',
    suppressDuplicateTitle: true,
    details: [
      { label: 'When', value: '5:00 PM' },
      { label: 'Where', value: 'Coquitlam. Address shared upon RSVP.' },
      { label: 'Suggested contribution', value: '$24 ages 12+ · $15 ages 3–11 · Under 3 free. Contributions are optional.' }
    ],
    intro: [
      'Join us for a Shabbat meal and good conversation with our Jewish community.',
      "Whether it's your first Shabbat dinner with us or you've been many times, we'd love to have you at our table."
    ],
    image: {
      src: images + 'program-shabbat-800w.webp',
      srcset: images + 'program-shabbat-480w.webp 480w, ' + images + 'program-shabbat-800w.webp 800w',
      sizes: '(max-width: 700px) 100vw, 50vw',
      width: 800,
      height: 450,
      alt: 'A Shabbat table set with lit candles, challah rolls and place settings'
    }
  };
  const events = new Map([[january.id, january]]);
  function eventId(href) {
    let url;
    try { url = new URL(href); } catch { return null; }
    const path = url.pathname.match(/^\/tools\/events\/register_cdo\/eventid\/(\d+)\/?$/i);
    if (path) return path[1];
    if (url.pathname.toLowerCase() !== '/tools/events/register.asp') return null;
    const ids = url.searchParams.getAll('eventid');
    return ids.length === 1 && /^\d+$/.test(ids[0]) ? ids[0] : null;
  }
  function make(doc, tag, className, value) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }
  function markDuplicateTitle(doc, native, title) {
    const normalize = text => text.trim().replace(/\s+/g, ' ');
    const hasOnlyClass = node => [...node.attributes].every(attr => attr.name === 'class');
    const childrenOnly = node => [...node.childNodes].every(child => child.nodeType === 1 || child.nodeType === 8 || (child.nodeType === 3 && !child.textContent.trim()));
    function isTitleOnly(header) {
      if (!header?.matches('header.article-header') || !hasOnlyClass(header) || !childrenOnly(header)) return false;
      const [heading, placeholder, ...extra] = header.children;
      return heading?.matches('h1.js-page-title') && hasOnlyClass(heading) && !heading.children.length &&
        normalize(heading.textContent) === normalize(title) && !extra.length &&
        (!placeholder || (placeholder.matches('div') && !placeholder.attributes.length && !placeholder.children.length && childrenOnly(placeholder)));
    }
    const root = native.closest('#co_content_container');
    const outer = root && [...root.querySelectorAll(':scope > .clearfix > .master-content-wrapper')];
    if (outer?.length) {
      if (outer.length !== 1) return;
      const [wrapper] = outer;
      if (hasOnlyClass(wrapper) && childrenOnly(wrapper) && wrapper.children.length === 1 &&
          !wrapper.contains(native) && isTitleOnly(wrapper.firstElementChild)) wrapper.classList.add('tc-community-shabbat-suppressed-title');
      return;
    }
    const master = native.closest('.master-content-wrapper');
    const headers = master && [...master.querySelectorAll(':scope > header.article-header')];
    if (headers?.length === 1 && isTitleOnly(headers[0])) headers[0].classList.add('tc-community-shabbat-suppressed-title');
  }
  function mount(doc, model) {
    if (!model || !model.id || eventId(doc.location.href) !== String(model.id)) return null;
    const native = doc.getElementById('RegisterSinglePage');
    if (!native || native.tagName !== 'FORM' || !native.parentNode || native.classList.contains('view_receipt')) return null;
    const target = native.querySelector('#Performances');
    if (!target) return null;
    const previous = doc.getElementById(wrapperId);
    if (previous) return previous;
    const region = make(doc, 'div', 'tc-community-shabbat');
    region.id = wrapperId;
    region.setAttribute('aria-labelledby', wrapperId + '-title');
    region.setAttribute('role', 'region');
    const hero = make(doc, 'div', 'tc-community-shabbat-hero');
    const copy = make(doc, 'div', 'tc-community-shabbat-copy');
    const title = make(doc, 'h1', null, model.title);
    title.id = wrapperId + '-title';
    copy.append(make(doc, 'p', 'tc-community-shabbat-date', model.date), title, make(doc, 'p', 'tc-community-shabbat-tagline', model.tagline));
    const action = make(doc, 'a', 'tc-community-shabbat-cta', 'Reserve your spot');
    action.href = '#RegisterSinglePage';
    const isBookable = !!target.querySelector('select, button:not([disabled]), input:not([type=hidden])');
    if (isBookable) copy.appendChild(action);
    else if (model.closedNotice) copy.appendChild(make(doc, 'p', 'tc-community-shabbat-status', model.closedNotice));
    hero.appendChild(copy);
    if (model.image) {
      const photo = make(doc, 'img', 'tc-community-shabbat-photo');
      photo.alt = model.image.alt || '';
      photo.width = model.image.width;
      photo.height = model.image.height;
      if (model.image.sizes) photo.sizes = model.image.sizes;
      if (model.image.srcset) photo.srcset = model.image.srcset;
      photo.src = model.image.src;
      hero.appendChild(photo);
    }
    region.appendChild(hero);
    const detail = make(doc, 'dl', 'tc-community-shabbat-details');
    for (const item of model.details || []) {
      if (!item.value) continue;
      const row = make(doc, 'div');
      row.append(make(doc, 'dt', null, item.label), make(doc, 'dd', null, item.value));
      detail.appendChild(row);
    }
    if (detail.childElementCount) region.appendChild(detail);
    const intro = make(doc, 'div', 'tc-community-shabbat-intro');
    for (const paragraph of model.intro || []) intro.appendChild(make(doc, 'p', null, paragraph));
    if (intro.childElementCount) region.appendChild(intro);
    native.before(region);
    if (model.suppressDuplicateTitle) markDuplicateTitle(doc, native, model.title);
    return region;
  }
  const contributionByCategory = new Map([['Adults (12+)', 24], ['Children (3–11)', 15], ['Under 3', 0]]);
  function enhanceContribution(doc, form) {
    const native = form?.querySelector('#Summary #TotalDonation[name="donation"]');
    const list = form?.querySelector('#Performances #performance_33392_reservations');
    const totals = form?.querySelector('#Summary #Totals');
    const row = native?.closest('.large_top_margin.medium_bottom_margin');
    if (!row || !list || !totals || !form.contains(row) || row.querySelector('.tc-shabbat-contribution-heading')) return;
    const label = row.querySelector('.label');
    if (!label) return;
    const w = doc.defaultView;
    function suggest() {
      const amounts = [...list.querySelectorAll(':scope > .reservation')].map(item => {
        const category = item.querySelector(':scope > .medium_vertical_padding > .g100, :scope > .medium_vertical_padding > .float_right.medium_horizontal_padding > .inline_block:first-child');
        return contributionByCategory.get(category?.textContent.trim().replace(/\s+/g, ' '));
      });
      return amounts.length && amounts.every(Number.isFinite) ? amounts.reduce((a, b) => a + b, 0) : null;
    }
    const header = make(doc, 'div', 'tc-shabbat-contribution-heading');
    const optional = make(doc, 'span', 'tc-shabbat-contribution-optional', 'Optional');
    const nativeTitle = form.querySelector('#Summary > .large_top_padding > .title > .bold');
    const heading = nativeTitle?.textContent.trim() === 'Summary' ? nativeTitle : make(doc, 'h2', null, 'Your contribution');
    if (heading === nativeTitle) heading.textContent = 'Your contribution';
    heading.id = 'tc-shabbat-contribution-title';
    const description = make(doc, 'p', null, 'The suggested contribution is included in your total. You can change it or give $0.');
    const controls = make(doc, 'div', 'tc-shabbat-contribution-controls');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Choose your contribution');
    function option(style, text, subtitle) {
      const button = make(doc, 'button', style);
      const title = make(doc, 'strong', null, text);
      button.type = 'button';
      button.append(title, make(doc, 'small', null, subtitle));
      return { button, title };
    }
    const suggested = option('tc-shabbat-contribution-suggested', 'Suggested contribution', 'Based on the guests joining you.');
    const custom = option('tc-shabbat-contribution-custom', 'Choose your own amount', 'Give any amount that works for you.');
    const noGift = option('tc-shabbat-contribution-zero', 'No contribution', 'You’re welcome to join us for $0.');
    const guidance = make(doc, 'p', 'tc-shabbat-contribution-help', 'Amounts are in CAD. Everyone is welcome.');
    guidance.id = 'tc-shabbat-contribution-help';
    guidance.setAttribute('aria-live', 'polite');
    header.append(optional);
    if (heading !== nativeTitle) header.append(heading);
    header.append(description);
    suggested.title.setAttribute('aria-live', 'polite');
    controls.append(suggested.button, custom.button, noGift.button);
    row.prepend(header, controls);
    row.append(guidance);
    row.classList.add('tc-shabbat-contribution');
    row.setAttribute('role', 'region');
    row.setAttribute('aria-labelledby', heading.id);
    if (!native.hasAttribute('aria-label') && !native.hasAttribute('aria-labelledby') && !native.labels?.length) native.setAttribute('aria-label', label.textContent.trim());
    native.setAttribute('aria-describedby', [native.getAttribute('aria-describedby'), guidance.id].filter(Boolean).join(' '));
    const money = n => '$' + n.toFixed(2);
    const zeroKey = 'tc-shabbat-24617-zero-until';
    // The native draft stores zero as a number but restores it as a blank field.
    // Keep only opt-out intent in this tab for the native draft's 20-minute window.
    let rememberedZero = false;
    try { rememberedZero = Number(w.sessionStorage.getItem(zeroKey)) > Date.now(); } catch {}
    const initial = native.value.trim();
    let mode = initial === '' ? (rememberedZero ? 'zero' : 'suggested') : Number(initial) === 0 ? 'zero' : 'custom';
    function rememberZero(isZero) {
      try {
        if (isZero) w.sessionStorage.setItem(zeroKey, String(Date.now() + 20 * 60 * 1000));
        else w.sessionStorage.removeItem(zeroKey);
      } catch {}
    }
    let ownedValue = null;
    let writing = false;
    let queuedChoice = false;
    let pending = false;
    let attempts = 40;
    let retry = null;
    function displayMode() {
      for (const [key, entry] of [['suggested', suggested], ['custom', custom], ['zero', noGift]]) {
        entry.button.setAttribute('aria-pressed', String(mode === key && !pending));
      }
      const message = pending ? 'Your choice has not updated the total yet. Check the amount below before continuing.' : 'Amounts are in CAD. Everyone is welcome.';
      if (guidance.textContent !== message) guidance.textContent = message;
    }
    function tryNative(value, force) {
      // Events exists before the vendor caches this input. Use its real output to
      // confirm that a dispatch ran instead of treating the raw field value as proof.
      if (typeof w.Events?.updateDonation !== 'function' || !w.Order || !totals.firstElementChild) return false;
      const next = value.toFixed(2);
      if (native.value === next && !force && Number(w.Order.TotalDonation) === value) return true;
      const oldValue = native.value;
      const oldTotal = totals.firstElementChild;
      const oldDonation = Number(w.Order.TotalDonation);
      writing = true;
      try {
        native.value = next;
        native.dispatchEvent(new w.Event('change', { bubbles: true }));
        const hideEmptyTotal = value === 0 && oldDonation > 0 && !list.querySelector(':scope > .reservation') && totals.style.display === 'none';
        const applied = Number(w.Order.TotalDonation) === value && (totals.firstElementChild !== oldTotal || hideEmptyTotal);
        if (!applied) {
          native.value = oldValue;
          return false;
        }
        ownedValue = native.value;
        return true;
      } finally {
        writing = false;
      }
    }
    function retrySoon() {
      if (!attempts || retry !== null || !form.isConnected) return;
      attempts--;
      retry = w.setTimeout(() => { retry = null; refresh(); }, 150);
    }
    function stopRetry() {
      if (retry !== null) w.clearTimeout(retry);
      retry = null;
    }
    function refresh() {
      if (!form.isConnected) { stopRetry(); return; }
      const value = suggest();
      const text = value === null ? 'Suggested contribution' : 'Suggested contribution: ' + money(value);
      if (suggested.title.textContent !== text) suggested.title.textContent = text;
      suggested.button.disabled = value === null;
      // A late native restore may supply an amount without dispatching an event.
      // Never replace it unless the visitor subsequently makes an explicit choice.
      if (!queuedChoice && (mode === 'suggested' || (rememberedZero && mode === 'zero')) && native.value.trim() !== '' && native.value !== ownedValue) {
        mode = Number(native.value) === 0 ? 'zero' : 'custom';
        if (mode === 'custom' && rememberedZero) { rememberedZero = false; rememberZero(false); }
      }
      const wanted = mode === 'zero' && queuedChoice ? 0 : mode === 'suggested'
        ? value ?? (ownedValue !== null && !list.querySelector(':scope > .reservation') ? 0 : null) : null;
      pending = false;
      if (wanted !== null) {
        if (tryNative(wanted, queuedChoice)) {
          if (queuedChoice) rememberZero(mode === 'zero');
          queuedChoice = false;
          stopRetry();
        } else {
          pending = wanted > 0 || (queuedChoice && Number(native.value) !== 0);
          retrySoon();
        }
      } else {
        stopRetry();
      }
      displayMode();
    }
    function requestMode(nextMode) {
      mode = nextMode;
      rememberedZero = false;
      if (mode === 'custom') rememberZero(false);
      queuedChoice = nextMode !== 'custom';
      attempts = 40;
      refresh();
    }
    suggested.button.addEventListener('click', () => { if (suggest() !== null) requestMode('suggested'); });
    custom.button.addEventListener('click', () => { requestMode('custom'); native.focus(); native.select(); });
    noGift.button.addEventListener('click', () => requestMode('zero'));
    function manualAmount() {
      if (writing) return;
      mode = 'custom';
      rememberedZero = false;
      rememberZero(native.value.trim() !== '' && Number(native.value) === 0);
      pending = false;
      queuedChoice = false;
      stopRetry();
      displayMode();
    }
    native.addEventListener('input', manualAmount);
    native.addEventListener('change', manualAmount);
    if (w.MutationObserver) {
      const observer = new w.MutationObserver(refresh);
      observer.observe(list, { childList: true, subtree: true, characterData: true });
      observer.observe(totals, { childList: true });
    }
    // Also retry on a delayed vendor bundle, or when the customer returns to the form.
    doc.addEventListener('load', event => { if (event.target?.tagName === 'SCRIPT' && (queuedChoice || mode === 'suggested')) refresh(); }, true);
    w.addEventListener('load', refresh, {once:true});
    w.addEventListener('pageshow', refresh);
    refresh();
  }
  function init(doc) {
    const model = events.get(eventId(doc.location.href));
    if (!model) return;
    function start() {
      const region = mount(doc, model);
      if (region?.nextElementSibling?.matches('form#RegisterSinglePage')) enhanceContribution(doc, region.nextElementSibling);
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { eventId, init, mount };
  else init(document);
})();
