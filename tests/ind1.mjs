import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(600);
await p.click('#pNew');await p.fill('#dI','I');await p.click('#dOk');await p.click('#bSg');await p.waitForTimeout(200);
await p.evaluate(()=>{addMed('meds','warfarin');addMed('meds','rivaroxaban');renderHx()});await p.waitForTimeout(300);
console.log((await p.locator('.sga').allInnerTexts()).map(t=>t.slice(0,60)+' ... '+(t.match(/Usually[^]*?diagnosis\./)||[''])[0]));
await p.evaluate(()=>{S.lang='ar';render()});await p.waitForTimeout(300);console.log(await p.locator('.sga').first().innerText().then(t=>t.slice(-160)));
console.log(errs);await b.close();
