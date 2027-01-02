import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:420,height:900}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(800);
await p.click('#pNew');await p.fill('#dI','Pt');await p.click('#dOk');await p.waitForTimeout(300);
for(const sg of [0,1]){
 if(sg){await p.click('#bSg');await p.waitForTimeout(300);console.log('dept',await p.evaluate(()=>P().dept),await p.evaluate(()=>$('#bSg').getAttribute('aria-pressed')))}
 console.log('top',await p.evaluate(()=>document.querySelector('#hxTab').firstElementChild.id));
 await p.fill('#ocrPaste','Rx: Xarelto 20mg once daily, Plavix 75, Glucophage 500, Amoxil');
 await p.click('[data-phpaste]');await p.waitForTimeout(300);
 console.log(await p.evaluate(()=>[...document.querySelectorAll('#pasteCard label')].map(x=>x.textContent.trim())));
 const n=await p.locator('#pasteCard [data-phc]').count();for(let i=0;i<n;i++)await p.locator('#pasteCard [data-phc]').nth(i).check();
 await p.click('#pasteCard [data-pha]');await p.waitForTimeout(300);
 console.log('meds',await p.evaluate(()=>hx(P()).meds.map(m=>m.label)),'phCard',await p.locator('#phCard').count());
 await p.evaluate(()=>{hx(P()).meds=[];save();renderHx()});
}
await p.screenshot({path:'/tmp/shots-paste-top.png'});
console.log(errs);await b.close();
