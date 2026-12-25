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
  function polishNativeCopy(doc, form) {
    const list = form.querySelector('#performance_33392_reservations');
    const reservations = form.querySelector('#Performances > .regular');
    const picker = form.querySelector('#performance_33392_additionalsToggle');
    const totals = form.querySelector('#Summary #Totals');
    // Leave native text containers, fields, handlers and visibility under vendor control.
    function replaceText(el, before, after) {
      if (!el || before === after) return;
      const node = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim() === before);
      if (node) node.textContent = after;
    }
    replaceText(picker?.querySelector('#performance_33392_priceCategory')?.previousElementSibling, 'Select a category', 'Guest category');
    replaceText(picker?.querySelector('#performance_33392_quantityOfAttendees')?.previousElementSibling, 'Reservations', 'Guests');
    const pickerButton = picker?.querySelector('button.add_attendee');
    replaceText(picker?.querySelector('.toggle_message'), 'Add additional reservations', 'Add another guest');
    replaceText(form.querySelector('#PaymentCreditCardType option[value=""]'), 'Select One', 'Select card type');
    const comments = form.querySelector('#Comments > .label');
    replaceText(comments, 'Comments:', 'Comments (optional)');
    replaceText(comments, 'Comments', 'Comments (optional)');
    const paidNote = form.querySelector('#Payment .small.small_top_margin');
    const contactNote = [...form.querySelectorAll('#ReserversInformation .small.small_top_margin')].find(n => /^\*\s*Indicates a required field\.$/.test(n.textContent.trim()));
    if (contactNote && paidNote && /^\*\s*Indicates a required field\.$/.test(paidNote.textContent.trim()) && !paidNote.querySelector('a, input, button, select, textarea')) paidNote.replaceChildren();
    function refreshSummary() {
      for (const name of totals?.querySelectorAll(':scope > .clearfix > .float_left') || []) {
        const text = name.textContent.trim();
        if (text === 'Subtotal for Community Friday Night Dinner:') replaceText(name, text, 'Reservations:');
        if (text === 'Donation:') replaceText(name, text, 'Contribution:');
        if (text === 'Total:') replaceText(name, text, 'Total (CAD):');
      }
    }
    function refreshGuests() {
      const rows = list?.querySelectorAll(':scope > .reservation') || [];
      if (reservations) {
        replaceText(reservations, "Please select the number of reservations you'd like to make:", rows.length ? "Enter each guest's name." : 'Choose a category and number of guests.');
        replaceText(reservations, 'Choose a category and number of guests.', rows.length ? "Enter each guest's name." : 'Choose a category and number of guests.');
        if (!rows.length) replaceText(reservations, "Enter each guest's name.", 'Choose a category and number of guests.');
      }
      const buttonText = pickerButton?.querySelector('span');
      if (buttonText?.firstChild?.nodeType === 3 && /^\s*(Continue|Add|Add guest)\s*»?\s*$/.test(buttonText.firstChild.textContent)) {
        const caption = rows.length ? 'Add guest' : 'Continue';
        if (buttonText.firstChild.textContent !== caption) buttonText.firstChild.textContent = caption;
      }
      for (const input of list?.querySelectorAll('input[name^="firstname_"], input[name^="lastname_"]') || []) {
        if (!input.id || input.previousElementSibling?.classList.contains('tc-guest-field-label')) continue;
        const label = make(doc, 'label', 'tc-guest-field-label', input.name.startsWith('firstname_') ? 'First name' : 'Last name');
        label.htmlFor = input.id;
        input.before(label);
      }
    }
    const notice = form.querySelector('#ValidationNotice');
    let shown = null;
    function updateGuestNotice() {
      if (!notice || !list) return;
      const text = notice.textContent.trim();
      const match = text.match(/^(First|Last) name for reservation #(\d+) cannot be empty\.\s*Please specify (first|last) name\.$/i);
      const known = match && match[1].toLowerCase() === match[3].toLowerCase();
      const row = known ? [...list.querySelectorAll(':scope > .reservation')].find(r => r.querySelector('[id$="_index"]')?.textContent.trim() === match[2]) : null;
      const field = row?.querySelector('input[name^="'+match[3].toLowerCase()+'name_"]');
      notice.classList.remove('tc-known-empty-guest-notice');
      const visible = node => !node.hidden && node.style.display !== 'none' &&
        (!node.checkVisibility || node.checkVisibility({visibilityProperty:true}));
      const canMirror = field && !field.value.trim() && !field.closest('[hidden]') && visible(field) && visible(notice);
      if (shown && (!canMirror || shown.field !== field || !shown.message.isConnected)) {
        const ids = (shown.field.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== shown.message.id);
        if (ids.length) shown.field.setAttribute('aria-describedby', ids.join(' ')); else shown.field.removeAttribute('aria-describedby');
        shown.field.classList.remove('tc-guest-field-error');
        shown.message.remove(); shown = null;
      }
      if (canMirror && !shown) {
        const message = make(doc, 'span', 'tc-guest-error', 'Enter a '+match[3].toLowerCase()+' name for guest '+match[2]+'.');
        message.id = field.id+'-tc-guest-error';
        message.setAttribute('role','status');
        const ids = [field.getAttribute('aria-describedby'), message.id].filter(Boolean);
        field.setAttribute('aria-describedby', ids.join(' '));
        field.classList.add('tc-guest-field-error');
        field.after(message);
        shown = {field,message};
      }
      notice.classList.toggle('tc-known-empty-guest-notice', !!shown?.message.isConnected);
    }
    list?.addEventListener('focusout', updateGuestNotice);
    list?.addEventListener('input', updateGuestNotice);
    if (doc.defaultView.MutationObserver) {
      const observer = new doc.defaultView.MutationObserver(() => {refreshGuests(); refreshSummary(); updateGuestNotice();});
      for (const node of [list, totals, notice, pickerButton].filter(Boolean)) observer.observe(node, {childList:true,subtree:true,characterData:true});
      if (notice) observer.observe(notice, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style','hidden']});
    }
    refreshGuests(); refreshSummary(); updateGuestNotice();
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
    if (label.textContent.trim() === 'Additional Donation') label.textContent = 'Your contribution';
    const acknowledgement = native.nextElementSibling;
    if (acknowledgement?.matches('div.left_padding') && /^Thank you\s*☺$/.test(acknowledgement.textContent.trim())) acknowledgement.replaceChildren();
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
    const description = make(doc, 'p', null, 'This dinner is made possible by donations from our community. If you’re able, please consider giving the suggested amount or any amount that works for you. Everyone is welcome, with or without a contribution.');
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
    const guest = option('tc-shabbat-contribution-guest', 'Sponsor another guest', 'Add $24 to your group’s suggested contribution.');
    const evening = option('tc-shabbat-contribution-evening', 'Help sponsor this evening', 'Add $36 to your group’s suggested contribution.');
    const sponsorships = new Map([['guest', { ...guest, label: 'Sponsor another guest', add: 24 }], ['evening', { ...evening, label: 'Help sponsor this evening', add: 36 }]]);
    const custom = option('tc-shabbat-contribution-custom', 'Choose your own amount', 'Give whatever works for you.');
    const readyMessage = 'Amounts are in CAD.';
    const guidance = make(doc, 'p', 'tc-shabbat-contribution-help', readyMessage);
    guidance.id = 'tc-shabbat-contribution-help';
    guidance.setAttribute('aria-live', 'polite');
    header.append(optional);
    if (heading !== nativeTitle) header.append(heading);
    header.append(description);
    suggested.title.setAttribute('aria-live', 'polite');
    controls.append(suggested.button, guest.button, evening.button, custom.button);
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
    let sponsorshipBase = null;
    let pending = false;
    let attempts = 40;
    let retry = null;
    function displayMode() {
      for (const [key, entry] of [['suggested', suggested], ...sponsorships, ['custom', custom]]) {
        entry.button.setAttribute('aria-pressed', String((mode === key || (mode === 'zero' && key === 'custom')) && !pending));
      }
      const message = pending ? 'Your choice has not updated the total yet. Check the amount below before continuing.' : readyMessage;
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
      for (const entry of sponsorships.values()) {
        const caption = value === null ? entry.label : entry.label + ': ' + money(value + entry.add) + ' total';
        if (entry.title.textContent !== caption) entry.title.textContent = caption;
        entry.button.disabled = value === null;
      }
      // A sponsorship click is for the total that the visitor saw. Never raise it
      // after a guest edit. Keep any applied amount as custom; cancel a queued click.
      if (sponsorships.has(mode) && (value !== sponsorshipBase || (!queuedChoice && native.value !== ownedValue))) {
        mode = 'custom';
        queuedChoice = false;
      }
      // A late native restore may supply an amount without dispatching an event.
      // Never replace it unless the visitor subsequently makes an explicit choice.
      if (!queuedChoice && (mode === 'suggested' || (rememberedZero && mode === 'zero')) && native.value.trim() !== '' && native.value !== ownedValue) {
        mode = Number(native.value) === 0 ? 'zero' : 'custom';
        if (mode === 'custom' && rememberedZero) { rememberedZero = false; rememberZero(false); }
      }
      const wanted = mode === 'suggested'
        ? value ?? (ownedValue !== null && !list.querySelector(':scope > .reservation') ? 0 : null)
        : queuedChoice && sponsorships.has(mode) ? sponsorshipBase + sponsorships.get(mode).add : null;
      pending = false;
      if (wanted !== null) {
        if (tryNative(wanted, queuedChoice)) {
          if (queuedChoice) rememberZero(false);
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
    function requestMode(nextMode, base = null) {
      sponsorshipBase = base;
      mode = nextMode;
      rememberedZero = false;
      queuedChoice = nextMode !== 'custom';
      attempts = 40;
      refresh();
    }
    suggested.button.addEventListener('click', () => { if (suggest() !== null) requestMode('suggested'); });
    for (const [key, entry] of sponsorships) {
      entry.button.addEventListener('click', () => {
        const value = suggest();
        if (value !== null && entry.title.textContent === entry.label + ': ' + money(value + entry.add) + ' total') requestMode(key, value);
      });
    }
    custom.button.addEventListener('click', () => { requestMode('custom'); native.focus(); native.select(); });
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
  // A /code/ URL identifies a private receipt, not an event. Use only the vendor's
  // native rebooking link inside that receipt, never the receipt code or guest data.
  function receiptForm(doc) {
    if (!/^\/tools\/events\/register_cdo\/code\/[a-f0-9]{64}\/?$/i.test(doc.location.pathname)) return null;
    const form = doc.querySelector('form#RegisterSinglePage.view_receipt');
    const body = form?.querySelector(':scope > #RegisterBody');
    if (!body?.querySelector('#ReservationSummary .item-table')) return null;
    const links = body.querySelectorAll(':scope > .clearfix > a[href]:has(> #AnotherReservationButton_wrapper > button#AnotherReservationButton)');
    if (links.length !== 1) return null;
    let url;
    try { url = new URL(links[0].getAttribute('href'), doc.location.href); } catch { return null; }
    if (!/^https?:$/.test(url.protocol) || !/^(?:www\.)?jewishtricities\.com$/i.test(url.host) || url.username || url.password ||
        url.pathname.toLowerCase() !== '/tools/events/register.asp') return null;
    const ids = url.searchParams.getAll('eventid');
    const fresh = url.searchParams.getAll('new');
    return ids.length === 1 && ids[0] === january.id && fresh.length === 1 && fresh[0] === 'true' ? form : null;
  }
  function mountReceipt(doc) {
    const form = receiptForm(doc);
    if (!form || doc.getElementById('tc-community-shabbat-receipt')) return;
    const hero = make(doc, 'div', 'tc-shabbat-receipt-hero');
    hero.id = 'tc-community-shabbat-receipt';
    hero.hidden = true; // CSS reveals the hero; without it, the native receipt stays as-is.
    const copy = make(doc, 'div', 'tc-shabbat-receipt-copy');
    copy.append(make(doc, 'p', 'tc-shabbat-receipt-kicker', 'Reservation confirmed'), make(doc, 'h1', null, january.title));
    const photo = make(doc, 'img', 'tc-shabbat-receipt-photo');
    photo.alt = ''; // Decorative repeat of the invitation photo.
    photo.width = january.image.width;
    photo.height = january.image.height;
    photo.referrerPolicy = 'no-referrer';
    photo.decoding = 'async';
    photo.sizes = '(max-width: 700px) 100vw, 420px';
    photo.srcset = january.image.srcset;
    photo.src = january.image.src;
    photo.addEventListener('error', () => { photo.hidden = true; }, {once:true});
    hero.append(copy, photo);
    // Mark only the existing title, not its wrapper or any adjacent page tools.
    const titles = form.closest('#co_content_container')?.querySelectorAll('header.article-header > h1.js-page-title');
    if (titles?.length === 1 && titles[0].textContent.trim() === january.title && !titles[0].childElementCount) {
      const title = titles[0];
      title.classList.add('tc-shabbat-receipt-native-title');
      const header = title.parentElement;
      // The known empty title bar is safe to collapse; retain any adjacent widgets.
      if ([...header.childNodes].every(node => node === title || node.nodeType === 8 ||
          (node.nodeType === 3 && !node.textContent.trim()) ||
          (node.nodeType === 1 && node.matches('div:empty') && !node.attributes.length))) {
        header.classList.add('tc-shabbat-receipt-native-title');
      }
    }
    form.before(hero);
  }
  function init(doc) {
    const model = events.get(eventId(doc.location.href));
    if (!model && !/^\/tools\/events\/register_cdo\/code\//i.test(doc.location.pathname)) return;
    function start() {
      if (!model) { mountReceipt(doc); return; }
      const region = mount(doc, model);
      if (region?.nextElementSibling?.matches('form#RegisterSinglePage') && !region.dataset.presentationReady) {
        region.dataset.presentationReady = 'true';
        enhanceContribution(doc, region.nextElementSibling);
        polishNativeCopy(doc, region.nextElementSibling);
      }
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { eventId, init, mount, receiptForm, mountReceipt };
  else init(document);
})();
