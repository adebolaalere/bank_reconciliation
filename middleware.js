// Sign-in for Reconciliation Suite (Vercel Routing Middleware).
//
// Every request is checked here before any file of the app is sent. Without a valid session the visitor gets the
// sign-in page; the app itself, its scripts and every other file in the project stay on the server.
//
// Settings, in the Vercel project's Environment Variables (never in this repository):
//   BRS_USERS   the officers who may sign in, as JSON:
//               {"username":{"n":"Full name","s":"<salt>","h":"<hash>","i":210000}, ...}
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
};
const ic = (n, c = 'ic') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;

function page(title, inner, status = 200, extra = {}) {
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Reconciliation Suite</title><meta name="robots" content="noindex"><meta name="color-scheme" content="light dark">
<style>
:root{--brand:#0b5d35;--brand2:#0e7a45;--nav:#0a3f25;--nav2:#06301b;--gold:#c9971c;--gold2:#e2b546;--ink:#16201b;--mute:#5d6b63;--line:#d6ded9;--card:#fff;--canvas:#f4f6f5;--field:#fbfcfb;--bad:#a3261b;--focus:rgba(11,93,53,.22)}
@media (prefers-color-scheme:dark){:root{--brand:#3fb77a;--brand2:#56c78c;--ink:#e6ece8;--mute:#9aa8a0;--line:#2b3832;--card:#151d19;--canvas:#0d1310;--field:#111814;--bad:#ff8a7a;--focus:rgba(63,183,122,.28)}}
*{box-sizing:border-box}html,body{margin:0;min-height:100%}
body{font:15px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--canvas);display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);min-height:100vh;-webkit-font-smoothing:antialiased}
.ic{width:18px;height:18px;flex:none}
/* Brand panel */
.side{position:relative;overflow:hidden;color:#fff;padding:44px clamp(28px,5vw,72px);display:flex;flex-direction:column;gap:36px;
  background:radial-gradient(1200px 600px at 110% -10%,rgba(201,151,28,.22),transparent 60%),radial-gradient(900px 700px at -20% 120%,rgba(63,183,122,.18),transparent 60%),linear-gradient(160deg,var(--nav),var(--nav2))}
.side::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:44px 44px;mask-image:linear-gradient(180deg,#000 0%,transparent 75%);pointer-events:none}
.side>*{position:relative}
.brand{display:flex;align-items:center;gap:12px}
.mark{width:44px;height:44px;border-radius:11px;background:linear-gradient(160deg,var(--gold2),var(--gold));color:#1d1606;font-weight:800;letter-spacing:.02em;display:grid;place-items:center;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),0 6px 18px rgba(0,0,0,.25)}
.brand b{display:block;font-size:17px;letter-spacing:.01em}.brand small{opacity:.7;font-size:13px}
.hero{margin-top:auto}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold2)}
.eyebrow::before{content:"";width:22px;height:2px;background:currentColor;border-radius:2px}
.hero h2{font-size:clamp(26px,2.6vw,36px);line-height:1.18;letter-spacing:-.015em;margin:14px 0 14px;max-width:15em;font-weight:750}
.hero p{opacity:.8;max-width:32em;margin:0;font-size:15.5px}
/* Product preview */
.pv{margin-top:30px;max-width:460px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:16px 18px;backdrop-filter:blur(6px);box-shadow:0 20px 50px rgba(0,0,0,.25)}
.pvh{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;opacity:.85;margin-bottom:12px}
.pvh b{font-size:13.5px;opacity:1}
.chip{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;background:rgba(63,183,122,.2);color:#9ff0c4;font-size:12px;font-weight:700}
.chip::before{content:"";width:7px;height:7px;border-radius:50%;background:#3fd08a}
.pvg{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:rgba(255,255,255,.12);border-radius:10px;overflow:hidden}
.pvg div{background:rgba(6,48,27,.55);padding:10px 12px}.pvg span{display:block;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;opacity:.65}
.pvg b{font-size:15px;font-variant-numeric:tabular-nums}.pvg .gd b{color:#9ff0c4}
.bars{display:flex;gap:6px;align-items:flex-end;height:34px;margin-top:12px}.bars i{flex:1;border-radius:4px 4px 0 0;background:rgba(255,255,255,.16)}.bars i.g{background:linear-gradient(180deg,var(--gold2),var(--gold))}
.feat{list-style:none;padding:0;margin:30px 0 0;display:grid;gap:14px;max-width:460px}
.feat li{display:flex;gap:12px;align-items:flex-start;font-size:14.5px}
.feat .fi{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:var(--gold2);flex:none}
.feat b{display:block}.feat span{opacity:.72;font-size:13.5px}
.ft{display:flex;align-items:center;gap:8px;font-size:12.5px;opacity:.62;margin-top:auto}
/* Form side */
main{display:flex;flex-direction:column;justify-content:center;align-items:center;padding:40px 24px}
.card{position:relative;width:100%;max-width:420px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:36px 34px 30px;box-shadow:0 1px 2px rgba(16,24,20,.04),0 18px 48px rgba(16,24,20,.08)}
.card::before{content:"";position:absolute;left:34px;right:34px;top:-1px;height:3px;border-radius:0 0 3px 3px;background:linear-gradient(90deg,var(--brand),var(--gold))}
.hi{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--brand);margin:0 0 6px}
h1{font-size:26px;line-height:1.2;letter-spacing:-.015em;margin:0 0 8px}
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
.sec{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:22px;color:var(--mute);font-size:12.5px}
.sec .ic{width:15px;height:15px;color:var(--brand)}
a{color:var(--brand)}
@media (max-width:960px){body{grid-template-columns:1fr;grid-template-rows:auto 1fr}.sec{text-align:center}.side{padding:22px 24px;gap:0}.hero,.feat,.ft,.pv{display:none}
  main{justify-content:flex-start;padding:28px 16px 40px}.card{padding:30px 22px 26px}.card::before{left:22px;right:22px}}
</style></head><body>
<aside class="side"><div class="brand"><span class="mark" aria-hidden="true">RS</span><span><b>Reconciliation Suite</b><small>Bank and ledger reconciliation</small></span></div>
<div class="hero"><span class="eyebrow">Month-end, made certain</span>
<h2>Reconcile every bank account with confidence.</h2>
<p>Match the bank statement to the Oracle cashbook, decide what remains, and produce the statement and schedules your auditors expect.</p>
<div class="pv" aria-hidden="true"><div class="pvh"><b>Revenue Collection Account · October</b><span class="chip">Reconciled</span></div>
<div class="pvg"><div><span>Cash book</span><b>2,519,750.00</b></div><div><span>Bank</span><b>2,605,650.00</b></div><div class="gd"><span>Difference</span><b>All explained</b></div></div>
<div class="bars"><i style="height:45%"></i><i style="height:62%"></i><i style="height:50%"></i><i style="height:78%"></i><i style="height:66%"></i><i class="g" style="height:92%"></i></div></div>
<ul class="feat">
<li><span class="fi">${ic('sheet')}</span><span><b>Matching that shows its working</b><span>Suggestions are reviewed by an officer before anything is final.</span></span></li>
<li><span class="fi">${ic('log')}</span><span><b>Every decision on record</b><span>Each match and classification is logged under the officer's name.</span></span></li>
<li><span class="fi">${ic('shield')}</span><span><b>Completed months are protected</b><span>Reopening needs a reason, and every change is kept.</span></span></li>
</ul></div>
<p class="ft">${ic('lock')} For authorised officers only.</p></aside>
<main>${inner}</main></body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...NOSTORE, ...extra } });
}

