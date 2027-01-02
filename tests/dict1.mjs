// Dictation target + plus menu. Speech is SIMULATED: a stub SpeechRecognition is installed and its onresult is fired by hand.
// It proves the routing (which box gets the words). It does not prove a real microphone or the iPhone speech engine.
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const APP=process.env.APP||'file://'+process.cwd()+'/index.html';
const b=await chromium.launch({args:['--no-sandbox']});
let fails=0;const ok=(n,c,x)=>{console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x));if(!c)fails++};
async function mk(ar){const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{window.__rec=null;window.webkitSpeechRecognition=window.SpeechRecognition=class{constructor(){window.__rec=this}start(){this.on=true}stop(){this.on=false;this.onend&&this.onend()}};});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(APP);await p.waitForTimeout(600);
 await p.click('#pNew');await p.fill('#dI','Dx');await p.click('#dOk');await p.waitForTimeout(300);if(ar){await p.click('#bLang');await p.waitForTimeout(300)}
 p.say=async t=>{await p.evaluate(t=>window.__rec.onresult({resultIndex:0,results:[Object.assign([{transcript:t}],{isFinal:true})]}),t);await p.waitForTimeout(150)};
 p.mic=async()=>{await p.evaluate(()=>{S.voiceOk=true});await p.click('#mic');await p.waitForTimeout(150)};return p}
for(const ar of [false,true]){const L=ar?'AR ':'EN ';const p=await mk(ar);
 for(const mode of ['perio','surgery']){
  await p.evaluate(m=>{P().dept=m==='surgery'?'surgery':'perio';S.tab='hx';render()},mode);await p.waitForTimeout(300);
  await p.focus('#snIn');await p.mic();
  ok(L+mode+' mic press keeps focus in box',await p.evaluate(()=>document.activeElement.id==='snIn'),0);
  ok(L+mode+' target chip visible',await p.evaluate(()=>!document.querySelector('#vtgt').classList.contains('hide')&&document.querySelector('#vtgt').textContent.length>5),await p.textContent('#vtgt'));
  await p.fill('#snIn','');await p.say(ar?'سن ستة وثلاثين اتخلع':'tooth 36 extracted');
  ok(L+mode+' speech lands in text box',(await p.inputValue('#snIn')).length>3,await p.inputValue('#snIn'));
  ok(L+mode+' chart unchanged by that speech',await p.evaluate(()=>!P().teeth[36].miss),0);
  // focus lost (tap on empty area), box stays the target
  await p.evaluate(()=>document.activeElement.blur());await p.say('3 2 4');
  ok(L+mode+' numbers go to box after blur, not chart',(await p.inputValue('#snIn')).includes('3 2 4')&&await p.evaluate(()=>P().teeth[18].pd[0].every(v=>v==null)),await p.inputValue('#snIn'));
 }
 // other tabs
 await p.evaluate(()=>{P().dept='perio';S.tab='teeth';render()});await p.waitForTimeout(300);
 await p.focus('#msum');await p.mic();await p.say('note one');ok(L+'teeth tab box',(await p.inputValue('#msum')).includes('note'),await p.inputValue('#msum'));
 await p.evaluate(()=>{S.tab='rep';render()});await p.waitForTimeout(300);
 await p.click('#rcom');await p.say('report note');ok(L+'report comment box',(await p.evaluate(()=>document.querySelector('#rcom').innerText)).includes('report note'),0);
 await p.focus('#licIn');await p.say('Cairo clinic');ok(L+'report text input',(await p.inputValue('#licIn')).includes('Cairo'),await p.inputValue('#licIn'));
 // number/date box: voice refuses, chart untouched
 await p.evaluate(()=>{S.tab='hx';render()});await p.waitForTimeout(300);await p.focus('#hdAge');await p.say('tooth 18 3 2 4');
 ok(L+'age box: speech not sent to chart',await p.evaluate(()=>P().teeth[18].pd[0].every(v=>v==null)&&document.querySelector('#vstat').textContent.length>3),await p.textContent('#vstat'));
 // clear target chip
 await p.focus('#snIn');await p.click('#vtgt');ok(L+'chip clears target',await p.evaluate(()=>S.box==null&&document.querySelector('#vtgt').classList.contains('hide')),0);
 // back to chart voice
 await p.evaluate(()=>{S.tab='chart';render()});await p.waitForTimeout(300);await p.say('tooth 18 3 2 4');
 ok(L+'chart voice still works after target cleared',await p.evaluate(()=>P().teeth[18].pd[0].some(v=>v!=null)),await p.evaluate(()=>JSON.stringify(P().teeth[18].pd)));
 // tapping the chart clears a box target
 await p.evaluate(()=>{S.tab='hx';render()});await p.waitForTimeout(300);await p.focus('#snIn');await p.evaluate(()=>{S.tab='chart';render()});await p.waitForTimeout(300);await p.say('tooth 17 5 5 5');
 ok(L+'hidden box is not a target on chart tab',await p.evaluate(()=>P().teeth[17].pd[0].some(v=>v!=null)),0);
 // dialog box
 await p.evaluate(()=>{S.tab='hx';render()});await p.waitForTimeout(200);await p.click('#pNew');await p.waitForTimeout(200);
 ok(L+'dialog shows mic',await p.evaluate(()=>!document.querySelector('#dMic').classList.contains('hide')),0);
 await p.click('#dMic');await p.say(ar?'منى':'Mona');ok(L+'dialog name by voice',(await p.inputValue('#dI')).length>1,await p.inputValue('#dI'));
 await p.click('#dNo');await p.waitForTimeout(200);
 ok(L+'target cleared after dialog closes',await p.evaluate(()=>S.box==null||S.box.id!=='dI'),0);
 ok(L+'no page errors',p.errs.length===0,p.errs);
}

