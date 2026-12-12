// Sign-in for Reconciliation Suite (Vercel Routing Middleware).
//
// Every request is checked here before any file of the app is sent. Without a valid session the visitor gets the
// sign-in page; the app itself, its scripts and every other file in the project stay on the server.
//
// Settings, in the Vercel project's Environment Variables (never in this repository):
//   BRS_USERS   the officers who may sign in, as JSON:
//               {"<Oracle number>":{"n":"Full name","s":"<salt>","h":"<hash>","i":210000}, ...}
//               Officers sign in with their Oracle number (digits only) and their own password.
//               Make an entry for each officer with /setup-user (it works in the browser; the password never leaves it).
//   BRS_SECRET  a long random value that signs sessions. /setup-user can make one. Changing it signs everyone out.
// If either is missing or unreadable, nobody can sign in and the app is not served.
//
// Sessions last 8 hours. Removing an officer from BRS_USERS ends their session at their next request.

const COOKIE = 'brs_s';
const HOURS = 8;

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const next = () => new Response(null, { headers: { 'x-middleware-next': '1' } });

function settings() {
  const secret = process.env.BRS_SECRET || '';
  let users = null;
  try { users = JSON.parse(process.env.BRS_USERS || ''); } catch { users = null; }
  if (!users || typeof users !== 'object' || Array.isArray(users) || secret.length < 32) return null;
  return { secret, users };
}

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}

function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

// The password is checked against the officer's stored hash. An unknown username costs the same work, so the time
// taken does not tell whether a username exists.
async function checkPassword(cfg, username, password) {
  const u = Object.prototype.hasOwnProperty.call(cfg.users, username) ? cfg.users[username] : null;
  const salt = u && u.s ? unb64(u.s) : enc.encode('no-such-officer-salt');
  const its = u && Number.isInteger(u.i) && u.i >= 100000 ? u.i : 210000;
  const got = await pbkdf2(password, salt, its);
  if (!u || !u.h) return null;
  return sameBytes(got, unb64(u.h)) ? u : null;
}

async function makeSession(cfg, username) {
  const body = b64u(enc.encode(JSON.stringify({ u: username, e: Date.now() + HOURS * 3600e3 })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(cfg.secret), enc.encode(body));
  return body + '.' + b64u(sig);
}

async function readSession(cfg, request) {
  const m = (request.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (!m) return null;
  const [body, sig] = m[1].split('.');
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(cfg.secret), unb64u(sig), enc.encode(body));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(unb64u(body)));
    if (!p || typeof p.u !== 'string' || !(p.e > Date.now())) return null;
    const u = Object.prototype.hasOwnProperty.call(cfg.users, p.u) ? cfg.users[p.u] : null;
    return u ? { username: p.u, name: u.n || p.u } : null;
  } catch { return null; }
}

const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
const safeNext = n => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/\\') && !n.startsWith('/login')) ? n : '/';

const NOSTORE = { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };

const IC = {
  user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  log: '<path d="M8 4h11v16H8z"/><path d="M4 8h4M4 12h4M4 16h4M11 8h5M11 12h5M11 16h3"/>',
  sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',
  join: '<circle cx="7" cy="12" r="4"/><circle cx="17" cy="12" r="4"/>',
  diff: '<path d="M12 3v18M5 7h14"/><path d="M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z"/>',
  gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-6"/><circle cx="12" cy="18" r="1"/>',
};
const ic = (n, c = 'ic') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;

