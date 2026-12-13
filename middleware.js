// Sign-in, roles and user management for Reconciliation Suite (Vercel Routing Middleware).
//
// Every request is checked here before any file of the app is sent. Without a valid session the visitor gets the
// sign-in page; the app itself, its scripts and every other file in the project stay on the server.
//
// Settings, in the Vercel project's Environment Variables (never in this repository):
//   BRS_SECRET    a long random value that signs sessions. /setup-user can make one. Changing it signs everyone out.
//   BRS_USERS     emergency-access officers, as JSON: {"<Oracle number>":{"n":"Full name","s":"<salt>","h":"<hash>","i":210000}}
//                 Made with /setup-user (the password never leaves the browser). They are always super admins and can
//                 sign in even when the database cannot be reached. They cannot be changed from the web app.
//   DATABASE_URL  the Neon connection string for the database holding the officers and officer_audit tables
//                 (db/schema.sql). Without it only the emergency-access officers can sign in and nobody can add users.
// If BRS_SECRET or BRS_USERS is missing or unreadable, nobody can sign in and the app is not served.
//
// Roles: user (reconciliation only); admin (also adds users, disables them, resets their passwords and unlocks them,
// but cannot touch admins or super admins); super admin (all of that for every account, and changes roles). There is
// always at least one active super admin. Nobody changes their own role or status.
//
// Saved reconciliations: the app keeps each officer's work in the browser and also sends it to /api/recon, which
// stores it in the reconciliations tables (compressed, in parts of up to 1 MB). Officers read and change only their
// own; super admins can read everyone's and see them all at /reconciliations.
//
// Sessions last 8 hours. Disabling an officer, or resetting or changing their password, ends their sessions at their
// next request. Five wrong passwords in a row lock an account for 15 minutes.

const COOKIE = 'brs_s';
const HOURS = 8;
const ITER = 210000;
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;
const ROLES = { user: 'User', admin: 'Admin', super_admin: 'Super admin' };
const ROLE_HELP = {
  user: 'Reconciliation work only.',
  admin: 'Also adds users, disables them, resets their passwords and unlocks them. Cannot change admins or super admins.',
  super_admin: 'Everything, including managing admins and super admins and changing roles.',
};

