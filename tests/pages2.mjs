// Page picker for print, PDF and pictures. Share is simulated (navigator.share stub); downloads are real.
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const APP=process.env.APP||'file://'+process.cwd()+'/index.html';
const b=await chromium.launch({args:['--no-sandbox']});let fails=0;const ok=(n,c,x)=>{console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x));if(!c)fails++};
for(const ar of [false,true]){const L=ar?'AR ':'EN ';
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.goto(APP);await p.waitForTimeout(600);await p.evaluate(()=>{REALCFG.pwDefault=false;window.__sh=null;navigator.canShare=()=>true;navigator.share=async d=>{window.__sh=d.files.map(f=>[f.name,f.type,f.size]);window.__shm=JSON.stringify([d.title,d.text])}});
 await p.click('#pNew');await p.fill('#dI','Pic Pt');await p.click('#dOk');if(ar)await p.click('#bLang');await p.waitForTimeout(300);await p.evaluate(()=>{S.tab='rep';S.pages=['rep'];render()});await p.waitForTimeout(400);
 // sheet content
 await p.click('[data-r=share]');await p.waitForTimeout(300);
 ok(L+'sheet has All + groups + chips',await p.evaluate(()=>!!document.querySelector('#pgAll')&&document.querySelectorAll('.pgG').length===3&&document.querySelectorAll('.pgChip').length===10),await p.evaluate(()=>document.querySelectorAll('.pgChip').length));
 ok(L+'image note: no password',await p.evaluate(()=>/password|كلمة سر/.test(document.querySelector('#dM').textContent)),0);
 // none chosen -> main button disabled
 await p.evaluate(()=>{document.querySelectorAll('#pgSel [data-pg]').forEach(x=>{x.checked=false});document.querySelector('#pgSel [data-pg]').dispatchEvent(new Event('change'))});
 ok(L+'no page chosen: button disabled',await p.evaluate(()=>document.querySelector('#dOk').disabled),0);
 // two pages
 await p.evaluate(()=>{for(const k of ['rep','quote']){const x=document.querySelector('#pgSel [data-pg='+k+']');x.checked=true;x.dispatchEvent(new Event('change'))}});
 ok(L+'button names the action and count',await p.evaluate(()=>/2/.test(document.querySelector('#dOk').textContent)||/صورتان/.test(document.querySelector('#dOk').textContent)),await p.textContent('#dOk'));
 await p.click('#dOk');await p.waitForTimeout(2500);
 const sh=await p.evaluate(()=>window.__sh);
 ok(L+'share gets 2 PNG files',Array.isArray(sh)&&sh.length===2&&sh.every(f=>f[1]==='image/png'&&f[2]>5000)&&sh[0][0]!==sh[1][0],sh);
 ok(L+'share carries no patient name or diagnosis text',await p.evaluate(()=>!/Pic Pt|Pic|periodont|Healthy|health|صحي/i.test(window.__shm)&&/undefined|null/.test(window.__shm)&&!/Pic Pt/.test(window.__shm)),await p.evaluate(()=>window.__shm));
 // download as pictures: 3 pages -> 3 files
 await p.evaluate(()=>{S.pages=['rep','quote','risk']});
 const dls=[];p.on('download',d=>dls.push(d.suggestedFilename()));
 await p.click('[data-r=dl]');await p.waitForTimeout(300);await p.click('#dOk');await p.waitForTimeout(4500);
 ok(L+'download saves one PNG per page (3)',dls.length===3&&dls.every(n=>n.endsWith('.png')),dls);
 // single page keeps a plain name
 await p.evaluate(()=>{S.pages=['rep']});const d1=[];p.on('download',d=>d1.push(d.suggestedFilename()));
 await p.click('[data-r=dl]');await p.waitForTimeout(300);await p.click('#dOk');await p.waitForTimeout(2500);
 ok(L+'single picture saved',d1.length===1,d1);
 // logbook pages work as pictures too
 await p.evaluate(()=>{S.pages=['lbreq']});await p.evaluate(()=>{window.__sh=null});
 await p.click('[data-r=share]');await p.waitForTimeout(300);await p.click('#dOk');await p.waitForTimeout(2500);
 ok(L+'logbook sheet as picture',await p.evaluate(()=>Array.isArray(window.__sh)&&window.__sh.length>=1),await p.evaluate(()=>window.__sh));
 // print still uses the sheet, cancel leaves nothing
 await p.click('[data-r=print]');await p.waitForTimeout(300);ok(L+'print sheet has a Print button',await p.evaluate(()=>/Print|طباعة/.test(document.querySelector('#dOk').textContent)),await p.textContent('#dOk'));await p.click('#dNo');
 ok(L+'sheet class removed after close',await p.evaluate(()=>!document.querySelector('#dlg').classList.contains('pgsheet')),0);
 // PDF still reopens the case (a logbook-only PDF holds no case data by design, so choose normal pages)
 await p.evaluate(()=>{S.pages=['rep','risk']});
 const [d]=await Promise.all([p.waitForEvent('download'),(async()=>{await p.click('[data-r=pdf]');await p.waitForTimeout(300);await p.click('#dOk')})()]);
 const fs=await import('fs');await d.saveAs('/tmp/pages2.pdf');const buf=[...fs.readFileSync('/tmp/pages2.pdf')];
 {const c2=await b.newContext({viewport:{width:390,height:844}});const q=await c2.newPage();await q.goto(APP);await q.waitForTimeout(600);
  q.evaluate(async a=>{await importFile(new File([new Uint8Array(a)],'x.pdf',{type:'application/pdf'}))},buf).catch(()=>{});await q.waitForTimeout(2500);
  const nm=await q.evaluate(()=>S.patients.map(x=>x.name));ok(L+'saved PDF reopens the case',nm.includes('Pic Pt'),nm);await c2.close()}
 ok(L+'no page errors',p.errs.length===0,p.errs);await ctx.close();}
await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exitCode=fails?1:0;
