(function () {
  'use strict';
  const requestKey='tc.library.request.v1',requestPath='/article.asp?aid=7787465',requestHash='#library-request';
  const requestRoutes=[requestPath,'/templates/articlecco_cdo/aid/7787465/jewish/Library-Book-Request.htm'];
  function initRequestForm(){
    if(!requestRoutes.some(route=>location.href===location.origin+route+requestHash))return;
    const form=document.querySelector('#co_content_container form#form1[method="post"]');
    const field=form?.querySelector('textarea[name="Books"][required]');
    if(!field||!form.querySelector('input[name="Name"][required]')||!form.querySelector('input[name="Email"][required]')||!form.querySelector('input[type="submit"][name="SubmitCCO"]')||!form.querySelector('input[name="FormCCOSubmited"]'))return;
    if(form.action!==location.origin+'/templates/articlecco.asp?aid=7787465'||form.nextElementSibling?.id==='tcl-request-summary')return;
    let payload=null;
    try{payload=JSON.parse(sessionStorage.getItem(requestKey)||'null');}catch(_){}
    const age=Date.now()-payload?.created;
    const valid=payload?.v===1&&Number.isFinite(age)&&age>=0&&age<15*60*1000&&Array.isArray(payload.titles)&&payload.titles.length>0&&payload.titles.length<=179&&payload.titles.every(t=>typeof t==='string'&&t.trim()&&t.length<=300);
    const notice=document.createElement('p');notice.setAttribute('role','status');notice.className='tcl-request-summary';notice.id='tcl-request-summary';
    if(!valid){
      notice.textContent='Your book list was not transferred. Return to the Library and open the request from your book bag. ';
      const link=document.createElement('a');link.href='/7787414';link.textContent='Return to the Library';notice.append(link);
    }else{
      const titles=payload.titles.map(t=>t.replace(/[\r\n]+/g,' ').trim());
      const list=titles.join('\n')+'\n';
      const existing=field.value.trim();
      const message=existing===list.trim()?field.value:list+existing;
      if(field.maxLength<0||message.length<=field.maxLength){
        field.value=message;
        field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));
        try{sessionStorage.removeItem(requestKey);}catch(_){}
        // Remove the handoff marker after the one-time fill, without reloading the form.
        try{history.replaceState(history.state,'',location.pathname+location.search);}catch(_){}
        notice.textContent=titles.length+' selected '+(titles.length===1?'book is':'books are')+' already in the Books field. Fill in your details, then choose Submit.';
      }else{notice.textContent='Your selected titles would not all fit in the Books field. Return to the Library and try a shorter list.';}
    }
    form.after(notice);
  }
  function isLibraryRoute(){
    const url=new URL(window.location.href), path=url.pathname.toLowerCase();
    if(/^\/(?:7787414|library)\/?$/.test(path) || /^\/templates\/[^/]+\/aid\/7787414(?:\/|$)/.test(path))return true;
    const articleIds=[...url.searchParams].filter(([key])=>key.toLowerCase()==='aid').map(([,value])=>value);
    return /^\/(?:article\.asp|net\/templates\/articlecco\.asp)$/.test(path) && articleIds.length===1 && articleIds[0]==='7787414';
  }
  function init(){
    if(!isLibraryRoute())return;
    const root=document.getElementById('tc-library'), lending=document.getElementById('tcl-lending'), reference=document.getElementById('tcl-reference');
    if(!root||!lending||!reference||lending.parentElement!==root||reference.parentElement!==root||root.dataset.tclReady==='true')return;
    const records=[], groups=[];
    for(const [collection,section] of [['lending',lending],['reference',reference]]){
      for(const list of section.querySelectorAll(':scope > ul')){
        const heading=list.previousElementSibling;
        if(!heading||heading.tagName!=='H3')continue;
        const category=heading.textContent.trim(), group={list,heading,section,collection,category,records:[]};
        for(const item of list.querySelectorAll(':scope > li')){
          const strong=item.querySelector('strong'),title=strong?.textContent.trim();
          if(!title)continue;
          const record={item,title,category,collection,text:item.textContent,group};group.records.push(record);records.push(record);
        }
        if(group.records.length)groups.push(group);
      }
    }
    if(!records.length||!groups.length)return;
    const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;};
    const button=(text,cls)=>{const b=el('button',text,cls);b.type='button';return b;};
    const norm=s=>String(s||'').normalize('NFKD').toLocaleLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'');
    const tools=el('div','','tcl-tools'), toolsHeading=el('h2','Browse the catalogue','tcl-sr-only'), filters=el('div','','tcl-filters'), actions=el('div','','tcl-actions'),status=el('p','','tcl-status');
    toolsHeading.tabIndex=-1;
    status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const search=el('input');search.type='search';search.placeholder='Search title, author or topic';search.setAttribute('aria-label','Search catalogue');
    const searchWrap=el('div','','tcl-search');searchWrap.append(search);actions.append(searchWrap);
    const collections=el('div','','tcl-chip-row'),categories=el('div','','tcl-chip-row'),summary=el('div','','tcl-summary');
    for(const [node,label] of [[collections,'Collection'],[categories,'Category']]){node.setAttribute('role','group');node.setAttribute('aria-label',label);}
    let selectedCollection='',selectedCategory='';
    const collectionButtons=new Map(),categoryButtons=new Map();
    const inCollection=r=>!selectedCollection||r.collection===selectedCollection;
    function chip(label,count,onClick){
      const b=button(label,'tcl-chip');const total=el('span',String(count));total.setAttribute('aria-hidden','true');b.append(total);b.setAttribute('aria-label',label);b.setAttribute('aria-pressed','false');b.addEventListener('click',onClick);return b;
    }
    for(const [id,label] of [['','All books'],['lending','Lending'],['reference','Reference']]){
      const b=chip(label,records.filter(r=>!id||r.collection===id).length,()=>chooseCollection(id));collections.append(b);collectionButtons.set(id,b);
    }
    function chooseCollection(value){selectedCollection=value;selectedCategory='';updateCategories();render();}
    function updateCategories(){
      const counts=new Map();for(const r of records.filter(inCollection)){counts.set(r.category,(counts.get(r.category)||0)+1);}
      const entries=[['','All categories',records.filter(inCollection).length],...[...counts].map(([label,count])=>[label,label,count])];
      categories.replaceChildren();categoryButtons.clear();
      for(const [id,label,count] of entries){
        const b=chip(label,count,()=>{selectedCategory=id;render();});categories.append(b);categoryButtons.set(id,b);
      }
    }
    updateCategories();
    const reset=button('Clear filters','tcl-add');reset.addEventListener('click',()=>{search.value='';chooseCollection('');search.focus();});
    summary.append(status,reset);filters.append(collections,categories);tools.append(toolsHeading,actions,filters,summary);
    const dialog=el('dialog'),bag=new Set();
    const dialogSupported=typeof dialog.showModal==='function';
    const bagButton=button('Book bag','tcl-action'),bagCount=el('span','0','tcl-bag-count');bagCount.setAttribute('aria-hidden','true');bagButton.append(bagCount);
    function updateBag(){
      bagCount.textContent=String(bag.size);bagButton.setAttribute('aria-label','Book bag ('+bag.size+')');
      for(const r of records){if(r.button)r.button.setAttribute('aria-pressed',String(bag.has(r)));}
    }
    function renderBag(){
      dialog.replaceChildren();const heading=el('h2','Your book bag');heading.id='tcl-bag-title';heading.tabIndex=-1;
      const close=button('×','tcl-close');close.setAttribute('aria-label','Close book bag');close.addEventListener('click',()=>dialog.close());
      const header=el('div','','tcl-dialog-heading');header.append(heading,close);dialog.append(header);
      if(!bag.size){dialog.append(el('p','Your book bag is empty. Add titles from the lending collection.'));}
      else{
        const ol=el('ol');
        for(const r of bag){
          const li=el('li',r.title),remove=button('Remove','tcl-add');
          remove.setAttribute('aria-label','Remove from bag: '+r.title);
          remove.addEventListener('click',()=>{
            const index=[...bag].indexOf(r);bag.delete(r);updateBag();renderBag();
            const remaining=dialog.querySelectorAll('ol button');
            (remaining[Math.min(index,remaining.length-1)]||dialog.querySelector('h2'))?.focus();
          });
          li.append(remove);ol.append(li);
        }
        const msg=el('p','Continue to the request form. Your selected books will already be listed. We’ll confirm availability and arrange pickup. This is not a reservation.');
        const checkout=button('Continue to request form','tcl-action');
        const notice=el('p','','tcl-status');notice.setAttribute('role','status');
        checkout.addEventListener('click',()=>{
          const titles=[...bag].map(r=>r.title);
          try{
            const payload=JSON.stringify({v:1,created:Date.now(),titles});
            sessionStorage.setItem(requestKey,payload);
            if(sessionStorage.getItem(requestKey)!==payload)throw new Error('Storage unavailable');
          }catch(_){notice.textContent='Your browser could not carry over the book list. Your choices are still here. Try again with site storage enabled.';return;}
          location.assign(requestPath+requestHash);
        });
        dialog.append(ol,msg,checkout,notice);
      }
    }
    for(const r of records){
      const title=r.item.querySelector('strong');title.dir='auto';
      const author=r.text.trim().slice(r.title.length).replace(/^\s*[–—-]\s*/,'').trim();
      const cover=r.item.querySelector('.tcl-cover');
      r.item.replaceChildren(...(cover?[cover,title]:[title]));
      r.item.append(el('span',r.collection==='lending'?'Lending':'Reference · on-site','tcl-card-kind'));
      if(author){const byline=el('span',author,'tcl-card-author');byline.dir='auto';r.item.append(byline);}
    }
    for(const img of root.querySelectorAll('img.tcl-cover, .tcl-spines img')){
      const drop=()=>{img.hidden=true;};img.addEventListener('error',drop,{once:true});
      if(img.complete&&img.naturalWidth===0)drop();
    }
    if(dialogSupported){
      dialog.setAttribute('aria-labelledby','tcl-bag-title');root.append(dialog);
      bagButton.addEventListener('click',()=>{renderBag();dialog.showModal();dialog.querySelector('h2')?.focus();});
      dialog.addEventListener('close',()=>{if(bagButton.isConnected)bagButton.focus();});
      actions.append(bagButton);
      for(const r of records.filter(r=>r.collection==='lending')){
        r.button=button('Add to bag','tcl-add');r.button.setAttribute('aria-label','Add to bag: '+r.title);r.button.addEventListener('click',()=>{if(bag.has(r))bag.delete(r);else bag.add(r);updateBag();});r.item.append(r.button);
      }
      updateBag();
    }
    const shelfLimit=5;
    for(const [index,g] of groups.entries()){
      const shelf=el('div','','tcl-shelf-heading');g.heading.before(shelf);shelf.append(g.heading);
      g.list.id='tcl-shelf-'+(index+1);g.shelf=shelf;
      if(g.records.length>shelfLimit){
        g.more=button('See all '+g.records.length,'tcl-see-all');g.more.setAttribute('aria-controls',g.list.id);
        g.more.addEventListener('click',()=>{g.expanded=!g.expanded;render();});shelf.append(g.more);
      }
    }
    function render(){
      const q=norm(search.value).trim().split(/\s+/).filter(Boolean);
      for(const [id,b] of collectionButtons)b.setAttribute('aria-pressed',String(id===selectedCollection));
      for(const [id,b] of categoryButtons)b.setAttribute('aria-pressed',String(id===selectedCategory));
      let count=0;
      for(const g of groups){
        const open=!!(q.length||selectedCategory||g.expanded);let shown=0;
        for(const r of g.records){
          const matches=inCollection(r)&&(!selectedCategory||selectedCategory===r.category)&&q.every(word=>norm(r.text+' '+r.category).includes(word));
          if(matches){shown++;count++;}r.item.hidden=!matches||(!open&&shown>shelfLimit);
        }
        g.list.hidden=g.shelf.hidden=shown===0;
        if(g.more){
          g.more.hidden=!!(q.length||selectedCategory);
          g.more.textContent=g.expanded?'Show fewer':'See all '+g.records.length;
          g.more.setAttribute('aria-label',(g.expanded?'Show fewer: ':'See all '+g.records.length+': ')+g.category);
          g.more.setAttribute('aria-expanded',String(open));
        }
      }
      lending.hidden=!groups.some(g=>g.section===lending&&!g.list.hidden);reference.hidden=!groups.some(g=>g.section===reference&&!g.list.hidden);
      status.textContent=count?count+' catalogue '+(count===1?'entry':'entries'):'No matching books. Try another search.';
      reset.hidden=!q.length&&!selectedCollection&&!selectedCategory;
    }
    root.insertBefore(tools,lending);
    search.addEventListener('input',render);
    const browseLink=root.querySelector('.tcl-intro-links a[href="#tcl-lending"]');
    browseLink?.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();search.value='';chooseCollection('');search.focus();
    });
    const fallbackLinks=root.querySelector('.tcl-fallback-links');if(fallbackLinks)fallbackLinks.hidden=true;
    root.dataset.tclReady='true';render();
  }
  function start(){initRequestForm();init();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
