#!/usr/bin/env node
// Task 6B corrections: tests for findings F1 to F6 of the Task 6B independent review.
// Synthetic data only (task6a-data.js, account 0000000000). Each test drives the app through its own screens and
// functions in a headless browser, on the harness's temporary copy of index.html, and records expected and actual.
//
//   node task6b.js            all sections
//   node task6b.js --only F3  one section (F1 to F6)
//
// Writes results/task6b-results.json and .md; screenshots go to results/real/t6b/shots (Git-ignored).
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness');
const D = require('./task6a-data');

const args = process.argv.slice(2), only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const want = s => !only || only === s;
const RES = path.join(__dirname, 'results'), SHOTS = path.join(RES, 'real', 't6b', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const R = [];
const rec = (id, defect, expected, actual, pass, evidence) => {
  R.push({ id, defect, expected, actual: typeof actual === 'string' ? actual : JSON.stringify(actual), result: pass === true ? 'Pass' : pass === false ? 'Fail' : 'Not tested', evidence: evidence == null ? '' : typeof evidence === 'string' ? evidence : JSON.stringify(evidence).slice(0, 2000) });
  console.log((pass === true ? 'PASS' : pass === false ? 'FAIL' : 'N/T ').padEnd(5), id.padEnd(8), (typeof actual === 'string' ? actual : JSON.stringify(actual)).slice(0, 220));
};

// ---------- synthetic files
const fmt = n => (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const k = n => Math.round(n * 100);
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const jan = r => r[1] < '2026-02-01', febmar = r => r[1] >= '2026-02-01';
const dmy = date => { const [y, m, d] = date.split('-'); return `${d}/${m}/${y}`; };
// Bank statement CSV: optional lines above the table (account details), then debit, credit and running balance
function bankCSV(rows, ob, o = {}) {
  let bal = k(ob);
  const q = s => /[,"]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  const out = [...(o.pre || [])];
  out.push(o.noBal ? 'Trans Date,Value Date,Narration,Reference,Debit,Credit' : 'Trans Date,Value Date,Narration,Reference,Debit,Credit,Balance');
  for (const [, date, desc, ref, amt] of rows) {
    bal += k(amt);
    out.push([dmy(date), dmy(date), q(desc), q(ref), amt < 0 ? q(fmt(-amt)) : '', amt > 0 ? q(fmt(amt)) : '', ...(o.noBal ? [] : [q(fmt(bal / 100))])].join(','));
  }
  return out.join('\n');
}
const acctLine = no => [`Account Number:,${no}`];
// Bank statement as text (as read from a PDF): header lines, an opening balance line, then one line per transaction
function bankText(rows, ob, o = {}) {
  let bal = k(ob);
  const out = [...(o.pre || ['ZENITH BANK PLC', 'STATEMENT OF ACCOUNT'])];
  if (o.openLine !== undefined) out.push(o.openLine);
  out.push('Date Description Reference Debit Credit Balance');
  for (const [, date, desc, ref, amt] of rows) { bal += k(amt); out.push(`${dmy(date)} ${desc} ${ref} ${fmt(Math.abs(amt))} ${fmt(bal / 100)}`); }
  return out.join('\n');
}
// Oracle General Ledger text: account line, Begin Balance, lines, End Balance (each can be left out or spoilt)
function oracleText(rows, ob, o = {}) {
  const out = ['General Ledger', 'Ledger: LASG LEDGER', `Period: ${o.period || 'JAN-26 To MAR-26'}`, 'Currency: NGN', '100-22-31001-12345 MDA REVENUE COLLECTION ACCOUNT'];
  if (o.beginRaw) out.push(o.beginRaw); else if (!o.noBegin) out.push(`Begin Balance: ${fmt(ob)}`);
  let tot = k(ob), m0 = null;
  for (const [, date, desc, , amt] of rows) {
    const m = date.slice(0, 7);
    if (o.monthEnds && m0 && m !== m0 && o.monthEnds[m0] != null) out.push(`End Balance: ${fmt(o.monthEnds[m0])} ${MON[+m0.slice(5) - 1]}-${m0.slice(2, 4)}`);
    m0 = m; tot += k(amt);
    const [y, mm, d] = date.split('-');
    out.push(`${desc} ${d}-${MON[+mm - 1]}-${y.slice(2)} ${fmt(Math.abs(amt))}${amt < 0 ? ' CR' : ''}`);
  }
  if (o.endRaw) out.push(o.endRaw); else if (!o.noEnd) out.push(`End Balance: ${fmt((o.endOverride != null ? k(o.endOverride) : tot) / 100)}`);
  return out.join('\n');
}
const totOf = (rows, ob) => (k(ob) + rows.reduce((t, r) => t + k(r[4]), 0)) / 100;

(async () => {
  const app = await H.launch(), page = app.page;
  const ev = (f, a) => page.evaluate(f, a);
  const api = (fn, ...a) => page.evaluate(([fn, a]) => window.__BRS.api[fn](...a), [fn, a]);
  const render = () => ev(() => window.__BRS.render());
  const S = f => page.evaluate(`(()=>{const S=window.__BRS.S;return (${f})})()`);
  const status = async m => { await render(); return api('status', m); };
  const toastT = () => page.textContent('#toast');
  const go = p => ev(p => document.querySelector(`[data-page="${p}"]`).click(), p);
  const shot = async (name, pg, sel) => {
    if (pg) await go(pg);
    await page.waitForTimeout(150);
    if (sel) { const el = await page.$(sel); if (el) { await el.screenshot({ path: path.join(SHOTS, name) }); return; } }
    await page.screenshot({ path: path.join(SHOTS, name), fullPage: true });
  };
  async function fresh(acct) {
    await ev(() => { localStorage.clear(); indexedDB.deleteDatabase('recon'); });
    await page.reload(); await page.waitForFunction(() => !!window.__BRS);
    await page.click('#goBrs'); await page.waitForTimeout(120);
    await ev(() => { window.__BRS.S.officer = 'Test Officer A'; });
    if (acct) await setAcct(acct);
  }
  async function setAcct(no) { await ev(no => { const e = document.getElementById('iAcct'); e.value = no; e.dispatchEvent(new Event('change', { bubbles: true })); }, no); }
  // Opens the upload window, pastes the text, reads what the app shows, then presses a button (go = first or Replace,
  // add, none) after ticking the account confirmation when asked to (tick)
  async function imp(side, text, how = 'go', o = {}) {
    await ev(s => document.querySelector(s === 'bank' ? '#upBank' : '#upBook').click(), side);
    await page.waitForTimeout(60);
    await ev(t => { const p = document.getElementById('paste'); p.value = t; p.dispatchEvent(new Event('input', { bubbles: true })); }, text);
    await page.waitForTimeout(100);
    const prev = await page.textContent('#prev'), chk = await page.innerText('#impChk').catch(() => '');
    const btns = await ev(() => ({ go: !document.getElementById('impGo').disabled, add: !document.getElementById('impAdd').disabled && !document.getElementById('impAdd').hidden, tick: !!document.getElementById('acctOk') }));
    if (o.tick && btns.tick) { await page.check('#acctOk'); await page.waitForTimeout(60); }
    if (o.shot) { await ev(() => document.getElementById('impChk').scrollIntoView({ block: 'center' })); await shot(o.shot, null, '.dlg'); }
    let clicked = false;
    if (how !== 'none') clicked = await ev(b => { const e = document.querySelector(b); if (!e || e.disabled || e.hidden) return false; e.click(); return true; }, how === 'add' ? '#impAdd' : '#impGo');
    await page.waitForTimeout(200);
    const open = await ev(() => document.getElementById('ov').classList.contains('show'));
    const after = { chk: await page.innerText('#impChk').catch(() => ''), toast: await toastT(), open };
    if (open && !o.keepOpen) await ev(() => document.getElementById('ov').classList.remove('show'));
    return { prev, chk, btns, clicked, after };
  }
  const closeDlg = () => ev(() => document.getElementById('ov').classList.remove('show'));
  async function labels() {
    return ev(D => { const S = window.__BRS.S, used = new Set(), m = {}, k = n => Math.round(n * 100);
      const find = (arr, [lab, date, desc, , amt]) => { const x = arr.find(r => !used.has(r.id) && !r.bf && r.date === date && r.amt === k(amt) && r.desc === desc); if (x) { used.add(x.id); m[lab] = x.id; } };
      D.BANK.forEach(r => find(S.bank, r)); D.BOOK.forEach(r => find(S.book, r)); return m; }, { BANK: D.BANK, BOOK: D.BOOK });
  }
  // The officer confirms exactly the expected groups and classifies the open lines as in the dataset
  async function settle(L, extra = {}) {
    const key = a => [...a].map(id => Object.entries(L).find(([, v]) => v === id)?.[0]).sort().join('+');
    const wantG = new Set(D.GROUPS.map(g => [...g].sort().join('+')));
    for (let i = 0; i < 30; i++) {
      const ss = await api('suggestions'); let acted = false;
      for (const s of ss) {
        if (s.options) { const j = s.options.findIndex(o => wantG.has(key([...o.bank, ...o.book]))); if (j >= 0) { const r = await api('confirm', s.id, { option: j }); if (r.ok) { acted = true; break; } } }
        else if (wantG.has(key([...s.bank, ...s.book]))) { const r = await api('confirm', s.id, {}); if (r.ok) { acted = true; break; } }
      }
      if (!acted) break;
    }
    for (const [lab, c] of Object.entries({ ...D.CLS, ...extra })) if (L[lab]) { const ln = await S(`S.bank.concat(S.book).find(x=>x.id===${JSON.stringify(L[lab])})`); if (ln && !ln.g && ln.cls == null) await api('classify', L[lab], c, { reason: 'test' }); }
    await render();
  }
  const JANX = { l14: 1, l15: 2 };   // January only: the two items that clear in February are outstanding at 31 January
  // A January workspace with both files (account 0000000000 verified) and the officer's decisions
  async function janDone(o = {}) {
    await fresh('0000000000');
    await imp('book', oracleText(D.BOOK.filter(jan), D.OB, o.book));
    await imp('bank', bankCSV(D.BANK.filter(jan), D.OB, { pre: acctLine('0000000000'), ...(o.bank || {}) }));
    const L = await labels(); if (!o.noSettle) await settle(L, JANX); return L;
  }
  const fig = m => S(`(()=>{const R=window.__BRS.recon0('${m}');return{cashbook:R.lc,bank:R.actual,calc:R.calc,diff:R.diff,sch:R.sch.map(s=>s.tot)}})()`);
  const wbFind = (m, re) => ev(([m, re]) => { const v = c => c && typeof c === 'object' ? c.v : c, rx = new RegExp(re), o = [];
    for (const sh of window.__BRS.workbook(m, false)) for (const r of sh.rows || []) if (r && rx.test(String(v(r[0])) + '|' + String(v(r[1])))) o.push(r.map(v)); return o; }, [m, re]);
  const logOf = act => S(`(S.log||[]).filter(e=>e.act===${JSON.stringify(act)})`);
  const stLine = async () => { await go('statement'); return page.innerText('.stbox').catch(() => ''); };

  const jb = D.BANK.filter(jan), jl = D.BOOK.filter(jan);
  const csv = (rows, o = {}) => bankCSV(rows, D.OB, { pre: acctLine('0000000000'), ...o });
  const lockOf = m => S(`!!(S.lock&&S.lock['${m}'])`);
  const wrong = totOf(jl, D.OB) + 1178601;
  const replace = async (side, text, why) => {
    const r = await imp(side, text, 'go', { keepOpen: true });
    if (await ev(() => !!document.getElementById('replGo'))) await ev(w => { const e = document.getElementById('replWhy'); if (e && w) e.value = w; document.getElementById('replGo').click(); }, why);
    await page.waitForTimeout(300); await closeDlg(); return r;
  };
  const reopenUI = async (m, why) => { await go('statement'); await ev(m => document.querySelector(`[data-mon="${m}"]`)?.click(), m); await page.waitForTimeout(100);
    await ev(() => document.querySelector('[data-reopen]')?.click()); await page.waitForTimeout(100);
    await ev(w => { document.getElementById('ropWhy').value = w; document.querySelector('[data-ropgo]').click(); }, why); await page.waitForTimeout(200); };
  const home = async () => { await page.waitForTimeout(600); await ev(() => { location.hash = ''; }); await page.waitForTimeout(400); };
  const curWS = () => ev(() => JSON.parse(localStorage.getItem('recon-ws') || '{}').cur);
  const stored = id => ev(id => new Promise(ok => { const r = indexedDB.open('recon', 1); r.onsuccess = () => { const q = r.result.transaction('ws').objectStore('ws').get(id); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }; r.onerror = () => ok(null); }), id);
  const listEntry = id => ev(id => (JSON.parse(localStorage.getItem('recon-ws') || '{"list":[]}').list || []).find(w => w.id === id) || null, id);
  const statusText = async () => (await stLine()).replace(/\n/g, ' | ');

  // =====================================================================================================
  // F1: Start over is refused once a month is completed and protected
  if (want('F1')) {
    await janDone();
    const n0 = await S(`S.bank.length+S.book.length`), lg0 = await S(`(S.log||[]).length`);
    await go('statement');
    await ev(() => document.getElementById('reset').click()); await page.waitForTimeout(100);
    const t1 = await toastT(), label = await ev(() => document.getElementById('reset').textContent);
    await ev(() => document.getElementById('reset').click()); await page.waitForTimeout(300);
    const st = await S(`{n:S.bank.length+S.book.length,lock:Object.keys(S.lock||{}),log:(S.log||[]).length}`);
    rec('F1-1', 'F1', 'Start over on a reconciliation with a completed, protected month is refused with the reason; lines, protection and the decision log are kept', `toast "${t1}"; button still "${label}"; after a second click: lines ${st.n}/${n0}, protected ${JSON.stringify(st.lock)}, log entries ${st.log}/${lg0}`,
      /cannot be cleared/.test(t1) && /January 2026/.test(t1) && st.n === n0 && st.lock.includes('2026-01') && st.log === lg0, st);
    // Reopened months still count: the version history is part of the record
    await reopenUI('2026-01', 'review');
    await ev(() => document.getElementById('reset').click()); await page.waitForTimeout(100);
    const t2 = await toastT(), n2 = await S(`S.bank.length+S.book.length`);
    rec('F1-2', 'F1', 'Start over is still refused after the month is reopened (its completed version is kept in the history)', `toast "${t2}"; lines ${n2}`, /cannot be cleared/.test(t2) && n2 === n0, t2);
    // A reconciliation with no completed month can still be started over
    await janDone({ noSettle: true });
    const lk = await lockOf('2026-01');
    await go('statement');
    await ev(() => document.getElementById('reset').click()); await page.waitForTimeout(80);
    await ev(() => document.getElementById('reset').click()); await page.waitForTimeout(300);
    const n3 = await S(`S.bank.length+S.book.length`);
    rec('F1-3', 'F1', 'A reconciliation with no completed month can still be started over (two clicks)', `protected before ${lk}; lines after ${n3}`, !lk && n3 === 0, n3);
  }

  // =====================================================================================================
  // F2: Delete archives a reconciliation with completed months instead of removing it
  if (want('F2')) {
    await janDone(); await render();
    const id = await curWS(); await home();
    const ent0 = await listEntry(id);
    await ev(id => document.querySelector(`[data-del="${id}"]`).click(), id); await page.waitForTimeout(300);
    const form = await ev(() => !!document.querySelector('[data-arch]') && !!document.querySelector('[data-why]'));
    await shot('f2-archive-reason.png', null, '#wsBox');
    await ev(() => document.querySelector('[data-arch]').click()); await page.waitForTimeout(200);
    const t0 = await toastT(), still = !!(await listEntry(id)) && !(await listEntry(id)).arch;
    await ev(() => { document.querySelector('[data-why]').value = 'Duplicate reconciliation opened by mistake'; document.querySelector('[data-arch]').click(); }); await page.waitForTimeout(500);
    const ent = await listEntry(id), st = await stored(id), t1 = await toastT();
    const shownActive = await ev(id => !!document.querySelector(`#wsList [data-open="${id}"]`), id), shownArch = await ev(id => !!document.querySelector(`#wsArchList [data-rest="${id}"]`), id);
    const alog = st && (st.log || []).filter(e => e.act === 'archive');
    await ev(() => { document.getElementById('wsArch').open = true; });
    await shot('f2-archived.png', null, '#wsBox');
    rec('F2-1', 'F2', 'Delete on a reconciliation with a completed month asks for a reason and archives it: still stored with every line, protection and log entry, listed under Archived, the archiving recorded in its log', `flag in list: prot ${ent0 && ent0.prot}; reason form shown: ${form}; without a reason: "${t0}", unchanged ${still}; with a reason: "${t1}"; archived ${JSON.stringify(ent && ent.arch)}; stored lines ${st && st.bank.length + st.book.length}, protected ${st && JSON.stringify(Object.keys(st.lock || {}))}; log "${alog && alog.map(e => e.by + ': ' + e.note)}"; in active list ${shownActive}, in archive ${shownArch}`,
      form && /reason/.test(t0) && still && ent && ent.arch && ent.arch.reason === 'Duplicate reconciliation opened by mistake' && st && st.bank.length + st.book.length === 29 && st.lock && st.lock['2026-01'] && alog.length === 1 && !shownActive && shownArch, { ent, alog });
    // Restore, then open: everything is there
    await ev(id => document.querySelector(`[data-rest="${id}"]`).click(), id); await page.waitForTimeout(500);
    const ent2 = await listEntry(id), st2 = await stored(id);
    await ev(id => document.querySelector(`[data-open="${id}"]`).click(), id); await page.waitForTimeout(700);
    const q = await status('2026-01'), n = await S(`S.bank.length+S.book.length`);
    rec('F2-2', 'F2', 'An archived reconciliation can be restored and opened with its months, status and log intact; the restore is recorded', `archived flag after restore: ${!!(ent2 && ent2.arch)}; log ${JSON.stringify((st2.log || []).filter(e => /archive|restore/.test(e.act)).map(e => e.act))}; opened: ${n} lines, January ${q.status}, protected ${await lockOf('2026-01')}`,
      ent2 && !ent2.arch && (st2.log || []).some(e => e.act === 'restore') && n === 29 && q.status === 'Completed with Exceptions', q);
    // A reconciliation with no completed month is still deleted with two clicks
    await janDone({ noSettle: true }); await render();
    const id2 = await curWS(); await home();
    await ev(id => document.querySelector(`[data-del="${id}"]`).click(), id2); await page.waitForTimeout(300);
    const arm = await ev(id => document.querySelector(`[data-del="${id}"]`)?.textContent, id2);
    await ev(id => document.querySelector(`[data-del="${id}"]`).click(), id2); await page.waitForTimeout(500);
    rec('F2-3', 'F2', 'A reconciliation with no completed month is still deleted after the two-click confirmation', `first click: "${arm}"; after the second: in list ${!!(await listEntry(id2))}, stored ${!!(await stored(id2))}`, arm === 'Click again to delete' && !(await listEntry(id2)) && !(await stored(id2)), arm);
    // Delete permanently: from the archive, and straight from Delete on a reconciliation with completed months.
    // It asks first; cancelling keeps everything
    let dMsg = '', dNo = true; const onD = d => { dMsg = d.message(); dNo ? d.dismiss() : d.accept(); }; page.on('dialog', onD);
    await janDone(); await render();
    const idA = await curWS(); await home();
    await ev(id => { document.querySelector(`[data-del="${id}"]`).click(); }, idA); await page.waitForTimeout(400);
    await ev(() => { document.querySelector('[data-why]').value = 'Not in use'; document.querySelector('[data-arch]').click(); }); await page.waitForTimeout(500);
    await ev(id => { document.getElementById('wsArch').open = true; document.querySelector(`[data-delp="${id}"]`).click(); }, idA); await page.waitForTimeout(300);
    const kept = !!(await listEntry(idA)) && !!(await stored(idA)), m1 = dMsg;
    dNo = false; await ev(id => document.querySelector(`[data-delp="${id}"]`).click(), idA); await page.waitForTimeout(500);
    const gone = !(await listEntry(idA)) && !(await stored(idA));
    rec('F2-4', 'F2', 'An archived reconciliation can be deleted permanently after a confirmation that names it and its completed months; cancelling keeps it', `dialog "${m1.slice(0, 120)}"; kept after cancel ${kept}; removed after OK ${gone}`,
      /^Delete ".+" permanently\?/.test(m1) && /completed month/.test(m1) && /cannot be restored/.test(m1) && kept && gone, m1);
    await janDone(); await render();
    const id3 = await curWS(); await home();
    await ev(id => document.querySelector(`[data-del="${id}"]`).click(), id3); await page.waitForTimeout(400);
    const offer = await ev(id => !!document.querySelector(`[data-delp="${id}"]`) && !!document.querySelector('[data-arch]'), id3);
    await shot('f2-delete-options.png', null, '#wsBox');
    await ev(id => document.querySelector(`[data-delp="${id}"]`).click(), id3); await page.waitForTimeout(500);
    rec('F2-5', 'F2', 'Delete on a reconciliation with completed months offers Archive or Delete permanently; Delete permanently removes it', `both offered ${offer}; in list ${!!(await listEntry(id3))}, stored ${!!(await stored(id3))}`,
      offer && !(await listEntry(id3)) && !(await stored(id3)));
    page.off('dialog', onD);
  }

  // =====================================================================================================
  // F3: a completed month shows problems that arrive later
  if (want('F3')) {
    await janDone();
    await replace('bank', csv(jb, { noBal: true }), 'Bank sent the statement without balances');
    let q = await status('2026-01'), lk = await lockOf('2026-01'), line = await statusText();
    await shot('f3-protected-issue.png', 'statement', '.stbox');
    rec('F3-1', 'F3', 'Replacing a completed month\'s statement with a copy that has no opening balance: the month shows In Progress, names the problem and says it appeared after completion; the completed version stays protected', `status ${q.status}; protected ${lk}; issues ${JSON.stringify(q.issues.map(i => i.t + ':' + i.st))}; statement "${line.slice(0, 400)}"`,
      q.status === 'In Progress' && lk && q.issues.some(i => i.t === 'open' && i.side === 'bank') && /Since this month was completed/.test(line) && /opening balance not supplied/.test(line), q.issues);
    await replace('bank', csv(jb), 'Full statement received');
    q = await status('2026-01'); lk = await lockOf('2026-01');
    rec('F3-2', 'F3', 'Putting the file right returns the month to the status it was completed with, still protected', `status ${q.status}; protected ${lk}; issues ${q.issues.length}`, q.status === 'Completed with Exceptions' && lk && !q.issues.length, q);
    await replace('book', oracleText(jl, D.OB, { endOverride: wrong }), 'Reissued report');
    q = await status('2026-01');
    rec('F3-3', 'F3', 'Replacing a completed month\'s Oracle report with one that does not tie to its End Balance: the month shows In Progress with the failed check', `status ${q.status}; issues ${JSON.stringify(q.issues.map(i => i.st))}`, q.status === 'In Progress' && q.issues.some(i => i.t === 'ledger' && i.st === 'mismatch'), q.issues);
    const wb = await wbFind('2026-01', 'Status|Not reconciled');
    rec('F3-4', 'F3', 'The Excel file of that month says it is provisional and names the failed check', JSON.stringify(wb).slice(0, 500), wb.some(r => /PROVISIONAL: In Progress/.test(r[1])) && wb.some(r => /Not reconciled: Oracle report/.test(r[0])), wb);
  }

  // =====================================================================================================
  // F4: a corrected Oracle report added with Add replaces the failed check
  if (want('F4')) {
    await fresh('0000000000');
    await imp('book', oracleText(jl, D.OB, { endOverride: wrong }));
    await imp('bank', csv(jb));
    let L = await labels(); await settle(L, JANX);
    const q0 = await status('2026-01');
    const r = await imp('book', oracleText(jl, D.OB), 'add', { keepOpen: true });
    const pv = await page.textContent('#prev'); await closeDlg();
    const q1 = await status('2026-01'), ties = await S(`Object.values(S.codes)[0].ties.length`), lg = await logOf('oracle check');
    rec('F4-1', 'F4', 'A corrected Oracle report for the same period, added with Add after a failed End Balance check, replaces the failed check; the month can complete; the replacement is logged', `before ${q0.status} (${q0.issues.map(i => i.st)}); dialog "${pv}"; after ${q1.status}; checks kept ${ties}; log "${lg.map(e => e.note).join(' / ')}"`,
      q0.status === 'In Progress' && q1.status !== 'In Progress' && ties === 1 && lg.length === 1 && /had failed/.test(lg[0].note) && /agrees/.test(lg[0].note), { q1, lg });
    // A report added for January that does not tie, after January was completed: shown, not hidden behind the earlier check
    await janDone();
    await imp('book', oracleText(jl, D.OB, { endOverride: wrong }), 'add'); await render();
    const q2 = await status('2026-01'), lg2 = await logOf('oracle check');
    rec('F4-2', 'F4', 'A report for a completed month that does not tie, added with Add: it replaces the earlier check, and the month shows In Progress with the failure (not hidden)', `status ${q2.status}; issues ${JSON.stringify(q2.issues.map(i => i.st))}; log "${lg2.map(e => e.note).join(' / ')}"`,
      q2.status === 'In Progress' && q2.issues.some(i => i.st === 'mismatch') && /does not agree/.test((lg2[0] || {}).note || ''), q2);
    // A report for a later period does not replace January's check
    await fresh('0000000000');
    await imp('book', oracleText(jl, D.OB)); await imp('bank', csv(D.BANK));
    const feb = D.BOOK.filter(r => r[1] >= '2026-02-01' && r[1] < '2026-03-01');
    await imp('book', oracleText(feb, totOf(jl, D.OB), { period: 'FEB-26' }), 'add');
    const t3 = await S(`Object.values(S.codes)[0].ties.map(t=>t.from+'..'+t.to)`);
    rec('F4-3', 'F4', 'A report added for another period keeps the earlier period\'s check beside its own', JSON.stringify(t3), t3.length === 2, t3);

    // Task 6B.1 V-F4-6: the first report misreads one receipt (30,000 for 33,000), so its check fails. A corrected report
    // added with Add ties on its own, but Add keeps the misread line beside the right one. Even after the officer puts
    // the extra line in a schedule, the month must not complete while the cashbook lines differ from the report.
    const bad = jl.map(r => r[0] === 'l03' ? [r[0], r[1], r[2], r[3], 30000] : r), misread = async () => {
      await fresh('0000000000');
      await imp('book', oracleText(bad, D.OB, { endOverride: totOf(jl, D.OB) })); await imp('bank', csv(jb));
      const L = await labels(); await settle(L, JANX); };
    await misread();
    await imp('book', oracleText(jl, D.OB), 'add'); await render();
    L = await labels(); await settle(L, JANX);
    const open = (await api('unclassified') || []).map(o => o.id || o).filter(Boolean);
    for (const id of open) await api('classify', id, 2, { reason: 'lodgement not yet credited' });
    const q4 = await status('2026-01'), lk4 = await S(`!!(S.lock&&S.lock['2026-01'])`), lc4 = await S(`window.__BRS.recon0('2026-01').lc`), lg4 = await logOf('oracle check');
    const held = q4.issues.find(i => i.st === 'held');
    rec('F4-4', 'F4', 'A corrected report added with Add while a misread line from the first upload stays in the cashbook: the check is not cleared, the month stays In Progress and unprotected even after the extra line is classified, and the reason (lines held differ from the report) is shown and logged',
      `status ${q4.status}; protected ${lk4}; classified ${open.length}; cashbook ${lc4 / 100} vs End Balance ${totOf(jl, D.OB)}; issue "${held ? held.msg.slice(0, 220) : 'none'}"; log "${lg4.map(e => e.note).join(' / ').slice(0, 300)}"`,
      q4.status === 'In Progress' && !lk4 && !!held && /Replace/.test(held.msg) && lg4.length === 1 && /do not match/.test(lg4[0].note), { q4, lg4 });
    // Put right with Replace: the lines held are the report's lines, so the month can complete
    await replace('book', oracleText(jl, D.OB), 'Corrected report replaces the misread one'); await render();
    L = await labels(); await settle(L, JANX);
    const q5 = await status('2026-01'), lc5 = await S(`window.__BRS.recon0('2026-01').lc`), n5 = await S(`S.book.filter(x=>!x.bf).length`);
    rec('F4-5', 'F4', 'After the Add of F4-4, replacing the cashbook with the corrected report clears the issue: the cashbook agrees with the End Balance and the month completes',
      `status ${q5.status}; cashbook ${lc5 / 100}; lines ${n5} (report ${jl.length}); issues ${JSON.stringify(q5.issues.map(i => i.st))}`,
      q5.status !== 'In Progress' && lc5 === k(totOf(jl, D.OB)) && n5 === jl.length, q5);
    // The same correction made with Replace straight away completes, as before
    await misread();
    await replace('book', oracleText(jl, D.OB), 'Corrected report'); await render();
    L = await labels(); await settle(L, JANX);
    const q6 = await status('2026-01'), lc6 = await S(`window.__BRS.recon0('2026-01').lc`);
    rec('F4-6', 'F4', 'The misread report corrected with Replace: the cashbook agrees with the End Balance and the month completes', `status ${q6.status}; cashbook ${lc6 / 100}`,
      q6.status !== 'In Progress' && lc6 === k(totOf(jl, D.OB)), q6);
  }

  // =====================================================================================================
  // F5: changing the account number checks the uploaded statements again
  if (want('F5')) {
    await janDone();
    await setAcct('1111111111'); await render();
    let a = await S(`S.bacct.map(x=>x.st)`), q = await status('2026-01'), lg = await logOf('account number');
    await go('files'); const bn = await page.innerText('#bnChk');
    await shot('f5-mismatch-files.png', 'files', '[data-drop="bank"]');
    rec('F5-1', 'F5', 'Account number changed after the statement was verified: the statement is checked again and shown as a mismatch; January (completed) shows In Progress with the problem; the log says what the re-check found', `recorded ${JSON.stringify(a)}; January ${q.status}, issues ${JSON.stringify(q.issues.map(i => i.t + ':' + i.st))}; Files page: "${bn.split('\n').find(t => /account/.test(t))}"; log "${lg.map(e => e.note).join(' / ')}"`,
      a[0] === 'mismatch' && q.status === 'In Progress' && q.issues.some(i => i.t === 'account') && /is for account 0000000000/.test(bn) && !/verified against/.test(bn) && /mismatch/.test((lg[0] || {}).note || ''), { a, q });
    await setAcct('0000000000'); await render();
    a = await S(`S.bacct.map(x=>x.st)`); q = await status('2026-01');
    rec('F5-2', 'F5', 'Correcting the account number back: verified again; January returns to its completed status', `recorded ${JSON.stringify(a)}; January ${q.status}`, a[0] === 'verified' && q.status === 'Completed with Exceptions', a);
    // A statement confirmed by the officer (no number on it) must be confirmed again for a new account
    await fresh('0000000000');
    await imp('book', oracleText(jl, D.OB));
    await imp('bank', bankCSV(jb, D.OB), 'go', { tick: true });
    await setAcct('2222222222'); await render();
    a = await S(`S.bacct.map(x=>x.st)`); q = await status('2026-01');
    await go('files'); const bn2 = await page.innerText('#bnChk');
    rec('F5-3', 'F5', 'A statement the officer confirmed for the earlier account (no number on it) must be confirmed again after the account number changes; completion blocked until then', `recorded ${JSON.stringify(a)}; issues ${JSON.stringify(q.issues.map(i => i.t + ':' + i.st))}; Files page: "${bn2.split('\n').find(t => /confirm/.test(t))}"`,
      a[0] === 'stale' && q.issues.some(i => i.t === 'account' && i.st === 'stale') && /confirm it for the new account/.test(bn2), a);
  }

  // =====================================================================================================
  // F6: Excel says when an opening balance is not supplied
  if (want('F6')) {
    await fresh('0000000000');
    await imp('book', oracleText(jl, D.OB)); await imp('bank', csv(jb, { noBal: true }));
    let L = await labels(); await settle(L, JANX);
    let wb = await wbFind('2026-01', 'Balance|Difference|Status|Not reconciled|worked out');
    const fig = r => (wb.find(x => r.test(x[0])) || [])[2];
    rec('F6-1', 'F6', 'Bank statement opening balance not supplied: the Excel BRS sheet shows the statement balance check and the difference as not available, and names the missing opening; no figure built on zero', JSON.stringify(wb).slice(0, 700),
      /Not available: bank statement opening balance/.test(fig(/Balance on the bank statement/)) && /Not available/.test(fig(/^Difference/)) && wb.some(r => /Not reconciled: Bank statement opening balance not supplied/.test(r[0])) && !wb.some(r => r[2] === 149700 || r[2] === -1000000), wb);
    await shot('f6-excel-rows.png', 'statement', '.stbox');
    await janDone({ book: { noBegin: true }, noSettle: true });
    L = await labels(); await settle(L, JANX);
    wb = await wbFind('2026-01', 'Balance|Difference|Status|Not reconciled|worked out');
    rec('F6-2', 'F6', 'Cashbook opening balance not supplied: the Excel BRS sheet says the cashbook balance is worked out from a zero opening, shows the difference as not available, and names the missing opening', JSON.stringify(wb).slice(0, 700),
      wb.some(r => /worked out from a cashbook opening balance of zero/.test(r[0])) && /Not available: cashbook opening balance/.test((wb.find(x => /^Difference/.test(x[0])) || [])[2]) && wb.some(r => /Not reconciled: Cashbook opening balance/.test(r[0])), wb);
    await janDone();
    wb = await wbFind('2026-01', 'Balance|Difference|Status|Not reconciled|worked out');
    rec('F6-3', 'F6', 'With both openings supplied the Excel BRS sheet is as before: figures, no "Not available" and no "Not reconciled" rows', JSON.stringify(wb).slice(0, 500),
      (wb.find(x => /Balance on the bank statement/.test(x[0])) || [])[2] === 1149700 && (wb.find(x => /^Difference/.test(x[0])) || [])[2] === 0 && !wb.some(r => /Not available|Not reconciled/.test(r.join(' '))), wb);
  }

  const errs = app.errors.slice();
  rec('ERR', 'All', 'No page errors during the run', errs.length ? errs.slice(0, 5).join(' | ') : 'none', !errs.length, errs);
  await app.close();

  // ---------- results
  const DEF = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'];
  const tally = d => ({ pass: R.filter(r => (!d || r.defect === d) && r.result === 'Pass').length, fail: R.filter(r => (!d || r.defect === d) && r.result === 'Fail').length, nt: R.filter(r => (!d || r.defect === d) && r.result === 'Not tested').length });
  const info = H.appInfo();
  const out = { generated: new Date().toISOString(), app: info, only: only || 'all', tally: tally(), byDefect: Object.fromEntries(DEF.map(d => [d, tally(d)])), results: R };
  const tag = only ? '-' + only : '';
  fs.writeFileSync(path.join(RES, `task6b-results${tag}.json`), JSON.stringify(out, null, 1));
  const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const md = [`# Task 6B corrections: tests`, '', `Generated ${out.generated} on index.html ${info.commit}${info.indexHtmlEdited ? ' (with uncommitted edits)' : ''}, sha256 \`${info.sha256.slice(0, 16)}\`. Synthetic data only.`, '',
    `| Finding | Passed | Failed | Not tested |`, `|---|---:|---:|---:|`, ...Object.entries(out.byDefect).map(([d, t]) => `| ${d} | ${t.pass} | ${t.fail} | ${t.nt} |`), `| Total | ${out.tally.pass} | ${out.tally.fail} | ${out.tally.nt} |`, '',
    `| ID | Finding | Expected | Actual | Result |`, `|---|---|---|---|---|`, ...R.map(r => `| ${r.id} | ${r.defect} | ${esc(r.expected)} | ${esc(r.actual).slice(0, 900)} | ${r.result} |`)].join('\n');
  fs.writeFileSync(path.join(RES, `task6b-results${tag}.md`), md + '\n');
  console.log(`\n${out.tally.pass} passed, ${out.tally.fail} failed, ${out.tally.nt} not tested`);
  process.exitCode = out.tally.fail ? 1 : 0;
})().catch(e => { console.error(e); process.exit(2); });
