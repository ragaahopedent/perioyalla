import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(600);
await p.click('#pNew');await p.fill('#dI','Gn');await p.click('#dOk');await p.waitForTimeout(200);
console.log('tab',await p.evaluate(()=>S.tab),'next',await p.textContent('#gn'));
await p.click('[data-sntpl="0"]');console.log('tpl',JSON.stringify(await p.inputValue('#snIn')));
await p.keyboard.type('36');console.log('typed',await p.inputValue('#snIn'));
await p.click('[data-sn=read]');await p.waitForTimeout(200);console.log('chips',await p.locator('.snlist label').allInnerTexts());
for(let i=0;i<3;i++){await p.click('[data-gnext]');await p.waitForTimeout(150);console.log(await p.evaluate(()=>S.tab),JSON.stringify(await p.textContent('#gn')))}
await p.fill('#licIn','Lic 1234 · Cairo');await p.dispatchEvent('#licIn','input');await p.fill('#rcDate','2027-01-20');await p.dispatchEvent('#rcDate','change');
console.log('recall',await p.evaluate(()=>recallText()),await p.evaluate(()=>S.lic));
await p.reload();await p.waitForTimeout(400);console.log('lic persisted',await p.evaluate(()=>S.lic));
console.log('errs',errs);await b.close();
