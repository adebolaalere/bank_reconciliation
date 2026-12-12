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

function page(title, inner, status = 200, extra = {}) {
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Reconciliation Suite</title><meta name="robots" content="noindex">
<style>
:root{--brand:#0b5d35;--nav:#0a3f25;--gold:#c9971c;--ink:#16201b;--mute:#5d6b63;--line:#d9e0dc;--card:#fff;--canvas:#f2f4f3;--bad:#a3261b}
@media (prefers-color-scheme:dark){:root{--brand:#3fb77a;--ink:#e6ece8;--mute:#9aa8a0;--line:#2c3a33;--card:#16201b;--canvas:#0e1512;--bad:#ff8a7a}}
*{box-sizing:border-box}html,body{margin:0;min-height:100%}
body{font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--canvas);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);min-height:100vh}
.side{background:var(--nav);color:#fff;padding:48px clamp(24px,5vw,72px);display:flex;flex-direction:column;justify-content:space-between}
.brand{display:flex;align-items:center;gap:12px}.mark{width:44px;height:44px;border-radius:10px;background:var(--gold);color:#1d1606;font-weight:800;display:grid;place-items:center;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}
.brand b{display:block;font-size:18px}.brand small{opacity:.75}
.side h2{font-size:28px;line-height:1.25;margin:0 0 12px;max-width:16em}.side p{opacity:.8;max-width:30em;margin:0}
.side .ft{font-size:13px;opacity:.65}
main{display:grid;place-items:center;padding:32px 20px}
.card{width:100%;max-width:400px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:32px;box-shadow:0 1px 2px rgba(0,0,0,.04),0 8px 24px rgba(0,0,0,.06)}
h1{font-size:22px;margin:0 0 4px}.sub{color:var(--mute);margin:0 0 24px}
label{display:block;font-weight:600;font-size:14px;margin:0 0 6px}
input{width:100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:8px;font:inherit;color:inherit;background:var(--card);margin-bottom:16px}
input:focus{outline:3px solid color-mix(in srgb,var(--brand) 30%,transparent);border-color:var(--brand)}
button{width:100%;min-height:46px;border:0;border-radius:8px;background:var(--brand);color:#fff;font:inherit;font-weight:700;cursor:pointer;margin-top:4px}
button:hover{filter:brightness(1.08)}
.err{background:color-mix(in srgb,var(--bad) 10%,transparent);border:1px solid color-mix(in srgb,var(--bad) 35%,transparent);color:var(--bad);border-radius:8px;padding:10px 12px;margin:0 0 16px;font-size:14px}
.ok{background:color-mix(in srgb,var(--brand) 10%,transparent);border:1px solid color-mix(in srgb,var(--brand) 30%,transparent);border-radius:8px;padding:10px 12px;margin:0 0 16px;font-size:14px}
.note{color:var(--mute);font-size:13px;margin:16px 0 0}
@media (max-width:820px){body{grid-template-columns:1fr}.side{padding:24px;gap:16px}.side h2{font-size:20px}.side .ft,.side p{display:none}}
</style></head><body>
<aside class="side"><div class="brand"><span class="mark" aria-hidden="true">RS</span><span><b>Reconciliation Suite</b><small>Bank and ledger reconciliation</small></span></div>
<div><h2>Monthly bank reconciliation for ministries, departments and agencies</h2><p>Match the bank statement to the Oracle cashbook, classify what remains and produce the statement and schedules.</p></div>
<p class="ft">For authorised officers only. Every decision is recorded with the officer's name.</p></aside>
<main>${inner}</main></body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...NOSTORE, ...extra } });
}

function loginPage({ error = '', info = '', username = '', nextPath = '/' } = {}, status = 200) {
  return page('Sign in', `<form class="card" method="post" action="/login" autocomplete="on">
<h1>Sign in</h1><p class="sub">Use the username and password your administrator gave you.</p>
${error ? `<p class="err" role="alert">${esc(error)}</p>` : ''}${info ? `<p class="ok" role="status">${esc(info)}</p>` : ''}
<input type="hidden" name="next" value="${esc(nextPath)}">
<label for="u">Username</label><input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(username)}"${username ? '' : ' autofocus'}>
<label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" required${username ? ' autofocus' : ''}>
<button type="submit">Sign in</button>
<p class="note">Forgotten your password? Ask your administrator to set a new one.</p></form>`, status);
}

function notConfigured() {
  return page('Sign-in not set up', `<div class="card"><h1>Sign-in is not set up yet</h1>
<p class="sub">The administrator needs to add the officers and the session secret in the Vercel project's Environment Variables (BRS_USERS and BRS_SECRET), then redeploy.</p>
<p class="note">Until then the app is not available. <a href="/setup-user">Create an officer entry</a></p></div>`, 503);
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
