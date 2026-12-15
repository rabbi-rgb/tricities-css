(function () {
  'use strict';

  // Babka Bake: ChabadOne event 24525.
  var cfg = window.tcBabkaConfig || {};
  var EVENT_ID = String(cfg.eventId || '24525');
  var PERFORMANCE_ID = '';
  var scriptURL = document.currentScript && document.currentScript.src;
  var heroImage = cfg.heroImage || 'https://jewishtricities.com/media/images/1402/jGLL14026523.png';
  var PREVIEW = document.documentElement.hasAttribute('data-babka-preview');

  function isEventPage() {
    if (PREVIEW) return true;
    var path = window.location.pathname;
    var match = path.match(/^\/tools\/events\/register_cdo\/eventid\/(\d+)(?:\/|$)/i);
    var params = new URLSearchParams(window.location.search);
    var actualId = match ? match[1] : (/^\/tools\/events\/register\.asp$/i.test(path) ? params.get('eventid') : '');
    if (!actualId) return false;
    if (EVENT_ID) return actualId === EVENT_ID;
    var title = document.querySelector('#RegisterHeader .event_name');
    return Boolean(title && /^(babka|bobka) bake$/i.test(title.textContent.trim()));
  }

  function isReceiptPage() {
    return window.location.pathname.indexOf('/tools/events/register_cdo/code/') !== -1;
  }

  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  function setNativeDonation(value) {
    var nativeInput = document.getElementById('TotalDonation');
    if (!nativeInput) return;
    var formatted = Number(value).toFixed(2);
    if (nativeInput.value === formatted) return;
    nativeInput.value = formatted;
    nativeInput.dispatchEvent(new Event('input', { bubbles: true }));
    nativeInput.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function heroMarkup() {
    return '<section id="tcBabkaIntro" aria-labelledby="tcBabkaTitle">' +
      '<div class="tc-bbk-hero">' +
        '<div class="tc-bbk-copy">' +
          '<div class="tc-bbk-kicker">Women’s Circle · Coquitlam</div>' +
          '<h1 id="tcBabkaTitle">Babka <span>Bake</span></h1>' +
          '<p class="tc-bbk-lede">An evening to unwind, connect, and bake something delicious.</p>' +
          '<p class="tc-bbk-description">Learn to make authentic babka from scratch, enjoy babka tastings, sip wine, and build a refreshing açaí bowl.</p>' +
          '<a class="tc-bbk-cta" href="#Performances">Reserve your place</a>' +
        '</div>' +
        '<div class="tc-bbk-hero-media">' +
          '<img src="' + heroImage + '" alt="Stacked slices of chocolate babka on a cooling rack, from the event flyer.">' +
        '</div>' +
      '</div>' +
      '<div class="tc-bbk-details">' +
        '<div><span>Date</span><strong>Thursday, January 14<br>6:30 PM</strong></div>' +
        '<div><span>Where</span><strong>Coquitlam<br>Address after RSVP</strong></div>' +
        '<div><span>Cost</span><strong>$25 per person<br>All materials included</strong></div>' +
      '</div>' +
    '</section>';
  }

  function supportMarkup() {
    return '<section id="tcBabkaSupport" aria-labelledby="tcBabkaSupportTitle">' +
      '<div class="tc-bbk-support-head"><span class="tc-bbk-eyebrow">Community sponsorship</span>' +
      '<h2 id="tcBabkaSupportTitle">Help make this evening possible</h2>' +
      '<p>The full cost of Women’s Circle events is made possible through the generosity of our community partners. Please consider adding a contribution to help make this evening possible—or sponsoring another woman’s place.</p></div>' +
      '<button class="tc-bbk-support-toggle" type="button" aria-expanded="false" aria-controls="tcBabkaSupportBody">' +
        '<span class="tc-bbk-support-toggle-label">View sponsorship options</span><span class="tc-bbk-support-toggle-note">Optional</span>' +
      '</button>' +
      '<div id="tcBabkaSupportBody" class="tc-bbk-support-body" hidden>' +
        '<div class="tc-bbk-support-options">' +
          '<label><input type="radio" name="tc_bbk_support" value="0" checked><span><strong>No additional gift</strong><small>Your ticket remains $25</small></span></label>' +
          '<label><input type="radio" name="tc_bbk_support" value="25"><span><strong>Sponsor another woman</strong><small>Add $25</small></span></label>' +
          '<label><input type="radio" name="tc_bbk_support" value="50"><span><strong>Help with ingredients</strong><small>Add $50</small></span></label>' +
          '<label><input type="radio" name="tc_bbk_support" value="100"><span><strong>Support the evening</strong><small>Add $100</small></span></label>' +
          '<label><input type="radio" name="tc_bbk_support" value="custom"><span><strong>Choose my own gift</strong><small>Any amount</small></span></label>' +
        '</div>' +
        '<label class="tc-bbk-custom-label" for="tcBabkaGift">Your sponsorship gift (CAD)</label>' +
        '<div class="tc-bbk-custom"><span aria-hidden="true">$</span><input id="tcBabkaGift" type="number" min="0" step="0.01" inputmode="decimal" disabled aria-describedby="tcBabkaGiftNote"></div>' +
        '<p id="tcBabkaGiftNote">This gift is added to your registration total.</p>' +
        '<p id="tcBabkaGiftError" role="alert" hidden>Please enter an amount of $0 or more.</p>' +
      '</div>' +
    '</section>';
  }

  function setSupportOpen(card, open) {
    var button = card.querySelector('.tc-bbk-support-toggle');
    var body = card.querySelector('#tcBabkaSupportBody');
    var label = card.querySelector('.tc-bbk-support-toggle-label');
    if (!button || !body) return;
    body.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    setText(label, open ? 'Hide sponsorship options' : 'View sponsorship options');
  }

  function enhanceSupport() {
    var nativeInput = document.getElementById('TotalDonation');
    var summary = document.getElementById('Summary');
    if (!nativeInput || !summary) return;

    var nativeRow = nativeInput.closest('.large_top_margin.medium_bottom_margin');
    if (nativeRow) nativeRow.classList.add('tc-bbk-native-donation');

    var card = document.getElementById('tcBabkaSupport');
    if (!card) {
      var holder = document.createElement('div');
      holder.innerHTML = supportMarkup();
      card = holder.firstElementChild;
      summary.prepend(card);

      var custom = card.querySelector('#tcBabkaGift');
      var error = card.querySelector('#tcBabkaGiftError');
      var toggle = card.querySelector('.tc-bbk-support-toggle');
      toggle.addEventListener('click', function () {
        setSupportOpen(card, toggle.getAttribute('aria-expanded') !== 'true');
      });
      card.querySelectorAll('input[name="tc_bbk_support"]').forEach(function (radio) {
        radio.addEventListener('change', function () {
          var isCustom = radio.value === 'custom';
          custom.disabled = !isCustom;
          if (isCustom) {
            custom.focus();
            return;
          }
          custom.value = radio.value;
          custom.setCustomValidity('');
          error.hidden = true;
          setNativeDonation(radio.value);
        });
      });
      custom.addEventListener('input', function () {
        var valid = custom.value !== '' && Number.isFinite(Number(custom.value)) && Number(custom.value) >= 0;
        custom.setCustomValidity(valid ? '' : 'Please enter an amount of $0 or more.');
        error.hidden = valid;
        if (valid) setNativeDonation(custom.value);
      });
      custom.addEventListener('change', function () {
        if (custom.value !== '') custom.value = Number(custom.value).toFixed(2);
      });
    }

    if (!card.dataset.synced) {
      var existing = Number(nativeInput.value || 0);
      if (existing > 0) {
        var exact = card.querySelector('input[name="tc_bbk_support"][value="' + existing + '"]');
        var selected = exact || card.querySelector('input[name="tc_bbk_support"][value="custom"]');
        selected.checked = true;
        var customInput = card.querySelector('#tcBabkaGift');
        customInput.value = existing.toFixed(2);
        customInput.disabled = Boolean(exact);
        setSupportOpen(card, true);
      } else {
        setNativeDonation(0);
        setSupportOpen(card, false);
      }
      card.dataset.synced = 'true';
    }
  }

  function enhanceAttendeeRows() {
    document.querySelectorAll('#RegisterBody .reservation').forEach(function (row) {
      setText(row.querySelector('.g100'), 'Guest');
      var inputs = row.querySelectorAll('input:not([type]), input[type="text"]');
      if (inputs[0]) {
        inputs[0].placeholder = 'First name';
        inputs[0].setAttribute('aria-label', 'Guest first name');
      }
      if (inputs[1]) {
        inputs[1].placeholder = 'Last name';
        inputs[1].setAttribute('aria-label', 'Guest last name');
      }
    });
  }

  function enhanceEvent() {
    var page = document.getElementById('RegisterSinglePage');
    if (!page) return;
    document.body.classList.add('tc-babka-event');
    var performance = Array.from(page.querySelectorAll('#Performances [id^="performance_"]')).find(function(node) {
      return /^performance_\d+$/.test(node.id);
    });
    if (performance) {
      PERFORMANCE_ID = performance.id.replace('performance_', '');
      performance.classList.add('tc-babka-performance');
    }

    if (!document.getElementById('tcBabkaIntro')) {
      var holder = document.createElement('div');
      holder.innerHTML = heroMarkup();
      page.prepend(holder.firstElementChild);
    }

    var category = document.getElementById('performance_' + PERFORMANCE_ID + '_priceCategory');
    if (category) {
      category.setAttribute('aria-label', 'Ticket type');
      setText(category.parentNode.querySelector('div'), 'Ticket');
    }
    var quantity = document.getElementById('performance_' + PERFORMANCE_ID + '_quantityOfAttendees');
    if (quantity) {
      quantity.setAttribute('aria-label', 'Number of guests');
      setText(quantity.parentNode.querySelector('div'), 'Number of guests');
    }
    var helper = document.querySelector('#Performances > .regular');
    setText(helper, 'Reserve one or more places. Each $25 ticket includes the hands-on babka workshop, ingredients, and refreshments.');
    var addButton = document.querySelector('#performance_' + PERFORMANCE_ID + '_addAttendeeButton span');
    if (addButton && !document.querySelector('#performance_' + PERFORMANCE_ID + '_reservations .reservation')) setText(addButton, 'Continue');

    enhanceAttendeeRows();
    enhanceSupport();
    setText(document.querySelector('#SubmitButton span'), 'Complete my reservation');
  }

  function enhanceReceipt() {
    var page = document.querySelector('#RegisterSinglePage.view_receipt');
    var body = document.getElementById('RegisterBody');
    if (!EVENT_ID || !page || !body || !page.querySelector('a[href*="eventid=' + EVENT_ID + '"]')) return;
    document.body.classList.add('tc-babka-receipt');
    if (!document.getElementById('tcBabkaConfirmed')) {
      var holder = document.createElement('div');
      holder.innerHTML = '<section id="tcBabkaConfirmed"><div class="tc-bbk-receipt-kicker">Reservation received</div><h1>You’re on the guest list.</h1><p>We can’t wait to welcome you to Babka Bake.</p><div class="tc-bbk-receipt-details"><div><span>When</span><strong>Thursday, January 14, 2027<br>6:30 PM</strong></div><div><span>Where</span><strong>Coquitlam<br>Address provided before the event</strong></div></div><p class="tc-bbk-receipt-note">Your babka workshop, ingredients, and refreshments are included.</p></section>';
      page.insertBefore(holder.firstElementChild, body);
    }
    var thanks = body.querySelector('.thank_you');
    if (thanks && thanks.parentElement) thanks.parentElement.classList.add('tc-bbk-old-intro');
    var summary = document.getElementById('ReservationSummary');
    if (summary && summary.firstElementChild) setText(summary.firstElementChild, 'Your reservation');
    var button = document.getElementById('AnotherReservationButton');
    setText(button, 'Reserve another place');
    if (!body.querySelector('.tc-bbk-receipt-contact')) {
      var help = document.createElement('p');
      help.className = 'tc-bbk-receipt-contact';
      help.innerHTML = 'Questions? <a href="mailto:info@jewishtricities.com">info@jewishtricities.com</a>';
      body.appendChild(help);
    }
  }

  function run() {
    if (isEventPage()) enhanceEvent();
    else if (isReceiptPage()) enhanceReceipt();
  }

  // Never watch DOM mutations on unrelated pages.
  if (!isEventPage() && !isReceiptPage()) return;

  if (window.__tcBabkaEventV1) {
    window.__tcBabkaEventV1.run();
    return;
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.setTimeout(function () {
      scheduled = false;
      run();
    }, 60);
  }

  window.__tcBabkaEventV1 = { run: run, schedule: schedule };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  window.addEventListener('load', run);
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
})();

