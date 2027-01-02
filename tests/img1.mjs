// X-rays and photos: add, label, save in PDF and backup, reopen, page picker, limits. EN and AR.
import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire(import.meta.url)('playwright');
const APP=process.env.APP||'file://'+process.cwd()+'/index.html';
const b=await chromium.launch({args:['--no-sandbox']});let fails=0;const ok=(n,c,x)=>{console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x));if(!c)fails++};
fs.mkdirSync('/tmp/img1',{recursive:true});
for(const ar of [false,true]){const L=ar?'AR ':'EN ';
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.goto(APP);await p.waitForTimeout(600);await p.evaluate(()=>{REALCFG.pwDefault=false});
 // make two big noisy jpegs (about 4000x3000) with location-like EXIF-free data
 for(const [nm,w,h] of [['a',4000,3000],['b',2600,3400]]){const d=await p.evaluate(async([w,h])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');for(let i=0;i<400;i++){g.fillStyle=`rgb(${Math.random()*255|0},${Math.random()*255|0},${Math.random()*255|0})`;g.fillRect(Math.random()*w,Math.random()*h,300,300)}const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',0.95));return Array.from(new Uint8Array(await bl.arrayBuffer())).length?btoa(String.fromCharCode(...new Uint8Array(await bl.arrayBuffer()).subarray(0,0))):''},[w,h]);}
 const mk=async(nm,w,h)=>{const u8=await p.evaluate(async([w,h])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');for(let i=0;i<400;i++){g.fillStyle=`rgb(${Math.random()*255|0},${Math.random()*255|0},${Math.random()*255|0})`;g.fillRect(Math.random()*w,Math.random()*h,300,300)}const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',0.95));const a=new Uint8Array(await bl.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)},[w,h]);fs.writeFileSync('/tmp/img1/'+nm+'.jpg',Buffer.from(u8,'base64'));return '/tmp/img1/'+nm+'.jpg'};
 const fa=await mk('a',4000,3000),fb=await mk('b',2600,3400);
 await p.click('#pNew');await p.fill('#dI','Im Pt');await p.click('#dOk');if(ar)await p.click('#bLang');await p.waitForTimeout(300);
 await p.evaluate(()=>{S.tab='hx';render()});await p.waitForTimeout(300);
 const base=await p.evaluate(()=>{S.snap[P().id]=fp(P());return S.snap[P().id]===fp(P())});
 await p.setInputFiles('#phCard input[data-ph]:not([capture])',[fa,fb]);await p.waitForTimeout(2500);
 ok(L+'two pictures added',await p.evaluate(()=>(S.photos[S.cur]||[]).length)===2,0);
 const sz=await p.evaluate(()=>S.photos[S.cur].map(x=>[x.url.length,/^data:image\/jpeg/.test(x.url)]));
 ok(L+'shrunk under 700 KB each, jpeg',sz.every(x=>x[0]<950000&&x[1]),sz);
 ok(L+'adding a picture marks case unsaved',base&&await p.evaluate(()=>S.snap[P().id]!==fp(P())),[base,await p.evaluate(()=>[!!P().img,S.snap[P().id]===fp(P())])]);
 // details
 await p.selectOption('[data-phl="0"]','xray');await p.selectOption('[data-phs="0"]','before');await p.fill('[data-pht="0"]','36');await p.fill('[data-phn="0"]','Periapical, 36');
 await p.selectOption('[data-phs="1"]','after');
 ok(L+'session storage keeps no picture bytes',await p.evaluate(()=>sessionStorage.getItem('rc_sess').length<200000&&!/data:image/.test(sessionStorage.getItem('rc_sess'))),await p.evaluate(()=>sessionStorage.getItem('rc_sess').length));
 // picker shows the chip and the one-line warning
 await p.evaluate(()=>{setTimeout(()=>savePdfFor(P()),0)});await p.waitForTimeout(500);
 ok(L+'picker has X-rays and photos chip',await p.evaluate(()=>!!document.querySelector('#pgSel [data-pg=img]')),0);
 await p.evaluate(()=>{document.querySelectorAll('#pgSel [data-pg]').forEach(x=>{x.checked=x.dataset.pg==='img'});document.querySelector('#pgSel [data-pg]').dispatchEvent(new Event('change'))});
 ok(L+'one-line face/password warning shown',await p.evaluate(()=>/face|الوجه/.test(document.querySelector('#dM').textContent)),await p.textContent('#dM'));
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#dOk')]);await p.waitForTimeout(800);
 const pdf='/tmp/img1/case'+(ar?'ar':'en')+'.pdf';await dl.saveAs(pdf);
 ok(L+'PDF saved, case now saved',await p.evaluate(()=>S.snap[P().id]===fp(P())),fs.statSync(pdf).size);
 ok(L+'PDF size reasonable (<3 MB)',fs.statSync(pdf).size<3e6,fs.statSync(pdf).size);
 // backup file
 const [d2]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>{setTimeout(()=>exportData(false),0)})]);const bk='/tmp/img1/bk'+(ar?'ar':'en')+'.json';await d2.saveAs(bk);
 // reopen in a new session from each file
 for(const [nm,f] of [['pdf',pdf],['backup',bk]]){const c2=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const q=await c2.newPage();q.errs=[];q.on('pageerror',e=>q.errs.push(e.message));await q.goto(APP);await q.waitForTimeout(600);await q.evaluate(()=>{REALCFG.pwDefault=false});
  await q.setInputFiles('#fIn',f);await q.waitForTimeout(1500);if(await q.evaluate(()=>document.querySelector('#dlg').open))await q.click('#dNo').catch(()=>{});await q.waitForTimeout(500);
  const r=await q.evaluate(()=>{const a=S.photos&&S.photos[S.cur]||[];return a.map(x=>[x.l,x.s,x.t,x.n,/^data:image\/jpeg/.test(x.url)])});
  ok(L+'reopen '+nm+': 2 pictures with details',r.length===2&&r[0][0]==='xray'&&r[0][1]==='before'&&r[0][2]==='36'&&r[0][3]==='Periapical, 36'&&r[0][4]&&r[1][1]==='after',r);
  ok(L+'reopen '+nm+': not marked unsaved',await q.evaluate(()=>S.snap[P().id]===fp(P())),0);
  ok(L+'reopen '+nm+': no errors',q.errs.length===0,q.errs);await c2.close()}
 // print/picture page builds
 const pg=await p.evaluate(async()=>{await prepare3D(P(),['img']);const c=buildPageCanvases(P(),['img']);return [c.length,c[0].width,c[0].height]});
 ok(L+'picture page builds (1 page)',pg[0]===1&&pg[1]===1240,pg);
 // limit: 24
 const lim=await p.evaluate(()=>{const a=S.photos[S.cur];while(a.length<24)a.push({id:'z'+a.length,url:'data:image/jpeg;base64,/9j/AAAA',l:'photo'});return a.length});
 await p.setInputFiles('#phCard input[data-ph]:not([capture])',[fa]);await p.waitForTimeout(1500);
 ok(L+'limit: 25th picture refused',await p.evaluate(()=>S.photos[S.cur].length)===24,0);
 // untrusted file: bad picture data rejected on import
 const bad=await p.evaluate(()=>cleanImgs([{d:'data:text/html;base64,AAAA'},{d:'javascript:1'},{d:'data:image/jpeg;base64,AAAA',k:'x',s:'zz',t:'abc',dt:'no',n:'<b>'+'x'.repeat(500)}]));
 ok(L+'import cleaning',bad.length===1&&bad[0].k==='photo'&&bad[0].s===''&&bad[0].t===''&&bad[0].dt===''&&bad[0].n.length<=200,bad);
 ok(L+'no page errors',p.errs.length===0,p.errs);await ctx.close()}
await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
