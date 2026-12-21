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
  function install() {
    const root = document.getElementById('tc-home-v3');
    if (!root || root.dataset.tcDesign || !root.querySelector('.hero-slide h1')) return;
    root.dataset.tcDesign = 'sections-4';
    const style = document.createElement('style');
    style.id = 'tc-home-split';
    style.textContent = `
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
  & .event-media .event-flyer {object-fit:contain;object-position:center;min-width:0}
  & .event-media .event-flyer[data-tc-photo] {object-fit:cover}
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
    & .program-grid {grid-template-columns:1fr}
    & .program {aspect-ratio:1.65;font-size:25px}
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
  & .tc-gallery-toggle {display:block;cursor:pointer;border:0;background:transparent;margin:18px auto 0;padding:10px 16px}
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
  & .quick a {text-align:center;color:#184e56;font:500 16px/1.4 var(--body);padding:10px 0;gap:12px}
  & .quick .badge {width:54px;height:54px;color:#486b2d;background:#f0f5eb}
  & .quick a:is(:hover,:focus-visible) .badge {color:white;background:#486b2d}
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
  @media(prefers-reduced-motion:reduce) { & *, & *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important} }
}
/* Keep ChabadOne's menu, breakpoints and scroll behaviour. */
html body.cco_body.tc-home-v3-active #header {
  & #header_branding a.site_title {
    font-family:'Cormorant Garamond',Georgia,serif!important;
    font-size:clamp(24px,2.08vw,34px)!important;
    font-weight:700!important;letter-spacing:-.025em!important;
    text-transform:none!important;line-height:1.08!important;
  }
  & :is(a,button):focus-visible {
    outline:2px solid white!important;outline-offset:2px;
    box-shadow:0 0 0 5px #175967!important;
  }
  @media(min-width:1025px) {
    & #tabContentMain .co_menu_item span.parent a.parent {
      font:500 clamp(14px,1.06vw,17px)/1.45 Inter,Arial,sans-serif!important;
      letter-spacing:0!important;text-transform:none!important;
    }
    & #tabContentMain .co_menu_item:not(.donate_link) span.parent a.parent:is(:hover,:focus-visible) {
      text-decoration:underline!important;text-underline-offset:6px;text-decoration-thickness:1px!important;
    }
    & #tabContentMain .co_menu_item.donate_link span.parent a.parent {
      border-radius:9px!important;font-size:15px!important;
      padding:11px 21px!important;
    }
    & #header_container .topBarLink a {
      letter-spacing:.035em;font-family:Inter,Arial,sans-serif;
    }
    & #tabContentMain .co_menu_item .co_submenu_container {
      border-radius:0 0 12px 12px;box-shadow:0 10px 24px rgba(14,51,59,.13);
    }
  }
  @media(max-width:1024px) {
    & #header_branding a.site_title {font-size:clamp(18px,5.3vw,26px)!important}
    & .header-wrapper .cs-mobile-menu-open {
      min-width:44px;min-height:44px;border-radius:9px;
      background:#f4f9f8!important;
    }
    & .header-wrapper .cs-mobile-menu-open i, & .header-wrapper .cs-mobile-menu-open i::before {color:#185969!important;-webkit-text-fill-color:#185969!important}
    & #tabContentMain .co_menu_item span.parent a.parent {font-family:Inter,Arial,sans-serif!important;line-height:1.5}
    & .cs-menu-item-toggle:focus-visible {outline-offset:-4px}
  }
}
html body.cco_body.tc-home-v3-active #footer {
  background:#123f48!important;border-top:0!important;text-align:center;
}
html body.cco_body.tc-home-v3-active #footer .footer_inner_container {
  font:400 14px/1.8 Inter,system-ui,sans-serif;color:#e2eded!important;text-align:center;overflow-wrap:anywhere;
}
html body.cco_body.tc-home-v3-active #footer .footer_inner_container a {color:#fff!important;text-underline-offset:3px}
html body.cco_body.tc-home-v3-active #footer .footer3 a {display:inline-block;max-width:100%}
html body.cco_body.tc-home-v3-active #footer a:focus-visible {outline:2px solid #fff;outline-offset:3px}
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
    // Only link plain contact text. Keep any CMS-provided links intact.
    const contact = document.querySelector('#footer .footer3 b');
    if (contact && !contact.children.length) {
      const parts = contact.textContent.split(/(info@jewishtricities\.com|604-787-5667)/i);
      if (parts.length > 1) contact.replaceChildren(...parts.map((part,index) => {
        if (index % 2 === 0) return part;
        const link = document.createElement('a');
        link.href = part.includes('@') ? 'mailto:' + part : 'tel:+16047875667';
        link.textContent = part;
        return link;
      }));
    }

    const header = document.querySelector('#header');
    if (header) {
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
    const track = root.querySelector('#event-track');
    if (!track) return;
    function decorate() {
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
