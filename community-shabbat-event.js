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
      { label: 'When', value: '5:00 PM Pacific' },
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
  function init(doc) {
    const model = events.get(eventId(doc.location.href));
    if (!model) return;
    function start() { mount(doc, model); }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { eventId, init, mount };
  else init(document);
})();
