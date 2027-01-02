// Pictures survive a reload in the same session; lost pictures are reported before saving again.
import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire(import.meta.url)('playwright');
const APP=process.env.APP||'file://'+process.cwd()+'/index.html';
const b=await chromium.launch({args:['--no-sandbox']});let fails=0;const ok=(n,c,x)=>{console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x));if(!c)fails++};
for(const ar of [false,true]){const L=ar?'AR ':'EN ';
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.goto(APP);await p.waitForTimeout(600);await p.evaluate(()=>{REALCFG.pwDefault=false});
 await p.click('#pNew');await p.fill('#dI','Rl Pt');await p.click('#dOk');if(ar)await p.click('#bLang');
 const add=()=>p.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=200;c.getContext('2d').fillRect(0,0,300,200);return c.toDataURL('image/jpeg')});
 const d=await add();
 await p.evaluate(u=>{S.photos={};S.photos[S.cur]=[{id:'a',url:u,l:'xray',s:'before',t:'36',dt:'2027-01-02',n:'note'},{id:'b',url:u,l:'photo',s:'',t:'',dt:'',n:''}];save();S.snap[S.cur]=fp(P());save()},d);await p.waitForTimeout(800);
 ok(L+'saved state before reload',await p.evaluate(()=>S.snap[P().id]===fp(P())),0);
 await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>{REALCFG.pwDefault=false});
 const r=await p.evaluate(()=>[(S.photos[S.cur]||[]).length,(P().img||[]).length,S.snap[P().id]===fp(P()),!!(S.imgLost&&S.imgLost[P().id])]);
 ok(L+'after reload: 2 pictures back, still saved, none lost',r[0]===2&&r[1]===2&&r[2]&&!r[3],r);
 // remove one, reload again
 await p.evaluate(()=>{S.photos[S.cur].pop();save()});await p.waitForTimeout(800);await p.reload();await p.waitForTimeout(1500);
 ok(L+'removal persists through reload',await p.evaluate(()=>(S.photos[S.cur]||[]).length)===1,0);
 // simulate lost storage: wipe the database, reload
 await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('rc_img',1);q.onsuccess=()=>{const t=q.result.transaction('c','readwrite');t.objectStore('c').clear();t.oncomplete=()=>r()}}));
 await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>{REALCFG.pwDefault=false});
 ok(L+'lost pictures are counted',await p.evaluate(()=>(S.imgLost||{})[P().id])===1,await p.evaluate(()=>S.imgLost));
 await p.evaluate(()=>{S.tab='hx';render()});await p.waitForTimeout(300);
 ok(L+'card tells the user',await p.evaluate(()=>!!document.querySelector('#phCard .sga')),0);
 await p.evaluate(()=>{window.__ex=exportData(false)});await p.waitForTimeout(500);
 ok(L+'saving asks first',await p.evaluate(()=>/missing|مفقودة/i.test(document.querySelector('#dT').textContent)),await p.textContent('#dT'));
 await p.click('#dNo');await p.waitForTimeout(300);
 ok(L+'cancel keeps the warning',await p.evaluate(()=>(S.imgLost||{})[P().id])===1,0);
 ok(L+'no page errors',p.errs.length===0,p.errs);
 // stored records are not readable JPEG, and the key is not in the database
 ok(L+'records are encrypted',await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('rc_img',1);q.onsuccess=()=>{const g=q.result.transaction('c').objectStore('c').getAll();g.onsuccess=()=>{const x=g.result;r(x.every(y=>y.ct&&y.iv&&!y.img&&!JSON.stringify(Array.from(new Uint8Array(y.ct))).includes('255,216,255')&&!/data:image/.test(String(y.ct))))&&!!sessionStorage.getItem('rc_ik')}}})),0);
 // a new session (new token) deletes the old pictures
 await p.evaluate(()=>{sessionStorage.setItem('rc_tok','other')});await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('rc_img',1);q.onsuccess=()=>{const t=q.result.transaction('c','readwrite');t.objectStore('c').put({id:'old',tok:'zzz',img:[]});t.oncomplete=()=>r()}}));await p.reload();await p.waitForTimeout(1500);
 ok(L+'old-session pictures are deleted',await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('rc_img',1);q.onsuccess=()=>{const g=q.result.transaction('c').objectStore('c').getAll();g.onsuccess=()=>r(g.result.length)}}))===0,0);
 await ctx.close()}
await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