// list words inside dictated text must never claim "Added" unless the item is in the list
for(const ar of [false,true]){const L=ar?'AR ':'EN ';const p=await mk(ar);
 for(const mode of ['perio','surgery']){
  await p.evaluate(m=>{P().dept=m==='surgery'?'surgery':'perio';const h=hx(P());h.allergy=[];h.meds=[];h.cond=[];S.tab='hx';render()},mode);await p.waitForTimeout(300);
  const cnt=()=>p.evaluate(()=>{const h=hx(P());return [h.allergy.length,h.meds.length,h.cond.length]});
  // sentence that mentions an allergy, box is the target
  await p.focus('#snIn');await p.mic();await p.fill('#snIn','');
  await p.say(ar?'المريض عنده حساسية من بنسلين':'the patient has an allergy to penicillin');
  let st=await p.textContent('#vstat');
  ok(L+mode+' sentence goes into the box',(await p.inputValue('#snIn')).length>5,await p.inputValue('#snIn'));
  ok(L+mode+' allergy list still empty',JSON.stringify(await cnt())==='[0,0,0]',await cnt());
  ok(L+mode+' status does not say Added',!/Added|أُضيف/.test(st),st);
  ok(L+mode+' says box only',await p.evaluate(()=>/box only|المربع فقط/.test(document.querySelector('#vadds').textContent)),await p.textContent('#vadds'));
  ok(L+mode+' one-tap add offered',await p.locator('#vadds .vadd').count()>=1,await p.textContent('#vadds'));
  await p.click('#vadds .vadd');await p.waitForTimeout(200);
  ok(L+mode+' tap adds to the list, status true',(await cnt())[0]===1&&/Added to|أُضيف إلى/.test(await p.textContent('#vstat')),[await cnt(),await p.textContent('#vstat')]);
  // medicine and condition sentences
  await p.focus('#snIn');await p.say(ar?'بياخد دواء وارفارين':'he takes medication warfarin daily');
  ok(L+mode+' medicine sentence: box, list unchanged, offer',(await cnt())[1]===0&&await p.locator('#vadds .vadd').count()>=1&&!/Added|أُضيف/.test(await p.textContent('#vstat')),[await cnt(),await p.textContent('#vadds')]);
  // clear command reaches the list and says so truthfully
  await p.evaluate(()=>document.activeElement.blur());
  await p.say(ar?'حساسية اسبرين':'allergy sulfa');
  const c2=await cnt();ok(L+mode+' clear command goes to the list',c2[0]===2||c2[0]===1&&false,c2);
  ok(L+mode+' clear command text not put in box',!(await p.inputValue('#snIn')).includes(ar?'حساسية اسبرين':'allergy sulfa'),await p.inputValue('#snIn'));
 }
 ok(L+'no page errors (list)',p.errs.length===0,p.errs);}

