const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const header=fs.readFileSync("deployment/chabadone-header.html","utf8"),footer=fs.readFileSync("deployment/chabadone-footer.html","utf8");
const getScript=id=>header.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const calls=[...header.matchAll(/<script>(window\.tcLoadPageAsset\([^\n]*?\);)<\/script>/g),...footer.matchAll(/<script>(window\.tcLoadPageAsset\([^\n]*?\);)<\/script>/g)].map(m=>m[1]);
function route(path,search='',canonical='',selectors=[]){
 const added=[],doc={body:{classList:{contains:name=>name==='home'&&path==='/'&&!search.includes('aid=')}},querySelector:q=>q==='link[rel="canonical"]'?(canonical?{href:canonical}:null):selectors.includes(q)?{}:null,createElement:tag=>({tag,attrs:{},setAttribute(k,v){this.attrs[k]=v;}}),currentScript:{after(el){added.push(el);}}};
 const ctx=vm.createContext({document:doc,location:{pathname:path,search},window:{},Set});
 vm.runInContext(getScript('tc-page-asset-router'),ctx);calls.forEach(call=>vm.runInContext(call,ctx));return added.map(el=>el.attrs.src||el.attrs.href);
}
test('homepage excludes registration and donation-specific assets and loads v3 once',()=>{const urls=route('/');assert.equal(urls.filter(s=>s.includes('/homepage-v3.js')).length,1);assert.ok(!urls.some(s=>/sm27-event|archived-chanukah|footer-(?:01|02|04)|babka-bake|us-donation/.test(s)));});
test('SM27 registration loads its own CSS and JS, not the other known events',()=>{const urls=route('/tools/events/register_cdo/eventid/24537');assert.equal(urls.filter(s=>s.includes('sm27-event.')).length,2);assert.ok(!urls.some(s=>/homepage-v3|babka-bake|archived-chanukah/.test(s)));});
test('archived Chanukah and receipt routes retain consolidated styles and scripts',()=>{for(const path of ['/tools/events/register_cdo/eventid/24379','/tools/events/register_cdo/code/example']){const urls=route(path);assert.equal(urls.filter(s=>s.includes('archived-chanukah-registration')).length,2);}});
test('event aliases resolve from canonical; unrelated content stays clean',()=>{assert.equal(route('/SM27','','https://www.jewishtricities.com/tools/events/register_cdo/eventid/24537').filter(s=>s.includes('sm27-event.')).length,2);assert.ok(!route('/templates/articlecco_cdo/aid/7769683/jewish/Programs.htm').some(s=>/sm27-event|homepage-v3|archived-chanukah/.test(s)));});
test('first paint guard root only; timeout and successful activation release visibility',()=>{function run(path,search=''){let pending=false,timer,cb,active=false;class Observer{constructor(f){cb=f;}observe(){}disconnect(){}}const doc={documentElement:{classList:{add(){pending=true;},remove(){pending=false;}}},body:{classList:{contains(){return active;}}},querySelector(){return active?{}:null;}};vm.runInNewContext(getScript('tc-home-first-paint-runtime'),{location:{pathname:path,search},document:doc,window:{MutationObserver:Observer},MutationObserver:Observer,setTimeout(fn,ms){assert.equal(ms,2000);timer=fn;}});return {pending:()=>pending,timeout:()=>timer?.(),activate:()=>{active=true;cb?.();}}};let a=run('/');assert.ok(a.pending());a.timeout();assert.equal(a.pending(),false);let b=run('/');b.activate();assert.equal(b.pending(),false);assert.equal(run('/donate').pending(),false);assert.equal(run('/','?aid=123').pending(),false);});
test('one theme stylesheet per route; legacy event retains original order',()=>{for(const path of ['/','/5827405','/tools/events/register_cdo/eventid/24537']){const urls=route(path);assert.equal(urls.filter(u=>u.includes('site-shared-design-')).length,1);assert.ok(!urls.some(u=>/site-theme\.css|site-polish-bundle/.test(u)));}const old=route('/tools/events/register_cdo/eventid/24229');assert.ok(old.findIndex(u=>u.includes('site-polish-bundle'))<old.findIndex(u=>u.includes('light-up-2026.css')));assert.ok(old.findIndex(u=>u.includes('light-up-2026.css'))<old.findIndex(u=>u.includes('site-theme.css')));assert.ok(!old.some(u=>u.includes('site-shared-design-')));assert.ok(!header.includes('homepage-event-carousel.js')&&!footer.includes('homepage-event-carousel.js'));});
test('Chai and non-home runtime do not load on homepage',()=>{const urls=route('/');assert.ok(!urls.some(u=>/chai-club|site-nonhome-runtime|footer-09|homepage-repairs|homepage-signup-simple|homepage-polish/.test(u)));const chai=route('/chai');assert.equal(chai.filter(u=>/chai-club(?:-refinement)?\.(?:js|css)/.test(u)).length,2);assert.equal(chai.filter(u=>u.includes('site-nonhome-runtime')).length,1);const article=route('/5827405');assert.ok(!article.some(u=>/chai-club|homepage-v3/.test(u)));});
test('homepage runtime and preload pin match; old runtime tags removed',()=>{const pin=route('/').find(u=>u.includes('/homepage-v3.js'));assert.ok(pin&&header.includes(pin));assert.ok(!/src="[^"]*homepage-polish\.js/.test(header));assert.ok(!/src="[^"]*footer-09-/.test(footer));});

