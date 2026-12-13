// Saved-on-the-server checks: the /api/recon rules, moving browser work to the server at first sign-in, opening it on
// a second computer, a change made there coming back, a shared computer, and the super-admin dashboard.
// Uses the in-memory stand-in for Neon and the app's built-in sample data (made up). No real records.
// Run: cd tests/auth && npm install && NODE_PATH=/opt/node-tools/node_modules node recon.mjs
import os from 'node:os';import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {createRequire} from 'node:module';
import {fakeNeon,FAKE_URL} from './fakeneon.mjs';import {entry} from './mkuser.mjs';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');const H=require('../brs-baseline/lib/harness.js');
const SHOT=fs.mkdtempSync(path.join(os.tmpdir(),'brs-recon-shots-'))+'/';
let pass=0,fail=0;const ok=(name,cond,info='')=>{cond?pass++:fail++;console.log((cond?'PASS ':'FAIL ')+name+(info&&!cond?'  ['+info+']':''))};

// A realistic saved reconciliation: the app's sample, taken from the app itself
const h=await H.launch();await h.page.click('#goBrs');await h.page.waitForTimeout(200);await h.page.click('#smpB');await h.page.waitForTimeout(2500);
const SAMPLE=await h.page.evaluate(()=>{const S=JSON.parse(JSON.stringify(window.__BRS.S));delete S.sample;S.info=Object.assign({},S.info,{name:'Test Revenue Account',bank:'Test Bank',acct:'0000000001'});return S});
await h.close();
ok('sample reconciliation taken from the app',SAMPLE.bank.length>0&&SAMPLE.book.length>0,SAMPLE.bank.length+'/'+SAMPLE.book.length);

const fk=await fakeNeon();
process.env.BRS_USERS=JSON.stringify({100234:await entry('correct horse battery','Super Officer')});
process.env.BRS_SECRET='x'.repeat(10)+crypto.randomUUID()+crypto.randomUUID();process.env.DATABASE_URL=FAKE_URL;
const {start}=await import('./server.mjs');const srv=await start(8731);const B='http://localhost:8731';
const ckOf=r=>(r.headers.get('set-cookie')||'').split(';')[0];
const post=(p,body,ck)=>fetch(B+p,{method:'POST',body:new URLSearchParams(body),redirect:'manual',headers:{cookie:ck||'',origin:B}});
const signIn=async(u,p)=>ckOf(await post('/login',{username:u,password:p}));
const tempOf=async r=>((await r.text()).match(/<code>([^<]+)<\/code>/)||[])[1];
const SA=await signIn('100234','correct horse battery');
// Two users and an admin, each with their own password
const mk=async(o,name,role,pw)=>{const t=await tempOf(await post('/users',{do:'add',oracle:o,full_name:name,role},SA));let ck=await signIn(o,t);
  const r=await post('/account',{current:t,new1:pw,new2:pw},ck);return ckOf(r)};
const A=await mk('300100','Ada User','user','ada password one'),Bk=await mk('300200','Bola User','user','bola password one'),AD=await mk('200100','Chidi Admin','admin','chidi password one');
const call=(ck,p,o={})=>fetch(B+'/api/recon'+p,{method:o.method||'GET',headers:{cookie:ck,origin:B,'x-brs':'1',...(o.body?{'content-type':'application/json'}:{}),...(o.h||{})},body:o.body?JSON.stringify(o.body):undefined});
const gz=s=>zlib.gzipSync(Buffer.from(s)).toString('base64');

