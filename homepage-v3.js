/* Consolidated homepage runtime. Original source blocks retained in repository history. */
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
;
(function () {
  'use strict';
  function start() {
    var signup = document.querySelector('.hp-table .hp_subscribe');
    if (!signup) return;
    var wrapper = signup.querySelector('.wrapper');
    var content = signup.querySelector('.widget_content');
    var note = signup.querySelector('fieldset > small:not(#response)');
    if (!wrapper || !content || !note) return;
    note.classList.add('tc-home-signup-note');
    note.textContent = 'Stay connected with what’s happening in our community.';
    wrapper.insertBefore(note, content);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

;
(() => {
  'use strict';

  function start() {
    const container = document.querySelector('#BodyContainer');
    const table = container?.querySelector('.hp-table');
    const nativeForm = table?.querySelector('.hp_subscribe #formContainer');
    if (!table?.querySelector('.hp-row-first .promo_slider') || !nativeForm?.querySelector('form') ||
        document.getElementById('tc-home-v3')) return;

    const page = document.createElement('main');
    page.id = 'tc-home-v3';
    page.innerHTML = "<section id=\"top\" class=\"hero on-dark\" aria-label=\"Featured at Chabad\" data-carousel>\n  <article class=\"hero-slide\" data-slide>\n    <img src=\"https://w2.chabad.org/media/images/1375/WyNU13752360.png\" alt=\"\" fetchpriority=\"high\" loading=\"eager\" width=\"1999\" height=\"1333\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">Judaism Done Joyfully</p>\n      <h1>Welcome to Chabad of the Tri-Cities!</h1>\n      <p>Your Jewish home for discovery, learning, and connection.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"/templates/articlecco_cdo/aid/5827405/jewish/About.htm\">Get to Know Us</a><a class=\"pill ghost\" href=\"#events\">See Upcoming Events</a></div>\n    </div></div>\n  </article>\n  <article class=\"hero-slide\" data-slide hidden>\n    <img data-slide-src=\"https://w2.chabad.org/media/images/707/XlXN7075888.jpg\" decoding=\"async\" fetchpriority=\"low\" width=\"650\" height=\"245\" alt=\"\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">Every Second and Fourth Shabbat</p>\n      <h2>Shabbat Morning Service</h2>\n      <p>Join us for prayer, community, and a warm Shabbat morning. Everyone is welcome.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"https://www.jewishtricities.com/shabbatday\">RSVP for Shabbat</a></div>\n    </div></div>\n  </article>\n  <article class=\"hero-slide\" data-slide hidden>\n    <img data-slide-src=\"https://w2.chabad.org/media/images/1096/eNxf10965033.jpg\" decoding=\"async\" fetchpriority=\"low\" width=\"1900\" height=\"750\" alt=\"\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">2026–27 School Year</p>\n      <h2>Hebrew School</h2>\n      <p>Joyful Jewish learning, Hebrew, and holidays in a warm, welcoming community.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"https://www.jewishtricities.com/6326564\">Explore Hebrew School</a></div>\n    </div></div>\n  </article>\n  <span class=\"visually-hidden\" data-slide-status aria-live=\"polite\"></span>\n  <div class=\"hero-controls\"><div class=\"wrap\">\n    <div class=\"dots\" aria-label=\"Choose a featured slide\">\n      <button class=\"dot\" type=\"button\" data-go=\"0\" aria-label=\"Welcome\" aria-current=\"true\"></button>\n      <button class=\"dot\" type=\"button\" data-go=\"1\" aria-label=\"Shabbat Morning Service\"></button>\n      <button class=\"dot\" type=\"button\" data-go=\"2\" aria-label=\"Hebrew School\"></button>\n    </div>\n    <div class=\"controls\">\n      <button class=\"arrow\" type=\"button\" data-step=\"-1\" aria-label=\"Previous featured slide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m14 5-7 7 7 7\"/></svg></button>\n      <button class=\"arrow\" type=\"button\" data-step=\"1\" aria-label=\"Next featured slide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m10 5 7 7-7 7\"/></svg></button>\n    </div>\n  </div></div>\n</section>\n<section id=\"events\" class=\"section warm\" aria-labelledby=\"events-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head events-head\">\n      <h2 id=\"events-heading\">Upcoming Events</h2>\n      <div class=\"controls\" aria-label=\"Browse upcoming events\">\n        <button class=\"arrow\" type=\"button\" id=\"event-prev\" aria-controls=\"event-track\" aria-label=\"Previous event\" aria-disabled=\"true\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m14 5-7 7 7 7\"/></svg></button>\n        <button class=\"arrow\" type=\"button\" id=\"event-next\" aria-controls=\"event-track\" aria-label=\"Next event\" aria-disabled=\"true\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m10 5 7 7-7 7\"/></svg></button>\n      </div>\n    </div>\n    <p class=\"tc-v3-event-status\" role=\"status\">Loading upcoming events…</p>\n    <div class=\"event-track\" id=\"event-track\" tabindex=\"0\" role=\"region\" aria-label=\"Upcoming events and full events listing\"></div>\n    <template data-all-events-card>\n      <a class=\"event-card event-card-all\" href=\"/templates/articlecco_cdo/aid/7425496/jewish/Upcoming-Events.htm\">\n        <span>See All Upcoming Events</span>\n        <span aria-hidden=\"true\">→</span>\n      </a>\n    </template>\n  </div>\n</section>\n<section id=\"programs\" class=\"section\">\n  <div class=\"wrap\">\n    <div class=\"section-head centered\"><h2>Programs</h2></div>\n    <div class=\"program-grid\">\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6488377\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/OaeF14026884.png\" alt=\"\"><span>Shabbat Services</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917093\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/qiKK14026800.png\" alt=\"\"><span>Adult Education</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6326564\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1262/ucHj12628267.jpg\" alt=\"\"><span>Hebrew School</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917310\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/mNjt14026824.png\" alt=\"\"><span>Holiday Celebrations</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917337\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/emKW14026848.jpg\" alt=\"\"><span>Community Events</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6140139\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/jVRt14026881.png\" alt=\"\"><span>Teen Programs</span><b aria-hidden=\"true\">↗</b></a>\n    </div>\n  </div>\n</section>\n<section class=\"section warm mission\">\n  <div class=\"wrap\">\n    <h2>Our Mission</h2>\n    <p>A welcoming Jewish home for Coquitlam, Port Coquitlam, and Port Moody. Wherever you are on your Jewish journey, join us to celebrate, learn, connect, and discover the joy of Jewish life.</p>\n    <a class=\"pill\" href=\"https://www.jewishtricities.com/5827405\">Learn More</a>\n  </div>\n</section>\n<section class=\"section photos\" aria-labelledby=\"photos-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head\"><h2 id=\"photos-heading\">Latest Photos</h2></div>\n    <div class=\"gallery\">\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984713\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/lbmI13984712.jpg\" alt=\"View community gallery photo 1\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984709\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/qYQj13984708.jpg\" alt=\"View community gallery photo 2\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984707\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/Chvh13984706.jpg\" alt=\"View community gallery photo 3\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984705\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/qwFQ13984704.jpg\" alt=\"View community gallery photo 4\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984702\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/Zjon13984701.jpg\" alt=\"View community gallery photo 5\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984700\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/gwTf13984699.jpg\" alt=\"View community gallery photo 6\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984696\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/xHwE13984695.jpg\" alt=\"View community gallery photo 7\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984693\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/vPap13984692.jpg\" alt=\"View community gallery photo 8\"></a>\n    </div>\n    <div class=\"photos-foot\"><a class=\"pill\" href=\"https://www.jewishtricities.com/6736431\">See More Galleries</a></div>\n  </div>\n</section>\n<div class=\"section\">\n  <div class=\"wrap feeds\">\n    <section class=\"feed\">\n      <h2>Shabbat &amp; Holidays</h2>\n      <h3>Candle Lighting Times</h3>\n      <p>Tri-Cities, British Columbia, Canada</p>\n      <dl>\n        <dt>Light Candles</dt><dd><a href=\"https://www.jewishtricities.com/calendar/candlelighting.htm\">Fri, Dec 18 · 4:56 PM</a></dd>\n        <dt>Shabbat Ends</dt><dd><a href=\"https://www.jewishtricities.com/calendar/candlelighting.htm\">Sat, Dec 19 · 6:09 PM</a></dd>\n        <dt>Torah Portion</dt><dd><a href=\"https://www.jewishtricities.com/parshah/default.asp?tdate=12/15/2026\">Vayigash</a></dd>\n        <dt>Upcoming Holiday</dt><dd><a href=\"https://www.jewishtricities.com/article.asp?aid=102698\">Fast of Tevet 10</a></dd>\n      </dl>\n    </section>\n    <section class=\"feed\">\n      <h2>Daily Thought</h2>\n      <h3></h3>\n      <p data-thought-summary></p>\n      <p style=\"margin-top:16px\"><a>Read Today’s Thought</a></p>\n    </section>\n  </div>\n</div>\n<section class=\"section quick-section\">\n  <div class=\"wrap\">\n    <h2>I Would Like To...</h2>\n    <div class=\"quick\">\n      <a href=\"https://www.jewishtricities.com/5995797\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M20.8 9c0 4.3-8.8 9.5-8.8 9.5S3.2 13.3 3.2 9a4.5 4.5 0 0 1 8.8-1.3A4.5 4.5 0 0 1 20.8 9Z\"/></svg></span>Chai Club</a>\n      <a href=\"https://www.jewishtricities.com/tools/feedback.htm\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"7\" r=\"3\"/><path d=\"M6 20v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3M8 20v-3m8 3v-3M3 20h18\"/></svg></span>Connect</a>\n      <a href=\"https://www.jewishtricities.com/donate\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M4 8h16v4H4zm1 4v8h14v-8m-7-4v12m0-12H8a2 2 0 1 1 2-2c0 1.2 2 2 2 2Zm0 0h4a2 2 0 1 0-2-2c0 1.2-2 2-2 2Z\"/></svg></span>Donate</a>\n      <a href=\"https://www.chabad.org/library/article_cdo/aid/1675887/jewish/Learning-Values.htm\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M12 7v13m0-13C9 4 7 4 3 4v13c4 0 6 0 9 3 3-3 5-3 9-3V4c-4 0-6 0-9 3Z\"/></svg></span>Learn Online</a>\n    </div>\n  </div>\n</section>\n<section class=\"section warm tc-v3-learning\" aria-labelledby=\"learning-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head centered\"><h2 id=\"learning-heading\">Learning &amp; Inspiration</h2></div>\n    <div class=\"tc-v3-learning-grid\"></div>\n    <template data-learning-card>\n      <article class=\"tc-v3-learning-card\">\n        <img alt=\"\" loading=\"lazy\">\n        <div><h3></h3><p></p><a>Read More <span aria-hidden=\"true\">→</span></a></div>\n      </article>\n    </template>\n  </div>\n</section>\n<section class=\"section subscribe\">\n  <div class=\"wrap\">\n    <h2>Join Our Mailing List</h2>\n    <p>Stay connected with what’s happening in our community.</p>\n    <div class=\"tc-v3-signup\"></div>\n  </div>\n</section>\n";
    page.querySelector('.hero').id = 'tc-v3-top';

    function setLink(target, source) {
      if (!source) return;
      target.href = source.href;
      target.textContent = source.textContent.trim().replace(/\s+/g, ' ');
    }

    function imageURL(image) {
      const background = image?.style.backgroundImage.match(/url\(["']?([^"')]+)/);
      return background?.[1] || image?.getAttribute('src');
    }

    const photos = [...table.querySelectorAll('.latest_photos li a')].filter(source => { const url = imageURL(source.querySelector('img')); return url && !/spacer\.gif/i.test(url); }).slice(0, 8);
    if (photos.length) {
      const cards = photos.map((source, index) => {
        const link = document.createElement('a');
        const image = document.createElement('img');
        link.href = source.href;
        image.loading = 'lazy';
        image.alt = source.title.replace(/^[,\s]+|[,\s]+$/g, '') || `View community gallery photo ${index + 1}`;
        image.dataset.gallerySrc = imageURL(source.querySelector('img'));
        image.decoding = 'async';
        link.append(image);
        return link;
      });
      page.querySelector('.gallery').replaceChildren(...cards);
    }
    for (const image of [...page.querySelectorAll('.gallery img')].slice(0,4)) image.src = image.dataset.gallerySrc;

    const shabbat = page.querySelector('.feeds .feed');
    const nativeShabbat = table.querySelector('.candlelighting');
    const times = [...nativeShabbat?.querySelectorAll('.times_wrapper a[href*="candlelighting"]') || []];
    const timeIsEnding = (link) => /ends|havdalah/i.test(link.parentElement?.parentElement?.querySelector('small')?.textContent || '');
    const currentShabbat = [
      times.find(link => !timeIsEnding(link)),
      times.find(timeIsEnding) || times[1],
      nativeShabbat?.querySelector('.parsha_content a'),
      nativeShabbat?.querySelector('.upcomingholiday_content a')
    ];
    shabbat.querySelectorAll('dd a').forEach((target, index) => {
      const source = currentShabbat[index];
      if (source) setLink(target, source);
      else {
        const term = target.parentElement.previousElementSibling;
        term?.remove();
        target.parentElement.remove();
      }
    });

    const nativeThought = table.querySelector('.daily_thought');
    const thought = page.querySelector('.feeds .feed + .feed');
    const thoughtLink = nativeThought?.querySelector('.title a[href]');
    if (thoughtLink?.textContent.trim()) {
      thought.querySelector('h3').textContent = thoughtLink.textContent.trim();
      thought.querySelector('a').href = thoughtLink.href;

      const body = thoughtLink.closest('.item')?.querySelector('.body');
      const fullText = body?.getAttribute('body');
      const article = fullText ? new DOMParser().parseFromString(fullText, 'text/html') : null;
      const excerpt = (article?.querySelector('p') ?? body?.querySelector('p') ?? body)
        ?.textContent.trim().replace(/\s+/g, ' ');
      const summary = thought.querySelector('[data-thought-summary]');
      if (excerpt) summary.textContent = excerpt;
      else summary.remove();
    } else thought.hidden = true;

    const learning = page.querySelector('.tc-v3-learning');
    const learningGrid = learning.querySelector('.tc-v3-learning-grid');
    const cardTemplate = learning.querySelector('[data-learning-card]');
    const nativeLearning = [...table.querySelectorAll('.widget_content .header-title')]
      .find((heading) => heading.textContent.trim() === 'Learning & Inspiration')
      ?.closest('.widget_content');
    const slides = [...(nativeLearning?.querySelectorAll('.slide_wrapper a[href]') ?? [])];
    const shownArticles = new Set();
    for (const caption of nativeLearning?.querySelectorAll('.captionList li') ?? []) {
      const captionTitle = caption.querySelector('big');
      const title = captionTitle?.textContent.trim();
      const articleLink = caption.querySelector('a.readMore[href]');
      if (!title || !articleLink || shownArticles.has(articleLink.href)) continue;

      const card = cardTemplate.content.firstElementChild.cloneNode(true);
      card.querySelector('h3').textContent = title;
      const link = card.querySelector('a');
      link.href = articleLink.href;
      link.setAttribute('aria-label', 'Read more about ' + title);

      const captionText = captionTitle.parentElement.cloneNode(true);
      captionText.querySelector('big').remove();
      const description = captionText.textContent.trim();
      const paragraph = card.querySelector('p');
      if (description) paragraph.textContent = description;
      else paragraph.remove();

      const nativeImage = slides.find((slide) => slide.href === articleLink.href)?.querySelector('img');
      const backgroundUrl = nativeImage?.style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
      const regularUrl = nativeImage?.getAttribute('src');
      const image = card.querySelector('img');
      if (backgroundUrl) image.src = backgroundUrl;
      else if (regularUrl && !regularUrl.endsWith('/spacer.gif')) image.src = regularUrl;
      else image.remove();

      shownArticles.add(articleLink.href);
      learningGrid.append(card);
    }
    if (!shownArticles.size) learning.remove();

    const style = document.createElement('style');
    style.textContent = "@import url('https://fonts.googleapis.com/css2?family=Lora:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');\n#tc-home-v3 {\n\n& {\n  --teal: #1b8299;\n  --teal-dark: #15697c;\n  --green: #558b34;\n  --green-dark: #457229;\n  --white: #fff;\n  --alabaster: #f9fbf8;\n  --tint: #ebf4f6;\n  --ink: #1e293b;\n  --slate: #475569;\n  --deep: #115a6b;\n  --line: #dce8e8;\n  --radius: 16px;\n  --shadow: 0 12px 28px rgba(27, 130, 153, .08);\n  --display: Lora, Georgia, serif;\n  --body: 'Plus Jakarta Sans', system-ui, sans-serif;\n}\n*, *::before, *::after { box-sizing: border-box; }\n& { margin: 0; font: 400 16px/1.65 var(--body); color: var(--ink); background: var(--white); }\nimg { display: block; max-width: 100%; }\na { color: var(--teal-dark); text-underline-offset: .2em; }\nbutton { font: inherit; }\na:focus-visible, button:focus-visible, summary:focus-visible, input:focus-visible {\n  outline: 3px solid var(--teal-dark); outline-offset: 4px;\n}\n.on-dark :focus-visible { outline-color: white; }\n.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }\n[hidden] { display: none !important; }\n.wrap { width: min(1200px, calc(100% - 2 * clamp(20px, 5vw, 68px))); margin-inline: auto; }\n.section { padding-block: clamp(44px, 5.5vw, 76px); }\n.warm { background: var(--alabaster); }\nh1, h2, h3, p { margin: 0; }\nh1, h2, h3 { font-family: var(--display); font-weight: 600; letter-spacing: -.01em; line-height: 1.15; }\nh2 { font-size: clamp(30px, 3.6vw, 42px); color: var(--teal); }\nh3 { font-size: clamp(22px, 2.2vw, 28px); }\n.eyebrow, time { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; font-weight: 600; }\n.pill {\n  display: inline-flex; align-items: center; justify-content: center; gap: 8px;\n  width: fit-content; max-width: 100%; text-align: center; line-height: 1.25;\n  border: 1.5px solid var(--teal); border-radius: 999px; padding: 11px 25px;\n  background: transparent; color: var(--teal-dark); text-decoration: none;\n  font-size: 14px; font-weight: 600; cursor: pointer; transition: transform .18s, background-color .18s;\n}\n.pill:hover { background: var(--tint); transform: translateY(-2px); }\n.primary { color: white; background: var(--green-dark); border-color: var(--green-dark); }\n.primary:hover { background: #385f22; border-color: #385f22; }\n.hero .primary { background: var(--green-dark); border-color: var(--green-dark); font-size: 15px; }\n.hero .primary:hover { background: #385f22; border-color: #385f22; }\n.ghost { color: white; border-color: rgba(255,255,255,.78); }\n.ghost:hover { background: rgba(255,255,255,.14); }\n\n.hero { position: relative; background: var(--deep); color: white; }\n.hero-slide { min-height: clamp(460px, 43vw, 560px); position: relative; display: grid; align-items: center; isolation: isolate; padding: 54px 0 90px; text-align: center; }\n.hero-slide img, .hero-slide::after, .program img, .program::after { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }\n.hero-slide img { z-index: -2; object-position: center 44%; }\n.hero-slide::after { content: ''; z-index: -1; background: linear-gradient(180deg, rgba(7,43,52,.63), rgba(7,43,52,.75) 58%, rgba(7,43,52,.86)); }\n.hero-copy { max-width: 740px; margin-inline: auto; animation: reveal-hero .5s ease both; }\n@keyframes reveal-hero { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }\n.hero .eyebrow { margin-bottom: 15px; color: #e2f2ed; }\n.hero h1, .hero h2 { color: white; font-size: clamp(36px, 5vw, 64px); }\n.hero p:not(.eyebrow) { max-width: 510px; margin: 17px auto 0; font-size: clamp(16px, 2vw, 20px); line-height: 1.55; }\n.hero-actions { margin-top: 26px; justify-content: center; flex-wrap: wrap; gap: 12px; }\n.hero-controls { position: absolute; inset: auto 0 22px; }\n.controls { gap: 10px; }\n.hero-controls .wrap { display: flex; align-items: center; gap: 14px; justify-content: flex-end; }\n.arrow { width: 44px; height: 44px; display: inline-grid; place-items: center; border: 1px solid var(--line); border-radius: 50%; color: var(--deep); background: white; cursor: pointer; flex: 0 0 auto; }\n.arrow:hover { background: var(--tint); }\n.arrow svg, .quick svg { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.7; }\n.arrow svg { width: 21px; height: 21px; }\n.hero .arrow { background: rgba(13,48,55,.82); border-color: rgba(255,255,255,.63); color: white; }\n.hero .arrow:hover { background: var(--teal-dark); }\n.dots { display: flex; }\n.dot { display: grid; place-items: center; width: 34px; height: 44px; border: 0; background: transparent; cursor: pointer; }\n.dot::after { content: ''; width: 8px; height: 8px; border-radius: 20px; background: white; opacity: .6; border: 1px solid rgba(15,58,68,.32); }\n.dot[aria-current=\"true\"]::after { opacity: 1; width: 20px; }\n\n.section-head { justify-content: space-between; gap: 14px 22px; flex-wrap: wrap; margin-bottom: 28px; }\n.section-head.centered { display: block; text-align: center; }\n.section-head.centered h2::after, .mission h2::after {\n  content: ''; display: block; width: 48px; height: 3px; margin: 14px auto 0;\n  border-radius: 99px; background: var(--green);\n}\n.program-grid { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 16px; }\n.program { position: relative; display: flex; align-items: end; justify-content: space-between; gap: 10px; min-height: 162px; aspect-ratio: 1.95; isolation: isolate; overflow: hidden; border-radius: var(--radius); padding: clamp(14px, 2.2vw, 24px); background: var(--deep); color: white; text-decoration: none; font: 600 clamp(19px, 2.25vw, 27px)/1.13 var(--display); }\n.program img { z-index: -2; transition: transform .25s ease; }\n.program::after { content: ''; z-index: -1; background: linear-gradient(to top, rgba(15,58,68,.9) 0%, rgba(15,58,68,.24) 58%, rgba(15,58,68,0) 100%); }\n.program:hover img { transform: scale(1.04); }\n.program span { text-shadow: 0 1px 6px #082126; }\n.program b { font: 600 18px/1 var(--body); }\n.mission { text-align: center; }\n.mission h2::after { margin-bottom: 19px; }\n.mission p { max-width: 740px; margin: 0 auto 24px; font-size: clamp(20px, 2.4vw, 22px); line-height: 1.65; color: var(--slate); }\n\n.events-head { display: grid; grid-template-columns: 1fr auto 1fr; gap: 12px; align-items: center; }\n.events-head h2 { grid-column: 2; text-align: center; }\n.events-head .controls { justify-self: end; }\n.events-head .arrow { transition: background-color .18s, opacity .18s; }\n.events-head .arrow[aria-disabled=\"true\"] { opacity: .45; cursor: default; }\n.events-head .arrow[aria-disabled=\"true\"]:hover { background: white; }\n.event-track {\n  --event-gap: 18px;\n  --event-width: calc((100% - 2 * var(--event-gap)) / 3);\n  position: relative;\n  display: grid; grid-auto-flow: column; grid-auto-columns: var(--event-width);\n  align-items: stretch; gap: var(--event-gap);\n  overflow-x: auto; scroll-snap-type: x mandatory;\n  padding: 4px 0 16px; scrollbar-width: thin; scrollbar-color: #a0c2c9 transparent;\n}\n.event-card {\n  min-width: 0; display: flex; flex-direction: column; scroll-snap-align: start;\n  border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden;\n  background: white; box-shadow: 0 5px 11px rgba(27,130,153,.07);\n}\n.event-media {\n  display: grid; grid-template-columns: 1fr;\n  height: clamp(165px, 16vw, 208px); min-width: 0; background: var(--tint);\n}\n.event-flyer { width: 100%; height: 100%; min-height: 0; object-fit: cover; object-position: center 25%; }\n.event-copy { flex: 1; display: flex; flex-direction: column; align-items: flex-start; padding: 18px 20px 20px; }\n.event-copy time { color: var(--teal-dark); }\n.event-copy h3 { margin: 7px 0 8px; font-size: clamp(21px, 2.2vw, 25px); }\n.event-copy p { color: var(--slate); font-size: 14px; line-height: 1.6; margin-bottom: 15px; }\n.event-copy .pill { padding: 9px 16px; margin-top: auto; }\n.event-card-all {\n  min-height: 165px;\n  justify-content: center;\n  align-items: center;\n  gap: 12px;\n  padding: 24px;\n  background: var(--tint);\n  color: var(--teal-dark);\n  font-weight: 700;\n  text-align: center;\n  text-decoration: none;\n}\n.event-card-all:hover { text-decoration: underline; }\n.event-card-all:focus-visible { outline: 2px solid var(--teal-dark); outline-offset: -4px; }\n.photos { background: #fbfaf6; }\n.photos .section-head { justify-content: center; margin-bottom: 30px; }\n.photos h2 { font-size: clamp(28px, 3.5vw, 36px); text-align: center; }\n.gallery { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }\n.gallery a { display: block; aspect-ratio: 1.6; overflow: hidden; border-radius: 12px; background: var(--tint); }\n.gallery img { height: 100%; width: 100%; object-fit: cover; object-position: center; }\n.photos-foot { margin-top: 24px; text-align: center; }\n.feeds { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }\n.feed { background: white; border: 1px solid #e4eded; border-radius: var(--radius); box-shadow: var(--shadow); padding: clamp(22px, 3.5vw, 40px); }\n.feed h2 { font-size: clamp(26px, 3vw, 36px); margin-bottom: 18px; }\n.feed h3 { margin: 9px 0; }\n.feed p { color: var(--slate); }\n.feed dl { display: grid; grid-template-columns: 1.1fr 1fr; gap: 9px 12px; margin: 15px 0 0; }\n.feed dt { font-weight: 600; }\n.feed dd { margin: 0; }\n.quick-section { text-align: center; }\n.quick { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; max-width: 700px; margin: 27px auto 0; }\n.quick a { display: grid; justify-items: center; gap: 10px; color: var(--ink); text-decoration: none; font-weight: 600; }\n.quick a:hover { color: var(--teal-dark); text-decoration: underline; }\n.badge { display: grid; place-items: center; width: 68px; height: 68px; border-radius: 50%; background: var(--tint); color: var(--teal); }\n.quick svg { width: 30px; height: 30px; }\n.learning { display: grid; grid-template-columns: .9fr 1.1fr; align-items: center; gap: clamp(20px, 5vw, 72px); }\n.learning img { border-radius: var(--radius); width: 100%; aspect-ratio: 1.8; object-fit: cover; background: var(--tint); }\n.learning h3 { margin: 13px 0; }\n.learning p { margin-bottom: 18px; color: var(--slate); }\n.subscribe { background: var(--tint); }\n.subscribe p { color: var(--slate); margin: 10px 0 22px; }\n@media (max-width: 700px) {\n  .hero-slide { min-height: 460px; }\n  .hero-controls .wrap { justify-content: space-between; }\n  .program-grid { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 10px; }\n  .program { min-height: 139px; aspect-ratio: 1.17; }\n  .feeds, .learning { grid-template-columns: 1fr; }\n  .gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }\n  .quick { grid-template-columns: repeat(2, 1fr); }\n}\n@media (max-width: 900px) { .event-track { --event-width: calc((100% - var(--event-gap)) / 2); } }\n@media (max-width: 620px) {\n  .events-head { display: flex; justify-content: space-between; flex-wrap: wrap; }\n  .events-head h2 { text-align: left; }\n  .events-head .controls { margin-left: auto; }\n  .event-track { --event-gap: 12px; --event-width: 87%; }\n  .event-media { height: clamp(162px, 49vw, 202px); }\n}\n@media (max-width: 360px) { .brand { font-size: 16px; } .brand img { width: 44px; height: 44px; } .program { font-size: 17px; } .program b { display: none; } }\n@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }\n\n}\nbody.tc-home-v3-active #BodyContainer > .body_wrapper { display: none !important; }\nbody.tc-home-v3-active #BodyContainer { width: 100% !important; max-width: none !important; }\nhtml body.cco_body.tc-home-v3-active #footer#footer, html body.cco_body.tc-home-v3-active #footer#footer > .wrapper { background: #115a6b !important; }\nhtml body.cco_body.tc-home-v3-active #footer#footer .footer_text,\nhtml body.cco_body.tc-home-v3-active #footer#footer .footer_text a,\nhtml body.cco_body.tc-home-v3-active #footer#footer .cs-f-social-icons a { color: white !important; }\nhtml body.cco_body.tc-home-v3-active #header#header .donate_link span.parent { background: transparent !important; }\nhtml body.cco_body.tc-home-v3-active #header#header .donate_link a.parent,\nhtml body.cco_body.tc-home-v3-active #header#header .donate_link > a:not(.bg_extension) {\n  display: inline-flex !important;\n  align-items: center;\n  justify-content: center;\n  border: 1.5px solid #457229 !important;\n  border-radius: 999px !important;\n  padding: 11px 25px !important;\n  background: #457229 !important;\n  color: #fff !important;\n  text-decoration: none !important;\n  font: 600 14px/1.25 'Plus Jakarta Sans', system-ui, sans-serif !important;\n  text-transform: none !important;\n}\nhtml body.cco_body.tc-home-v3-active #header#header .donate_link a.parent:hover,\nhtml body.cco_body.tc-home-v3-active #header#header .donate_link > a:not(.bg_extension):hover { background: #385f22 !important; border-color: #385f22 !important; }\n#tc-home-v3 { width: 100%; min-width: 0; text-align: left; }\n#tc-home-v3 :is(#tc-v3-top, #programs, #events) { scroll-margin-top: 100px; }\n#tc-home-v3 :is(h1, h2, h3, p) { text-transform: none; }\n#tc-home-v3 p { font-family: var(--body); }\n#tc-home-v3 svg { display: block; }\n#tc-home-v3 .event-card:not(:has(.event-media)) { padding-top: 6px; }\n#tc-home-v3 .event-card .event-copy p {\n  display: -webkit-box;\n  -webkit-line-clamp: 3;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n#tc-home-v3 .tc-v3-signup form { margin: 0; }\n#tc-home-v3 .tc-v3-signup fieldset {\n  display: grid !important;\n  grid-template-columns: 1fr 1fr 1.45fr auto;\n  align-items: end;\n  gap: 12px;\n  border: 0;\n  margin: 0;\n  padding: 0;\n  min-width: 0;\n}\n#tc-home-v3 .tc-v3-signup .tc-v3-field {\n  display: grid;\n  gap: 5px;\n  min-width: 0;\n  font: 600 13px/1.45 var(--body);\n}\n#tc-home-v3 .tc-v3-signup .tc-v3-field label { display: block !important; color: var(--ink); }\n#tc-home-v3 .tc-v3-signup .tc-v3-field input {\n  display: block !important;\n  width: 100% !important;\n  min-width: 0;\n  border: 1px solid #a3bcc1 !important;\n  border-radius: 8px !important;\n  padding: 11px 12px !important;\n  margin: 0 !important;\n  height: auto !important;\n  font: 400 15px/1.4 var(--body);\n  background: white !important;\n  text-transform: none !important;\n}\n#tc-home-v3 .tc-v3-signup .tc-v3-field input:not(:focus) { box-shadow: none !important; }\n#tc-home-v3 .tc-v3-signup .tc-v3-field input::placeholder {\n  color: #65747c !important;\n  opacity: 1;\n  text-transform: none !important;\n}\n#tc-home-v3 .tc-v3-signup #submit {\n  display: inline-flex !important;\n  width: fit-content !important;\n  height: auto !important;\n  margin: 0 !important;\n  border: 1.5px solid #457229 !important;\n  border-radius: 999px !important;\n  padding: 11px 25px !important;\n  color: white !important;\n  background: #457229 !important;\n  text-transform: none !important;\n  font: 600 14px/1.4 var(--body) !important;\n}\n#tc-home-v3 .tc-v3-signup #response { grid-column: 1 / -1; }\n@media (max-width: 700px) {\n  #tc-home-v3 .tc-v3-signup fieldset { grid-template-columns: 1fr 1fr; }\n  #tc-home-v3 .tc-v3-signup .tc-v3-field:has(input[type=email]) { grid-column: 1 / -1; }\n}\nhtml body.cco_body #tc-home-v3 :is(h1, h2, h3) {\n  font-family: var(--display) !important;\n}\nhtml body.cco_body #tc-home-v3 .hero .hero-copy p {\n  font-family: var(--body) !important;\n  color: #fff !important;\n}\nhtml body.cco_body #tc-home-v3 .hero .hero-copy .eyebrow { color: #e2f2ed !important; }\n#tc-home-v3 { --tc-v3-header-space: 130px; }\n#tc-home-v3 .hero-slide {\n  min-height: calc(clamp(460px, 43vw, 560px) + var(--tc-v3-header-space));\n  padding-top: calc(64px + var(--tc-v3-header-space));\n  touch-action: pan-y pinch-zoom;\n}\n#tc-home-v3 .hero-slide img { object-position: center 41%; }\nhtml body.cco_body #tc-home-v3 .hero .hero-actions {\n  display: flex !important;\n  gap: 12px !important;\n}\nhtml body.cco_body #tc-home-v3 .hero .hero-actions > a { margin: 0 !important; }\n\n@media (max-width: 700px) {\n  #tc-home-v3 { --tc-v3-header-space: 50px; }\n  #tc-home-v3 .hero-slide {\n    min-height: calc(460px + var(--tc-v3-header-space));\n    padding-top: calc(54px + var(--tc-v3-header-space));\n  }\n}\nhtml body.cco_body.tc-home-v3-active #header .donate_link a.parent:hover {\n  --tc-v3-donate-fill: #385f22;\n}\nhtml body.cco_body.tc-home-v3-active #footer#footer .footer_inner_container,\nhtml body.cco_body.tc-home-v3-active #footer#footer .footer_inner_container a {\n  color: #fff !important;\n  opacity: 1 !important;\n}\n#tc-home-v3 #events { padding-block: clamp(34px, 4vw, 58px); }\n#tc-home-v3 .event-media { height: clamp(150px, 16vw, 195px); }\n#tc-home-v3 .event-copy { padding: 16px 18px 18px; }\n#tc-home-v3 .event-copy p { -webkit-line-clamp: 2; }\n#tc-home-v3 .tc-v3-event-status { color: var(--slate); margin: 8px 0 16px; }\n#tc-home-v3 .event-track:empty { padding: 0; }\n#tc-home-v3 .tc-v3-learning-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(16px, 3vw, 32px); }\n#tc-home-v3 .tc-v3-learning-card {\n  display: grid;\n  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);\n  border: 1px solid var(--line);\n  border-radius: var(--radius);\n  overflow: hidden;\n  background: white;\n  box-shadow: var(--shadow);\n}\n#tc-home-v3 .tc-v3-learning-grid > .tc-v3-learning-card:only-child { grid-column: 1 / -1; }\n#tc-home-v3 .tc-v3-learning-card > div:only-child { grid-column: 1 / -1; }\n#tc-home-v3 .tc-v3-learning-card img { width: 100%; height: 100%; min-height: 215px; object-fit: cover; background: var(--tint); }\n#tc-home-v3 .tc-v3-learning-card > div { display: flex; flex-direction: column; padding: clamp(16px, 2.3vw, 28px); }\n#tc-home-v3 .tc-v3-learning-card h3 { font-size: clamp(19px, 2vw, 23px); }\n#tc-home-v3 .tc-v3-learning-card p { color: var(--slate); font-size: 15px; margin: 10px 0 19px; }\n#tc-home-v3 .tc-v3-learning-card a { align-self: flex-start; margin-top: auto; font-weight: 600; text-decoration: none; }\n#tc-home-v3 .tc-v3-learning-card a:hover { text-decoration: underline; }\n@media (max-width: 800px) {\n  #tc-home-v3 .tc-v3-learning-grid { grid-template-columns: minmax(0, 1fr); }\n  #tc-home-v3 .tc-v3-learning-card img { min-height: 175px; }\n}\n@media (max-width: 620px) {\n  #tc-home-v3 .events-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }\n  #tc-home-v3 .events-head h2 { grid-column: auto; font-size: clamp(23px, 6.4vw, 30px); }\n  #tc-home-v3 .events-head .controls { margin-left: 0; gap: 5px; }\n}\n\n#tc-home-v3 #programs,\n#tc-home-v3 .quick-section { background: var(--white); }\n#tc-home-v3 > div:has(> .feeds) { background: var(--white); }\n\n#tc-home-v3 .hero-slide.tc-v3-slide-leaving {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n}\n#tc-home-v3 .hero-slide.tc-v3-slide-entering { z-index: 1; }\n#tc-home-v3 .hero-controls { z-index: 2; }\n#tc-home-v3 { --tc-v3-section-blue: #eaf3f6; }\n#tc-home-v3 :is(#events, .mission, .tc-v3-learning),\n#tc-home-v3 > div:has(> .feeds) { background: var(--white); }\n#tc-home-v3 :is(#programs, .photos, .quick-section, .subscribe) { background: var(--tc-v3-section-blue); }\n#tc-home-v3 .event-track { --event-width: calc((100% - 3 * var(--event-gap)) / 3.5); }\n@media (max-width: 900px) {\n  #tc-home-v3 .event-track { --event-width: calc((100% - 2 * var(--event-gap)) / 2.5); }\n}\n@media (max-width: 620px) {\n  #tc-home-v3 .event-track { --event-width: 87%; }\n}\n";
    document.head.append(style);
    container.prepend(page);
    const signup = page.querySelector('.tc-v3-signup');
    const subscriptionResponse = table.querySelector('.hp_subscribe #response');
    signup.append(nativeForm);
    if (subscriptionResponse && !nativeForm.contains(subscriptionResponse)) signup.append(subscriptionResponse);
    ['Fname', 'Lname', 'Email'].forEach((id) => {
      const input = nativeForm.querySelector('#' + id);
      const label = input?.previousElementSibling;
      if (!label?.matches('label')) return;
      const field = document.createElement('div');
      field.className = 'tc-v3-field';
      input.before(field);
      label.htmlFor = id;
      field.append(label, input);
    });
    document.body.classList.add('tc-home-v3-active');
    const header = document.getElementById('header');
    function placeHeroBelowMenu() {
      if (!header || header.classList.contains('on-scroll')) return;
      const position = getComputedStyle(header).position;
      if (position === 'fixed' && window.scrollY > 5) return;
      const headerBottom = header.getBoundingClientRect().bottom;
      const brandLogo = header.querySelector('#header_branding img');
      const logoBottom = brandLogo?.getClientRects().length ? brandLogo.getBoundingClientRect().bottom + 10 : headerBottom;
      const overlap = position === 'absolute' || position === 'fixed'
        ? Math.max(0, Math.max(headerBottom, logoBottom) - page.getBoundingClientRect().top)
        : 0;
      page.style.setProperty('--tc-v3-header-space', Math.round(overlap) + 'px');
    }
    placeHeroBelowMenu();
    if (header && 'ResizeObserver' in window) new ResizeObserver(placeHeroBelowMenu).observe(header);
    window.addEventListener('resize', placeHeroBelowMenu, { passive: true });
    window.addEventListener('load', placeHeroBelowMenu, { once: true });

    document.querySelectorAll('#header .donate_link a.parent, #header .donate_link > a:not(.bg_extension)').forEach((link) => {
      link.style.setProperty('background-color', 'var(--tc-v3-donate-fill, #457229)', 'important');
      link.style.setProperty('background-image', 'none', 'important');
      link.style.setProperty('border-color', 'var(--tc-v3-donate-fill, #457229)', 'important');
      link.style.setProperty('color', '#fff', 'important');
      link.style.setProperty('-webkit-text-fill-color', '#fff', 'important');
      link.style.setProperty('transition-property', 'background-color, border-color, transform', 'important');
    });


      page.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const slides = [...carousel.querySelectorAll('[data-slide]')];
    const dots = [...carousel.querySelectorAll('[data-go]')];
    const status = carousel.querySelector('[data-slide-status]');
    let active = 0;
    let transition = null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function clearTransition() {
      if (!transition) return;
      const { outgoing, incoming, animation } = transition;
      transition = null;
      animation.cancel();
      outgoing.hidden = true;
      outgoing.classList.remove('tc-v3-slide-leaving');
      incoming.classList.remove('tc-v3-slide-entering');
    }

    function loadSlideImage(slide, priority = 'low') {
      const image = slide.querySelector('img[data-slide-src]');
      if (!image) return;
      image.fetchPriority = priority;
      image.src = image.dataset.slideSrc;
      delete image.dataset.slideSrc;
    }
    // Wait for the primary hero to finish before warming secondary slides.
    const primaryHero = slides[0]?.querySelector('img');
    function warmSecondarySlides() {
      if (navigator.connection?.saveData) return;
      const warm = () => slides.slice(1).forEach(slide => loadSlideImage(slide));
      if ('requestIdleCallback' in window) window.requestIdleCallback(warm, {timeout: 2500});
      else window.setTimeout(warm, 1000);
    }
    if (primaryHero?.complete) warmSecondarySlides();
    else { primaryHero?.addEventListener('load', warmSecondarySlides, {once:true}); primaryHero?.addEventListener('error', warmSecondarySlides, {once:true}); }

    function showSlide(index) {
      const nextIndex = (index + slides.length) % slides.length;
      if (nextIndex === active) return;
      clearTransition();
      const outgoing = slides[active];
      active = nextIndex;
      const incoming = slides[active];
      loadSlideImage(incoming, 'high');
      const fade = !reducedMotion.matches && typeof incoming.animate === 'function';
      slides.forEach((slide, i) => {
        slide.hidden = i !== active && (!fade || slide !== outgoing);
        slide.inert = i !== active;
        if (i === active) slide.removeAttribute('aria-hidden');
        else slide.setAttribute('aria-hidden', 'true');
      });
      if (fade) {
        outgoing.classList.add('tc-v3-slide-leaving');
        incoming.classList.add('tc-v3-slide-entering');
        const animation = incoming.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 420,
          easing: 'ease-in-out'
        });
        transition = { outgoing, incoming, animation };
        animation.onfinish = () => {
          if (transition?.animation === animation) clearTransition();
        };
      }
      dots.forEach((dot, i) => {
        if (i === active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (status) status.textContent = slides[active].querySelector('h1, h2').textContent;
    }

    let gesture = null;
    carousel.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !event.target.closest('.hero-slide') ||
          event.target.closest('a, button') ||
          (event.pointerType === 'mouse' && event.target.closest('.hero-copy'))) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
      if (event.pointerType === 'mouse') {
        event.preventDefault();
        carousel.setPointerCapture(event.pointerId);
      }
    });

    carousel.addEventListener('pointerup', event => {
      if (gesture?.id !== event.pointerId) return;
      const horizontal = event.clientX - gesture.x;
      const vertical = event.clientY - gesture.y;
      gesture = null;
      if (Math.abs(horizontal) >= 42 && Math.abs(horizontal) > Math.abs(vertical) * 1.2) {
        showSlide(active + (horizontal < 0 ? 1 : -1));
      }
    });

    carousel.addEventListener('pointercancel', event => {
      if (gesture?.id === event.pointerId) gesture = null;
    });

    carousel.addEventListener('click', (event) => {
      const control = event.target.closest('button[data-step], button[data-go]');
      if (!control) return;
      showSlide(control.hasAttribute('data-go') ? Number(control.dataset.go) : active + Number(control.dataset.step));
    });
  });



    const track = page.querySelector('#event-track');
    const allEventsTemplate = page.querySelector('[data-all-events-card]');
    const eventStatus = page.querySelector('.tc-v3-event-status');
    track.setAttribute('aria-busy', 'true');
    const previous = page.querySelector('#event-prev');
    const next = page.querySelector('#event-next');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updateArrows() {
      previous.setAttribute('aria-disabled', String(track.scrollLeft < 2));
      next.setAttribute('aria-disabled', String(track.scrollLeft + track.clientWidth >= track.scrollWidth - 2));
    }
    function scrollCards(direction) {
      if ((direction < 0 ? previous : next).getAttribute('aria-disabled') === 'true') return;
      const first = track.firstElementChild;
      if (!first) return;
      const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
      track.scrollBy({ left: direction * step, behavior: motion.matches ? 'instant' : 'smooth' });
    }
    previous.addEventListener('click', () => scrollCards(-1));
    next.addEventListener('click', () => scrollCards(1));
    track.addEventListener('scroll', updateArrows, { passive: true });
    track.addEventListener('keydown', (event) => {
      if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      scrollCards(event.key === 'ArrowLeft' ? -1 : 1);
    });
    if ('ResizeObserver' in window) new ResizeObserver(updateArrows).observe(track);
    else window.addEventListener('resize', updateArrows);

    // Select known crops before assigning src. Unknown or new flyers keep their CMS source.
    const eventCrops = new Map([
      ['/media/images/1387/eluE13876768.png',['school','Children taking part in Hebrew School activities']],
      ['/media/images/1378/CeXQ13786743.png',['coffee','A cup of coffee for Torah study']],
      ['/media/images/1377/Frfj13772339.png',['shabbat','Shabbat challah cover and pastries']]
    ]);
    function setEventImage(image, original, alt) {
      image.decoding = 'async';
      image.alt = alt;
      let crop;
      try { const url = new URL(original,document.baseURI); if (/(^|\.)(jewishtricities\.com|chabad\.org)$/i.test(url.hostname)) crop = eventCrops.get(url.pathname); } catch {}
      if (!crop) { image.src = original; return; }
      const source = 'https://rabbi-rgb.github.io/tricities-css/images/home-' + crop[0] + '-1.webp?v=e38bab6';
      image.addEventListener('error', () => { image.removeAttribute('data-tc-photo'); image.alt = alt; image.src = original; }, {once:true});
      image.dataset.tcPhoto = crop[0];
      image.alt = crop[1];
      image.src = source;
    }
    function renderEvents(events) {
      const cards = events.map((event) => {
        const card = document.createElement('article');
        card.className = 'event-card';
        if (event.flyer) {
          const media = document.createElement('div');
          media.className = 'event-media';
          const image = document.createElement('img');
          image.className = 'event-flyer';
          image.loading = 'lazy';
          setEventImage(image, event.flyer, event.title + ' flyer');
          media.append(image);
          card.append(media);
        }
        const copy = document.createElement('div');
        copy.className = 'event-copy';
        const date = document.createElement('time');
        date.textContent = event.date;
        const title = document.createElement('h3');
        title.textContent = event.title;
        const summary = document.createElement('p');
        summary.textContent = event.summary || '';
        const link = document.createElement('a');
        link.className = 'pill primary';
        link.href = event.link;
        link.textContent = 'Register / Info';
        link.setAttribute('aria-label', 'Register or get information for ' + event.title);
        copy.append(date, title);
        if (event.summary) copy.append(summary);
        copy.append(link);
        card.append(copy);
        return card;
      });
      track.replaceChildren(...cards, allEventsTemplate.content.firstElementChild.cloneNode(true));
      track.scrollTo({ left: 0, behavior: 'instant' });
      track.setAttribute('aria-busy', 'false');
      eventStatus.hidden = cards.length > 0;
      if (!cards.length) eventStatus.textContent = 'No upcoming events are listed here right now.';
      updateArrows();
    }

    const nativeEvents = [...table.querySelectorAll('.upcoming_events li')].flatMap((row) => {
      const link = row.querySelector('h6 a');
      return link ? [{ title: link.textContent.trim(), date: row.querySelector('small')?.textContent.trim(), link: link.href }] : [];
    });
    updateArrows();

    const calendarMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const pacificDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Vancouver', year: 'numeric', month: '2-digit', day: '2-digit'
    });
    const now = Object.fromEntries(pacificDate.formatToParts(new Date()).map(part => [part.type, part.value]));
    const today = Number(now.year + now.month + now.day);
    const end = new Date(Number(now.year), Number(now.month) - 1 + 3, 1);
    end.setDate(Math.min(Number(now.day), new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate()));
    const endDay = end.getFullYear() * 10000 + (end.getMonth() + 1) * 100 + end.getDate();
    const formatDateParam = (y, m, d) => encodeURIComponent(`${m}/${d}/${y}`);
    const calendarPath = `/templates/events.asp?startDate=${formatDateParam(Number(now.year), Number(now.month), Number(now.day))}&endDate=${formatDateParam(end.getFullYear(), end.getMonth() + 1, end.getDate())}`;
    const knownRegistrationPages = new Map([
      ["torah and tea - a ladies' gathering", '/7605692'],
      ['hebrew school', '/6326564'],
      ['weekly torah class', '/6736121'],
      ['the shabbat day experience', '/shabbatday']
    ]);

    fetch(calendarPath, { signal: AbortSignal.timeout?.(6500) }).then((response) => {
      if (!response.ok) return '';
      return response.text();
    }).then((html) => {
      const calendar = new DOMParser().parseFromString(html, 'text/html');
      const events = [...calendar.querySelectorAll('#calendar .list_item')].flatMap((group) => {
        const date = group.querySelector('.date')?.textContent.trim().replace(/\s+/g, ' ') || '';
        const match = date.match(/,\s*(\w+)\s+(\d+),\s*(\d+)/);
        const month = match ? calendarMonths.indexOf(match[1]) + 1 : 0;
        if (!month) return [];
        const eventDay = Number(match[3]) * 10000 + month * 100 + Number(match[2]);
        if (eventDay < today || eventDay > endDay) return [];
        const dayLink = `/calendar/view/day.asp?tdate=${month}/${match[2]}/${match[3]}`;
        return [...group.querySelectorAll('.category_item')].flatMap((item) => {
          const title = item.querySelector('.event_name')?.textContent.trim();
          if (!title || title.toLowerCase().includes('[h]')) return [];
          const time = item.querySelector('.event_options > div')?.textContent.trim();
          const extra = item.querySelector('.more_info a')?.getAttribute('href');
          const url = extra ? new URL(extra, location.origin) : null;
          const safe = url && ['https:', 'http:'].includes(url.protocol);
          const registrationId = item.querySelector('a[name=facebook]')?.getAttribute('href')
            ?.match(/^(?:https:)?\/\/www\.facebook\.com\/events\/(\d{5})\/?(?:[?#]|$)/)?.[1];
          const registration = registrationId ? '/tools/events/register_cdo/eventid/' + registrationId : null;
          const flyer = safe && /\.(png|jpe?g|webp|gif|avif)$/i.test(url.pathname) ? url.href : null;
          return [{
            title,
            date: [date, time].filter(Boolean).join(' · '),
            flyer,
            summary: item.querySelector('.event_info')?.textContent.trim(),
            link: safe && !flyer ? url.href : registration || knownRegistrationPages.get(title.toLowerCase()) || dayLink
          }];
        });
      }).slice(0, 5);
      renderEvents(events.length ? events : nativeEvents);
    }).catch(() => renderEvents(nativeEvents));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  window.addEventListener('load', start, { once: true });
})();

;
/* Native signup accessibility, without retired carousel observer or CSS. */
(function(){
const readyLabels=new WeakSet();
function enhance(){
  const signup=document.querySelector('#tc-home-v3 .tc-v3-signup') || document.querySelector('.hp-table .hp_subscribe');
  if(!signup)return;
  for(const [name,label,autocomplete] of [['fname','First Name','given-name'],['lname','Last Name','family-name'],['email','Email Address','email']]){
    const input=signup.querySelector('input[name="'+name+'" i]');
    if(!input)continue;
    input.setAttribute('aria-label',label);
    input.setAttribute('autocomplete',autocomplete);
    for(const el of signup.querySelectorAll('label')){
      if(!input.id||el.htmlFor!==input.id)continue;
      el.removeAttribute('for');
      if(readyLabels.has(el))continue;
      readyLabels.add(el);
      el.addEventListener('click',()=>{if(!input.disabled)input.focus();});
    }
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance,{once:true});else enhance();
window.addEventListener('load',enhance,{once:true});
})();

;
/* Homepage-only design, image synchronization and event-card refinements. */
(function applyHomepageDesign(){
'use strict';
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
        if (!img) continue;
        if (choices.length !== 1 || !choices[0].src) {
          if (!img.hasAttribute('src')) img.src = img.dataset.fallbackSrc;
          continue;
        }
        const src = choices[0].src;
        const displaySrc = highRes[id + ':' + new URL(src).pathname] || src;
        if (img.dataset.tcProgramSource === src) continue;
        if (!originals.has(img)) originals.set(img,img.dataset.fallbackSrc);
        img.dataset.tcProgramSource = src;
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        let optimized = displaySrc !== src;
        img.onerror = () => {
          img.removeAttribute('srcset');
          img.removeAttribute('sizes');
          if (optimized) {
            optimized = false;
            img.src = src;
            return;
          }
          img.onerror = null;
          img.src = originals.get(img);
        };
        if (optimized) {
          const base = displaySrc.replace('https://rabbi-rgb.github.io/tricities-css/','https://cdn.jsdelivr.net/gh/rabbi-rgb/tricities-css@d361ff8cff4de8f9357429899ad54120e3a591e6/');
          const variant = w => base.replace('.webp','-' + w + 'w.webp');
          img.sizes = '(max-width: 900px) 45vw, 388px';
          img.srcset = variant(480) + ' 480w, ' + variant(800) + ' 800w, ' + base + ' 1672w';
          img.src = variant(480);
        } else img.src = src;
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
          extra.forEach(photo => {
            photo.hidden = !open;
            if (open) { const image = photo.querySelector('img[data-gallery-src]'); if (image && !image.hasAttribute('src')) image.src = image.dataset.gallerySrc; }
          });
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
