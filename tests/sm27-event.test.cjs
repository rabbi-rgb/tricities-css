const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname,'../sm27-event.js'),'utf8');
function fixture(id='24537', initial='', hidden=false) {
  const dom = new JSDOM('<form id="RegisterSinglePage" class="view_form"><div id="Performances"><input id="reservation_res1_firstName"></div><div><span>Additional Donation</span><div><input id="TotalDonation" name="donation"></div></div></form>', {url:'https://www.jewishtricities.com/tools/events/register_cdo/eventid/'+id, runScripts:'outside-only', pretendToBeVisual:true});
  const {window:w}=dom; const d=w.document;
  w.HTMLElement.prototype.getClientRects=function(){return this.hidden?[]:[{}]};
  const field=d.getElementById('TotalDonation'); field.value=initial; field.hidden=hidden;
  let changes=0; field.addEventListener('input',()=>changes++); field.addEventListener('change',()=>changes++);
  w.eval(source); d.dispatchEvent(new w.Event('DOMContentLoaded'));
  return {dom,w,d,field,changes:()=>changes};
}
const settle=()=>new Promise(resolve=>setTimeout(resolve,50));
test('SM27 gift buttons update native donation exactly once per choice, custom persists, no duplicate UI',async()=>{
  const {dom,w,d,field,changes}=fixture();
  assert.equal(field.value,'25'); assert.equal(changes(),1);
  assert.equal(d.querySelectorAll('#tcSm27Intro').length,1);
  assert.equal(d.querySelectorAll('#tcSm27GiftChoices').length,1);
  d.querySelector('button[data-rate="50"]').click(); assert.equal(field.value,'50'); assert.equal(changes(),2);
  d.querySelector('button[data-rate="custom"]').click(); field.value='0'; field.dispatchEvent(new w.Event('input',{bubbles:true}));
  w.dispatchEvent(new w.Event('load')); assert.equal(field.value,'0');
  assert.equal(d.querySelectorAll('#tcSm27GiftChoices').length,1);
  assert.equal(d.querySelector('#TotalDonation'),field);
  field.value=''; field.dispatchEvent(new w.Event('input',{bubbles:true})); d.querySelector('#tcSm27GiftChoices').remove(); await settle(); assert.equal(field.value,''); assert.equal(d.querySelectorAll('#tcSm27GiftChoices').length,1); await settle(); dom.window.close();
});
test('two guests pay selected rate per person; other event is unchanged; native restored value is retained',async()=>{
  const a=fixture(); const added=a.d.createElement('input'); added.id='reservation_res2_firstName'; a.d.getElementById('Performances').append(added);
  a.d.querySelector('button[data-rate="36"]').click(); assert.equal(a.field.value,'72'); await settle(); a.dom.window.close();
  const b=fixture('24525'); assert.equal(b.field.value,''); assert.equal(b.d.querySelector('#tcSm27Intro'),null);await settle(); b.dom.window.close();
  const c=fixture('24537','11'); assert.equal(c.field.value,'11');await settle(); c.dom.window.close();
});
test('first step remains untouched; revealing donation sets default, hiding it hides choice controls',async()=>{
  const a=fixture('24537','',true); assert.equal(a.field.value,''); assert.equal(a.d.getElementById('tcSm27GiftChoices'),null);
  a.field.hidden=false; await settle(); assert.equal(a.field.value,'25');
  const second=a.d.createElement('input'); second.id='reservation_res2_firstName'; a.d.getElementById('Performances').append(second); await settle(); assert.equal(a.field.value,'50');
  a.field.hidden=true; await settle(); assert.equal(a.d.getElementById('tcSm27GiftChoices').hidden,true);
  a.dom.window.close();
});
