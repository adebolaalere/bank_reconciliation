// Sign-in checks: run with  node tests/auth/run.mjs  (test officer and secret are made up for each run)
// Screenshots go to a temporary folder (they are not committed).
import os from 'node:os';import fs from 'node:fs';import path from 'node:path';
const SHOT=fs.mkdtempSync(path.join(os.tmpdir(),'brs-auth-shots-'))+'/';
import {start} from './server.mjs';import {entry} from './mkuser.mjs';import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const out=(k,v)=>console.log(k.padEnd(44),v);
// 1. Not set up: nothing is served
delete process.env.BRS_USERS;delete process.env.BRS_SECRET;
let srv=await start(8711);let r=await fetch('http://localhost:8711/');out('not set up: / status',r.status+' '+(await r.text()).includes('not set up yet'));
r=await fetch('http://localhost:8711/index.html');out('not set up: /index.html status',r.status);
r=await fetch('http://localhost:8711/setup-user');out('not set up: /setup-user status',r.status);srv.close();
// 2. Set up with one test officer
process.env.BRS_USERS=JSON.stringify({tofficer:await entry('correct horse battery','Test Officer')});
process.env.BRS_SECRET='x'.repeat(10)+crypto.randomUUID()+crypto.randomUUID();
srv=await start(8712);const B='http://localhost:8712';
for(const p of ['/','/index.html','/tests/brs-baseline/results/checks-hybrid.md','/vendor','/middleware.js']){r=await fetch(B+p,{redirect:'manual',headers:{accept:'text/html'}});out('signed out: '+p,r.status+' -> '+(r.headers.get('location')||''))}
r=await fetch(B+'/auth/me');out('signed out: /auth/me',r.status);
r=await fetch(B+'/login',{method:'POST',body:new URLSearchParams({username:'tofficer',password:'wrong password'}),redirect:'manual'});out('wrong password',r.status+' '+(await r.text()).includes('not right'));
r=await fetch(B+'/login',{method:'POST',body:new URLSearchParams({username:'nobody',password:'x'}),redirect:'manual'});out('unknown user',r.status);
r=await fetch(B+'/login',{method:'POST',body:new URLSearchParams({username:'tofficer',password:'correct horse battery',next:'//evil.example'}),redirect:'manual'});
out('right password (next=//evil)',r.status+' -> '+r.headers.get('location'));const ck=r.headers.get('set-cookie');out('cookie flags',ck.replace(/^brs_s=[^;]+/,'brs_s=…'));
const C={cookie:ck.split(';')[0]};
r=await fetch(B+'/index.html',{headers:C});out('signed in: /index.html',r.status+' '+(await r.text()).includes('Reconciliation Suite'));
r=await fetch(B+'/auth/me',{headers:C});out('signed in: /auth/me',await r.text());
r=await fetch(B+'/auth/me',{headers:{cookie:C.cookie.slice(0,-3)+'AAA'}});out('tampered cookie',r.status);
// a session signed for a user then removed
const saved=process.env.BRS_USERS;process.env.BRS_USERS=JSON.stringify({other:JSON.parse(saved).tofficer});
r=await fetch(B+'/auth/me',{headers:C});out('officer removed from list',r.status);process.env.BRS_USERS=saved;
// 3. In the browser
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');out('browser lands on',new URL(p.url()).pathname);await p.screenshot({path:SHOT+'login.png'});
await p.fill('#u','tofficer');await p.fill('#p','nope nope nope');await p.click('button[type=submit]');await p.waitForLoadState();
out('after wrong password',(await p.textContent('.err')).trim());await p.screenshot({path:SHOT+'login-err.png'});
await p.fill('#p','correct horse battery');await p.click('button[type=submit]');await p.waitForLoadState();await p.waitForTimeout(1200);
out('after sign in',new URL(p.url()).pathname);
out('home sidebar',(await p.$eval('#home .who',e=>e.hidden?'hidden':e.innerText.replace(/\n/g,' '))));
await p.screenshot({path:SHOT+'home-signed.png'});
await p.click('#goBrs');await p.waitForTimeout(300);await p.click('#smpB');await p.waitForTimeout(1500);
out('officer field',JSON.stringify(await p.$eval('#offN',e=>[e.value,e.readOnly])));
out('app sidebar',await p.$eval('#app .who',e=>e.hidden?'hidden':e.innerText.replace(/\n/g,' ')));
await p.screenshot({path:SHOT+'app-signed.png'});
await p.click('#app .who button');await p.waitForLoadState();out('after sign out',new URL(p.url()).pathname+' '+((await p.textContent('.ok').catch(()=>''))||'').trim());
await p.goto(B+'/index.html');out('app after sign out lands on',new URL(p.url()).pathname+new URL(p.url()).search);
// 4. The account page makes an entry that signs in
const s2=await ctx.newPage();await s2.goto(B+'/setup-user');await s2.fill('#un','NewOfficer');await s2.fill('#fn','New Officer');await s2.fill('#p1','another long password');await s2.fill('#p2','another long password');
await s2.fill('#cur',process.env.BRS_USERS);await s2.click('#go');await s2.waitForFunction(()=>document.getElementById('out').value);out('setup page',await s2.textContent('#msg'));
await s2.click('#mk');out('secret length',(await s2.$eval('#sec',e=>e.value)).length);
process.env.BRS_USERS=await s2.$eval('#out',e=>e.value);await s2.screenshot({path:SHOT+'setup.png',fullPage:true});
r=await fetch(B+'/login',{method:'POST',body:new URLSearchParams({username:'newofficer',password:'another long password'}),redirect:'manual'});out('new officer signs in',r.status+' -> '+r.headers.get('location'));
r=await fetch(B+'/login',{method:'POST',body:new URLSearchParams({username:'tofficer',password:'correct horse battery'}),redirect:'manual'});out('first officer still signs in',r.status);
out('page errors',JSON.stringify(errs));await b.close();srv.close();

console.log('screenshots in',SHOT);
