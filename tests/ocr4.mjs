import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:420,height:900}})).newPage();
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(600);
await p.click('#pNew');await p.fill('#dI','O');await p.click('#dOk');
await p.fill('#ocrPaste','Xarelto 20 mg daily\nGlucophage 500 mg\nZantac 150');await p.click('[data-phpaste]');await p.waitForTimeout(300);
console.log(await p.locator('#pasteCard .ocr').innerText());await b.close();
