/* Presentation for ChabadOne event 24537. Native controls and validation own the booking. */
(function () {
  'use strict';

  const route = location.pathname.match(/^\/tools\/events\/register_cdo\/eventid\/(\d+)(?:\/|$)/i);
  const eventId = route ? route[1] : /^\/tools\/events\/register\.asp$/i.test(location.pathname)
    ? new URLSearchParams(location.search).get('eventid') : null;
  const receiptRoute = /^\/tools\/events\/register_cdo\/code\//i.test(location.pathname);
  if (eventId !== '24537' && !receiptRoute) return;

  const brisketPhoto = 'https://rabbi-rgb.github.io/tricities-css/sm27-brisket-plate.jpg';
  const guestField = 'input[id^="reservation_res"][id$="_firstName"]';
  const donationField = '#TotalDonation[name="donation"]';
  const states = new WeakMap();
  const number = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 2 });
  const dollars = amount => '$' + number.format(amount);
  const shown = el => el && !el.disabled && el.getClientRects().length > 0;

  function text(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }

  function attribute(el, name, value) {
    if (el && el.getAttribute(name) !== value) el.setAttribute(name, value);
  }

  function guests(page) {
    return Array.from(page.querySelectorAll(guestField)).filter(shown);
  }

  function nativeRow(field) {
    return field?.closest('.small_vertical_padding') || null;
  }

  function rowLabel(field, caption) {
    if (!field) return;
    const row = nativeRow(field);
    const label = row?.querySelector(':scope > .label');
    row?.classList.toggle('sm27-field-row', true);
    if (caption) text(label, caption);
    if (label && field.id) {
      label.id = field.id + '-sm27-label';
      attribute(field, 'aria-labelledby', label.id);
    }
    if (row?.classList.contains('required')) attribute(field, 'aria-required', 'true');
  }

  function hero(page, performances) {
    if (page.querySelector('#tcSm27Intro')) return;
    const section = document.createElement('section');
    section.id = 'tcSm27Intro';
    section.setAttribute('aria-labelledby', 'tcSm27Title');
    section.innerHTML = `<div class="tc-sm27-hero">
      <div class="tc-sm27-copy">
        <p class="tc-sm27-kicker">The Chevra · Men’s Event</p><span class="sm27-bh" lang="he" dir="rtl">ב״ה</span>
        <h1 id="tcSm27Title">Smoked Meat <em>Winter Social</em></h1>
        <p class="sm27-when">Thursday, January 7, 2027 · 7 PM · Coquitlam</p>
        <p class="sm27-suggested">Suggested contribution · $25 CAD per guest</p>
        <a class="tc-sm27-cta" href="#Performances">Reserve your spot</a>
        <p class="tc-sm27-lede">Men of the Tri-Cities, come hungry. Join us for smoked meat, Scotch, and good company.</p>
      </div>
      <div class="tc-sm27-media"><img alt="Sliced smoked brisket with pickles on a dark plate"></div>
    </div>`;
    section.querySelector('img').src = brisketPhoto;
    page.querySelector('#ICalDownload')?.classList.toggle('sm27-hidden', true);
    performances.tabIndex = -1;
    section.querySelector('.tc-sm27-cta').addEventListener('click', () => {
      performances.focus({ preventScroll: true });
    });
    page.prepend(section);
    const footer = [...document.querySelectorAll('.footer3 b')].find(node => node.textContent.includes('604-787-5667') && !node.children.length);
    if (footer) {
      const [before, after] = footer.textContent.split('604-787-5667');
      const phone = document.createElement('a');
      phone.href = 'tel:+16047875667';
      phone.textContent = '604-787-5667';
      footer.replaceChildren(before, phone, after || '');
    }
    page.classList.add('sm27-cleanup');
    document.body.classList.add('tc-sm27-event', 'sm27-cleanup-page');
  }

  function labelGuestField(field, caption) {
    if (!field) return;
    if (!field.previousElementSibling?.classList.contains('sm27-guest-label')) {
      const label = document.createElement('label');
      label.className = 'sm27-guest-label';
      label.htmlFor = field.id;
      label.textContent = caption + ' *';
      field.before(label);
    }
    field.parentElement.classList.toggle('sm27-guest-field', true);
    if (field.defaultValue?.trim().toLowerCase() === caption.toLowerCase()) {
      const placeholderValue = field.defaultValue;
      if (field.value === placeholderValue) field.value = '';
      field.defaultValue = '';
    }
    if (field.hasAttribute('placeholder')) field.removeAttribute('placeholder');
    attribute(field, 'aria-required', 'true');
  }

  function updateGuests(page, inputs) {
    const section = page.querySelector('#Performances');
    text(section.querySelector(':scope > .title > .bold'), 'Your info');
    const help = section.querySelector(':scope > .regular');
    if (help) help.classList.toggle('sm27-hidden', inputs.length > 0);
    text(help, 'Just you, or bringing someone along?');
    const category = page.querySelector('#performance_33226_priceCategory');
    const eligibleCategories = category ? [...category.options].filter(option => !option.disabled && option.value) : [];
    const hasOneAdult = category && !category.disabled && eligibleCategories.length === 1
      && eligibleCategories[0].textContent.trim() === 'Adult'
      && category.value === eligibleCategories[0].value;
    const categoryControl = category?.closest('.inline_block');
    // Keep the native select enabled and in the DOM for ChabadOne's add-guest handler.
    if (categoryControl && hasOneAdult) {
      categoryControl.classList.toggle('sm27-category-hidden', true);
      attribute(categoryControl, 'aria-hidden', 'true');
      if (category.tabIndex !== -1) category.tabIndex = -1;
    } else if (categoryControl?.classList.contains('sm27-category-hidden')) {
      categoryControl.classList.remove('sm27-category-hidden');
      categoryControl.removeAttribute('aria-hidden');
      category.removeAttribute('tabindex');
    }
    const reservationList = page.querySelector('#performance_33226_reservations');
    if (reservationList) reservationList.classList.toggle('sm27-single-category', Boolean(hasOneAdult));

    const quantity = page.querySelector('#performance_33226_quantityOfAttendees');
    if (quantity) {
      text(quantity.previousElementSibling, 'Number of guests');
      attribute(quantity, 'aria-label', 'Number of guests');
    }
    const addButton = page.querySelector('#performance_33226_addAttendeeButton');
    text(addButton?.querySelector('span') || addButton, inputs.length ? 'Add guests' : 'Continue to guest details');
    const more = page.querySelector('#performance_33226_additionalsToggle .toggle_message');
    if (more && !more.classList.contains('sm27-more')) {
      more.classList.add('sm27-more');
      more.setAttribute('role', 'button');
      more.tabIndex = 0;
      more.replaceChildren('Add another guest');
      more.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          more.click();
        }
      });
    }

    inputs.forEach((first, i) => {
      const guest = first.closest('.reservation');
      if (!guest) return;
      const last = guest.querySelector('input[id$="_lastName"]');
      const index = guest.querySelector('[id$="_index"]');
      const remove = guest.querySelector('button.remove_reservation');
      const firstGroup = first.parentElement;
      let details = firstGroup === guest ? guest : firstGroup.parentElement;
      while (last && !details.contains(last) && details !== guest) details = details.parentElement;
      guest.classList.toggle('sm27-reservation', true);
      for (let branch = details; branch !== guest; branch = branch.parentElement) {
        branch.classList.toggle('sm27-name-path', true);
      }
      details.classList.toggle('sm27-guest-row', true);
      const categoryLabel = [...guest.querySelectorAll('.g100')].find(el => el.textContent.trim() === 'Adult' && !el.querySelector('input,select,button'));
      categoryLabel?.classList.toggle('sm27-hidden', eligibleCategories.length === 1 && eligibleCategories[0].textContent.trim() === 'Adult');
      const price = guest.querySelector('.price-display');
      if (price) price.classList.toggle('sm27-hidden', /^Free$/i.test(price.textContent.trim()));
      if (index) {
        const [existing, ...duplicates] = guest.querySelectorAll('.sm27-guest-title');
        const heading = existing || document.createElement('div');
        if (!existing) heading.className = 'sm27-guest-title';
        if (heading.parentElement !== details) details.prepend(heading);
        for (const duplicate of duplicates) duplicate.remove();
        index.classList.toggle('sm27-hidden', true);
        text(heading, i === 0 ? 'Your name' : 'Guest ' + (i + 1));
      }
      labelGuestField(first, 'First name');
      labelGuestField(last, 'Last name');
      if (remove) {
        const wrapper = remove.parentElement;
        const dedicated = wrapper.children.length === 1;
        remove.classList.toggle('sm27-hidden', i === 0);
        if (dedicated) {
          wrapper.classList.toggle('sm27-remove-wrap', true);
          wrapper.classList.toggle('sm27-hidden', i === 0);
        }
        attribute(remove, 'aria-label', 'Remove guest ' + (i + 1));
        text(remove, 'Remove guest');
      }
    });
  }

  function validAmount(value) {
    return /^\d+(?:\.\d{0,2})?$|^\.\d{1,2}$/.test(value.trim()) && Number.isFinite(Number(value));
  }

  function sameAmount(value, expected) {
    return expected !== null && value.trim() !== '' && Number(value) === Number(expected);
  }

  function choose(state, field, amount) {
    state.last = String(amount);
    field.value = state.last;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function updateGift(page, state, count) {
    const field = page.querySelector(donationField);
    let group = page.querySelector('#tcSm27GiftChoices');
    if (!shown(field)) {
      if (group && !group.hidden) group.hidden = true;
      return;
    }

    const row = field.parentElement.parentElement;
    if (!group || group.nextElementSibling !== row) {
      if (group) group.remove();
      group = document.createElement('div');
      group.id = 'tcSm27GiftChoices';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-labelledby', 'sm27ContribTitle');
      group.innerHTML = `<h2 id="sm27ContribTitle">Contribution</h2>
        <p class="sm27-amount-summary" aria-live="polite" aria-atomic="true"><span class="sm27-total-value"></span> <span class="sm27-total-currency">CAD</span></p>
        <p class="sm27-amount-detail"></p>
        <div class="sm27-sponsorship">
          <div class="sm27-sponsorship-head">
            <h3>Help make this evening possible <span>Optional</span></h3>
            <button type="button" id="sm27ChangeAmount" aria-expanded="false" aria-controls="sm27SponsorshipOptions sm27AmountEntry">See options</button>
          </div>
          <p>The full cost of evenings like this is made possible by our community sponsors. Please consider becoming a sponsor.</p>
          <div id="sm27SponsorshipOptions" class="sm27-amount-actions" hidden>
            <button type="button" data-sm27-rate="36" aria-pressed="false">$36 per guest</button>
            <button type="button" data-sm27-rate="50" aria-pressed="false">$50 per guest</button>
            <button type="button" id="sm27UseSuggested" hidden>Use $25 per guest</button>
          </div>
        </div>`;
      row.before(group);
      row.classList.add('sm27-donation-row');
      if (!row.id) row.id = 'sm27AmountEntry';
      attribute(group.querySelector('#sm27ChangeAmount'), 'aria-controls', 'sm27SponsorshipOptions ' + row.id);
      const label = row.querySelector(':scope > .label');
      if (label) {
        label.id = 'sm27CustomTotalLabel';
        text(label, 'Or enter your own total');
        attribute(field, 'aria-labelledby', label.id);
      } else {
        attribute(field, 'aria-label', 'Total contribution in Canadian dollars');
      }
      for (const child of field.parentElement.children) {
        if (child !== field && /thank you/i.test(child.textContent)) child.classList.add('sm27-hidden');
      }
    }
    if (group.hidden) group.hidden = false;

    if (!state.didDefault) {
      state.didDefault = true;
      if (field.value.trim() === '') {
        state.rate = 25;
        choose(state, field, 25 * count);
      }
    }
    if (state.rate !== null && sameAmount(field.value, state.last)) {
      const amount = state.rate * count;
      if (String(amount) !== state.last) choose(state, field, amount);
    } else if (!sameAmount(field.value, state.last)) {
      state.rate = null;
      state.last = null;
    }

    const guestText = count + (count === 1 ? ' guest' : ' guests');
    const amountIsValid = validAmount(field.value);
    const amount = amountIsValid ? Number(field.value) : null;
    const editing = Boolean(state.editGift);
    text(group.querySelector('.sm27-total-value'), amount === null ? 'Enter a total contribution.' : dollars(amount) + ' total');
    group.querySelector('.sm27-total-currency').toggleAttribute('hidden', amount === null);
    text(group.querySelector('.sm27-amount-detail'), state.rate === 25 && count === 1
      ? 'Suggested amount for one guest'
      : state.rate !== null ? guestText + ' at ' + dollars(state.rate) + ' each' : 'For ' + guestText);
    const change = group.querySelector('#sm27ChangeAmount');
    text(change, editing ? 'Hide options' : 'See options');
    attribute(change, 'aria-label', editing ? 'Hide sponsorship options' : 'See sponsorship options');
    const options = group.querySelector('#sm27SponsorshipOptions');
    options.toggleAttribute('hidden', !editing);
    for (const preset of options.querySelectorAll('[data-sm27-rate]')) {
      attribute(preset, 'aria-pressed', String(state.rate === Number(preset.dataset.sm27Rate)));
    }
    attribute(change, 'aria-expanded', String(editing));
    group.querySelector('#sm27UseSuggested').toggleAttribute('hidden', !editing || state.rate === 25);
    row.classList.toggle('sm27-active-custom', editing);
    row.toggleAttribute('inert', !editing);
  }

  function updateContact(page, firstGuest, state) {
    const contact = page.querySelector('#ReserversInformation');
    if (!contact) return;
    const title = contact.querySelector('.title');
    text(title?.querySelector('.bold'), 'Your info');
    const contribution = page.querySelector('#Summary');
    if (contribution && contribution.parentElement === contact.parentElement) {
      if (!(contact.compareDocumentPosition(contribution) & Node.DOCUMENT_POSITION_FOLLOWING)) contribution.before(contact);
      contact.classList.toggle('sm27-info-continuation', true);
      title?.classList.toggle('sm27-hidden', true);
    }
    const fields = {
      ReserversFirstName: 'First name', ReserversLastName: 'Last name', ReserversEmailAddress: 'Email',
      ReserversBillingAddress1: 'Billing address', ReserversBillingCity: 'City',
      ReserversBillingState: 'Province / state', ReserversBillingPostCode: 'Postal code',
      ReserversCountry: 'Country', ReserversPhone: 'Phone number'
    };
    nativeRow(contact.querySelector('#ReserversFirstName'))?.parentElement.classList.toggle('sm27-contact-grid', true);
    const country = contact.querySelector('#ReserversCountry');
    if (shown(country) && !state.initialCountries.has(country)) {
      state.initialCountries.add(country);
      const canada = [...country.options].find(option => !option.disabled && option.text.trim() === 'Canada');
      if (!country.value && canada) {
        country.value = canada.value;
        country.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    if (country?.selectedOptions[0]?.textContent.trim() === 'Canada') {
      const province = nativeRow(contact.querySelector('#ReserversBillingState'));
      fields.ReserversBillingState = province?.classList.contains('required') ? 'Province' : 'Province (optional)';
    }
    for (const [id, label] of Object.entries(fields)) rowLabel(contact.querySelector('#' + id), label);
    const titleRow = nativeRow(contact.querySelector('#ReserversTitle'));
    if (titleRow && !titleRow.classList.contains('required') && !titleRow.querySelector('select').required) {
      titleRow.classList.toggle('sm27-hidden', true);
    }
    const email = contact.querySelector('#ReserversEmailAddress');
    const emailRow = nativeRow(email);
    const phoneRow = nativeRow(contact.querySelector('#ReserversPhone'));
    if (emailRow && phoneRow?.parentElement === emailRow.parentElement && emailRow.nextElementSibling !== phoneRow) {
      emailRow.after(phoneRow);
    }
    const help = email?.parentElement.querySelector('.small .g240 > div');
    if (help) {
      help.id = 'sm27EmailHelp';
      text(help, 'We’ll send your confirmation here.');
      attribute(email, 'aria-describedby', help.id);
    }
    const contactNames = ['ReserversFirstName','ReserversLastName'].map(id => contact.querySelector('#' + id));
    const [given, family] = contactNames;
    if (firstGuest && given && family) {
      const lastGuest = firstGuest.closest('.reservation')?.querySelector('input[id$="_lastName"]');
      let disclosure = contact.querySelector('#sm27DifferentName');
      if (!disclosure) {
        disclosure = document.createElement('button');
        disclosure.type = 'button';
        disclosure.id = 'sm27DifferentName';
        nativeRow(given)?.before(disclosure);
      }
      const different = state.showContactNames || [firstGuest,lastGuest].some((attendee,i) =>
        contactNames[i].value.trim() && contactNames[i].value !== attendee?.value);
      text(disclosure, different ? 'Use the first guest’s name for the booking' : 'Use a different name for the booking');
      attribute(disclosure, 'aria-expanded', String(different));
      for (const field of contactNames) nativeRow(field)?.classList.toggle('sm27-linked-name', !different);
    }
    const optIn = page.querySelector('#ReserversOptIn');
    if (optIn && !state.initialOptIns.has(optIn)) {
      state.initialOptIns.add(optIn);
      optIn.defaultChecked = false;
    }
    const wantsUpdates = state.optInChoice === true;
    if (optIn && optIn.checked !== wantsUpdates) optIn.checked = wantsUpdates;
    const optInRow = nativeRow(optIn);
    const buttons = page.querySelector('#Buttons');
    if (optInRow && buttons && optInRow.parentElement !== buttons) {
      optInRow.classList.toggle('sm27-newsletter', true);
      optInRow.querySelector('.sm27-newsletter-title')?.remove();
      const label = optIn.labels?.[0];
      if (label && !label.contains(optIn)) text(label, 'Email me updates from Tri-Cities Chabad (optional)');
      buttons.prepend(optInRow);
    }
  }

  function prefillBookingNames(page, firstGuest, state) {
    if (!firstGuest) return;
    const lastGuest = firstGuest.closest('.reservation')?.querySelector('input[id$="_lastName"]');
    for (const [id, attendee] of [['ReserversFirstName', firstGuest], ['ReserversLastName', lastGuest]]) {
      const contact = page.querySelector('#' + id);
      if (!attendee || !contact || state.showContactNames || state.editedBookingNames.has(id)) continue;
      const lastCopy = state.bookingNameCopies.get(contact);
      if (contact.value.trim() && contact.value !== lastCopy) continue;
      if (contact.value === attendee.value) continue;
      state.bookingNameCopies.set(contact, attendee.value);
      contact.value = attendee.value;
      contact.dispatchEvent(new Event('input', { bubbles: true }));
      contact.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function updatePayment(page) {
    const payment = page.querySelector('#Payment');
    const method = payment?.querySelector('#PaymentMethod');
    if (!method) return;
    text(payment.querySelector('.title > .bold'), 'Payment');
    rowLabel(method, 'Payment method');
    const options = [...method.options].filter(option => !option.disabled && option.value);
    const methodRow = nativeRow(method);
    if (methodRow && options.length === 2 && options.some(option => option.value === 'Bank Transfer') && options.some(option => option.value === 'Credit Card')) {
      let picker = payment.querySelector('#sm27PaymentChoices');
      if (!picker) {
        picker = document.createElement('div');
        picker.id = 'sm27PaymentChoices';
        picker.setAttribute('role','group');
        picker.setAttribute('aria-label','Payment method');
        picker.innerHTML = '<button type="button" data-method="Credit Card">Credit card</button><button type="button" data-method="Bank Transfer">E-transfer</button><p>Payment is handled by ChabadOne.</p>';
        methodRow.before(picker);
        methodRow.classList.toggle('sm27-payment-native', true);
        method.tabIndex = -1;
      }
      const hidePicker = methodRow.hidden || methodRow.style.display === 'none' || method.disabled;
      picker.toggleAttribute('hidden', hidePicker);
      for (const choice of picker.querySelectorAll('button')) attribute(choice,'aria-pressed',String(choice.dataset.method === method.value));
    }
    const bank = [...method.options].find(option => option.value === 'Bank Transfer');
    if (bank) text(bank, 'E-transfer');
    const nativeNote = payment.querySelector('.small_bottom_padding.regular');
    let transfer = payment.querySelector('#sm27Transfer');
    if (!transfer && nativeNote) {
      const email = nativeNote.textContent.match(/E-Transfer\s+send\s+to\s+([\w.+-]+@[\w.-]+\.[a-z]{2,})/i)?.[1];
      if (email) {
        transfer = document.createElement('p');
        transfer.id = 'sm27Transfer';
        transfer.append('Send your e-transfer to ');
        const link = document.createElement('a');
        link.href = 'mailto:' + email;
        link.textContent = email;
        transfer.append(link, '.');
        nativeRow(method)?.after(transfer);
        nativeNote.classList.add('sm27-hidden');
      }
    }
    const hideTransfer = method.value !== 'Bank Transfer';
    if (transfer && transfer.hidden !== hideTransfer) transfer.hidden = hideTransfer;

    const paymentLabels = {
      PaymentCreditCardType: 'Credit card type', PaymentCreditCardNumber: 'Card number',
      PaymentCardExpirationMonth: 'Expiration date', PaymentCardCode: 'Security code',
      PaymentComments: 'Comments'
    };
    for (const [id, label] of Object.entries(paymentLabels)) rowLabel(payment.querySelector('#' + id), label);
    attribute(payment.querySelector('#PaymentCardExpirationMonth'), 'aria-label', 'Expiration month');
    attribute(payment.querySelector('#PaymentCardExpirationYear'), 'aria-label', 'Expiration year');
    const month = payment.querySelector('#PaymentCardExpirationMonth');
    if (month?.hasAttribute('aria-labelledby')) month.removeAttribute('aria-labelledby');
  }

  function updateOrder(page, guestCount) {
    const button = page.querySelector('#SubmitButton');
    if (!button) return;
    text(button.querySelector('span') || button, 'Complete reservation');
    const separator = page.querySelector('#Summary > .clearfix.separator');
    if (separator && !separator.textContent.trim() && !separator.querySelector('a,button,input,select')) {
      separator.classList.toggle('sm27-hidden', true);
    }
    const totals = page.querySelector('#Totals');
    const subtotal = totals?.firstElementChild;
    if (subtotal) {
      const label = subtotal.querySelector('.float_left')?.textContent.trim();
      const amount = subtotal.querySelector('.float_right')?.textContent.replace(/[^\d.]/g, '');
      subtotal.classList.toggle('sm27-hidden', Boolean(label?.startsWith('Subtotal') && amount && Number(amount) === 0));
    }
    const total = totals?.lastElementChild?.querySelector('.float_right')?.textContent.trim();
    const contribution = page.querySelector(donationField);
    if (totals) {
      const displayed = total?.replace(/[^\d.]/g, '');
      const matchesContribution = contribution && validAmount(contribution.value) && displayed
        && Number(displayed) === Number(contribution.value) && subtotal?.classList.contains('sm27-hidden');
      totals.classList.toggle('sm27-duplicate-totals', Boolean(matchesContribution));
      if (matchesContribution) attribute(totals, 'aria-hidden', 'true');
      else if (totals.hasAttribute('aria-hidden')) totals.removeAttribute('aria-hidden');
    }
    const wrapper = page.querySelector('#SubmitButton_wrapper');
    let summary = page.querySelector('#sm27OrderTotal');
    if (!wrapper || !total || !guestCount) {
      summary?.remove();
      return;
    }
    if (!summary) {
      summary = document.createElement('p');
      summary.id = 'sm27OrderTotal';
      wrapper.before(summary);
    }
    text(summary, guestCount + (guestCount === 1 ? ' guest · ' : ' guests · ') + total.replace(/\s+/g, '') + ' CAD');
  }

  function validation(page, inputs, state) {
    const notice = page.querySelector('#ValidationNotice');
    const message = notice && !notice.hidden && notice.style.display !== 'none' ? notice.textContent : '';
    const guest = message.match(/(first|last) name for reservation #\s*(\d+)/i);
    let field, error;
    if (guest) {
      const index = Number(guest[2]);
      field = inputs[index - 1];
      const part = guest[1].toLowerCase();
      if (part === 'last') field = field?.closest('.reservation')?.querySelector('input[id$="_lastName"]');
      if (field && !field.value.trim()) error = index === 1 ? 'Enter your ' + part + ' name.' : 'Enter Guest ' + index + '’s ' + part + ' name.';
    } else {
      const contactErrors = [
        [/please specify first name|enter your first name/i, '#ReserversFirstName', 'Enter the booking contact’s first name.'],
        [/please specify last name|enter your last name/i, '#ReserversLastName', 'Enter the booking contact’s last name.'],
        [/valid e.?mail|specify (?:an? )?e.?mail/i, '#ReserversEmailAddress', 'Enter a valid email address.']
      ];
      const match = contactErrors.find(([pattern]) => pattern.test(message));
      if (match) {
        field = page.querySelector(match[1]);
        error = match[2];
      }
    }
    if (field?.closest('.sm27-linked-name')) {
      field = field.id === 'ReserversFirstName' ? inputs[0] : inputs[0]?.closest('.reservation')?.querySelector('input[id$="_lastName"]');
      if (field) error = field.id.endsWith('_firstName') ? 'Enter your first name.' : 'Enter your last name.';
    }
    const inlineId = 'sm27FieldError';
    const prior = page.querySelector('#' + inlineId);
    if (prior && (!error || prior.parentElement !== field?.parentElement)) {
      const previousInput = prior.previousElementSibling;
      if (previousInput) {
        previousInput.removeAttribute('aria-invalid');
        const ids = (previousInput.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== inlineId);
        if (ids.length) previousInput.setAttribute('aria-describedby', ids.join(' '));
        else previousInput.removeAttribute('aria-describedby');
      }
      prior.remove();
    }
    const hasInline = Boolean(shown(field) && error && (state.attempted || state.touched.has(field)));
    notice?.classList.toggle('sm27-mapped-notice', Boolean(shown(field) && error));
    if (hasInline) {
      let inline = page.querySelector('#' + inlineId);
      if (!inline) {
        inline = document.createElement('div');
        inline.id = inlineId;
        inline.className = 'sm27-error';
        field.after(inline);
      }
      text(inline, error);
      attribute(field, 'aria-invalid', 'true');
      const descriptions = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
      descriptions.add(inlineId);
      attribute(field, 'aria-describedby', [...descriptions].join(' '));
      if (state.focusInvalid) field.focus();
    }
    state.focusInvalid = false;
  }

  function updateReceipt(page) {
    const summary = page.querySelector('#ReservationSummary');
    const isSm27 = Array.from(summary?.querySelectorAll('span') || [])
      .some(label => label.textContent.trim() === 'Smoked Meat Winter Social');
    if (!isSm27) return;

    const root = document.documentElement;
    root.classList.add('sm27-receipt');
    root.classList.remove('tc-lightup-2026', 'tc-lightup-receipt');
    if (document.getElementById('sm27ReceiptIntro')) return;

    const intro = document.createElement('section');
    intro.id = 'sm27ReceiptIntro';
    intro.setAttribute('aria-labelledby', 'sm27ReceiptTitle');
    intro.innerHTML = `<p class="sm27-receipt-status">Reservation received</p>
      <h1 id="sm27ReceiptTitle">Smoked Meat Winter Social</h1>
      <p>Thursday, January 7, 2027 · 7 PM · Coquitlam</p>`;
    page.before(intro);
  }

  function refresh(page, state) {
    if (page.classList.contains('view_receipt')) {
      page.querySelector('#tcSm27Intro')?.remove();
      page.classList.remove('sm27-cleanup');
      document.body.classList.remove('tc-sm27-event', 'sm27-cleanup-page');
      updateReceipt(page);
      return;
    }
    const performances = page.querySelector('#Performances');
    if (!performances) return;
    hero(page, performances);
    const inputs = guests(page);
    updateGuests(page, inputs);
    updateGift(page, state, Math.max(1, inputs.length));
    prefillBookingNames(page, inputs[0], state);
    updateContact(page, inputs[0], state);
    updatePayment(page);
    updateOrder(page, inputs.length);
    validation(page, inputs, state);
  }

  function initialize() {
    const page = document.getElementById('RegisterSinglePage');
    if (!page) return;
    if (page.classList.contains('view_receipt')) {
      updateReceipt(page);
      return;
    }
    if (eventId !== '24537' || !page.querySelector('#Performances') || states.has(page)) return;
    const state = { rate: null, last: null, didDefault: false, scheduled: false, touched: new WeakSet(), bookingNameCopies: new WeakMap(), editedBookingNames: new Set(), initialCountries: new WeakSet(), initialOptIns: new WeakSet() };
    states.set(page, state);
    const schedule = () => {
      if (state.scheduled) return;
      state.scheduled = true;
      requestAnimationFrame(() => {
        state.scheduled = false;
        refresh(page, state);
      });
    };
    page.addEventListener('click', event => {
      if (event.target.closest('#sm27DifferentName')) {
        state.showContactNames = event.target.closest('#sm27DifferentName').getAttribute('aria-expanded') !== 'true';
        if (!state.showContactNames) {
          state.editedBookingNames.clear();
          const first = guests(page)[0];
          const last = first?.closest('.reservation')?.querySelector('input[id$="_lastName"]');
          for (const [id, attendee] of [['ReserversFirstName', first], ['ReserversLastName', last]]) {
            const contact = page.querySelector('#' + id);
            if (contact && attendee) state.bookingNameCopies.set(contact, contact.value);
          }
        }
        schedule();
      }
      const choice = event.target.closest('#sm27PaymentChoices [data-method]');
      const method = page.querySelector('#PaymentMethod');
      if (choice && method && method.value !== choice.dataset.method) {
        method.value = choice.dataset.method;
        method.dispatchEvent(new Event('change', { bubbles: true }));
        schedule();
      }
      const changeAmount = event.target.closest('#sm27ChangeAmount');
      const useSuggested = event.target.closest('#sm27UseSuggested');
      const preset = event.target.closest('#sm27SponsorshipOptions [data-sm27-rate]');
      const field = page.querySelector(donationField);
      if ((changeAmount || useSuggested || preset) && shown(field)) {
        const count = Math.max(1, guests(page).length);
        if (useSuggested) {
          state.rate = 25;
          state.editGift = false;
          choose(state, field, 25 * count);
        } else if (preset) {
          state.rate = Number(preset.dataset.sm27Rate);
          choose(state, field, state.rate * count);
        } else if (!state.editGift) {
          state.editGift = true;
        } else if (validAmount(field.value)) {
          state.editGift = false;
        }
        updateGift(page, state, count);
        if (state.editGift && !validAmount(field.value)) field.focus();
        if (!state.editGift) page.querySelector('#sm27ChangeAmount')?.focus();
      }
      if (event.target.closest('#SubmitButton')) {
        state.attempted = true;
        state.focusInvalid = true;
        schedule();
      }
    }, true);
    page.addEventListener('invalid', event => {
      state.touched.add(event.target);
      state.attempted = true;
      state.focusInvalid = true;
      schedule();
    }, true);
    page.addEventListener('focusout', event => {
      if (event.target.matches('input,select')) state.touched.add(event.target);
      schedule();
    });
    page.addEventListener('input', event => {
      if (event.isTrusted && event.target.matches('#ReserversFirstName, #ReserversLastName')) {
        state.editedBookingNames.add(event.target.id);
      }
      if (event.target.matches(donationField) && !sameAmount(event.target.value, state.last)) {
        state.rate = null;
        state.last = null;
      }
      schedule();
    });
    window.addEventListener('load', schedule, { once: true });
    page.addEventListener('change', event => {
      if (event.isTrusted && event.target.id === 'ReserversOptIn') state.optInChoice = event.target.checked;
      schedule();
    });
    refresh(page, state);
    new MutationObserver(schedule).observe(page, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'disabled']
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
  window.addEventListener('load', initialize, { once: true });
})();
