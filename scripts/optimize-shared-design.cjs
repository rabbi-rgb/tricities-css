// Conservative shared-CSS cleanup. Keep original component files and legacy
// registration cascade untouched. Only exact retired carousel selectors or
// earlier exact copies of two reviewed rules may be removed.
const retired = new Set([
  'html body.home:has(#injected-upcoming-events-section .injected-event-card) #BodyContainer .hp-row.hp_content_wrapper',
  'html body.home:has(#injected-upcoming-events-section .injected-event-card) #BodyContainer .hp_content_wrapper > .g320:has(.upcoming_events)',
  'html body.home #BodyContainer #injected-upcoming-events-section h2',
  'html body.home #BodyContainer .injected-event-card .event-card-button',
  'html body.home #BodyContainer .injected-event-card .event-card-button:hover',
  'html body.home #BodyContainer #injected-upcoming-events-section',
  'html body.home #BodyContainer #injected-upcoming-events-section .injected-events-carousel-container',
  '.injected-featured-events-header h2',
  '.injected-event-card',
  '.events-carousel-arrow',
  '.events-carousel-arrow:hover'
]);
const duplicateCandidates = new Set([
  'html body.home #BodyContainer .sneak_peek h6 a',
  [
    '#header.on-scroll #tabContentMain .co_menu_item.donate_link span.parent a:hover,',
    'body.sites-article #tabContentMain .co_menu_item.donate_link span.parent a:hover,',
    '#header.on-scroll .donate_link a:hover,',
    'body.sites-article .donate_link a:hover'
  ].join('\n')
]);
const ws = c => c === undefined || /[\t\n\f\r ]/.test(c);
// Preserve strings, escaped characters, license notices and inline/token-
// separating comments. Preserve *all* whitespace around removed comments.
function stripStandaloneComments(css) {
  let output = '', count = 0, quote = '', paren = 0, bracket = 0;
  for (let i = 0; i < css.length;) {
    const c = css[i];
    if (c === '\\') { output += css.slice(i,i+2); i += 2; continue; }
    if (quote) {
      output += c;
      if (c === quote) quote = '';
      i++; continue;
    }
    if (c === '"' || c === "'") { quote = c; output += c; i++; continue; }
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/',i+2);
      if (end < 0) throw Error('Unclosed CSS comment');
      const comment = css.slice(i,end+2);
      const lineStart = css.lastIndexOf('\n',i-1)+1;
      const nextNL = css.indexOf('\n',end+2);
      const lineEnd = nextNL < 0 ? css.length : nextNL;
      const standalone = /^[\t\f\r ]*$/.test(css.slice(lineStart,i)) && /^[\t\f\r ]*$/.test(css.slice(end+2,lineEnd));
      if (!paren && !bracket && standalone &&
          !/^\/\*!|license|copyright|sourceMappingURL|@preserve/i.test(comment)) count++;
      else output += comment;
      i = end+2; continue;
    }
    if(c==='(')paren++; else if(c===')')paren--;
    if(c==='[')bracket++; else if(c===']')bracket--;
    output += c; i++;
  }
  return { css:output, count };
}
// Find the next structural delimiter, skipping quoted strings, comments,
// escaped sequences and balanced parentheses/brackets (e.g. URL and :has).
function delimiter(css, start, end, chars) {
  let quote='', paren=0, bracket=0;
  for (let i=start; i<end; i++) {
    const c=css[i];
    if(c==='\\'){i++;continue;}
    if(quote){if(c===quote)quote='';continue;}
    if(c==='"'||c==="'"){quote=c;continue;}
    if(css.startsWith('/*',i)){const j=css.indexOf('*/',i+2);if(j<0)throw Error('Unclosed CSS comment');i=j+1;continue;}
    if(c==='('){paren++;continue;} if(c===')'){paren--;continue;}
    if(c==='['){bracket++;continue;} if(c===']'){bracket--;continue;}
    if(!paren&&!bracket&&chars.includes(c))return i;
  }
  return -1;
}
function blockEnd(css,open,end) {
  let depth=1, i=open+1;
  while(i<end){
    const p=delimiter(css,i,end,'{}');
    if(p<0)break;
    if(css[p]==='{')depth++;else if(--depth===0)return p;
    i=p+1;
  }
  throw Error('Unbalanced CSS block');
}
function collectRules(css) {
  const rules=[];
  function walk(start,end,media=[]) {
    let cursor=start;
    while(cursor<end){
      if(ws(css[cursor])){cursor++;continue;}
      if(css.startsWith('/*',cursor)){const j=css.indexOf('*/',cursor+2);if(j<0)throw Error('Unclosed CSS comment');cursor=j+2;continue;}
      const stop=delimiter(css,cursor,end,'{;}');
      if(stop<0)break;
      if(css[stop]===';'){cursor=stop+1;continue;}
      if(css[stop]==='}')throw Error('Unexpected CSS block close');
      const close=blockEnd(css,stop,end);
      const selector=css.slice(cursor,stop).trim();
      if(/^@media\s/i.test(selector))walk(stop+1,close,[...media,selector]);
      else if(!selector.startsWith('@')&&delimiter(css,stop+1,close,'{}')<0){
        rules.push({start:cursor,end:close+1,selector,body:css.slice(stop+1,close),media});
      }
      cursor=close+1;
    }
  }
  walk(0,css.length);
  return rules;
}
function optimizeSharedDesign(input) {
  const stripped=stripStandaloneComments(input);
  const css=stripped.css, rules=collectRules(css), remove=[], seen=new Set();
  let retiredCount=0, duplicates=0;
  for(const rule of rules.slice().reverse()){
    // Never touch mixed selector lists, nested/layered rules, or generic
    // event classes. Native homepage and native forms remain as fallbacks.
    if(retired.has(rule.selector)){remove.push(rule);retiredCount++;continue;}
    if(!duplicateCandidates.has(rule.selector))continue;
    const key=JSON.stringify([rule.media,rule.selector,rule.body.trim()]);
    if(seen.has(key)){remove.push(rule);duplicates++;} else seen.add(key);
  }
  let result=css;
  for(const rule of remove.sort((a,b)=>b.start-a.start))result=result.slice(0,rule.start)+result.slice(rule.end);
  return {css:result,stats:{comments:stripped.count,retiredRules:retiredCount,duplicateRules:duplicates}};
}
module.exports={optimizeSharedDesign,stripStandaloneComments,collectRules};
