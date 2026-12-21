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
    root.dataset.tcDesign = 'split-1';
    const style = document.createElement('style');
    style.id = 'tc-home-split';
    style.textContent = `
html body.cco_body #tc-home-v3[data-tc-design] {
  --display:'Cormorant Garamond',Georgia,serif;
  --body:Inter,system-ui,sans-serif;
  --radius:14px; --shadow:none; --teal:#174e57; --green-dark:#486b2d;
  --tc-mist:#f0f6f5;
  font-family:var(--body);
  & .hero {background:linear-gradient(#103f50 0 var(--tc-v3-header-space),var(--tc-mist) var(--tc-v3-header-space));}
  & .hero-slide:not([hidden]) {
    display:grid;grid-template-columns:51% minmax(0,1fr);text-align:left;
    padding:var(--tc-v3-header-space) 0 0;min-height:calc(500px + var(--tc-v3-header-space));
    background:inherit;
  }
  & .hero-slide::after {display:none}
  & .hero-slide > img {position:absolute;inset:var(--tc-v3-header-space) auto 0 0;width:51%;height:calc(100% - var(--tc-v3-header-space));object-fit:cover;z-index:0}
  & .hero-slide > .wrap {grid-column:2;width:100%;padding:48px clamp(26px,4vw,76px) 86px;min-width:0}
  & .hero-copy {margin:0;max-width:575px;text-align:left}
  & .hero .hero-copy .eyebrow {font:600 11px/1.5 var(--body)!important;letter-spacing:.16em;color:#45634c!important}
  & .hero .hero-copy :is(h1,h2) {font:600 clamp(46px,4.5vw,76px)/1 var(--display)!important;letter-spacing:-.03em;color:#164e57!important;text-align:left}
  & .hero .hero-copy h1 {font-size:clamp(52px,6vw,98px)!important;line-height:.94!important}
  & .hero h1 em {display:block;color:#507035;font:italic 500 1em/1 var(--display)}
  & .hero .hero-copy p:not(.eyebrow) {margin:20px 0 0;color:#455e63!important;font-size:clamp(16px,1.35vw,19px);max-width:42ch}
  & .hero .hero-actions {justify-content:flex-start;gap:10px!important}
  & .pill {border-radius:9px;font:500 14px/1.4 var(--body);letter-spacing:0;text-transform:none}
  & .hero .pill {padding:12px 18px;background:#486b2d;color:white;border:1px solid #486b2d}
  & .hero .ghost, & .event-copy .pill {background:transparent;color:#195964;border:1px solid #35717a}
  & .hero .pill:hover, & .event-copy .pill:hover {background:#174e57;color:white;border-color:#174e57}
  & .hero-controls .wrap {justify-content:flex-end}
  & .hero .arrow {background:white;color:#174e57;border-color:#b7cecb}
  & .hero .arrow:hover {color:white;background:#174e57}
  & .dot::after {background:#175764}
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
  & .event-copy h3 {font:600 28px/1.08 var(--display);color:#164e57}
  & .event-copy p {-webkit-line-clamp:3}
  & .event-copy time {font:500 13px/1.5 var(--body);letter-spacing:0;text-transform:none;color:#44636b}
  & .tc-calendar {position:relative;margin:-52px 0 12px;display:grid;text-align:center;min-width:58px;background:white;border:1px solid #dae5e5;border-radius:10px;padding:7px;color:#174e57;font:600 28px/1 var(--display)}
  & .tc-calendar span {font:600 11px/1.6 var(--body);text-transform:uppercase;letter-spacing:.1em}
  & .program {aspect-ratio:4/3;border-radius:14px}
  & .program::after {background:linear-gradient(transparent 34%,rgba(8,32,40,.86))}
  & .gallery a {aspect-ratio:1;border-radius:14px}
  & .mission p {max-width:680px;font-size:clamp(17px,1.6vw,20px)}
  & :focus-visible {outline:3px solid #217484;outline-offset:2px}
  @media(min-width:901px) { & .feeds {grid-template-columns:minmax(0,55fr) minmax(0,45fr)} }
  @media(min-width:701px) and (max-width:900px) { & #event-track {--event-width:calc((100% - var(--event-gap)) / 2)} }
  @media(max-width:900px) {
    & .hero-slide:not([hidden]) {display:block;min-height:0}
    & .hero-slide > img {display:block;position:relative;inset:auto;width:100%;height:clamp(165px,53vw,330px)}
    & .hero-slide > .wrap {padding:30px 5% 80px}
    & .hero .hero-copy h1 {font-size:clamp(45px,13vw,68px)!important}
    & .hero-controls .wrap {justify-content:space-between}
    & .hero .pill {padding:11px 12px;font-size:13px}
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
  @media(prefers-reduced-motion:reduce) { & *, & *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important} }
}`;
    document.head.append(style);
    const title = root.querySelector('.hero-slide h1');
    const copy = title.parentElement;
    const about = copy.querySelector('.hero-actions a.primary');
    const events = copy.querySelector('a[href="#events"]');
    if (about && events && copy.querySelector('.eyebrow') && copy.querySelector('p:not(.eyebrow)')) {
      copy.querySelector('.eyebrow').textContent = 'Chabad of the Tri-Cities';
      const word = document.createElement('em');
      word.textContent = 'joyfully.';
      title.replaceChildren('Judaism done ', word);
      copy.querySelector('p:not(.eyebrow)').textContent = 'A welcoming Jewish community serving Coquitlam, Port Coquitlam and Port Moody.';
      about.classList.replace('primary','ghost');
      about.textContent = 'Get to know us';
      events.classList.replace('ghost','primary');
      events.textContent = 'Upcoming events';
      about.before(events);
    }
    const track = root.querySelector('#event-track');
    if (!track) return;
    function decorate() {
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
