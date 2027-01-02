// Apple-design pass: text size floor on the chart, Save PDF label, ring mark, aria unsaved, key pop-up, reduced transparency, report button groups.
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const APP=process.env.APP||'file://'+process.cwd()+'/index.html';
const b=await chromium.launch({args:['--no-sandbox']});let fails=0;const ok=(n,c,x)=>{console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x));if(!c)fails++};
for(const ar of [false,true]){const L=ar?'AR ':'EN ';
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.goto(APP);await p.waitForTimeout(600);await p.click('#pNew');await p.fill('#dI','Ap Pt');await p.click('#dOk');if(ar)await p.click('#bLang');await p.waitForTimeout(300);
 await p.evaluate(()=>{S.tab='chart';render()});await p.waitForTimeout(400);
 ok(L+'chart, map and report text 11 px or more',await p.evaluate(()=>[...document.querySelectorAll('.ct *,.map *,.pdb,.rc *')].filter(e=>e.children.length===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<11).length)===0,0);
 ok(L+'FDI row and keypad both in view',await p.evaluate(()=>{const tn=[...document.querySelectorAll('.ct td.tn')][0].getBoundingClientRect(),pad=document.querySelector('.pad').getBoundingClientRect();return tn.bottom<pad.top}),0);
 ok(L+'unsaved: Save PDF label',await p.evaluate(()=>/Save PDF|حفظ PDF/.test(document.querySelector('#cfPdf').textContent)),await p.textContent('#cfPdf'));
 ok(L+'unsaved: Patient tab says unsaved to screen readers',await p.evaluate(()=>/unsaved|غير محفوظ/.test(document.querySelector('.tabs button[data-tab=hx]').getAttribute('aria-label'))),0);
 ok(L+'ring mark is hollow',await p.evaluate(()=>{const s=getComputedStyle(document.querySelector('.tabs button[data-tab=hx]'),'::after');return s.backgroundColor==='rgba(0, 0, 0, 0)'&&parseFloat(s.borderTopWidth)>=2}),0);
 // key pop-up
 const k=await p.$('.keys button');const bb=await k.boundingBox();await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}))},[bb.x+5,bb.y+5]);await p.waitForTimeout(50);
 ok(L+'key pop-up shows the number',await p.evaluate(()=>{const e=document.querySelector('#keyPop');return !!e&&e.textContent.trim().length>0}),0);
 await p.evaluate(()=>document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})));await p.waitForTimeout(300);
 ok(L+'key pop-up goes away',await p.evaluate(()=>!document.querySelector('#keyPop')),0);
 // collapse the top stack
 await p.evaluate(()=>{S.tab='hx';render()});const h0=await p.evaluate(()=>document.querySelector('.voice').getBoundingClientRect().top);
 await p.click('#foldBtn');await p.waitForTimeout(200);
 ok(L+'fold: header and patient row hidden, slim bar shown, mic bar kept',await p.evaluate(()=>getComputedStyle(document.querySelector('header')).display==='none'&&getComputedStyle(document.querySelector('.pbar')).display==='none'&&document.querySelector('#foldBar').offsetHeight>=44&&!!document.querySelector('.voice').offsetParent&&/unsaved|غير محفوظ/.test(document.querySelector('#foldBar').textContent)),0);
 ok(L+'fold: mic bar moves up',await p.evaluate(()=>document.querySelector('.voice').getBoundingClientRect().top)<h0-100,h0);
 await p.click('#foldBar');await p.waitForTimeout(200);
 ok(L+'unfold restores',await p.evaluate(()=>getComputedStyle(document.querySelector('header')).display!=='none'&&getComputedStyle(document.querySelector('#foldBar')).display==='none'),0);
 // report buttons
 await p.evaluate(()=>{S.tab='rep';render()});await p.waitForTimeout(400);
 const g=await p.evaluate(()=>({heads:[...document.querySelectorAll('#rbtns .bgh')].length,pdf:document.querySelectorAll('#rbtns [data-r=pdf]').length,small:[...document.querySelectorAll('#rbtns button')].filter(x=>x.getBoundingClientRect().height<44).length}));
 ok(L+'report buttons grouped, one Save PDF, all 44 px',g.heads===2&&g.pdf===1&&g.small===0,g);
 ok(L+'report inputs 44 px',await p.evaluate(()=>[...document.querySelectorAll('#repTab input:not([type=checkbox]),#repTab select')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).length)===0,0);
 // reduced transparency: bar is solid
 await p.emulateMedia({reducedMotion:'reduce'});await ctx.close();
 const c2=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,contrast:'more'});const q=await c2.newPage();await q.goto(APP);await q.waitForTimeout(600);
 ok(L+'high contrast: solid bar, no blur',await q.evaluate(()=>{const s=getComputedStyle(document.querySelector('.tabs'));return !/blur/.test(s.backdropFilter||'')&&!/0\)|transparent/.test(s.backgroundColor)&&!/rgba\(.*, 0\.\d+\)/.test(s.backgroundColor)}),await q.evaluate(()=>{const s=getComputedStyle(document.querySelector('.tabs'));return [s.backdropFilter,s.backgroundColor]}));
 ok(L+'no page errors',p.errs.length===0,p.errs);await c2.close()}
await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
