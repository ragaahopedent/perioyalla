import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:430,height:900}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const posts=[];await c.route('https://script.google.com/**',r=>{posts.push(r.request().postData());r.fulfill({status:200,body:'ok'})});
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);
await p.click('#pNew');await p.fill('#dI','Secret Name');await p.click('#dOk');await p.click('#bSg');await p.waitForTimeout(300);
await p.evaluate(()=>{addMed('meds','warfarin');addMed('meds','fluconazole');renderHx()});await p.waitForTimeout(600);
console.log('flags',await p.locator('.rptb').count(),'on alerts',await p.locator('.sga .rptb').count(),await p.evaluate(()=>[...document.querySelectorAll('.rptb')].map(x=>x.dataset.rpt).slice(0,8)));
await p.screenshot({path:'/tmp/shots-report-flags.png',clip:{x:0,y:180,width:430,height:620}});
// no address: copy path
await p.locator('#pasteCard .rptb').click();await p.waitForTimeout(200);console.log('dlg1',await p.textContent('#dT'));
await p.fill('#dI','scan missed Plavix');await p.click('#dOk');await p.waitForTimeout(200);
console.log('dlg2',(await p.textContent('#dM')).replace(/\n/g,' | '));await p.click('#dNo');
// with address
await p.evaluate(()=>{const c=slLoad();c.url='https://script.google.com/macros/s/AKTEST/exec';c.site='Dept A';c.key='k';slSave()});
await p.locator('.sga .rptb').first().click();await p.fill('#dI','alert wrong');await p.click('#dOk');await p.waitForTimeout(200);console.log('btn',await p.textContent('#dOk'));await p.click('#dOk');await p.waitForTimeout(800);
console.log(posts);console.log('leak',/Secret|warfarin|fluconazole/i.test(posts.join()),errs);
// setup link
const p2=await c.newPage();const o={u:'https://script.google.com/macros/s/AKNEW/exec',s:'Clinic B',k:'kk'};
await p2.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'#setup='+Buffer.from(JSON.stringify(o)).toString('base64'));await p2.waitForTimeout(1500);await p2.waitForTimeout(500);console.log('second setup link: dialog shown?',await p2.evaluate(()=>!document.querySelector('#dlg').classList.contains('hide')),'| toast:',await p2.evaluate(()=>(document.querySelector('.toast')||{}).textContent));
const kept=await p2.evaluate(()=>[slLoad().url,slLoad().site]);console.log('kept first address',kept);if(kept[0]!=='https://script.google.com/macros/s/AKTEST/exec'||kept[1]!=='Dept A'){console.log('FAIL: second setup link changed the address');process.exitCode=1}
await b.close();
