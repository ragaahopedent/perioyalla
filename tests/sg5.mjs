import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);await p.click('#pNew');await p.fill('#dI','Sg');await p.click('#dOk');
await p.click('[data-sgm]');await p.click('.tabs button[data-tab=rep]');await p.waitForTimeout(300);
await p.click('[data-r=print]').catch(()=>{});await p.waitForTimeout(400);console.log('rows',await p.locator('#pgSel .pgRow').allInnerTexts());console.log(errs);await b.close();
