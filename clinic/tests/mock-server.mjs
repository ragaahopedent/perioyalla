// Tiny fake of Supabase Auth + PostgREST for tests. Mimics role rules only roughly; real rules are tested in schema.sql.
import http from 'node:http';
export function startMock(port=0){
 const members=[{email:'owner@demo.test',role:'owner',display_name:'Dr Owner'},{email:'dr@demo.test',role:'dentist',display_name:'Dr Dentist'},{email:'as@demo.test',role:'assistant',display_name:'Assistant'}];
 const cases=[],audit=[];let id=1;
 const srv=http.createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','*');res.setHeader('Access-Control-Allow-Methods','*');
  if(req.method==='OPTIONS'){res.writeHead(204).end();return}
  let b='';req.on('data',d=>b+=d);req.on('end',()=>{
   const u=new URL(req.url,'http://x');const j=b?JSON.parse(b):null;const send=(c,o)=>{res.writeHead(c,{'Content-Type':'application/json'});res.end(o===undefined?'':JSON.stringify(o))};
   if(u.pathname==='/auth/v1/otp')return send(200,{});
   if(u.pathname==='/auth/v1/verify'){if(j.token!=='123456')return send(403,{});return send(200,{access_token:'tok:'+j.email,refresh_token:'ref:'+j.email,user:{email:j.email}})}
   if(u.pathname==='/auth/v1/token')return send(200,{access_token:'tok:'+j.refresh_token.slice(4),refresh_token:j.refresh_token,user:{email:j.refresh_token.slice(4)}});
   const a=(req.headers.authorization||'').replace('Bearer ','');if(!a.startsWith('tok:'))return send(401,{});
   const email=a.slice(4),m=members.find(x=>x.email===email),role=m&&m.role;
   const p=u.pathname.replace('/rest/v1/','');const eq=k=>{const v=u.searchParams.get(k);return v&&v.replace('eq.','')};
   if(!role)return send(p==='members'||p==='cases'?200:403,[]);
   if(p==='members'){
    if(req.method==='GET')return send(200,members);
    if(role!=='owner')return send(403,{});
    if(req.method==='POST'){members.push(j);audit.push({id:audit.length,at:new Date().toISOString(),who:email,act:'member_add',note:j.email});return send(201)}
    if(req.method==='DELETE'){const i=members.findIndex(x=>x.email===eq('email'));if(i>=0)members.splice(i,1);return send(204)}}
   if(p==='cases'){
    if(req.method==='GET'){const f=eq('id');return send(200,cases.filter(c=>!f||c.id===f).map(c=>({...c})).sort((x,y)=>y.updated_at.localeCompare(x.updated_at)))}
    if(req.method==='POST'){const c={...j,id:'c'+id++,updated_at:new Date().toISOString()};cases.push(c);audit.push({id:audit.length,at:c.updated_at,who:email,act:'save',note:c.patient_name});return send(201,[c])}
    if(req.method==='PATCH'){const c=cases.find(x=>x.id===eq('id'));Object.assign(c,j,{updated_at:new Date().toISOString()});audit.push({id:audit.length,at:c.updated_at,who:email,act:'save',note:c.patient_name});return send(204)}
    if(req.method==='DELETE'){if(role==='assistant')return send(200,[]);const i=cases.findIndex(x=>x.id===eq('id'));if(i>=0)cases.splice(i,1);return send(204)}}
   if(p==='rpc/log_open'){audit.push({id:audit.length,at:new Date().toISOString(),who:email,act:'open',note:j.p_case});return send(200,null)}
   if(p==='audit')return role==='owner'?send(200,audit.slice().reverse()):send(200,[]);
   send(404,{})});});
 return new Promise(r=>srv.listen(port,'127.0.0.1',()=>r({srv,port:srv.address().port,cases,audit,members})));
}