// negatives and conjunctions (phrases from the safety review), each on a fresh patient state, text box focused
{const NEG={en:['no allergy to penicillin','not allergic to penicillin','stopped warfarin','used to take warfarin but stopped','no known allergies','no diabetes','not taking aspirin medication','condition no diabetes'],ar:['مفيش حساسية من البنسلين','مش عنده حساسية','وقف الوارفارين','مبيخدش وارفارين']};
 const NONE={en:['allergy none','medication none','condition none'],ar:['حساسية لا يوجد','دواء مفيش']};
 for(const ar of [false,true]){const L=ar?'AR ':'EN ';const p=await mk(ar);
  for(const mode of ['perio','surgery']){
   const reset=()=>p.evaluate(m=>{P().dept=m==='surgery'?'surgery':'perio';const h=hx(P());h.allergy=[];h.meds=[];h.cond=[];P().rx=[];S.tab='hx';render()},mode);
   const cnt=()=>p.evaluate(()=>{const h=hx(P());return [h.allergy.length,h.meds.length,h.cond.length,P().rx.length]});
   await reset();await p.waitForTimeout(300);await p.focus('#snIn');await p.mic();
   for(const ph of NEG[ar?'ar':'en']){await p.say(ph);
    ok(L+mode+' negative "'+ph+'": no button, nothing added, status not Added',await p.locator('#vadds .vadd').count()===0&&JSON.stringify(await cnt())==='[0,0,0,0]'&&!/Added|أُضيف/.test(await p.textContent('#vstat')),[await p.textContent('#vadds'),await cnt(),await p.textContent('#vstat')])}
   for(const ph of NONE[ar?'ar':'en']){await p.evaluate(()=>document.activeElement.blur());await p.say(ph);const st=await p.textContent('#vstat');
    ok(L+mode+' "'+ph+'": nothing added, says so',JSON.stringify(await cnt())==='[0,0,0,0]'&&/Nothing added|لم يُضَف/.test(st)&&await p.evaluate(()=>{const h=hx(P());return ![...h.allergy,...h.meds].some(x=>/none|يوجد|مفيش/.test(x.label))}),[await cnt(),st])}
   // mixed Arabic / English positives offer clean separate buttons
   await p.focus('#snIn');
   const MIX=ar?'عنده حساسية من البنسلين ويأخذ وارفارين':'he has an allergy to penicillin and takes medication warfarin';
   await p.say(MIX);const bt=await p.locator('#vadds .vadd').allTextContents();
   ok(L+mode+' mixed sentence: two clean buttons (allergy + medicine)',bt.length===2&&!bt.some(x=>/وياخذ|ويأخذ|takes| and /.test(x)),bt);
   ok(L+mode+' mixed sentence: nothing added yet',JSON.stringify(await cnt())==='[0,0,0,0]',await cnt());
   await p.click('#vadds .vadd');await p.waitForTimeout(150);ok(L+mode+' tapping one adds only that item',(await cnt()).slice(0,2).join()==='1,0'||(await cnt()).slice(0,2).join()==='0,1',await cnt());
   // unknown name: no button
   await p.say(ar?'عنده حساسية من زيتسوفين':'allergy to zitsofen in the past');
   ok(L+mode+' unrecognised name: no button',await p.locator('#vadds .vadd').count()===0,await p.textContent('#vadds'));
  }
  ok(L+'no page errors (negatives)',p.errs.length===0,p.errs);}
}
// plus menu
{const p=await mk(false);
 ok('plus button present',await p.locator('#plusBtn').isVisible(),0);
 await p.click('#plusBtn');ok('menu opens',await p.evaluate(()=>!document.querySelector('#plusSheet').classList.contains('hide')),0);
 await p.keyboard.press('Escape');ok('Escape closes',await p.evaluate(()=>document.querySelector('#plusSheet').classList.contains('hide')),0);
 await p.click('#plusBtn');const n0=await p.evaluate(()=>S.patients.length);await p.click('[data-ps=new]');await p.waitForTimeout(200);
 ok('New patient asks for a name first (no one-tap create)',await p.evaluate(a=>!document.querySelector('#dlg').classList.contains('hide')&&S.patients.length===a,n0),0);
 await p.fill('#dI','Plus Pt');await p.click('#dOk');await p.waitForTimeout(200);ok('patient created after confirm',await p.evaluate(a=>S.patients.length===a+1&&P().name==='Plus Pt',n0),0);
 await p.click('#plusBtn');await p.click('[data-ps=scan]');await p.waitForTimeout(300);ok('scan goes to Patient tab',await p.evaluate(()=>S.tab==='hx'&&!!document.querySelector('#pasteCard')),0);
 await p.evaluate(()=>{P().dept='surgery';render()});
 const order=await p.evaluate(()=>[...document.querySelectorAll('.tabs button')].filter(x=>getComputedStyle(x).display!=='none').sort((a,c)=>(+getComputedStyle(a).order)-(+getComputedStyle(c).order)).map(x=>x.dataset.tab||'plus'));
 ok('Surgery: plus first (left), 3 tabs',JSON.stringify(order)===JSON.stringify(['plus','hx','teeth','rep']),order);
 await p.evaluate(()=>{P().dept='perio';render()});
 const o2=await p.evaluate(()=>[...document.querySelectorAll('.tabs button')].filter(x=>getComputedStyle(x).display!=='none').sort((a,c)=>(+getComputedStyle(a).order)-(+getComputedStyle(c).order)).map(x=>x.dataset.tab||'plus'));
 ok('Regular: plus in the middle',JSON.stringify(o2)===JSON.stringify(['hx','chart','plus','teeth','rep']),o2);
 ok('no page errors',p.errs.length===0,p.errs);}
await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exitCode=fails?1:0;
