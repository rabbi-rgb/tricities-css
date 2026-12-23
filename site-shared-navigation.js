/* Shared navigation and footer; extracted from homepage-polish.js. */
(function(){
'use strict';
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
