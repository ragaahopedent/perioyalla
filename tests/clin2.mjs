import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:430,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.APP||'file://'+process.cwd()+'/index.html')+'');await p.waitForTimeout(500);
await p.click('#pNew');await p.fill('#dI','C');await p.click('#dOk');
const t=await p.evaluate(()=>{const o={};const go=(m,r)=>{hx(P()).meds=[];m.forEach(x=>addMed('meds',x));P().rxl=r.map(d=>({d,f:'',u:'',x:''}));return rxlAlerts(P()).map(a=>a.lv+': '+a.txt.slice(0,70))};
 o.ketoWarf=go(['warfarin'],['Ketorolac']);o.ticaClar=go(['ticagrelor'],['Clarithromycin']);o.flucWarf=go(['warfarin'],['Fluconazole']);o.none=go([],['Paracetamol']);return o});
console.log(JSON.stringify(t,null,1));console.log(errs);await b.close();
