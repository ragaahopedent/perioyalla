import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const SO=(pg,sel,v)=>pg.evaluate(([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[sel,v]);
import fs from 'fs';
const b=await chromium.launch({args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);await p.evaluate(()=>{REALCFG.pwDefault=false});
await p.click('#pNew');await p.fill('#dI','Test Case');await p.click('#dOk');
await SO(p,'[data-dept=dept]','surgery');await SO(p,'[data-dept=place]','university');await SO(p,'[data-dept=uni]','asu');
await p.fill('[data-dept=doc]','Dr Test Physician');await p.press('[data-dept=doc]','Tab');await p.fill('[data-dept=sup]','Prof Test Supervisor');await p.press('[data-dept=sup]','Tab');
await p.fill('#vcmd','tooth 17 3 2 3');await p.press('#vcmd','Enter');
await p.screenshot({path:'/tmp/shots-iphone-place-physician.png',fullPage:false});
console.log('banner',await p.isVisible('#unsaved'),await p.textContent('#uBtn'));
let [d]=await Promise.all([p.waitForEvent('download'),(async()=>{await p.click('#uBtn');await p.click('#dOk')})()]);await d.saveAs('/mnt/project-files/ragaadentchart/sample-report-test-case.pdf');console.log('name',d.suggestedFilename());
await p.waitForTimeout(300);console.log('banner after pdf',await p.isVisible('#unsaved'));
await p.click('.tabs button[data-tab=rep]');await p.waitForTimeout(300);console.log(await p.textContent('#rbtns'));
await p.reload();await p.waitForTimeout(400);console.log('after reload place',await p.evaluate(()=>placeText(P(),false)+'|'+P().doc));
// new case gets defaults
await p.click('#pNew');await p.fill('#dI','Second');await p.click('#dOk');console.log('defaults',await p.evaluate(()=>P().doc+'|'+P().uni+'|'+P().place));
console.log(errs);await b.close();
