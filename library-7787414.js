(function () {
  'use strict';
  const LIMIT=3, LIMIT_TEXT='You can borrow up to 3 books at a time.';
  const BAG='tc.library.bag.v2', HANDOFF='tc.library.request.v1';
  const LIB='/7787414', REQUEST='/article.asp?aid=7787465', HASH='#library-request';
  const picks=new Map([
    ['Toward a Meaningful Life','The Rebbe’s wisdom for everyday life. A wonderful place to start.'],
    ['Positivity Bias','How to see the good, even when it takes effort.'],
    ['The Thirteen Petalled Rose','For anyone curious about the soul and Jewish mysticism.'],
    ['The Sabbath','A short, beautiful classic on the gift of Shabbat.'],
    ['Way Too Much Challah Dough','A fun one to read with the children before Shabbat.']
  ]);
  const el=(tag,txt='',cls='')=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n;};
  const button=(txt,cls)=>{const b=el('button',txt,cls);b.type='button';return b;};
  const link=(txt,href,cls)=>{const a=el('a',txt,cls);a.href=href;return a;};
  const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/shabbos|shabbath|shabat/g,'shabbat').replace(/chassid|chasid/g,'hasid').replace(/avoth|avos/g,'avot');
  function safeRecord(r){
    if(!r||typeof r.title!=='string'||!r.title.trim()||r.title.length>300||/[\r\n]/.test(r.title))return null;
    let image='';try{const u=new URL(r.image);if(u.protocol==='https:')image=u.href;}catch(_){}
    return {title:r.title,author:typeof r.author==='string'?r.author.slice(0,400):'',image};
  }
  function validBag(value){
    if(!Array.isArray(value))return [];
    const seen=new Set();return value.map(safeRecord).filter(r=>r&&!seen.has(r.title)&&seen.add(r.title)).slice(0,LIMIT);
  }
  function readBag(){try{return validBag(JSON.parse(localStorage.getItem(BAG)||'[]'));}catch(_){return [];}}
  function saveBag(records){try{localStorage.setItem(BAG,JSON.stringify(validBag(records)));}catch(_){}}
  function exactRoute(id){
    const u=new URL(location.href);const p=u.pathname;
    if(u.hostname==='www.chabadone.org'&&p==='/net/templates/articlecco.asp'&&u.search===`?AID=${id}&submitted=true&preview=sitecontrol&lang=&RefreshSessions=true`)return true;
    if(id==='7787414'&&/^\/(?:7787414|library)\/?$/i.test(p))return !u.search;
    if(p===('/templates/articlecco_cdo/aid/'+id+'/jewish/'+(id==='7787414'?'Jewish-Library.htm':'Library-Book-Request.htm')))return !u.search;
    if(id==='7787414'&&/^\/templates\/articlecco_cdo\/aid\/7787414\/jewish\/[\w-]+\.htm$/.test(p))return !u.search;
    const entries=[...u.searchParams];
    const ids=entries.filter(([k])=>k.toLowerCase()==='aid');
    return ['/article.asp','/net/templates/articlecco.asp','/templates/articlecco.asp'].includes(p)&&ids.length===1&&ids[0][1]===id&&entries.every(([k,v])=>k.toLowerCase()==='aid'||(k==='preview'&&v==='sitecontrol'));
  }
  function coverFrame(r,original=null,small=false){
    const frame=el('div','','tcl-cover-frame'+(small?' tcl-small-cover':''));
    const placeholder=el('div','','tcl-cover-placeholder');
    const t=el('span',r.title,'tcl-cover-name');t.dir='auto';placeholder.append(t);
    if(r.author){const a=el('span',r.author,'tcl-cover-byline');a.dir='auto';placeholder.append(a);}
    placeholder.setAttribute('aria-hidden','true');
    frame.append(placeholder);
    const img=original||(r.image?el('img'):null);
    if(img){
      if(!original)img.src=r.image;
      img.classList.add('tcl-cover');img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
      img.addEventListener('error',()=>{img.hidden=true;placeholder.hidden=false;},{once:true});
      frame.append(img);placeholder.hidden=true;
      if(img.complete&&img.naturalWidth===0){img.hidden=true;placeholder.hidden=false;}
    }
    return frame;
  }
  function initRequest(){
    if(!exactRoute('7787465'))return;
    const form=document.querySelector('#co_content_container form#form1[method="post"]'), body=form?.querySelector('#formBody');
    const name=form?.querySelector('input[name="Name"][required]'), email=form?.querySelector('input[name="Email"][required]'), field=form?.querySelector('textarea[name="Books"][required]'), submit=form?.querySelector('input[type="submit"][name="SubmitCCO"]');
    const action=form&&new URL(form.action);
    if(!body||!name||!email||!field||!submit||!form.querySelector('input[name="FormCCOSubmited"]')||action.origin!==location.origin||action.pathname!=='/templates/articlecco.asp'||action.searchParams.get('aid')!=='7787465'||[...action.searchParams].some(([k,v])=>k!=='aid'&&!(k==='preview'&&v==='sitecontrol'))||action.searchParams.getAll('aid').length!==1||form.dataset.tclRequest==='ready')return;
    let bag=readBag(), hadHandoff=false;
    if(body.contains(submit)||body.querySelector('.js-recaptcha-wrapper, .js-recaptcha-input, input[type=submit], input[type=reset]'))return;
    if(location.hash===HASH){
      try{
        const payload=JSON.parse(sessionStorage.getItem(HANDOFF)||'null'),age=Date.now()-payload?.created;
        if(payload?.v===1&&Number.isFinite(age)&&age>=0&&age<15*60*1000&&Array.isArray(payload.titles)&&payload.titles.length<=LIMIT){
          const titles=payload.titles.filter(t=>typeof t==='string'&&t.trim()&&t.length<=300&&!/[\r\n]/.test(t));
          if(titles.length&&titles.length===payload.titles.length){bag=validBag(titles.map(t=>bag.find(r=>r.title===t)||{title:t}));hadHandoff=true;}
        }
        sessionStorage.removeItem(HANDOFF);
      }catch(_){}
      try{history.replaceState(history.state,'',location.pathname+location.search);}catch(_){}
    }
    // Preserve existing native controls, including the vendor submit and CAPTCHA. Old copy
    // is retained in a hidden source wrapper, not deleted; the form remains usable without JS.
    const old=el('div','','tcl-request-original');old.hidden=true;
    for(const child of [...body.childNodes])old.append(child);
    body.append(old);
    const card=el('div','','tcl-request-card');
    const back=link('← Add more books',LIB,'tcl-request-back');
    const heading=document.querySelector('#co_content_container .article-header__title')||document.querySelector('.article-header .article-header__title');
    if(heading){heading.textContent='Your Book Bag';heading.classList.add('tcl-request-native-title');}
    else card.append(el('h1','Your Book Bag'));
    card.append(back,el('p','Tell us where to reach you, and we’ll email you to arrange pickup.','tcl-request-lead'));
    const notice=el('p','','tcl-selected-note');notice.id='tcl-request-summary';notice.setAttribute('role','status');
    const list=el('ul','','tcl-request-books');
    const entry=el('div','','tcl-field');
    const fieldLabel=el('label','Book titles (required)');fieldLabel.htmlFor=field.id||'tcl-books';field.id=fieldLabel.htmlFor;
    const hint=el('p',LIMIT_TEXT+' Enter one title per line.','tcl-field-hint');hint.id='tcl-books-hint';
    entry.append(fieldLabel,hint,field);field.setAttribute('aria-describedby',hint.id);
    const error=el('p','','tcl-request-error');error.id='tcl-request-error';error.setAttribute('role','alert');error.hidden=true;
    const details=el('div','','tcl-contact-fields');
    function labeled(input,txt,id){const group=el('div','','tcl-field'),label=el('label',txt);input.id=input.id||id;label.htmlFor=input.id;group.append(label,input);details.append(group);}
    labeled(name,'Your name (required)','tcl-name');labeled(email,'Email address (required)','tcl-email');
    name.autocomplete='name';email.autocomplete='email';email.inputMode='email';
    card.append(notice,list,entry,details,error);body.append(card);
    const originalText=field.value.trim();
    const preserveTyped=!!originalText&&originalText!==bag.map(r=>r.title).join('\n');
    if(preserveTyped){bag=[];hadHandoff=false;}
    const reset=form.querySelector('input[type="reset"]');if(reset)reset.hidden=true;
    submit.value='Request My Books';
    function sync(persist=true){
      list.replaceChildren();list.hidden=!bag.length;entry.hidden=!!bag.length;
      notice.hidden=!bag.length;notice.textContent=bag.length+' of 3 books selected. '+LIMIT_TEXT;
      for(const r of bag){
        const li=el('li','','tcl-request-book'),text=el('div','','tcl-request-book-text'),title=el('strong',r.title);title.dir='auto';text.append(title);
        if(r.author){const a=el('span',r.author);a.dir='auto';text.append(a);}
        const remove=button('Remove','tcl-remove');remove.setAttribute('aria-label','Remove '+r.title);
        remove.addEventListener('click',()=>{const i=bag.indexOf(r);bag=bag.filter(x=>x!==r);saveBag(bag);sync();(list.querySelectorAll('button')[Math.min(i,bag.length-1)]||field).focus();});
        li.append(coverFrame(r,null,true),text,remove);list.append(li);
      }
      if(bag.length||hadHandoff)field.value=bag.map(r=>r.title).join('\n');
      field.dispatchEvent(new Event('change',{bubbles:true}));
      hadHandoff=!!bag.length;
      if(persist)saveBag(bag);
    }
    if(!bag.length&&originalText)field.value=originalText;
    sync(!preserveTyped);
    function validate(){
      for(const f of [name,email,field])f.removeAttribute('aria-invalid');
      const messages=[];
      if(!name.value.trim())messages.push([name,'Please enter your name.']);
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()))messages.push([email,'Please enter a valid email address.']);
      if(!field.value.trim())messages.push([field,'Please enter at least one book title.']);
      else if(field.value.split(/\r?\n/).filter(s=>s.trim()).length>LIMIT)messages.push([field,LIMIT_TEXT]);
      if(messages.length){messages.forEach(([f])=>f.setAttribute('aria-invalid','true')); error.hidden=false;error.textContent=messages.map(([,m])=>m).join(' ');messages[0][0].focus();return false;}
      error.hidden=true;return true;
    }
    form.addEventListener('submit',e=>{if(!validate()){e.preventDefault();e.stopImmediatePropagation();}},true);
    for(const f of [name,email,field])f.addEventListener('input',()=>{f.removeAttribute('aria-invalid');error.hidden=true;});
    form.dataset.tclRequest='ready';
  }
  function initLibrary(){
    if(!exactRoute('7787414'))return;
    const root=document.getElementById('tc-library'), lending=document.getElementById('tcl-lending');
    if(!root||!lending||document.getElementById('tcl-reference')||lending.parentElement!==root||root.dataset.tclReady==='true')return;
    const records=[],groups=[];
    for(const list of lending.querySelectorAll(':scope > ul')){
      const heading=list.previousElementSibling;if(heading?.tagName!=='H3')continue;
      const group={list,heading,category:heading.textContent.trim(),records:[]};
      for(const item of list.querySelectorAll(':scope > li')){
        const titleNode=item.querySelector('strong'),title=titleNode?.textContent.trim();if(!title)continue;
        const description=item.querySelector('.tcl-description')?.textContent.trim()||'';
        const copy=item.cloneNode(true);copy.querySelector('.tcl-description')?.remove();
        const author=copy.textContent.trim().slice(title.length).replace(/^\s*[–—-]\s*/,'').trim();
        const cover=item.querySelector('.tcl-cover');
        const r={item,title,author,image:cover?.getAttribute('src')||'',description,group,cover};records.push(r);group.records.push(r);
      }
      if(group.records.length)groups.push(group);
    }
    if(!records.length)return;
    let bag=readBag().map(saved=>records.find(r=>r.title===saved.title)).filter(Boolean);
    let category='',mode='picks';
    const tools=el('div','','tcl-tools'),actions=el('div','','tcl-actions'),searchWrap=el('div','','tcl-search'),search=el('input');
    search.type='search';search.placeholder='Search title or author';search.setAttribute('aria-label','Search catalogue');searchWrap.append(search);
    const bagButton=button('Book bag','tcl-action'), count=el('span','','tcl-bag-count');count.setAttribute('aria-hidden','true');bagButton.append(count);actions.append(searchWrap,bagButton);
    const chips=el('div','','tcl-chip-row');chips.setAttribute('role','group');chips.setAttribute('aria-label','Category');
    const catButtons=new Map();
    for(const [id,label,n] of [['','All categories',records.length],...groups.map(g=>[g.category,g.category,g.records.length])]){
      const b=button(label,'tcl-chip');b.setAttribute('aria-label',label);const total=el('span',String(n));total.setAttribute('aria-hidden','true');b.append(total);b.addEventListener('click',()=>{category=id;render();});chips.append(b);catButtons.set(id,b);
    }
    const summary=el('div','','tcl-summary'),status=el('p','','tcl-status');status.setAttribute('role','status');
    const sort=el('select','','tcl-sort');sort.setAttribute('aria-label','Sort books');
    for(const [value,label] of [['picks','Rabbi’s Picks first'],['title','Title A–Z'],['author','Author A–Z']]){const o=el('option',label);o.value=value;sort.append(o);}
    const clear=button('Clear filters','tcl-text-button');clear.addEventListener('click',()=>{search.value='';category='';mode='picks';sort.value=mode;render();search.focus();});
    summary.append(status,sort,clear);tools.append(actions,chips,summary);root.insertBefore(tools,lending);
    const notice=el('p','','tcl-bag-notice');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');tools.append(notice);
    const picksSection=el('section','','tcl-picks'),picksHeading=el('h2','Rabbi’s Picks'),picksList=el('ul','','tcl-picks-grid');picksSection.append(picksHeading,picksList);tools.before(picksSection);
    const bagDialog=el('dialog','','tcl-dialog'),detailDialog=el('dialog','','tcl-dialog');
    const dialogs=typeof bagDialog.showModal==='function';root.append(bagDialog,detailDialog);
    let opener=null;
    function dialogHead(d,txt,id){d.replaceChildren();const header=el('div','','tcl-dialog-head'),heading=el('h2',txt);heading.id=id;heading.tabIndex=-1;const close=button('×','tcl-close');close.setAttribute('aria-label',d===bagDialog?'Close book bag':'Close book details');close.addEventListener('click',()=>d.close());header.append(heading,close);d.append(header);d.setAttribute('aria-labelledby',id);return heading;}
    for(const d of [bagDialog,detailDialog])d.addEventListener('close',()=>opener?.focus());
    function openDetails(r,b){
      if(!dialogs)return;
      opener=b;const title=dialogHead(detailDialog,r.title,'tcl-detail-title');title.dir='auto';
      const information=el('div','','tcl-detail-info'),copy=el('div');
      if(r.author){const author=el('p',r.author,'tcl-card-author');author.dir='auto';copy.append(author);}
      if(r.description)copy.append(el('p',r.description,'tcl-description'));
      information.append(coverFrame(r),copy);detailDialog.append(information);detailDialog.showModal();title.focus();
    }
    for(const img of root.querySelectorAll('.tcl-spines img')){img.addEventListener('error',()=>{img.hidden=true;},{once:true});if(img.complete&&img.naturalWidth===0)img.hidden=true;}
    const mobile=el('div','','tcl-mobile-bag'),mobileCount=el('span'),checkout=button('Request','tcl-action');mobile.append(mobileCount,checkout);root.append(mobile);
    function handoff(){
      if(!bag.length){location.assign(REQUEST);return;}
      try{sessionStorage.setItem(HANDOFF,JSON.stringify({v:1,created:Date.now(),titles:bag.map(r=>r.title)}));}catch(_){}
      saveBag(bag);location.assign(REQUEST+HASH);
    }
    checkout.addEventListener('click',handoff);
    function updateBag(){
      saveBag(bag);count.textContent=bag.length;bagButton.setAttribute('aria-label','Book bag ('+bag.length+')');mobileCount.textContent=bag.length+' of 3 books';mobile.hidden=!bag.length;
      for(const r of records)for(const b of r.buttons||[]){const added=bag.includes(r);b.textContent=added?'Added ✓':'Add to bag';b.setAttribute('aria-pressed',String(added));b.setAttribute('aria-label',(added?'Remove from bag: ':'Add to bag: ')+r.title);}
    }
    function toggle(r){
      if(bag.includes(r)){bag=bag.filter(b=>b!==r);notice.textContent='';}
      else if(bag.length===LIMIT){notice.textContent=LIMIT_TEXT;return;}
      else{bag.push(r);notice.textContent=bag.length===LIMIT?LIMIT_TEXT:'';}
      updateBag();
    }
    function renderBag(){
      const heading=dialogHead(bagDialog,'Your book bag','tcl-bag-title');
      const msg=el('p',bag.length+' of 3 books selected. '+LIMIT_TEXT,'tcl-selected-note');bagDialog.append(msg);
      if(!bag.length)bagDialog.append(el('p','Your book bag is empty.'));
      else{const list=el('ul','','tcl-request-books');for(const r of bag){const li=el('li','','tcl-request-book'),title=el('strong',r.title);title.dir='auto';const remove=button('Remove','tcl-remove');remove.setAttribute('aria-label','Remove from book bag: '+r.title);remove.addEventListener('click',()=>{const i=bag.indexOf(r);toggle(r);renderBag();(bagDialog.querySelectorAll('.tcl-remove')[Math.min(i,bag.length-1)]||bagDialog.querySelector('h2')).focus();});li.append(coverFrame(r,null,true),title,remove);list.append(li);}bagDialog.append(list);}
      const proceed=button('Continue to request form','tcl-action');proceed.addEventListener('click',handoff);bagDialog.append(proceed);return heading;
    }
    bagButton.addEventListener('click',()=>{if(!dialogs){handoff();return;}opener=bagButton;const h=renderBag();bagDialog.showModal();h.focus();});
    function buildCard(r,item,featured=false){
      const title=el('strong',r.title,'tcl-card-title');title.dir='auto';title.title=r.title;const by=el('span',r.author||'','tcl-card-author');by.dir='auto';by.title=r.author;
      item.replaceChildren(coverFrame(r,featured?null:r.cover),title,by);
      if(featured){const note=el('p',picks.get(r.title),'tcl-pick-note');item.append(note);}
      if(dialogs){const details=button('About this book','tcl-book-details');details.setAttribute('aria-label','About this book: '+r.title);details.addEventListener('click',()=>openDetails(r,details));item.append(details);}
      else if(r.description)item.append(el('p',r.description,'tcl-description'));
      const add=button('Add to bag','tcl-add');add.addEventListener('click',()=>toggle(r));item.append(add);(r.buttons||(r.buttons=[])).push(add);
    }
    for(const r of records)buildCard(r,r.item);
    for(const title of picks.keys()){const r=records.find(x=>x.title===title);if(r){const li=el('li');buildCard(r,li,true);picksList.append(li);}}
    for(const [index,g] of groups.entries()){
      const header=el('div','','tcl-shelf-heading');g.heading.before(header);header.append(g.heading);g.shelf=header;g.list.id='tcl-shelf-'+(index+1);
      if(g.records.length>5){g.more=button('See all '+g.records.length,'tcl-see-all');g.more.setAttribute('aria-controls',g.list.id);g.more.addEventListener('click',()=>{g.expanded=!g.expanded;render();});header.append(g.more);}
    }
    const sortList=el('ul','','tcl-sorted-list');sortList.hidden=true;lending.append(sortList);
    function render(){
      const q=norm(search.value).trim().split(/\s+/).filter(Boolean);let n=0;
      for(const [id,b] of catButtons)b.setAttribute('aria-pressed',String(category===id));
      picksSection.hidden=!!(q.length||category||mode!=='picks');
      sortList.hidden=mode==='picks';
      if(mode!=='picks'){
        for(const g of groups){g.shelf.hidden=g.list.hidden=true;}
        const ordered=[...records].sort(mode==='title'?(a,b)=>a.title.localeCompare(b.title):(a,b)=>(a.author||'\uffff').localeCompare(b.author||'\uffff')||a.title.localeCompare(b.title));
        for(const r of ordered){sortList.append(r.item);const match=(!category||r.group.category===category)&&q.every(word=>norm([r.title,r.author,r.description,r.group.category].join(' ')).includes(word));r.item.hidden=!match;if(match)n++;}
      }else for(const g of groups){
        const ordered=[...g.records];
        if(mode==='title')ordered.sort((a,b)=>a.title.localeCompare(b.title));
        if(mode==='author')ordered.sort((a,b)=>(a.author||'\uffff').localeCompare(b.author||'\uffff')||a.title.localeCompare(b.title));
        if(mode==='picks')ordered.sort((a,b)=>Number(picks.has(b.title))-Number(picks.has(a.title)));
        const expanded=!!(q.length||category||g.expanded||mode!=='picks');let shown=0;
        for(const r of ordered){g.list.append(r.item);const match=(!category||g.category===category)&&q.every(word=>norm([r.title,r.author,r.description,g.category].join(' ')).includes(word));if(match){n++;shown++;}r.item.hidden=!match||(!expanded&&shown>5);}
        g.shelf.hidden=g.list.hidden=shown===0;
        if(g.more){g.more.hidden=!!(q.length||category||mode!=='picks');g.more.textContent=g.expanded?'Show fewer':'See all '+g.records.length;g.more.setAttribute('aria-expanded',String(expanded));}
      }
      lending.hidden=!n;status.textContent=n?n+' '+(n===1?'book':'books'):'No results. Try a different title or clear the search.';clear.hidden=!q.length&&!category&&mode==='picks';
    }
    search.addEventListener('input',render);sort.addEventListener('change',()=>{mode=sort.value;render();});
    root.querySelector('.tcl-intro-links a')?.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();search.focus();});
    const fallback=root.querySelector('.tcl-fallback-links');if(fallback)fallback.hidden=true;
    root.dataset.tclReady='true';updateBag();render();
  }
  function start(){initRequest();initLibrary();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
