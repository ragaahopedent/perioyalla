import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext()).newPage();
// generator page output -> app
await p.goto('file:///mnt/project-files/perioyalla-plans/setup-link-maker.html');
await p.fill('#app',(process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.fill('#u','https://script.google.com/macros/s/AKX_1-z/exec');await p.fill('#s','قسم الجراحة Ä');await p.fill('#k','k1');await p.click('button');
const link=await p.inputValue('#o');console.log(link.slice(0,70));
await p.goto(link);await p.waitForTimeout(1500);console.log(await p.textContent('#dM'));await p.click('#dOk');await p.waitForTimeout(300);console.log(await p.evaluate(()=>[slLoad().url,slLoad().site,slLoad().key]));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'#setup='+Buffer.from(JSON.stringify({u:'https://evil.com/exec',s:'x'})).toString('base64'));await p.waitForTimeout(1200);console.log('evil dialog shown',await p.evaluate(()=>!document.querySelector('#dlg').classList.contains('hide')));
await b.close();
