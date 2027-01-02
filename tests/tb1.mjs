import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(600);
const vis=()=>p.evaluate(()=>[...document.querySelectorAll('.tabs button')].filter(b=>getComputedStyle(b).display!=='none').map(b=>b.textContent));
console.log('at load',await vis());await p.click('#pNew');await p.fill('#dI','T');await p.click('#dOk');await p.waitForTimeout(300);console.log('after new',await vis());
await p.evaluate(()=>{S.tab='risk';render()});await p.waitForTimeout(400);console.log('risk jump ->',await p.evaluate(()=>S.tab),await p.locator('#rkCard').count());
await p.evaluate(()=>{for(const m of ['prednisolone','apixaban'])addMed('meds',m);P().dept='surgery';render()});await p.waitForTimeout(300);
console.log((await p.locator('.sga').allInnerTexts()).map(x=>x.slice(0,100)));console.log(errs);await b.close();
