import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);
await p.click('#pNew');await p.fill('#dI','Rx');await p.click('#dOk');await p.fill('#hdAge','40');
await p.evaluate(()=>{const h=hx(P());h.cond.push({id:'diabetes',label:'Diabetes'});save()});
await p.click('.tabs button[data-tab=teeth]');await p.waitForTimeout(200);
await p.click('[data-rxadd]');
for(const n of ['Panadol Extra','Paracetamol','Metronidazole','Dalacin C']){await p.fill('[data-rxl=d]',n);await p.dispatchEvent('[data-rxl=d]','change');await p.waitForTimeout(200);
console.log(n,'|',await p.locator('[data-rxpick]').count(),(await p.locator('#rxCard .rxrow .note,#rxCard .rxdose').allInnerTexts()).join(' / ').slice(0,260))}
// dictation in describe box, with tooth words and a condition
await p.click('.tabs button[data-tab=hx]');await p.waitForTimeout(200);
await p.focus('#snIn');
await p.evaluate(()=>runCmd('tooth 36 extracted, patient has diabetes',true));await p.waitForTimeout(100);
console.log('snIn',await p.inputValue('#snIn'),'| sn saved',await p.evaluate(()=>P().sn));
await p.click('#mic',{trial:false}).catch(()=>{});
console.log('focus kept',await p.evaluate(()=>document.activeElement.id));
console.log('errs',errs);await b.close();
