/* PerioYalla Clinic layer. Loads only when clinic.json exists next to index.html.
   Without clinic.json the free app runs unchanged (data stays on the device).
   Adds: clinic name, logo and colour; email-code sign-in (Supabase Auth); roles; clinic case list;
   team and activity log for the owner. Uses plain fetch, no SDK. One Supabase project per clinic. */
(function(){
'use strict';
let cfg=null,sess=null,role=null,me=null;
const SK='rcc_sess';            // sessionStorage only: sign-in ends when the tab closes
const $=s=>document.querySelector(s);
const el=(tag,props,...kids)=>{const e=document.createElement(tag);if(props)for(const k in props){if(k==='style')e.style.cssText=props[k];else if(k.startsWith('on'))e[k]=props[k];else e.setAttribute(k,props[k])}for(const c of kids)e.append(c);return e};
const ar=()=>typeof S!=='undefined'&&S.lang==='ar';
const TX={
 signin:['Clinic sign-in','دخول العيادة'],email:['Email','البريد الإلكتروني'],send:['Send code','أرسل الرمز'],code:['6-digit code from your email','الرمز المكوّن من 6 أرقام'],
 verify:['Sign in','دخول'],out:['Sign out','خروج'],noacc:['This email is not in the clinic team. Ask the owner to add it.','هذا البريد ليس ضمن فريق العيادة. اطلب من المالك إضافته.'],
 clinic:['Clinic','العيادة'],save:['Save this case to clinic','احفظ الحالة في العيادة'],cases:['Clinic cases','حالات العيادة'],team:['Team','الفريق'],log:['Activity','السجل'],
 open:['Open','فتح'],del:['Delete','حذف'],none:['No cases yet.','لا توجد حالات بعد.'],saved:['Saved to clinic','تم الحفظ في العيادة'],
 add:['Add','إضافة'],demo:['Made-up patients only until the clinic has legal and security approval.','مرضى وهميون فقط حتى اعتماد العيادة قانونيًا وأمنيًا.'],
 close:['Close','إغلاق'],err:['Could not reach the clinic server.','تعذر الوصول إلى خادم العيادة.'],role:['Role','الدور']};
const t=k=>TX[k][ar()?1:0];
const toastm=m=>{try{toast(m)}catch(e){}};

/* ---------- branding ---------- */
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;r=Math.round(r*f);g=Math.round(g*f);b=Math.round(b*f);return '#'+[r,g,b].map(x=>Math.max(0,Math.min(255,x)).toString(16).padStart(2,'0')).join('')}
function brand(){
 if(/^#[0-9a-fA-F]{6}$/.test(cfg.colour||'')){const st=document.createElement('style');st.textContent=`:root{--pri:${cfg.colour}}:root:not([data-theme=dark]){--deep:${shade(cfg.colour,.4)}}`;document.head.append(st)}
 if(cfg.name){try{if(!S.clinic)S.clinic=cfg.name}catch(e){}document.title=cfg.name+' · PerioYalla'}
 if(cfg.logo&&/^(data:image\/(png|jpeg|svg\+xml|webp);|[\w./-]+\.(png|jpe?g|svg|webp)$)/i.test(cfg.logo)){
  const h=$('#hLogo');if(h){const set=()=>{if(h.getAttribute('src')!==cfg.logo)h.src=cfg.logo};set();new MutationObserver(set).observe(h,{attributes:true,attributeFilter:['src']})}}
}

/* ---------- server ---------- */
const base=()=>cfg.url.replace(/\/$/,'');
function store(s){sess=s;try{s?sessionStorage.setItem(SK,JSON.stringify(s)):sessionStorage.removeItem(SK)}catch(e){}}
async function raw(path,opt){const r=await fetch(base()+path,opt);return r}
async function refresh(){if(!sess||!sess.refresh_token)return false;
 const r=await raw('/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:cfg.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:sess.refresh_token})});
 if(!r.ok){store(null);return false}store(await r.json());return true}
async function api(path,opt,retry){opt=opt||{};
 const r=await raw(path,{...opt,headers:{apikey:cfg.key,Authorization:'Bearer '+(sess&&sess.access_token),'Content-Type':'application/json',...(opt.headers||{})}});
 if(r.status===401&&!retry&&await refresh())return api(path,opt,true);
 if(r.status===401){lock();throw new Error('auth')}
 if(!r.ok)throw new Error('http '+r.status);
 return r.status===204?null:r.json()}
const q=(path,opt)=>api('/rest/v1/'+path,opt);
async function whoami(){
 const m=await q('members?select=email,role,display_name');
 const mine=m.find(x=>x.email===String(sess.user&&sess.user.email||'').toLowerCase());
 return mine?{role:mine.role,name:mine.display_name||mine.email,all:m}:null}

/* ---------- screens ---------- */
let wall=null,panel=null;
function shell(inner){const w=el('div',{style:'position:fixed;inset:0;z-index:90;background:var(--bg,#F4FAF7);color:var(--ink,#1f2a28);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto'},inner);return w}
function card(...k){return el('div',{style:'background:var(--card,#fff);border:1px solid var(--line,#d6e7df);border-radius:16px;padding:18px;width:min(94vw,420px);display:grid;gap:10px;box-shadow:0 8px 30px #0002'},...k)}
const inp=(ph,type)=>el('input',{placeholder:ph,type:type||'text',autocomplete:'off',style:'font:inherit;padding:12px;border:1px solid var(--line,#d6e7df);border-radius:10px;background:var(--card,#fff);color:inherit;width:100%;box-sizing:border-box'});
const btn=(txt,fn,main)=>el('button',{type:'button',onclick:fn,style:'font:inherit;font-weight:700;padding:11px 14px;border-radius:10px;border:1px solid var(--pri,#2a7f69);cursor:pointer;'+(main?'background:var(--pri,#2a7f69);color:#fff':'background:transparent;color:var(--pri,#2a7f69)')},txt);

function lock(){role=null;if(panel){panel.remove();panel=null}if(wall)wall.remove();
 const msg=el('div',{style:'font-size:13px;color:var(--mut,#57605E);min-height:18px'});
 const em=inp(t('email'),'email'),cd=inp(t('code'),'text');cd.inputMode='numeric';cd.maxLength=8;cd.style.display='none';
 const go=btn(t('send'),async()=>{
  try{
   if(cd.style.display==='none'){
    const r=await raw('/auth/v1/otp',{method:'POST',headers:{apikey:cfg.key,'Content-Type':'application/json'},body:JSON.stringify({email:em.value.trim().toLowerCase(),create_user:true})});
    if(!r.ok)throw 0;cd.style.display='';go.textContent=t('verify');cd.focus();msg.textContent=''
   }else{
    const r=await raw('/auth/v1/verify',{method:'POST',headers:{apikey:cfg.key,'Content-Type':'application/json'},body:JSON.stringify({type:'email',email:em.value.trim().toLowerCase(),token:cd.value.trim()})});
    if(!r.ok)throw 0;store(await r.json());await enter()}
  }catch(e){msg.textContent=t('err')}},true);
 const head=el('div',{style:'display:flex;gap:10px;align-items:center'});
 if(cfg.logo){const i=el('img',{alt:'',style:'height:44px;width:auto'});i.src=cfg.logo;head.append(i)}
 head.append(el('b',{style:'font-size:18px'},cfg.name||t('signin')));
 wall=shell(card(head,el('div',{style:'font-size:13px;color:var(--mut,#57605E)'},t('signin')),em,cd,go,msg,el('div',{style:'font-size:12px;color:var(--mut,#57605E)'},t('demo'))));
 wall.dataset.clinicWall='1';document.body.append(wall)}

async function enter(){
 try{const w=await whoami();
  if(!w){store(null);lock();const m=wall&&wall.querySelector('div div:nth-child(5)');toastm(t('noacc'));if(wall)wall.firstChild.append(el('div',{style:'color:#dc2626;font-size:13px'},t('noacc')));return}
  role=w.role;me=w;if(wall){wall.remove();wall=null}addButton()}
 catch(e){if(String(e.message)!=='auth'){store(null);lock()}}}

function addButton(){if($('#clinicBtn'))return;const b=el('button',{class:'hb',id:'clinicBtn',type:'button',onclick:openPanel},t('clinic'));const h=$('header');const s=$('#bSg');h.insertBefore(b,s||null)}

function row(...k){return el('div',{style:'display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line,#d6e7df)'},...k)}
async function openPanel(){
 if(panel){panel.remove();panel=null;return}
 const body=el('div',{style:'display:grid;gap:8px;max-height:70vh;overflow:auto'});
 const tabs=el('div',{style:'display:flex;gap:6px;flex-wrap:wrap'});
 const close=btn(t('close'),()=>{panel.remove();panel=null});
 panel=shell(card(el('div',{style:'display:flex;justify-content:space-between;align-items:center'},el('b',null,(cfg.name||t('clinic'))+' · '+role),close),tabs,body));
 panel.style.zIndex=80;panel.dataset.clinicPanel='1';document.body.append(panel);
 const views={cases:showCases,team:showTeam,log:showLog};
 const go=async k=>{body.replaceChildren();try{await views[k](body)}catch(e){body.append(el('div',{style:'color:#dc2626'},t('err')))}};
 tabs.append(btn(t('save'),async()=>{try{await saveCase();go('cases')}catch(e){toastm(t('err'))}},true),btn(t('cases'),()=>go('cases')));
 if(role==='owner')tabs.append(btn(t('team'),()=>go('team')),btn(t('log'),()=>go('log')));
 tabs.append(btn(t('out'),()=>{store(null);lock()}));
 go('cases')}

/* ---------- cases ---------- */
const cloudOf={};   // local patient id -> clinic case id (this tab only)
async function saveCase(){
 const p=P();const data=JSON.parse(JSON.stringify(p));const cid=cloudOf[p.id];
 if(cid){await q('cases?id=eq.'+encodeURIComponent(cid),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({patient_name:p.name||'Patient',data,updated_by:me_email()})})}
 else{const r=await q('cases',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({patient_name:p.name||'Patient',data,created_by:me_email(),updated_by:me_email()})});cloudOf[p.id]=r[0].id}
 try{S.snap[p.id]=fp(p);render()}catch(e){}toastm(t('saved'))}
const me_email=()=>String(sess.user.email).toLowerCase();
async function showCases(body){
 const list=await q('cases?select=id,patient_name,updated_by,updated_at&order=updated_at.desc&limit=200');
 if(!list.length){body.append(el('div',null,t('none')));return}
 for(const c of list){
  const acts=el('div',{style:'display:flex;gap:6px'},btn(t('open'),()=>openCase(c.id)));
  if(role!=='assistant')acts.append(btn(t('del'),async()=>{if(!await ask(t('del')+' — '+c.patient_name,''))return;await q('cases?id=eq.'+c.id,{method:'DELETE',headers:{Prefer:'return=minimal'}});body.replaceChildren();showCases(body)}));
  body.append(row(el('div',null,el('div',{style:'font-weight:700'},c.patient_name),el('div',{style:'font-size:12px;color:var(--mut,#57605E)'},c.updated_by+' · '+new Date(c.updated_at).toLocaleString())),acts))}}
async function openCase(id){
 const r=await q('cases?select=id,data&id=eq.'+id);if(!r.length)return;
 q('rpc/log_open',{method:'POST',body:JSON.stringify({p_case:id})}).catch(()=>{});
 const p=cleanPatient(r[0].data);if(!p){toastm(t('err'));return}
 const i=S.patients.findIndex(x=>x.id===p.id);if(i>=0)S.patients[i]=p;else S.patients.push(p);
 cloudOf[p.id]=id;S.snap[p.id]=fp(p);S.cur=p.id;S.cursor=0;S.last=null;S.hist=[];S.tab='chart';save();render();
 if(panel){panel.remove();panel=null}}

/* ---------- team and log (owner) ---------- */
async function showTeam(body){
 const m=await q('members?select=email,role,display_name&order=email');
 for(const x of m){const acts=el('div');if(x.email!==me_email())acts.append(btn(t('del'),async()=>{await q('members?email=eq.'+encodeURIComponent(x.email),{method:'DELETE',headers:{Prefer:'return=minimal'}});body.replaceChildren();showTeam(body)}));
  body.append(row(el('div',null,el('div',{style:'font-weight:700'},x.display_name||x.email),el('div',{style:'font-size:12px;color:var(--mut,#57605E)'},x.email+' · '+x.role)),acts))}
 const em=inp(t('email'),'email'),nm=inp('Name'),rl=el('select',{style:'font:inherit;padding:12px;border-radius:10px;border:1px solid var(--line,#d6e7df)'});
 for(const r of ['dentist','assistant','owner'])rl.append(el('option',{value:r},r));
 body.append(el('div',{style:'display:grid;gap:8px;margin-top:8px'},em,nm,rl,btn(t('add'),async()=>{if(!em.value.trim())return;
  await q('members',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({email:em.value.trim().toLowerCase(),role:rl.value,display_name:nm.value.trim()||null})});body.replaceChildren();showTeam(body)},true)))}
async function showLog(body){
 const l=await q('audit?select=at,who,act,note&order=id.desc&limit=100');
 for(const a of l)body.append(row(el('div',{style:'font-size:13px'},el('b',null,a.act),' · '+a.who+(a.note?' · '+a.note:'')),el('div',{style:'font-size:12px;color:var(--mut,#57605E)'},new Date(a.at).toLocaleString())))}

/* ---------- start ---------- */
async function boot(){
 let c;try{const r=await fetch('clinic.json',{cache:'no-store'});if(!r.ok)return;c=await r.json()}catch(e){return}
 if(!c||typeof c!=='object')return;
 cfg={name:String(c.name||'').slice(0,80),logo:typeof c.logo==='string'?c.logo:'',colour:c.colour,url:String(c.url||''),key:String(c.key||'')};
 if(cfg.url&&!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$|^http:\/\/127\.0\.0\.1:\d+\/?$/i.test(cfg.url)){cfg.url=''}
 brand();
 if(!cfg.url||!cfg.key)return;          // branding only, no login
 try{sess=JSON.parse(sessionStorage.getItem(SK)||'null')}catch(e){sess=null}
 if(sess&&sess.access_token){await enter();if(role)return}
 lock()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
