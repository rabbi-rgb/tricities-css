(function () {
  'use strict';

  function updateWelcome(row) {
    var slide = row.querySelector('.promo_slider .captionList .caption-0');
    var photo = row.querySelector('.promo_slider .slide_wrapper[caption=".caption-0"] > a');
    var caption = row.querySelector('.promo_slider .cycle-caption p');
    if (!slide || slide.querySelector('.tc-home-welcome')) return;

    var welcome =
      '<span class="tc-home-welcome"><big>Judaism done joyfully</big>' +
      '<span class="tc-home-welcome-copy">A Jewish home in the Tri-Cities. Join us for Shabbat, holidays, learning, and good company.</span></span>' +
      '<span class="tc-home-welcome-actions">' +
      '<a href="/templates/articlecco_cdo/aid/7425496/jewish/Upcoming-Events.htm">See what’s coming up</a>' +
      '<a href="/templates/articlecco_cdo/aid/5827405/jewish/About.htm">New here?</a></span>';
    slide.innerHTML = welcome;
    var currentTitle = caption && caption.querySelector('big');
    if (currentTitle && /^WELCOME TO CHABAD OF THE TRI-CITIES!?$/i.test(currentTitle.textContent.trim())) {
      caption.innerHTML = welcome;
    }
    if (photo && photo.getAttribute('href') === '#') {
      photo.removeAttribute('href');
      photo.removeAttribute('target');
    }
  }

  function moveShabbat(events, table) {
    var widget = table.querySelector('.hp-row.hp_content_wrapper > .g320 > .candlelighting');
    if (!widget || table.querySelector('.tc-home-shabbat')) return;

    var column = widget.parentElement;
    var panel = document.createElement('section');
    panel.className = 'tc-home-shabbat';
    panel.setAttribute('aria-label', 'Shabbat and holidays');
    events.before(panel);
    panel.append(widget);
    if (!column.children.length) column.remove();

    var next = document.createElement('a');
    next.className = 'tc-home-shabbat-link';
    next.href = '/templates/articlecco_cdo/aid/6488376/jewish/The-Shabbat-Day-Experience.htm';
    next.textContent = 'Next Shabbat at Chabad';
    panel.append(next);
  }

  function enhanceEvents(table) {
    function prepareEvents() {
      var events = table.querySelector('#injected-upcoming-events-section');
      if (!events || events.parentElement !== table) return false;
      var heading = events.querySelector('.injected-featured-events-header');
      var source = events.querySelector('a.view-all-card');
      if (!heading || !source) return false;
      moveShabbat(events, table);
      if (!heading.querySelector('.tc-home-all-events')) {
        var link = document.createElement('a');
        link.className = 'tc-home-all-events';
        link.href = source.href;
        link.textContent = 'View all events →';
        heading.append(link);
      }
      return true;
    }

    if (prepareEvents()) return;
    var observer = new MutationObserver(function () {
      if (prepareEvents()) observer.disconnect();
    });
    observer.observe(table, {childList: true, subtree: true});
    window.setTimeout(function () { observer.disconnect(); }, 10000);
  }

  function start() {
    if (!document.body.classList.contains('home')) return;
    var row = document.querySelector('#BodyContainer .hp-table > .hp-row-first');
    if (!row) return;

    var table = row.parentElement;
    updateWelcome(row);
    enhanceEvents(table);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
}());
