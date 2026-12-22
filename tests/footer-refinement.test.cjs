const {test}=require('node:test');
const assert=require('node:assert/strict');
const css=require('node:fs').readFileSync('site-theme.css','utf8');
test('footer refinement matches shared homepage content width and keeps mobile navigation flexible',()=>{
 const block=css.slice(css.indexOf('/* Keep the platform credit'),css.indexOf('/* Native Hebrew School theme: keep long school names'));
 assert.match(block,/\.footer_inner_container:has\(\.tc-footer-columns\)\s*\{\s*max-width:1200px/);
 assert.match(block,/grid-template-columns:minmax\(0, 1\.15fr\) minmax\(0, 1fr\)/);
 assert.match(block,/\.tc-footer-nav\s*\{\s*display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(block,/@media\(max-width:680px\)\s*\{\s*grid-template-columns:minmax\(0,1fr\)/);
 assert.match(block,/\.footer_inner_container:has\(\.tc-footer-columns\) a\.privacy-link\s*\{[^}]*border-inline-start:1px/);
 assert.match(block,/@media\(max-width:440px\)\s*\{[^}]*a\.privacy-link\s*\{[^}]*display:block;[^}]*border:0/);
});