// ---- The rules of /api/recon ----
const data=gz(JSON.stringify(SAMPLE));const half=Math.ceil(data.length/2);
let r=await call(A,'/wapi1/part',{method:'POST',body:{up:'upa000001',n:0,data:data.slice(0,half)}});ok('part 1 accepted',r.status===200);
r=await call(A,'/wapi1/commit',{method:'POST',body:{up:'upa000001',parts:2,enc:'gz64',type:'brs',meta:{name:'API One'},base:0}});ok('commit refused while a part is missing',r.status===400);
r=await call(A,'/wapi1/part',{method:'POST',body:{up:'upa000001',n:1,data:data.slice(half)}});
r=await call(A,'/wapi1/commit',{method:'POST',body:{up:'upa000001',parts:2,enc:'gz64',type:'brs',meta:{name:'API One'},base:0}});let j=await r.json();ok('commit saves it as version 1',r.status===200&&j.version===1,JSON.stringify(j));
r=await call(A,'');j=await r.json();ok('the list shows it to its owner',j.items.length===1&&j.items[0].meta.name==='API One');
r=await call(A,'/wapi1');j=await r.json();let all=j.data;for(let n=1;n<j.parts;n++)all+=(await (await call(A,'/wapi1/part/'+n)).json()).data;
ok('read back exactly as sent',JSON.stringify(JSON.parse(zlib.gunzipSync(Buffer.from(all,'base64')).toString()))===JSON.stringify(SAMPLE));
const save=async(ck,id,up,base,extra={})=>{await call(ck,'/'+id+'/part',{method:'POST',body:{up,n:0,data:'eyJ4IjoxfQ'}});return call(ck,'/'+id+'/commit',{method:'POST',body:{up,parts:1,enc:'json',type:'brs',meta:{name:'API One'},base,...extra}})};
r=await save(A,'wapi1','upa000002',1);ok('a save from the latest version goes to version 2',(await r.json()).version===2);
r=await save(A,'wapi1','upa000003',1);j=await r.json();ok('a save from an older version is refused (changed on another computer)',r.status===409&&j.version===2);
r=await save(A,'wapi1','upa000004',1,{force:true});ok('…unless the officer chooses to keep their copy',(await r.json()).version===3);
const parts=(await fk.client.query("SELECT count(*) AS k FROM reconciliation_parts WHERE id='wapi1'")).rows[0].k;ok('old parts are cleared after a save',Number(parts)===1,parts);
r=await call(Bk,'/wapi1');ok('another officer cannot read it',r.status===404);
r=await call(Bk,'');ok("…or see it in their list",(await r.json()).items.length===0);
r=await save(Bk,'wapi1','upb000001',3);ok('…or overwrite it',r.status===403);
r=await call(Bk,'/wapi1',{method:'DELETE'});ok('…or delete it',r.status===403);
r=await call(AD,'/wapi1');ok('an admin cannot read it either',r.status===404);
r=await call(SA,'/wapi1');ok('a super admin can read it',r.status===200);
r=await fetch(B+'/api/recon/wapi1/part',{method:'POST',headers:{cookie:A,origin:B,'content-type':'application/json'},body:JSON.stringify({up:'upa000009',n:0,data:'x'})});ok('a request without the app header is refused',r.status===403);
r=await fetch(B+'/api/recon/wapi1',{method:'DELETE',headers:{cookie:A,origin:'https://evil.example','x-brs':'1'}});ok('a request from another site is refused',r.status===403);
r=await fetch(B+'/api/recon');ok('signed out: refused',r.status===401);
r=await call(A,'/bad%20id');ok('a bad id is refused',r.status===404);
r=await call(A,'/wapi1/part',{method:'POST',body:{up:'upa000010',n:0,data:'x'.repeat(1000001)}});ok('a part over 1 MB is refused',r.status===400);
r=await call(A,'/wapi1',{method:'DELETE'});ok('the owner deletes it',r.status===200&&(await fk.client.query("SELECT count(*) AS k FROM reconciliations WHERE id='wapi1'")).rows[0].k==0);
ok('…and its parts',Number((await fk.client.query("SELECT count(*) AS k FROM reconciliation_parts WHERE id='wapi1'")).rows[0].k)===0);

