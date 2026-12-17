/* SM27 event presentation and suggested contributions for the native reservation form. */
(function () {
  'use strict';
  var id = '24537';
  var path = location.pathname;
  var match = path.match(/^\/tools\/events\/register_cdo\/eventid\/(\d+)(?:\/|$)/i);
  var found = match ? match[1] : (/^\/tools\/events\/register\.asp$/i.test(path) ? new URLSearchParams(location.search).get('eventid') : '');
  if (found !== id) return;
  var flyer = 'https://rabbi-rgb.github.io/tricities-css/sm27-flyer.webp';
  function run() {
    var page = document.getElementById('RegisterSinglePage');
    var performances = document.getElementById('Performances');
    if (!page || !performances || !page.contains(performances) || page.classList.contains('view_receipt')) return;
    if (document.getElementById('tcSm27Intro')) return;
    var section = document.createElement('section');
    section.id = 'tcSm27Intro';
    section.setAttribute('aria-labelledby', 'tcSm27Title');
    section.innerHTML = '<div class="tc-sm27-hero"><div class="tc-sm27-copy"><p class="tc-sm27-kicker">The Chevra · Men’s Event</p><h1 id="tcSm27Title">Smoked Meat <em>Winter Social</em></h1><p class="tc-sm27-lede">Join us for an evening of smoked meat, Scotch and good company.</p><a class="tc-sm27-cta" href="#Performances">Reserve your place</a></div><div class="tc-sm27-media"><img alt="Sliced smoked brisket and a glass of Scotch"></div></div><div class="tc-sm27-details"><div><span>When</span><strong>Thursday, January 7, 2027<br>7:00 PM</strong></div><div><span>Where</span><strong>Coquitlam</strong><br><a class="tc-sm27-flyer" target="_blank" rel="noopener">View event flyer</a></div><div><span>Suggested donation</span><strong>$25 CAD per person<br>Choose your contribution</strong></div></div>';
    section.querySelector('img').src = flyer;
    section.querySelector('.tc-sm27-flyer').href = flyer;
    var calendar = page.querySelector('#ICalDownload');
    if (calendar) {
      var date = section.querySelector('.tc-sm27-details > div');
      calendar.textContent = 'Add to calendar';
      date.append(document.createElement('br'), calendar);
    }
    page.prepend(section);
    document.body.classList.add('tc-sm27-event');
    var title = performances.querySelector(':scope > .title > .bold');
    var help = performances.querySelector(':scope > .regular');
    if (title) title.textContent = 'Reserve your place';
    if (help) help.textContent = 'Choose how many guests are coming.';
    var category = page.querySelector('#performance_33226_priceCategory');
    var quantity = page.querySelector('#performance_33226_quantityOfAttendees');
    if (category) {
      category.setAttribute('aria-label', 'Ticket type');
      category.previousElementSibling.textContent = 'Ticket type';
    }
    if (quantity) {
      quantity.setAttribute('aria-label', 'Number of guests');
      quantity.previousElementSibling.textContent = 'Number of guests';
    }
  }
  var selectedRate = null, lastValue = null, observedPage = null, observer = null, pending = false, didSetDefault = false, listenedPages = new WeakSet();
  function sameAmount(value, expected) { return expected !== null && value.trim() !== '' && Number(value) === Number(expected); }
  function countGuests(page) {
    return Math.max(1, Array.from(page.querySelectorAll('input[id^="reservation_res"][id$="_firstName"]')).filter(function (el) {
      return !el.disabled && el.getClientRects().length > 0;
    }).length);
  }
  function choose(input, amount) {
    lastValue = String(amount);
    input.value = lastValue;
    input.dispatchEvent(new Event('input', {bubbles:true}));
  }
  function updateGift() {
    var page = document.getElementById('RegisterSinglePage');
    if (!page) return;
    var group = page.querySelector('#tcSm27GiftChoices');
    var input = page.querySelector('#TotalDonation[name="donation"]');
    if (page.classList.contains('view_receipt') || !input || input.disabled || !input.getClientRects().length) {
      if (group && !group.hidden) group.hidden = true;
      return;
    }
    var row = input.parentElement.parentElement;
    if (group && group.hidden) group.hidden = false;
    if (!group) {
      group = document.createElement('div');
      group.id = 'tcSm27GiftChoices';
      group.setAttribute('role','group');
      group.setAttribute('aria-label','Choose your contribution');
      group.innerHTML = '<p><strong>Choose your contribution</strong></p><p>Suggested donation: $25 per person. Any amount is welcome.</p><div class="tc-sm27-gift-buttons"><button type="button" data-rate="25" aria-pressed="false">$25 per person (suggested)</button><button type="button" data-rate="36" aria-pressed="false">$36 per person</button><button type="button" data-rate="50" aria-pressed="false">$50 per person</button><button type="button" data-rate="custom" aria-pressed="false">Own amount</button></div>';
      row.before(group);
      group.addEventListener('click', function (event) {
        var btn = event.target.closest('button[data-rate]');
        if (!btn) return;
        var field = page.querySelector('#TotalDonation[name="donation"]');
        if (!field || !field.getClientRects().length) return;
        if (btn.dataset.rate === 'custom') {
          selectedRate = null;
          lastValue = null;
          field.focus();
        } else {
          selectedRate = Number(btn.dataset.rate);
          choose(field, selectedRate * countGuests(page));
        }
        paint(group);
      });
      if (!listenedPages.has(page)) {
        listenedPages.add(page);
        page.addEventListener('input', function (event) {
          if (event.target.id === 'TotalDonation' && !sameAmount(event.target.value, lastValue)) {
            selectedRate = null;
            lastValue = null;
            var liveGroup = page.querySelector('#tcSm27GiftChoices');
            if (liveGroup) paint(liveGroup);
          }
        });
      }
      // Do not replace a contribution restored by native navigation/autofill.
      if (!didSetDefault) {
        didSetDefault = true;
        if (input.value.trim() === '') {
          selectedRate = 25;
          choose(input, 25 * countGuests(page));
        }
      }
    }
    if (selectedRate !== null && sameAmount(input.value, lastValue)) {
      var amount = selectedRate * countGuests(page);
      if (String(amount) !== lastValue) choose(input, amount);
    } else if (!sameAmount(input.value, lastValue)) {
      selectedRate = null;
      lastValue = null;
    }
    paint(group);
  }
  function paint(group) {
    Array.from(group.querySelectorAll('button[data-rate]')).forEach(function (btn) {
      var active = selectedRate === null ? btn.dataset.rate === 'custom' : Number(btn.dataset.rate) === selectedRate;
      var value = active ? 'true' : 'false';
      if (btn.getAttribute('aria-pressed') !== value) btn.setAttribute('aria-pressed', value);
    });
  }
  function initialize() {
    run();
    var page = document.getElementById('RegisterSinglePage');
    if (!page || page.classList.contains('view_receipt')) return;
    updateGift();
    if (page !== observedPage) {
      if (observer) observer.disconnect();
      observedPage = page;
      observer = new MutationObserver(function () {
        if (pending) return;
        pending = true;
        requestAnimationFrame(function () { pending = false; updateGift(); });
      });
      observer.observe(page, {subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','disabled']});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, {once:true}); else initialize();
  window.addEventListener('load', initialize, {once:true});
})();