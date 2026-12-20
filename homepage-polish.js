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