// ---- In the browser ----
const b=await chromium.launch();const errs=[];
const ctxFor=async()=>{const c=await b.newContext({viewport:{width:1440,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));return {c,p}};
const login=async(p,u,pw)=>{await p.goto(B+'/login');await p.fill('#u',u);await p.fill('#p',pw);await p.click('#go');await p.waitForLoadState();await p.waitForTimeout(1500)};
const priv=p=>p.$eval('#home .priv span',e=>e.textContent);
const waitSaved=p=>p.waitForFunction(()=>/Saved to the server/.test(document.querySelector('#home .priv span').textContent),null,{timeout:20000}).then(()=>true,()=>false);

// Computer 1: Ada has a reconciliation saved in this browser from before the update
const c1=await ctxFor();await login(c1.p,'300100','ada password one');
await c1.p.evaluate(async st=>{await new Promise((ok,no)=>{const r=indexedDB.open('recon',1);r.onupgradeneeded=()=>r.result.createObjectStore('ws');r.onsuccess=()=>{const t=r.result.transaction('ws','readwrite');t.objectStore('ws').put(st,'wlocal1');t.oncomplete=ok;t.onerror=no};r.onerror=no});
  localStorage.setItem('recon-ws',JSON.stringify({list:[{id:'wlocal1',type:'brs',name:'Test Revenue Account',bank:'Test Bank',acct:'0000000001',status:'In progress',upd:new Date().toISOString()}],cur:null}))},SAMPLE);
await c1.p.reload();await c1.p.waitForTimeout(1500);
ok('computer 1: saving to the server after sign-in',await waitSaved(c1.p),await priv(c1.p));
let row=(await fk.client.query("SELECT owner, meta, version FROM reconciliations WHERE id='wlocal1'")).rows[0];
ok('browser work moved to the server under its officer',row&&row.owner==='300100'&&JSON.parse(row.meta).name==='Test Revenue Account',JSON.stringify(row));
await c1.p.screenshot({path:SHOT+'home-computer1.png'});
// The first opening works out its figures (a real change, saved once); opening it again without changes sends nothing
await c1.p.click('#wsList [data-open="wlocal1"]');await c1.p.waitForTimeout(2000);await c1.p.goto(B+'/');await c1.p.waitForTimeout(1000);await waitSaved(c1.p);
const v1=(await fk.client.query("SELECT version FROM reconciliations WHERE id='wlocal1'")).rows[0].version;
await c1.p.click('#wsList [data-open="wlocal1"]');await c1.p.waitForTimeout(2000);await c1.p.goto(B+'/');await c1.p.waitForTimeout(6000);
row=(await fk.client.query("SELECT version FROM reconciliations WHERE id='wlocal1'")).rows[0];ok('opening it again without changes does not save it again',row.version===v1,v1+' -> '+row.version);

// Computer 2: a fresh browser, same officer
const c2=await ctxFor();await login(c2.p,'300100','ada password one');
const listed=await c2.p.$$eval('#wsList [data-open]',a=>a.map(x=>x.dataset.open));ok('computer 2: the reconciliation is listed',listed.includes('wlocal1'),listed.join(','));
await c2.p.click('#wsList [data-open="wlocal1"]');await c2.p.waitForTimeout(2500);
const opened=await c2.p.evaluate(()=>({hash:location.hash,app:!document.getElementById('app').hidden,acct:(document.getElementById('iAcct')||{}).value}));
ok('computer 2: it opens with its data',opened.hash==='#brs'&&opened.app&&opened.acct==='0000000001',JSON.stringify(opened));
await c2.p.screenshot({path:SHOT+'opened-computer2.png'});
// A change on computer 2: the account name
await c2.p.evaluate(()=>{const e=document.getElementById('iName');e.value='Renamed On Computer Two';e.dispatchEvent(new Event('change',{bubbles:true}))});
await c2.p.waitForTimeout(800);await c2.p.goto(B+'/');await c2.p.waitForTimeout(800);
ok('computer 2: the change is saved to the server',await waitSaved(c2.p),await priv(c2.p));
row=(await fk.client.query("SELECT meta, version FROM reconciliations WHERE id='wlocal1'")).rows[0];
ok('the server has the change',row&&row.version===v1+1&&JSON.parse(row.meta).name==='Renamed On Computer Two',JSON.stringify(row&&{v:row.version,name:JSON.parse(row.meta).name}));
// Back on computer 1: the change arrives at the next page load, list and contents
await c1.p.goto(B+'/');await c1.p.waitForTimeout(2000);
const c1name=await c1.p.$eval('#wsList',e=>e.textContent).catch(()=>'');ok('computer 1: the list shows the change from computer 2',c1name.includes('Renamed On Computer Two'));
await c1.p.click('#wsList [data-open="wlocal1"]');await c1.p.waitForTimeout(2500);
ok('computer 1: opens the newer copy',await c1.p.$eval('#iName',e=>e.value)==='Renamed On Computer Two');
await c1.p.goto(B+'/');await c1.p.waitForTimeout(1000);

// A shared computer: Bola signs in on computer 1 and does not see Ada's work
await c1.p.click('#home .who button');await c1.p.waitForLoadState();await login(c1.p,'300200','bola password one');
const bolaList=await c1.p.$$eval('#wsList [data-open], #wsArchList [data-rest]',a=>a.length);ok("shared computer: the next officer does not see the last one's work",bolaList===0,bolaList);
await c1.p.click('#home .who button');await c1.p.waitForLoadState();await login(c1.p,'300100','ada password one');
const adaBack=await c1.p.$$eval('#wsArchList [data-rest], #wsList [data-open]',a=>a.map(x=>x.dataset.rest||x.dataset.open));ok('…and the first officer gets theirs back',adaBack.includes('wlocal1'),adaBack.join(',')+' '+await c1.p.evaluate(()=>JSON.stringify(Object.keys(localStorage))+' '+localStorage.getItem('recon-ws').slice(0,300)));

// Super admin dashboard
let pg=await fetch(B+'/reconciliations?arch=1',{headers:{cookie:SA,accept:'text/html'}});let t=await pg.text();
ok('super admin: dashboard lists every officer\'s work',pg.status===200&&t.includes('Renamed On Computer Two')&&t.includes('Ada User'),pg.status+' '+t.replace(/<style>[^]*<\/style>/,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,600));
pg=await fetch(B+'/reconciliations',{headers:{cookie:AD,accept:'text/html'}});ok('admin: no dashboard',pg.status===403);
pg=await fetch(B+'/reconciliations',{headers:{cookie:A,accept:'text/html'}});ok('user: no dashboard',pg.status===403);
const c3=await ctxFor();await login(c3.p,'100234','correct horse battery');
const saLinks=await c3.p.$eval('#home .whoL',n=>[...n.querySelectorAll('a')].filter(a=>!a.hidden).map(a=>a.textContent).join('|'));ok('super admin: sidebar link to the dashboard',saLinks.includes('All reconciliations'),saLinks);
await c3.p.screenshot({path:SHOT+'home-super.png'});
await c3.p.goto(B+'/reconciliations?arch=1');await c3.p.screenshot({path:SHOT+'dashboard.png',fullPage:true});
const c4=await ctxFor();await login(c4.p,'200100','chidi password one');
const adLinks=await c4.p.$eval('#home .whoL',n=>[...n.querySelectorAll('a')].filter(a=>!a.hidden).map(a=>a.textContent).join('|'));ok('admin: no dashboard link',!adLinks.includes('All reconciliations'),adLinks);

// The connection to the database drops while an officer works: kept in the browser, sent when it is back
await c2.p.goto(B+'/');await c2.p.waitForTimeout(1500);await c2.p.click('#wsList [data-open="wlocal1"]');await c2.p.waitForTimeout(2000);
fk.calls.down=true;
await c2.p.evaluate(()=>{const e=document.getElementById('iName');e.value='Changed While Offline';e.dispatchEvent(new Event('change',{bubbles:true}))});
await c2.p.waitForTimeout(800);await c2.p.evaluate(()=>{location.hash=''});await c2.p.waitForTimeout(500);
const offTxt=await c2.p.waitForFunction(()=>/Not yet saved/.test(document.querySelector('#home .priv span').textContent),null,{timeout:20000}).then(()=>true,()=>false);
ok('offline: the officer is told it is not yet on the server',offTxt,await priv(c2.p));
ok('offline: the change is kept in the browser',(await c2.p.$eval('#wsList',e=>e.textContent)).includes('Changed While Offline'));
fk.calls.down=false;await c2.p.reload();await c2.p.waitForTimeout(1000);
ok('back online: it is sent',await waitSaved(c2.p),await priv(c2.p));
ok('…and the server has it',JSON.parse((await fk.client.query("SELECT meta FROM reconciliations WHERE id='wlocal1'")).rows[0].meta).name==='Changed While Offline');

// Deleting on computer 2 removes it everywhere
await c2.p.goto(B+'/');await c2.p.waitForTimeout(1500);
await c2.p.click('#wsList [data-del="wlocal1"]');await c2.p.waitForTimeout(600);
if(await c2.p.$('[data-why]')){await c2.p.fill('[data-why]','Test');await c2.p.click('[data-arch="wlocal1"]')}else await c2.p.click('#wsList [data-del="wlocal1"]');
await c2.p.waitForTimeout(1500);
ok('deleted on computer 2: gone from the server',Number((await fk.client.query("SELECT count(*) AS k FROM reconciliations WHERE id='wlocal1'")).rows[0].k)===0);
await c1.p.goto(B+'/');await c1.p.waitForTimeout(2000);ok('…and from computer 1',!(await c1.p.$('#wsList [data-open="wlocal1"]')));

// Database down: work stays in the browser and is sent later
fk.calls.down=true;
const log=(await fk.client.query("SELECT action FROM officer_audit WHERE action LIKE 'recon%'")).rows.map(x=>x.action);
ok('audit records saving a new reconciliation and deleting one',log.includes('recon_add')&&log.includes('recon_delete'),log.join(','));
fk.calls.down=false;
ok('no page errors',errs.length===0,errs.join(' | '));
await b.close();srv.close();fk.restore();
console.log(`\n${pass} passed, ${fail} failed. Screenshots in ${SHOT}`);process.exit(fail?1:0);
