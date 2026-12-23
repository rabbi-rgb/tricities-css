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
    page.innerHTML = "<section id=\"top\" class=\"hero on-dark\" aria-label=\"Featured at Chabad\" data-carousel>\n  <article class=\"hero-slide\" data-slide>\n    <img src=\"https://w2.chabad.org/media/images/1375/WyNU13752360.png\" alt=\"\" fetchpriority=\"high\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">Judaism Done Joyfully</p>\n      <h1>Welcome to Chabad of the Tri-Cities!</h1>\n      <p>Your Jewish home for discovery, learning, and connection.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"/templates/articlecco_cdo/aid/5827405/jewish/About.htm\">Get to Know Us</a><a class=\"pill ghost\" href=\"#events\">See Upcoming Events</a></div>\n    </div></div>\n  </article>\n  <article class=\"hero-slide\" data-slide hidden>\n    <img src=\"https://w2.chabad.org/media/images/707/XlXN7075888.jpg\" alt=\"\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">Every Second and Fourth Shabbat</p>\n      <h2>Shabbat Morning Service</h2>\n      <p>Join us for prayer, community, and a warm Shabbat morning. Everyone is welcome.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"https://www.jewishtricities.com/shabbatday\">RSVP for Shabbat</a></div>\n    </div></div>\n  </article>\n  <article class=\"hero-slide\" data-slide hidden>\n    <img src=\"https://w2.chabad.org/media/images/1096/eNxf10965033.jpg\" alt=\"\">\n    <div class=\"wrap\"><div class=\"hero-copy\">\n      <p class=\"eyebrow\">2026–27 School Year</p>\n      <h2>Hebrew School</h2>\n      <p>Joyful Jewish learning, Hebrew, and holidays in a warm, welcoming community.</p>\n      <div class=\"hero-actions\"><a class=\"pill primary\" href=\"https://www.jewishtricities.com/6326564\">Explore Hebrew School</a></div>\n    </div></div>\n  </article>\n  <span class=\"visually-hidden\" data-slide-status aria-live=\"polite\"></span>\n  <div class=\"hero-controls\"><div class=\"wrap\">\n    <div class=\"dots\" aria-label=\"Choose a featured slide\">\n      <button class=\"dot\" type=\"button\" data-go=\"0\" aria-label=\"Welcome\" aria-current=\"true\"></button>\n      <button class=\"dot\" type=\"button\" data-go=\"1\" aria-label=\"Shabbat Morning Service\"></button>\n      <button class=\"dot\" type=\"button\" data-go=\"2\" aria-label=\"Hebrew School\"></button>\n    </div>\n    <div class=\"controls\">\n      <button class=\"arrow\" type=\"button\" data-step=\"-1\" aria-label=\"Previous featured slide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m14 5-7 7 7 7\"/></svg></button>\n      <button class=\"arrow\" type=\"button\" data-step=\"1\" aria-label=\"Next featured slide\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m10 5 7 7-7 7\"/></svg></button>\n    </div>\n  </div></div>\n</section>\n<section id=\"events\" class=\"section warm\" aria-labelledby=\"events-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head events-head\">\n      <h2 id=\"events-heading\">Upcoming Events</h2>\n      <div class=\"controls\" aria-label=\"Browse upcoming events\">\n        <button class=\"arrow\" type=\"button\" id=\"event-prev\" aria-controls=\"event-track\" aria-label=\"Previous event\" aria-disabled=\"true\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m14 5-7 7 7 7\"/></svg></button>\n        <button class=\"arrow\" type=\"button\" id=\"event-next\" aria-controls=\"event-track\" aria-label=\"Next event\" aria-disabled=\"true\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m10 5 7 7-7 7\"/></svg></button>\n      </div>\n    </div>\n    <p class=\"tc-v3-event-status\" role=\"status\">Loading upcoming events…</p>\n    <div class=\"event-track\" id=\"event-track\" tabindex=\"0\" role=\"region\" aria-label=\"Upcoming events and full events listing\"></div>\n    <template data-all-events-card>\n      <a class=\"event-card event-card-all\" href=\"/templates/articlecco_cdo/aid/7425496/jewish/Upcoming-Events.htm\">\n        <span>See All Upcoming Events</span>\n        <span aria-hidden=\"true\">→</span>\n      </a>\n    </template>\n  </div>\n</section>\n<section id=\"programs\" class=\"section\">\n  <div class=\"wrap\">\n    <div class=\"section-head centered\"><h2>Programs</h2></div>\n    <div class=\"program-grid\">\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6488377\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1402/OaeF14026884.png\" alt=\"\"><span>Shabbat Services</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917093\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1402/qiKK14026800.png\" alt=\"\"><span>Adult Education</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6326564\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1262/ucHj12628267.jpg\" alt=\"\"><span>Hebrew School</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917310\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1402/mNjt14026824.png\" alt=\"\"><span>Holiday Celebrations</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/5917337\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1402/emKW14026848.jpg\" alt=\"\"><span>Community Events</span><b aria-hidden=\"true\">↗</b></a>\n      <a class=\"program\" href=\"https://www.jewishtricities.com/6140139\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1402/jVRt14026881.png\" alt=\"\"><span>Teen Programs</span><b aria-hidden=\"true\">↗</b></a>\n    </div>\n  </div>\n</section>\n<section class=\"section warm mission\">\n  <div class=\"wrap\">\n    <h2>Our Mission</h2>\n    <p>A welcoming Jewish home for Coquitlam, Port Coquitlam, and Port Moody. Wherever you are on your Jewish journey, join us to celebrate, learn, connect, and discover the joy of Jewish life.</p>\n    <a class=\"pill\" href=\"https://www.jewishtricities.com/5827405\">Learn More</a>\n  </div>\n</section>\n<section class=\"section photos\" aria-labelledby=\"photos-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head\"><h2 id=\"photos-heading\">Latest Photos</h2></div>\n    <div class=\"gallery\">\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984713\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1398/lbmI13984712.jpg\" alt=\"View community gallery photo 1\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984709\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1398/qYQj13984708.jpg\" alt=\"View community gallery photo 2\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984707\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1398/Chvh13984706.jpg\" alt=\"View community gallery photo 3\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984705\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1398/qwFQ13984704.jpg\" alt=\"View community gallery photo 4\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984702\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1398/Zjon13984701.jpg\" alt=\"View community gallery photo 5\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984700\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1398/gwTf13984699.jpg\" alt=\"View community gallery photo 6\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984696\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1398/xHwE13984695.jpg\" alt=\"View community gallery photo 7\"></a>\n      <a href=\"https://www.jewishtricities.com/article.asp?aid=7648218#photoid=13984693\"><img loading=\"lazy\" src=\"https://w2.chabad.org/media/images/1398/vPap13984692.jpg\" alt=\"View community gallery photo 8\"></a>\n    </div>\n    <div class=\"photos-foot\"><a class=\"pill\" href=\"https://www.jewishtricities.com/6736431\">See More Galleries</a></div>\n  </div>\n</section>\n<div class=\"section\">\n  <div class=\"wrap feeds\">\n    <section class=\"feed\">\n      <h2>Shabbat &amp; Holidays</h2>\n      <h3>Candle Lighting Times</h3>\n      <p>Tri-Cities, British Columbia, Canada</p>\n      <dl>\n        <dt>Light Candles</dt><dd><a href=\"https://www.jewishtricities.com/calendar/candlelighting.htm\">Fri, Dec 18 · 4:56 PM</a></dd>\n        <dt>Shabbat Ends</dt><dd><a href=\"https://www.jewishtricities.com/calendar/candlelighting.htm\">Sat, Dec 19 · 6:09 PM</a></dd>\n        <dt>Torah Portion</dt><dd><a href=\"https://www.jewishtricities.com/parshah/default.asp?tdate=12/15/2026\">Vayigash</a></dd>\n        <dt>Upcoming Holiday</dt><dd><a href=\"https://www.jewishtricities.com/article.asp?aid=102698\">Fast of Tevet 10</a></dd>\n      </dl>\n    </section>\n    <section class=\"feed\">\n      <h2>Daily Thought</h2>\n      <h3></h3>\n      <p data-thought-summary></p>\n      <p style=\"margin-top:16px\"><a>Read Today’s Thought</a></p>\n    </section>\n  </div>\n</div>\n<section class=\"section quick-section\">\n  <div class=\"wrap\">\n    <h2>I Would Like To...</h2>\n    <div class=\"quick\">\n      <a href=\"https://www.jewishtricities.com/5995797\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M20.8 9c0 4.3-8.8 9.5-8.8 9.5S3.2 13.3 3.2 9a4.5 4.5 0 0 1 8.8-1.3A4.5 4.5 0 0 1 20.8 9Z\"/></svg></span>Chai Club</a>\n      <a href=\"https://www.jewishtricities.com/tools/feedback.htm\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"7\" r=\"3\"/><path d=\"M6 20v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3M8 20v-3m8 3v-3M3 20h18\"/></svg></span>Connect</a>\n      <a href=\"https://www.jewishtricities.com/donate\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M4 8h16v4H4zm1 4v8h14v-8m-7-4v12m0-12H8a2 2 0 1 1 2-2c0 1.2 2 2 2 2Zm0 0h4a2 2 0 1 0-2-2c0 1.2-2 2-2 2Z\"/></svg></span>Donate</a>\n      <a href=\"https://www.chabad.org/library/article_cdo/aid/1675887/jewish/Learning-Values.htm\"><span class=\"badge\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M12 7v13m0-13C9 4 7 4 3 4v13c4 0 6 0 9 3 3-3 5-3 9-3V4c-4 0-6 0-9 3Z\"/></svg></span>Learn Online</a>\n    </div>\n  </div>\n</section>\n<section class=\"section warm tc-v3-learning\" aria-labelledby=\"learning-heading\">\n  <div class=\"wrap\">\n    <div class=\"section-head centered\"><h2 id=\"learning-heading\">Learning &amp; Inspiration</h2></div>\n    <div class=\"tc-v3-learning-grid\"></div>\n    <template data-learning-card>\n      <article class=\"tc-v3-learning-card\">\n        <img alt=\"\" loading=\"lazy\">\n        <div><h3></h3><p></p><a>Read More <span aria-hidden=\"true\">→</span></a></div>\n      </article>\n    </template>\n  </div>\n</section>\n<section class=\"section subscribe\">\n  <div class=\"wrap\">\n    <h2>Join Our Mailing List</h2>\n    <p>Stay connected with what’s happening in our community.</p>\n    <div class=\"tc-v3-signup\"></div>\n  </div>\n</section>\n";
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

    const photos = [...table.querySelectorAll('.latest_photos li a')].slice(0, 8);
    if (photos.length) {
      const cards = photos.map((source, index) => {
        const link = document.createElement('a');
        const image = document.createElement('img');
        link.href = source.href;
        image.loading = 'lazy';
        image.alt = source.title.replace(/^[,\s]+|[,\s]+$/g, '') || `View community gallery photo ${index + 1}`;
        image.src = imageURL(source.querySelector('img'));
        link.append(image);
        return link;
      });
      page.querySelector('.gallery').replaceChildren(...cards);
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

    function showSlide(index) {
      const nextIndex = (index + slides.length) % slides.length;
      if (nextIndex === active) return;
      clearTransition();
      const outgoing = slides[active];
      active = nextIndex;
      const incoming = slides[active];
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
          image.src = event.flyer;
          image.alt = event.title + ' flyer';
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
