const test=require('node:test');
const assert=require('node:assert/strict');
const {optimizeSharedDesign,stripStandaloneComments,collectRules}=require('../scripts/optimize-shared-design.cjs');
test('comment stripping preserves quoted strings, escaped quotes, token separators, license and copyright notices',()=>{
 const input='/* Ordinary explanation */\n.a {content:"/* literal */"; --x: a/**/b; color: /* note */ red;}\n/*! keep */\n/* copyright keep */\n';
 const out=stripStandaloneComments(input);
 assert.equal(out.count,1);
 assert.equal(out.css,'\n.a {content:"/* literal */"; --x: a/**/b; color: /* note */ red;}\n/*! keep */\n/* copyright keep */\n');
});
test('only reviewed retired standalone selectors are removed; mixed and native fallback rules stay',()=>{
 const a='.injected-event-card {background:red;}\nhtml body.home #BodyContainer .hp_content_wrapper, .injected-event-card {display:block;}\nbody.home .hp-table {display:grid;}\n@media (max-width: 800px) {.events-carousel-arrow {color:red;} button {color:blue;}}\n@supports (display:grid){.injected-event-card {display:grid;}}';
 const out=optimizeSharedDesign(a);
 assert.equal(out.stats.retiredRules,2);
 assert.match(out.css,/html body.home #BodyContainer .hp_content_wrapper, .injected-event-card/);
 assert.match(out.css,/body.home .hp-table/);
 assert.match(out.css,/@supports \(display:grid\)\{.injected-event-card/);
 assert.match(out.css,/button \{color:blue;\}/);
});
test('only the earlier rule with identical body, selector and media conditions is discarded',()=>{
 const sel='html body.home #BodyContainer .sneak_peek h6 a';
 const a='@media (max-width: 800px) {'+sel+' { font-size:16px !important; }}\n'+sel+'{font-size:16px !important;}\n@media (max-width: 800px) {'+sel+' { font-size:16px !important; }}\n@media (max-width: 360px) {'+sel+' { font-size:16px !important; }}';
 const out=optimizeSharedDesign(a);
 assert.equal(out.stats.duplicateRules,1);
 assert.equal(collectRules(out.css).length,3);
 assert.match(out.css,/@media \(max-width: 360px\)/);
});
test('non-reviewed rules, nesting, custom properties and unsupported at-rule contents remain byte-for-byte',()=>{
 const original='.a{--x:{a:b}; content:"}";} @layer x{.injected-event-card{color:red;}} @keyframes move{from{opacity:0}to{opacity:1}} .a{color:red;} .a{color:red;}';
 assert.equal(optimizeSharedDesign(original).css,original);
});

test('comments inside URLs and other inline expressions are preserved',()=>{
 const input='.a { background: url(foo /* intentional invalid URL */); color: red; }';
 assert.equal(stripStandaloneComments(input).css,input);
});
test('optimization is idempotent',()=>{
 const input='/* removable */\n.injected-event-card {color:red;}\n.a {color:blue;}';
 const once=optimizeSharedDesign(input).css;
 assert.equal(optimizeSharedDesign(once).css,once);
});