function page(title, inner, status = 200, extra = {}) {
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Reconciliation Suite</title><meta name="robots" content="noindex"><meta name="color-scheme" content="light dark">
<meta name="description" content="Reconciliation Suite: clarity in every balance, confidence in every decision.">
<style>
:root{--brand:#0b5d35;--brand2:#0e7a45;--nav:#0a3f25;--nav2:#06301b;--gold:#c9971c;--gold2:#e2b546;--ink:#16201b;--mute:#5d6b63;--line:#d6ded9;--card:#fff;--canvas:#f4f6f5;--field:#fbfcfb;--bad:#a3261b;--focus:rgba(11,93,53,.22)}
@media (prefers-color-scheme:dark){:root{--brand:#3fb77a;--brand2:#56c78c;--ink:#e6ece8;--mute:#9aa8a0;--line:#2b3832;--card:#151d19;--canvas:#0d1310;--field:#111814;--bad:#ff8a7a;--focus:rgba(63,183,122,.28)}}
*{box-sizing:border-box}html,body{margin:0}
body{font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--canvas);display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);min-height:100vh;-webkit-font-smoothing:antialiased}
.ic{width:18px;height:18px;flex:none}
/* Story panel */
.side{position:relative;overflow:hidden;color:#fff;padding:44px clamp(28px,5vw,76px) 56px;
  background:radial-gradient(1200px 640px at 115% -10%,rgba(201,151,28,.22),transparent 60%),radial-gradient(900px 800px at -25% 110%,rgba(63,183,122,.16),transparent 60%),linear-gradient(165deg,var(--nav),var(--nav2))}
.side::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:44px 44px;mask-image:linear-gradient(180deg,#000 0%,transparent 60%);pointer-events:none}
.side>*{position:relative;max-width:620px}
.brand{display:flex;align-items:center;gap:14px}
.mark{width:46px;height:46px;border-radius:12px;background:linear-gradient(160deg,var(--gold2),var(--gold));color:#1d1606;font-weight:800;letter-spacing:.02em;display:grid;place-items:center;flex:none;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),0 6px 18px rgba(0,0,0,.25)}
.brand b{display:block;font-size:14px;font-weight:800;letter-spacing:.16em}.brand i{display:block;font-size:13.5px;opacity:.75}
.eyebrow{display:inline-flex;align-items:center;gap:10px;margin-top:64px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold2)}
.eyebrow::before{content:"";width:24px;height:2px;background:currentColor;border-radius:2px}
.side h2{font-size:clamp(30px,3vw,44px);line-height:1.12;letter-spacing:-.02em;margin:16px 0 18px;font-weight:780}
.side h2 span{display:block;color:var(--gold2)}
.lead{opacity:.82;margin:0;font-size:16px;max-width:36em}
.strap{margin:22px 0 0;padding:14px 18px;border-left:3px solid var(--gold);background:rgba(255,255,255,.05);border-radius:0 10px 10px 0;font-weight:650;font-size:15px}
.lbl{margin:52px 0 18px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;opacity:.6}
.feat{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.feat li{padding:18px;border-radius:14px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.1)}
.feat .fi{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:rgba(201,151,28,.16);color:var(--gold2);margin-bottom:12px}
.feat b{display:block;font-size:15px;margin-bottom:4px}.feat span{opacity:.72;font-size:13.5px;line-height:1.5;display:block}
.cap{margin:-8px 0 16px;font-style:italic;opacity:.65;font-size:13.5px}
.pv{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:18px 20px;backdrop-filter:blur(6px);box-shadow:0 20px 50px rgba(0,0,0,.25)}
.pvh{font-size:14px;font-weight:700;margin-bottom:14px}
.pvg{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:rgba(255,255,255,.12);border-radius:10px;overflow:hidden}
.pvg div{background:rgba(6,48,27,.6);padding:12px 14px;min-width:0}.pvg span{display:block;font-size:10px;letter-spacing:.05em;text-transform:uppercase;opacity:.65;margin-bottom:3px;white-space:nowrap}
.pvg b{white-space:nowrap}.pvg .gd b{font-size:14.5px}
@media (max-width:1200px) and (min-width:961px){.pvg{grid-template-columns:1fr 1fr}.pvg .gd{grid-column:1/-1}}
.pvg b{font-size:16px;font-variant-numeric:tabular-nums}.pvg .gd b{color:#9ff0c4;display:flex;align-items:center;gap:6px}.pvg .gd .ic{width:16px;height:16px}
.bars{display:flex;gap:6px;align-items:flex-end;height:34px;margin-top:14px}.bars i{flex:1;border-radius:4px 4px 0 0;background:rgba(255,255,255,.16)}.bars i.g{background:linear-gradient(180deg,var(--gold2),var(--gold))}
/* Sign-in panel: stays in view while the story scrolls */
main{position:sticky;top:0;height:100vh;align-self:start;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:40px 24px}
.mbar{display:none}
.card{position:relative;width:100%;max-width:420px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:38px 34px 30px;box-shadow:0 1px 2px rgba(16,24,20,.04),0 18px 48px rgba(16,24,20,.08);overflow:hidden}
.card::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,var(--brand),var(--gold))}
.hi{font-size:12.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--brand);margin:0 0 8px}
h1{font-size:28px;line-height:1.15;letter-spacing:-.02em;margin:0 0 10px}
.sub{color:var(--mute);margin:0 0 26px}
.fld{margin-bottom:18px}
label{display:block;font-weight:600;font-size:13.5px;margin:0 0 7px}
.inp{position:relative;display:flex;align-items:center}
.inp>.ic{position:absolute;left:13px;color:var(--mute);pointer-events:none}
input{width:100%;min-height:48px;padding:0 14px 0 42px;border:1px solid var(--line);border-radius:10px;font:inherit;font-size:15.5px;color:inherit;background:var(--field);transition:border-color .15s,box-shadow .15s}
input::placeholder{color:var(--mute);opacity:.7}
input:hover{border-color:color-mix(in srgb,var(--brand) 35%,var(--line))}
input:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 4px var(--focus);background:var(--card)}
.pw input{padding-right:52px}
.eye{position:absolute;right:6px;width:40px;height:36px;border:0;border-radius:8px;background:none;color:var(--mute);display:grid;place-items:center;cursor:pointer}
.eye:hover{color:var(--ink);background:color-mix(in srgb,var(--ink) 6%,transparent)}.eye[aria-pressed=true]{color:var(--brand)}
.eye:focus-visible{outline:2px solid var(--brand);outline-offset:1px}
.caps{display:none;align-items:center;gap:6px;margin:8px 0 0;font-size:12.5px;color:#8a5a00}.caps.on{display:flex}
@media (prefers-color-scheme:dark){.caps{color:var(--gold2)}}
.go{position:relative;width:100%;min-height:50px;border:0;border-radius:10px;background:linear-gradient(180deg,var(--brand2),var(--brand));color:#fff;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer;margin-top:6px;box-shadow:0 1px 0 rgba(255,255,255,.15) inset,0 6px 16px color-mix(in srgb,var(--brand) 30%,transparent);transition:transform .05s,filter .15s}
@media (prefers-color-scheme:dark){.go{color:#04170c}}
.go:hover{filter:brightness(1.07)}.go:active{transform:translateY(1px)}
.go:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.go .sp{display:none;width:18px;height:18px;border:2px solid rgba(255,255,255,.45);border-top-color:#fff;border-radius:50%;animation:r .7s linear infinite;vertical-align:-4px;margin-right:8px}
.go.busy{pointer-events:none;filter:saturate(.8) brightness(.95)}.go.busy .sp{display:inline-block}
@keyframes r{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.go .sp{animation-duration:2s}}
.msg{display:flex;gap:10px;align-items:flex-start;border-radius:10px;padding:11px 13px;margin:0 0 20px;font-size:14px;line-height:1.45}
.msg .ic{margin-top:1px}
.err{background:color-mix(in srgb,var(--bad) 9%,var(--card));border:1px solid color-mix(in srgb,var(--bad) 30%,transparent);color:var(--bad)}
.ok{background:color-mix(in srgb,var(--brand) 9%,var(--card));border:1px solid color-mix(in srgb,var(--brand) 28%,transparent);color:var(--brand)}
.help{margin:22px 0 0;padding-top:18px;border-top:1px solid var(--line);color:var(--mute);font-size:13px}
.sec{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:20px;color:var(--mute);font-size:12.5px;font-style:italic}
.sec .ic{width:15px;height:15px;color:var(--brand)}
a{color:var(--brand)}
/* Footer */
footer{grid-column:1/-1;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 32px;padding:26px clamp(28px,5vw,76px);background:var(--nav2);color:rgba(255,255,255,.7);font-size:13px;border-top:1px solid rgba(255,255,255,.08)}
footer b{color:#fff;font-size:14px;margin-right:8px}
@media (max-width:960px){body{grid-template-columns:1fr}
  main{position:static;height:auto;order:1;padding:0 16px 36px;justify-content:flex-start}.side{order:2;padding:36px 22px 44px}footer{order:3;padding:22px}
  .mbar{display:flex;align-self:stretch;margin:0 -16px 24px;padding:18px 22px;color:#fff;background:linear-gradient(165deg,var(--nav),var(--nav2))}
  .side .brand{display:none}.eyebrow{margin-top:0}.feat{grid-template-columns:1fr}.lbl{margin-top:40px}
  .card{padding:30px 22px 26px}.sec{text-align:center}}
@media (max-width:520px){.pvg{grid-template-columns:1fr}}
</style></head><body>
<aside class="side">
<div class="brand"><span class="mark" aria-hidden="true">RS</span><span><b>RECONCILIATION SUITE</b><i>Clarity in every balance. Confidence in every decision.</i></span></div>
<p class="eyebrow">Bank reconciliation, reimagined.</p>
<h2>Bring the numbers together. <span>Make the position clear.</span></h2>
<p class="lead">Bank statements and Oracle cashbook records should tell the same financial story. Reconciliation Suite brings them together in one structured workspace, helping officers identify differences, review potential matches, account for outstanding transactions and produce reliable Bank Reconciliation Statements.</p>
<p class="strap">One workspace. Clearer decisions. Better financial control.</p>
<p class="lbl">The reconciliation experience</p>
<ul class="feat">
<li><span class="fi">${ic('join')}</span><b>See the connection.</b><span>Intelligent matching brings related bank and cashbook transactions into view, helping officers identify potential matches and understand the evidence behind each suggestion.</span></li>
<li><span class="fi">${ic('diff')}</span><b>Understand every difference.</b><span>Investigate unmatched transactions, resolve discrepancies and account for outstanding balances through structured reconciliation schedules.</span></li>
<li><span class="fi">${ic('log')}</span><b>Keep every decision traceable.</b><span>Record matching, classification and adjustment decisions. Maintain a clear history of actions and the officers responsible for them.</span></li>
<li><span class="fi">${ic('gauge')}</span><b>Know where you stand.</b><span>View your reconciliation position, monitor outstanding items and generate Bank Reconciliation Statements with their supporting schedules.</span></li>
</ul>
<p class="lbl">Your reconciliation snapshot</p>
<p class="cap">A preview of the reconciliation workspace.</p>
<div class="pv" role="img" aria-label="Preview: Revenue Collection Account, October. Cashbook balance 2,519,750.00 naira, bank statement balance 2,605,650.00 naira, difference explained.">
<p class="pvh">Revenue Collection Account · October</p>
<div class="pvg"><div><span>Cashbook balance</span><b>₦2,519,750.00</b></div><div><span>Bank statement balance</span><b>₦2,605,650.00</b></div><div class="gd"><span>Reconciliation difference</span><b>${ic('check')}Difference explained</b></div></div>
<div class="bars"><i style="height:45%"></i><i style="height:62%"></i><i style="height:50%"></i><i style="height:78%"></i><i style="height:66%"></i><i class="g" style="height:92%"></i></div></div>
</aside>
<main><div class="mbar brand"><span class="mark" aria-hidden="true">RS</span><span><b>RECONCILIATION SUITE</b><i>Clarity in every balance. Confidence in every decision.</i></span></div>${inner}</main>
<footer><span><b>Reconciliation Suite</b>A structured approach to bank reconciliation and financial accountability.</span><span>© 2026 Reconciliation Suite. All rights reserved.</span></footer>
</body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...NOSTORE, ...extra } });
}

function loginPage({ error = '', info = '', username = '', nextPath = '/' } = {}, status = 200) {
  return page('Sign in', `<form class="card" method="post" action="/login" autocomplete="on" id="f" novalidate>
<p class="hi">Welcome back</p><h1>Your workspace awaits.</h1><p class="sub">Sign in to pick up your reconciliation work and manage your authorised bank accounts.</p>
${error ? `<p class="msg err" role="alert">${ic('alert')}<span>${esc(error)}</span></p>` : ''}${info ? `<p class="msg ok" role="status">${ic('check')}<span>${esc(info)}</span></p>` : ''}
<input type="hidden" name="next" value="${esc(nextPath)}">
<div class="fld"><label for="u">Oracle number</label><div class="inp">${ic('user')}<input id="u" name="username" autocomplete="username" inputmode="numeric" autocapitalize="none" spellcheck="false" required placeholder="Your Oracle number" value="${esc(username)}"${username ? '' : ' autofocus'}></div></div>
<div class="fld"><label for="p">Password</label><div class="inp pw">${ic('lock')}<input id="p" name="password" type="password" autocomplete="current-password" required placeholder="Your password"${username ? ' autofocus' : ''}><button class="eye" type="button" id="eye" aria-label="Show password" aria-pressed="false" aria-controls="p">${ic('eye')}</button></div>
<p class="caps" id="caps" role="status">${ic('alert')} Caps Lock is on</p></div>
<button class="go" type="submit" id="go"><span class="sp" aria-hidden="true"></span><span id="gt">Sign in</span></button>
<p class="help">Forgot your password or having trouble accessing your account? Contact your system administrator.</p>
<p class="sec">${ic('shield')} Secure access · Authorised officers only</p>
</form>
<script>
(()=>{const f=document.getElementById('f'),p=document.getElementById('p'),u=document.getElementById('u'),e=document.getElementById('eye'),c=document.getElementById('caps'),g=document.getElementById('go');
e.onclick=()=>{const s=p.type==='password';p.type=s?'text':'password';e.setAttribute('aria-pressed',s);e.setAttribute('aria-label',s?'Hide password':'Show password');p.focus()};
const cap=ev=>{if(ev.getModifierState)c.classList.toggle('on',ev.getModifierState('CapsLock'))};p.addEventListener('keydown',cap);p.addEventListener('keyup',cap);p.addEventListener('blur',()=>c.classList.remove('on'));
f.addEventListener('submit',ev=>{if(!u.value.trim()){ev.preventDefault();u.focus();return}if(!p.value){ev.preventDefault();p.focus();return}g.classList.add('busy');document.getElementById('gt').textContent='Signing in…'});
addEventListener('pageshow',()=>{g.classList.remove('busy');document.getElementById('gt').textContent='Sign in'});})();
</script>`, status);
}

function notConfigured() {
  return page('Sign-in not set up', `<div class="card"><p class="hi">Not available yet</p><h1>Sign-in is not set up</h1>
<p class="sub">The administrator needs to add the officers and the session secret in the Vercel project's Environment Variables (BRS_USERS and BRS_SECRET), then redeploy.</p>
<p class="help">Administrator: <a href="/setup-user">create officer entries</a>.</p></div>`, 503);
}

export default async function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  // The page that makes officer entries works in the browser and holds no secrets
  if (path === '/setup-user' || path === '/setup-user.html' || path === '/favicon.ico' || path === '/robots.txt') return next();

  const cfg = settings();
  if (!cfg) return notConfigured();

  if (path === '/logout') {
    if (request.method !== 'POST') return Response.redirect(new URL('/login', url), 303);
    return new Response(null, { status: 303, headers: { Location: '/login?out=1', 'Set-Cookie': cookie('', 0), ...NOSTORE } });
  }

  if (path === '/login') {
    if (request.method === 'POST') {
      let f;
      try { f = await request.formData(); } catch { f = new FormData(); }
      const username = String(f.get('username') || '').replace(/\s+/g, '').toLowerCase().slice(0, 64); // the Oracle number
      const password = String(f.get('password') || '').slice(0, 256);
      const nextPath = safeNext(String(f.get('next') || '/'));
      const u = username && password ? await checkPassword(cfg, username, password) : null;
      if (!u) {
        await new Promise(r => setTimeout(r, 800)); // slows repeated guessing
        return loginPage({ error: 'The Oracle number or password is not right. Check them and try again.', username, nextPath }, 401);
      }
      return new Response(null, { status: 303, headers: { Location: nextPath, 'Set-Cookie': cookie(await makeSession(cfg, username), HOURS * 3600), ...NOSTORE } });
    }
    if (await readSession(cfg, request)) return Response.redirect(new URL(safeNext(url.searchParams.get('next') || '/'), url), 303);
    return loginPage({ info: url.searchParams.get('out') ? 'You have signed out.' : '', nextPath: safeNext(url.searchParams.get('next') || '/') });
  }

  const who = await readSession(cfg, request);

  // Who is signed in, for the app's Officer field
  if (path === '/auth/me') {
    if (!who) return new Response(JSON.stringify({ signedIn: false }), { status: 401, headers: { 'Content-Type': 'application/json', ...NOSTORE } });
    return new Response(JSON.stringify({ signedIn: true, username: who.username, oracle: who.username, name: who.name }), { headers: { 'Content-Type': 'application/json', ...NOSTORE } });
  }

  if (who) return next();
  const wantsPage = request.method === 'GET' && (request.headers.get('accept') || '').includes('text/html');
  if (!wantsPage) return new Response('Sign in required', { status: 401, headers: NOSTORE });
  const back = path === '/' ? '' : '?next=' + encodeURIComponent(url.pathname + url.search);
  return Response.redirect(new URL('/login' + back, url), 303);
}
