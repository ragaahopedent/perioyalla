import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'fs';
const cases=JSON.parse(fs.readFileSync('/mnt/project-files/perioyalla-app/tests/smart-note-cases.json','utf8'));
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);await p.click('#pNew');await p.fill('#dI','T');await p.click('#dOk');
let bad=0;
for(const [t,want,no] of cases){const labs=await p.evaluate(t=>{P().sex='';P().age='';P().pop=null;return smartRead(P(),t).map(x=>x.label)},t);const j=labs.join(' | ');
 const miss=want.filter(w=>!j.includes(w)),bn=no.filter(w=>j.includes(w));if(miss.length||bn.length){bad++;console.log('FAIL',t,'| missing',miss,'| unwanted',bn,'|',j.slice(0,200))}}
console.log('cases',cases.length,'failed',bad,errs);await b.close();