test('CMS named-entity parsing cannot corrupt the registration router',()=>{assert.ok(!/&&(?:reg|not|copy|amp|lt|gt|quot)/i.test(header),'Separate logical AND from HTML named-entity prefixes');assert.ok(!header.includes('&®istration'));});

test('homepage stays within eight custom external JS and CSS tags',()=>{
 const staticUrls=[...(header+footer).replace(/<noscript>[\s\S]*?<\/noscript>/g,'').matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"[^>]*>/g)].map(m=>m[1]).filter(u=>/rabbi-rgb|netlify|webmk/.test(u));
 const urls=[...staticUrls,...route('/')];
 assert.equal(new Set(urls).size,urls.length,'No duplicate homepage resources');
 assert.ok(urls.length<=8,`Homepage budget exceeded: ${urls.length} custom assets`);
});
test('shared stylesheet must be regenerated whenever its sources change',()=>{
 require('node:child_process').execFileSync(process.execPath,['scripts/build-shared-design.cjs','--check'],{stdio:'pipe'});
});


test('native homepage uses one scoped stylesheet and excludes the obsolete Netlify calendar script',()=>{
 for(const path of ['/','/default.asp']){
  const urls=route(path);
  assert.equal(urls.filter(u=>u.includes('/homepage-v3.css')).length,1);
  assert.equal(urls.filter(u=>u.includes('/homepage-v3.js')).length,1);
  assert.ok(!urls.some(u=>u.includes('netlify.app/script.js')));
 }
 const inner=route('/templates/articlecco_cdo/aid/5827405/jewish/About.htm');
 assert.ok(!inner.some(u=>/homepage-v3\.(js|css)/.test(u)));
 assert.equal(inner.filter(u=>u.includes('netlify.app/script.js')).length,0);
 assert.equal(route('/7769683').filter(u=>u.includes('netlify.app/script.js')).length,0);
 assert.match(header,/\.hp-table:not\(:has\(#tc-home-v3\.tc-home-native\)\)/);
});

test('Welcome routes omit irrelevant calendar and donation scripts and keep shared behaviour',()=>{
 for(const id of ['5827405','6319373','7769248','7769613','5918232','7769253','6736431']){
  for(const urls of [route('/'+id),route('/templates/articlecco_cdo/aid/'+id+'/jewish/About.htm'),route('/article.asp','?aid='+id)]){
   assert.equal(urls.filter(u=>/netlify.app\/script.js|footer-13-/.test(u)).length,0);
   for(const part of ['site-nonhome-runtime.js','forms-alignment.js'])assert.equal(urls.filter(u=>u.includes(part)).length,1);
  }
 }
 for(const path of ['/4970020','/templates/donate_cdo/aid/4970020/jewish/Donate.htm','/donate'])
  assert.equal(route(path).filter(u=>u.includes('footer-13-')).length,1);
 assert.equal(route('/5995797').filter(u=>u.includes('footer-13-')).length,0);
});

test('Welcome gets one early render-blocking stylesheet without extra JS',()=>{
 assert.match(header,/"link",\{"rel":"stylesheet","blocking":"render","id":"tc-welcome-design"/);
 assert.ok(header.indexOf('tc-welcome-design')<header.indexOf('site-nonhome-runtime.js'));
 const count=urls=>urls.filter(u=>u.endsWith('/welcome-editorial.css')).length;
 for(const id of ['5827405','6319373','7769248','7769613','5918232','7769253','6736431']){
  for(const urls of [route('/'+id),route('/templates/articlecco_cdo/aid/'+id+'/jewish/About.htm'),route('/article.asp','?aid='+id),route('/alias','','https://www.jewishtricities.com/aid/'+id+'/')])assert.equal(count(urls),1);
 }
 for(const path of ['/','/chai','/5995797','/7769683','/donate','/58274050','/donate?aid=5827405','/7769683?aid=5827405','/tools/events/register_cdo/eventid/24229?aid=5827405','/tools/events/register_cdo/code/example'])assert.equal(count(route(path)),0);
});

test('Native Programs directory loads early CSS instead of the calendar and article rebuild scripts',()=>{
 assert.match(header,/"link",\{"rel":"stylesheet","blocking":"render","id":"tc-programs-design"/);
 const css=fs.readFileSync('programs-directory.css','utf8');
 assert.match(css,/\.tcp-directory/);
 assert.doesNotMatch(css,/[↗→↓]|\.tc-programs-layout/);
 for(const urls of [route('/7769683'),route('/templates/articlecco_cdo/aid/7769683/jewish/Programs.htm'),route('/article.asp','?aid=7769683'),route('/Programs','','https://www.jewishtricities.com/aid/7769683/')]){
  assert.equal(urls.filter(u=>u.endsWith('/programs-directory.css')).length,1);
  assert.ok(!urls.some(u=>/site-nonhome-runtime|netlify.app\/script.js|welcome-editorial/.test(u)));
  assert.equal(urls.filter(u=>u.includes('forms-alignment.js')).length,1);
 }
 for(const path of ['/7769685','/77696830','/donate?aid=7769683','/tools/events/register_cdo/eventid/24229?aid=7769683','/5995797']){
  const urls=route(path);
  assert.equal(urls.filter(u=>u.includes('programs-directory.css')).length,0);
  for(const part of ['site-nonhome-runtime.js','netlify.app/script.js'])assert.equal(urls.filter(u=>u.includes(part)).length,1);
 }
});

test('A return URL cannot opt a payment page into an article layout',()=>{
 for(const id of ['7769683','5827405']){
  const urls=route('/donate','?return=/aid/'+id+'/');
  assert.ok(!urls.some(u=>/programs-directory|welcome-editorial/.test(u)));
  assert.equal(urls.filter(u=>u.includes('site-nonhome-runtime.js')).length,1);
 }
});

test('Hebrew School design loads once on its landing page only',()=>{
 const count=path=>route(path).filter(url=>url.endsWith('/hebrew-school.css')).length;
 assert.equal(count('/templates/section_cdo/aid/6326564/jewish/Hebrew-School.htm'),1);
 assert.equal(count('/6326564'),1);
 for(const path of ['/','/6458566','/7425496','/5995797','/donate'])assert.equal(count(path),0);
});
