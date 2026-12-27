(function () {
  'use strict';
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
    const tools=el('div','','tcl-tools'), toolsHeading=el('h2','Browse the catalogue'), filters=el('div','','tcl-filters'), actions=el('div','','tcl-actions'),status=el('p','','tcl-status');
    toolsHeading.tabIndex=-1;
    status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const search=el('input');search.type='search';search.placeholder='Search title, author or topic';
    const collection=el('select'),category=el('select');
    function addOption(select,value,label){const opt=el('option',label);opt.value=value;select.append(opt);}
    addOption(collection,'','All books');addOption(collection,'lending','Lending library');addOption(collection,'reference','Reference library');
    function updateCategories(){
      const previous=category.value;
      const labels=[...new Set(records.filter(r=>!collection.value||r.collection===collection.value).map(r=>r.category))].sort((a,b)=>a.localeCompare(b));
      category.replaceChildren();addOption(category,'','All categories');labels.forEach(c=>addOption(category,c,c));
      category.value=labels.includes(previous)?previous:'';
    }
    updateCategories();
    for(const [label,input] of [['Search catalogue',search],['Collection',collection],['Category',category]]){const l=el('label',label);l.append(input);filters.append(l);}
    const reset=button('Clear filters','tcl-add');reset.addEventListener('click',()=>{search.value='';collection.value='';updateCategories();category.value='';render();search.focus();});
    actions.append(reset,status);tools.append(toolsHeading,filters,actions);
    const dialog=el('dialog'),bag=new Set();let returnFocus=null;
    const dialogSupported=typeof dialog.showModal==='function';
    const bagButton=button('Book bag (0)','tcl-action');
    function updateBag(){
      bagButton.textContent='Book bag ('+bag.size+')';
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
        const msg=el('p','Copy your list, open the contact form, and paste it into the Message field. We will confirm availability and arrange pickup. Your books are not reserved until we confirm.');
        const textarea=el('textarea');textarea.readOnly=true;textarea.setAttribute('aria-label','Book request list');textarea.value='Library book request:\n'+[...bag].map(r=>'- '+r.title).join('\n');
        const actions=el('div','','tcl-bag-actions'), notice=el('p','','tcl-status');
        notice.setAttribute('role','status');
        const copy=button('Copy book list','tcl-add');copy.addEventListener('click',async()=>{
          try{await navigator.clipboard.writeText(textarea.value);notice.textContent='Book list copied.';}
          catch(_){textarea.focus();textarea.select();notice.textContent='Copy the highlighted list to continue.';}
        });
        const contact=el('a','Open contact form','tcl-action');contact.href='/tools/feedback.asp';
        actions.append(copy,contact);dialog.append(ol,msg,textarea,actions,notice);
      }
    }
    for(const r of records){
      const title=r.item.querySelector('strong');title.dir='auto';
      const author=r.text.trim().slice(r.title.length).replace(/^\s*[–—-]\s*/,'').trim();
      r.item.replaceChildren(title);
      r.item.append(el('span',r.collection==='lending'?'Lending':'Reference · on-site','tcl-card-kind'));
      if(author){const byline=el('span',author,'tcl-card-author');byline.dir='auto';r.item.append(byline);}
    }
    if(dialogSupported){
      dialog.setAttribute('aria-labelledby','tcl-bag-title');root.append(dialog);
      bagButton.addEventListener('click',()=>{returnFocus=document.activeElement;renderBag();dialog.showModal();dialog.querySelector('h2')?.focus();});
      dialog.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus();returnFocus=null;});
      actions.prepend(bagButton);
      for(const r of records.filter(r=>r.collection==='lending')){
        r.button=button('Add to bag','tcl-add');r.button.setAttribute('aria-label','Add to bag: '+r.title);r.button.addEventListener('click',()=>{if(bag.has(r))bag.delete(r);else bag.add(r);updateBag();});r.item.append(r.button);
      }
      updateBag();
    }
    function render(){
      const q=norm(search.value).trim().split(/\s+/).filter(Boolean);
      let count=0;
      for(const g of groups){let shown=0;for(const r of g.records){const visible=(!collection.value||collection.value===r.collection)&&(!category.value||category.value===r.category)&&q.every(word=>norm(r.text+' '+r.category).includes(word));r.item.hidden=!visible;if(visible){shown++;count++;}}g.list.hidden=shown===0;g.heading.hidden=shown===0;}
      lending.hidden=!groups.some(g=>g.section===lending&&!g.list.hidden);reference.hidden=!groups.some(g=>g.section===reference&&!g.list.hidden);
      status.textContent=count?count+' catalogue '+(count===1?'entry':'entries'):'No matching books. Try another search.';
    }
    root.insertBefore(tools,lending);
    search.addEventListener('input',render);collection.addEventListener('change',()=>{updateCategories();render();});category.addEventListener('change',render);
    for(const [id,value] of [['tcl-lending','lending'],['tcl-reference','reference']]){
      const browseLink=[...root.querySelectorAll('.tcl-intro-links a')].find(link=>link.hash==='#'+id);
      browseLink?.addEventListener('click',event=>{
        if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
        event.preventDefault();search.value='';collection.value=value;updateCategories();category.value='';render();
        toolsHeading.focus();
      });
    }
    root.dataset.tclReady='true';render();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
