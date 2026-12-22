const {test} = require('node:test');
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const code = require('node:fs').readFileSync('homepage-polish.js','utf8').split('\n// Homepage only.')[1];
const widget=(href,image,name='Program')=>'<div class="sneak_peek"><div class="widget_content"><div class="thumbnail">'+image+'</div><h6><a href="'+href+'">'+name+'</a></h6></div></div>';
const tile=(id,name)=>'<a href="/'+id+'" class="program"><img src="/'+id+'.jpg"><span>'+name+'</span></a>';
const create=widgets=>{
 const dom=new JSDOM('<div class="hp-table"><div class="sneak-peek-container">'+widgets+'</div></div><main id="tc-home-v3"><div class="hero-slide"><h1>Welcome</h1></div><section id="programs">'+tile(6488377,'Shabbat Services')+tile(6326564,'Hebrew School')+tile(5917093,'Adult Education')+tile(5917310,'Holiday Celebrations')+tile(5917337,'Community Events')+tile(6140139,'Teen Programs')+'</section></main>',{url:'https://www.jewishtricities.com/',runScripts:'outside-only'});
 dom.window.eval('//'+code);
 const d=dom.window.document;
 return {dom,d,imgs:[...d.querySelectorAll('#programs img')]};
};
const tick=()=>new Promise(r=>setImmediate(r));
test('programs follow CMS links even after reordering and use lazy and background sources',async()=>{
 const {dom,d,imgs}=create(widget('/templates/section_cdo/aid/6326564/jewish/School.htm','<img src="/spacer.gif" data-src="/media/images/1403/school.jpg">')+widget('/6488377','<img style="background-image:url(https://w2.chabad.org/media/images/1403/new.jpg)" src="/spacer.gif">'));
 assert.equal(imgs[0].src,'https://w2.chabad.org/media/images/1403/new.jpg');
 assert.match(imgs[1].src,/school.jpg$/);
 assert.equal(imgs[0].parentElement.pathname,'/6488377');
 d.querySelector('.thumbnail img').dataset.src='/media/images/1403/new-school.jpg';
 await tick();
 assert.match(imgs[1].src,/new-school.jpg$/);
 imgs[1].dispatchEvent(new dom.window.Event('error'));
 assert.equal(imgs[1].getAttribute('src'),'https://www.jewishtricities.com/6326564.jpg');
 dom.window.close();
});
test('missing, unrelated and ambiguous CMS widgets retain the original photos',async()=>{
 const img='<img src="/media/images/1403/photo.png">';
 const {dom,d,imgs}=create(widget('/1234567',img,'Shabbat Services')+widget('/6326564',img).repeat(2));
 assert.equal(imgs[0].getAttribute('src'),'/6488377.jpg');
 assert.equal(imgs[1].getAttribute('src'),'/6326564.jpg');
 d.querySelector('.sneak-peek-container').innerHTML=widget('/shabbat',img,'Shabbat Services')+widget('/6326564','<img src="https://other.example/media/images/test.png">');
 await tick();
 assert.match(imgs[0].src,/photo.png$/);
 assert.equal(imgs[1].getAttribute('src'),'/6326564.jpg');
 dom.window.close();
});
test('higher resolution school photo replaces only the matching CMS thumbnail and follows later CMS edits',async()=>{
 const {dom,d,imgs}=create(widget('/6326564','<img src="https://w2.chabad.org/media/images/1402/hZjB14026951.png">'));
 assert.match(imgs[1].src,/program-hebrew-school.webp$/);
 imgs[1].dispatchEvent(new dom.window.Event('error'));
 assert.match(imgs[1].src,/hZjB14026951.png$/);
 imgs[1].dispatchEvent(new dom.window.Event('error'));
 assert.match(imgs[1].src,/6326564.jpg$/);
 d.querySelector('.thumbnail img').src='/media/images/1403/new-school.png';
 await tick();
 assert.match(imgs[1].src,/new-school.png$/);
 dom.window.close();
});
test('all six full-resolution originals are scoped to their CMS article and thumbnail',async()=>{
 const programs=[
  [6488377,'OaeF14026884','shabbat'],
  [6326564,'hZjB14026951','hebrew-school'],
  [5917093,'iWdP14026938','adult-education'],
  [5917310,'mQnu14026939','holidays'],
  [5917337,'GtBJ14026942','community'],
  [6140139,'jqQF14026941','teen']
 ];
 const {dom,d,imgs}=create(programs.map(([id,source])=>widget('/'+id,'<img src="/media/images/1402/'+source+'.png">')).reverse().join(''));
 for (let i=0;i<programs.length;i++){
  const [id,source,name]=programs[i];
  assert.equal(imgs[i].src,'https://rabbi-rgb.github.io/tricities-css/images/program-'+name+'.webp');
  assert.equal(imgs[i].parentElement.pathname,'/'+id);
  assert.equal(imgs[i].dataset.tcProgramSource,'https://www.jewishtricities.com/media/images/1402/'+source+'.png');
 }
 const first=d.querySelector('.sneak_peek img');
 first.src='/media/images/1403/updated-teen.png';
 await tick();
 assert.match(imgs[5].src,/updated-teen.png$/);
 imgs[0].dispatchEvent(new dom.window.Event('error'));
 assert.match(imgs[0].src,/OaeF14026884.png$/);
 dom.window.close();
});
