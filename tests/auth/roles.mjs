// User-management checks: roles, temporary passwords, lockout, the audit trail and a database outage.
// Uses the in-memory stand-in for Neon (fakeneon.mjs): no real database, no network, made-up officers only.
// Run: cd tests/auth && npm install && NODE_PATH=/opt/node-tools/node_modules node roles.mjs
import os from 'node:os';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
import {fakeNeon,FAKE_URL} from './fakeneon.mjs';import {entry} from './mkuser.mjs';
const SHOT=fs.mkdtempSync(path.join(os.tmpdir(),'brs-roles-shots-'))+'/';
let pass=0,fail=0;const ok=(name,cond,info='')=>{cond?pass++:fail++;console.log((cond?'PASS ':'FAIL ')+name+(info&&!cond?'  ['+info+']':''))};
const fk=await fakeNeon();
process.env.BRS_USERS=JSON.stringify({100234:await entry('correct horse battery','Emergency Officer')});
process.env.BRS_SECRET='x'.repeat(10)+crypto.randomUUID()+crypto.randomUUID();
process.env.DATABASE_URL=FAKE_URL;
const {start}=await import('./server.mjs');const srv=await start(8721);const B='http://localhost:8721';
const H={accept:'text/html'};
const post=(p,body,ck,extra={})=>fetch(B+p,{method:'POST',body:new URLSearchParams(body),redirect:'manual',headers:{...(ck?{cookie:ck}:{}),origin:B,...extra}});
const get=(p,ck)=>fetch(B+p,{redirect:'manual',headers:{...H,...(ck?{cookie:ck}:{})}});
const ckOf=r=>(r.headers.get('set-cookie')||'').split(';')[0];
const signIn=async(u,p)=>{const r=await post('/login',{username:u,password:p});return {r,ck:ckOf(r)}};
const tempOf=t=>(t.match(/<code>([^<]+)<\/code>/)||[])[1];
const me=async ck=>{const r=await fetch(B+'/auth/me',{headers:{cookie:ck}});return r.ok?r.json():{status:r.status}};

// Emergency officer signs in; their row is created as a super admin
let {r,ck:SA}=await signIn('100234','correct horse battery');ok('emergency officer signs in',r.status===303);
let row=(await fk.client.query("SELECT role, must_change_password FROM officers WHERE oracle_no='100234'")).rows[0];
ok('emergency officer recorded as super admin',row&&row.role==='super_admin'&&row.must_change_password===false,JSON.stringify(row));
r=await get('/users',SA);let t=await r.text();ok('super admin opens Users',r.status===200&&t.includes('Add an officer')&&t.includes('Emergency access'));

