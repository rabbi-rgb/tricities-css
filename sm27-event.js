/* SM27 — draft: native ChabadOne reservation form remains the source of truth. */
(function () {
  'use strict';
  var cfg = window.tcSm27Config || {};
  var id = String(cfg.eventId || '');
  if (!/^\d+$/.test(id)) return;
  var path = location.pathname;
  var match = path.match(/^\/tools\/events\/register_cdo\/eventid\/(\d+)(?:\/|$)/i);
  var found = match ? match[1] : (/^\/tools\/events\/register\.asp$/i.test(path) ? new URLSearchParams(location.search).get('eventid') : '');
  if (found !== id) return;
  var image;
  try {
    image = new URL(cfg.flyerUrl);
    if (image.protocol !== 'https:' || !/^(www\.)?jewishtricities\.com$|^w2\.chabad\.org$/i.test(image.hostname)) return;
  } catch (_) { return; }
  function run() {
    var page = document.getElementById('RegisterSinglePage');
    var performances = document.getElementById('Performances');
    if (!page || !performances || !page.contains(performances) || page.classList.contains('view_receipt')) return;
    if (document.getElementById('tcSm27Intro')) return;
    var section = document.createElement('section');
    section.id = 'tcSm27Intro';
    section.setAttribute('aria-labelledby', 'tcSm27Title');
    section.innerHTML = '<div class="tc-sm27-hero"><div class="tc-sm27-copy"><p class="tc-sm27-kicker">The Chevra · Men’s Event</p><h1 id="tcSm27Title">Smoked Meat <em>Winter Social</em></h1><p class="tc-sm27-lede">Join us for an evening of smoked meat, Scotch and good company.</p><a class="tc-sm27-cta" href="#Performances">Reserve your place</a></div><div class="tc-sm27-media"><img alt="Smoked Meat Winter Social poster featuring smoked brisket and Scotch"></div></div><div class="tc-sm27-details"><div><span>When</span><strong>Thursday, January 7, 2027<br>7:00 PM</strong></div><div><span>Where</span><strong>Coquitlam</strong></div><div><span>Suggested donation</span><strong>$25 CAD<br>Choose your contribution</strong></div></div>';
    section.querySelector('img').src = image.href;
    page.prepend(section);
    document.body.classList.add('tc-sm27-event');
    // Do not hide native header, controls, donation or payment fields until live DOM review.
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, {once:true}); else run();
  window.addEventListener('load', run, {once:true});
})();