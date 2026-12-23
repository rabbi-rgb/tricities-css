/* Original inline block: tc-lightup-repair-script */

/*<![CDATA[*/
(function () {
  'use strict';

  var path = window.location.pathname || '';
  var search = window.location.search || '';
  var isRegistrationPage =
    /\/tools\/events\/register(?:_cdo|\.asp)?\/eventid\/(24229|24377)(?:\/|$)/i.test(path) ||
    /(?:^|[?&])eventid=(24229|24377)(?:&|$)/i.test(search);
  var isMaple = /24377/.test(path + search) || /Light Up Maple Ridge/.test(document.title);
  var performanceId = isMaple ? '32925' : '32755';
  var eventCity = isMaple ? 'Maple Ridge' : 'the Tri-Cities';
  var eventDate = isMaple ? 'Thursday, December 10' : 'Tuesday, December 8';
  var eventLocation = isMaple ? 'Memorial Peace Park, Maple Ridge' : 'Spirit Square, Coquitlam';
  var isReceiptPath = /\/tools\/events\/register(?:_cdo|\.asp)?\/code\//i.test(path);
  var isReceipt = false;

  if (!isRegistrationPage && !isReceiptPath) return;

  if (isRegistrationPage) document.documentElement.classList.add('tc-lightup-2026');

  function ensureStyles() {
    var id = 'tc-light-up-2026-audit-style';
    if (document.getElementById(id)) return;
    var link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/gh/rabbi-rgb/jewishtricities-web-assets@73a442ad9a27e8154c6d07f0e53030d7387ac3e0/light-up-2026.css';
    (document.body || document.head || document.documentElement).appendChild(link);
  }

  var state = window.__tcLightUpFixed2026 || {
    amount: 0,
    choice: '0',
    donationInitialized: false,
    listenersAttached: false,
    maintenanceTimer: null,
    observer: null,
    scheduled: false,
    writingNative: false
  };
  window.__tcLightUpFixed2026 = state;

  var donationChoices = {
    '0': 0,
    '18': 18,
    '72': 72,
    '180': 180,
    '360': 360,
    '540': 540,
    '1800': 1800
  };

  function text(element, value) {
    if (element && element.textContent !== value) element.textContent = value;
  }

  function parseAmount(value) {
    var parsed = Number(String(value || '').replace(/[^0-9.-]/g, ''));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }

  function buildHero() {
    if (document.getElementById('tc-lightup-hero')) return;
    var form = document.getElementById('RegisterSinglePage');
    if (!form || !form.parentNode) return;
    var hero = document.createElement('section');
    hero.id = 'tc-lightup-hero';
    hero.setAttribute('aria-labelledby', 'tc-lightup-title');
    hero.innerHTML = [
      '<div class="tc-lightup-hero__inner">',
        '<div class="tc-lightup-hero__content">',
          '<p class="tc-lightup-eyebrow">A Chanukah celebration for the whole community</p>',
          '<h1 class="tc-lightup-title" id="tc-lightup-title"><em>Light Up</em> ' + eventCity + '</h1>',
          '<p class="tc-lightup-tagline">Come celebrate Chanukah together at a free outdoor evening of light, music and fun for the kids.</p>',
          '<a class="tc-lightup-cta" href="#RegisterSinglePage">Reserve your place</a>',
        '</div>',
        '<div class="tc-lightup-art" aria-hidden="true">',
          '<img class="tc-lightup-menorah" src="https://cdn.jsdelivr.net/gh/rabbi-rgb/jewishtricities-web-assets@a1fab701965c843b97213093452e7ad2365ad6c9/light-up-2026-menorah.png" alt="">',
        '</div>',
      '</div>',
      '<div class="tc-lightup-event-details">',
        '<div><span class="tc-lightup-detail-label">When</span><span class="tc-lightup-detail-main">' + eventDate + '<br>5:30–6:30 PM</span></div>',
        '<div><span class="tc-lightup-detail-label">Where</span><span class="tc-lightup-detail-main">' + eventLocation + '</span></div>',
        '<div><span class="tc-lightup-detail-label">Admission</span><span class="tc-lightup-detail-main">Free admission<br>All are welcome</span></div>',
      '</div>',
      '<div class="tc-lightup-event-program">',
        '<ul class="tc-lightup-highlights">',
          '<li>Giant LED menorah lighting</li>',
          '<li>Doughnuts & hot chocolate</li>',
          '<li>Fire-juggling show</li>',
          '<li>Prizes for kids & upbeat music</li>',
        '</ul>',
        '<p class="tc-lightup-warm-note">This celebration is entirely outdoors. Please dress warmly.</p>',
      '</div>'
    ].join('');
    form.parentNode.insertBefore(hero, form);
  }

  function stepHeading(number, label, optional) {
    var heading = document.createElement('span');
    heading.className = 'tc-lightup-step-heading';
    heading.innerHTML =
      '<span class="tc-lightup-step-number" aria-hidden="true">' + number + '</span>' +
      '<span>' + label + '</span>' +
      (optional ? '<span class="tc-lightup-step-optional">(Optional)</span>' : '');
    return heading;
  }

  function setStepTitle(element, number, label, optional) {
    if (!element) return;
    var existing = element.querySelector('.tc-lightup-step-heading');
    if (existing) return;
    element.textContent = '';
    element.appendChild(stepHeading(number, label, optional));
  }

  function buildFormIntro() {
    var performances = document.getElementById('Performances');
    if (!performances || document.getElementById('tc-lightup-form-intro')) return;
    var intro = document.createElement('div');
    intro.id = 'tc-lightup-form-intro';
    intro.className = 'tc-lightup-form-intro';
    intro.innerHTML =
      '<div><p class="tc-lightup-form-intro__kicker">Reserve your place</p>' +
      '<h2>Join us for Chanukah!</h2></div><span class="tc-lightup-free-badge">Free</span>';
    performances.insertBefore(intro, performances.firstChild);
  }

  function buildReceiptHero() {
    if (document.getElementById('tc-lightup-receipt-hero')) return;

    var form = document.getElementById('RegisterSinglePage');
    if (!form || !form.parentNode) return;

    var hero = document.createElement('section');
    hero.id = 'tc-lightup-receipt-hero';
    hero.setAttribute('aria-labelledby', 'tc-lightup-receipt-title');
    hero.innerHTML = [
      '<div class="tc-lightup-receipt-hero__check" aria-hidden="true">✓</div>',
      '<div>',
        '<p class="tc-lightup-eyebrow">Reservation confirmed</p>',
        '<h1 id="tc-lightup-receipt-title">You’re registered!</h1>',
        '<p>Light Up ' + eventCity + ' · ' + eventDate + ' · 5:30–6:30 PM</p>',
      '</div>'
    ].join('');

    form.parentNode.insertBefore(hero, form);
  }

  function polishGuestControls() {
    var select = document.getElementById('performance_' + performanceId + '_priceCategory');
    if (!select) return;

    buildFormIntro();
    var performances = document.getElementById('Performances');
    setStepTitle(performances && performances.querySelector(':scope > .title'), '1', "Reserve your place", false);

    Array.prototype.forEach.call(select.options, function (option) {
      if (option.value === '12255' || /^Adult(?:\s+-|$)/i.test(option.textContent || '')) {
        text(option, 'Adult');
      } else if (option.value === '12320' || /^Child(?:\s+-|$)/i.test(option.textContent || '')) {
        text(option, 'Child');
      }
    });

    select.setAttribute('aria-label', 'Guest type');
    var selectLabel = select.parentNode && select.parentNode.querySelector('div');
    text(selectLabel, 'Guest type');

    var quantity = document.getElementById('performance_' + performanceId + '_quantityOfAttendees');
    if (quantity) {
      quantity.setAttribute('aria-label', 'Number of guests');
      var quantityLabel = quantity.parentNode && quantity.parentNode.querySelector('div');
      text(quantityLabel, 'Number of guests');
    }

    Array.prototype.forEach.call(document.querySelectorAll('#performance_' + performanceId + '_reservations .reservation input[name^="firstname"], #performance_' + performanceId + '_reservations .reservation input[name^="lastname"]'), function (input) {
      if (!input.id || input.parentNode.querySelector('.tc-lightup-guest-field-label')) return;
      var label = document.createElement('label');
      label.className = 'tc-lightup-guest-field-label';
      label.htmlFor = input.id;
      label.textContent = /^firstname/.test(input.name) ? 'First name' : 'Last name';
      input.parentNode.insertBefore(label, input);
    });

    var reservationCount = document.querySelectorAll('#performance_' + performanceId + '_reservations .reservation').length;
    text(
      document.querySelector('#performance_' + performanceId + '_addAttendeeButton span'),
      reservationCount ? 'Add guests' : 'Add reservation'
    );
    text(
      document.querySelector('#performance_' + performanceId + '_additionalsToggle .toggle_message'),
      '+ Add more people'
    );

    text(
      document.querySelector('#Performances > .regular'),
      reservationCount ? 'Enter each guest’s first and last name. You can add more guests below.' : 'Choose Adult or Child, select how many are coming, then select Add reservation.'
    );

    Array.prototype.forEach.call(document.querySelectorAll('#RegisterSinglePage .regular'), function (element) {
      if (/sponsorship selection before submitting your registration/i.test(element.textContent || '')) {
        text(element, 'We’ll use these details to send your confirmation and any important event updates.');
      }
    });
  }

  function polishReserverFields() {
    var section = document.getElementById('ReserversInformation');
    if (!section) return;
    var heading = section.querySelector('.title.large');
    setStepTitle(heading, '2', 'Your details', false);
    var first = document.getElementById('ReserversFirstName');
    var firstRow = first && first.closest('.small_vertical_padding');
    var grid = firstRow && firstRow.parentNode;
    if (!grid) return;
    grid.classList.add('tc-lightup-field-grid');
    Array.prototype.forEach.call(grid.querySelectorAll(':scope > .small_vertical_padding'), function(row) {
      var input = row.querySelector('input,select');
      if (!input) return;
      row.classList.add('tc-lightup-field');
      var label = row.querySelector('.label');
      if (label && label.tagName !== 'LABEL') {
        var real = document.createElement('label');
        real.className = label.className;
        real.textContent = label.textContent;
        real.htmlFor = input.id;
        label.parentNode.replaceChild(real,label);
      }
      if (/Reservers(FirstName|LastName|BillingCity|BillingState|BillingPostCode|Country)$/.test(input.id)) row.classList.add('tc-lightup-half');
      if (input.id === 'ReserversTitle') row.classList.add('tc-lightup-hidden-title');
    });
    var address = document.getElementById('ReserversBillingAddress1');
    var addressRow = address && address.closest('.small_vertical_padding');
    var phone=document.getElementById('ReserversPhone');
    var phoneRow=phone && phone.closest('.small_vertical_padding');
    if(addressRow && phoneRow && phoneRow.nextElementSibling!==addressRow)grid.insertBefore(phoneRow,addressRow);
    var addressLabel=addressRow && addressRow.querySelector('.label');
    text(addressLabel,'Street address');
    var country=document.getElementById('ReserversCountry');
    if(country && !country.dataset.tcCountryInitialized){
      country.dataset.tcCountryInitialized='true';
      if(!country.value){country.value='CA';country.dispatchEvent(new Event('change',{bubbles:true}));}
    }
  }

  function polishConsentAndSurvey() {
    var optIn=document.getElementById('ReserversOptIn');
    if(optIn && !optIn.dataset.tcConsentInitialized){
      optIn.checked=false;optIn.defaultChecked=false;optIn.dataset.tcConsentInitialized='true';
    }
  }

  function polishRequiredNotes() {
    ['ReserversInformation','Payment'].forEach(function(id) {
      var section=document.getElementById(id);
      var heading=section && section.querySelector('.title.large');
      if(!heading)return;
      var hint=section.querySelector('.tc-lightup-required-note');
      if(!hint) {
        var candidates=section.querySelectorAll('.small.small_top_margin');
        for(var i=0;i<candidates.length;i++) {
          if(/Indicates a required field/.test(candidates[i].textContent||'')){hint=candidates[i];break;}
        }
      }
      if(!hint)return;
      var oldRow=hint.closest('.small_vertical_padding');
      hint.classList.add('tc-lightup-required-note');
      text(hint,'* Indicates a required field.');
      if(heading.nextElementSibling!==hint)heading.insertAdjacentElement('afterend',hint);
      if(oldRow && !oldRow.querySelector('input,select,textarea,button'))oldRow.remove();
    });
  }

  function writeNativeDonation(input, amount) {
    if (!input) return;
    var value = Number(amount).toFixed(2);
    if (input.value !== '' && parseAmount(input.value) === Number(value)) return;

    state.writingNative = true;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    state.writingNative = false;
  }

  function buildDonationCard() {
    var card = document.getElementById('tc-lightup-donation');
    if (card) return card;

    card = document.createElement('section');
    card.id = 'tc-lightup-donation';
    card.setAttribute('aria-labelledby', 'tc-lightup-donation-title');
    card.innerHTML = [
      '<h2 id="tc-lightup-donation-title" class="tc-lightup-step-heading">',
        '<span class="tc-lightup-step-number" aria-hidden="true">3</span>',
        '<span>Support the celebration</span>',
        '<span class="tc-lightup-step-optional">(Optional)</span>',
      '</h2>',
      '<p class="tc-lightup-donation__intro">Your RSVP is completely free. If you’d like to help make this community celebration possible, we’d be so grateful. No donation is needed to attend.</p>',
      '<div id="tc-lightup-donation-options">',
        '<div class="tc-lightup-donation__choices">',
          '<label class="tc-lightup-donation__choice"><input type="radio" name="tc_lightup_donation" value="0" checked><span><strong>No donation</strong><small>$0</small></span></label>',
          '<label class="tc-lightup-donation__choice"><input type="radio" name="tc_lightup_donation" value="18"><span><strong>Candle Sponsor</strong><small>$18</small></span></label>',
          '<label class="tc-lightup-donation__choice"><input type="radio" name="tc_lightup_donation" value="72"><span><strong>Celebration Supporter</strong><small>$72</small></span></label>',
          '<label class="tc-lightup-donation__choice"><input type="radio" name="tc_lightup_donation" value="180"><span><strong>Festival Friend</strong><small>$180</small></span></label>',
          '<label class="tc-lightup-donation__choice"><input type="radio" name="tc_lightup_donation" value="360"><span><strong>Community Leader</strong><small>$360</small></span></label>',
          '<label class="tc-lightup-donation__choice"><input type="radio" name="tc_lightup_donation" value="540"><span><strong>Light Bearer</strong><small>$540</small></span></label>',
          '<label class="tc-lightup-donation__choice"><input type="radio" name="tc_lightup_donation" value="1800"><span><strong>Event Sponsor</strong><small>$1,800</small></span></label>',
          '<label class="tc-lightup-donation__choice"><input type="radio" name="tc_lightup_donation" value="other"><span><strong>Other amount</strong><small>Choose an amount</small></span></label>',
        '</div>',
        '<div id="tc-lightup-custom-donation" hidden>',
          '<label for="tc-lightup-custom-amount">Other amount (CAD)</label>',
          '<div class="tc-lightup-amount-input"><span aria-hidden="true">$</span><input id="tc-lightup-custom-amount" type="number" min="0" step="0.01" inputmode="decimal" aria-label="Other donation amount in Canadian dollars"></div>',
          '<p id="tc-lightup-donation-error" hidden>Please enter an amount of $0 or more.</p>',
        '</div>',
      '</div>'
    ].join('');
    return card;
  }

  function placeDonationAndSurvey(card) {
    var secondary = document.getElementById('SecondaryFormItems');
    var summary = document.getElementById('Summary');
    if (!secondary || !summary) return;

    var contact = document.getElementById('ReserversInformation');
    var survey = document.getElementById('AdditionalInformation');
    var question = survey && survey.querySelector('#id_tran7609191-3');
    if (question) {
      survey.hidden = false;
      survey.removeAttribute('aria-hidden');
      survey.classList.remove('tc-lightup-survey-hidden');
      survey.classList.add('tc-lightup-survey');
      if (contact && contact.parentNode === survey.parentNode && contact.nextElementSibling !== survey) {
        contact.insertAdjacentElement('afterend', survey);
      }

      var label = question.querySelector('.form-label-left, .form-label-top');
      var choices = question.querySelector('.form-input, .form-input-wide');
      if (label && label.id && choices && !choices.hasAttribute('aria-labelledby')) {
        var prompt = label.querySelector('label:not(.label-message)');
        var message = label.querySelector('.label-message');
        choices.setAttribute('role', 'group');
        if (prompt) prompt.id = label.id + '-prompt';
        if (message) {
          message.id = label.id + '-message';
          choices.setAttribute('aria-describedby', message.id);
        }
        choices.setAttribute('aria-labelledby', prompt ? prompt.id : label.id);
      }
    }

    if (card.parentNode !== secondary) secondary.insertBefore(card, summary);
    var precedingSection = question ? survey : contact;
    if (precedingSection && precedingSection.nextElementSibling !== card) {
      precedingSection.insertAdjacentElement('afterend', card);
    }
  }

  function polishSummary() {
    var summary=document.getElementById('Summary');
    if(!summary)return;
    var rows=document.querySelectorAll('#performance_' + performanceId + '_reservations .reservation');
    var count=rows.length;
    var amount=state.amount;
    summary.classList.toggle('tc-lightup-summary-empty',!count);
    summary.classList.toggle('tc-lightup-free-summary',!amount);
    var review=document.getElementById('tc-lightup-guest-review');
    if(!review){
      review=document.createElement('div');review.id='tc-lightup-guest-review';review.setAttribute('aria-live','polite');
      summary.insertBefore(review,summary.firstChild);
    }
    var adults=0,children=0;
    Array.prototype.forEach.call(rows,function(row){if(/Child/.test(row.textContent))children++;else adults++;});
    text(review,count ? adults+' adult'+(adults===1?'':'s')+' · '+children+' child'+(children===1?'':'ren')+(amount>0?' · Optional donation $'+amount.toFixed(2):' · Free admission'):'');
    var title=summary.querySelector('.title.large');text(title,'Your reservation');
    text(document.querySelector('#Payment > .large_top_padding > .title .bold'), 'Payment');
    text(document.querySelector('#PaymentMethod option[value=""]'), 'Choose payment method');
    Array.prototype.forEach.call(document.querySelectorAll('#Totals > .clearfix > .float_left'), function (label) {
      if (/^Subtotal for Light Up/.test(label.textContent || '')) text(label, 'Admission:');
    });
    var buttons=document.getElementById('Buttons');
    if(buttons && summary.nextElementSibling!==buttons)buttons.parentNode.insertBefore(summary,buttons);
    var submit=document.getElementById('SubmitButton');
    if(submit)text(submit.querySelector('span')||submit,amount>0?'Confirm reservation and donation':'Confirm free reservation');
  }

  function updateDonationCard(card, nativeInput) {
    card.querySelector('#tc-lightup-donation-options').hidden = false;

    var selected = card.querySelector('input[name="tc_lightup_donation"][value="' + state.choice + '"]');
    if (!selected) {
      state.choice = 'other';
      selected = card.querySelector('input[name="tc_lightup_donation"][value="other"]');
    }
    if (selected) selected.checked = true;

    var customWrap = card.querySelector('#tc-lightup-custom-donation');
    var customInput = card.querySelector('#tc-lightup-custom-amount');
    customWrap.hidden = state.choice !== 'other';
    customInput.disabled = customWrap.hidden;
    if (customWrap.hidden) customInput.setCustomValidity('');


    writeNativeDonation(nativeInput, state.amount);
  }

  function refreshAfterInteraction() {
    window.setTimeout(run, 100);
    window.setTimeout(run, 400);
    window.setTimeout(run, 900);
  }

  function initDonation() {
    var nativeInput = document.getElementById('TotalDonation');
    var summary = document.getElementById('Summary');
    if (!nativeInput || !summary) return;

    if (!state.donationInitialized) {
      var existing = parseAmount(nativeInput.value);
      state.amount = existing;
      state.choice = Object.prototype.hasOwnProperty.call(donationChoices, String(existing)) ? String(existing) : 'other';
      state.donationInitialized = true;
    }

    var nativeRow = nativeInput.closest('.large_top_margin.medium_bottom_margin');
    if (nativeRow) nativeRow.classList.add('tc-lightup-native-donation-row');

    var card = buildDonationCard();
    if (!card.dataset.tcAmountInitialized) { card.dataset.tcAmountInitialized='true'; if(state.choice==='other') card.querySelector('#tc-lightup-custom-amount').value=Number(state.amount).toFixed(2); }
    placeDonationAndSurvey(card);
    card.hidden = false;
    updateDonationCard(card, nativeInput);
  }

  function handleChange(event) {
    var target = event.target;
    if (!target) return;
    refreshAfterInteraction();
    if (target.id === 'ReserversOptIn') {
      target.dataset.tcConsentTouched = 'true';
      return;
    }
    if (!target.matches('#tc-lightup-donation input[name="tc_lightup_donation"]')) return;

    state.choice = target.value;
    if (state.choice === 'other') {
      var custom = document.getElementById('tc-lightup-custom-amount');
      if (custom) {
        custom.value = Number(state.amount).toFixed(2);
        custom.setCustomValidity('');
        document.getElementById('tc-lightup-donation-error').hidden = true;
        document.getElementById('tc-lightup-custom-donation').hidden = false;
        custom.focus();
      }
    } else {
      state.amount = donationChoices[state.choice];
    }
    updateDonationCard(document.getElementById('tc-lightup-donation'), document.getElementById('TotalDonation'));
  }

  function handleInput(event) {
    var target = event.target;
    if (!target || target.id !== 'tc-lightup-custom-amount') return;

    state.choice = 'other';
    var valid = target.value !== '' && Number.isFinite(Number(target.value)) && Number(target.value) >= 0 && !target.validity.stepMismatch;
    target.setCustomValidity(valid ? '' : 'Please enter an amount of $0 or more.');
    document.getElementById('tc-lightup-donation-error').hidden = valid;
    if (valid) {
      state.amount = Number(target.value);
      writeNativeDonation(document.getElementById('TotalDonation'), state.amount);
    }
  }

  function handleSubmitClick(event) {
    if (!event.target.closest('#SubmitButton')) return;
    var custom=document.getElementById('tc-lightup-custom-amount');
    if(state.choice==='other' && custom && (custom.value==='' || !custom.checkValidity())){
      event.preventDefault();event.stopImmediatePropagation();
      custom.setCustomValidity('Please enter an amount of $0 or more.');custom.reportValidity();return;
    }
    run();refreshAfterInteraction();
  }

  function attachListeners() {
    if (state.listenersAttached) return;
    state.listenersAttached = true;
    document.addEventListener('change', handleChange);
    document.addEventListener('input', handleInput);
    document.addEventListener('click', handleSubmitClick, true);
  }

  function observeDynamicForm() {
    if (state.observer) {
      state.observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    }
  }

  function run() {
    state.scheduled = false;
    if (state.observer) state.observer.disconnect();
    try {
      if (isReceipt) {
        buildReceiptHero();
        return;
      }
      buildHero();
      polishGuestControls();
      polishReserverFields();
      polishRequiredNotes();
      polishConsentAndSurvey();
      initDonation();
      polishSummary();
    } finally {
      observeDynamicForm();
    }
  }

  function schedule() {
    if (state.scheduled) return;
    state.scheduled = true;
    window.setTimeout(run, 60);
  }

  function start() {
    ensureStyles();
    if (isReceiptPath) {
      var pageText = (document.title || '') + ' ' + ((document.body && document.body.textContent) || '');
      if (!/Light Up (?:the Tri-Cities|Maple Ridge)/i.test(pageText)) return;
      isReceipt = true;
      document.documentElement.classList.add('tc-lightup-2026', 'tc-lightup-receipt');
      run();
      return;
    }

    attachListeners();
    run();

    if (!state.observer) {
      state.observer = new MutationObserver(schedule);
      observeDynamicForm();
    }


    window.setTimeout(run, 400);
    window.setTimeout(run, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();


/*]]>*/

;
/* Original inline block: tc-chanukah-shabbat-script */

/*<![CDATA[*/
(function () {
  "use strict";

  var EVENT_PATH = "/tools/events/register_cdo/eventid/24379";
  if (!/^\/tools\/events\/register_cdo\/eventid\/24379(?:\/|$)/.test(location.pathname)) return;

  if (window.__tcChanukahShabbatV1) {
    window.__tcChanukahShabbatV1.refresh();
    return;
  }

  var existingDonation = document.getElementById("TotalDonation");
  var restoredAmount = existingDonation && existingDonation.value.trim();
  var keepRestoredAmount = restoredAmount !== "" && Number.isFinite(Number(restoredAmount)) && Number(restoredAmount) > 0;

  var state = {
    scheduled: false,
    writing: false,
    mode: keepRestoredAmount ? "custom" : "suggested",
    lastSuggested: -1,
    observer: null,
    refresh: refresh
  };
  window.__tcChanukahShabbatV1 = state;

  var rates = { "9829": 24, "9830": 15, "10680": 80, "10677": 0 };
  var names = {
    "9829": "Adults (12+)",
    "9830": "Children (ages 3–11)",
    "10680": "Adult group (up to 4)",
    "10677": "Children under 3"
  };

  function setText(element, value) {
    if (element && element.textContent !== value) element.textContent = value;
  }

  function money(value) {
    return "$" + Number(value).toFixed(2);
  }

  function cleanText(value) {
    return (value || "").toString().toLowerCase().replace(/\s+/g, " ").trim();
  }

  function setPageClass() {
    document.body.classList.add("tc-chanukah-shabbat");
    ["tc-shabbat-night-page-v5", "tc-shabbat-night-page-v4", "tc-shabbat-night-page-v3", "tc-shabbat-night-page-v2", "shabbat-dinner-page"].forEach(function (name) {
      document.body.classList.remove(name);
    });
  }

  function removeLegacyIntros() {
    ["tcShabbatIntro", "tcShabbatNightIntro", "tcShabbatNightIntroV3", "tcShabbatNightIntroV4", "tcShabbatNightIntroV5"].forEach(function (id) {
      var element = document.getElementById(id);
      if (element) element.remove();
    });
  }

  function ensureIntro() {
    var page = document.getElementById("RegisterSinglePage");
    if (!page || document.getElementById("tcChanukahShabbatIntro")) return;

    var intro = document.createElement("section");
    intro.id = "tcChanukahShabbatIntro";
    intro.setAttribute("aria-label", "Shabbat dinner invitation");
    intro.innerHTML =
      '<div class="tc-hero-main">' +
        '<div class="tc-hero-copy">' +
          '<div class="tc-kicker">Friday night at Chabad</div>' +
          '<h1>Chanukah<br>Shabbat</h1>' +
          '<div class="tc-copy">Join us for menorah lighting, Kabbalat Shabbat and dinner with the community. We’d love to see you there.</div>' +
        '</div>' +
        '<div class="tc-hero-art"><svg viewBox="0 0 280 280" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3"><path d="M140 210 L35 105" /><path d="M140 184 L61 105" /><path d="M140 158 L87 105" /><path d="M140 132 L113 105" /><path d="M140 132 L167 105" /><path d="M140 158 L193 105" /><path d="M140 184 L219 105" /><path d="M140 210 L245 105" /><path d="M35 105 V83" /><ellipse class="tc-flame" cx="35" cy="72" rx="3" ry="6" /><path d="M61 105 V83" /><ellipse class="tc-flame" cx="61" cy="72" rx="3" ry="6" /><path d="M87 105 V83" /><ellipse class="tc-flame" cx="87" cy="72" rx="3" ry="6" /><path d="M113 105 V83" /><ellipse class="tc-flame" cx="113" cy="72" rx="3" ry="6" /><path d="M167 105 V83" /><ellipse class="tc-flame" cx="167" cy="72" rx="3" ry="6" /><path d="M193 105 V83" /><ellipse class="tc-flame" cx="193" cy="72" rx="3" ry="6" /><path d="M219 105 V83" /><ellipse class="tc-flame" cx="219" cy="72" rx="3" ry="6" /><path d="M245 105 V83" /><ellipse class="tc-flame" cx="245" cy="72" rx="3" ry="6" /><path d="M140 242 V50 M110 245 H170" /><ellipse class="tc-flame" cx="140" cy="38" rx="3" ry="6" /></g></svg></div>' +
      '</div>' +
      '<div class="tc-detail-row">' +
        '<div class="tc-detail"><span class="tc-detail-label">When</span><span class="tc-detail-main">Friday, December 4, 2026<br>4:45 PM · Menorah lighting</span></div>' +
        '<div class="tc-detail"><span class="tc-detail-label">Where</span><span class="tc-detail-main">Tri-Cities Chabad · Coquitlam<br>Address shared upon RSVP</span></div>' +
        '<div class="tc-detail"><span class="tc-detail-label">Suggested contribution</span><span class="tc-detail-main">Adults (12+): $24<br>Children (3–11): $15<br>Under 3: Free</span></div>' +
      '</div>';
    page.prepend(intro);
  }

  function updateTicketSelector() {
    var select = document.getElementById("performance_32927_priceCategory");
    var quantity = document.getElementById("performance_32927_quantityOfAttendees");
    var help = document.querySelector("#Performances > .regular");

    setText(help, "Choose who’s coming.");

    if (select) {
      select.setAttribute("aria-label", "Guest type");
      setText(select.parentNode.querySelector("div"), "Guest type");
      Array.from(select.options).forEach(function (option) {
        if (!names[option.value]) return;
        setText(option, names[option.value] + " — " + (option.value === "10677" ? "Free" : money(rates[option.value]) + " suggested"));
      });
    }

    if (quantity) {
      quantity.setAttribute("aria-label", "Number of guests");
      setText(quantity.parentNode.querySelector("div"), "Number of guests");
    }
  }

  function updateReservationRows() {
    document.querySelectorAll("#RegisterBody .reservation").forEach(function (row, index) {
      setText(row.querySelector('[id$="_index"]'), String(index + 1));
      var category = row.querySelector(".g100, .float_right > .inline_block:not(.price-display)");
      if (category) {
        var value = category.textContent.trim();
        if (value.indexOf("Family") !== -1) setText(category, "Adult group (up to 4)");
        else if (value.indexOf("Children") !== -1 && value.indexOf("under") === -1) setText(category, "Children (ages 3–11)");
        else if (value.indexOf("Toddlers") !== -1) setText(category, "Children under 3");
      }

      var inputs = row.querySelectorAll('input.co_form_input, input[type="text"]');
      if (inputs[0]) {
        inputs[0].placeholder = "First name";
        inputs[0].setAttribute("aria-label", "Attendee first name");
      }
      if (inputs[1]) {
        inputs[1].placeholder = "Last name";
        inputs[1].setAttribute("aria-label", "Attendee last name");
      }
    });
  }

  function updateSponsorshipLabels() {
    ["$36 · Challah for the table", "$72 · Wine for the table", "$180 · Help set the Shabbat table", "$360 · Help host the dinner", "$1,800 · Sponsor the evening"].forEach(function (label, index) {
      setText(document.querySelector("#label_input_33_" + index + " span"), label);
    });

    Array.from(document.querySelectorAll("#AdditionalInformation label")).forEach(function (label) {
      if (label.textContent.trim() === "Sponsorship Opportunities") setText(label, "Add a sponsorship");
    });
  }

  function suggestedContribution() {
    var regular = 0;
    var groupMembers = 0;
    document.querySelectorAll("#performance_32927_reservations .reservation").forEach(function (row) {
      var category = row.querySelector(".g100, .float_right > .inline_block:not(.price-display)");
      var name = category ? category.textContent : "";
      if (name.indexOf("Family") !== -1 || name.indexOf("Adult group") !== -1) groupMembers += 1;
      else if (name.indexOf("Adults") !== -1) regular += 24;
      else if (name.indexOf("Children") !== -1 && name.indexOf("under") === -1) regular += 15;
    });
    if (groupMembers) regular += 80 + Math.max(0, groupMembers - 4) * 20;
    return regular;
  }

  function writeAmount(input, value) {
    var next = Number(value).toFixed(2);
    if (input.value === next) return;
    state.writing = true;
    input.value = next;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    state.writing = false;
  }

  function ensureContributionChoice() {
    var input = document.getElementById("TotalDonation");
    var summary = document.getElementById("Summary");
    if (!input || !summary) return null;

    var card = document.getElementById("tcContributionChoice");
    if (card) return input;

    var nativeRow = input.closest(".large_top_margin.medium_bottom_margin");
    if (nativeRow) nativeRow.classList.add("tc-native-donation-row");

    card = document.createElement("div");
    card.id = "tcContributionChoice";
    card.innerHTML =
      '<p>Your contribution helps cover dinner and welcome everyone to the table.</p>' +
      '<label class="tc-contribution-option"><input type="radio" name="tc_contribution_choice" value="suggested" checked><span><strong id="tcSuggestedAmountLabel"></strong><small>Based on the guests joining you.</small></span></label>' +
      '<label class="tc-contribution-option"><input type="radio" name="tc_contribution_choice" value="helping"><span><strong id="tcHelpingAmountLabel"></strong><small>Includes $36 to help welcome another family.</small></span></label>' +
      '<label class="tc-contribution-option"><input type="radio" name="tc_contribution_choice" value="custom"><span><strong>Choose your own amount</strong><small>Give more or less—whatever works for your family.</small></span></label>' +
      '<div id="tcCustomContributionWrap" hidden><label for="tcCustomAmount">Your contribution amount (CAD)</label><div class="tc-amount-input"><span aria-hidden="true">$</span><input id="tcCustomAmount" type="number" min="0" step="0.01" inputmode="decimal" aria-label="Your contribution amount" class="co_form_input"></div><div id="tcContributionError" hidden>Please enter an amount of $0 or more.</div></div>' +
      '<p id="tcContributionReassurance">Everyone is welcome—no explanation needed. You can enter $0.</p>';

    var heading = summary.querySelector(".title.large");
    if (heading) heading.insertAdjacentElement("afterend", card);
    else summary.prepend(card);

    card.querySelector('input[value="' + state.mode + '"]').checked = true;
    var custom = card.querySelector("#tcCustomAmount");
    custom.value = input.value;

    card.querySelectorAll('input[type="radio"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        state.mode = radio.value;
        syncContribution();
        if (state.mode === "custom") {
          custom.value = input.value;
          custom.setCustomValidity("");
          card.querySelector("#tcContributionError").hidden = true;
          custom.focus();
        }
      });
    });

    custom.addEventListener("input", function () {
      if (state.writing) return;
      state.mode = "custom";
      var customRadio = card.querySelector('input[value="custom"]');
      if (customRadio) customRadio.checked = true;
      var valid = custom.value !== "" && Number.isFinite(Number(custom.value)) && Number(custom.value) >= 0;
      custom.setCustomValidity(valid ? "" : "Please enter an amount of $0 or more.");
      card.querySelector("#tcContributionError").hidden = valid;
      if (valid) writeAmount(input, Number(custom.value));
    });

    var extra = document.getElementById("AdditionalInformation");
    if (extra) {
      var details = document.createElement("details");
      details.id = "tcMoreSponsorship";
      var toggle = document.createElement("summary");
      toggle.textContent = "Help make this evening and future events possible";
      details.appendChild(toggle);
      card.appendChild(details);
      details.appendChild(extra);
      if (extra.querySelector('input[type="checkbox"]:checked')) details.open = true;
      var description = extra.querySelector(".form-html");
      setText(description, "Help cover the challah, wine and dinner, and make future community gatherings possible. Any amount selected below is added to your contribution.");
    }

    document.addEventListener("click", function (event) {
      if (event.target.closest("#SubmitButton") && state.mode === "custom" && !custom.checkValidity()) {
        event.preventDefault();
        event.stopImmediatePropagation();
        custom.reportValidity();
      }
    }, true);

    return input;
  }

  function syncContribution() {
    var input = ensureContributionChoice();
    if (!input) return;
    var amount = suggestedContribution();
    var customWrap = document.getElementById("tcCustomContributionWrap");
    var error = document.getElementById("tcContributionError");

    setText(document.getElementById("tcSuggestedAmountLabel"), "Suggested contribution — " + money(amount));
    setText(document.getElementById("tcHelpingAmountLabel"), "Help another family join — " + money(amount + 36) + " total");
    if (customWrap) customWrap.hidden = state.mode !== "custom";

    if (state.mode === "suggested" || state.mode === "helping") {
      input.setCustomValidity("");
      if (error) error.hidden = true;
      writeAmount(input, amount + (state.mode === "helping" ? 36 : 0));
    } else if (state.lastSuggested === -1 && input.value === "") {
      writeAmount(input, amount);
    }
    state.lastSuggested = amount;
  }

  function updateTotals() {
    document.querySelectorAll("#Totals > .clearfix").forEach(function (row) {
      var label = row.querySelector(".float_left");
      if (!label) return;
      var value = label.textContent.trim();
      if (value.indexOf("Subtotal for Chanukah Shabbat Experience") === 0) row.style.setProperty("display", "none", "important");
      else if (value.indexOf("Subtotal for Additional Information") === 0) setText(label, "Optional sponsorship:");
      else if (value.indexOf("Donation:") === 0) setText(label, "Your contribution:");
      else if (value.indexOf("Total:") === 0) setText(label, "Total contribution:");
    });
    setText(document.querySelector("#SubmitButton span"), "Reserve my seats");
  }

  function selectedPaymentText() {
    var payment = document.getElementById("Payment");
    if (!payment) return "";
    var select = payment.querySelector("select");
    if (select && select.options[select.selectedIndex]) return cleanText(select.options[select.selectedIndex].text + " " + select.value);
    var checked = payment.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked');
    if (!checked) return "";
    var wrapper = checked.closest("label, .form-radio-item, .form-checkbox-item, .payment-option, .payment_method, .clearfix, .form-line");
    return cleanText([checked.value, checked.name, checked.id, wrapper ? wrapper.innerText : ""].join(" "));
  }

  function updateBankTransfer() {
    var payment = document.getElementById("Payment");
    if (!payment) return;
    payment.querySelectorAll("div, p, span, table, tr, td").forEach(function (element) {
      if (element.id === "tcBankTransferInfo" || element.closest("#tcBankTransferInfo") || element.querySelector("input, select, textarea, button")) return;
      var value = cleanText(element.innerText);
      if (value.indexOf("for e-transfer send") !== -1 || value.indexOf("for etransfer send") !== -1) element.classList.add("tc-hide-original-transfer-note");
    });

    var box = document.getElementById("tcBankTransferInfo");
    if (!box) {
      box = document.createElement("div");
      box.id = "tcBankTransferInfo";
      box.innerHTML = 'Please send your e-transfer to <strong>info@jewishtricities.com</strong><br>In the memo, please write <strong>Shabbat Dinner</strong> and your name.';
      payment.appendChild(box);
    }

    var selected = selectedPaymentText();
    var isTransfer = selected.indexOf("bank transfer") !== -1 || selected.indexOf("e-transfer") !== -1 || selected.indexOf("etransfer") !== -1 || selected.indexOf("interac") !== -1;
    box.style.setProperty("display", isTransfer ? "block" : "none", "important");

    if (!payment.dataset.tcChanukahPaymentListener) {
      payment.dataset.tcChanukahPaymentListener = "yes";
      payment.addEventListener("change", schedule);
      payment.addEventListener("click", schedule);
    }
  }

  function refresh() {
    state.scheduled = false;
    if (!document.body || location.pathname.indexOf(EVENT_PATH) === -1) return;
    setPageClass();
    removeLegacyIntros();
    ensureIntro();
    updateTicketSelector();
    updateReservationRows();
    updateSponsorshipLabels();
    syncContribution();
    updateTotals();
    updateBankTransfer();
  }

  function schedule() {
    if (state.scheduled) return;
    state.scheduled = true;
    setTimeout(refresh, 0);
  }

  function start() {
    refresh();
    var registrationBody = document.getElementById("RegisterBody");
    if (registrationBody && !state.observer) {
      state.observer = new MutationObserver(schedule);
      state.observer.observe(registrationBody, { childList: true, subtree: true });
      registrationBody.addEventListener("change", schedule);
      registrationBody.addEventListener("click", schedule);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/*]]>*/

;
/* Original inline block: tc-lightup-form-ease-script */

/*<![CDATA[*/
(function(){
  'use strict';
  if(!/^\/tools\/events\/register_cdo\/eventid\/(24229|24377)(?:\/|$)/i.test(location.pathname))return;
  function start(){
    var root=document.getElementById('RegisterBody');
    var guests=document.getElementById('Performances');
    if(!root||!guests||document.getElementById('tc-lightup-form-route'))return;
    var route=document.createElement('nav');
    route.id='tc-lightup-form-route';
    route.setAttribute('aria-label','Registration sections');
    route.innerHTML='<a href="#Performances"><span class="tc-lightup-route-number" aria-hidden="true">1</span><span>Guests</span></a><a href="#ReserversInformation"><span class="tc-lightup-route-number" aria-hidden="true">2</span><span>Your details</span></a><a href="#tc-lightup-donation"><span class="tc-lightup-route-number" aria-hidden="true">3</span><span>Optional donation</span></a>';
    guests.parentNode.insertBefore(route,guests);
    route.addEventListener('click',function(event){
      var link=event.target.closest('a');
      if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      var section=document.getElementById(link.getAttribute('href').slice(1));
      if(!section)return;
      event.preventDefault();
      event.stopPropagation();
      var title=section.querySelector('.title.large,h2');
      if(title)title.setAttribute('tabindex','-1');
      window.setTimeout(function(){
        if(title)title.focus({preventScroll:true});
        section.scrollIntoView({block:'start',behavior:'instant'});
      },0);
    });
    var email=document.getElementById('ReserversEmailAddress');
    var phone=document.getElementById('ReserversPhone');
    if(email){email.setAttribute('inputmode','email');email.setAttribute('autocapitalize','none');email.setAttribute('spellcheck','false');}
    if(phone)phone.setAttribute('inputmode','tel');
    ['ReserversFirstName','ReserversLastName','ReserversBillingCity','ReserversBillingState'].forEach(function(id){var input=document.getElementById(id);if(input)input.setAttribute('autocapitalize','words');});
    if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var pending=Array.prototype.slice.call(document.querySelectorAll('#tc-lightup-hero .tc-lightup-event-program,#Performances,#ReserversInformation,#tc-lightup-donation,#Payment'));
    var remaining=pending.length;
    var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){
      if(!entry.isIntersecting)return;
      if(!entry.target.contains(document.activeElement))entry.target.classList.add('tc-lightup-scroll-arrived');
      observer.unobserve(entry.target);
      remaining--;
      if(!remaining)observer.disconnect();
    });},{threshold:0,rootMargin:'0px 0px -24px 0px'});
    pending.forEach(function(section){observer.observe(section);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.setTimeout(start,1200);
})();
/*]]>*/
