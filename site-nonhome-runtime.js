/* Non-home native page adjustments and article layout. */
/* ==== script block 1 ==== */
(function(){function runNative23102() {
  var targetPath = "/tools/events/register_cdo/eventid/23102";

  if (window.location.pathname === targetPath) {
    var style = document.createElement("style");
    style.innerHTML =
      ".master-content-wrapper.g960 header.article-header { display: none !important; }";
    document.head.appendChild(style);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',runNative23102,{once:true});else runNative23102();})();

/* ==== script block 2 ==== */
(function () {
  var path = window.location.pathname;
  var search = window.location.search;

  var highHolidayAids = [
    "6560420",
    "7431739",
    "6560419",
    "6560421",
    "6567327",
    "6583317",
    /* Tashlich & Shofar */
    "7452107",
  ];

  var isHighHolidaysPage = highHolidayAids.some(function (aid) {
    return (
      path.indexOf("/aid/" + aid + "/") !== -1 ||
      search.indexOf("aid=" + aid) !== -1
    );
  });

  if (isHighHolidaysPage) {
    document.documentElement.classList.add("tc-high-holidays-minisite");
  }
  // The ChabadOne header provides the single canonical site-theme.css link.
})();

/* ==== script block 3 ==== */
(function () {
  if (window.location.pathname === "/tools/feedback.htm") {
    document.documentElement.classList.add("tc-contact-modern-page");
  }
})();

/* ==== tc-hh-reservations-page-scope ==== */
(function () {
  var path = window.location.pathname || "";
  var search = window.location.search || "";
  var isReservationsPage =
    /\/aid\/7431739(?:\/|$)/.test(path) ||
    /(?:^|[?&])aid=7431739(?:&|$)/.test(search);

  if (isReservationsPage) {
    document.documentElement.classList.add("tc-hh-reservations-final");
  }
})();

/* ==== tc-tashlich-page-scope ==== */
(function () {
  var path = window.location.pathname || "";
  var search = window.location.search || "";
  var isTashlichPage =
    /\/aid\/7452107(?:\/|$)/.test(path) ||
    /(?:^|[?&])aid=7452107(?:&|$)/.test(search);

  if (isTashlichPage) {
    document.documentElement.classList.add("tc-hh-tashlich-final");
  }
})();

/* ==== tc-tashlich-page-behavior ==== */
(function () {
  var path = window.location.pathname || "";
  var search = window.location.search || "";
  var isTashlichPage =
    /\/aid\/7452107(?:\/|$)/.test(path) ||
    /(?:^|[?&])aid=7452107(?:&|$)/.test(search);

  if (!isTashlichPage) return;

  function emitFormEvents(input) {
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function prepareCounters(form) {
    ["50", "48"].forEach(function (id) {
      var field = form.querySelector("#id_" + id);
      if (!field) return;

      var wrapper = field.querySelector(".custom-number-wrapper");
      var input = field.querySelector("input[type='number']");
      if (!wrapper || !input) return;

      var minus = wrapper.querySelector(".qty-btn.minus");
      var plus = wrapper.querySelector(".qty-btn.plus");
      if (!minus || !plus) return;

      input.min = input.min || "0";
      input.setAttribute("inputmode", "numeric");

      function bindButton(button, direction) {
        if (button.getAttribute("data-tc-tashlich-counter") === "true") return;
        button.setAttribute("data-tc-tashlich-counter", "true");
        button.removeAttribute("style");

        button.addEventListener(
          "click",
          function (event) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();

            var current = Number(input.value);
            if (!Number.isFinite(current)) current = 0;

            var step = Number(input.step);
            if (!Number.isFinite(step) || step <= 0) step = 1;

            var minimum = Number(input.min);
            if (!Number.isFinite(minimum)) minimum = 0;

            var maximumAttribute = input.getAttribute("max");
            var maximum =
              maximumAttribute === null || maximumAttribute === ""
                ? Infinity
                : Number(maximumAttribute);
            var next = current + direction * step;
            next = Math.max(minimum, next);
            if (Number.isFinite(maximum)) next = Math.min(maximum, next);

            input.value = String(next);
            emitFormEvents(input);
          },
          true
        );
      }

      bindButton(minus, -1);
      bindButton(plus, 1);
    });
  }

  function prepareAddress(form) {
    var row = form.querySelector("#id_7");
    if (!row) return;

    var toggle = row.querySelector(".tc-tashlich-address-toggle");
    var fields = row.querySelector(".form-input");

    if (!toggle) {
      toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "tc-tashlich-address-toggle";
      toggle.textContent = "Add mailing address (optional)";
      toggle.setAttribute("aria-controls", "cid_7");
      row.insertBefore(toggle, fields || row.firstChild);
    }

    var hasSavedValue = Array.prototype.some.call(
      row.querySelectorAll("input, select"),
      function (field) {
        return Boolean(field.value && field.value.trim());
      }
    );

    if (!row.hasAttribute("data-tc-address-ready")) {
      row.classList.toggle("tc-address-collapsed", !hasSavedValue);
      row.setAttribute("data-tc-address-ready", "true");
    }

    function syncAddressState() {
      var collapsed = row.classList.contains("tc-address-collapsed");
      var label = collapsed
        ? "Add mailing address (optional)"
        : "Hide mailing address";
      toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      if (toggle.textContent.trim() !== label) {
        toggle.textContent = label;
      }
      if (fields)
        fields.setAttribute("aria-hidden", collapsed ? "true" : "false");
    }

    if (toggle.getAttribute("data-tc-address-toggle") !== "true") {
      toggle.setAttribute("data-tc-address-toggle", "true");
      toggle.addEventListener("click", function () {
        row.classList.toggle("tc-address-collapsed");
        syncAddressState();
      });
    }

    syncAddressState();
  }

  function prepareSponsorship(form) {
    var group = form.querySelector("#id_37");
    var total = form.querySelector("#total_amount");
    if (!group) return;

    function sponsorshipSelected() {
      return Boolean(group.querySelector("input[type='checkbox']:checked"));
    }

    function syncSponsorship() {
      var totalHasValue = false;
      if (total) {
        var amount = Number((total.textContent || "").replace(/[^0-9.]/g, ""));
        totalHasValue = Number.isFinite(amount) && amount > 0;
      }
      form.classList.toggle(
        "tc-has-sponsorship",
        sponsorshipSelected() || totalHasValue
      );
    }

    if (group.getAttribute("data-tc-sponsorship-ready") !== "true") {
      group.setAttribute("data-tc-sponsorship-ready", "true");
      group.addEventListener("change", function () {
        syncSponsorship();
        window.setTimeout(syncSponsorship, 60);
        window.setTimeout(syncSponsorship, 350);
      });
      group.addEventListener("input", function () {
        window.setTimeout(syncSponsorship, 30);
      });
    }

    if (total && total.getAttribute("data-tc-total-watch") !== "true") {
      total.setAttribute("data-tc-total-watch", "true");
      new MutationObserver(syncSponsorship).observe(total, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }

    syncSponsorship();
  }

  function prepareSubmit(form) {
    var button = form.querySelector("#input_2");
    var wrapper = form.querySelector("#id_2 .form-buttons-wrapper");
    if (!button || !wrapper) return;

    if (button.textContent.trim() !== "Reserve My Spot") {
      button.textContent = "Reserve My Spot";
    }

    if (!wrapper.querySelector(".tc-tashlich-submit-note")) {
      var note = document.createElement("div");
      note.className = "tc-tashlich-submit-note";
      note.textContent =
        "Your reservation is free. The exact meeting location will be emailed after RSVP.";
      wrapper.insertBefore(note, button);
    }
  }

  function polishPrivacyPill() {
    var pill = document.getElementById("echo-cmp-pill");
    if (!pill) return;

    pill.style.setProperty("bottom", "12px", "important");
    pill.style.setProperty("left", "12px", "important");
    pill.style.setProperty("gap", "6px", "important");
    pill.style.setProperty("padding", "7px 12px", "important");
    pill.style.setProperty("border-radius", "999px", "important");
    pill.style.setProperty("background", "rgba(39, 83, 78, 0.94)", "important");
    pill.style.setProperty(
      "border",
      "1px solid rgba(255, 255, 255, 0.26)",
      "important"
    );
    pill.style.setProperty(
      "box-shadow",
      "0 4px 14px rgba(31, 57, 52, 0.16)",
      "important"
    );
    pill.style.setProperty("font-size", "11px", "important");
    pill.style.setProperty("font-weight", "600", "important");

    var icon = pill.querySelector("svg");
    if (icon) icon.setAttribute("stroke", "#ffffff");
  }

  function repairInstagramLink() {
    var broken = document.querySelector(
      "a[href*='instagram.com/https://www.instagram.com/']"
    );
    if (broken) {
      broken.href = "https://www.instagram.com/tricities_rabbi/";
      broken.rel = "noopener noreferrer";
    }
  }

  function initialize() {
    var form = document.getElementById("7452107");
    if (!form) return false;

    prepareCounters(form);
    prepareAddress(form);
    prepareSponsorship(form);
    prepareSubmit(form);
    polishPrivacyPill();
    repairInstagramLink();
    return true;
  }

  function start() {
    initialize();

    var attempts = 0;
    var timer = window.setInterval(function () {
      initialize();
      attempts += 1;
      if (attempts >= 12) window.clearInterval(timer);
    }, 350);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();

/* ==== tc-tashlich-submit-size-hotfix-script ==== */
(function () {
  var path = window.location.pathname || "";
  var search = window.location.search || "";
  var isTashlichPage =
    /\/aid\/7452107(?:\/|$)/.test(path) ||
    /(?:^|[?&])aid=7452107(?:&|$)/.test(search);

  if (!isTashlichPage) return;

  function fixButtonSize() {
    var button = document.querySelector(
      '#formContainer form[id="7452107"] #input_2'
    );
    if (!button) return;

    button.style.setProperty("display", "inline-flex", "important");
    button.style.setProperty("flex", "0 0 56px", "important");
    button.style.setProperty("align-items", "center", "important");
    button.style.setProperty("justify-content", "center", "important");
    button.style.setProperty("width", "350px", "important");
    button.style.setProperty("max-width", "100%", "important");
    button.style.setProperty("height", "56px", "important");
    button.style.setProperty("min-height", "56px", "important");
    button.style.setProperty("max-height", "56px", "important");
    button.style.setProperty("padding", "14px 24px", "important");
    button.style.setProperty("line-height", "1.2", "important");
    button.style.setProperty("box-sizing", "border-box", "important");
  }

  function start() {
    fixButtonSize();
    window.setTimeout(fixButtonSize, 250);
    window.setTimeout(fixButtonSize, 750);
    window.setTimeout(fixButtonSize, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();

/* ==== chai-subtle-polish-copy ==== */
(function () {
  function polish() {
    var form = document.querySelector('form[id="5995797"]');
    if (!form) return;
    [8, 18, 19].forEach(function (n) {
      var radio = form.querySelector("#other_" + n),
        input = form.querySelector("#input_" + n);
      if (radio) radio.setAttribute("aria-label", "Other monthly amount");
      if (input)
        input.setAttribute(
          "aria-label",
          "Custom monthly amount in Canadian dollars"
        );
    });
    var amount = form.querySelector('label[for="input_19_2"] span');
    if (amount && amount.textContent.trim() === "$1000")
      amount.textContent = "$1,000";
    var answer = form.querySelector(".chai-faq-list .chai-answer");
    if (answer)
      answer.textContent = answer.textContent.replace(
        "simply a helpful starting points, every",
        "simply helpful starting points. Every"
      );
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", polish);
  else polish();
})();

/* ==== tc-donate-us-partner-link ==== */
(function () {
  var path = window.location.pathname || "";
  var search = window.location.search || "";
  var isDonatePage =
    /\/aid\/4970020(?:\/|$)/i.test(path) ||
    /(?:^|[?&])aid=4970020(?:&|$)/i.test(search) ||
    /^\/4970020\/?$/.test(path);

  if (!isDonatePage) return;

  function inject() {
    if (document.getElementById("tc-us-donate-note")) return true;

    var form = document.getElementById("js-donate-form");
    if (!form) return false;

    // Under the "Other Amount" field, above the Next button
    var customCol = form.querySelector(".custom-amount-wrapper");
    var anchor = customCol ? customCol.closest(".col") : null;
    if (!anchor) return false;

    var note = document.createElement("div");
    note.id = "tc-us-donate-note";
    note.innerHTML =
      "To donate in U.S. dollars and receive a U.S. tax receipt, " +
      '<a href="https://www.jewishtricities.com/partner">click here</a>.';

    anchor.insertAdjacentElement("afterend", note);
    return true;
  }

  function start() {
    if (inject()) return;
    var attempts = 0;
    var timer = window.setInterval(function () {
      attempts += 1;
      if (inject() || attempts >= 10) window.clearInterval(timer);
    }, 300);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();

;

(function(){function start(){if(location.href==='https://www.jewishtricities.com/templates/section_cdo/aid/6326564/jewish/Hebrew-School.htm'){const h=document.querySelector('p.HeaderTitle');if(h)h.textContent=h.textContent.replace('Schools','School');}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();})();

;
/* Shared Welcome navigation and plain-language community contact links. */
(function () {
  const pages=[['5827405','Welcome'],['6319373','Meet Us'],['7769248','What We Offer'],['7769613','New to the Tri-Cities?'],['5918232','About Chabad'],['7769253','Photos']];
  const related={'7769586':'7769248','6736431':'7769253'};
  const initializedOptins = new WeakSet();
  // Use the native article, form or album index only after its marker is present.
  function editorial(id) {
    const article=document.querySelector('#co_content_container article.content');
    if(!article)return false;
    const kind={'5827405':'welcome','6319373':'meet','7769248':'offer','5918232':'chabad','7769613':'new','6736431':'photos','7769253':'photos'}[id];
    if(!kind)return false;
    const marker=kind==='new'?'form.userform-form[id="7769613"] #text_9':kind==='photos'?'.article_index_container .article_index':'.tw-page.tw-'+kind;
    const node=article.querySelector(marker);
    if(!node)return false;
    if(kind==='photos'&&!article.querySelector('.tw-albums')){
      const heading=document.createElement('h2');
      heading.className='tw-albums'; heading.textContent='Community photos';
      article.querySelector('.article_index_container').before(heading);
    }
    document.documentElement.classList.add('tw-editorial','tw-view-'+kind);
    return true;
  }

  function welcomeStyle() {
    // Match the template's nested content containers without styling other routes.
    const scope='html.tw-editorial body.cco_body #BodyContainer #co_content_container';
    return `
@ .master-content-wrapper.g960:has(.article-header h1),@ > .clearfix > .bh.mobile-only{position:absolute!important;width:1px!important;height:1px!important;min-height:0!important;overflow:hidden!important;clip-path:inset(50%)!important;padding:0!important;margin:0!important;background:none!important}
@.content.g960,@ article.content,@ article.content .article-body,@ article.content .tw-page{
 width:100%!important;max-width:1160px!important;margin:0 auto!important;padding:0!important;box-sizing:border-box!important;float:none!important}
@ article.content{padding:0 24px 64px!important}
@ article.content:has(.tw-albums) .tc-welcome-section-nav{padding-top:46px!important}
@ .tc-welcome-section-nav{display:flex!important;flex-wrap:wrap!important;justify-content:flex-start!important;gap:0 clamp(18px,3vw,46px)!important;max-width:none!important;width:100%!important;padding:0!important;margin:0 auto 52px!important;border-bottom:1px solid #dce4de!important}
@ .tc-welcome-section-nav a{display:flex!important;align-items:center;justify-content:center;min-height:48px!important;font:500 14px/1.35 Inter,Arial,sans-serif!important;white-space:normal!important;text-align:center!important;padding:10px 0!important;margin:0!important;box-sizing:border-box;border-bottom:2px solid transparent!important}
@ .tc-welcome-section-nav a:is([aria-current],:hover,:focus-visible){border-bottom-color:#547c3a!important;color:#345e34!important;-webkit-text-fill-color:#345e34!important}
@ article.content :is(a,summary):focus-visible{outline:3px solid #527a38!important;outline-offset:3px}
@ .tw-page *,@ .article_index *{box-sizing:border-box}
@ .tw-page,@ .tw-page div,@ .tw-page p{color:#384d4c!important;text-align:left!important;font:400 16px/1.72 Inter,Arial,sans-serif!important;letter-spacing:normal!important}
@ .tw-page p{margin:16px 0!important;padding:0!important;max-width:58ch;text-wrap:pretty}
@ .tw-page :is(h2,summary),@ .tw-albums{font:600 clamp(32px,3vw,44px)/1.1 'Cormorant Garamond',Georgia,serif!important;letter-spacing:-.03em!important;text-transform:none!important;margin:0 0 14px!important;padding:0!important;text-align:left!important;color:#204e50!important;-webkit-text-fill-color:#204e50!important;border:0!important}
@ .tw-page h2.tw-title,@ h2.tw-albums{font-size:clamp(44px,4.8vw,66px)!important;line-height:1.02!important;margin:0 0 24px!important}
@ .tw-page .tw-split,@ .tw-page .tw-feature,@ .tw-page .tw-columns{display:grid!important;grid-template-columns:minmax(0,41fr) minmax(0,53fr);gap:40px 6%;align-items:center}
@ .tw-page .tw-figure img,@ .tw-page .tw-feature img{display:block!important;width:100%!important;height:auto!important;aspect-ratio:1.22;object-fit:cover;border-radius:5px!important;margin:0!important;float:none!important}
@ .tw-page .tw-signature{font-weight:600!important;margin-top:22px!important;color:#204e50!important;font-size:15px!important}
@ .tw-page .tw-actions{display:flex!important;flex-wrap:wrap;align-items:center;gap:16px 24px;margin-top:26px!important}
@ .tw-page a{font:550 14px/1.45 Inter,Arial,sans-serif!important;text-decoration:none!important;color:#204e50!important;-webkit-text-fill-color:currentColor!important}
@ .tw-page a.tw-btn{background:#204e50!important;border-radius:6px!important;color:white!important;padding:14px 22px!important;display:inline-block!important}
@ .tw-btn .tw-arr{margin-left:12px;color:inherit!important}
@ .tw-page a.tw-text{border-bottom:1px solid #79977f!important;padding:6px 0!important}
@ .tw-page a:hover{color:#476d32!important}
@ .tw-page a.tw-btn:hover{color:white!important;background:#316866!important}
@ .tw-page .tw-aside{background:#eaf0e9;padding:42px 5%!important;margin:68px 0!important}
@ .tw-page .tw-invitation{display:flex!important;justify-content:space-between;align-items:center;gap:22px;flex-wrap:wrap}
@ .tw-page .tw-invitation p{margin:0!important;max-width:none}
@ .tw-page .tw-feature,@ .tw-page.tw-meet .tw-split{grid-template-columns:minmax(0,49fr) minmax(0,44fr)}
@ .tw-page .tw-feature img,@ .tw-meet .tw-figure img{aspect-ratio:1.36}
@ .tw-meet .tw-figure{grid-area:1/1}
@ .tw-page .tw-columns{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;margin-top:48px!important}
@ .tw-meet .tw-columns{padding-top:42px!important;border-top:1px solid #dce4de}
@ .tw-page .tw-columns h2{font-size:34px!important}
@ .tw-page a.tw-row{display:flex!important;justify-content:space-between;gap:10px;font-size:16px!important;font-weight:450!important;padding:14px 0!important;border-bottom:1px solid #dce4de!important}
@ .tw-row:after{content:'↗';color:#507939}
@ .tw-columns>div{scroll-margin-top:130px}
@ article.content .tw-page.tw-chabad{max-width:760px!important}
@ .tw-chabad details{border-bottom:1px solid #dce4de;padding:22px 0}
@ .tw-chabad details summary{cursor:pointer;font-size:30px!important;display:flex!important;justify-content:space-between;gap:12px;margin:0!important}
@ .tw-chabad summary:after{content:'+'}
@ .tw-chabad details[open] summary:after{content:'−'}
@ #formContainer form[id="7769613"] .form-all{max-width:100%!important;width:100%!important;padding:0!important;margin:0!important;background:transparent!important;box-shadow:none!important}
@ #formContainer form[id="7769613"] .form-section{display:grid!important;grid-template-columns:minmax(0,44fr) minmax(0,49fr);gap:0 7%;background:#edf2eb!important;padding:4%!important;align-items:start}
@ #formContainer form[id="7769613"] .form-section>li.form-line{grid-column:2;min-width:0!important;width:100%!important;box-sizing:border-box!important}
@ #formContainer form[id="7769613"] #id_9.form-line{grid-column:1;grid-row:1/span 9;background:none!important;padding-left:0!important}
@ #formContainer form[id="7769613"] #id_9 :is(.form-input-wide,.form-html){width:100%!important;max-width:none!important;margin:0!important}
@ .article_index_container .article_index.with_icons{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:38px 26px;margin:22px 0!important}
@ .article_index_container .article_index.with_icons:before,@ .article_index_container .article_index.with_icons:after{display:none!important}
@ .article_index.with_icons :is(.row,.item,.item_contents,.synopsis_icon,.inner){display:block!important;float:none!important;width:100%!important;height:auto!important;min-width:0!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;background:none!important}
@ .article_index.with_icons img.synopsis_icon{aspect-ratio:1.12;object-fit:cover;border-radius:5px}
@ #formContainer form[id="7769613"] #id_2 .form-buttons-wrapper{text-indent:0!important;margin-left:0!important;padding-left:0!important}
@ #formContainer form[id="7769613"] .form-section{list-style:none!important;margin:0!important;box-sizing:border-box!important}
@ #formContainer form[id="7769613"] li.form-line{list-style:none!important;padding:10px 0!important;font:400 15px/1.5 Inter,Arial,sans-serif!important}
@ #formContainer form[id="7769613"] :is(.form-label-left,.form-input,.form-sub-label-container,.form-input-wide){float:none!important;display:block!important;box-sizing:border-box!important;min-width:0!important;max-width:100%!important;width:100%!important;margin:0!important}
@ #formContainer form[id="7769613"] .form-label-left{font-weight:600!important;margin-bottom:6px!important}
@ #formContainer form[id="7769613"] #cid_1{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@ #formContainer form[id="7769613"] .form-address-table{table-layout:fixed!important;width:100%!important;max-width:100%!important}
@ #formContainer form[id="7769613"] .form-address-table td{padding:0 3px 6px!important}
@ #formContainer form[id="7769613"] :is(input.form-textbox,textarea){box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;min-height:44px!important;border:1px solid #8caaa1!important;border-radius:5px!important;padding:9px!important;font:400 16px/1.45 Inter,Arial,sans-serif!important;background:white!important;color:#163f41!important}
@ #formContainer form[id="7769613"] .form-sub-label{display:block!important;font-size:13px!important;color:#425956!important}
@ #formContainer form[id="7769613"] #input_2[type="submit"]{border-radius:6px!important;padding:13px 30px!important;min-height:46px!important}
@ #formContainer form[id="7769613"] #input_2[type="submit"]{background:#4d6e35!important;border-color:#4d6e35!important;color:white!important;-webkit-text-fill-color:white!important}
@ .article_index.with_icons :is(.title,.title a,.subtitle){position:static!important;min-height:0!important;height:auto!important;padding:0!important;text-shadow:none!important;background:transparent!important;overflow-wrap:anywhere!important;white-space:normal!important;-webkit-text-fill-color:currentColor!important}
@ .article_index.with_icons .title a{font:600 27px/1.12 'Cormorant Garamond',Georgia,serif!important;color:#204e50!important;text-decoration:none!important}
@ .article_index.with_icons .title{margin:16px 0 7px!important}
@ .article_index.with_icons .subtitle{font:500 14px/1.45 Inter,Arial,sans-serif!important;color:#476d32!important}
@ .article_index.with_icons .synopsis{display:none!important}
@media(max-width:990px){
@ #formContainer form[id="7769613"] .form-section{display:block!important}
@ .article_index_container .article_index.with_icons{grid-template-columns:repeat(2,minmax(0,1fr))}
@ .tc-welcome-section-nav{gap:0 18px!important}
}
@media(max-width:760px){
@ article.content{padding:0 18px 42px!important}
@ .tc-welcome-section-nav{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 6px!important;margin-bottom:32px!important}
@ .tc-welcome-section-nav a{font-size:12px!important;min-width:0!important;min-height:46px!important;padding:6px 0!important}
@ .tw-page .tw-split,@ .tw-page .tw-columns,@ .tw-page .tw-feature,@ .tw-page.tw-meet .tw-split{grid-template-columns:minmax(0,1fr);gap:30px}
@ .tw-meet .tw-figure{grid-area:auto}
@ .tw-page .tw-figure img{aspect-ratio:1.4}
@ .tw-page .tw-aside{padding:28px 20px!important;margin:38px 0!important}
@ .tw-page h2.tw-title,@ h2.tw-albums{font-size:clamp(38px,11vw,54px)!important}
@ .article_index_container .article_index.with_icons{gap:24px 14px}
@ #formContainer form[id="7769613"] #id_2 .form-buttons-wrapper{text-indent:0!important;margin-left:0!important;padding-left:0!important}
@ #formContainer form[id="7769613"] .form-section{list-style:none!important;margin:0!important;box-sizing:border-box!important}
@ #formContainer form[id="7769613"] li.form-line{list-style:none!important;padding:10px 0!important;font:400 15px/1.5 Inter,Arial,sans-serif!important}
@ #formContainer form[id="7769613"] :is(.form-label-left,.form-input,.form-sub-label-container,.form-input-wide){float:none!important;display:block!important;box-sizing:border-box!important;min-width:0!important;max-width:100%!important;width:100%!important;margin:0!important}
@ #formContainer form[id="7769613"] .form-label-left{font-weight:600!important;margin-bottom:6px!important}
@ #formContainer form[id="7769613"] #cid_1{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@ #formContainer form[id="7769613"] .form-address-table{table-layout:fixed!important;width:100%!important;max-width:100%!important}
@ #formContainer form[id="7769613"] .form-address-table td{padding:0 3px 6px!important}
@ #formContainer form[id="7769613"] :is(input.form-textbox,textarea){box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;min-height:44px!important;border:1px solid #8caaa1!important;border-radius:5px!important;padding:9px!important;font:400 16px/1.45 Inter,Arial,sans-serif!important;background:white!important;color:#163f41!important}
@ #formContainer form[id="7769613"] .form-sub-label{display:block!important;font-size:13px!important;color:#425956!important}
@ #formContainer form[id="7769613"] #input_2[type="submit"]{border-radius:6px!important;padding:13px 30px!important;min-height:46px!important}
@ #formContainer form[id="7769613"] #input_2[type="submit"]{background:#4d6e35!important;border-color:#4d6e35!important;color:white!important;-webkit-text-fill-color:white!important}
@ .article_index.with_icons :is(.title,.title a,.subtitle){position:static!important;min-height:0!important;height:auto!important;padding:0!important;text-shadow:none!important;background:transparent!important;overflow-wrap:anywhere!important;white-space:normal!important;-webkit-text-fill-color:currentColor!important}
@ .article_index.with_icons .title a{font-size:22px!important}
}
`.replace(/@(?!media)/g,scope);
  }

  function refineWelcome(id) {
    if (!pages.some(p => p[0] === id) && id !== '6736431') return;
    document.documentElement.classList.add('tc-welcome-layout');
    if (!document.getElementById('tc-welcome-compact-css')) {
      const style = document.createElement('style');
      style.id = 'tc-welcome-compact-css';
      style.textContent = editorial(id) ? welcomeStyle() : "\nhtml.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] {\n  min-height: clamp(285px, 26vw, 380px) !important;\n  padding: 38px 65px !important;\n  align-items: center !important;\n  background-image: linear-gradient(90deg, rgba(13,36,39,.94) 0%, rgba(16,43,46,.87) 35%, rgba(20,48,50,.70) 70%, rgba(20,48,50,.57) 100%), url(\"https://rabbi-rgb.github.io/tricities-css/images/welcome-community-group.webp\") !important;\n  background-position: center, center 42% !important;\n}\nhtml.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] .article-header {\n  max-width: 860px !important;\n  width: 100% !important;\n  text-align: center !important;\n}\nhtml.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] h1.article-header__title {\n  color: #fff !important;\n  -webkit-text-fill-color: #fff !important;\n  text-align: center !important;\n  font-family: \"Cormorant Garamond\", Georgia, serif !important;\n  font-weight: 500 !important;\n  font-size: clamp(54px, 5.2vw, 80px) !important;\n  letter-spacing: -.025em !important;\n  max-width: 100% !important;\n  text-wrap: balance;\n  white-space: normal !important;\n  overflow-wrap: break-word;\n  line-height: 1.03 !important;\n  text-shadow: 0 2px 14px rgba(0,0,0,.22) !important;\n}\nhtml.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container #co_body_container {\n  padding-top: 8px !important;\n}\n@media (min-width: 900px) {\n  html.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .tc-welcome-section-nav {\n    justify-content: space-between !important;\n    gap: 4px 12px !important;\n  }\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content {\n  width: 100% !important;\n  max-width: 860px !important;\n  margin-inline: auto !important;\n  box-sizing: border-box !important;\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content .tc-welcome-page,\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content .tc-welcome-section-nav,\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content .tc-welcome-letter,\nhtml.tc-welcome-layout body.cco_body #co_content_container article.content .form-all {\n  width: 100% !important;\n  max-width: 100% !important;\n  margin-inline: 0 !important;\n  padding-inline: 0 !important;\n  box-sizing: border-box !important;\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container .tc-welcome-page > p,\nhtml.tc-welcome-layout body.cco_body #co_content_container .tc-offers .tc-intro,\nhtml.tc-welcome-layout body.cco_body #co_content_container .tc-offers .tc-section-intro {\n  max-width: none !important;\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container form.userform-form[id=\"7769613\"] #id_9.form-line {\n  padding-inline: 0 !important;\n}\nhtml.tc-welcome-layout body.cco_body #co_content_container form.userform-form[id=\"7769613\"] button#input_2[type=\"submit\"] {\n  background: #4d6e35 !important;\n  border-color: #4d6e35 !important;\n  color: #fff !important;\n  -webkit-text-fill-color: #fff !important;\n  text-transform: none !important;\n}\n@media (max-width: 767px) {\n  html.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] {\n    min-height: clamp(210px, 58vw, 265px) !important;\n    padding: 24px 20px !important;\n    background-image: linear-gradient(90deg, rgba(13,36,39,.94), rgba(16,43,46,.86) 48%, rgba(20,48,50,.70)), url(\"https://rabbi-rgb.github.io/tricities-css/images/welcome-community-group.webp\") !important;\n    background-position: center, center 36% !important;\n  }\n  html.tc-welcome-layout body.cco_body:has(td.co_menu_item.selected[aid=\"5827405\"]) #co_content_container .master-content-wrapper.g960[style*=\"background-image\"] h1.article-header__title {\n    font-size: clamp(40px, 10vw, 52px) !important;\n    max-width: 100% !important;\n    white-space: normal !important;\n    overflow-wrap: break-word;\n  }\n}\n";
      document.head.append(style);
    }
    if (id === '7769613') {
      const optin = document.querySelector('form.userform-form[id="7769613"] input#input_5[name="optin"][type="checkbox"]');
      if (optin && !initializedOptins.has(optin)) {
        initializedOptins.add(optin);
        optin.defaultChecked = false;
        optin.checked = false;
      }
    }
  }
  function idOf(h){
    return (h.match(/\/aid\/(\d+)/i)||h.match(/^(?:https?:\/\/(?:www\.)?jewishtricities\.com)?\/(\d+)(?:\/|$|[?#])/i)||[])[1];
  }
  function install(){
    const id=idOf(location.pathname);
    if(id==='7769249'||id==='7769591'){location.replace('/7769613');return;}
    for (const a of document.querySelectorAll('a[href]')) {
      const target=idOf(a.getAttribute('href'));
      if(target==='7769249'||target==='7769591') a.href='/7769613';
      if(target==='7769586' && /^(?:request (?:a |this )?service|request help|jewish services request)$/i.test(a.textContent.trim())) a.textContent='Get in touch';
      if(a.closest('.tc-welcome-section-nav')&&target==='6736431') a.href='/7769253';
    }
    refineWelcome(id);
    const active=related[id]||id;
    if(!pages.some(p=>p[0]===active))return;
    const root=document.querySelector('.tc-welcome-page')||document.querySelector('.article-body')||document.querySelector('article.content');
    if(!root)return;
    let nav=root.querySelector('.tc-welcome-section-nav');
    if(!nav){
      nav=document.createElement('nav');nav.className='tc-welcome-section-nav';nav.setAttribute('aria-label','Welcome section');
      const old=root.querySelector('.tc-welcome-nav');if(old)old.replaceWith(nav);else root.prepend(nav);
    }
    nav.replaceChildren();
    for(const [pid,label] of pages){const a=document.createElement('a');a.href='/'+pid;a.textContent=label;if(pid===active)a.setAttribute('aria-current','page');nav.append(a);}
    if(id==='7769248'){
      const button=root.querySelector('a.tc-welcome-button[href="/tools/feedback.asp"],a.tc-welcome-button[href="/7769586"]');
      if(button){button.href='/7769586';button.textContent='Get in touch';}
      if(!root.querySelector('a[href="/7769683"]')){
        const link=document.createElement('a');link.href='/7769683';link.className='tc-welcome-button tc-program-directory-link';link.textContent='Explore our programs';nav.after(link);
      }
      const servicePages={'Mezuzah':'7769685','Tefillin':'7769691','Keeping Kosher':'7769692','Bris & Baby Naming':'7769693','Bar & Bat Mitzvah':'7769694','Jewish Weddings':'7769695','Funerals & Shiva':'7769696','Kaddish, Yizkor & Yahrzeit':'7769698','Hospital & Senior Visits':'7769701','Personal Support':'7769703','Chesed & Acts of Kindness':'7769707','Volunteer':'7769710'};
      for(const h of root.querySelectorAll('h3')){const pid=servicePages[h.textContent.trim()];if(pid&&!h.querySelector('a')){const a=document.createElement('a');a.href='/'+pid;a.textContent=h.textContent;a.style.color='inherit';h.replaceChildren(a);}}
      for(const el of root.querySelectorAll('p')){if(el.textContent.includes('If you would like to arrange a service, ask a question or volunteer'))el.textContent='If you have a question, want to learn more, or would like to get involved, we would love to hear from you.';}
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  window.addEventListener('load',install,{once:true});
})();

/* Programs directory and dedicated service pages. Scope by article ID AND native content marker. */
(function () {
  const DIRECTORY='7769683';
  const details=new Set(['7769685','7769691','7769692','7769693','7769695','7769696','7769698','7769701','7769703','7769707','7769710','7769712','7769714']);
  const categoryIds=['tc-community-learning','tc-jewish-home','tc-life-cycle','tc-community-care'];
  const cardCopy={
    '6488377':'Join us for meals, services and celebrations.',
    '7769714':'Meet and connect with other Jewish men.',
    '7769701':'Arrange a visit or a prayer for healing.',
    '7769703':'A confidential, listening ear when you need it.'
  };
  const optionHeadings={
    '7769691':'Find or check a pair',
    '7769692':'Keeping kosher at home',
    '7769693':'Jewish baby naming and customs',
    '7769695':'Marriage preparation',
    '7769696':'Shiva and remembrance',
    '7769698':'Observing a yahrzeit',
    '7769701':'Prayer for healing',
    '7769707':'Meals and local support',
    '7769710':'Other ways to help'
  };
  const css=`
html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner {
  background-image:linear-gradient(90deg,rgba(13,36,39,.88),rgba(16,43,46,.75),rgba(20,48,50,.65)),url("https://w2.chabad.org/media/images/1372/kSEc13724276.jpg")!important;
  background-position:center,center 42%!important;background-size:cover,cover!important;
  min-height:clamp(145px,14vw,190px)!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:20px 16px!important;box-sizing:border-box!important;margin:0!important;border:0!important;
}
html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner .article-header {width:100%!important;margin:0 auto!important;padding:0!important;text-align:center!important;}
html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner h1.article-header__title {font:500 clamp(44px,5vw,64px)/1.05 "Cormorant Garamond",Georgia,serif!important;color:white!important;-webkit-text-fill-color:white!important;margin:0!important;text-align:center!important;letter-spacing:-.025em!important;text-shadow:0 2px 14px rgba(0,0,0,.22)!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-events {display:flex!important;align-items:center;flex-wrap:wrap;gap:10px 16px;margin:0 0 24px!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-events a {display:inline-block;background:#466b32!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:600 15px/1.5 Inter,Arial,sans-serif!important;text-decoration:none!important;padding:11px 20px!important;border-radius:6px;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-events p {font:400 15px/1.6 Inter,Arial,sans-serif!important;color:#425653!important;margin:0!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid {display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:20px!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid>a {max-width:none!important;min-width:0!important;width:100%!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid>a p {margin-bottom:0!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid>a:hover,html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid>a:focus-visible {border-color:#466b32!important;box-shadow:0 3px 12px rgba(30,60,49,.12)!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list {display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0 32px!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list>a {display:block!important;width:100%!important;max-width:none!important;min-width:0!important;border:0!important;border-bottom:1px solid #d6dbd1!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;padding:14px 0!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list>a>div {padding:0!important;display:block!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list h3 {font-size:23px!important;margin:0 0 4px!important;text-decoration:underline;text-decoration-color:transparent;text-underline-offset:4px;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list a:hover h3,html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list a:focus-visible h3 {text-decoration-color:#466b32;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list p {margin:0!important;}
html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory a:focus-visible {outline:2px solid #466b32;outline-offset:3px;}
html.tc-program-detail-layout body.cco_body #BodyContainer #co_content_container .tc-program-native-title {position:absolute!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;width:1px!important;height:1px!important;min-height:0!important;max-height:1px!important;overflow:hidden!important;padding:0!important;margin:0!important;border:0!important;white-space:nowrap!important;}
html.tc-program-detail-layout body.cco_body #co_content_container #co_body_container {padding-top:18px!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program {max-width:975px!important;width:100%!important;margin-inline:auto!important;box-sizing:border-box!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-copy {max-width:740px!important;width:100%!important;margin:0!important;padding:32px 0 0!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero {display:flex!important;align-items:stretch!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-title {display:flex!important;align-items:center!important;min-width:0!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-photo {min-width:0!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-photo img {height:100%!important;min-height:250px;max-height:295px!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-option {font:600 29px/1.2 "Cormorant Garamond",Georgia,serif!important;letter-spacing:-.015em!important;color:#254d52!important;-webkit-text-fill-color:#254d52!important;margin:26px 0 8px!important;}
html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-sponsor {margin-bottom:12px!important;}
@media(max-width:1000px){html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid {grid-template-columns:repeat(2,minmax(0,1fr))!important;}}
@media(max-width:700px){
 html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner {min-height:clamp(110px,30vw,135px)!important;}
 html.tc-programs-layout body.cco_body #BodyContainer #co_content_container .tc-programs-banner h1.article-header__title {font-size:clamp(36px,10vw,48px)!important;}
 html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-text-list {grid-template-columns:minmax(0,1fr)!important;}
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero {display:block!important;}
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-title,
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-photo {width:100%!important;}
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-hero-photo img {height:220px!important;min-height:0!important;}
 html.tc-program-detail-layout body.cco_body #co_content_container .tc-sai-program .tc-sai-copy {padding-top:25px!important;}
}
@media(max-width:540px){html.tc-programs-layout body.cco_body #co_content_container .tc-programs-directory .tc-program-card-grid {grid-template-columns:minmax(0,1fr)!important;}}
`;
  function idOf(h){return (String(h||'').match(/\/aid\/(\d+)/i)||String(h||'').match(/[?&]aid=(\d+)(?:&|$)/i)||String(h||'').match(/^(?:https?:\/\/(?:www\.)?jewishtricities\.com)?\/(\d+)(?:\/|$|[?#])/i)||[])[1];}
  function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
  function directory(root,band) {
    document.documentElement.classList.add('tc-programs-layout');
    if(band)band.classList.add('tc-programs-banner');
    const intro=root.querySelector('h2');
    if(intro&&intro.textContent.trim()==='Jewish life, for every stage of life.')intro.textContent='Jewish life at every age and stage.';
    const old=[...root.querySelectorAll('a[href]')].find(a=>idOf(a.getAttribute('href'))==='7425496'&&a.querySelector('h3'));
    if(old&&intro&&!root.querySelector('.tc-program-events')){
      const row=el('div','tc-program-events'),button=el('a','','Upcoming events');
      button.href=old.getAttribute('href');
      row.append(button,el('p','','See what’s coming up in the Tri-Cities area.'));
      const p=intro.nextElementSibling;if(p&&p.tagName==='P'){p.after(row);old.remove();}
    }
    for(const [index,sectionId] of categoryIds.entries()){
      const section=root.querySelector('#'+sectionId);
      if(!section)continue;
      const cards=[...section.querySelectorAll('a[href]')].filter(a=>a.querySelector('h3'));
      if(!cards.length)continue;
      const grid=cards[0].parentElement;
      grid.classList.add(index<2?'tc-program-card-grid':'tc-program-text-list');
      // Current editor HTML uses inline !important. Remove only layout properties replaced by scoped CSS.
      for(const prop of ['display','flex-wrap','gap','align-items'])grid.style.removeProperty(prop);
      for(const a of cards){
        const id=idOf(a.getAttribute('href')),h=a.querySelector('h3'),p=a.querySelector('p');
        for(const prop of ['max-width','min-width','width'])a.style.removeProperty(prop);
        if(p)p.style.removeProperty('margin');
        if(index>=2){
          for(const prop of ['display','flex-direction','flex','border','border-radius','background','box-shadow','padding'])a.style.removeProperty(prop);
          const inner=h.parentElement;for(const prop of ['display','padding'])inner.style.removeProperty(prop);
          for(const prop of ['font-size','margin'])h.style.removeProperty(prop);
        }
        if(id==='7769707')h.textContent='Acts of Kindness';
        if(cardCopy[id]&&p)p.textContent=cardCopy[id];
        for(const s of a.querySelectorAll('span'))if(/^Explore (?:more|events)\s*→?$/i.test(s.textContent.trim()))s.remove();
        if(index>=2)for(const img of a.querySelectorAll('img'))img.remove();
      }
    }
  }
  function detail(root,band,id){
    document.documentElement.classList.add('tc-program-detail-layout');
    if(band)band.classList.add('tc-program-native-title');
    const copy=root.querySelector('.tc-sai-copy'),contact=root.querySelector('.tc-sai-contact');
    if(!copy||!contact||contact.parentElement!==copy||copy.dataset.tcOptions==='1')return;
    if(id==='7769685'){
      const sections=[
        ['','Moved into a new home, or ready to put up your first mezuzah? We’re happy to help.'],
        ['Get a mezuzah','Rabbi Mottel can help you choose a kosher mezuzah and show you where and how to put it up.'],
        ['Have yours checked','Mezuzot in a private home should be checked twice every seven years. We can arrange it for you.'],
        ['Sponsor a mezuzah','Help another family bring this mitzvah into their home.']
      ];
      for(const p of copy.querySelectorAll(':scope > p.tc-sai-para'))p.remove();
      for(const [heading,paragraph] of sections){
        if(heading)contact.before(el('h3','tc-sai-option',heading));
        contact.before(el('p','tc-sai-para',paragraph));
      }
      const sponsor=el('a','tc-sai-button tc-sai-sponsor','Sponsor a mezuzah');sponsor.href='/tools/feedback.asp';contact.before(sponsor);
    }else if(optionHeadings[id]){
      const paras=[...copy.querySelectorAll(':scope > p.tc-sai-para')];
      if(paras.length>1)paras[1].before(el('h3','tc-sai-option',optionHeadings[id]));
    }
    copy.dataset.tcOptions='1';
  }
  function run(){
    const id=idOf(location.pathname+location.search);
    const root=id===DIRECTORY?document.querySelector('article.content .tc-programs-directory'):details.has(id)?document.querySelector('article.content .tc-sai-program.tc-program-detail'):null;
    if(!root)return;
    if(!document.getElementById('tc-programs-refinement-css')){const s=el('style');s.id='tc-programs-refinement-css';s.textContent=css;document.head.append(s);}
    const band=document.querySelector('#co_content_container .master-content-wrapper.g960');
    if(id===DIRECTORY)directory(root,band);else detail(root,band,id);
    if(id==='7769707'){
      const native=band?.querySelector('h1.article-header__title');
      if(native&&native.textContent.trim()==='Chesed & Acts of Kindness')native.textContent='Acts of Kindness';
      document.title=document.title.replace('Chesed & Acts of Kindness','Acts of Kindness');
    }
    for(const a of document.querySelectorAll('a[href]'))if(idOf(a.getAttribute('href'))==='7769707'&&a.textContent.trim()==='Chesed & Acts of Kindness')a.textContent='Acts of Kindness';
  }
  run();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});
  if(document.readyState!=='complete')window.addEventListener('load',run,{once:true});
})();
