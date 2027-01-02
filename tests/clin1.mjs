import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);
await p.click('#pNew');await p.fill('#dI','C');await p.click('#dOk');await p.click('#bSg');await p.waitForTimeout(200);
console.log('para',await p.evaluate(()=>RXDOSE.para.map(x=>x.d+' '+x.f+' '+x.t(false))));
const run=async(meds)=>{await p.evaluate(m=>{hx(P()).meds=[];m.forEach(x=>addMed('meds',x));renderHx()},meds);await p.waitForTimeout(250);return (await p.locator('.sga').allInnerTexts()).map(t=>t.replace(/\n/g,' ').slice(0,90))};
console.log('warf+fluc',(await run(['warfarin','fluconazole'])).filter(t=>/Fluconazole|Warfarin/.test(t)));
console.log('plavix+omep',(await run(['clopidogrel','omeprazole'])).filter(t=>/Omeprazole|Clopidogrel/.test(t)));
console.log('DOAC+clarith',(await run(['rivaroxaban','clarithromycin'])).filter(t=>/Clarith|Rivarox/.test(t)));
console.log('ketorolac+warf',(await run(['ketorolac','warfarin'])).filter(t=>/Ketorolac|AVOID/.test(t)));
console.log('sertraline+ibuprofen',(await run(['sertraline','ibuprofen'])).filter(t=>/Sertraline|SSRI/.test(t)));
console.log('xgeva',(await run(['xgeva'])).filter(t=>/Xgeva/i.test(t)));
// adjacency
console.log('adj',await p.evaluate(()=>{const p0=P();for(const f of ALL){const t=p0.teeth[f];t.pd=[[3,3,3],[3,3,3]];t.rec=[[0,0,0],[0,0,0]];t.bop=[[0,0,0],[0,0,0]];t.plq=[[0,0,0],[0,0,0]]}
 const set=(f,pd)=>{p0.teeth[f].pd=[[pd,pd,pd],[3,3,3]];p0.teeth[f].rec=[[1,1,1],[0,0,0]]};
 set(16,5);set(17,5);const a=metrics(p0);set(16,3);set(17,3);set(16,5);set(14,5);const b2=metrics(p0);return {adj:[a.t1,a.t3c,a.t5,a.adjNote],nonadj:[b2.t1,b2.t3c,b2.t5,b2.adjNote]}}));
console.log(errs);await b.close();
