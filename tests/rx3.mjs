import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);
await p.click('#pNew');await p.fill('#dI','Rx');await p.click('#dOk');await p.fill('#hdAge','40');
await p.evaluate(()=>{const h=hx(P());h.cond.push({id:'diabetes',label:'Diabetes'});save()});
await p.click('.tabs button[data-tab=teeth]');await p.waitForTimeout(200);
await p.click('[data-rxadd]');await p.waitForTimeout(150);
const d=p.locator('[data-rxl=d]').first();await d.focus();await p.waitForTimeout(100);
console.log('list items',await p.locator('#rxCard .cbw li').count(),(await p.locator('#rxCard .cbw li').allInnerTexts()).slice(0,4));
await d.fill('clinda');await p.waitForTimeout(100);console.log('filter',await p.locator('#rxCard .cbw li').allInnerTexts());
await p.locator('#rxCard .cbw li').first().dispatchEvent('pointerdown');await p.waitForTimeout(300);
console.log('drug',await p.inputValue('[data-rxl=d]'),'choices',await p.locator('[data-rxpick]').count());
await p.click('[data-rxpick="0:0"]');await p.waitForTimeout(200);
console.log('filled',await p.inputValue('[data-rxl=dose]'),'|',await p.inputValue('[data-rxl=freq]'));
console.log('fav',await p.evaluate(()=>S.rxFav),await p.evaluate(()=>JSON.parse(localStorage.rc_set).rxFav));
// amox: no source
await p.fill('[data-rxl=d]','Amoxicillin');await p.dispatchEvent('[data-rxl=d]','change');await p.waitForTimeout(200);
console.log('amox note',await p.locator('#rxCard .rxrow .note').allInnerTexts());
// child gates
await p.fill('[data-rxl=d]','Clindamycin');await p.dispatchEvent('[data-rxl=d]','change');await p.fill('#hdAge','10');await p.dispatchEvent('#hdAge','change');await p.waitForTimeout(200);
await p.click('.tabs button[data-tab=teeth]');await p.waitForTimeout(200);
console.log('child',await p.locator('[data-rxpick]').count(),await p.locator('#rxCard .rxrow .note').allInnerTexts());
console.log('errs',errs);await b.close();
