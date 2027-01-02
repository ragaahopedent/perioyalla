import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:420,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/index.html');await p.waitForTimeout(800);
await p.click('#pNew');await p.fill('#dI','O');await p.click('#dOk');await p.waitForTimeout(300);
console.log('pasted AR',await p.evaluate(()=>ocrMatch('روشتة: وارفارين ٥ ملجم، فلاجيل 500، ديكلوفيناك، اموكسيسيلين كلافيولانيك، كلانديمايسين').map(x=>x.name)));
for(const f of ['ar_clean.png','ar_blur.png','rx_clean.png','rx_blur.png','rx_poor.png']){
 const t0=Date.now();await p.setInputFiles('#pasteCard [data-pcam]:not([capture])',process.cwd()+'/tests/ocr-test-images/'+f);
 await p.waitForFunction(()=>!S.ocrBusy&&S.pasteItem&&S.pasteItem.ocr,null,{timeout:180000}).catch(()=>{});
 console.log(f,((Date.now()-t0)/1000).toFixed(1)+'s',await p.evaluate(()=>S.pasteItem&&S.pasteItem.ocr.c.map(x=>x.name)),'|',(await p.evaluate(()=>S.pasteText)).replace(/\n+/g,' / ').slice(0,160));
 await p.evaluate(()=>{S.pasteItem=null;S.pasteText='';renderHx()});
}
console.log(errs);await b.close();
