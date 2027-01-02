import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);
await p.click('#pNew');await p.fill('#dI','C');await p.click('#dOk');await p.click('#bSg');
const run=async(m)=>{await p.evaluate(x=>{hx(P()).meds=[];x.forEach(y=>addMed('meds',y));renderHx()},m);await p.waitForTimeout(250);return (await p.locator('.sga').allInnerTexts()).map(t=>t.replace(/\n/g,' ').slice(0,150)).filter(t=>!/^CHECK (Jaw|Endocard)/.test(t))};
for(const m of [['Glucosamine Sulfate 500 mg'],['Joflex','warfarin'],['Glucophage'],['Januvia'],['Norvasc'],['insulin'],['Sovaldi'],['Colchicine','clarithromycin'],['عقار جلوكوفاج'],['Ventolin']])console.log(m.join('+'),'=>',await run(m));
console.log(errs);await b.close();
