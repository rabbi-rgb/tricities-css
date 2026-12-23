(function () {
  'use strict';
  function start() {
    // The theme can assign body.home after this deferred script runs.
    // The parsed homepage structure is available without that timing dependency.
    if (!document.querySelector('.hp-table')) return;
    var signupNote = document.querySelector('.hp_subscribe fieldset > small');
    if (signupNote) signupNote.textContent = 'Stay in the know about what’s happening in our community.';
    var mission = Array.from(document.querySelectorAll('.hp-table .message')).find(function (el) {
      var heading = el.querySelector('h5');
      return heading && heading.textContent.trim().toLowerCase() === 'our mission';
    });
    if (mission) {
      var copy = mission.querySelector('.message_format > .bottom_padding');
      if (copy) {
        copy.textContent = 'A welcoming Jewish home for Coquitlam, Port Coquitlam, and Port Moody. Wherever you are on your Jewish journey, join us to celebrate, learn, connect, and discover the joy of Jewish life.';
        mission.classList.add('tc-home-mission');
      }
    }
    var hero = document.querySelector('.hp-row-first .promo_slider');
    if (!hero) return;
    var shortCopy = {
      'WELCOME TO CHABAD OF THE TRI-CITIES!': 'Judaism with joy! Your Jewish home for discovery, learning, and connection in the Tri-Cities.',
      'KABBALAH AND THE HIDDEN ARCHITECTURE OF YOU': 'Explore Kabbalah’s map of the soul in a practical course on clarity, purpose, and self-understanding.',
      'SHABBAT MORNING SERVICE': 'Join us for prayer, community, and a warm Shabbat morning. Everyone is welcome.',
      'HEBREW SCHOOL': 'Joyful Jewish learning, Hebrew, and holidays in a warm, welcoming community. Discover a Hebrew School your children will love.'
    };
    function wrap(span) {
      if (!span || span.querySelector('.tc-hero-full-copy')) return;
      var title = span.querySelector('big');
      if (!title) return;
      var text = shortCopy[title.textContent.trim().toUpperCase()];
      if (!text) return;
      var full = document.createElement('span');
      full.className = 'tc-hero-full-copy';
      while (title.nextSibling) full.appendChild(title.nextSibling);
      var brief = document.createElement('span');
      brief.className = 'tc-hero-short-copy';
      brief.textContent = text;
      span.appendChild(full);
      span.appendChild(brief);
    }
    hero.querySelectorAll('.captionList > li > span').forEach(wrap);
    function updateCaption() {
      hero.querySelectorAll('.captionList > li > span').forEach(wrap);
      var caption = hero.querySelector('.cycle-caption');
      if (caption) wrap(caption.querySelector('p > span'));
    }
    function enhanceControls() {
      document.querySelectorAll('.hp-table .cycle-directionNav a').forEach(function (link) {
      if (link.dataset.tcKeyboard) return;
      link.dataset.tcKeyboard = 'true';
      link.setAttribute('role', 'button');
      link.setAttribute('tabindex', '0');
      link.setAttribute('aria-label', link.classList.contains('cycle-prevNav') ? 'Previous slide' : 'Next slide');
      link.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          link.click();
        }
      });
      });
    }
    updateCaption();
    enhanceControls();
    new MutationObserver(function () {
      updateCaption();
      enhanceControls();
    }).observe(hero, { childList: true, subtree: true });
    window.addEventListener('load', enhanceControls, { once: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

(function () {
  'use strict';

  function initLearningCarousel(track) {
    var controls = document.createElement('div');
    controls.className = 'tc-v3-learning-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Browse Learning & Inspiration');

    function arrow(label) {
      var button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', label);
      controls.appendChild(button);
      return button;
    }

    var previous = arrow('Previous article');
    var next = arrow('Next article');
    var cards = [];

    var style = document.createElement('style');
    style.textContent = [
      '#tc-home-v3 .tc-v3-learning-grid.tc-v3-learning-carousel {',
      '  grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 100%;',
      '  overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain;',
      '  scrollbar-width: thin; padding-bottom: 12px;',
      '}',
      '#tc-home-v3 .tc-v3-learning-carousel > .tc-v3-learning-card {',
      '  min-width: 0; scroll-snap-align: start;',
      '}',
      '#tc-home-v3 .tc-v3-learning-controls:not([hidden]) {',
      '  display: flex; width: max-content; margin: 0 0 14px auto;',
      '  overflow: hidden; border: 1px solid #dce6e4; border-radius: 999px;',
      '  background: #f6f9f8; box-shadow: 0 2px 6px rgba(23, 78, 81, .07);',
      '}',
      '#tc-home-v3 .tc-v3-learning-controls button {',
      '  display: grid; place-items: center; width: 46px; height: 44px; padding: 0;',
      '  border: 0; border-radius: 0; background: transparent; color: #196a78; cursor: pointer;',
      '}',
      '#tc-home-v3 .tc-v3-learning-controls button + button { border-left: 1px solid #dce6e4; }',
      '#tc-home-v3 .tc-v3-learning-controls button::before {',
      '  content: ""; width: 8px; height: 8px; border: solid currentColor; border-width: 0 1.5px 1.5px 0;',
      '  transform: translateX(-2px) rotate(-45deg);',
      '}',
      '#tc-home-v3 .tc-v3-learning-controls button:first-child::before {',
      '  transform: translateX(2px) rotate(135deg);',
      '}',
      '#tc-home-v3 .tc-v3-learning-controls button:enabled:hover { background: #e7f0ee; }',
      '#tc-home-v3 .tc-v3-learning-controls button:focus-visible { outline: 2px solid #196a78; outline-offset: -4px; }',
      '#tc-home-v3 .tc-v3-learning-controls button:disabled { color: #97aaa9; cursor: default; }'
    ].join('\n');
    document.head.appendChild(style);

    controls.hidden = true;
    track.before(controls);

    function updateArrows() {
      previous.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
    }

    function move(direction) {
      var start = track.getBoundingClientRect().left;
      var nearest = cards.reduce(function (best, card, index) {
        return Math.abs(card.getBoundingClientRect().left - start) <
          Math.abs(cards[best].getBoundingClientRect().left - start) ? index : best;
      }, 0);
      var target = cards[nearest + direction];
      if (!target) return;
      track.scrollTo({
        left: track.scrollLeft + target.getBoundingClientRect().left - start,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }

    function refresh() {
      cards = Array.from(track.children).filter(function (card) {
        return card.matches('.tc-v3-learning-card');
      });
      var multiple = cards.length > 1;
      track.classList.toggle('tc-v3-learning-carousel', multiple);
      controls.hidden = !multiple;
      updateArrows();
    }

    previous.addEventListener('click', function () { move(-1); });
    next.addEventListener('click', function () { move(1); });
    track.addEventListener('scroll', updateArrows, { passive: true });
    new ResizeObserver(updateArrows).observe(track);
    new MutationObserver(refresh).observe(track, { childList: true });
    refresh();
  }

  function findTrack() {
    return document.querySelector('#tc-home-v3 .tc-v3-learning-grid');
  }

  var track = findTrack();
  if (track) {
    initLearningCarousel(track);
  } else {
    var observer = new MutationObserver(function () {
      var track = findTrack();
      if (!track) return;
      observer.disconnect();
      initLearningCarousel(track);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('load', function () { observer.disconnect(); }, { once: true });
  }
})();

// Homepage only. Keep the native header, feed, carousel controls and signup form.
(function applyHomepageDesign() {
  'use strict';
  function sharedNavigation() {
    function formatContact() {
      const contact = document.querySelector('#footer .footer3 b');
      if (!contact || contact.children.length) return;
      const lines = contact.textContent.split('|').map(line => line.trim()).filter(Boolean);
      if (lines.length < 2) return;
      contact.classList.add('tc-contact-lines');
      contact.replaceChildren(...lines.map(line => {
        const email = /^info@jewishtricities\.com$/i.test(line);
        const phone = line.replace(/\D/g,'') === '6047875667';
        const item = document.createElement(email || phone ? 'a' : 'span');
        if (email) item.href = 'mailto:' + line;
        if (phone) item.href = 'tel:+16047875667';
        item.textContent = line;
        return item;
      }));
    }
    formatContact();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',formatContact,{once:true});

    const header = document.querySelector('#header');
    if (header) {
      const menu = header.querySelector('.header-wrapper > .cs-mobile-menu-open');
      const donate = header.querySelector('.donate_link a.parent[href]');
      if (menu && donate && !header.querySelector('.tc-mobile-gift')) {
        const gift = document.createElement('a');
        gift.href = donate.href;
        gift.className = 'tc-mobile-gift';
        gift.hidden = true;
        gift.textContent = 'Donate';
        menu.before(gift);
      }
      const labels = [
        ['.cs-mobile-menu-open','Open menu'],
        ['.cs-mobile-menu-close-back','Back to main menu'],
        ['.cs-mobile-menu-close','Close menu']
      ];
      for (const [selector,label] of labels) {
        for (const button of header.querySelectorAll(selector)) {
          if (!button.hasAttribute('aria-label') && !button.textContent.trim()) button.setAttribute('aria-label',label);
        }
      }
      for (const button of header.querySelectorAll('button.cs-menu-item-toggle')) {
        const name = button.closest('.co_menu_item')?.querySelector('a.parent')?.textContent.trim();
        if (name && !button.hasAttribute('aria-label')) button.setAttribute('aria-label','Toggle ' + name + ' submenu');
      }
    }
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      const next = viewport.content.split(/[,;]/).filter(s=>!/^\s*(maximum-scale|user-scalable)\s*=/i.test(s)).join(',');
      if (next !== viewport.content) viewport.content = next;
    }
    const footer = document.querySelector('#footer .footer_inner_container');
    if (footer && !footer.querySelector('.tc-footer-nav')) {
      const nav = document.createElement('nav');
      nav.className = 'tc-footer-nav';
      nav.setAttribute('aria-label','Footer');
      for (const [name,path] of [['About','/5827405'],['Events','/7425496'],['Contact','/tools/feedback.asp'],['Donate','/4970020']]) {
        const link = document.createElement('a');
        link.href = path;
        link.textContent = name;
        nav.append(link);
      }
      const contact = footer.querySelector('.footer3');
      if (contact) {
        const columns = document.createElement('div');
        columns.className = 'tc-footer-columns';
        contact.before(columns);
        columns.append(contact, nav);
      }
    }
    if (!header || header.dataset.tcNavigation) return;
    header.dataset.tcNavigation = 'ready';
    const desktop = () => window.matchMedia?.('(min-width:1025px)').matches;
    for (const group of header.querySelectorAll('#tabContentMain .co_menu_item.multi_level')) {
      const parent = group.querySelector('span.parent a.parent');
      const panel = group.querySelector('.co_submenu_container');
      const column = panel?.querySelector('.column_wrapper > .co_column');
      if (!parent || !column) continue;
      for (const item of column.querySelectorAll('a.item[id]')) {
        const nested = document.getElementById(item.id.replace('menu_item','menu_child'));
        if (!nested || !panel.contains(nested)) continue;
        const pages = document.createElement('div');
        pages.className = 'tc-subpages';
        pages.hidden = true;
        for (const source of nested.querySelectorAll('a.child_item[href]:not([href=""])')) {
          if (!source.textContent.trim() || !/^https?:$/.test(source.protocol)) continue;
          const link = document.createElement('a');
          link.href = source.href;
          link.textContent = source.textContent.trim();
          pages.append(link);
        }
        if (pages.children.length) item.after(pages);
      }
      const hide = () => group.classList.remove('tc-key-open');
      group.addEventListener('focusin',e=>{
        if (desktop() && e.target === parent && parent.matches(':focus-visible') && !group.classList.contains('tc-key-closed')) group.classList.add('tc-key-open');
      });
      group.addEventListener('focusout',e=>{
        if (!group.contains(e.relatedTarget)) { hide(); group.classList.remove('tc-key-closed'); }
      });
      group.addEventListener('pointerenter',()=>group.classList.remove('tc-key-closed'));
      group.addEventListener('keydown',e=>{
        if (!desktop()) return;
        if (e.key === 'Escape') {
          e.preventDefault();hide();group.classList.add('tc-key-closed');parent.focus();return;
        }
        if (e.target === parent && e.key === 'ArrowDown') {
          group.classList.remove('tc-key-closed');group.classList.add('tc-key-open');
        }
        const links = [...column.querySelectorAll('a[href]')].filter(a=>a.tabIndex >= 0 && a.getClientRects().length && getComputedStyle(a).visibility === "visible");
        if (!links.length) return;
        if (e.target === parent && (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey && group.classList.contains('tc-key-open')))) {
          e.preventDefault();links[0].focus();return;
        }
        if (e.key !== 'Tab') return;
        if (e.shiftKey && e.target === parent) { hide(); return; }
        if (e.shiftKey && e.target === links[0]) {e.preventDefault();parent.focus();}
        if (!e.shiftKey && e.target === links.at(-1)) {
          const parents = [...header.querySelectorAll('#tabContentMain span.parent a.parent')].filter(a=>a.tabIndex >= 0 && a.getClientRects().length && getComputedStyle(a).visibility === "visible");
          const index = parents.indexOf(parent);
          const next = index < 0 ? null : parents[index+1];
          if (next) {e.preventDefault();next.focus();}
        }
      });
    }
  }
  sharedNavigation();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',sharedNavigation,{once:true});
  // ChabadOne keeps the original program widgets in the hidden homepage table.
  // Read those on every visit. Never map by position or edit CMS links.
  function connectProgramImages(root) {
    const table = document.querySelector('.hp-table');
    const tiles = [...root.querySelectorAll('#programs a.program[href]')];
    if (!table || !tiles.length) return;
    const label = node => node?.textContent.trim().replace(/\s+/g,' ').toLowerCase();
    function articleId(link) {
      if (!link) return;
      let url;
      try { url = new URL(link.href, document.baseURI); } catch { return; }
      return url.pathname.match(/(?:^\/|\/aid\/)(\d{5,})(?:\/|$)/i)?.[1]
        || url.searchParams.get('aid') || url.searchParams.get('AID');
    }
    function photo(widget) {
      const img = widget.querySelector('.thumbnail img, img.thumbnail') || widget.querySelector('img[data-src]') || widget.querySelector('img');
      const nodes = [img, widget.querySelector('.thumbnail'), widget.querySelector('.thumbnail span'), widget.querySelector('.widget_content')];
      const backgrounds = nodes.map(node=>node?.style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1]);
      for (const raw of [img?.dataset.original, img?.dataset.src, ...backgrounds, img?.getAttribute('src')]) {
        if (!raw) continue;
        let url;
        try { url = new URL(raw,document.baseURI); } catch { continue; }
        if (!/^https?:$/.test(url.protocol) || !/\/media\/images\//i.test(url.pathname)) continue;
        if (url.hostname !== location.hostname && !/(^|\.)(chabad\.org|jewishtricities\.com)$/i.test(url.hostname)) continue;
        url.protocol = 'https:';
        return url.href;
      }
    }
    // Use the full-resolution originals for these specific CMS thumbnails only.
    // A later CMS photo selection automatically takes precedence.
    const highRes = {
      '6326564:/media/images/1402/hZjB14026951.png': 'https://rabbi-rgb.github.io/tricities-css/images/program-hebrew-school.webp',
      '6488377:/media/images/1402/OaeF14026884.png': 'https://rabbi-rgb.github.io/tricities-css/images/program-shabbat.webp',
      '5917093:/media/images/1402/iWdP14026938.png': 'https://rabbi-rgb.github.io/tricities-css/images/program-adult-education.webp',
      '5917310:/media/images/1402/mQnu14026939.png': 'https://rabbi-rgb.github.io/tricities-css/images/program-holidays.webp',
      '5917337:/media/images/1402/GtBJ14026942.png': 'https://rabbi-rgb.github.io/tricities-css/images/program-community.webp',
      '6140139:/media/images/1402/jqQF14026941.png': 'https://rabbi-rgb.github.io/tricities-css/images/program-teen.webp'
    };
    const originals = new WeakMap();
    function sync() {
      const sources = [...table.querySelectorAll('.sneak_peek')].map(widget=>({
        id: articleId(widget.querySelector('h6 a[href]') || widget.querySelector('a.thumbnail[href]') || widget.querySelector('a[href]')),
        name: label(widget.querySelector('h6')),
        src: photo(widget)
      }));
      for (const tile of tiles) {
        const id = articleId(tile);
        const name = label(tile.querySelector('span'));
        const matches = sources.filter(s=>id && s.id === id);
        const choices = matches.length ? matches : sources.filter(s=>!s.id && name && s.name === name);
        const img = tile.querySelector('img');
        if (!img || choices.length !== 1 || !choices[0].src) continue;
        const src = choices[0].src;
        const displaySrc = highRes[id + ':' + new URL(src).pathname] || src;
        if (img.src === displaySrc || img.dataset.tcProgramSource === src) continue;
        if (!originals.has(img)) originals.set(img,img.src);
        img.dataset.tcProgramSource = src;
        img.onerror = () => {
          if (img.src === displaySrc && displaySrc !== src) {
            img.src = src;
            return;
          }
          img.onerror = null;
          img.src = originals.get(img);
        };
        img.src = displaySrc;
      }
    }
    sync();
    const observer = new MutationObserver(changes=>{
      if (changes.some(c=>c.target.closest?.('.sneak_peek, .sneak-peek-container') ||
          [...c.addedNodes].some(n=>n.matches?.('.sneak_peek') || n.querySelector?.('.sneak_peek')))) sync();
    });
    observer.observe(table,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href','data-original','data-src','style']});
  }
  function install() {
    const root = document.getElementById('tc-home-v3');
    if (!root || root.dataset.tcDesign || !root.querySelector('.hero-slide h1')) return;
    root.dataset.tcDesign = 'sections-5';
    const style = document.createElement('style');
    style.id = 'tc-home-split';
    style.textContent = `
/* Give the homepage hero CTA priority on mobile; keep solid Donate on white headers. */
@media (max-width:1024px) {
  html body.cco_body:has(#tc-home-v3 .hero-slide) #header:not(.on-scroll) .header-wrapper a.tc-mobile-gift {
    position:relative!important;
    min-height:44px!important;
    padding:0 12px!important;
    border:0!important;
    border-radius:22px!important;
    background:transparent!important;
    color:#fff!important;
    -webkit-text-fill-color:#fff!important;
  }
  html body.cco_body:has(#tc-home-v3 .hero-slide) #header:not(.on-scroll) .header-wrapper a.tc-mobile-gift::before {
    content:"";
    position:absolute;
    inset:5px 0;
    border:1px solid rgba(255,255,255,.9);
    border-radius:20px;
    pointer-events:none;
  }
  html body.cco_body:has(#tc-home-v3 .hero-slide) #header:not(.on-scroll) .header-wrapper a.tc-mobile-gift:hover::before {
    background:rgba(255,255,255,.12);
  }
}
/* Match the mobile Donate pill on the desktop homepage. */
@media (min-width:1025px) {
  html body.cco_body:has(#tc-home-v3 .hero-slide) #header#header #tabContentMain .donate_link span.parent a.parent {
    position:relative!important;
    border-radius:999px!important;
    min-height:44px!important;
    padding:0 16px!important;
    align-items:center!important;
    justify-content:center!important;
  }
  html body.cco_body:has(#tc-home-v3 .hero-slide) #header:not(.on-scroll) #tabContentMain .donate_link span.parent a.parent {
    --tc-v3-donate-fill:transparent!important;
  }
  html body.cco_body:has(#tc-home-v3 .hero-slide) #header:not(.on-scroll) #tabContentMain .donate_link span.parent a.parent::before {
    content:"";
    position:absolute;
    inset:4px 0;
    border:1px solid rgba(255,255,255,.9);
    border-radius:999px;
    pointer-events:none;
  }
  html body.cco_body:has(#tc-home-v3 .hero-slide) #header:not(.on-scroll) #tabContentMain .donate_link span.parent a.parent:hover::before {
    background:rgba(255,255,255,.12);
  }
}
html body.cco_body #tc-home-v3[data-tc-design] {
  & > .section {
  --display:'Cormorant Garamond',Georgia,serif;
  --body:Inter,system-ui,sans-serif;
  --radius:14px; --shadow:none; --teal:#174e57; --green-dark:#486b2d;
  --tc-mist:#f0f6f5;
  font-family:var(--body);
  }
  & .section .pill {border-radius:9px;font:500 14px/1.4 var(--body);letter-spacing:0;text-transform:none}
  & .event-copy .pill {background:transparent;color:#195964;border:1px solid #35717a}
  & .event-copy .pill:hover {background:#174e57;color:white;border-color:#174e57}
  & .section {padding-block:clamp(42px,5vw,74px);background:white}
  & :is(#events,.mission,.quick-section,.subscribe) {background:white}
  @media(min-width:901px) { & #event-track {--event-width:calc((100% - 2 * var(--event-gap)) / 3)} }
  & :is(#programs,.photos,.tc-v3-learning) {background:var(--tc-mist)}
  & .section-head, & .section-head.centered {text-align:left;justify-content:space-between}
  & .section-head h2::after {display:none}
  & .events-head {display:grid;grid-template-columns:minmax(0,1fr) auto}
  & .events-head h2 {grid-column:1;text-align:left}
  & .photos .section-head {justify-content:flex-start}
  & .section h2 {font:600 clamp(34px,3.6vw,46px)/1.1 var(--display);color:#164e57;letter-spacing:-.025em}
  & .feed h2 {font-size:32px}
  & .event-card, & .feed {border:1px solid #dce7e6;box-shadow:none;border-radius:14px}
  & .event-media {aspect-ratio:2/1;height:auto;width:100%;overflow:hidden;background:#edf4f4}
  & .event-media .event-flyer {width:100%;height:100%;object-fit:cover;object-position:center;min-width:0;min-height:0}
  & .event-card:has(.event-copy a[href*="24537"],.event-copy a[href*="SM27" i]) .event-flyer {object-position:50% 85%}
  & .event-media .event-flyer[data-tc-photo="school"] {object-position:50% 40%}
  & .event-copy h3 {font:600 28px/1.08 var(--display);color:#164e57}
  & .event-copy p {-webkit-line-clamp:3}
  & .event-copy time {font:500 13px/1.5 var(--body);letter-spacing:0;text-transform:none;color:#44636b}
  & .tc-calendar {position:relative;margin:-38px 0 12px;display:grid;text-align:center;min-width:58px;background:white;border:1px solid #dae5e5;border-radius:10px;padding:7px;color:#174e57;font:600 28px/1 var(--display)}
  & .tc-calendar span {font:600 11px/1.6 var(--body);text-transform:uppercase;letter-spacing:.1em}
  & .program {aspect-ratio:4/3;border-radius:14px}
  & .program::after {background:linear-gradient(transparent 34%,rgba(8,32,40,.86))}
  & .gallery a {aspect-ratio:1;border-radius:14px}
  & .mission p {max-width:680px;font-size:clamp(17px,1.6vw,20px)}
  & .section :focus-visible {outline:3px solid #217484;outline-offset:2px}
  @media(min-width:901px) { & .feeds {grid-template-columns:minmax(0,55fr) minmax(0,45fr)} }
  @media(min-width:701px) and (max-width:900px) { & #event-track {--event-width:calc((100% - var(--event-gap)) / 2)} }
  @media(max-width:900px) {
    & .program-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
  }
  @media(max-width:560px) {
    & .tc-v3-learning-card {grid-template-columns:minmax(0,1fr)}
    & .tc-v3-learning-card img {height:170px;min-height:0}
    & .section-head h2 {font-size:31px}
    & .events-head {column-gap:6px}
  }
  & .mission {padding-block:clamp(48px,6vw,88px)}
  & .mission h2::after {display:none}
  & .mission p {margin:18px auto 25px;line-height:1.65;color:#465d63}
  & .mission .pill {background:white;border:1px solid #35717a;color:#185762}
  & .mission .pill:hover {background:#174e57;color:white}
  & .photos .section-head {display:flex;align-items:center;justify-content:space-between;gap:12px}
  & .photos-foot {margin:0;text-align:left}
  & :is(.photos-foot a,.feed p a,.tc-v3-learning-card a,.tc-gallery-toggle) {
    color:#185d69;font:500 15px/1.5 var(--body);text-decoration:none;text-underline-offset:4px;
  }
  & :is(.photos-foot a,.feed p a,.tc-v3-learning-card a,.tc-gallery-toggle):hover {text-decoration:underline}
  & :is(.photos-foot a,.feed p a)::after {content:' →'}
  & .gallery {gap:12px}
  & .gallery a:focus-visible {outline-offset:-4px;outline-color:white}
  & .feeds {gap:24px;align-items:stretch}
  & .feeds .feed {padding:clamp(20px,2.5vw,32px);min-width:0;overflow-wrap:anywhere}
  & .feeds .feed:only-child, & .feeds .feed:first-child:has(+ [hidden]) {grid-column:1/-1}
  & .feed h2 {margin:0 0 16px}
  & .feed h3 {font:600 24px/1.2 var(--display);color:#273e43;margin:0 0 6px}
  & .feed p {font-size:15px;line-height:1.6}
  & .feed dl {grid-template-columns:auto minmax(0,1fr);gap:0;font:400 14px/1.5 var(--body)}
  & .feed :is(dt,dd) {margin:0;padding:11px 0;border-top:1px solid #e0e9e8}
  & .feed dt {font-weight:400;color:#516368;padding-right:14px}
  & .feed dd {text-align:right}
  & .feed dd a {color:#175864;font-weight:500;text-decoration:none}
  & .feed dd a:hover {text-decoration:underline}
  & .feed [data-thought-summary] {font:500 clamp(22px,1.85vw,27px)/1.38 var(--display)!important;color:#284951;margin:14px 0 20px}
  & .quick-section {padding-top:0;text-align:left}
  & .quick {max-width:none;gap:18px;margin:28px 0 0}
  & .tc-v3-learning .wrap {display:grid;grid-template-columns:minmax(0,1fr) auto;gap:24px 14px;align-items:center}
  & .tc-v3-learning .section-head, & .tc-v3-learning-controls:not([hidden]) {margin:0}
  & .tc-v3-learning-controls button:focus-visible {outline-offset:-4px}
  & .tc-v3-learning-grid {grid-column:1/-1;min-width:0}
  & .tc-v3-learning-card h3 {font:600 clamp(26px,2.25vw,34px)/1.15 var(--display);color:#174e57}
  & .tc-v3-learning-card > div {justify-content:center}
  & .tc-v3-learning-card a {margin-top:0}
  & .subscribe .wrap {display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);column-gap:6%;align-content:center}
  & .subscribe h2 {align-self:end}
  & .subscribe p {margin:12px 0 0;color:#485f65;max-width:40ch}
  & .tc-v3-signup {grid-column:2;grid-row:1/3;min-width:0;align-self:center}
  & .tc-v3-signup fieldset {grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  & .tc-v3-signup .tc-v3-field input {font-size:16px;border-radius:10px!important;min-height:48px}
  & .tc-v3-signup #submit {border-radius:10px!important;width:100%!important;min-height:48px;cursor:pointer}
  & .tc-v3-signup #submit:hover {background:#365821!important}
  & .tc-v3-signup :is(input,button):focus-visible {outline:2px solid #186978!important;outline-offset:2px}
  & :is(.event-card,.tc-v3-learning-card) a:focus-visible {outline-offset:1px}
  & :is(.program,.event-card-all):focus-visible {outline:3px solid white;outline-offset:-6px;box-shadow:inset 0 0 0 4px #155967}
  @media(min-width:901px) { & .feeds {grid-template-columns:minmax(0,3fr) minmax(0,2fr)} }
  @media(max-width:900px) {
    & .feeds, & .subscribe .wrap {grid-template-columns:minmax(0,1fr)}
    & .tc-v3-signup {grid-column:1;grid-row:auto;margin-top:22px}
    & .subscribe p {max-width:none}
  }
  @media(max-width:700px) {
    & .quick {grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    & .gallery {grid-template-columns:repeat(2,minmax(0,1fr))}
    & .tc-v3-learning .wrap {gap:18px 8px}
    & .tc-v3-signup .tc-v3-field:has(input[type=email]), & .tc-v3-signup #submit {grid-column:1/-1}
  }
  @media(max-width:560px) {
    & .feed dl {grid-template-columns:minmax(0,1fr)}
    & .feed dt {padding:9px 0 2px}
    & .feed dd {text-align:left;border-top:0;padding:0 0 9px}
    & .quick-section h2 {font-size:32px}
    & .tc-v3-learning .section-head h2 {font-size:clamp(26px,7vw,31px)}
    & .tc-v3-signup fieldset {gap:12px 8px}
    & .photos .section-head {margin-bottom:18px}
  }
  @media(max-width:370px) { & .tc-v3-signup fieldset {grid-template-columns:minmax(0,1fr)} }
  & .hero-slide::after {
    background:linear-gradient(180deg,rgba(8,38,49,.56),rgba(8,38,49,.4) 43%,rgba(8,38,49,.67));
  }
  & .hero-slide:not(:has(h1))::after {background:linear-gradient(180deg,rgba(8,38,49,.6),rgba(8,38,49,.57) 45%,rgba(8,38,49,.7))}
  & .hero-copy {text-shadow:0 2px 12px rgba(0,24,31,.56)}
  & .hero-copy :is(h1,h2,p) {text-wrap:balance}
  & .hero-slide:has(h1) .eyebrow, & .hero-controls .dots, & .program b[aria-hidden] {display:none}
  & .hero-controls {bottom:14px}
  & .hero-controls .wrap {justify-content:flex-end}
  & .hero-controls .controls {display:flex;gap:2px}
  & .hero-controls .arrow {background:transparent;border:0;color:white}
  & .hero-controls .arrow:hover {background:rgba(0,30,40,.35)}
  & .hero .pill {border-radius:9px;text-shadow:none}
  & .hero .ghost {background:rgba(6,40,48,.36)}
  & .hero .ghost:hover {background:#174e57}
  & .hero :focus-visible {outline:2px solid white;outline-offset:2px}
  & :is(.event-track,.tc-v3-learning-grid) {scrollbar-width:none}
  & :is(.event-track,.tc-v3-learning-grid)::-webkit-scrollbar {display:none}
  & .program-grid {gap:18px}
  & .program span {text-wrap:balance}
  & .quick a {
    display:flex;align-items:center;text-align:left;justify-content:flex-start;
    padding:18px;border:1px solid #d4e4e3;border-radius:14px;color:#184e56;
    font:500 16px/1.35 var(--body);gap:13px;background:white;
  }
  & .quick a:hover {border-color:#25747d;text-decoration:none}
  & .quick .badge {width:42px;height:42px;flex:none;background:#edf5f1;color:#24615c}
  & .quick svg {width:23px;height:23px}
  & .quick a:is(:hover,:focus-visible) .badge {color:white;background:#175965}
  & .tc-gallery-toggle {display:block;cursor:pointer;border:1px solid #34717b;border-radius:9px;background:white;margin:22px auto 0;padding:11px 20px}
  & .tc-gallery-toggle:hover {color:white;background:#174e57;text-decoration:none}
  @media(max-width:1024px) {
    & .quick {grid-template-columns:repeat(2,minmax(0,1fr))}
    & .hero-slide {min-height:0;padding:calc(var(--tc-v3-header-space) + 42px) 0 82px}
  }
  @media(max-width:700px) {
    & .hero-slide {padding:calc(var(--tc-v3-header-space) + 28px) 0 68px}
    & .hero-copy :is(h1,h2) {font-size:clamp(32px,8.8vw,45px);line-height:1.1}
    & .hero .hero-copy p:not(.eyebrow) {margin-top:14px;line-height:1.45;font-size:16px}
    & .hero .hero-actions {margin-top:20px;gap:8px!important}
    & .hero .hero-actions .pill {font-size:clamp(12px,3.5vw,14px);padding:10px 12px;min-height:44px}
    & .hero-controls {bottom:8px}
    & .hero-controls .wrap {justify-content:center}
    & .program-grid {grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    & .program {aspect-ratio:1.28;min-height:112px;padding:12px;font-size:clamp(18px,4.8vw,24px);overflow-wrap:anywhere}
    & .program::after {background:linear-gradient(transparent 12%,rgba(6,32,40,.92))}
    & .photos .section-head {display:grid;gap:6px;justify-items:start}
    & .photos-foot a {display:inline-block;padding:6px 0}
    & .quick {gap:10px;margin-top:18px}
    & .quick a {padding:13px 10px;gap:8px;font-size:14px}
    & .quick .badge {width:32px;height:32px}
    & .quick svg {width:19px;height:19px}
  }
  @media(max-width:365px) {
    & .hero .hero-actions .pill {padding-inline:8px}
    & .quick a {padding:12px 8px;gap:6px;font-size:13px}
    & .program {padding:9px}
  }
  & .hero .hero-actions {gap:12px!important}
  & .hero-controls .dots {display:flex;gap:6px}
  /* Keep each illustration at its own proportions, independent of copy length. */
  & .tc-v3-learning-card {
    grid-template-columns:minmax(0,1.24fr) minmax(0,1fr);align-items:center;
    background:transparent;border:0;box-shadow:none;gap:clamp(24px,3.2vw,48px);
    overflow:visible;border-radius:0;
  }
  & .tc-v3-learning-card img {
    display:block;width:auto;max-width:100%;height:auto!important;min-height:0!important;
    aspect-ratio:auto;object-fit:contain!important;justify-self:center;align-self:center;
    background:transparent;border-radius:14px;
  }
  & .tc-v3-learning-card > div {padding:0}
  & #event-track .tc-later-class {display:none!important}
  & #event-track .tc-weekly-label {
    display:inline-block;font:600 12px/1.5 var(--body);color:#165b61;
    padding:2px 9px;background:#eaf5f2;border-radius:999px;margin:0 0 9px;
  }
  & .tc-v3-learning-grid {align-items:start}
  & #event-track .event-card-all {
    display:inline-flex;flex-direction:row;gap:8px;align-items:center;justify-content:center;
    place-self:center;width:fit-content;min-height:44px;height:auto;padding:11px 22px;
    background:#fff;color:#15697c;border:1px solid currentColor;border-radius:999px;font:500 15px/1.4 Inter,sans-serif;
  }
  & .hero .primary,& .tc-v3-signup button {background:#457229}
  @media(max-width:700px) {
    & #event-track {align-items:start}
    & .event-copy a {margin-top:12px}
    & .tc-v3-learning-card {display:flex;flex-direction:column;gap:17px;align-items:stretch}
    & .tc-v3-learning-card > div {padding:0 2px}
  }
  @media(max-width:700px) {
    & .hero .hero-actions {display:flex;justify-content:center;align-items:center}
    & .hero .hero-actions .pill {
      flex:0 1 auto;width:fit-content!important;max-width:100%!important;
      padding-inline:24px;min-height:44px;justify-content:center;
    }
  }
  @media(prefers-reduced-motion:reduce) { & *, & *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important} }
}
`;
    document.head.append(style);
    const photos = root.querySelector('.photos');
    const heading = photos?.querySelector('.section-head');
    const more = photos?.querySelector('.photos-foot');
    const gallery = photos?.querySelector('.gallery');
    if (heading && more && gallery) {
      more.querySelector('a')?.classList.remove('pill');
      heading.append(more);
      const extra = Array.from(gallery.children).slice(4);
      if (extra.length) {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'tc-gallery-toggle';
        function expand(open) {
          extra.forEach(photo => { photo.hidden = !open; });
          toggle.setAttribute('aria-expanded', String(open));
          toggle.textContent = open ? 'Show fewer photos' : 'Show more photos';
        }
        toggle.addEventListener('click', () => {
          const open = toggle.getAttribute('aria-expanded') !== 'true';
          expand(open);
          if (open) extra[0].focus({preventScroll:true});
        });
        gallery.after(toggle);
        expand(false);
      }
    }
    const title = root.querySelector('.hero-slide h1');
    title.closest('.hero-slide').querySelector('.hero-actions a[href="#events"]')?.remove();
    if (!title.children.length) title.textContent = title.textContent.replace('Tri-Cities','Tri‑Cities');
    const candleTitle = root.querySelector('.feeds .feed:first-child h3');
    if (candleTitle?.textContent.trim() === 'Candle Lighting Times' && candleTitle.previousElementSibling?.matches('h2')) {
      candleTitle.previousElementSibling.textContent = candleTitle.textContent;
      candleTitle.remove();
    }
    for (const image of root.querySelectorAll('.program img,.gallery img,.tc-v3-learning-card img')) {
      image.decoding = 'async';
      image.loading = 'lazy';
    }

    // Match the original asset, not the event name. New artwork stays with its event.
    const crops = new Map([
      ['/media/images/1387/eluE13876768.png',['school','Children taking part in Hebrew School activities']],
      ['/media/images/1378/CeXQ13786743.png',['coffee','A cup of coffee for Torah study']],
      ['/media/images/1377/Frfj13772339.png',['shabbat','Shabbat challah cover and pastries']]
    ]);
    const prepared = new WeakSet();
    function prepareImage(image) {
      if (prepared.has(image)) return;
      prepared.add(image);
      image.decoding = 'async';
      image.loading = 'lazy';
      const original = image.getAttribute('src');
      if (!original) return;
      let url;
      try { url = new URL(original,document.baseURI); } catch { return; }
      if (!/(^|\.)(jewishtricities\.com|chabad\.org)$/i.test(url.hostname)) return;
      const crop = crops.get(url.pathname);
      if (!crop) return;
      const alt = image.alt;
      const source = 'https://rabbi-rgb.github.io/tricities-css/images/home-' + crop[0] + '-1.webp?v=e38bab6';
      image.addEventListener('error', () => {
        if (image.src !== source) return;
        image.removeAttribute('data-tc-photo');
        image.alt = alt;
        image.src = original;
      }, {once:true});
      image.dataset.tcPhoto = crop[0];
      image.alt = crop[1];
      image.src = source;
    }
    document.title = 'Tri-Cities Chabad | Jewish Life in the Tri-Cities, BC';
    for (const [name,value] of Object.entries({fname:'given-name',lname:'family-name',email:'email'})) {
      root.querySelector('input[name="'+name+'" i], .tc-v3-signup input[id="'+name+'" i]')?.setAttribute('autocomplete',value);
    }
    connectProgramImages(root);
    let first;
    const track = root.querySelector('#event-track');
    if (!track) return;
    function decorate() {
      // ChabadOne supplies upcoming dates in calendar order. Only collapse this
      // series on the homepage. Do not discard cards or group special signups.
      let nextClass = null;
      for (const card of track.querySelectorAll('article.event-card')) {
        const copy = card.querySelector('.event-copy');
        const title = copy?.querySelector('h3');
        const link = copy?.querySelector('a[href]');
        const time = copy?.querySelector('time');
        // The native fallback links to calendar days when the richer feed is unavailable.
        const classPage = link && /^\/(?:6736121|templates\/articlecco_cdo\/aid\/6736121(?:\/jewish\/Weekly-Torah-Class\.htm)?)\/?$/i.test(link.pathname)
          && !link.search;
        const calendarDay = link && link.pathname === '/calendar/view/day.asp'
          && /^\?tdate=\d{1,2}\/\d{1,2}\/\d{4}$/i.test(link.search);
        const series = !!time?.textContent.trim() && title?.textContent.trim() === 'Weekly Torah Class'
          && link && link.origin === location.origin && !link.hash && (classPage || calendarDay);
        const later = !!series && !!nextClass;
        card.classList.toggle('tc-later-class',later);
        const label = card.querySelector('.tc-weekly-label');
        if (!series || later) { label?.remove(); continue; }
        nextClass = card;
        if (!label) {
          const tag = document.createElement('span');
          tag.className = 'tc-weekly-label';
          tag.textContent = 'Weekly';
          title.after(tag);
        }
      }
      // The native arrows measure scroll width before this observer runs.
      track.dispatchEvent(new Event('scroll'));
      const all = track.querySelector('.event-card-all span');
      if (all) all.textContent = 'See all events';
      if (first !== track.firstElementChild) {
        first = track.firstElementChild;
        track.scrollLeft = 0;
      }
      track.querySelectorAll('.event-media img').forEach(prepareImage);
      for (const time of track.querySelectorAll('.event-copy time')) {
        const card = time.closest('.event-card');
        if (!card?.querySelector('.event-media') || card.querySelector('.tc-calendar')) continue;
        const full = time.textContent.trim();
        const parts = full.match(/^([A-Za-z]+), (January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), (\d{4})\s*·\s*(.+)$/);
        if (!parts) continue;
        const badge = document.createElement('div');
        badge.className = 'tc-calendar';
        badge.setAttribute('aria-hidden','true');
        const month = document.createElement('span');
        month.textContent = parts[2].slice(0,3);
        badge.append(parts[3],month);
        time.before(badge);
        time.setAttribute('aria-label',full);
        time.title = full;
        time.textContent = parts[1] + ' · ' + parts[5];
      }
    }
    decorate();
    new MutationObserver(decorate).observe(track,{childList:true});
  }
  install();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',install,{once:true});
  if (document.readyState !== 'complete') window.addEventListener('load',install,{once:true});
  if (!document.getElementById('tc-home-v3') && document.querySelector('.hp-table')) {
    const watch = new MutationObserver(() => {
      if (document.getElementById('tc-home-v3')) { watch.disconnect(); install(); }
    });
    watch.observe(document.body,{childList:true,subtree:true});
    window.addEventListener('load',()=>watch.disconnect(),{once:true});
  }
})();

/* Shared Welcome navigation and plain-language community contact links. */
(function () {
  const pages=[['5827405','Welcome'],['6319373','Meet Us'],['7769248','What We Offer'],['7769613','New to the Tri-Cities?'],['5918232','About Chabad'],['7769253','Photos']];
  const related={'7769586':'7769248','6736431':'7769253'};
  const initializedOptins = new WeakSet();
  function refineWelcome(id) {
    if (!pages.some(p => p[0] === id) && id !== '6736431') return;
    document.documentElement.classList.add('tc-welcome-layout');
    if (!document.getElementById('tc-welcome-compact-css')) {
      const style = document.createElement('style');
      style.id = 'tc-welcome-compact-css';
      style.textContent = "\nhtml.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] {\n  min-height: clamp(285px, 26vw, 380px) !important;\n  padding: 38px 65px !important;\n  align-items: center !important;\n  background-image: linear-gradient(90deg, rgba(13,36,39,.94) 0%, rgba(16,43,46,.87) 35%, rgba(20,48,50,.70) 70%, rgba(20,48,50,.57) 100%), url(\"https://rabbi-rgb.github.io/tricities-css/images/welcome-community-group.webp\") !important;\n  background-position: center, center 42% !important;\n}\nhtml.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] .article-header {\n  max-width: 860px !important;\n  width: 100% !important;\n  text-align: center !important;\n}\nhtml.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] h1.article-header__title {\n  color: #fff !important;\n  -webkit-text-fill-color: #fff !important;\n  text-align: center !important;\n  font-family: \"Cormorant Garamond\", Georgia, serif !important;\n  font-weight: 500 !important;\n  font-size: clamp(54px, 5.2vw, 80px) !important;\n  letter-spacing: -.025em !important;\n  max-width: 100% !important;\n  text-wrap: balance;\n  white-space: normal !important;\n  overflow-wrap: break-word;\n  line-height: 1.03 !important;\n  text-shadow: 0 2px 14px rgba(0,0,0,.22) !important;\n}\nhtml.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container #co_body_container {\n  padding-top: 8px !important;\n}\n@media (min-width: 900px) {\n  html.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .tc-welcome-section-nav {\n    justify-content: space-between !important;\n    gap: 4px 12px !important;\n  }\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content {\n  width: 100% !important;\n  max-width: 860px !important;\n  margin-inline: auto !important;\n  box-sizing: border-box !important;\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content .tc-welcome-page,\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content .tc-welcome-section-nav,\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content .tc-welcome-letter,\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content .form-all {\n  width: 100% !important;\n  max-width: 100% !important;\n  margin-inline: 0 !important;\n  padding-inline: 0 !important;\n  box-sizing: border-box !important;\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container .tc-welcome-page > p,\nhtml.tc-welcome-layout body.cco_body #co_content_container .tc-offers .tc-intro,\nhtml.tc-welcome-layout body.cco_body #co_content_container .tc-offers .tc-section-intro {\n  max-width: none !important;\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container form.userform-form[id=\"7769613\"] #id_9.form-line {\n  padding-inline: 0 !important;\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container form.userform-form[id=\"7769613\"] button#input_2[type=\"submit\"] {\n  background: #4d6e35 !important;\n  border-color: #4d6e35 !important;\n  color: #fff !important;\n  -webkit-text-fill-color: #fff !important;\n  text-transform: none !important;\n}\n@media (max-width: 767px) {\n  html.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] {\n    min-height: clamp(210px, 58vw, 265px) !important;\n    padding: 24px 20px !important;\n    background-image: linear-gradient(90deg, rgba(13,36,39,.94), rgba(16,43,46,.86) 48%, rgba(20,48,50,.70)), url(\"https://rabbi-rgb.github.io/tricities-css/images/welcome-community-group.webp\") !important;\n    background-position: center, center 36% !important;\n  }\n  html.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] h1.article-header__title {\n    font-size: clamp(40px, 10vw, 52px) !important;\n    max-width: 100% !important;\n    white-space: normal !important;\n    overflow-wrap: break-word;\n  }\n}\n";
      document.head.append(style);
    }
    if (id === '7769613') {
      const optin = document.querySelector('form.userform-form[id="7769613"] input#input_5[name="optin"][type="checkbox"]');
      if (optin && !initializedOptins.has(optin)) {
        initializedOptins.add(optin);
        optin.defaultChecked = false;
        optin.checked = false;
      }
    }
  }
  function idOf(h){
    return (h.match(/\/aid\/(\d+)/i)||h.match(/^(?:https?:\/\/(?:www\.)?jewishtricities\.com)?\/(\d+)(?:\/|$|[?#])/i)||[])[1];
  }
  function install(){
    const id=idOf(location.pathname);
    if(id==='7769249'||id==='7769591'){location.replace('/7769613');return;}
    for (const a of document.querySelectorAll('a[href]')) {
      const target=idOf(a.getAttribute('href'));
      if(target==='7769249'||target==='7769591') a.href='/7769613';
      if(target==='7769586' && /^(?:request (?:a |this )?service|request help|jewish services request)$/i.test(a.textContent.trim())) a.textContent='Get in touch';
      if(a.closest('.tc-welcome-section-nav')&&target==='6736431') a.href='/7769253';
    }
    refineWelcome(id);
    const active=related[id]||id;
    if(!pages.some(p=>p[0]===active))return;
    const root=document.querySelector('.tc-welcome-page')||document.querySelector('.article-body')||document.querySelector('article.content');
    if(!root)return;
    let nav=root.querySelector('.tc-welcome-section-nav');
    if(!nav){
      nav=document.createElement('nav');nav.className='tc-welcome-section-nav';nav.setAttribute('aria-label','Welcome section');
      const old=root.querySelector('.tc-welcome-nav');if(old)old.replaceWith(nav);else root.prepend(nav);
    }
    nav.replaceChildren();
    for(const [pid,label] of pages){const a=document.createElement('a');a.href='/'+pid;a.textContent=label;if(pid===active)a.setAttribute('aria-current','page');nav.append(a);}
    if(id==='7769248'){
      const button=root.querySelector('a.tc-welcome-button[href="/tools/feedback.asp"],a.tc-welcome-button[href="/7769586"]');
      if(button){button.href='/7769586';button.textContent='Get in touch';}
      if(!root.querySelector('a[href="/7769683"]')){
        const link=document.createElement('a');link.href='/7769683';link.className='tc-welcome-button tc-program-directory-link';link.textContent='Explore our programs';nav.after(link);
      }
      const servicePages={'Mezuzah':'7769685','Tefillin':'7769691','Keeping Kosher':'7769692','Bris & Baby Naming':'7769693','Bar & Bat Mitzvah':'7769694','Jewish Weddings':'7769695','Funerals & Shiva':'7769696','Kaddish, Yizkor & Yahrzeit':'7769698','Hospital & Senior Visits':'7769701','Personal Support':'7769703','Chesed & Acts of Kindness':'7769707','Volunteer':'7769710'};
      for(const h of root.querySelectorAll('h3')){const pid=servicePages[h.textContent.trim()];if(pid&&!h.querySelector('a')){const a=document.createElement('a');a.href='/'+pid;a.textContent=h.textContent;a.style.color='inherit';h.replaceChildren(a);}}
      for(const el of root.querySelectorAll('p')){if(el.textContent.includes('If you would like to arrange a service, ask a question or volunteer'))el.textContent='If you have a question, want to learn more, or would like to get involved, we would love to hear from you.';}
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  window.addEventListener('load',install,{once:true});
})();

/* Programs directory and dedicated service pages. Scope by article ID AND native content marker. */
(function () {
  const DIRECTORY='7769683';
  const details=new Set(['7769685','7769691','7769692','7769693','7769695','7769696','7769698','7769701','7769703','7769707','7769710','7769712','7769714']);
  const categoryIds=['tc-community-learning','tc-jewish-home','tc-life-cycle','tc-community-care'];
  const cardCopy={
    '6488377':'Join us for meals, services and celebrations.',
    '7769714':'Meet and connect with other Jewish men.',
    '7769701':'Arrange a visit or a prayer for healing.',
    '7769703':'A confidential, listening ear when you need it.'
  };
  const optionHeadings={
    '7769691':'Find or check a pair',
    '7769692':'Keeping kosher at home',
    '7769693':'Jewish baby naming and customs',
    '7769695':'Marriage preparation',
    '7769696':'Shiva and remembrance',
    '7769698':'Observing a yahrzeit',
    '7769701':'Prayer for healing',
    '7769707':'Meals and local support',
    '7769710':'Other ways to help'
  };
  const css=`
html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner {
  background-image:linear-gradient(90deg,rgba(13,36,39,.88),rgba(16,43,46,.75),rgba(20,48,50,.65)),url("https://w2.chabad.org/media/images/1372/kSEc13724276.jpg")!important;
  background-position:center,center 42%!important;background-size:cover,cover!important;
  min-height:clamp(145px,14vw,190px)!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:20px 16px!important;box-sizing:border-box!important;margin:0!important;border:0!important;
}
html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner .article-header {width:100%!important;margin:0 auto!important;padding:0!important;text-align:center!important;}
html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner h1.article-header__title {font:500 clamp(44px,5vw,64px)/1.05 "Cormorant Garamond",Georgia,serif!important;color:white!important;-webkit-text-fill-color:white!important;margin:0!important;text-align:center!important;letter-spacing:-.025em!important;text-shadow:0 2px 14px rgba(0,0,0,.22)!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-events {display:flex!important;align-items:center;flex-wrap:wrap;gap:10px 16px;margin:0 0 24px!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-events a {display:inline-block;background:#466b32!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:600 15px/1.5 Inter,Arial,sans-serif!important;text-decoration:none!important;padding:11px 20px!important;border-radius:6px;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-events p {font:400 15px/1.6 Inter,Arial,sans-serif!important;color:#425653!important;margin:0!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid {display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:20px!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid>a {max-width:none!important;min-width:0!important;width:100%!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid>a p {margin-bottom:0!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid>a:hover,html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid>a:focus-visible {border-color:#466b32!important;box-shadow:0 3px 12px rgba(30,60,49,.12)!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list {display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0 32px!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list>a {display:block!important;width:100%!important;max-width:none!important;min-width:0!important;border:0!important;border-bottom:1px solid #d6dbd1!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;padding:14px 0!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list>a>div {padding:0!important;display:block!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list h3 {font-size:23px!important;margin:0 0 4px!important;text-decoration:underline;text-decoration-color:transparent;text-underline-offset:4px;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list a:hover h3,html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list a:focus-visible h3 {text-decoration-color:#466b32;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list p {margin:0!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory a:focus-visible {outline:2px solid #466b32;outline-offset:3px;}
html.tc-program-detail-layout body.cco_body #BodyContainer #co_content_container .tc-program-native-title {position:absolute!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;width:1px!important;height:1px!important;min-height:0!important;max-height:1px!important;overflow:hidden!important;padding:0!important;margin:0!important;border:0!important;white-space:nowrap!important;}
html.tc-program-detail-layout body.cco_body #co_content_container #co_body_container {padding-top:18px!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program {max-width:975px!important;width:100%!important;margin-inline:auto!important;box-sizing:border-box!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-copy {max-width:740px!important;width:100%!important;margin:0!important;padding:32px 0 0!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero {display:flex!important;align-items:stretch!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-title {display:flex!important;align-items:center!important;min-width:0!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-photo {min-width:0!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-photo img {height:100%!important;min-height:250px;max-height:295px!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-option {font:600 29px/1.2 "Cormorant Garamond",Georgia,serif!important;letter-spacing:-.015em!important;color:#254d52!important;-webkit-text-fill-color:#254d52!important;margin:26px 0 8px!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-sponsor {margin-bottom:12px!important;}
@media(max-width:1000px){html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid {grid-template-columns:repeat(2,minmax(0,1fr))!important;}}
@media(max-width:700px){
 html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner {min-height:clamp(110px,30vw,135px)!important;}
 html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner h1.article-header__title {font-size:clamp(36px,10vw,48px)!important;}
 html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list {grid-template-columns:minmax(0,1fr)!important;}
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero {display:block!important;}
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-title,
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-photo {width:100%!important;}
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-photo img {height:220px!important;min-height:0!important;}
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-copy {padding-top:25px!important;}
}
@media(max-width:540px){html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid {grid-template-columns:minmax(0,1fr)!important;}}
`;
  function idOf(h){return (String(h||'').match(/\/aid\/(\d+)/i)||String(h||'').match(/[?&]aid=(\d+)(?:&|$)/i)||String(h||'').match(/^(?:https?:\/\/(?:www\.)?jewishtricities\.com)?\/(\d+)(?:\/|$|[?#])/i)||[])[1];}
  function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
  function directory(root,band) {
    document.documentElement.classList.add('tc-programs-layout');
    if(band)band.classList.add('tc-programs-banner');
    const intro=root.querySelector('h2');
    if(intro&&intro.textContent.trim()==='Jewish life, for every stage of life.')intro.textContent='Jewish life at every age and stage.';
    const old=[...root.querySelectorAll('a[href]')].find(a=>idOf(a.getAttribute('href'))==='7425496'&&a.querySelector('h3'));
    if(old&&intro&&!root.querySelector('.tc-program-events')){
      const row=el('div','tc-program-events'),button=el('a','','Upcoming events');
      button.href=old.getAttribute('href');
      row.append(button,el('p','','See what’s coming up in the Tri-Cities area.'));
      const p=intro.nextElementSibling;if(p&&p.tagName==='P'){p.after(row);old.remove();}
    }
    for(const [index,sectionId] of categoryIds.entries()){
      const section=root.querySelector('#'+sectionId);
      if(!section)continue;
      const cards=[...section.querySelectorAll('a[href]')].filter(a=>a.querySelector('h3'));
      if(!cards.length)continue;
      const grid=cards[0].parentElement;
      grid.classList.add(index<2?'tc-program-card-grid':'tc-program-text-list');
      // Current editor HTML uses inline !important. Remove only layout properties replaced by scoped CSS.
      for(const prop of ['display','flex-wrap','gap','align-items'])grid.style.removeProperty(prop);
      for(const a of cards){
        const id=idOf(a.getAttribute('href')),h=a.querySelector('h3'),p=a.querySelector('p');
        for(const prop of ['max-width','min-width','width'])a.style.removeProperty(prop);
        if(p)p.style.removeProperty('margin');
        if(index>=2){
          for(const prop of ['display','flex-direction','flex','border','border-radius','background','box-shadow','padding'])a.style.removeProperty(prop);
          const inner=h.parentElement;for(const prop of ['display','padding'])inner.style.removeProperty(prop);
          for(const prop of ['font-size','margin'])h.style.removeProperty(prop);
        }
        if(id==='7769707')h.textContent='Acts of Kindness';
        if(cardCopy[id]&&p)p.textContent=cardCopy[id];
        for(const s of a.querySelectorAll('span'))if(/^Explore (?:more|events)\s*→?$/i.test(s.textContent.trim()))s.remove();
        if(index>=2)for(const img of a.querySelectorAll('img'))img.remove();
      }
    }
  }
  function detail(root,band,id){
    document.documentElement.classList.add('tc-program-detail-layout');
    if(band)band.classList.add('tc-program-native-title');
    const copy=root.querySelector('.tc-sai-copy'),contact=root.querySelector('.tc-sai-contact');
    if(!copy||!contact||contact.parentElement!==copy||copy.dataset.tcOptions==='1')return;
    if(id==='7769685'){
      const sections=[
        ['','Moved into a new home, or ready to put up your first mezuzah? We’re happy to help.'],
        ['Get a mezuzah','Rabbi Mottel can help you choose a kosher mezuzah and show you where and how to put it up.'],
        ['Have yours checked','Mezuzot in a private home should be checked twice every seven years. We can arrange it for you.'],
        ['Sponsor a mezuzah','Help another family bring this mitzvah into their home.']
      ];
      for(const p of copy.querySelectorAll(':scope > p.tc-sai-para'))p.remove();
      for(const [heading,paragraph] of sections){
        if(heading)contact.before(el('h3','tc-sai-option',heading));
        contact.before(el('p','tc-sai-para',paragraph));
      }
      const sponsor=el('a','tc-sai-button tc-sai-sponsor','Sponsor a mezuzah');sponsor.href='/tools/feedback.asp';contact.before(sponsor);
    }else if(optionHeadings[id]){
      const paras=[...copy.querySelectorAll(':scope > p.tc-sai-para')];
      if(paras.length>1)paras[1].before(el('h3','tc-sai-option',optionHeadings[id]));
    }
    copy.dataset.tcOptions='1';
  }
  function run(){
    const id=idOf(location.pathname+location.search);
    const root=id===DIRECTORY?document.querySelector('article.content .tc-programs-directory'):details.has(id)?document.querySelector('article.content .tc-sai-program.tc-program-detail'):null;
    if(!root)return;
    if(!document.getElementById('tc-programs-refinement-css')){const s=el('style');s.id='tc-programs-refinement-css';s.textContent=css;document.head.append(s);}
    const band=document.querySelector('#co_content_container .master-content-wrapper.g960');
    if(id===DIRECTORY)directory(root,band);else detail(root,band,id);
    if(id==='7769707'){
      const native=band?.querySelector('h1.article-header__title');
      if(native&&native.textContent.trim()==='Chesed & Acts of Kindness')native.textContent='Acts of Kindness';
      document.title=document.title.replace('Chesed & Acts of Kindness','Acts of Kindness');
    }
    for(const a of document.querySelectorAll('a[href]'))if(idOf(a.getAttribute('href'))==='7769707'&&a.textContent.trim()==='Chesed & Acts of Kindness')a.textContent='Acts of Kindness';
  }
  run();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});
  if(document.readyState!=='complete')window.addEventListener('load',run,{once:true});
})();