const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const b64u = buf => b64(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const next = () => new Response(null, { headers: { 'x-middleware-next': '1' } });
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const ORACLE = /^[0-9]{3,20}$/;
const cleanOracle = v => String(v || '').replace(/\s+/g, '').toLowerCase().slice(0, 64);

function settings() {
  const secret = process.env.BRS_SECRET || '';
  let users = null;
  try { users = JSON.parse(process.env.BRS_USERS || ''); } catch { users = null; }
  if (!users || typeof users !== 'object' || Array.isArray(users) || secret.length < 32) return null;
  let db = null;
  try {
    const u = new URL(process.env.DATABASE_URL || '');
    if (/^postgres(ql)?:$/.test(u.protocol) && u.hostname) db = process.env.DATABASE_URL;
  } catch { db = null; }
  return { secret, users, db };
}
const envUser = (cfg, u) => (own(cfg.users, u) ? cfg.users[u] : null);

// ---- Database: Neon's SQL-over-HTTPS endpoint (the same one the @neondatabase/serverless driver uses) ----
const INT_TYPES = [20, 21, 23];
function rowsOf(r) {
  const f = (r && r.fields) || [];
  return ((r && r.rows) || []).map(a => {
    const o = {};
    f.forEach((x, i) => {
      let v = Array.isArray(a) ? a[i] : a[x.name];
      if (v !== null && v !== undefined) {
        if (x.dataTypeID === 16) v = v === true || v === 't' || v === 'true';
        else if (INT_TYPES.includes(x.dataTypeID)) v = Number(v);
      }
      o[x.name] = v;
    });
    return o;
  });
}
async function neon(conn, body) {
  const host = new URL(conn).hostname;
  const res = await fetch('https://' + host.replace(/^[^.]+\./, 'api.') + '/sql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': conn, 'Neon-Raw-Text-Output': 'true', 'Neon-Array-Mode': 'true' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  let j = null;
  try { j = await res.json(); } catch { j = null; }
  if (!res.ok) { const e = new Error('Database: ' + ((j && j.message) || res.status)); e.code = j && j.code; throw e; }
  return j;
}
const P = ps => ps.map(p => (p === null || p === undefined ? null : String(p)));
const q = async (cfg, query, params = []) => rowsOf(await neon(cfg.db, { query, params: P(params) }));
// Several statements in one transaction: all of them happen or none does
const tx = async (cfg, list) => (await neon(cfg.db, { queries: list.map(([query, params = []]) => ({ query, params: P(params) })) })).results.map(rowsOf);
const AUDIT = 'INSERT INTO officer_audit (actor, action, target, detail) VALUES ($1, $2, $3, $4)';
const isDuplicate = e => e && (e.code === '23505' || /duplicate key|already exists/i.test(e.message || ''));

// ---- Passwords: PBKDF2-SHA256, 210,000 rounds; only the salt and hash are stored ----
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
async function matches(password, salt, hash, its) {
  try { return sameBytes(await pbkdf2(password, unb64(salt), Number(its) >= 100000 ? Number(its) : ITER), unb64(hash)); } catch { return false; }
}
// The same work for an Oracle number with no account, so the time taken does not tell whether it exists
const burn = password => pbkdf2(password, enc.encode('no-such-officer-salt'), ITER);
async function newHash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { salt: b64(salt), hash: b64(await pbkdf2(password, salt, ITER)), iterations: ITER };
}
// Temporary passwords: 12 characters that are easy to read out (no 0/O, 1/l/I), grouped in fours
function tempPassword() {
  const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = [];
  while (out.length < 12) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (x < A.length * 4 && out.length < 12) out.push(A[x % A.length]);
  return out.join('').replace(/(.{4})(?=.)/g, '$1-');
}
function passwordProblem(pw, oracle) {
  if (pw.length < 10) return 'Use at least 10 characters.';
  if (pw.length > 256) return 'Use at most 256 characters.';
  if (pw.replace(/\s+/g, '') === oracle) return 'Do not use your Oracle number as your password.';
  return '';
}

// ---- Sessions: a signed cookie naming the officer and a fingerprint of their current password hash ----
async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
const fingerprint = async hash => b64u(await crypto.subtle.digest('SHA-256', enc.encode('v1:' + hash))).slice(0, 16);
async function makeSession(cfg, username, kind, hash) {
  const body = b64u(enc.encode(JSON.stringify({ u: username, k: kind, v: await fingerprint(hash), e: Date.now() + HOURS * 3600e3 })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(cfg.secret), enc.encode(body));
  return body + '.' + b64u(sig);
}
// Returns the signed-in officer, or null. Throws if the database cannot be reached (the caller shows a 503 page).
async function readSession(cfg, request) {
  const m = (request.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (!m) return null;
  const [body, sig] = m[1].split('.');
  if (!body || !sig) return null;
  let p;
  try {
    if (!(await crypto.subtle.verify('HMAC', await hmacKey(cfg.secret), unb64u(sig), enc.encode(body)))) return null;
    p = JSON.parse(new TextDecoder().decode(unb64u(body)));
  } catch { return null; }
  if (!p || typeof p.u !== 'string' || typeof p.v !== 'string' || !(p.e > Date.now())) return null;
  if (p.k === 'env') {
    const eu = envUser(cfg, p.u);
    if (!eu || !eu.h || p.v !== (await fingerprint(eu.h))) return null;
    return { username: p.u, name: eu.n || p.u, role: 'super_admin', src: 'env', mustChange: false };
  }
  if (p.k !== 'db' || !cfg.db) return null;
  const [r] = await q(cfg, 'SELECT oracle_no, full_name, role, hash, active, must_change_password FROM officers WHERE oracle_no = $1', [p.u]);
  if (!r || !r.active || p.v !== (await fingerprint(r.hash))) return null;
  return { username: r.oracle_no, name: r.full_name, role: r.role, src: 'db', mustChange: !!r.must_change_password };
}

const LOCKED_MSG = `Too many wrong passwords. This account is locked for ${LOCK_MINUTES} minutes. An administrator can unlock it sooner.`;
const WRONG_MSG = 'The Oracle number or password is not right. Check them and try again.';
const DB_DOWN_MSG = 'Sign-in cannot reach the user database right now. Try again in a minute.';

async function signIn(cfg, username, password) {
  const valid = ORACLE.test(username);
  let row = null, dbDown = false;
  if (valid && cfg.db) {
    try {
      [row] = await q(cfg, `SELECT oracle_no, full_name, role, salt, hash, iterations, active, failed_attempts,
        (locked_until IS NOT NULL AND locked_until > now()) AS locked FROM officers WHERE oracle_no = $1`, [username]);
    } catch { dbDown = true; }
  }
  const eu = valid ? envUser(cfg, username) : null;
  if (row && row.locked) { await burn(password); return { error: LOCKED_MSG }; }
  // Emergency access (BRS_USERS): always a super admin; works even when the database is down
  if (eu && eu.s && eu.h && (await matches(password, eu.s, eu.h, eu.i))) {
    if (cfg.db && !dbDown) {
      try {
        await tx(cfg, [
          [`INSERT INTO officers (oracle_no, full_name, role, salt, hash, iterations, must_change_password, created_by, updated_by, last_sign_in)
            VALUES ($1, $2, 'super_admin', $3, $4, $5, false, 'emergency access', 'emergency access', now())
            ON CONFLICT (oracle_no) DO UPDATE SET role = 'super_admin', active = true, failed_attempts = 0, locked_until = NULL, last_sign_in = now()`,
            [username, String(eu.n || username).slice(0, 120), eu.s, eu.h, eu.i || ITER]],
          [AUDIT, [username, 'sign_in', username, 'emergency access']],
        ]);
      } catch { /* signing in matters more than the record */ }
    }
    return { ok: true, username, kind: 'env', hash: eu.h };
  }
  if (row) {
    if (await matches(password, row.salt, row.hash, row.iterations)) {
      if (!row.active) return { error: 'This account has been disabled. Contact your system administrator.' };
      await tx(cfg, [
        ['UPDATE officers SET failed_attempts = 0, locked_until = NULL, last_sign_in = now() WHERE oracle_no = $1', [username]],
        [AUDIT, [username, 'sign_in', username, null]],
      ]);
      return { ok: true, username, kind: 'db', hash: row.hash };
    }
    if (row.failed_attempts + 1 >= MAX_FAILS) {
      await tx(cfg, [
        [`UPDATE officers SET failed_attempts = 0, locked_until = now() + interval '${LOCK_MINUTES} minutes' WHERE oracle_no = $1`, [username]],
        [AUDIT, [username, 'locked', username, `${MAX_FAILS} wrong passwords in a row`]],
      ]);
      return { error: LOCKED_MSG };
    }
    await q(cfg, 'UPDATE officers SET failed_attempts = failed_attempts + 1 WHERE oracle_no = $1', [username]);
    return { error: WRONG_MSG };
  }
  if (!eu) await burn(password);
  if (dbDown && !eu) return { error: DB_DOWN_MSG, status: 503 };
  return { error: WRONG_MSG };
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

function unavailable() {
  return page('Try again shortly', `<div class="card"><p class="hi">Please wait</p><h1>We can't reach the user database</h1>
<p class="sub">Your work is safe. Wait a minute, then reload this page. If it keeps happening, contact your system administrator.</p>
<p class="help"><a href="">Reload</a></p></div>`, 503, { 'Retry-After': '30' });
}

// ---- Pages for signed-in officers: My account and Users ----
const isAdmin = who => who.role === 'admin' || who.role === 'super_admin';
const parseTs = s => {
  if (!s) return null;
  const d = new Date(String(s).replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00'));
  return isNaN(d) ? null : d;
};
const when = s => {
  const d = parseTs(s);
  return d ? d.toLocaleString('en-GB', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
};

function shell(title, who, inner, status = 200, extra = {}) {
  const here = t => (t === title ? ' aria-current="page"' : '');
  const nav = who.mustChange ? '' : `<a href="/">Reconciliation</a>${who.role === 'super_admin' ? `<a href="/reconciliations"${here('Reconciliations')}>All reconciliations</a>` : ''}${isAdmin(who) ? `<a href="/users"${here('Users')}>Users</a>` : ''}<a href="/account"${here('My account')}>My account</a>`;
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Reconciliation Suite</title><meta name="robots" content="noindex"><meta name="color-scheme" content="light dark">
<style>
:root{--brand:#0b5d35;--brand2:#0e7a45;--nav:#0a3f25;--nav2:#06301b;--gold:#c9971c;--gold2:#e2b546;--ink:#16201b;--mute:#5d6b63;--line:#d6ded9;--card:#fff;--canvas:#f4f6f5;--field:#fbfcfb;--bad:#a3261b;--warn:#8a5a00;--focus:rgba(11,93,53,.22);--soft:#eef3f0}
@media (prefers-color-scheme:dark){:root{--brand:#3fb77a;--brand2:#56c78c;--ink:#e6ece8;--mute:#9aa8a0;--line:#2b3832;--card:#151d19;--canvas:#0d1310;--field:#111814;--bad:#ff8a7a;--warn:#e2b546;--focus:rgba(63,183,122,.28);--soft:#1a2520}}
*{box-sizing:border-box}html,body{margin:0}
body{font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--canvas);-webkit-font-smoothing:antialiased;min-height:100vh;display:flex;flex-direction:column}
.ic{width:18px;height:18px;flex:none}
header{background:linear-gradient(165deg,var(--nav),var(--nav2));color:#fff}
.bar{max-width:1180px;margin:0 auto;padding:14px 24px;display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:12px;color:#fff;text-decoration:none;margin-right:auto}
.mark{width:38px;height:38px;border-radius:10px;background:linear-gradient(160deg,var(--gold2),var(--gold));color:#1d1606;font-weight:800;display:grid;place-items:center;flex:none}
.brand b{font-size:13px;letter-spacing:.14em}
nav{display:flex;gap:4px;flex-wrap:wrap}
nav a{color:rgba(255,255,255,.82);text-decoration:none;padding:8px 12px;border-radius:8px;font-weight:600;font-size:14px}
nav a:hover{background:rgba(255,255,255,.1);color:#fff}nav a[aria-current]{background:rgba(255,255,255,.14);color:#fff}
.me{display:flex;align-items:center;gap:12px;font-size:13px;color:rgba(255,255,255,.75)}
.me b{color:#fff;font-weight:650}
.me button{min-height:34px;padding:0 12px;border-radius:8px;border:1px solid rgba(255,255,255,.28);background:none;color:#fff;font:inherit;font-weight:600;cursor:pointer}
.me button:hover{background:rgba(255,255,255,.12)}
main{flex:1;width:100%;max-width:1180px;margin:0 auto;padding:30px 24px 56px}
h1{font-size:28px;line-height:1.2;letter-spacing:-.02em;margin:0 0 6px}
h2{font-size:18px;margin:0 0 4px}
.lead{color:var(--mute);margin:0 0 24px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px 24px;margin:0 0 20px;box-shadow:0 1px 2px rgba(16,24,20,.04)}
.card>.sub{color:var(--mute);margin:0 0 16px;font-size:14px}
.roles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 20px}
.roles div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;font-size:13.5px;color:var(--mute)}
.roles b{display:block;color:var(--ink);font-size:14px;margin-bottom:2px}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) minmax(0,1fr) auto;gap:14px;align-items:end}
label{display:block;font-weight:600;font-size:13.5px;margin:0 0 6px}
input,select{width:100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:9px;font:inherit;color:inherit;background:var(--field)}
input:focus,select:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 4px var(--focus)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:9px;border:0;background:linear-gradient(180deg,var(--brand2),var(--brand));color:#fff;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;white-space:nowrap}
@media (prefers-color-scheme:dark){.btn{color:#04170c}}
.btn.q{background:none;border:1px solid var(--line);color:var(--ink);font-weight:600;min-height:36px;padding:0 12px;font-size:13.5px}
.btn.q:hover{border-color:var(--brand);color:var(--brand)}
.btn.bad{color:var(--bad)}.btn.bad:hover{border-color:var(--bad);color:var(--bad)}
.btn:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.msg{display:flex;gap:10px;align-items:flex-start;border-radius:10px;padding:12px 14px;margin:0 0 20px;font-size:14px}
.msg .ic{margin-top:1px}
.err{background:color-mix(in srgb,var(--bad) 9%,var(--card));border:1px solid color-mix(in srgb,var(--bad) 30%,transparent);color:var(--bad)}
.ok{background:color-mix(in srgb,var(--brand) 9%,var(--card));border:1px solid color-mix(in srgb,var(--brand) 28%,transparent);color:var(--brand)}
.note{background:color-mix(in srgb,var(--gold) 12%,var(--card));border:1px solid color-mix(in srgb,var(--gold) 40%,transparent);color:var(--ink)}
.temp{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:10px 0 4px}
.temp code{font:600 20px/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em;padding:8px 14px;border-radius:8px;background:var(--card);border:1px dashed var(--brand);color:var(--ink);user-select:all}
.tw{overflow-x:auto;margin:0 -24px;padding:0 24px}
table{width:100%;border-collapse:collapse;font-size:14px}
th{text-align:left;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);font-weight:700;padding:10px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
td{padding:12px;border-bottom:1px solid var(--line);vertical-align:top}
tr:last-child td{border-bottom:0}
td small{display:block;color:var(--mute);font-size:12.5px}
.num{font-variant-numeric:tabular-nums}
.tag{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;margin:0 4px 4px 0;border:1px solid transparent}
.t-super_admin{background:color-mix(in srgb,var(--gold) 18%,var(--card));color:var(--warn);border-color:color-mix(in srgb,var(--gold) 45%,transparent)}
.t-admin{background:color-mix(in srgb,var(--brand) 12%,var(--card));color:var(--brand);border-color:color-mix(in srgb,var(--brand) 35%,transparent)}
.t-user{background:var(--soft);color:var(--mute);border-color:var(--line)}
.s-on{color:var(--brand)}.s-off{color:var(--bad)}.s-wait{color:var(--warn)}
.s-on,.s-off,.s-wait{font-weight:650;font-size:13.5px}
details.mg summary{cursor:pointer;color:var(--brand);font-weight:650;font-size:13.5px;list-style:none;padding:4px 0}
details.mg summary::-webkit-details-marker{display:none}
details.mg summary::after{content:" ▾"}details.mg[open] summary::after{content:" ▴"}
.acts{display:grid;gap:10px;margin-top:10px;min-width:260px}
.acts form{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.acts input,.acts select{min-height:36px;flex:1 1 140px;width:auto;font-size:14px}
.none{color:var(--mute);font-size:13px}
.log td{font-size:13.5px}.log td:first-child{white-space:nowrap;color:var(--mute)}
.narrow{max-width:520px}
.fld{margin-bottom:16px}
.kv{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:0 0 4px;font-size:14px}.kv dt{color:var(--mute)}.kv dd{margin:0;font-weight:600}
.hint{color:var(--mute);font-size:13px;margin:6px 0 0}
footer{color:var(--mute);font-size:12.5px;text-align:center;padding:18px}
@media (max-width:860px){.grid{grid-template-columns:1fr 1fr}.roles{grid-template-columns:1fr}}
@media (max-width:560px){.grid{grid-template-columns:1fr}.bar{padding:12px 16px}main{padding:22px 16px 40px}.card{padding:18px 16px}.tw{margin:0 -16px;padding:0 16px}}
</style></head><body>
<header><div class="bar"><a class="brand" href="/"><span class="mark" aria-hidden="true">RS</span><b>RECONCILIATION SUITE</b></a><nav aria-label="Main">${nav}</nav>
<form class="me" method="post" action="/logout"><span><b>${esc(who.name)}</b> · ${esc(ROLES[who.role] || who.role)}</span><button type="submit">Sign out</button></form></div></header>
<main>${inner}</main>
<footer>Reconciliation Suite · Authorised officers only</footer>
<script>
document.addEventListener('submit',e=>{const m=e.target.getAttribute('data-confirm');if(m&&!confirm(m))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;navigator.clipboard&&navigator.clipboard.writeText(b.getAttribute('data-copy')).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500)})});
</script>
</body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...NOSTORE, ...extra } });
}

const flashHTML = f => {
  if (!f) return '';
  if (f.error) return `<p class="msg err" role="alert">${ic('alert')}<span>${esc(f.error)}</span></p>`;
  let h = `<div class="msg ok" role="status">${ic('check')}<div><span>${esc(f.ok)}</span>`;
  if (f.temp) h += `<div class="temp"><code>${esc(f.temp)}</code><button class="btn q" type="button" data-copy="${esc(f.temp)}">Copy</button></div>
<span style="color:var(--ink)">Give this temporary password to ${esc(f.forName)} in person or by phone, not by email. They will choose their own password when they first sign in. It will not be shown again.</span>`;
  return h + '</div></div>';
};

// What the signed-in officer may do to an account
function canManage(cfg, who, t) {
  if (t.oracle_no === who.username) return false;     // own account: only through My account
  if (envUser(cfg, t.oracle_no)) return false;          // emergency access: managed in Vercel
  return who.role === 'super_admin' || (who.role === 'admin' && t.role === 'user');
}
const rolesFor = who => (who.role === 'super_admin' ? ['user', 'admin', 'super_admin'] : ['user']);
const ACTION_TEXT = {
  add: 'Added', role: 'Changed role of', disable: 'Disabled', enable: 'Enabled', reset_password: 'Reset the password of',
  unlock: 'Unlocked', rename: 'Renamed', change_password: 'Changed own password', sign_in: 'Signed in', locked: 'Account locked',
  recon_add: 'Saved a new reconciliation', recon_delete: 'Deleted a reconciliation',
};

async function usersPage(cfg, who, flash = null, status = 200) {
  const envList = Object.keys(cfg.users);
  if (!cfg.db) {
    return shell('Users', who, `<h1>Users</h1><p class="lead">Add officers and choose what each one can do.</p>${flashHTML(flash)}
<div class="card"><h2>The user database is not connected yet</h2><p class="sub">To add officers from here, the administrator adds DATABASE_URL (the Neon connection string) to the Vercel project's Environment Variables and redeploys.</p>
<p class="sub" style="margin:0">Until then only the emergency-access officers set in Vercel can sign in: ${envList.map(esc).join(', ') || 'none'}.</p></div>`, status);
  }
  const rows = await q(cfg, `SELECT oracle_no, full_name, role, active, must_change_password, (locked_until IS NOT NULL AND locked_until > now()) AS locked,
    last_sign_in, created_at, created_by FROM officers`);
  const order = { super_admin: 0, admin: 1, user: 2 };
  rows.sort((a, b) => (b.active - a.active) || (order[a.role] - order[b.role]) || String(a.full_name).localeCompare(String(b.full_name)));
  for (const k of envList) if (!rows.some(r => r.oracle_no === k)) rows.unshift({ oracle_no: k, full_name: cfg.users[k].n || k, role: 'super_admin', active: true, env: true, never: true });
  const names = Object.fromEntries(rows.map(r => [r.oracle_no, r.full_name]));
  const log = await q(cfg, 'SELECT at, actor, action, target, detail FROM officer_audit ORDER BY id DESC LIMIT 40');
  const roleOpts = (sel, list) => list.map(r => `<option value="${r}"${r === sel ? ' selected' : ''}>${ROLES[r]}</option>`).join('');
  const hid = (act, o) => `<input type="hidden" name="do" value="${act}"><input type="hidden" name="oracle" value="${esc(o)}">`;

  const body = rows.map(r => {
    const env = r.env || !!envUser(cfg, r.oracle_no);
    const status = !r.active ? '<span class="s-off">Disabled</span>' : r.locked ? '<span class="s-off">Locked</span>'
      : r.must_change_password ? '<span class="s-wait">Must choose a password</span>' : '<span class="s-on">Active</span>';
    let acts;
    if (r.oracle_no === who.username) acts = '<span class="none">You. Use <a href="/account">My account</a>.</span>';
    else if (env) acts = '<span class="none">Emergency access, set in Vercel</span>';
    else if (!canManage(cfg, who, r)) acts = '<span class="none">Only a super admin can change this account</span>';
    else {
      const first = esc(String(r.full_name).split(' ')[0]);
      acts = `<details class="mg"><summary>Manage</summary><div class="acts">
${who.role === 'super_admin' ? `<form method="post" action="/users">${hid('role', r.oracle_no)}<select name="role" aria-label="Role for ${esc(r.full_name)}">${roleOpts(r.role, rolesFor(who))}</select><button class="btn q" type="submit">Change role</button></form>` : ''}
<form method="post" action="/users">${hid('rename', r.oracle_no)}<input name="full_name" value="${esc(r.full_name)}" maxlength="120" aria-label="Full name for ${esc(r.oracle_no)}" required><button class="btn q" type="submit">Rename</button></form>
<form method="post" action="/users" data-confirm="Make a new temporary password for ${esc(r.full_name)}? Their current password stops working and they are signed out.">${hid('reset', r.oracle_no)}<button class="btn q" type="submit">Reset password</button></form>
${r.locked ? `<form method="post" action="/users">${hid('unlock', r.oracle_no)}<button class="btn q" type="submit">Unlock</button></form>` : ''}
${r.active ? `<form method="post" action="/users" data-confirm="Disable ${esc(r.full_name)}? ${first} is signed out and cannot sign in until enabled again.">${hid('disable', r.oracle_no)}<button class="btn q bad" type="submit">Disable</button></form>`
          : `<form method="post" action="/users">${hid('enable', r.oracle_no)}<button class="btn q" type="submit">Enable</button></form>`}
</div></details>`;
    }
    return `<tr><td><b>${esc(r.full_name)}</b>${r.oracle_no === who.username ? ' <small style="display:inline">(you)</small>' : ''}<small class="num">Oracle no. ${esc(r.oracle_no)}</small></td>
<td><span class="tag t-${r.role}">${ROLES[r.role] || esc(r.role)}</span>${env ? '<span class="tag t-user">Emergency access</span>' : ''}</td><td>${status}</td>
<td class="num">${r.never ? '<span class="none">Not yet</span>' : esc(when(r.last_sign_in)) || '<span class="none">Not yet</span>'}</td><td>${acts}</td></tr>`;
  }).join('');

  const logRows = log.map(l => `<tr><td class="num">${esc(when(l.at))}</td><td>${esc(names[l.actor] || l.actor)}</td><td>${esc(ACTION_TEXT[l.action] || l.action)}${l.target && l.target !== l.actor ? ' ' + esc(names[l.target] || l.target) + ` <small style="display:inline">(${esc(l.target)})</small>` : ''}${l.detail ? `<small>${esc(l.detail)}</small>` : ''}</td></tr>`).join('');

  return shell('Users', who, `<h1>Users</h1><p class="lead">Add officers and choose what each one can do. Officers sign in with their Oracle number.</p>
${flashHTML(flash)}
<div class="roles">${Object.keys(ROLES).map(r => `<div><b>${ROLES[r]}</b>${ROLE_HELP[r]}</div>`).join('')}</div>
<section class="card" aria-labelledby="addh"><h2 id="addh">Add an officer</h2><p class="sub">They get a temporary password to give them in person. They choose their own password when they first sign in.</p>
<form method="post" action="/users" class="grid" autocomplete="off"><input type="hidden" name="do" value="add">
<div><label for="ao">Oracle number</label><input id="ao" name="oracle" inputmode="numeric" pattern="[0-9 ]{3,24}" required placeholder="e.g. 100234"></div>
<div><label for="an">Full name</label><input id="an" name="full_name" maxlength="120" required placeholder="As it should appear on reports"></div>
<div><label for="ar">Role</label><select id="ar" name="role">${roleOpts('user', rolesFor(who))}</select></div>
<div><button class="btn" type="submit">Add officer</button></div></form></section>
<section class="card" aria-labelledby="listh"><h2 id="listh">Officers</h2><p class="sub">${rows.length} account${rows.length === 1 ? '' : 's'}.</p>
<div class="tw"><table><thead><tr><th>Officer</th><th>Role</th><th>Status</th><th>Last sign-in</th><th>Actions</th></tr></thead><tbody>${body}</tbody></table></div></section>
<section class="card" aria-labelledby="logh"><h2 id="logh">Recent activity</h2><p class="sub">The last 40 sign-ins and account changes. Times are Lagos time.</p>
${log.length ? `<div class="tw"><table class="log"><tbody>${logRows}</tbody></table></div>` : '<p class="none">Nothing yet.</p>'}</section>`, status);
}

async function usersAction(cfg, who, f) {
  const act = String(f.get('do') || '');
  const oracle = cleanOracle(f.get('oracle'));
  const fail = error => ({ error });
  if (act === 'add') {
    const name = String(f.get('full_name') || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    const role = String(f.get('role') || 'user');
    if (!ORACLE.test(oracle)) return fail('Enter the Oracle number: digits only, 3 to 20 of them.');
    if (!name) return fail('Enter the officer\'s full name.');
    if (!rolesFor(who).includes(role)) return fail('Only a super admin can add admins or super admins.');
    if (envUser(cfg, oracle)) return fail(`Oracle number ${oracle} is an emergency-access account set in Vercel.`);
    const temp = tempPassword(), h = await newHash(temp);
    try {
      await tx(cfg, [
        [`INSERT INTO officers (oracle_no, full_name, role, salt, hash, iterations, must_change_password, created_by, updated_by)
          VALUES ($1, $2, $3, $4, $5, $6, true, $7, $7)`, [oracle, name, role, h.salt, h.hash, h.iterations, who.username]],
        [AUDIT, [who.username, 'add', oracle, ROLES[role]]],
      ]);
    } catch (e) {
      if (isDuplicate(e)) return fail(`Oracle number ${oracle} already has an account. Find it in the list below.`);
      throw e;
    }
    return { ok: `Added ${name} (Oracle no. ${oracle}) as ${(ROLES[role] === 'Admin' ? 'an ' : 'a ') + ROLES[role]}.`, temp, forName: name };
  }

  const [t] = ORACLE.test(oracle) ? await q(cfg, 'SELECT oracle_no, full_name, role, active FROM officers WHERE oracle_no = $1', [oracle]) : [];
  if (!t) return fail('That account was not found. It may have been changed by someone else; the list below is up to date.');
  if (!canManage(cfg, who, t)) return fail(t.oracle_no === who.username ? 'You cannot change your own account here. Use My account.' : 'Only a super admin can change admins and super admins.');
  // Never leave the suite without an active super admin. Emergency-access officers in Vercel count.
  const others = Object.keys(cfg.users).filter(k => k !== t.oracle_no).length;
  const keepSuper = n => `(role <> 'super_admin' OR $${n}::int + (SELECT count(*) FROM officers WHERE role = 'super_admin' AND active AND oracle_no <> $1) > 0)`;
  const one = async (sql, params, action, detail, okText) => {
    const [res] = await tx(cfg, [[sql, params]]);
    if (!res.length) return null;
    await q(cfg, AUDIT, [who.username, action, t.oracle_no, detail]);
    return { ok: okText };
  };
  const aAn = r => (ROLES[r] === 'Admin' ? 'an' : 'a') + ' ' + ROLES[r];

  if (act === 'role') {
    const role = String(f.get('role') || '');
    if (who.role !== 'super_admin') return fail('Only a super admin can change roles.');
    if (!ROLES[role]) return fail('Choose a role.');
    if (role === t.role) return { ok: `${t.full_name} is already ${aAn(role)}.` };
    // "AND role = $3": a change someone else made meanwhile is not overwritten
    return (await one(`UPDATE officers SET role = $4, updated_at = now(), updated_by = $2 WHERE oracle_no = $1 AND role = $3 AND ${keepSuper(5)} RETURNING oracle_no`,
      [t.oracle_no, who.username, t.role, role, others], 'role', `${ROLES[t.role]} to ${ROLES[role]}`, `${t.full_name} is now ${aAn(role)}.`))
      || fail('There must always be at least one active super admin, so this role cannot be changed.');
  }
  if (act === 'disable') {
    if (!t.active) return { ok: `${t.full_name} is already disabled.` };
    return (await one(`UPDATE officers SET active = false, updated_at = now(), updated_by = $2 WHERE oracle_no = $1 AND role = $3 AND active AND ${keepSuper(4)} RETURNING oracle_no`,
      [t.oracle_no, who.username, t.role, others], 'disable', null, `${t.full_name} is disabled and has been signed out.`))
      || fail('There must always be at least one active super admin, so this account cannot be disabled.');
  }
  if (act === 'enable') {
    return (await one('UPDATE officers SET active = true, failed_attempts = 0, locked_until = NULL, updated_at = now(), updated_by = $2 WHERE oracle_no = $1 AND NOT active RETURNING oracle_no',
      [t.oracle_no, who.username], 'enable', null, `${t.full_name} can sign in again.`)) || { ok: `${t.full_name} is already enabled.` };
  }
  if (act === 'unlock') {
    return (await one('UPDATE officers SET failed_attempts = 0, locked_until = NULL, updated_at = now(), updated_by = $2 WHERE oracle_no = $1 RETURNING oracle_no',
      [t.oracle_no, who.username], 'unlock', null, `${t.full_name} is unlocked and can try again now.`)) || fail('That account was not found.');
  }
  if (act === 'rename') {
    const name = String(f.get('full_name') || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!name) return fail('Enter the full name.');
    if (name === t.full_name) return { ok: 'The name is unchanged.' };
    return (await one('UPDATE officers SET full_name = $3, updated_at = now(), updated_by = $2 WHERE oracle_no = $1 RETURNING oracle_no',
      [t.oracle_no, who.username, name], 'rename', `${t.full_name} to ${name}`, `Renamed to ${name}.`)) || fail('That account was not found.');
  }
  if (act === 'reset') {
    const temp = tempPassword(), h = await newHash(temp);
    const r = await one(`UPDATE officers SET salt = $3, hash = $4, iterations = $5, must_change_password = true, failed_attempts = 0, locked_until = NULL,
      updated_at = now(), updated_by = $2 WHERE oracle_no = $1 RETURNING oracle_no`, [t.oracle_no, who.username, h.salt, h.hash, h.iterations], 'reset_password', null,
      `New temporary password for ${t.full_name} (Oracle no. ${t.oracle_no}). Their old password no longer works and they have been signed out.`);
    return r ? { ...r, temp, forName: t.full_name } : fail('That account was not found.');
  }
  return fail('Unknown action.');
}

async function accountPage(cfg, who, flash = null, status = 200, extra = {}) {
  let row = null;
  if (cfg.db) [row] = await q(cfg, 'SELECT last_sign_in, created_at FROM officers WHERE oracle_no = $1', [who.username]);
  const canChange = !!(cfg.db && row);
  const first = who.mustChange;
  return shell('My account', who, `<div class="narrow"><h1>${first ? 'Choose your password' : 'My account'}</h1>
<p class="lead">${first ? 'You signed in with a temporary password. Choose your own password to continue.' : 'Your details and your password.'}</p>
${flashHTML(flash)}
${first ? '' : `<section class="card"><dl class="kv"><dt>Name</dt><dd>${esc(who.name)}</dd><dt>Oracle number</dt><dd class="num">${esc(who.username)}</dd>
<dt>Role</dt><dd><span class="tag t-${who.role}">${ROLES[who.role]}</span></dd>${row && row.created_at ? `<dt>Account since</dt><dd>${esc(when(row.created_at))}</dd>` : ''}</dl>
<p class="hint">${ROLE_HELP[who.role]}${who.role === 'user' ? ' To change your name or role, contact your system administrator.' : ''}</p></section>`}
<section class="card"><h2>${first ? 'Your new password' : 'Change your password'}</h2>
${canChange ? `<p class="sub">At least 10 characters. A short sentence is easy to remember and hard to guess.${who.src === 'env' ? ' Your emergency-access password, set in Vercel, keeps working as well.' : ''}</p>
<form method="post" action="/account" autocomplete="on">
<input type="text" name="username" value="${esc(who.username)}" autocomplete="username" hidden>
<div class="fld"><label for="c0">${first ? 'Temporary password' : 'Current password'}</label><input id="c0" name="current" type="password" autocomplete="current-password" required${first ? ' autofocus' : ''}></div>
<div class="fld"><label for="c1">New password</label><input id="c1" name="new1" type="password" autocomplete="new-password" minlength="10" required></div>
<div class="fld"><label for="c2">New password again</label><input id="c2" name="new2" type="password" autocomplete="new-password" minlength="10" required></div>
<button class="btn" type="submit">${first ? 'Save and continue' : 'Change password'}</button></form>`
    : `<p class="sub" style="margin:0">Your password is an emergency-access password set in Vercel. ${cfg.db ? 'Sign out and sign in again once, then you can change it here.' : 'Make a new entry with /setup-user and update BRS_USERS in Vercel.'}</p>`}
</section></div>`, status, extra);
}

async function accountAction(cfg, who, f) {
  const current = String(f.get('current') || '').slice(0, 256), n1 = String(f.get('new1') || ''), n2 = String(f.get('new2') || '');
  if (!cfg.db) return { flash: { error: 'Passwords cannot be changed here until the user database is connected.' } };
  const [row] = await q(cfg, 'SELECT salt, hash, iterations FROM officers WHERE oracle_no = $1', [who.username]);
  if (!row) return { flash: { error: 'Your account was not found in the user database. Sign out and sign in again.' } };
  if (!(await matches(current, row.salt, row.hash, row.iterations))) {
    await new Promise(r => setTimeout(r, 800));
    return { flash: { error: (who.mustChange ? 'The temporary password' : 'Your current password') + ' is not right.' }, status: 400 };
  }
  if (n1 !== n2) return { flash: { error: 'The two new passwords are not the same.' }, status: 400 };
  const bad = passwordProblem(n1, who.username);
  if (bad) return { flash: { error: bad }, status: 400 };
  if (n1 === current) return { flash: { error: 'Choose a password different from the ' + (who.mustChange ? 'temporary' : 'current') + ' one.' }, status: 400 };
  const h = await newHash(n1);
  await tx(cfg, [
    [`UPDATE officers SET salt = $2, hash = $3, iterations = $4, must_change_password = false, failed_attempts = 0, locked_until = NULL,
      updated_at = now(), updated_by = $1 WHERE oracle_no = $1`, [who.username, h.salt, h.hash, h.iterations]],
    [AUDIT, [who.username, 'change_password', who.username, null]],
  ]);
  // A database session is tied to the password, so give this browser a new one; other browsers are signed out
  const setCookie = who.src === 'db' ? { 'Set-Cookie': cookie(await makeSession(cfg, who.username, 'db', h.hash), HOURS * 3600) } : {};
  return { done: true, setCookie };
}

// ---- Saved reconciliations on the server: /api/recon (used by the app) and /reconciliations (super admins) ----
const RECON_ID = /^[A-Za-z0-9_-]{1,64}$/;
const UPLOAD_ID = /^[a-z0-9]{6,40}$/;
const PART_MAX = 1000000;   // characters in one part (about 1 MB)
const PARTS_MAX = 400;      // about 400 MB compressed: far more than the database holds
const FREE_PLAN_BYTES = 512 * 1024 * 1024;
const parseMeta = s => { try { const m = JSON.parse(s); return m && typeof m === 'object' ? m : {}; } catch { return {}; } };

async function reconApi(cfg, who, request, url, path) {
  if (!cfg.db) return json({ error: 'The database is not connected.' }, 503);
  const M = request.method;
  // The app's own requests carry this header; a form or link on another site cannot add it
  if (M !== 'GET' && request.headers.get('x-brs') !== '1') return json({ error: 'Request refused' }, 403);
  const m = path.match(/^\/api\/recon(?:\/([^/]+))?(?:\/(part|commit))?(?:\/(\d{1,4}))?$/);
  if (!m) return json({ error: 'Not found' }, 404);
  const id = m[1] ? decodeURIComponent(m[1]) : null, sub = m[2] || '', n = m[3] != null ? Number(m[3]) : null;
  if (id !== null && !RECON_ID.test(id)) return json({ error: 'Not found' }, 404);

  if (!id) {
    if (M !== 'GET') return json({ error: 'Not allowed' }, 405);
    const rows = await q(cfg, 'SELECT id, type, meta, version, bytes, updated_at FROM reconciliations WHERE owner = $1', [who.username]);
    return json({ items: rows.map(r => ({ id: r.id, type: r.type, version: r.version, bytes: r.bytes, updated: r.updated_at, meta: parseMeta(r.meta) })) });
  }

  const [row] = await q(cfg, 'SELECT id, owner, type, enc, upload, parts, version, meta FROM reconciliations WHERE id = $1', [id]);
  const mine = !row || row.owner === who.username;

  if (M === 'GET') {
    // Officers see their own; super admins can read anyone's. Others are told it does not exist.
    if (!row || (!mine && who.role !== 'super_admin')) return json({ error: 'Not found' }, 404);
    const part = sub === 'part' ? n : sub === '' ? 0 : -1;
    if (!(part >= 0 && part < row.parts)) return json({ error: 'Not found' }, 404);
    const [p] = await q(cfg, 'SELECT data FROM reconciliation_parts WHERE id = $1 AND upload = $2 AND n = $3', [id, row.upload, part]);
    if (!p) return json({ error: 'Not found' }, 404);
    if (sub === 'part') return json({ data: p.data });
    return json({ id, type: row.type, enc: row.enc, parts: row.parts, version: row.version, owner: row.owner, data: p.data });
  }

  if (!mine) return json({ error: 'This reconciliation belongs to another officer.' }, 403);

  if (M === 'DELETE' && !sub) {
    if (!row) return json({ ok: true });
    await tx(cfg, [
      ['DELETE FROM reconciliation_parts WHERE id = $1', [id]],
      ['DELETE FROM reconciliations WHERE id = $1 AND owner = $2', [id, who.username]],
      [AUDIT, [who.username, 'recon_delete', who.username, String(parseMeta(row.meta).name || id).slice(0, 200)]],
    ]);
    return json({ ok: true });
  }
  if (M !== 'POST' || !sub || n !== null) return json({ error: 'Not allowed' }, 405);

  let b;
  try { b = await request.json(); } catch { b = null; }
  if (!b || typeof b !== 'object' || !UPLOAD_ID.test(String(b.up || ''))) return json({ error: 'Bad request' }, 400);

  if (sub === 'part') {
    const pn = Number(b.n);
    if (!Number.isInteger(pn) || pn < 0 || pn >= PARTS_MAX || typeof b.data !== 'string' || !b.data.length || b.data.length > PART_MAX) return json({ error: 'Bad request' }, 400);
    await q(cfg, `INSERT INTO reconciliation_parts (id, upload, n, data) VALUES ($1, $2, $3, $4)
      ON CONFLICT (id, upload, n) DO UPDATE SET data = EXCLUDED.data`, [id, b.up, pn, b.data]);
    return json({ ok: true });
  }

  // commit: the parts are all there, so this upload becomes the saved copy
  const parts = Number(b.parts), base = Number(b.base) || 0, force = b.force === true;
  const type = b.type === 'clr' ? 'clr' : 'brs', enc = b.enc === 'json' ? 'json' : 'gz64';
  const meta = JSON.stringify(b.meta && typeof b.meta === 'object' ? b.meta : {});
  if (!Number.isInteger(parts) || parts < 1 || parts > PARTS_MAX || meta.length > 50000) return json({ error: 'Bad request' }, 400);
  const [c] = await q(cfg, 'SELECT count(*) AS k, coalesce(sum(length(data)), 0) AS b FROM reconciliation_parts WHERE id = $1 AND upload = $2 AND n < $3', [id, b.up, parts]);
  if (!c || Number(c.k) !== parts) return json({ error: 'Some parts did not arrive. Try again.' }, 400);
  const bytes = Number(c.b) || 0;
  let res;
  if (!row) {
    [res] = await tx(cfg, [[`INSERT INTO reconciliations (id, owner, type, enc, meta, upload, parts, bytes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) DO NOTHING RETURNING version`, [id, who.username, type, enc, meta, b.up, parts, bytes]]]);
  } else {
    [res] = await tx(cfg, [[`UPDATE reconciliations SET type = $3, enc = $4, meta = $5, upload = $6, parts = $7, bytes = $8, version = version + 1, updated_at = now()
      WHERE id = $1 AND owner = $2 AND ($9::boolean OR version = $10::int) RETURNING version`, [id, who.username, type, enc, meta, b.up, parts, bytes, force ? 'true' : 'false', base]]]);
  }
  if (!res.length) {
    const [cur] = await q(cfg, 'SELECT version FROM reconciliations WHERE id = $1', [id]);
    return json({ error: 'Changed on another computer', version: cur ? cur.version : null }, 409);
  }
  await q(cfg, 'DELETE FROM reconciliation_parts WHERE id = $1 AND upload <> $2', [id, b.up]);
  if (!row) await q(cfg, AUDIT, [who.username, 'recon_add', who.username, String((b.meta && b.meta.name) || id).slice(0, 200)]);
  return json({ version: res[0].version });
}

const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monLabel = k => (/^\d{4}-\d{2}$/.test(k || '') ? MON3[+k.slice(5) - 1] + ' ' + k.slice(0, 4) : '');
const naira = v => (v == null || isNaN(v) ? '' : '₦' + Number(v).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const mb = b => (b < 1048576 ? Math.max(1, Math.round(b / 1024)).toLocaleString('en-GB') + ' KB' : (b / 1048576).toLocaleString('en-GB', { maximumFractionDigits: b < 10485760 ? 1 : 0 }) + ' MB');

async function dashboardPage(cfg, who, url) {
  if (!cfg.db) return shell('Reconciliations', who, '<h1>All reconciliations</h1><p class="lead">The database is not connected.</p>');
  const rows = await q(cfg, 'SELECT id, owner, type, meta, bytes, updated_at, created_at FROM reconciliations');
  const officers = await q(cfg, 'SELECT oracle_no, full_name FROM officers');
  const names = Object.fromEntries(officers.map(o => [o.oracle_no, o.full_name]));
  let dbBytes = null;
  try { [{ s: dbBytes }] = await q(cfg, 'SELECT pg_database_size(current_database()) AS s'); dbBytes = Number(dbBytes); } catch { dbBytes = null; }
  const pick = String(url.searchParams.get('o') || '');
  const showArch = url.searchParams.get('arch') === '1';
  const items = rows.map(r => ({ ...r, m: parseMeta(r.meta) }))
    .filter(r => (!pick || r.owner === pick) && (showArch || !r.m.arch))
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
  const brs = items.filter(r => r.type !== 'clr');
  const months = brs.flatMap(r => (Array.isArray(r.m.mons) ? r.m.mons : []));
  const cnt = s => months.filter(x => x.s === s).length;
  const waiting = brs.reduce((a, r) => a + (Number(r.m.wait) || 0), 0);
  const used = rows.reduce((a, r) => a + (Number(r.bytes) || 0), 0);
  const archCount = rows.filter(r => (!pick || r.owner === pick) && parseMeta(r.meta).arch).length;
  const owners = [...new Set(rows.map(r => r.owner))].sort((a, b) => String(names[a] || a).localeCompare(String(names[b] || b)));
  const stCls = m => (m.ok ? 's-on' : /exception/i.test(m.status || '') ? 's-wait' : /^Needs/.test(m.status || '') ? 's-off' : 's-wait');
  const pills = m => (Array.isArray(m.mons) && m.mons.length ? m.mons.map(x => `<span class="tag ${x.s === 'ok' ? 't-admin' : x.s === 'ex' ? 't-super_admin' : 't-user'}" title="${esc(monLabel(x.k) + ': ' + (x.s === 'ok' ? 'Completed' : x.s === 'ex' ? 'Completed with exceptions' : 'In progress'))}">${esc(monLabel(x.k))}</span>`).join('') : '<span class="none">No full month yet</span>');
  const body = items.map(r => {
    const m = r.m, isB = r.type !== 'clr';
    return `<tr><td><b>${esc(names[r.owner] || r.owner)}</b><small class="num">Oracle no. ${esc(r.owner)}</small></td>
<td><b>${esc(m.name || 'Untitled reconciliation')}</b><small>${isB ? 'Bank reconciliation' : 'Ledger reconciliation'}${[m.bank, m.acct && 'No. ' + m.acct].filter(Boolean).map(x => ' · ' + esc(x)).join('')}</small>${m.arch ? `<small><span class="tag t-user">Archived</span> ${esc(m.arch.reason || '')}</small>` : ''}</td>
<td>${esc(m.span || '')}${isB ? `<div style="margin-top:4px">${pills(m)}</div>` : ''}</td>
<td><span class="${stCls(m)}">${esc(m.status || '')}</span></td>
<td class="num" style="text-align:right">${isB && m.diff != null ? `<span class="${m.diff ? 's-wait' : 's-on'}">${esc(naira(m.diff))}</span><small>${esc(monLabel(m.last))}</small>` : ''}</td>
<td class="num" style="text-align:right">${isB && m.wait != null ? (m.wait ? `<span class="s-wait">${Number(m.wait).toLocaleString()}</span>` : '<span class="s-on">None</span>') : ''}</td>
<td class="num">${esc(when(r.updated_at))}<small>${esc(mb(Number(r.bytes) || 0))}</small></td></tr>`;
  }).join('');
  const card = (n, t, cl) => `<div><b class="${cl}" style="font-size:24px;display:block">${Number(n).toLocaleString()}</b>${t}</div>`;
  const storage = dbBytes ? `The database is using ${mb(dbBytes)} of about ${mb(FREE_PLAN_BYTES)} on the free plan (${Math.round(dbBytes / FREE_PLAN_BYTES * 100)}%).`
    : `Saved reconciliations take ${mb(used)}. The free plan holds about ${mb(FREE_PLAN_BYTES)} in all.`;
  return shell('Reconciliations', who, `<h1>All reconciliations</h1>
<p class="lead">Every officer's saved reconciliations, newest first. ${storage}</p>
<form class="card" method="get" action="/reconciliations" style="display:flex;gap:12px;align-items:end;flex-wrap:wrap;padding:16px 20px">
<div style="flex:1 1 240px"><label for="fo">Officer</label><select id="fo" name="o" onchange="this.form.submit()"><option value="">All officers</option>${owners.map(o => `<option value="${esc(o)}"${o === pick ? ' selected' : ''}>${esc((names[o] || o) + ' · ' + o)}</option>`).join('')}</select></div>
<label style="display:flex;gap:8px;align-items:center;font-weight:600;margin:0 0 12px"><input type="checkbox" name="arch" value="1" style="width:auto;min-height:0" onchange="this.form.submit()"${showArch ? ' checked' : ''}> Include archived (${archCount})</label>
<noscript><button class="btn q" type="submit">Show</button></noscript></form>
<div class="roles" style="grid-template-columns:repeat(4,minmax(0,1fr))">${card(cnt('ok'), 'Months completed', 's-on')}${card(cnt('ex'), 'Completed with exceptions', 's-wait')}${card(cnt('ip'), 'Months in progress', 's-wait')}${card(waiting, 'Items waiting for a decision', 's-off')}</div>
<section class="card"><h2>${items.length} reconciliation${items.length === 1 ? '' : 's'}</h2><p class="sub">Figures are as each officer last saved them. Amounts are the latest month's difference.</p>
${items.length ? `<div class="tw"><table><thead><tr><th>Officer</th><th>Account</th><th>Periods and months</th><th>Status</th><th style="text-align:right">Latest difference</th><th style="text-align:right">Waiting</th><th>Last saved</th></tr></thead><tbody>${body}</tbody></table></div>` : '<p class="none">Nothing saved yet. Reconciliations appear here once officers have opened the suite after this update.</p>'}</section>`);
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...NOSTORE } });
const wantsPage = request => request.method === 'GET' && (request.headers.get('accept') || '').includes('text/html');
// Forms on this site only: a page on another site cannot post to it in an officer's name
function crossSite(request, url) {
  const o = request.headers.get('origin');
  if (o && o !== 'null' && o !== url.origin) return true;
  const s = request.headers.get('sec-fetch-site');
  return !!(s && s !== 'same-origin' && s !== 'none');
}

export default async function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  // The page that makes emergency-access entries works in the browser and holds no secrets
  if (path === '/setup-user' || path === '/setup-user.html' || path === '/favicon.ico' || path === '/robots.txt') return next();

  const cfg = settings();
  if (!cfg) return notConfigured();
  if (request.method !== 'GET' && request.method !== 'HEAD' && crossSite(request, url)) return new Response('Request refused', { status: 403, headers: NOSTORE });

  try {
    return await route(cfg, request, url, path);
  } catch (e) {
    console.error('brs-auth', e && e.message);
    if (!path.startsWith('/api/') && (wantsPage(request) || request.method === 'POST')) return unavailable();
    return json({ error: 'unavailable' }, 503);
  }
}

async function route(cfg, request, url, path) {
  if (path === '/logout') {
    if (request.method !== 'POST') return Response.redirect(new URL('/login', url), 303);
    return new Response(null, { status: 303, headers: { Location: '/login?out=1', 'Set-Cookie': cookie('', 0), ...NOSTORE } });
  }

  if (path === '/login') {
    if (request.method === 'POST') {
      let f;
      try { f = await request.formData(); } catch { f = new FormData(); }
      const username = cleanOracle(f.get('username')); // the Oracle number
      const password = String(f.get('password') || '').slice(0, 256);
      const nextPath = safeNext(String(f.get('next') || '/'));
      const r = username && password ? await signIn(cfg, username, password) : { error: WRONG_MSG };
      if (!r.ok) {
        await new Promise(res => setTimeout(res, 800)); // slows repeated guessing
        return loginPage({ error: r.error, username, nextPath }, r.status || 401);
      }
      return new Response(null, { status: 303, headers: { Location: nextPath, 'Set-Cookie': cookie(await makeSession(cfg, r.username, r.kind, r.hash), HOURS * 3600), ...NOSTORE } });
    }
    let who = null;
    try { who = await readSession(cfg, request); } catch { who = null; }
    if (who) return Response.redirect(new URL(safeNext(url.searchParams.get('next') || '/'), url), 303);
    return loginPage({ info: url.searchParams.get('out') ? 'You have signed out.' : '', nextPath: safeNext(url.searchParams.get('next') || '/') });
  }

  const who = await readSession(cfg, request);

  if (path === '/auth/me') {
    if (!who) return json({ signedIn: false }, 401);
    return json({ signedIn: true, username: who.username, oracle: who.username, name: who.name, role: who.role, roleLabel: ROLES[who.role], canManageUsers: isAdmin(who), canSeeAll: who.role === 'super_admin', serverSave: !!cfg.db, mustChange: who.mustChange });
  }

  if (!who) {
    if (!wantsPage(request)) return new Response('Sign in required', { status: 401, headers: NOSTORE });
    const back = path === '/' ? '' : '?next=' + encodeURIComponent(url.pathname + url.search);
    return Response.redirect(new URL('/login' + back, url), 303);
  }

  if (path === '/account') {
    if (request.method === 'POST') {
      const r = await accountAction(cfg, who, await request.formData());
      if (r.done) {
        if (who.mustChange) return new Response(null, { status: 303, headers: { Location: '/', ...r.setCookie, ...NOSTORE } });
        return accountPage(cfg, { ...who, mustChange: false }, { ok: 'Your password has been changed. Other browsers where you were signed in have been signed out.' }, 200, r.setCookie);
      }
      return accountPage(cfg, who, r.flash, r.status || 200);
    }
    return accountPage(cfg, who);
  }

  // A temporary password must be replaced before anything else
  if (who.mustChange) {
    if (wantsPage(request)) return Response.redirect(new URL('/account', url), 303);
    return new Response('Choose your password first', { status: 403, headers: NOSTORE });
  }

  if (path === '/api/recon' || path.startsWith('/api/recon/')) return reconApi(cfg, who, request, url, path);

  if (path === '/reconciliations') {
    if (who.role !== 'super_admin') {
      return shell('Reconciliations', who, `<h1>All reconciliations</h1><p class="msg err" role="alert">${ic('alert')}<span>Only super admins can see every officer's reconciliations. Your own are on the <a href="/">home page</a>.</span></p>`, 403);
    }
    return dashboardPage(cfg, who, url);
  }

  if (path === '/users') {
    if (!isAdmin(who)) {
      return shell('Users', who, `<h1>Users</h1><p class="msg err" role="alert">${ic('alert')}<span>Only admins and super admins can manage users. Contact your system administrator if you need access.</span></p>`, 403);
    }
    if (request.method === 'POST') {
      if (!cfg.db) return usersPage(cfg, who, { error: 'The user database is not connected.' }, 400);
      const flash = await usersAction(cfg, who, await request.formData());
      return usersPage(cfg, who, flash, flash.error ? 400 : 200);
    }
    return usersPage(cfg, who);
  }

  return next();
}
