const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const code=fs.readFileSync('us-donation-layout.js','utf8');
function pointerClick(w, element){
 element.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));
}
const waitForAdvance=()=>new Promise(r=>setTimeout(r,160));
function fixture(aid='6406028'){
 const dom=new JSDOM(`<link rel="canonical" href="https://www.jewishtricities.com/templates/articlecco_cdo/aid/${aid}/jewish/Partner-with-us.htm"><form id="6406028"><ul class="form-section"><li id="id_12">Intro</li><li id="id_3"><input id="first_3" name="first"></li><li id="id_4"><input name="email"></li><li id="id_8"><div id="cid_8"><div class="form-multiple-column"><span class="form-radio-item"><input type="radio" id="input_8_0" name="amount" value="50.00"></span><input type="radio" id="other_8" name="amount"><input type="number" id="input_8" name="other" min="1" disabled></div></div></li><li id="id_15"><input id="input_15" type="checkbox" value="Monthly"></li><li id="id_14">Total</li><li id="id_7"><input name="card"></li><li id="id_13"><textarea name="comments"></textarea></li><li id="id_2"><button type="submit">Submit</button></li></ul></form>`,{runScripts:'outside-only'});
 dom.window.HTMLElement.prototype.scrollIntoView=function(){};
 return dom;
}
test('U.S. gift-first presentation preserves native nodes, listeners and values across repeated initialization',()=>{
 const {window:w}=fixture();const f=w.document.forms[0],nodes=[...f.elements];let changed=0;nodes[0].addEventListener('change',()=>changed++);
 const recurring=f.querySelector('#input_15');let frequencyChanges=0;recurring.addEventListener('change',()=>frequencyChanges++);
 w.eval(code);w.eval(code);
 const next=f.querySelectorAll('.tc-us-next');assert.equal(next.length,1);assert(next[0].hidden);assert.equal(next[0].type,'button');
 const frequency=f.querySelectorAll('.tc-us-frequency');assert.equal(frequency.length,1);
 const frequencyButtons=frequency[0].querySelectorAll('button');assert.equal(frequencyButtons.length,2);
 assert.equal(frequencyButtons[0].getAttribute('aria-pressed'),'true');assert.equal(frequencyButtons[1].getAttribute('aria-pressed'),'false');
 frequencyButtons[1].click();assert(recurring.checked);assert.equal(frequencyChanges,1);assert.equal(frequencyButtons[1].getAttribute('aria-pressed'),'true');
 assert.equal(f.querySelectorAll('#cid_8 .form-multiple-column').length,0);assert(f.querySelector('.tc-us-amount-grid'));assert(nodes.every(n=>n.isConnected&&n.form===f));
 assert.equal(w.document.querySelector('#input_8_0').value,'50.00');assert.equal(w.document.querySelector('#input_8').min,'1');assert(w.document.querySelector('#input_8').disabled);
 assert(w.document.querySelector('#id_3').hidden);assert(!w.document.querySelector('#id_8').hidden);
 nodes[0].dispatchEvent(new w.Event('change'));assert.equal(changed,1);w.close();
});
test('preset selection advances automatically and the same selection works again after Back',async()=>{
 const {window:w}=fixture();w.eval(code);const d=w.document,f=d.forms[0],radio=d.querySelector('#input_8_0');
 pointerClick(w,radio);await waitForAdvance();
 assert.equal(f.dataset.tcUsStep,'2');assert.equal(d.activeElement.className,'tc-us-details-title');
 d.querySelector('.tc-us-back').click();assert(radio.checked);assert.equal(f.dataset.tcUsStep,'1');
 pointerClick(w,radio);await waitForAdvance();assert.equal(f.dataset.tcUsStep,'2');w.close();
});
test('non-pointer preset selection stays on step one and exposes a keyboard Continue control',async()=>{
 const {window:w}=fixture();try{
  w.eval(code);const d=w.document,f=d.forms[0],radio=d.querySelector('#input_8_0'),next=d.querySelector('.tc-us-next');
  radio.click();await waitForAdvance();assert(radio.checked);assert.equal(f.dataset.tcUsStep,'1');assert(!next.hidden);
  next.click();assert.equal(f.dataset.tcUsStep,'2');assert.equal(d.activeElement.className,'tc-us-details-title');
 }finally{w.close();}
});
test('Other waits for completion; moving to monthly does not advance a partial gift; Enter cannot submit',async()=>{
 const {window:w}=fixture();w.eval(code);const d=w.document,f=d.forms[0],other=d.querySelector('#input_8');
 d.querySelector('#other_8').checked=true;other.disabled=false;other.value='1';other.dispatchEvent(new w.Event('input',{bubbles:true}));
 await new Promise(r=>setTimeout(r,160));assert.equal(f.dataset.tcUsStep,'1');
 other.dispatchEvent(new w.FocusEvent('blur',{relatedTarget:d.querySelector('#input_15')}));await new Promise(r=>setTimeout(r,160));assert.equal(f.dataset.tcUsStep,'1');
 other.value='125';const event=new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true});other.dispatchEvent(event);
 assert(event.defaultPrevented);assert.equal(f.dataset.tcUsStep,'2');assert.equal(other.value,'125');
 d.querySelector('.tc-us-back').click();other.value='';const submit=new w.Event('submit',{bubbles:true,cancelable:true});f.dispatchEvent(submit);assert(submit.defaultPrevented);assert.equal(f.dataset.tcUsStep,'1');w.close();
});
test('switching rapidly from preset to Other cancels automatic progression',async()=>{
 const {window:w}=fixture();w.eval(code);const d=w.document;pointerClick(w,d.querySelector('#input_8_0'));assert(d.querySelector('#input_8_0').checked);pointerClick(w,d.querySelector('#other_8'));
 await new Promise(r=>setTimeout(r,180));assert.equal(d.forms[0].dataset.tcUsStep,'1');assert(d.querySelector('#other_8').checked);w.close();
});
test('one panel slides per navigation, cleans up, and respects reduced motion',async()=>{
 const {window:w}=fixture();w.eval(code);const d=w.document,list=d.querySelector('.form-section'),form=d.forms[0];
 assert(!list.classList.contains('tc-us-page-forward'));pointerClick(w,d.querySelector('#input_8_0'));await waitForAdvance();
 assert(list.classList.contains('tc-us-page-forward'));assert(form.classList.contains('tc-us-page-moving'));
 assert.equal(d.querySelectorAll('.tc-us-page-forward').length,1);list.dispatchEvent(new w.Event('animationend',{bubbles:true}));
 assert(!form.classList.contains('tc-us-page-moving'));assert(!list.classList.contains('tc-us-page-forward'));
 d.querySelector('.tc-us-back').click();assert(list.classList.contains('tc-us-page-back'));list.dispatchEvent(new w.Event('animationend',{bubbles:true}));
 w.matchMedia=()=>({matches:true});pointerClick(w,d.querySelector('#input_8_0'));await waitForAdvance();
 assert.equal(form.dataset.tcUsStep,'2');assert(!list.classList.contains('tc-us-page-forward'));assert(!form.classList.contains('tc-us-page-moving'));w.close();
});
test('unrelated page remains unchanged and receives no staged controls',()=>{
 const {window:w}=fixture('4970020');const before=w.document.body.innerHTML;w.eval(code);assert.equal(w.document.body.innerHTML,before);w.close();
});
test('every layout selector stays behind the exact U.S. page and native form guard',()=>{
 const css=fs.readFileSync('us-donation-palette.css','utf8');const dom=new JSDOM('<style></style>');dom.window.document.querySelector('style').textContent=css;
 const canonical='html:has(link[rel="canonical"][href*="/aid/6406028/"])';
 const guards=[':has(form[id="6406028"])', ':where(:has(form[id="6406028"]))'].map(form=>canonical+form);
 let count=0;
 function walk(rules){for(const rule of rules){if(rule.cssRules)walk(rule.cssRules);if(!rule.selectorText)continue;let depth=0,part='';for(const c of rule.selectorText+','){if(c==='('||c==='[')depth++;if(c===')'||c===']')depth--;if(c===','&&depth===0){count++;assert(guards.some(g=>part.trim().startsWith(g)),part);part='';}else part+=c;}}}
 walk(dom.window.document.styleSheets[0].cssRules);assert(count>100,'the stylesheet and its nested media rules were parsed');dom.window.close();
});