// Adding officers
r=await post('/users',{do:'add',oracle:'200 100',full_name:'Ada  Admin',role:'admin'},SA);t=await r.text();const adaTemp=tempOf(t);
ok('super admin adds an admin (spaces in Oracle no. ignored)',r.status===200&&/^[A-Za-z2-9]{4}-[A-Za-z2-9]{4}-[A-Za-z2-9]{4}$/.test(adaTemp||''),t.match(/class="msg[^]*?<\/p>/)?.[0]);
r=await post('/users',{do:'add',oracle:'200200',full_name:'Bola Admin',role:'admin'},SA);
r=await post('/users',{do:'add',oracle:'300100',full_name:'Uche User',role:'user'},SA);t=await r.text();let ucheTemp=tempOf(t);ok('super admin adds a user',!!ucheTemp);
r=await post('/users',{do:'add',oracle:'300100',full_name:'Someone Else',role:'user'},SA);t=await r.text();ok('duplicate Oracle no. refused',r.status===400&&t.includes('already has an account'));
r=await post('/users',{do:'add',oracle:'ab12',full_name:'X',role:'user'},SA);ok('bad Oracle no. refused',r.status===400);
r=await post('/users',{do:'add',oracle:'100234',full_name:'X',role:'user'},SA);t=await r.text();ok('emergency Oracle no. cannot be added again',r.status===400&&t.includes('emergency-access'));
r=await post('/users',{do:'add',oracle:'300999',full_name:'Evil',role:'super_admin'},SA,{origin:'https://evil.example'});ok('post from another site refused',r.status===403);
row=(await fk.client.query("SELECT hash FROM officers WHERE oracle_no='200100'")).rows[0];ok('only a hash is stored',row&&!row.hash.includes(adaTemp)&&row.hash.length===44);

// First sign-in with a temporary password: must choose a password first
({r,ck:t}=await signIn('200100',adaTemp));let ADA=t;ok('new admin signs in with temporary password',r.status===303);
r=await get('/',ADA);ok('…sent to choose a password first',r.status===303&&r.headers.get('location').endsWith('/account'));
r=await get('/users',ADA);ok('…cannot open Users yet',r.status===303);
ok('…/auth/me says mustChange',(await me(ADA)).mustChange===true);
r=await post('/account',{current:'wrong one here',new1:'ada new password 1',new2:'ada new password 1'},ADA);ok('wrong temporary password refused',r.status===400);
r=await post('/account',{current:adaTemp,new1:'ada new password 1',new2:'ada new password 2'},ADA);ok('mismatched new passwords refused',r.status===400);
r=await post('/account',{current:adaTemp,new1:'short',new2:'short'},ADA);ok('short password refused',r.status===400);
r=await post('/account',{current:adaTemp,new1:'200100',new2:'200100'},ADA);ok('Oracle no. as password refused',r.status===400);
r=await post('/account',{current:adaTemp,new1:'ada new password 1',new2:'ada new password 1'},ADA);
ok('password chosen, sent on to the app',r.status===303&&r.headers.get('location')==='/');const ADA2=ckOf(r);
ok('old session ends when the password changes',(await me(ADA)).status===401);
ok('new session works',(await me(ADA2)).mustChange===false);ADA=ADA2;
({r}=await signIn('200100',adaTemp));ok('temporary password no longer works',r.status===401);

// What an admin can and cannot do
r=await get('/users',ADA);t=await r.text();ok('admin opens Users',r.status===200);
ok('admin sees no actions on other admins',/Bola Admin[^]*?Only a super admin can change this account/.test(t));
ok('admin is offered only the User role',!t.includes('value="admin"')&&!t.includes('value="super_admin"'));
r=await post('/users',{do:'add',oracle:'300900',full_name:'Nope',role:'super_admin'},ADA);ok('admin cannot add a super admin',r.status===400);
r=await post('/users',{do:'add',oracle:'300901',full_name:'Nope',role:'admin'},ADA);ok('admin cannot add an admin',r.status===400);
r=await post('/users',{do:'add',oracle:'300200',full_name:'Tunde User',role:'user'},ADA);t=await r.text();const tundeTemp=tempOf(t);ok('admin adds a user',!!tundeTemp);
r=await post('/users',{do:'disable',oracle:'200200'},ADA);ok('admin cannot disable an admin',r.status===400);
r=await post('/users',{do:'reset',oracle:'100234'},ADA);ok('admin cannot reset a super admin',r.status===400);
r=await post('/users',{do:'role',oracle:'300100',role:'admin'},ADA);ok('admin cannot change roles',r.status===400);
r=await post('/users',{do:'disable',oracle:'200100'},ADA);t=await r.text();ok('nobody changes their own account here',r.status===400&&t.includes('My account'));

// A user
({ck:t}=await signIn('300100',ucheTemp));let UCHE=t;
r=await post('/account',{current:ucheTemp,new1:'uche password one',new2:'uche password one'},UCHE);UCHE=ckOf(r);
let m=await me(UCHE);ok('user signed in, role user, no Users link',m.role==='user'&&m.canManageUsers===false);
r=await get('/users',UCHE);ok('user cannot open Users',r.status===403);
r=await post('/users',{do:'add',oracle:'300902',full_name:'Nope',role:'user'},UCHE);ok('user cannot add officers',r.status===403);
r=await get('/',UCHE);ok('user opens the app',r.status===200);

// Disable, enable, reset
r=await post('/users',{do:'disable',oracle:'300100'},ADA);ok('admin disables a user',r.status===200);
ok('disabled user signed out at once',(await me(UCHE)).status===401);
({r}=await signIn('300100','uche password one'));t=await r.text();ok('disabled user cannot sign in',r.status===401&&t.includes('disabled'));
r=await post('/users',{do:'enable',oracle:'300100'},ADA);({r,ck:UCHE}=await signIn('300100','uche password one'));ok('enabled again, signs in',r.status===303);
r=await post('/users',{do:'reset',oracle:'300100'},ADA);t=await r.text();const ucheTemp2=tempOf(t);ok('admin resets a password',!!ucheTemp2&&ucheTemp2!==ucheTemp);
ok('reset signs the officer out',(await me(UCHE)).status===401);
({r}=await signIn('300100','uche password one'));ok('old password stops working',r.status===401);
({r}=await signIn('300100',ucheTemp2));ok('new temporary password works',r.status===303);
r=await post('/users',{do:'rename',oracle:'300100',full_name:'Uche  Okafor'},ADA);ok('admin renames a user',r.status===200&&(await fk.client.query("SELECT full_name FROM officers WHERE oracle_no='300100'")).rows[0].full_name==='Uche Okafor');

// Lockout after 5 wrong passwords
for(let i=0;i<4;i++)await signIn('300200','wrong password '+i);
({r}=await signIn('300200','wrong password 5'));t=await r.text();ok('5th wrong password locks the account',t.includes('locked'));
({r}=await signIn('300200',tundeTemp));ok('right password refused while locked',r.status===401&&(await r.text()).includes('locked'));
r=await get('/users',ADA);t=await r.text();ok('Users shows Locked and an Unlock button',/Tunde User[^]*?Locked[^]*?Unlock/.test(t));
r=await post('/users',{do:'unlock',oracle:'300200'},ADA);({r}=await signIn('300200',tundeTemp));ok('unlocked, signs in',r.status===303);

// Super admin changes roles; the change applies at the next request
r=await post('/users',{do:'role',oracle:'200100',role:'user'},SA);ok('super admin makes the admin a user',r.status===200);
r=await get('/users',ADA);ok('…who loses Users at once',r.status===403);
r=await post('/users',{do:'role',oracle:'200100',role:'super_admin'},SA);ok('super admin makes them a super admin',r.status===200);
m=await me(ADA);ok('…who now is a super admin',m.role==='super_admin');
r=await post('/users',{do:'disable',oracle:'100234'},ADA);t=await r.text();ok('emergency officer cannot be disabled from the web',r.status===400);
r=await post('/users',{do:'disable',oracle:'200200'},ADA);ok('a super admin disables an admin',r.status===200);
// The last-super-admin rule, checked in the database statement itself
const others0=(await fk.client.query(`UPDATE officers SET active = false WHERE oracle_no = $1 AND role = $3 AND active AND (role <> 'super_admin' OR $4::int + (SELECT count(*) FROM officers WHERE role = 'super_admin' AND active AND oracle_no <> $1) > 0) AND $2::text IS NOT NULL RETURNING oracle_no`,['200100','x','super_admin','0'])).rows;
ok('rule allows disabling a super admin while another is active',others0.length===1);
await fk.client.query("UPDATE officers SET active = true WHERE oracle_no='200100'");
await fk.client.query("UPDATE officers SET active = false WHERE oracle_no='100234'");
const last=(await fk.client.query(`UPDATE officers SET active = false WHERE oracle_no = $1 AND role = $3 AND active AND (role <> 'super_admin' OR $4::int + (SELECT count(*) FROM officers WHERE role = 'super_admin' AND active AND oracle_no <> $1) > 0) AND $2::text IS NOT NULL RETURNING oracle_no`,['200100','x','super_admin','0'])).rows;
ok('rule refuses disabling the last active super admin',last.length===0);
await fk.client.query("UPDATE officers SET active = true WHERE oracle_no='100234'");

// Audit trail
const log=(await fk.client.query('SELECT action FROM officer_audit')).rows.map(x=>x.action);
ok('audit records every kind of change',['sign_in','add','change_password','disable','enable','reset_password','rename','locked','unlock','role'].every(a=>log.includes(a)),[...new Set(log)].join(','));
r=await get('/users',SA);t=await r.text();ok('Users page shows recent activity',t.includes('Recent activity')&&t.includes('Reset the password of'));

// Database outage
fk.calls.down=true;
({r}=await signIn('100234','correct horse battery'));ok('outage: emergency officer still signs in',r.status===303);
({r}=await signIn('300200',tundeTemp));t=await r.text();ok('outage: database officer told to try again',r.status===503&&t.includes('cannot reach'));
r=await get('/',ADA);t=await r.text();ok('outage: database session gets a friendly 503 page',r.status===503&&t.includes("can't reach the user database"));
r=await fetch(B+'/auth/me',{headers:{cookie:ADA}});ok('outage: /auth/me answers 503',r.status===503);
r=await get('/',SA);ok('outage: emergency session keeps working',r.status===200);
fk.calls.down=false;

// In the browser: sidebar links, the Users and My account pages
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[];
for(const [label,user,pw,w] of [['admin','200100','ada new password 1',1440],['user','300200',tundeTemp,1440],['admin-phone','200100','ada new password 1',390]]){
  const ctx=await b.newContext({viewport:{width:w,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto(B+'/login');await p.fill('#u',user);await p.fill('#p',pw);await p.click('#go');await p.waitForLoadState();await p.waitForTimeout(600);
  if(new URL(p.url()).pathname==='/account'){await p.screenshot({path:SHOT+label+'-first.png',fullPage:true});
    await p.fill('#c0',pw);await p.fill('#c1','tunde password one');await p.fill('#c2','tunde password one');await p.click('button.btn');await p.waitForLoadState();await p.waitForTimeout(800)}
  const links=await p.$eval('#home .whoL',n=>[...n.querySelectorAll('a')].filter(a=>!a.hidden).map(a=>a.textContent).join('|'));
  // 200100 was made a super admin above, so they also get the dashboard link
  ok(label+': sidebar links',label.startsWith('admin')?links==='My account|Users|All reconciliations':links==='My account',links);
  await p.screenshot({path:SHOT+label+'-home.png'});
  if(label.startsWith('admin')){await p.click('#home .whoL a[href="/users"]');await p.waitForLoadState();await p.locator('details.mg').first().evaluate(d=>d.open=true);await p.screenshot({path:SHOT+label+'-users.png',fullPage:true})}
  await p.goto(B+'/account');await p.screenshot({path:SHOT+label+'-account.png',fullPage:true});
  await ctx.close();
}
ok('no page errors',errs.length===0,errs.join('; '));
await b.close();srv.close();fk.restore();
console.log(`\n${pass} passed, ${fail} failed. Screenshots in ${SHOT}`);process.exit(fail?1:0);
