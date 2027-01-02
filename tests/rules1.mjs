import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
import fs from 'fs';
const b=await chromium.launch({args:['--no-sandbox','--disable-blink-features=AutomationControlled']});
const c=await b.newContext({viewport:{width:420,height:900},acceptDownloads:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false})});
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(1500);
console.log('rules shown',await p.evaluate(()=>!document.querySelector('#dlg').classList.contains('hide')&&document.querySelector('#dT').textContent));
await p.click('#dOk');
await p.click('#pNew');await p.fill('#dI','Sara Ahmed Test');await p.click('#dOk');await p.waitForTimeout(300);
// backup export: empty password -> confirm
await p.evaluate(()=>{window.__dl=[]});
const run=async(fn)=>{const dp=p.waitForEvent('download',{timeout:8000}).catch(()=>null);await p.evaluate(fn);return dp};
let d=run(()=>exportData(false));await p.waitForTimeout(400);
console.log('ask1',await p.textContent('#dT'));await p.click('#dOk');await p.waitForTimeout(300);
console.log('ask2',await p.textContent('#dT'));await p.click('#dNo');await p.waitForTimeout(300);
console.log('ask1 again',await p.textContent('#dT'));await p.fill('#dI','pw123');await p.click('#dOk');
const dl=await d;console.log('file',dl&&dl.suggestedFilename());
if(dl){const path=await dl.path();const t=fs.readFileSync(path,'utf8');console.log('enc',t.includes('"enc"')||t.includes('"salt"'),'name in file',t.includes('Sara'))}
console.log(errs);await b.close();
