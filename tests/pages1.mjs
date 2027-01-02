import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
import fs from 'fs';
const b=await chromium.launch({args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,colorScheme:'dark'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);await p.evaluate(()=>{REALCFG.pwDefault=false});
await p.click('.tabs button[data-tab=rep]');
// print
await p.evaluate(()=>{window.__pr=0;window.print=()=>{window.__pr=document.querySelectorAll('#printArea img').length;window.__cls=document.body.className}});
await p.click('[data-r=print]');await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('#pgAll').click());await p.screenshot({path:'/tmp/shots-iphone-print-pages.png'});
await p.click('#dOk');await p.waitForTimeout(1500);
console.log('print imgs',await p.evaluate(()=>[window.__pr,window.__cls]));
// pdf all
let [d]=await Promise.all([p.waitForEvent('download'),(async()=>{await p.click('[data-r=pdf]');await p.click('#dOk')})()]);await d.saveAs('/mnt/project-files/ragaadentchart/sample-all-pages.pdf');
console.log('dlg all remembered');
// pdf subset: only risk
await p.click('[data-r=pdf]');await p.evaluate(()=>{document.querySelectorAll('#pgSel [data-pg]').forEach(x=>x.checked=x.dataset.pg==='risk');document.querySelector('#pgAll').checked=false});
[d]=await Promise.all([p.waitForEvent('download'),p.click('#dOk')]);await d.saveAs('/tmp/risk-only.pdf');
console.log(errs);await b.close();
