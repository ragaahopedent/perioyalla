// Run: node clinic/tests/clinic1.mjs   (from repo root). Needs playwright.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
import {createRequire} from 'node:module';const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
import {startMock} from './mock-server.mjs';
const root=path.resolve(new URL('../dist',import.meta.url).pathname);
const shots=process.env.SHOTS||'/tmp/clinic-shots';fs.mkdirSync(shots,{recursive:true});
const m=await startMock();
const logo='data:image/png;base64,'+fs.readFileSync('/mnt/project-files/perioyalla-logo/final/icon-192.png').toString('base64');
let withJson=true;
const web=http.createServer((req,res)=>{const u=req.url.split('?')[0];
 if(u==='/clinic.json'){if(!withJson){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({name:'Nile Dental Centre',colour:'#1d4ed8',logo,url:'http://127.0.0.1:'+m.port,key:'anon-demo'}));return}
 const f=path.join(root,u==='/'?'index.html':u);if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});res.end(fs.readFileSync(f))});
await new Promise(r=>web.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+web.address().port+'/';
let fail=0;const ok=(c,msg)=>{console.log((c?'PASS ':'FAIL ')+msg);if(!c)fail++};
const br=await chromium.launch();
async function login(pg,email,code='123456'){
 await pg.fill('[data-clinic-wall] input[type=email]',email);await pg.click('[data-clinic-wall] button');
 await pg.fill('[data-clinic-wall] input:not([type=email])',code);await pg.click('[data-clinic-wall] button');}
// 0. no clinic.json: app unchanged
withJson=false;{const pg=await br.newPage();await pg.goto(base);await pg.waitForTimeout(800);
 ok(!(await pg.$('[data-clinic-wall]'))&&!(await pg.$('#clinicBtn')),'no clinic.json: no wall, no button');await pg.close()}
withJson=true;
const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const pg=await ctx.newPage();
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto(base);await pg.waitForSelector('[data-clinic-wall]');
ok((await pg.evaluate(()=>document.title)).startsWith('Nile Dental Centre'),'title shows clinic name');
ok((await pg.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--pri').trim()))==='#1d4ed8','clinic colour applied');
await pg.screenshot({path:shots+'/1-login.png'});
// wrong code
await pg.fill('[data-clinic-wall] input[type=email]','as@demo.test');await pg.click('[data-clinic-wall] button');
await pg.fill('[data-clinic-wall] input:not([type=email])','000000');await pg.click('[data-clinic-wall] button');await pg.waitForTimeout(300);
ok(!!(await pg.$('[data-clinic-wall]')),'wrong code stays locked');
await pg.fill('[data-clinic-wall] input:not([type=email])','123456');await pg.click('[data-clinic-wall] button');await pg.waitForSelector('#clinicBtn');
ok(!(await pg.$('[data-clinic-wall]')),'assistant signs in');
// stranger
const p2=await (await br.newContext()).newPage();await p2.goto(base);await p2.waitForSelector('[data-clinic-wall]');await login(p2,'stranger@demo.test');await p2.waitForTimeout(600);
ok(!!(await p2.$('[data-clinic-wall]'))&&!(await p2.$('#clinicBtn')),'email not in team is refused');await p2.close();
// save a made-up case as assistant
await pg.evaluate(()=>{const p=P();p.name='Made-up Patient A'});
await pg.evaluate(()=>document.getElementById('clinicBtn').click());await pg.getByText('Save this case to clinic').click();await pg.waitForTimeout(500);
ok(m.cases.length===1&&m.cases[0].patient_name==='Made-up Patient A'&&m.cases[0].created_by==='as@demo.test','case saved with real sign-in email');
await pg.screenshot({path:shots+'/2-cases.png'});
ok(!(await pg.$('text=Team')),'assistant sees no Team tab');
ok(!(await pg.$('#clinicBtn ~ nothing'))&&(await pg.locator('[data-clinic-panel] button:text-is("Delete")').count())===0,'assistant sees no Delete');
// second save updates the same row
await pg.getByText('Save this case to clinic').click();await pg.waitForTimeout(400);
ok(m.cases.length===1,'second save updates, no duplicate');
// open in a new session as dentist
const c3=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p3=await c3.newPage();await p3.goto(base);await p3.waitForSelector('[data-clinic-wall]');await login(p3,'dr@demo.test');await p3.waitForSelector('#clinicBtn');
await p3.evaluate(()=>document.getElementById('clinicBtn').click());await p3.getByText('Made-up Patient A').waitFor();await p3.locator('[data-clinic-panel] button:text-is("Open")').first().click();await p3.waitForTimeout(500);
ok((await p3.evaluate(()=>P().name))==='Made-up Patient A','dentist opens the case');
ok(m.audit.some(a=>a.act==='open'&&a.who==='dr@demo.test'),'open is logged');
await p3.evaluate(()=>document.getElementById('clinicBtn').click());await p3.waitForTimeout(500);ok((await p3.locator('[data-clinic-panel] button:text-is("Delete")').count())>0,'dentist sees Delete');
// owner: team + log
const c4=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p4=await c4.newPage();await p4.goto(base);await p4.waitForSelector('[data-clinic-wall]');await login(p4,'owner@demo.test');await p4.waitForSelector('#clinicBtn');
await p4.evaluate(()=>document.getElementById('clinicBtn').click());await p4.locator('button:text-is("Team")').click();await p4.getByText('dr@demo.test').waitFor();
await p4.fill('input[type=email]','new@demo.test');await p4.getByRole('button',{name:'Add',exact:true}).click();await p4.waitForTimeout(500);
ok(m.members.some(x=>x.email==='new@demo.test'),'owner adds a member');
await p4.screenshot({path:shots+'/3-team.png'});
await p4.locator('button:text-is("Activity")').click();await p4.getByText('member_add').first().waitFor();
ok(true,'owner reads activity log');await p4.screenshot({path:shots+'/4-log.png'});
// sign out locks
await p4.locator('button:text-is("Sign out")').click();ok(!!(await p4.$('[data-clinic-wall]')),'sign out locks the app');
ok(errs.length===0,'no page errors '+errs.join('|'));
await br.close();web.close();m.srv.close();console.log(fail?fail+' FAILED':'ALL PASSED');process.exit(fail?1:0);
