(function () {
  'use strict';
  var page = document.getElementById('torah-v2');
  var season = page && page.querySelector('#season');
  if (!season || season.querySelector('.lesson-carousel')) return;
  var cards = Array.from(season.querySelectorAll('[data-lesson]'));
  if (!cards.length) return;
  var carousel = document.createElement('section');
  carousel.className = 'lesson-carousel';
  carousel.setAttribute('aria-label', 'Browse upcoming Torah classes');
  carousel.setAttribute('aria-roledescription', 'carousel');
  var toolbar = document.createElement('div');
  toolbar.className = 'carousel-toolbar';
  var hint = document.createElement('p');
  hint.className = 'carousel-hint';
  hint.id = 'torah-carousel-hint';
  hint.textContent = 'Swipe or use the arrows to explore';
  var controls = document.createElement('div');
  controls.className = 'carousel-controls';
  var previous = document.createElement('button');
  previous.type = 'button';
  previous.className = 'carousel-arrow';
  previous.setAttribute('aria-label', 'Previous class');
  previous.setAttribute('aria-controls', 'torah-lesson-track');
  previous.textContent = '←';
  var position = document.createElement('span');
  position.className = 'carousel-position';
  position.setAttribute('aria-live', 'polite');
  position.setAttribute('aria-atomic', 'true');
  var next = document.createElement('button');
  next.type = 'button';
  next.className = 'carousel-arrow';
  next.setAttribute('aria-label', 'Next class');
  next.setAttribute('aria-controls', 'torah-lesson-track');
  next.textContent = '→';
  controls.append(previous, position, next);
  toolbar.append(hint, controls);
  var track = document.createElement('div');
  track.id = 'torah-lesson-track';
  track.className = 'lesson-track';
  track.tabIndex = 0;
  track.setAttribute('role', 'group');
  track.setAttribute('aria-label', 'Class dates and topics');
  track.setAttribute('aria-describedby', hint.id);
  var dateFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  cards.forEach(function (card) {
    var time = card.querySelector('time');
    if (time) time.textContent = dateFormat.format(new Date(time.getAttribute('datetime') + 'T12:00:00Z'));
    track.append(card);
  });
  carousel.append(toolbar, track);
  var empty = season.querySelector('[data-no-upcoming]');
  season.insertBefore(carousel, empty);
  // Keep the JLI pause visible beside the index, outside the sliding lesson cards.
  var breakNotice = season.querySelector('[data-break-until]');
  if (breakNotice) season.insertBefore(breakNotice, carousel);
  season.querySelectorAll('[data-month]').forEach(function (month) { month.hidden = true; });

  function visibleCards() { return cards.filter(function (card) { return !card.hidden; }); }
  function nearest(items) {
    var left = track.getBoundingClientRect().left;
    var best = 0;
    items.forEach(function (card, index) {
      if (Math.abs(card.getBoundingClientRect().left - left) < Math.abs(items[best].getBoundingClientRect().left - left)) best = index;
    });
    return best;
  }
  function update() {
    var items = visibleCards();
    carousel.hidden = !items.length;
    if (!items.length) return;
    var index = nearest(items);
    var right = track.getBoundingClientRect().right;
    var last = index;
    items.forEach(function (card, i) {
      if (i > index && card.getBoundingClientRect().right <= right + 2) last = i;
    });
    var label = (index + 1) + (last > index ? '–' + (last + 1) : '') + ' / ' + items.length;
    if (position.textContent !== label) position.textContent = label;
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  function go(direction) {
    var items = visibleCards();
    if (!items.length) return;
    var index = Math.max(0, Math.min(items.length - 1, nearest(items) + direction));
    var target = items[index].getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    track.scrollTo({ left: target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  previous.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });
  track.addEventListener('keydown', function (event) {
    if (event.target !== track) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      go(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  // The existing schedule script still owns date rollover and registration choices.
  new MutationObserver(update).observe(track, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  if (window.ResizeObserver) new ResizeObserver(update).observe(track);
  update();
})();
