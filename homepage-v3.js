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

    if (track.dataset.tcLearningReady) return;
    track.dataset.tcLearningReady = "true";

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
    if ('ResizeObserver' in window) new ResizeObserver(updateArrows).observe(track);
    else window.addEventListener('resize', updateArrows);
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
    if (!table || !nativeForm?.querySelector('form')) return;
    const existing = document.getElementById('tc-home-v3');
    if (existing?.dataset.tcHydration) return;
    const native = !!existing?.classList.contains('tc-home-native');
    if (existing && !native) return;
    const page = existing || document.createElement('main');
    page.id = 'tc-home-v3';
    if (native) {
      // Do not clear or reconstruct the CMS layout. Verify the sanitized contract.
      const required = ['.hero','.hero-slide h1','.hero-controls','.tc-native-event-controls','#events','#event-track','.tc-v3-event-status','#programs','.program-grid','.gallery','.feeds .feed','.tc-v3-learning-grid','.tc-v3-signup','.event-card-all[href]','.tc-native-thought-summary','.feeds .feed + .feed h3','.feeds .feed + .feed a','.tc-v3-learning'];
      const slides = [...page.querySelectorAll(':scope > .hero > .hero-slide')];
      const regularSlides = slides.filter(slide => !slide.classList.contains('tc-jli-winter-slide'));
      const validCourseSlide = slides.length === 3 || (slides.length === 4 &&
        slides[1].classList.contains('tc-jli-winter-slide') &&
        slides[1].querySelector('.tc-jli-winter-art') && slides[1].querySelector('a[href]'));
      if (!table.contains(page) || required.some(selector => !page.querySelector(selector)) ||
          !validCourseSlide || regularSlides.length !== 3 ||
          !slides[0].querySelector('h1') || slides.slice(1).some(slide => !slide.querySelector('h2')) ||
          page.querySelectorAll(':scope > #programs .program-grid > .program').length !== 6 ||
          !page.querySelector(':scope > #events') || !page.querySelector(':scope > #programs')) {
        page.hidden = true; // Leave the original source sections available.
        return;
      }
      page.querySelectorAll('.hero-slide img,.program img').forEach(image => image.alt = '');
    } else {
      if (!table.querySelector('.hp-row-first .promo_slider')) return;
    page.innerHTML = "<section id=\"top\" class=\"hero on-dark\" aria-label=\"Featured at Chabad\" data-carousel>\n  <article class=\"hero-slide\" data-slide>\n    <img src=\"https://w2.chabad.org/media/images/1375/WyNU13752360.png\" alt=\"\" fetchpriority=\"high\" loading=\"eager\" width=\"1999\" height=\"1333\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">Judaism Done Joyfully</p>\n      <h1>Welcome to Chabad of the Tri-Cities!</h1>\n      <p>Your Jewish home for discovery, learning, and connection.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"/templates/articlecco_cdo/aid/5827405/jewish/About.htm\">Get to Know Us</a><a class=\"pill ghost\" href=\"#events\">See Upcoming Events</a></div>\n    </div></div>\n  </article>\n  <article class=\"hero-slide\" data-slide hidden>\n    <img data-slide-src=\"https://w2.chabad.org/media/images/707/XlXN7075888.jpg\" decoding=\"async\" fetchpriority=\"low\" width=\"650\" height=\"245\" alt=\"\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">Every Second and Fourth Shabbat</p>\n      <h2>Shabbat Morning Service</h2>\n      <p>Join us for prayer, community, and a warm Shabbat morning. Everyone is welcome.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"https://www.jewishtricities.com/shabbatday\">RSVP for Shabbat</a></div>\n    </div></div>\n  </article>\n  <article class=\"hero-slide\" data-slide hidden>\n    <img data-slide-src=\"https://w2.chabad.org/media/images/1096/eNxf10965033.jpg\" decoding=\"async\" fetchpriority=\"low\" width=\"1900\" height=\"750\" alt=\"\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">2026–27 School Year</p>\n      <h2>Hebrew School</h2>\n      <p>Joyful Jewish learning, Hebrew, and holidays in a warm, welcoming community.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"https://www.jewishtricities.com/6326564\">Explore Hebrew School</a></div>\n    </div></div>\n  </article>\n  <span class=\"visually-hidden\" data-slide-status aria-live=\"polite\"></span>\n  <div class=\"hero-controls\"><div class=\"wrap\">\n    <div class=\"dots\" aria-label=\"Choose a featured slide\">\n      <button class=\"dot\" type=\"button\" data-go=\"0\" aria-label=\"Welcome\" aria-current=\"true\"></button>\n      <button class=\"dot\" type=\"button\" data-go=\"1\" aria-label=\"Shabbat Morning Service\"></button>\n      <button class=\"dot\" type=\"button\" data-go=\"2\" aria-label=\"Hebrew School\"></button>\n    </div>\n    <div class=\"controls\">\n      <button class=\"arrow\" type=\"button\" data-step=\"-1\" aria-label=\"Previous featured slide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m14 5-7 7 7 7\"/></svg></button>\n      <button class=\"arrow\" type=\"button\" data-step=\"1\" aria-label=\"Next featured slide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m10 5 7 7-7 7\"/></svg></button>\n    </div>\n  </div></div>\n</section>\n<section id=\"events\" class=\"section warm\" aria-labelledby=\"events-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head events-head\">\n      <h2 id=\"events-heading\">Upcoming Events</h2>\n      <div class=\"controls\" aria-label=\"Browse upcoming events\">\n        <button class=\"arrow\" type=\"button\" id=\"event-prev\" aria-controls=\"event-track\" aria-label=\"Previous event\" aria-disabled=\"true\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m14 5-7 7 7 7\"/></svg></button>\n        <button class=\"arrow\" type=\"button\" id=\"event-next\" aria-controls=\"event-track\" aria-label=\"Next event\" aria-disabled=\"true\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m10 5 7 7-7 7\"/></svg></button>\n      </div>\n    </div>\n    <p class=\"tc-v3-event-status\" role=\"status\">Loading upcoming events…</p>\n    <div class=\"event-track\" id=\"event-track\" tabindex=\"0\" role=\"region\" aria-label=\"Upcoming events and full events listing\"></div>\n    <template data-all-events-card>\n      <a class=\"event-card event-card-all\" href=\"/templates/articlecco_cdo/aid/7425496/jewish/Upcoming-Events.htm\">\n        <span>See All Upcoming Events</span>\n        <span aria-hidden=\"true\">→</span>\n      </a>\n    </template>\n  </div>\n</section>\n<section id=\"programs\" class=\"section\">\n  <div class=\"wrap\">\n    <div class=\"section-head centered\"><h2>Programs</h2></div>\n    <div class=\"program-grid\">\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6488377\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/OaeF14026884.png\" alt=\"\"><span>Shabbat Services</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917093\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/qiKK14026800.png\" alt=\"\"><span>Adult Education</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6326564\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1262/ucHj12628267.jpg\" alt=\"\"><span>Hebrew School</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917310\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/mNjt14026824.png\" alt=\"\"><span>Holiday Celebrations</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917337\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/emKW14026848.jpg\" alt=\"\"><span>Community Events</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6140139\"><img loading=\"lazy\" decoding=\"async\" data-fallback-src=\"https://w2.chabad.org/media/images/1402/jVRt14026881.png\" alt=\"\"><span>Teen Programs</span><b aria-hidden=\"true\">↗</b></a>\n    </div>\n  </div>\n</section>\n<section class=\"section warm mission\">\n  <div class=\"wrap\">\n    <h2>Our Mission</h2>\n    <p>A welcoming Jewish home for Coquitlam, Port Coquitlam, and Port Moody. Wherever you are on your Jewish journey, join us to celebrate, learn, connect, and discover the joy of Jewish life.</p>\n    <a class=\"pill\" href=\"https://www.jewishtricities.com/5827405\">Learn More</a>\n  </div>\n</section>\n<section class=\"section photos\" aria-labelledby=\"photos-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head\"><h2 id=\"photos-heading\">Latest Photos</h2></div>\n    <div class=\"gallery\">\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984713\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/lbmI13984712.jpg\" alt=\"View community gallery photo 1\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984709\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/qYQj13984708.jpg\" alt=\"View community gallery photo 2\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984707\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/Chvh13984706.jpg\" alt=\"View community gallery photo 3\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984705\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/qwFQ13984704.jpg\" alt=\"View community gallery photo 4\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984702\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/Zjon13984701.jpg\" alt=\"View community gallery photo 5\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984700\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/gwTf13984699.jpg\" alt=\"View community gallery photo 6\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984696\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/xHwE13984695.jpg\" alt=\"View community gallery photo 7\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984693\"><img loading=\"lazy\" decoding=\"async\" data-gallery-src=\"https://w2.chabad.org/media/images/1398/vPap13984692.jpg\" alt=\"View community gallery photo 8\"></a>\n    </div>\n    <div class=\"photos-foot\"><a class=\"pill\" href=\"https://www.jewishtricities.com/6736431\">See More Galleries</a></div>\n  </div>\n</section>\n<div class=\"section\">\n  <div class=\"wrap feeds\">\n    <section class=\"feed\">\n      <h2>Shabbat &amp; Holidays</h2>\n      <h3>Candle Lighting Times</h3>\n      <p>Tri-Cities, British Columbia, Canada</p>\n      <dl>\n        <dt>Light Candles</dt><dd><a href=\"https://www.jewishtricities.com/calendar/candlelighting.htm\">Fri, Dec 18 · 4:56 PM</a></dd>\n        <dt>Shabbat Ends</dt><dd><a href=\"https://www.jewishtricities.com/calendar/candlelighting.htm\">Sat, Dec 19 · 6:09 PM</a></dd>\n        <dt>Torah Portion</dt><dd><a href=\"https://www.jewishtricities.com/parshah/default.asp?tdate=12/15/2026\">Vayigash</a></dd>\n        <dt>Upcoming Holiday</dt><dd><a href=\"https://www.jewishtricities.com/article.asp?aid=102698\">Fast of Tevet 10</a></dd>\n      </dl>\n    </section>\n    <section class=\"feed\">\n      <h2>Daily Thought</h2>\n      <h3></h3>\n      <p data-thought-summary></p>\n      <p style=\"margin-top:16px\"><a>Read Today’s Thought</a></p>\n    </section>\n  </div>\n</div>\n<section class=\"section quick-section\">\n  <div class=\"wrap\">\n    <h2>I Would Like To...</h2>\n    <div class=\"quick\">\n      <a href=\"https://www.jewishtricities.com/5995797\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M20.8 9c0 4.3-8.8 9.5-8.8 9.5S3.2 13.3 3.2 9a4.5 4.5 0 0 1 8.8-1.3A4.5 4.5 0 0 1 20.8 9Z\"/></svg></span>Chai Club</a>\n      <a href=\"https://www.jewishtricities.com/tools/feedback.htm\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"7\" r=\"3\"/><path d=\"M6 20v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3M8 20v-3m8 3v-3M3 20h18\"/></svg></span>Connect</a>\n      <a href=\"https://www.jewishtricities.com/donate\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M4 8h16v4H4zm1 4v8h14v-8m-7-4v12m0-12H8a2 2 0 1 1 2-2c0 1.2 2 2 2 2Zm0 0h4a2 2 0 1 0-2-2c0 1.2-2 2-2 2Z\"/></svg></span>Donate</a>\n      <a href=\"https://www.chabad.org/library/article_cdo/aid/1675887/jewish/Learning-Values.htm\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M12 7v13m0-13C9 4 7 4 3 4v13c4 0 6 0 9 3 3-3 5-3 9-3V4c-4 0-6 0-9 3Z\"/></svg></span>Learn Online</a>\n    </div>\n  </div>\n</section>\n<section class=\"section warm tc-v3-learning\" aria-labelledby=\"learning-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head centered\"><h2 id=\"learning-heading\">Learning &amp; Inspiration</h2></div>\n    <div class=\"tc-v3-learning-grid\"></div>\n    <template data-learning-card>\n      <article class=\"tc-v3-learning-card\">\n        <img alt=\"\" loading=\"lazy\">\n        <div><h3></h3><p></p><a>Read More <span aria-hidden=\"true\">→</span></a></div>\n      </article>\n    </template>\n  </div>\n</section>\n<section class=\"section subscribe\">\n  <div class=\"wrap\">\n    <h2>Join Our Mailing List</h2>\n    <p>Stay connected with what’s happening in our community.</p>\n    <div class=\"tc-v3-signup\"></div>\n  </div>\n</section>\n";
    }
    page.dataset.tcHydration = 'starting';
    page.querySelector('.hero').id = 'tc-v3-top';
    if (native) {
      // Controls are behavior, not layout, and may be stripped by the CMS editor.
      const hero = page.querySelector('.hero');
      hero.dataset.carousel = '';
      const sources = ['','https://w2.chabad.org/media/images/707/XlXN7075888.jpg','https://w2.chabad.org/media/images/1096/eNxf10965033.jpg'];
      hero.querySelectorAll('.hero-slide').forEach((slide,i)=>{
        slide.dataset.slide = ''; slide.hidden = i!==0; slide.inert = i!==0;
        if (i===0) return;
        slide.setAttribute('aria-hidden','true');
        let img=slide.querySelector('img');
        if(!img){img=document.createElement('img');img.alt='';slide.prepend(img);}
        if(img.hasAttribute('src') || img.dataset.slideSrc) return;
        const isCourse = slide.classList.contains('tc-jli-winter-slide');
        const coursePresent = hero.querySelector(':scope > .tc-jli-winter-slide');
        const image = isCourse ? 'https://jewishtricities.com/media/images/1405/DkOh14050267.jpg' : sources[coursePresent ? i - 1 : i];
        if(image) img.dataset.slideSrc=image;
      });
      hero.querySelector('.tc-native-slide-status')?.setAttribute('data-slide-status','');
      const controls = hero.querySelector('.hero-controls');
      controls.innerHTML = "<div class=\"wrap\">\n    <div class=\"dots\" aria-label=\"Choose a featured slide\">\n    </div>\n    <div class=\"controls\">\n      <button class=\"arrow\" type=\"button\" data-step=\"-1\" aria-label=\"Previous featured slide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m14 5-7 7 7 7\"/></svg></button>\n      <button class=\"arrow\" type=\"button\" data-step=\"1\" aria-label=\"Next featured slide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m10 5 7 7-7 7\"/></svg></button>\n    </div>\n  </div>";
      const dots = controls.querySelector('.dots');
      hero.querySelectorAll(':scope > .hero-slide').forEach((slide,i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'dot';
        button.dataset.go = String(i);
        button.setAttribute('aria-label', i===0 ? 'Welcome' : slide.querySelector('h2').textContent.trim());
        if (i===0) button.setAttribute('aria-current','true');
        dots.append(button);
      });
      const eventsControls = page.querySelector('.tc-native-event-controls');
      if (eventsControls) eventsControls.innerHTML = "\n        <button class=\"arrow\" type=\"button\" id=\"event-prev\" aria-controls=\"event-track\" aria-label=\"Previous event\" aria-disabled=\"true\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m14 5-7 7 7 7\"/></svg></button>\n        <button class=\"arrow\" type=\"button\" id=\"event-next\" aria-controls=\"event-track\" aria-label=\"Next event\" aria-disabled=\"true\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m10 5 7 7-7 7\"/></svg></button>\n      ";
      const thoughtSummary = page.querySelector('.tc-native-thought-summary');
      thoughtSummary?.setAttribute('data-thought-summary','');
    }

    function setLink(target, source) {
      if (!source) return;
      target.href = source.href;
      target.textContent = source.textContent.trim().replace(/\s+/g, ' ');
    }

    function imageURL(image) {
      const background = image?.style.backgroundImage.match(/url\(["']?([^"')]+)/);
      return background?.[1] || image?.getAttribute('src');
    }

    const readPhotos = () => [...table.querySelectorAll('.latest_photos li a')].filter(source => { const url = imageURL(source.querySelector('img')); return url && !/spacer\.gif/i.test(url); }).slice(0, 8);
    const photos = readPhotos();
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
      // A short native feed must not leave a half-empty four-column row.
      const gallery = page.querySelector('.gallery');
      for (const fallback of gallery.querySelectorAll('a')) {
        if (cards.length >= 4) break;
        const src = fallback.querySelector('img')?.dataset.gallerySrc;
        if (!src || cards.some(card => card.href === fallback.href ||
          card.querySelector('img').dataset.gallerySrc === src)) continue;
        cards.push(fallback);
      }
      gallery.replaceChildren(...cards);
    }
    for (const image of [...page.querySelectorAll('.gallery img')].slice(0,4)) if(image.dataset.gallerySrc && !image.hasAttribute('src')) image.src = image.dataset.gallerySrc;

    // ChabadOne can populate its widget after hydration. Update existing slots
    // in place so a late photo never restarts a fade or moves keyboard focus.
    const feed = table.querySelector('.latest_photos');
    if (feed && photos.length < 4) {
      const slots = [...page.querySelectorAll('.gallery a')].slice(0,4);
      const refreshPhotos = new MutationObserver(() => {
        const latest = readPhotos();
        if (latest.length <= photos.length) return;
        latest.slice(0, slots.length).forEach((source, index) => {
          const link = slots[index];
          const image = link.querySelector('img');
          const src = imageURL(source.querySelector('img'));
          if (link.href === source.href && image.dataset.gallerySrc === src) return;
          link.href = source.href;
          image.alt = source.title.trim() || 'View community gallery photo ' + (index + 1);
          image.dataset.gallerySrc = src;
          image.src = src;
        });
        if (latest.length >= 4) refreshPhotos.disconnect();
      });
      refreshPhotos.observe(feed, {childList:true, subtree:true, attributes:true, attributeFilter:['src','style']});
      window.setTimeout(() => refreshPhotos.disconnect(), 10000);
    }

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
      else if (!native) {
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
    } else if (!native) thought.hidden = true;

    const learning = page.querySelector('.tc-v3-learning');
    const learningGrid = learning.querySelector('.tc-v3-learning-grid');
    if (native) learningGrid.querySelectorAll('.tc-v3-learning-card').forEach(card => card.remove());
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

      const card = cardTemplate ? cardTemplate.content.firstElementChild.cloneNode(true) : document.createElement('article');
      if (!cardTemplate) {card.className='tc-v3-learning-card';card.innerHTML="\n        <img alt=\"\" loading=\"lazy\">\n        <div><h3></h3><p></p><a>Read More <span aria-hidden=\"true\">→</span></a></div>\n      ";}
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
    if (!shownArticles.size && !native) learning.remove();
    else if (shownArticles.size) learning.querySelector('.tc-native-learning-fallback')?.remove();


    if (!native) container.prepend(page);
    const signup = page.querySelector('.tc-v3-signup');
    const subscriptionResponse = table.querySelector('.hp_subscribe #response');
    if (native) signup.replaceChildren();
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
    // Mark the page hydrated only at the end of synchronous initialization; the legacy hide rule must never hide the native host.
    if (!native) document.body.classList.add('tc-home-v3-active');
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
    const allEventsCard = allEventsTemplate?.content.firstElementChild.cloneNode(true) || track.querySelector('.event-card-all')?.cloneNode(true);
    if (!allEventsCard) return;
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
      track.replaceChildren(...cards, allEventsCard.cloneNode(true));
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

    if (native) {
      page.classList.add('tc-home-hydrated');
      document.body.classList.add('tc-home-native-ready','tc-home-v3-active');
    }
    page.dataset.tcHydration = 'ready';
    // No hidden pending state, no scroll handler, and no extra requests.
    // Motion is optional; unsupported browsers and data-saving visitors retain static content.
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (native && !navigator.connection?.saveData && !motionPreference.matches &&
        'IntersectionObserver' in window) {
      const installMotion = () => {
        if (motionPreference.matches || !page.isConnected) return;
        const hero = page.querySelector(':scope > .hero');
        if (!hero) return;
        page.classList.add('tc-v3-motion');

        // Only the current photo can animate. Stop compositor work off-screen or in a background tab.
        const motionButton = document.createElement('button');
        motionButton.type = 'button';
        motionButton.className = 'tc-v3-motion-toggle';
        const motionSettings = document.createElement('div');
        motionSettings.className = 'tc-v3-motion-settings';
        motionSettings.append(motionButton);
        let heroVisible = false;
        let userPaused = false;
        const updateHero = () => {
          motionSettings.hidden = motionPreference.matches;
          page.classList.toggle('tc-v3-hero-running',
            heroVisible && !document.hidden && !userPaused && !motionPreference.matches);
        };
        const updateButton = () => {
          const label = userPaused ? 'Resume background motion' : 'Pause background motion';
          motionButton.textContent = label;
        };
        updateButton();
        motionButton.addEventListener('click', () => {
          userPaused = !userPaused;
          updateButton();
          updateHero();
        });
        page.append(motionSettings);
        const heroObserver = new IntersectionObserver(entries => {
          heroVisible = entries[entries.length - 1].isIntersecting;
          updateHero();
        });
        heroObserver.observe(hero);
        document.addEventListener('visibilitychange', updateHero);
        motionPreference.addEventListener?.('change', updateHero);
        updateHero();

        // One reveal per section, including its heading and all cards.
        const threshold = height => height > window.innerHeight * 2 ? .015 : .03;
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting || entry.intersectionRatio < threshold(entry.boundingClientRect.height)) return;
            const group = entry.target;
            observer.unobserve(group);
            if (group.matches(':focus-within') || motionPreference.matches) return;
            group.classList.add('tc-v3-revealing');
            const finish = () => {
              group.classList.remove('tc-v3-revealing');
              group.removeEventListener('focusin', finish);
            };
            group.addEventListener('focusin', finish, {once:true});
            window.setTimeout(finish, 650);
          });
        }, {threshold: [.015, .03]});
        page.querySelectorAll(':scope > .section:not(.subscribe) > .wrap').forEach(group => {
          const rect = group.getBoundingClientRect();
          if (rect.top > 0 && rect.top >= window.innerHeight - rect.height * threshold(rect.height)) observer.observe(group);
        });
      };
      // Delay setup until after the initial paint; the eager first hero remains visible throughout.
      window.requestAnimationFrame(() => window.requestAnimationFrame(installMotion));
    }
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
          if (!img.hasAttribute('src') && img.dataset.fallbackSrc) img.src = img.dataset.fallbackSrc;
          else if (img.dataset.fallbackSrc && !img.onerror) img.onerror=()=>{img.onerror=null;img.removeAttribute('srcset');img.removeAttribute('sizes');img.src=img.dataset.fallbackSrc;};
          continue;
        }
        const src = choices[0].src;
        const displaySrc = highRes[id + ':' + new URL(src).pathname] || src;
        if (img.dataset.tcProgramSource === src) continue;
        if (!originals.has(img)) originals.set(img,img.dataset.fallbackSrc || src);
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
          if (img.getAttribute('src') !== variant(480)) img.src = variant(480);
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
    if (!root || root.dataset.tcDesign || !root.querySelector('.hero-slide h1') || root.dataset.tcHydration !== 'ready') return;
    root.dataset.tcDesign = 'sections-5';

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
  if (!document.getElementById('tc-home-v3')?.dataset.tcDesign && document.querySelector('.hp-table')) {
    const watch = new MutationObserver(() => {
      if (document.getElementById('tc-home-v3')?.dataset.tcHydration === 'ready') { watch.disconnect(); install(); }
    });
    watch.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-tc-hydration']});
    window.addEventListener('load',()=>watch.disconnect(),{once:true});
  }
})();

