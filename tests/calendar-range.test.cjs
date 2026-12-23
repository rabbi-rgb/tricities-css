const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const script=fs.readFileSync('homepage-v3.js','utf8');
const range=script.slice(script.indexOf('    const pacificDate ='),script.indexOf('    const knownRegistrationPages ='));
function getRange(iso){
  class FixedDate extends Date { constructor(...args){super(...(args.length?args:[iso]));} }
  return vm.runInNewContext(range+'\ncalendarPath;', {Date:FixedDate,Intl});
}
test('homepage loads one Vancouver-based three-month date range',()=>{
  const url=new URL(getRange('2026-12-23T02:00:00Z'),'https://www.jewishtricities.com');
  assert.equal(url.pathname,'/templates/events.asp');
  assert.equal(url.searchParams.get('startDate'),'12/22/2026');
  assert.equal(url.searchParams.get('endDate'),'3/22/2027');
  assert.equal((script.match(/fetch\(calendarPath,/g)||[]).length,1);
});
test('homepage range clamps end of month instead of rolling forward',()=>{
  const url=new URL(getRange('2026-08-31T19:00:00Z'),'https://www.jewishtricities.com');
  assert.equal(url.searchParams.get('startDate'),'8/31/2026');
  assert.equal(url.searchParams.get('endDate'),'11/30/2026');
});