function loginPage({ error = '', info = '', username = '', nextPath = '/' } = {}, status = 200) {
  return page('Sign in', `<form class="card" method="post" action="/login" autocomplete="on" id="f" novalidate>
<p class="hi">Welcome back</p><h1>Sign in to your account</h1><p class="sub">Use the username and password your administrator gave you.</p>
${error ? `<p class="msg err" role="alert">${ic('alert')}<span>${esc(error)}</span></p>` : ''}${info ? `<p class="msg ok" role="status">${ic('check')}<span>${esc(info)}</span></p>` : ''}
<input type="hidden" name="next" value="${esc(nextPath)}">
<div class="fld"><label for="u">Username</label><div class="inp">${ic('user')}<input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="Your username" value="${esc(username)}"${username ? '' : ' autofocus'}></div></div>
<div class="fld"><label for="p">Password</label><div class="inp pw">${ic('lock')}<input id="p" name="password" type="password" autocomplete="current-password" required placeholder="Your password"${username ? ' autofocus' : ''}><button class="eye" type="button" id="eye" aria-label="Show password" aria-pressed="false" aria-controls="p">${ic('eye')}</button></div>
<p class="caps" id="caps" role="status">${ic('alert')} Caps Lock is on</p></div>
<button class="go" type="submit" id="go"><span class="sp" aria-hidden="true"></span><span id="gt">Sign in</span></button>
<p class="help">Forgotten your password, or need an account? Ask your administrator.</p>
<p class="sec">${ic('shield')} Secure session · you are signed out after ${HOURS} hours</p>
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
      const username = String(f.get('username') || '').trim().toLowerCase().slice(0, 64);
      const password = String(f.get('password') || '').slice(0, 256);
      const nextPath = safeNext(String(f.get('next') || '/'));
      const u = username && password ? await checkPassword(cfg, username, password) : null;
      if (!u) {
        await new Promise(r => setTimeout(r, 800)); // slows repeated guessing
        return loginPage({ error: 'The username or password is not right. Check them and try again.', username, nextPath }, 401);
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
    return new Response(JSON.stringify({ signedIn: true, username: who.username, name: who.name }), { headers: { 'Content-Type': 'application/json', ...NOSTORE } });
  }

  if (who) return next();
  const wantsPage = request.method === 'GET' && (request.headers.get('accept') || '').includes('text/html');
  if (!wantsPage) return new Response('Sign in required', { status: 401, headers: NOSTORE });
  const back = path === '/' ? '' : '?next=' + encodeURIComponent(url.pathname + url.search);
  return Response.redirect(new URL('/login' + back, url), 303);
}
