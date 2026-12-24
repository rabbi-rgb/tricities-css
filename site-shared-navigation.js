/* Shared navigation and footer; extracted from homepage-polish.js. */
(function(){
'use strict';
  /* Mobile-only view of the native CMS links. Leave the desktop DOM and
     platform handlers intact, including as a fallback if this view cannot open. */
  function initMobileDrawer(header) {
    const opener = header.querySelector('.header-wrapper > button.js-mobile-menu-open');
    const native = header.querySelector('.site-nav-wrapper');
    const mobile = window.matchMedia?.('(max-width: 1024px)');
    const polish = window.matchMedia?.('(max-width: 700px)');
    if (!opener || !native || !mobile || !window.HTMLDialogElement?.prototype.showModal) return;
    const drawer = document.createElement('dialog');
    drawer.className = 'tc-mobile-drawer';
    drawer.id = 'tc-mobile-drawer';
    drawer.setAttribute('aria-label', 'Site menu');
    const html = document.documentElement;
    let focusBefore, clock, feedObserver;
    const el = (tag, cls, label) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (label) node.textContent = label;
      return node;
    };
    const link = (source, cls) => {
      const label = source?.textContent.trim().replace(/\s+/g, ' ');
      if (!label || !source.getAttribute('href') || !/^https?:$/.test(source.protocol)) return null;
      const dest = el('a', cls, label);
      for (const attr of ['href','target','rel','aria-current','aria-label']) {
        if (source.hasAttribute(attr)) dest.setAttribute(attr, source.getAttribute(attr));
      }
      return dest;
    };
    // Use the provider's native local homepage feed, not the static homepage
    // fallback or the visitor's device time zone. Interior pages without the
    // feed, or a missing, stale or changed feed, get no card.
    const findFeed = () => document.querySelector('.hp-table .candlelighting .candlelighting_content');
    function shabbatDetails(widget) {
      const locationName = widget?.querySelector('.section_subheading')?.textContent.trim().replace(/\s+/g,' ').toLowerCase();
      if (locationName !== 'tri-cities, british columbia, canada') return null;
      const candidates = [];
      for (const row of widget.querySelectorAll('.times_wrapper > div')) {
        const label = row.querySelector('small.when_to_light')?.textContent.trim();
        if (label?.replace(/\s+/g,' ').toLowerCase() !== 'light candles at') continue;
        const anchor = row.querySelector('a[href]');
        if (anchor?.origin !== location.origin || anchor.pathname.toLowerCase() !== '/calendar/candlelighting.htm') continue;
        const time = anchor?.querySelector('span.bold.large')?.textContent.trim();
        const date = anchor?.textContent.trim().replace(/^.*?\s+-\s+/, '');
        if (!time || !/^(?:[1-9]|1[0-2]):[0-5]\d [AP]M$/.test(time) || !date) continue;
        candidates.push({time,date});
      }
      // Match the next local Friday/Saturday pair, including the current
      // weekend on Friday or Saturday. Compare source text across year ends.
      const local = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Vancouver',year:'numeric',month:'numeric',day:'numeric'});
      const today = Object.fromEntries(local.formatToParts(new Date()).map(({type,value}) => [type,value]));
      const friday = new Date(Date.UTC(Number(today.year),Number(today.month)-1,Number(today.day)));
      friday.setUTCDate(friday.getUTCDate() + (friday.getUTCDay() === 6 ? -1 : 5-friday.getUTCDay()));
      const saturday = new Date(friday.valueOf()+86400000);
      const format = new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'long',day:'numeric'});
      const lighting = candidates.filter(row => row.date === 'Friday, ' + format.format(friday));
      return lighting.length === 1 ? {friday,saturday,time:lighting[0].time,format} : null;
    }
    function refreshShabbat() {
      const scroll = drawer.querySelector('.tc-drawer-scroll');
      if (!scroll) return;
      const previous = scroll.querySelector('.tc-drawer-shabbat');
      const join = scroll.querySelector('.tc-drawer-main a[href^="/templates/articlecco_cdo/aid/6488376/"]');
      const shabbat = polish.matches && join && shabbatDetails(findFeed());
      if (!shabbat) {
        if (previous?.contains(document.activeElement)) drawer.querySelector('.tc-drawer-close').focus({preventScroll:true});
        previous?.remove();
        return;
      }
      const day = 'Saturday, ' + shabbat.format.format(shabbat.saturday);
      const lighting = 'Candle lighting: Friday, ' + shabbat.format.format(shabbat.friday) + ' at ' + shabbat.time;
      if (previous) {
        const [date,time] = previous.querySelectorAll('p');
        if (date.textContent !== day) date.textContent = day;
        if (time.textContent !== lighting) time.textContent = lighting;
        return;
      }
      const card = el('section', 'tc-drawer-shabbat');
      const joinLink = link(join);
      joinLink.textContent = 'Join us for Shabbat';
      joinLink.removeAttribute('aria-label');
      joinLink.removeAttribute('aria-current');
      card.append(el('h2', '', 'This Shabbat'),el('p', '', day),el('p', '', lighting),joinLink);
      scroll.append(card);
    }
    function stopShabbatWatch() {
      clearTimeout(clock);
      feedObserver?.disconnect();
      document.removeEventListener('visibilitychange', refreshShabbat);
    }
    function watchShabbat() {
      stopShabbatWatch();
      refreshShabbat();
      const feed = findFeed();
      if (!polish.matches || !feed) return;
      if ('MutationObserver' in window) {
        feedObserver = new MutationObserver(refreshShabbat);
        feedObserver.observe(feed.closest('.candlelighting'),{childList:true,subtree:true,characterData:true});
      }
      // The minute boundary catches local date rollover on tabs left open.
      // No polling requests: every check reads the page's native widget.
      function tick() {
        if (!drawer.open) return;
        refreshShabbat();
        clock = setTimeout(tick, 60000 - Date.now() % 60000 + 25);
      }
      clock = setTimeout(tick, 60000 - Date.now() % 60000 + 25);
      document.addEventListener('visibilitychange', refreshShabbat);
    }
    const programGroups = [
      ['Jewish Living', ['7769685','7769691','7769692','7425496']],
      ['Lifecycle', ['7769693','7769694','7769695','7769696','7769698']],
      ['Community & Care', ['7769712','7769714','7769710','7769707','7769701','7769703']]
    ];
    const knownProgramOrder = programGroups.flatMap(([, aids]) => aids).join(' ');
    function build() {
      const groups = [...native.querySelectorAll('#tabContentMain > td.co_menu_item')]
        .filter(group => !group.matches('.home,.donate_link'));
      const donate = link(native.querySelector('#tabContentMain > .donate_link a.parent'), 'tc-drawer-donate');
      const sourceUtilities = [...native.querySelectorAll(':scope > .mobile-menu-bottom-links > a[href]')];
      const utilities = sourceUtilities.map(a => link(a));
      if (!groups.length || !donate || utilities.length !== 3 || utilities.some(a => !a)) return null;
      const panel = el('div', 'tc-drawer-panel');
      const top = el('div', 'tc-drawer-top');
      const close = el('button', 'tc-drawer-close', '×');
      close.type = 'button';
      close.setAttribute('aria-label', 'Close menu');
      close.setAttribute('autofocus', '');
      close.addEventListener('click', () => drawer.close());
      const title = el('span', 'tc-drawer-title');
      title.append(el('span', 'tc-drawer-title-default', 'Menu'), el('span', 'tc-drawer-title-brand', 'Tri-Cities Chabad'));
      top.append(title, close);
      const nav = el('nav', 'tc-drawer-scroll');
      nav.setAttribute('aria-label', 'Primary navigation');
      const main = el('ul', 'tc-drawer-main');
      nav.append(main);
      for (const [index, group] of groups.entries()) {
        const parent = link(group.querySelector('span.parent a.parent'), 'tc-drawer-parent');
        if (!parent) return null;
        const item = el('li');
        const row = el('div', 'tc-drawer-row');
        row.append(parent);
        item.append(row);
        main.append(item);
        const nativePanel = group.querySelector('.co_submenu_container');
        const sources = [...(nativePanel?.querySelectorAll('.column_wrapper > .co_column > a.item') || [])];
        if (!sources.length) {
          if (group.classList.contains('multi_level')) return null;
          continue;
        }
        const children = el('div', 'tc-drawer-children');
        children.hidden = true;
        children.id = 'tc-drawer-children-' + (index + 1);
        const toggle = el('button', 'tc-drawer-toggle');
        toggle.type = 'button';
        const toggleLabel = expanded => (expanded ? 'Collapse ' : 'Expand ') + parent.textContent + ' submenu';
        toggle.setAttribute('aria-label', toggleLabel(false));
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', children.id);
        toggle.addEventListener('click', () => {
          const expanded = children.hidden;
          children.hidden = !expanded;
          toggle.setAttribute('aria-expanded', String(expanded));
          toggle.setAttribute('aria-label', toggleLabel(expanded));
        });
        row.append(toggle);
        item.append(children);
        const rows = [];
        for (const source of sources) {
          const child = link(source);
          if (!child) return null;
          const li = el('li');
          li.append(child);
          const nativeNested = source.id && document.getElementById(source.id.replace('menu_item', 'menu_child'));
          if (nativeNested && nativePanel.contains(nativeNested)) {
            const nested = el('ul', 'tc-drawer-nested');
            for (const original of nativeNested.querySelectorAll('a.child_item[href]:not([href=""])')) {
              // Preserve the existing mobile rule excluding gallery-page sublinks.
              if (original.getAttribute('href').includes('/templates/photogallery_cdo/')) continue;
              const sublink = link(original);
              if (!sublink) return null;
              const subrow = el('li');
              subrow.append(sublink);
              nested.append(subrow);
            }
            if (nested.children.length) li.append(nested);
          }
          rows.push(li);
        }
        const addList = (heading, links) => {
          const list = el('ul', 'tc-drawer-list');
          if (heading) {
            const title = el('div', 'tc-drawer-group', heading);
            children.append(title);
            list.setAttribute('aria-label', heading);
          }
          list.append(...links);
          children.append(list);
        };
        if (group.getAttribute('aid') === '7769683' && sources.map(a => a.dataset.aid).join(' ') === knownProgramOrder) {
          let offset = 0;
          for (const [heading, aids] of programGroups) {
            addList(heading, rows.slice(offset, offset + aids.length));
            offset += aids.length;
          }
        } else {
          // A later CMS reorder/addition keeps every link in native order.
          addList(null, rows);
        }
      }
      const homepageWelcome = main.querySelector('.tc-drawer-parent[href^="/templates/articlecco_cdo/aid/5827405/"]');
      if (homepageWelcome) {
        utilities.find(a => a.textContent === 'About' && a.getAttribute('href') === '/5827405')?.classList.add('tc-drawer-duplicate-about');
      }
      const bottom = el('div', 'tc-drawer-bottom');
      const utilityNav = el('nav', 'tc-drawer-utilities');
      utilityNav.setAttribute('aria-label', 'Quick links');
      utilityNav.append(...utilities);
      bottom.append(donate, utilityNav);
      panel.append(top, nav, bottom);
      return panel;
    }
    document.body.append(drawer);
    drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
    drawer.addEventListener('close', () => {
      stopShabbatWatch();
      html.classList.remove('tc-mobile-drawer-open');
      if (mobile.matches && !document.hidden) focusBefore?.focus({preventScroll:true});
      focusBefore = null;
    });
    drawer.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const actions = [...drawer.querySelectorAll('a[href],button')].filter(n => n.getClientRects().length);
      const first = actions[0], last = actions.at(-1);
      if ((e.shiftKey && e.target === first) || (!e.shiftKey && e.target === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    });
    polish.addEventListener('change', () => { if (drawer.open) watchShabbat(); });
    mobile.addEventListener('change', e => { if (!e.matches && drawer.open) drawer.close(); });
    window.addEventListener('pagehide', () => { if (drawer.open) drawer.close(); });
    opener.addEventListener('click', e => {
      if (!mobile.matches || drawer.open || document.body.classList.contains('menu-open') ||
          getComputedStyle(drawer).getPropertyValue('--tc-drawer-ready').trim() !== '1') return;
      const panel = build();
      if (!panel) return;
      drawer.replaceChildren(panel);
      focusBefore = opener;
      try { drawer.showModal(); } catch { focusBefore = null; return; }
      e.preventDefault();
      e.stopImmediatePropagation();
      html.classList.add('tc-mobile-drawer-open');
      panel.querySelector('.tc-drawer-close').focus({preventScroll:true});
      watchShabbat();
    }, true);
  }

  function sharedNavigation() {
    function formatContact() {
      const contact = document.querySelector('#footer .footer3 b');
      if (!contact || contact.children.length) return;
      const lines = contact.textContent.split('|').map(line => line.trim()).filter(Boolean);
      if (lines.length < 2) return;
      contact.classList.add('tc-contact-lines');
      contact.replaceChildren(...lines.map(line => {
        const email = /^info@jewishtricities\.com$/i.test(line);
        const phone = line.replace(/\D/g,'') === '6047875667';
        const item = document.createElement(email || phone ? 'a' : 'span');
        if (email) item.href = 'mailto:' + line;
        if (phone) item.href = 'tel:+16047875667';
        item.textContent = line === 'Tri-Cities, BC' ? 'Serving the Tri-Cities area' : line;
        return item;
      }));
    }
    formatContact();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',formatContact,{once:true});

    const header = document.querySelector('#header');
    if (header) {
      const menu = header.querySelector('.header-wrapper > .cs-mobile-menu-open');
      const donate = header.querySelector('.donate_link a.parent[href]');
      if (menu && donate && !header.querySelector('.tc-mobile-gift')) {
        const gift = document.createElement('a');
        gift.href = donate.href;
        gift.className = 'tc-mobile-gift';
        gift.hidden = true;
        gift.textContent = 'Donate';
        menu.before(gift);
      }
      const labels = [
        ['.cs-mobile-menu-open','Open menu'],
        ['.cs-mobile-menu-close-back','Back to main menu'],
        ['.cs-mobile-menu-close','Close menu']
      ];
      for (const [selector,label] of labels) {
        for (const button of header.querySelectorAll(selector)) {
          if (!button.hasAttribute('aria-label') && !button.textContent.trim()) button.setAttribute('aria-label',label);
        }
      }
      for (const button of header.querySelectorAll('button.cs-menu-item-toggle')) {
        const name = button.closest('.co_menu_item')?.querySelector('a.parent')?.textContent.trim();
        if (name && !button.hasAttribute('aria-label')) button.setAttribute('aria-label','Toggle ' + name + ' submenu');
      }
    }
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      const next = viewport.content.split(/[,;]/).filter(s=>!/^\s*(maximum-scale|user-scalable)\s*=/i.test(s)).join(',');
      if (next !== viewport.content) viewport.content = next;
    }
    const footer = document.querySelector('#footer .footer_inner_container');
    const contact = footer?.querySelector(':scope > .footer3');
    const social = document.querySelector('#footer .cs-f-social-icons');
    for (const [selector,label] of [['.facebook_homepage','Facebook'],['.whatsapp_homepage','WhatsApp'],['.instagram_homepage','Instagram']]) {
      social?.querySelector(selector)?.setAttribute('aria-label',label);
    }
    const privacy = footer?.querySelector(':scope > a.privacy-link');
    const credit = footer?.querySelector(':scope > a[href="https://www.chabad.org/"]');
    if (footer && contact && !footer.querySelector('.tc-footer-columns')) {
      const columns = document.createElement('div');
      columns.className = 'tc-footer-columns';
      const createNav = (title, links) => {
        const nav = document.createElement('nav');
        nav.className = 'tc-footer-nav';
        nav.setAttribute('aria-label', title);
        const heading = document.createElement('div');
        heading.className = 'tc-footer-heading';
        heading.textContent = title;
        nav.append(heading);
        for (const [name,path] of links) {
          const link = document.createElement('a');
          link.href = path;
          link.textContent = name;
          nav.append(link);
        }
        return nav;
      };
      const explore = [['About','/5827405'],['Programs','/templates/articlecco_cdo/aid/7769683/jewish/Programs.htm'],['Contact','/tools/feedback.asp']];
      const involved = [['Events','/7425496'],['Donate','/4970020']];
      // Only regroup the native platform line when its known structure is present.
      // Move the original text and anchors, never recreate or edit the mandatory credit.
      const beforeCredit = credit?.previousSibling;
      const afterCredit = credit?.nextSibling;
      const knownCredit = beforeCredit?.nodeType === 3 && /^\s*Powered by\s*$/.test(beforeCredit.textContent)
        && afterCredit?.nodeType === 3 && /^\s*©\s*1993[-–]\d{4}\s*$/.test(afterCredit.textContent)
        && afterCredit.nextSibling === privacy;
      const localContact = contact.querySelector('b.tc-contact-lines');
      if (social && privacy && knownCredit && localContact) {
        const connected = document.createElement('div');
        connected.className = 'tc-footer-connected';
        const heading = document.createElement('div');
        heading.className = 'tc-footer-heading';
        heading.textContent = 'Stay Connected';
        connected.append(heading,social);
        columns.classList.add('tc-footer-grid');
        contact.before(columns);
        columns.append(contact,createNav('Explore',explore),createNav('Get Involved',involved),connected);
        const bar = document.createElement('div');
        bar.className = 'tc-footer-bottom';
        const attribution = document.createElement('span');
        attribution.className = 'tc-footer-credit';
        beforeCredit.before(bar);
        attribution.append(beforeCredit,credit,afterCredit);
        bar.append(attribution,privacy);
      } else {
        // Preserve the original template's layout on unfamiliar platform variants.
        const nav = createNav('Footer',[['About','/5827405'],['Events','/7425496'],['Contact','/tools/feedback.asp'],['Donate','/4970020']]);
        nav.querySelector('.tc-footer-heading').remove();
        contact.before(columns);
        columns.append(contact,nav);
      }
    }
    if (!header || header.dataset.tcNavigation) return;
    header.dataset.tcNavigation = 'ready';
    initMobileDrawer(header);
    const desktop = () => window.matchMedia?.('(min-width:1025px)').matches;
    for (const group of header.querySelectorAll('#tabContentMain .co_menu_item.multi_level')) {
      const parent = group.querySelector('span.parent a.parent');
      const panel = group.querySelector('.co_submenu_container');
      const column = panel?.querySelector('.column_wrapper > .co_column');
      if (!parent || !column) continue;
      for (const item of column.querySelectorAll('a.item[id]')) {
        const nested = document.getElementById(item.id.replace('menu_item','menu_child'));
        if (!nested || !panel.contains(nested)) continue;
        const pages = document.createElement('div');
        pages.className = 'tc-subpages';
        pages.hidden = true;
        for (const source of nested.querySelectorAll('a.child_item[href]:not([href=""])')) {
          if (!source.textContent.trim() || !/^https?:$/.test(source.protocol)) continue;
          const link = document.createElement('a');
          link.href = source.href;
          link.textContent = source.textContent.trim();
          pages.append(link);
        }
        if (pages.children.length) item.after(pages);
      }
      const hide = () => group.classList.remove('tc-key-open');
      group.addEventListener('focusin',e=>{
        if (desktop() && e.target === parent && parent.matches(':focus-visible') && !group.classList.contains('tc-key-closed')) group.classList.add('tc-key-open');
      });
      group.addEventListener('focusout',e=>{
        if (!group.contains(e.relatedTarget)) { hide(); group.classList.remove('tc-key-closed'); }
      });
      group.addEventListener('pointerenter',()=>group.classList.remove('tc-key-closed'));
      group.addEventListener('keydown',e=>{
        if (!desktop()) return;
        if (e.key === 'Escape') {
          e.preventDefault();hide();group.classList.add('tc-key-closed');parent.focus();return;
        }
        if (e.target === parent && e.key === 'ArrowDown') {
          group.classList.remove('tc-key-closed');group.classList.add('tc-key-open');
        }
        const links = [...column.querySelectorAll('a[href]')].filter(a=>a.tabIndex >= 0 && a.getClientRects().length && getComputedStyle(a).visibility === "visible");
        if (!links.length) return;
        if (e.target === parent && (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey && group.classList.contains('tc-key-open')))) {
          e.preventDefault();links[0].focus();return;
        }
        if (e.key !== 'Tab') return;
        if (e.shiftKey && e.target === parent) { hide(); return; }
        if (e.shiftKey && e.target === links[0]) {e.preventDefault();parent.focus();}
        if (!e.shiftKey && e.target === links.at(-1)) {
          const parents = [...header.querySelectorAll('#tabContentMain span.parent a.parent')].filter(a=>a.tabIndex >= 0 && a.getClientRects().length && getComputedStyle(a).visibility === "visible");
          const index = parents.indexOf(parent);
          const next = index < 0 ? null : parents[index+1];
          if (next) {e.preventDefault();next.focus();}
        }
      });
    }
  }
  sharedNavigation();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',sharedNavigation,{once:true});
})();

/* Keep old welcome/service links correct in global navigation on every page. */
(function(){
function idOf(h){return (h.match(/\/aid\/(\d+)/i)||h.match(/^(?:https?:\/\/(?:www\.)?jewishtricities\.com)?\/(\d+)(?:\/|$|[?#])/i)||[])[1];}
function fix(){for(const a of document.querySelectorAll('a[href]')){const target=idOf(a.getAttribute('href'));if(target==='7769249'||target==='7769591')a.href='/7769613';if(target==='7769586'&&/^(?:request (?:a |this )?service|request help|jewish services request)$/i.test(a.textContent.trim()))a.textContent='Get in touch';}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix,{once:true});else fix();window.addEventListener('load',fix,{once:true});
})();
