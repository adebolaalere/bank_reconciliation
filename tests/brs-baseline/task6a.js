#!/usr/bin/env node
// Task 6A: tests for the Critical and High defects of the Task 6 report (C1, C2, H1, H2, H3, H4).
// Synthetic data only (task6a-data.js, account 0000000000). Each test drives the app through its own screens and
// functions in a headless browser, on the harness's temporary copy of index.html, and records expected and actual.
//
//   node task6a.js            all sections
//   node task6a.js --only C1  one section (C1, C2, H1, H2, H3, H4, REG)
//
// Writes results/task6a-results.json and .md; screenshots go to results/real/t6a/shots (Git-ignored).
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness');
const D = require('./task6a-data');

const args = process.argv.slice(2), only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const want = s => !only || only === s;
const RES = path.join(__dirname, 'results'), SHOTS = path.join(RES, 'real', 't6a', 'shots');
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

  // =====================================================================================================
  // H4: the bank statement's account number
  if (want('H4')) {
    const jb = D.BANK.filter(jan), jl = D.BOOK.filter(jan);
    const prep = async acct => { await fresh(acct); await imp('book', oracleText(jl, D.OB)); };
    let r;
    await prep('0000000000');
    r = await imp('bank', bankCSV(jb, D.OB, { pre: acctLine('0000000000') }));
    let st = await S(`{n:S.bank.length,acct:S.bacct,log:(S.log||[]).filter(e=>e.act==='account check').map(e=>e.note)}`);
    rec('H4-1', 'H4', 'Exact account number match: accepted and shown as verified; recorded in the decision log', `dialog: "${r.chk.split('\n').find(t => /Account number/.test(t))}"; ${st.n} lines imported; recorded ${st.acct && st.acct[0].st}; log: "${st.log[0]}"`, r.clicked && st.n === jb.length && st.acct[0].st === 'verified' && /verified/.test(st.log[0] || ''), st);
    await go('files'); const bn1 = await page.innerText('#bnChk');
    await shot('h4-verified-files.png', 'files', '[data-drop="bank"]');

    await prep('0000000000');
    r = await imp('bank', bankCSV(jb, D.OB, { pre: acctLine('9999999999') }), 'go', { shot: 'h4-mismatch-dialog.png' });
    st = await S(`{n:S.bank.length}`);
    rec('H4-2', 'H4', 'Different account number: the import is blocked and the mismatch named', `dialog: "${r.chk.split('\n').find(t => /Not accepted/.test(t)) || r.chk}"; Use/Add enabled: ${r.btns.go}/${r.btns.add}; lines imported: ${st.n}`, !r.btns.go && !r.btns.add && st.n === 0 && /9999999999/.test(r.chk) && /0000000000/.test(r.chk), r);

    await prep('0000000000');
    r = await imp('bank', bankCSV(jb, D.OB, { pre: ['Account No.:,000-000 0000'] }));
    st = await S(`{n:S.bank.length,acct:S.bacct}`);
    rec('H4-3', 'H4', 'Account number printed with spaces or hyphens (000-000 0000): compared as digits and verified', `${st.acct && st.acct[0].st}; ${st.n} lines imported`, st.n === jb.length && st.acct[0].st === 'verified', st);
    await prep('000 000-0000');
    r = await imp('bank', bankCSV(jb, D.OB, { pre: acctLine('0000000000') }));
    st = await S(`{n:S.bank.length,acct:S.bacct}`);
    rec('H4-3b', 'H4', 'Reconciliation account typed with spaces and a hyphen: verified against the statement', `${st.acct && st.acct[0].st}; ${st.n} lines imported`, st.n === jb.length && st.acct[0].st === 'verified', st);

    await prep('0000000000');
    r = await imp('bank', bankCSV(jb, D.OB), 'go', { keepOpen: true });
    const blockedNoTick = !r.btns.go && r.btns.tick && !r.clicked;
    await page.check('#acctOk'); await page.waitForTimeout(60);
    await ev(() => document.getElementById('impChk').scrollIntoView({ block: 'center' }));
    await shot('h4-confirm-dialog.png', null, '.dlg');
    const can = await ev(() => !document.getElementById('impGo').disabled);
    await ev(() => document.getElementById('impGo').click()); await page.waitForTimeout(200);
    st = await S(`{n:S.bank.length,acct:S.bacct,log:(S.log||[]).filter(e=>e.act==='account check').map(e=>e.by+': '+e.note)}`);
    await go('files'); const bn4 = await page.innerText('#bnChk');
    rec('H4-4', 'H4', 'Missing account number: stated as not verified; import only after the officer confirms; the confirmation is logged and never shown as verified', `dialog: "${r.chk.split('\n').find(t => /does not show/.test(t))}"; blocked before ticking: ${blockedNoTick}; enabled after ticking: ${can}; recorded "${st.acct && st.acct[0].st}"; log: "${st.log[0]}"; Files page: "${bn4.split('\n').find(t => /account/i.test(t))}"`,
      blockedNoTick && can && st.n === jb.length && st.acct[0].st === 'confirmed' && /not verified/.test(st.log[0]) && /Test Officer A/.test(st.log[0]) && /not verified/.test(bn4) && !/verified against/.test(bn4), st);
    await closeDlg();

    await prep('0000000000');
    r = await imp('bank', bankCSV(jb, D.OB, { pre: ['Account Number:,******0000'] }), 'go', { tick: true });
    st = await S(`{n:S.bank.length,acct:S.bacct,log:(S.log||[]).filter(e=>e.act==='account check').map(e=>e.note)}`);
    rec('H4-5', 'H4', 'Unreadable (masked) account number: stated as could not be read, not verified; import only after confirmation, which is logged', `dialog: "${r.chk.split('\n').find(t => /could not be read/.test(t))}"; Use enabled before ticking: ${r.btns.go}; after ticking imported ${st.n}; recorded "${st.acct && st.acct[0].st}"; log: "${st.log[0]}"`,
      !r.btns.go && /could not be read/.test(r.chk) && st.n === jb.length && st.acct[0].st === 'confirmed' && /could not be read/.test(st.log[0]), st);

    await prep('0000000000');
    r = await imp('bank', bankCSV(jb, D.OB, { pre: ['Account Name:,MINISTRY OF WORKS CAPITAL ACCOUNT', 'Account Number:,1234567890'] }));
    st = await S(`{n:S.bank.length}`);
    rec('H4-6', 'H4', 'Statement belonging to a different MDA bank account: blocked', `Use/Add enabled: ${r.btns.go}/${r.btns.add}; lines imported: ${st.n}; dialog names 1234567890: ${/1234567890/.test(r.chk)}`, !r.btns.go && !r.btns.add && st.n === 0 && /1234567890/.test(r.chk), r.chk);

    await prep('0000000000');
    r = await imp('bank', bankText(jb, D.OB, { pre: ['ZENITH BANK PLC', 'Account Name: MDA REVENUE COLLECTION ACCOUNT', 'Account No: 0000000000'], openLine: `Opening Balance ${fmt(D.OB)}` }));
    st = await S(`{n:S.bank.length,acct:S.bacct}`);
    rec('H4-7', 'H4', 'Text (PDF) statement with the account number: verified', `${st.acct && st.acct[0].st}; ${st.n} lines`, st.n === jb.length && st.acct[0].st === 'verified', st);
    await prep('0000000000');
    r = await imp('bank', bankText(jb, D.OB, { pre: ['Account Name: MINISTRY OF WORKS', 'Account No: 1234567890'], openLine: `Opening Balance ${fmt(D.OB)}` }));
    st = await S(`{n:S.bank.length}`);
    rec('H4-7b', 'H4', 'Text (PDF) statement for another account: blocked', `Use enabled: ${r.btns.go}; lines imported ${st.n}`, !r.btns.go && st.n === 0, r.chk);

    await prep('');
    r = await imp('bank', bankCSV(jb, D.OB, { pre: acctLine('0000000000') }));
    st = await S(`{n:S.bank.length,acct:S.bacct,info:S.info.acct,log:(S.log||[]).filter(e=>e.act==='account check').map(e=>e.note)}`);
    rec('H4-8', 'H4', 'No account number entered yet: the statement\'s number is used and recorded as read from the statement (not as verified)', `recorded "${st.acct && st.acct[0].st}", reconciliation account now ${st.info}; log: "${st.log[0]}"`, st.acct[0].st === 'set' && st.info === '0000000000' && !/verified/.test(st.log[0]), st);
    // A later statement for another account is then refused
    r = await imp('bank', bankCSV(D.BANK.filter(febmar), D.OB, { pre: acctLine('9999999999') }), 'add');
    st = await S(`{n:S.bank.length}`);
    rec('H4-9', 'H4', 'A further statement (Add) for another account is blocked too', `Add enabled: ${r.btns.add}; bank lines ${st.n} (was ${jb.length})`, !r.btns.add && st.n === jb.length, r.chk);
    // Changing the reconciliation's account number after statements are in is recorded
    await setAcct('1111111111');
    const lg = await logOf('account number');
    rec('H4-10', 'H4', 'Changing the reconciliation\'s account number after a statement is uploaded is recorded in the decision log', `log: ${lg.map(e => e.from + ' → ' + e.to).join('; ')}`, lg.length === 1 && lg[0].to === '1111111111', lg);
  }

  // =====================================================================================================
  // C1: opening balances
  if (want('C1')) {
    const jb = D.BANK.filter(jan), jl = D.BOOK.filter(jan);
    // Both missing: the Task 6 V5 case
    let L = await janDone({ book: { noBegin: true }, bank: { noBal: true } });
    let q = await status('2026-01'), f = await fig('2026-01');
    const ln = await stLine();
    await shot('c1-both-missing-statement.png', 'statement', '.stbox');
    await go('files');
    const inp = await ev(() => ({ ob: [document.getElementById('ob').value, document.getElementById('ob').placeholder], lb: [...document.querySelectorAll('[data-lb]')].map(i => [i.value, i.placeholder]) }));
    const fchk = (await page.innerText('#bkChk')) + '\n' + (await page.innerText('#bnChk'));
    await shot('c1-both-missing-files.png', 'files', '.steps');
    rec('C1-1', 'C1', 'Neither file has an opening balance: not taken as zero; the month is not completed even though the difference is 0; both named', `status ${q.status} (Task 6: Completed with Exceptions); difference ${f.diff / 100}; checks openings ${q.checks.openings}; inputs show "${inp.ob[0]}" placeholder "${inp.ob[1]}" and "${inp.lb[0][0]}" placeholder "${inp.lb[0][1]}"`,
      q.status === 'In Progress' && f.diff === 0 && q.checks.openings === 2 && inp.ob[0] === '' && inp.ob[1] === 'Not supplied' && inp.lb[0][0] === '' && /Bank statement opening balance not supplied/.test(ln) && /Cashbook opening balance not supplied/.test(ln), { q, ln, fchk });
    rec('C1-2', 'C1', 'The officer is told exactly which opening balance is missing and what to do', `status line: "${ln.split(' · ').filter(t => /opening balance/i.test(t)).join(' | ').slice(0, 500)}"`, /Enter it under 2 · Bank statement/.test(ln) && /Enter it under 1 · Cashbook/.test(ln), ln);
    const wb = (await wbFind('2026-01', '^Status\\|'))[0];
    rec('C1-3', 'C1', 'Excel for that month is marked provisional, not completed', JSON.stringify(wb), wb && /PROVISIONAL: In Progress/.test(wb[1]), wb);
    // The officer enters both opening balances
    await go('files');
    await ev(() => { const e = document.getElementById('ob'); e.value = '1,000,000.00'; e.dispatchEvent(new Event('change', { bubbles: true })); });
    await ev(() => { const e = document.querySelector('[data-lb]'); e.value = '1,000,000.00'; e.dispatchEvent(new Event('change', { bubbles: true })); });
    q = await status('2026-01'); f = await fig('2026-01');
    const lg = await logOf('opening balance');
    rec('C1-4', 'C1', 'Entering both opening balances resolves the check; each entry is recorded with the officer; the statement is then right', `status ${q.status}; cashbook ${f.cashbook / 100}, bank ${f.bank / 100}, difference ${f.diff / 100}; log: ${lg.map(e => e.by + ': ' + e.lines + ' ' + e.note).join(' | ')}`,
      q.status === 'Completed with Exceptions' && f.cashbook === k(962345.67) && f.bank === k(1149700) && lg.length === 2 && lg.every(e => e.by === 'Test Officer A' && /was not supplied/.test(e.note)), lg);

    // Bank missing only
    await janDone({ bank: { noBal: true } });
    q = await status('2026-01');
    rec('C1-5', 'C1', 'Bank opening balance missing (Oracle Begin Balance present): completion blocked, bank named', `status ${q.status}; issues: ${q.issues.map(i => i.side + ' ' + i.st).join(', ')}`, q.status === 'In Progress' && q.issues.length === 1 && q.issues[0].side === 'bank' && q.issues[0].st === 'missing', q.issues);
    // Oracle Begin Balance missing only
    await janDone({ book: { noBegin: true } });
    q = await status('2026-01');
    rec('C1-6', 'C1', 'Oracle opening balance missing (bank opening present): completion blocked, cashbook named', `status ${q.status}; issues: ${q.issues.map(i => i.t + ' ' + (i.side || '') + ' ' + i.st).join(', ')}`, q.status === 'In Progress' && q.issues.some(i => i.side === 'book' && i.st === 'missing') && !q.issues.some(i => i.side === 'bank'), q.issues);
    // A genuine nil opening balance in both files
    const z = { book: oracleText(jl, 0), bank: bankCSV(jb, 0, { pre: acctLine('0000000000') }) };
    await fresh('0000000000'); await imp('book', z.book); await imp('bank', z.bank); L = await labels(); await settle(L, JANX);
    q = await status('2026-01'); f = await fig('2026-01');
    let sts = await S(`{ob:S.obSt,lb:Object.values(S.codes)[0].lbSt,obv:S.ob,lbv:Object.values(S.codes)[0].lb}`);
    rec('C1-7', 'C1', 'A genuine opening balance of 0.00 in both files is accepted as supplied', `bank ${sts.ob.st} ${sts.obv}, cashbook ${sts.lb.st} ${sts.lbv}; status ${q.status}; difference ${f.diff}`, sts.ob.st === 'file' && sts.lb.st === 'file' && sts.obv === 0 && sts.lbv === 0 && q.status === 'Completed with Exceptions', sts);
    // A nil opening balance entered by the officer when the files have none
    await fresh('0000000000'); await imp('book', oracleText(jl, 0, { noBegin: true })); await imp('bank', bankCSV(jb, 0, { pre: acctLine('0000000000'), noBal: true })); L = await labels(); await settle(L, JANX);
    const q0 = await status('2026-01');
    await go('files');
    await ev(() => { const e = document.getElementById('ob'); e.value = '0'; e.dispatchEvent(new Event('change', { bubbles: true })); });
    await ev(() => { const e = document.querySelector('[data-lb]'); e.value = '0.00'; e.dispatchEvent(new Event('change', { bubbles: true })); });
    q = await status('2026-01'); sts = await S(`{ob:S.obSt.st,lb:Object.values(S.codes)[0].lbSt.st}`);
    rec('C1-8', 'C1', 'Missing opening balances entered as 0.00 by the officer: accepted as entered (distinct from not supplied)', `before entering: ${q0.status}; after: bank ${sts.ob}, cashbook ${sts.lb}, status ${q.status}`, q0.status === 'In Progress' && sts.ob === 'entered' && sts.lb === 'entered' && q.status === 'Completed with Exceptions', sts);
    // Unreadable opening balances
    await fresh('0000000000');
    let r = await imp('book', oracleText(jl, D.OB, { beginRaw: 'Begin Balance: n/a' }));
    let r2 = await imp('bank', bankCSV(jb, D.OB, { pre: ['Account Number:,0000000000', 'Opening Balance:,n/a'], noBal: true }));
    sts = await S(`{ob:S.obSt,lb:Object.values(S.codes)[0].lbSt}`); q = await status('2026-01');
    rec('C1-9', 'C1', 'Opening balance lines that cannot be read are flagged as unreadable, not taken as zero, and block completion', `cashbook ${sts.lb.st}, bank ${sts.ob.st}; dialog: "${r.chk.split('\n')[0]}" / "${r2.chk.split('\n')[0]}"; status ${q.status}`,
      sts.lb.st === 'unreadable' && sts.ob.st === 'unreadable' && q.status === 'In Progress' && /could not be read/.test(r.chk) && /could not be read/.test(r2.chk), sts);
    // An opening balance line above a CSV table without a running balance is read from that line
    await fresh('0000000000'); await imp('book', oracleText(jl, D.OB));
    r = await imp('bank', bankCSV(jb, D.OB, { pre: ['Account Number:,0000000000', 'Opening Balance:,"1,000,000.00"'], noBal: true }));
    sts = await S(`{ob:S.obSt,v:S.ob}`);
    rec('C1-11', 'C1', 'A CSV statement with an opening balance line and no running balance: the opening is read from that line', `bank opening ${sts.ob.st} ${sts.v / 100}; dialog: "${r.chk.split('\n')[0]}"`, sts.ob.st === 'file' && sts.v === k(D.OB), sts);
    // A printed opening balance that does not agree with the statement's own running balance
    await fresh('0000000000'); await imp('book', oracleText(jl, D.OB));
    r = await imp('bank', bankText(jb, D.OB, { pre: ['Account No: 0000000000'], openLine: 'Opening Balance 900,000.00' }));
    sts = await S(`{ob:S.obSt,v:S.ob}`); L = await labels(); await settle(L, JANX); q = await status('2026-01');
    rec('C1-10', 'C1', 'An opening balance on the statement that does not agree with its running balance is unverified and blocks completion', `bank opening ${sts.ob.st} (${sts.v / 100}); dialog: "${r.chk.split('\n')[0]}"; status ${q.status}`, sts.ob.st === 'mismatch' && q.status === 'In Progress', { sts, chk: r.chk });
  }

  // =====================================================================================================
  // C2: the Oracle report against its End Balance
  if (want('C2')) {
    const jl = D.BOOK.filter(jan), tot = totOf(jl, D.OB);
    let L = await janDone(); let q = await status('2026-01');
    await go('files'); let bk = await page.innerText('#bkChk');
    rec('C2-1', 'C2', 'Lines agree exactly with the End Balance: shown as agreeing, with the calculation; the month completes', `Files page: "${bk.split('\n').find(t => /Begin Balance/.test(t))}"; status ${q.status}`, /agrees with the End Balance/.test(bk) && /debits/.test(bk) && q.status === 'Completed with Exceptions', bk);
    for (const [id, off, label] of [['C2-2', 0.01, '0.01'], ['C2-3', 1178601, '1,178,601.00']]) {
      await fresh('0000000000');
      const r = await imp('book', oracleText(jl, D.OB, { endOverride: tot + off }), 'go', id === 'C2-3' ? { shot: 'c2-mismatch-dialog.png' } : {});
      await imp('bank', bankCSV(D.BANK.filter(jan), D.OB, { pre: acctLine('0000000000') }));
      L = await labels(); await settle(L, JANX);
      q = await status('2026-01'); const f = await fig('2026-01'); const ln = await stLine();
      if (id === 'C2-3') await shot('c2-mismatch-statement.png', 'statement', '.stbox');
      rec(id, 'C2', `Lines differ from the End Balance by ${label}: calculated balance, reported End Balance and difference shown; a validation failure; completion blocked; figures not adjusted`,
        `dialog: "${r.chk.split('\n').find(t => /does not agree/.test(t)).slice(0, 330)}"; status ${q.status}; cashbook balance ${f.cashbook / 100} (lines unchanged)`,
        new RegExp(`Calculated: Begin Balance 1,000,000.00 \\+ debits [\\d,.]+ − credits [\\d,.]+ = 962,345.67\\. End Balance on the report: ${fmt(tot + off).replace(/\./g, '\\.')}\\. Difference: ${label.replace(/\./g, '\\.')}`).test(r.chk) && q.status === 'In Progress' && q.checks.ledger === 1 && f.cashbook === k(962345.67) && /does not agree with its End Balance/.test(ln) && /upload the full report again, or investigate/.test(ln), { chk: r.chk, q });
    }
    // Begin Balance missing: the check cannot run until the opening balance is supplied
    await fresh('0000000000');
    let r = await imp('book', oracleText(jl, D.OB, { noBegin: true }));
    await imp('bank', bankCSV(D.BANK.filter(jan), D.OB, { pre: acctLine('0000000000') }));
    L = await labels(); await settle(L, JANX); q = await status('2026-01');
    const before = q.issues.map(i => i.t + ':' + i.st);
    await go('files'); await ev(() => { const e = document.querySelector('[data-lb]'); e.value = '1,000,000.00'; e.dispatchEvent(new Event('change', { bubbles: true })); });
    q = await status('2026-01'); bk = await page.innerText('#bkChk');
    rec('C2-4', 'C2', 'Oracle Begin Balance missing: the report cannot be validated, completion blocked; once the officer enters the opening balance the check runs with it', `dialog: "${r.chk.split('\n').find(t => /no Begin Balance/.test(t)).slice(0, 160)}"; before entering: ${before.join(', ')}; after: status ${q.status}, Files page "${bk.split('\n').find(t => /End Balance/.test(t)).slice(0, 200)}"`,
      before.includes('open:missing') && before.includes('ledger:noBegin') && q.status === 'Completed with Exceptions' && /entered by the officer/.test(bk), { before, after: q });
    // End Balance missing, and unreadable
    for (const [id, o, word] of [['C2-5', { noEnd: true }, 'no End Balance'], ['C2-6', { endRaw: 'End Balance: ########' }, 'could not be read']]) {
      await fresh('0000000000');
      r = await imp('book', oracleText(jl, D.OB, o));
      await imp('bank', bankCSV(D.BANK.filter(jan), D.OB, { pre: acctLine('0000000000') }));
      L = await labels(); await settle(L, JANX); q = await status('2026-01');
      rec(id, 'C2', `Oracle End Balance ${o.noEnd ? 'missing' : 'unreadable'}: a visible validation failure that blocks completion`, `dialog: "${(r.chk.split('\n').find(t => t.includes(word)) || '').slice(0, 200)}"; status ${q.status}; issues ${q.issues.map(i => i.st).join(', ')}`, r.chk.includes(word) && q.status === 'In Progress' && q.checks.ledger === 1, q.issues);
    }
    // A per-month End Balance that disagrees, while the whole report ties
    const jf = D.BOOK.filter(r => r[1] < '2026-03-01');
    await fresh('0000000000');
    await imp('book', oracleText(jf, D.OB, { period: 'JAN-26 To FEB-26', monthEnds: { '2026-01': 962000 } }));
    await imp('bank', bankCSV(D.BANK.filter(r => r[1] < '2026-03-01'), D.OB, { pre: acctLine('0000000000') }));
    L = await labels(); await settle(L, {}); q = await status('2026-01'); const qf = await status('2026-02');
    rec('C2-7', 'C2', 'A month-end End Balance printed in the report that disagrees with the lines blocks that month only', `January ${q.status} (${q.issues.map(i => i.st).join(', ')}); February ${qf.status}, issues ${qf.issues.length}`, q.status === 'In Progress' && q.issues.some(i => i.st === 'month') && !qf.issues.length, { q, qf });
  }

  // =====================================================================================================
  // H1: replacing an uploaded file
  if (want('H1')) {
    const jb = D.BANK.filter(jan), jl = D.BOOK.filter(jan);
    const csv = rows => bankCSV(rows, D.OB, { pre: acctLine('0000000000') });
    const state = () => S(`{groups:Object.entries(S.groups).filter(([g,G])=>G.how==='manual'||G.st==='ok').map(([g])=>+g).sort((a,b)=>a-b),cls:S.bank.concat(S.book).filter(x=>x.cls!=null&&!x.bf).map(x=>x.id+':'+x.cls).sort(),lock:S.lock&&S.lock['2026-01']&&S.lock['2026-01'].fp,reopen:!!(S.reopen&&S.reopen['2026-01']),log:(S.log||[]).length}`);
    let L = await janDone();
    let s0 = await state(), q0 = await status('2026-01');
    // Same file again
    let r = await imp('bank', csv(jb), 'go', { keepOpen: true });
    const panel = r.after.chk;
    await shot('h1-identical-confirm.png', null, '.dlg');
    let s1 = await state();
    await ev(() => document.getElementById('replGo').click()); await page.waitForTimeout(250);
    let s2 = await state(), q2 = await status('2026-01'), lg = await logOf('replace file');
    rec('H1-1', 'H1', 'Replacing with an identical file: a warning with the impact first, nothing changed until confirmed; then every decision kept, the month unchanged, the replacement logged', `panel: "${panel.split('\n').filter(t => /identical|Confirmed matches|January/.test(t)).join(' | ')}"; before confirming nothing changed: ${JSON.stringify(s1.groups) === JSON.stringify(s0.groups) && s1.log === s0.log}; after: decided matches ${s0.groups.length} → ${s2.groups.length}, classifications ${s0.cls.length} → ${s2.cls.length}, January ${q0.status} → ${q2.status}, protection kept ${s2.lock === s0.lock}; log: "${(lg[0] || {}).note}"`,
      /14 lines are identical/.test(panel) && /Confirmed matches: (\d+) of \1 kept/.test(panel) && JSON.stringify(s2.groups) === JSON.stringify(s0.groups) && JSON.stringify(s2.cls) === JSON.stringify(s0.cls) && q2.status === q0.status && s2.lock === s0.lock && lg.length === 1, { panel, lg });
    // Changed file: cancel, then confirm without and with a reason
    const changed = jb.filter(x => x[0] !== 'b14').map(x => x[0] === 'b05' ? [x[0], x[1], x[2], x[3], -80500] : x);
    r = await imp('bank', csv(changed), 'go', { keepOpen: true });
    const p2 = r.after.chk;
    await shot('h1-changed-confirm.png', null, '.dlg');
    await ev(() => document.getElementById('replNo').click()); await page.waitForTimeout(100);
    const s3 = await state(); await closeDlg();
    rec('H1-2', 'H1', 'Replacing with a changed file: the warning names the affected decisions and months before anything happens; "Keep the current file" changes nothing', `panel: "${p2.replace(/\n/g, ' | ').slice(0, 1100)}"; after Keep: unchanged ${JSON.stringify(s3) === JSON.stringify(s2)}`,
      /12 lines are identical/.test(p2) && /2 lines are not in the new file/.test(p2) && /1 line is new/.test(p2) && /Classified items: 4 of 5 kept/.test(p2) && /January 2026: Completed with Exceptions → In Progress/.test(p2) && /completed and protected, and would change/.test(p2) && JSON.stringify(s3) === JSON.stringify(s2), p2);
    r = await imp('bank', csv(changed), 'go', { keepOpen: true });
    await ev(() => document.getElementById('replGo').click()); await page.waitForTimeout(200);
    const t1 = await toastT(), s4 = await state();
    await ev(() => { document.getElementById('replWhy').value = 'Bank sent a corrected statement'; document.getElementById('replGo').click(); }); await page.waitForTimeout(300);
    const s5 = await state(), q5 = await status('2026-01');
    const lr = await logOf('replace file'), lo = await logOf('reopen');
    const b05 = await S(`(()=>{const x=S.bank.find(r=>r.desc==='NIP TRF OUTWARD 88XY');const l=S.book.find(r=>/PV 7001/.test(r.desc));return{bg:x&&x.g,amt:x&&x.amt,lg:l&&l.g,b14:!!S.bank.find(r=>r.desc==='NIP TRF TO VENDOR LEVY REMIT')}})()`);
    rec('H1-3', 'H1', 'Confirming a replacement that changes a completed month needs a reason; it reopens the month explicitly; only the decisions on changed lines are undone; the log records the replacement, its consequences and the reopening', `without a reason: "${t1}" (nothing changed: ${JSON.stringify(s4) === JSON.stringify(s2)}); with a reason: decided matches ${s2.groups.length} → ${s5.groups.length}, classifications ${s2.cls.length} → ${s5.cls.length}, January ${q5.status}, reopened ${s5.reopen}; changed line b05 open: ${!b05.bg}, its cashbook pair l07 open: ${!b05.lg}; log: "${(lr[1] || {}).note}" reason "${(lr[1] || {}).reason}"; reopen: "${(lo[0] || {}).reason}"`,
      /Give the reason/.test(t1) && JSON.stringify(s4) === JSON.stringify(s2) && s5.groups.length === s2.groups.length && s5.cls.length === s2.cls.length - 1 && s5.reopen && q5.status === 'In Progress' && !b05.bg && !b05.lg && !b05.b14 && lr.length === 2 && /classified items kept 4 of 5/.test(lr[1].note) && /January 2026 Completed with Exceptions → In Progress/.test(lr[1].note) && lo.length === 1 && lo[0].reason === 'Bank sent a corrected statement', { lr, lo });
    // Cashbook replacement with the same report
    L = await janDone(); s0 = await state(); q0 = await status('2026-01');
    r = await imp('book', oracleText(jl, D.OB), 'go', { keepOpen: true });
    const p4 = r.after.chk;
    await ev(() => document.getElementById('replGo').click()); await page.waitForTimeout(250);
    s2 = await state(); q2 = await status('2026-01');
    rec('H1-4', 'H1', 'Replacing the Oracle cashbook with the same report keeps every decision and the month', `panel: "${p4.split('\n').find(t => /identical/.test(t))}"; decided matches ${s0.groups.length} → ${s2.groups.length}; classifications ${s0.cls.length} → ${s2.cls.length}; January ${q0.status} → ${q2.status}`,
      JSON.stringify(s2.groups) === JSON.stringify(s0.groups) && JSON.stringify(s2.cls) === JSON.stringify(s0.cls) && q2.status === q0.status && s2.lock === s0.lock, p4);
    // A month In Progress: replacement with a changed file needs no reason, and is still warned and logged
    L = await janDone({ noSettle: true }); s0 = await state();
    r = await imp('bank', csv(changed), 'go', { keepOpen: true });
    const p5 = r.after.chk;
    await ev(() => document.getElementById('replGo').click()); await page.waitForTimeout(250);
    lg = await logOf('replace file');
    rec('H1-5', 'H1', 'A month still In Progress: the replacement is warned and logged, with no reason required', `warning shown: ${/Replace the bank statement/.test(p5)}; reason required: ${/required/.test(p5)}; logged: ${lg.length}`, /Replace the bank statement/.test(p5) && !/required/.test(p5) && lg.length === 1, p5);
  }

  // =====================================================================================================
  // H2: completed months are protected
  if (want('H2')) {
    const L0 = await janDone();
    let q = await status('2026-01'), f0 = await fig('2026-01');
    const lock = await S(`S.lock&&S.lock['2026-01']`), lc = await logOf('month completed');
    const ln = await stLine();
    await shot('h2-protected-statement.png', 'statement', '.stbox');
    rec('H2-1', 'H2', 'A month that reaches Completed (with Exceptions) is protected at once, with a snapshot of its figures and schedules, and this is logged', `status ${q.status}; protected: ${!!lock} (version ${lock && lock.v}, snapshot calculated ${lock && lock.fig.calculated / 100}); status line: "${ln.slice(0, 160)}"; log: "${(lc[0] || {}).note}"`,
      !!lock && lock.v === 1 && lock.fig.calculated === f0.calc && lock.sch.length === 5 && /protected/.test(ln) && /Reopen this month/.test(ln) && lc.length === 1, lock && lock.fig);
    // February and March files are added: allowed, January unchanged
    await imp('book', oracleText(D.BOOK.filter(febmar), totOf(D.BOOK.filter(jan), D.OB), { period: 'FEB-26 To MAR-26' }), 'add');
    await imp('bank', bankCSV(D.BANK.filter(febmar), totOf(D.BANK.filter(jan), D.OB), { pre: acctLine('0000000000') }), 'add');
    let f1 = await fig('2026-01');
    const L = await labels();
    rec('H2-2', 'H2', 'Adding later months\' files leaves the protected month unchanged', `January before ${JSON.stringify(f0)}; after ${JSON.stringify(f1)}`, JSON.stringify(f0) === JSON.stringify(f1), f1);
    // In Progress months work normally; a February clearance of a January item is allowed and January stays as it was
    await settle(L, {});
    const qf = await status('2026-02'), qm = await status('2026-03'); f1 = await fig('2026-01');
    const l14 = await S(`(()=>{const x=S.book.find(r=>r.id===${JSON.stringify(L.l14)});return x.g})()`);
    rec('H2-3', 'H2', 'February and March are worked normally; confirming the February clearance of a January payment (b16/l14) is allowed and does not change January', `February ${qf.status}, March ${qm.status}; l14 matched: ${!!l14}; January unchanged: ${JSON.stringify(f0) === JSON.stringify(f1)}`, !!l14 && qf.status !== 'In Progress' && qm.status !== 'In Progress' && JSON.stringify(f0) === JSON.stringify(f1), { qf, qm });
    // Ordinary actions that would change January are refused (the Task 6 ST-lock case first)
    const before = await S(`JSON.stringify([S.groups,S.bank.map(x=>[x.id,x.g,x.cls]),S.book.map(x=>[x.id,x.g,x.cls]),(S.log||[]).length])`);
    let r = await api('classify', L.b14, 4, { reason: 'try' });
    await render(); f1 = await fig('2026-01');
    rec('H2-4', 'H2', 'Reclassifying a January item while working in March (Task 6 ST-lock) is refused, with the reason and the way to reopen', `"${r.why}"; January unchanged: ${JSON.stringify(f0) === JSON.stringify(f1)}`, r.ok === false && /completed and protected/.test(r.why) && JSON.stringify(f0) === JSON.stringify(f1), r);
    // Through the screen: the exception's treatment list on the Schedules page
    await go('schedules');
    const exSel = await ev(id => !!document.querySelector(`[data-excv="${id}"]`), L.b07);
    if (exSel) { await ev(id => { const e = document.querySelector(`[data-excv="${id}"]`); e.value = '3'; e.dispatchEvent(new Event('change', { bubbles: true })); }, L.b07); await page.waitForTimeout(150); }
    const t2 = await toastT(); f1 = await fig('2026-01');
    rec('H2-5', 'H2', 'Changing a January exception\'s treatment on the Schedules page is refused', `select shown: ${exSel}; toast "${t2}"; January unchanged ${JSON.stringify(f0) === JSON.stringify(f1)}`, exSel && /completed and protected/.test(t2) && JSON.stringify(f0) === JSON.stringify(f1), t2);
    // Unmatching a January match through its chip
    await go('manual'); await ev(() => { const b = document.querySelector('[data-f="all"]'); if (b) b.click(); }); await page.waitForTimeout(100);
    const g = await S(`S.bank.find(x=>x.id===${JSON.stringify(L.b01)}).g`);
    page.once('dialog', d => d.accept()); // the app asks before unmatching
    await ev(g => { const c = document.querySelector(`[data-un="${g}"]`); if (c) c.click(); }, g); await page.waitForTimeout(150);
    const t3 = await toastT(), g2 = await S(`S.bank.find(x=>x.id===${JSON.stringify(L.b01)}).g`); f1 = await fig('2026-01');
    rec('H2-6', 'H2', 'Unmatching a January match is refused and nothing is changed', `toast "${t3}"; b01 still matched ${g2 === g}; January unchanged ${JSON.stringify(f0) === JSON.stringify(f1)}`, g2 === g && /Not done/.test(t3) && JSON.stringify(f0) === JSON.stringify(f1), t3);
    // Undo from the decision log of a January decision
    const li = await S(`(S.log||[]).findIndex(e=>e.act==='classify'&&e.lines===${JSON.stringify(L.b11)})`);
    await ev(i => { const b = document.querySelector(`[data-lgu="${i}"]`); if (b) b.click(); }, li); await page.waitForTimeout(150);
    const t4 = await toastT(), u4 = await S(`(S.log||[])[${li}].undone`); f1 = await fig('2026-01');
    rec('H2-7', 'H2', 'Undoing a January decision from the decision log is refused while the month is protected', `toast "${t4}"; entry marked undone: ${!!u4}; January unchanged ${JSON.stringify(f0) === JSON.stringify(f1)}`, !u4 && /Not done/.test(t4) && JSON.stringify(f0) === JSON.stringify(f1), t4);
    // Editing an opening balance, and bringing an item forward by hand (both change every month)
    await go('files');
    await ev(() => { const e = document.querySelector('[data-lb]'); e.value = '999,000.00'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await page.waitForTimeout(100);
    const t5 = await toastT(); const lbv = await S(`Object.values(S.codes)[0].lb`);
    await ev(() => { document.getElementById('bfBox').open = true; document.getElementById('bfD').value = '2025-12-30'; document.getElementById('bfT').value = 'PV 999 old cheque'; document.getElementById('bfA').value = '1000'; document.getElementById('bfAdd').click(); }); await page.waitForTimeout(150);
    const t6 = await toastT(), nbf = await S(`S.book.concat(S.bank).filter(x=>x.bf).length`); f1 = await fig('2026-01');
    const after = await S(`JSON.stringify([S.groups,S.bank.map(x=>[x.id,x.g,x.cls]),S.book.map(x=>[x.id,x.g,x.cls]),(S.log||[]).length])`);
    rec('H2-8', 'H2', 'Changing the cashbook opening balance, or bringing an item forward, is refused while a month is protected; the decision log gains no entry for a refused change', `opening: "${t5}" (still ${lbv / 100}); bring forward: "${t6}" (${nbf} items); state and log identical to before the attempts: ${before === after}`, lbv === k(D.OB) && nbf === 0 && /Not done/.test(t5) && /Not done/.test(t6) && before === after && JSON.stringify(f0) === JSON.stringify(f1), { t5, t6 });
    // Reopening needs a reason
    await go('statement');
    await ev(() => document.querySelector('[data-mon="2026-01"]')?.click()); await page.waitForTimeout(100);
    await ev(() => document.querySelector('[data-reopen]').click()); await page.waitForTimeout(100);
    await shot('h2-reopen-reason.png', null, '.stbox');
    await page.waitForTimeout(500);
    await ev(() => document.querySelector('[data-ropgo]').click()); await page.waitForTimeout(100);
    const t7 = await toastT(), still = await S(`!!(S.lock&&S.lock['2026-01'])`);
    await ev(() => { document.getElementById('ropWhy').value = 'Levy remittance was a bank charge'; document.querySelector('[data-ropgo]').click(); }); await page.waitForTimeout(200);
    const ro = await S(`{lock:!!(S.lock&&S.lock['2026-01']),re:S.reopen&&S.reopen['2026-01'],hist:(S.lockHist||[]).map(h=>({k:h.k,v:h.v,calc:h.fig.calculated,s3:h.sch[2].items.map(i=>i.id),by:h.reopened.by,reason:h.reopened.reason}))}`);
    const lo = await logOf('reopen');
    rec('H2-9', 'H2', 'Reopening needs a reason; it is logged with the officer, time, month and reason; the completed version is kept', `without a reason: "${t7}" (still protected ${still}); with a reason: protected ${ro.lock}; kept version ${JSON.stringify(ro.hist[0])}; log: ${lo.map(e => e.by + ' · ' + e.rm + ' · ' + e.at.slice(0, 16) + ' · ' + e.reason).join('; ')}`,
      /Give the reason/.test(t7) && still && !ro.lock && ro.hist.length === 1 && ro.hist[0].calc === f0.calc && ro.hist[0].s3.includes(L.b14) && lo.length === 1 && lo[0].rm === '2026-01' && lo[0].by === 'Test Officer A' && lo[0].reason === 'Levy remittance was a bank charge', ro);
    // After reopening: the change is allowed and recorded; the month is completed again by the officer
    // b14 is still outstanding at the end of February and March, which are completed too: the change is refused until they are reopened
    const r0 = await api('classify', L.b14, 4, { reason: 'Levy remittance was a bank charge' });
    const reopenUI = async (m, why) => { await go('statement'); await ev(m => document.querySelector(`[data-mon="${m}"]`)?.click(), m); await page.waitForTimeout(100);
      await ev(() => document.querySelector('[data-reopen]')?.click()); await page.waitForTimeout(100);
      await ev(w => { document.getElementById('ropWhy').value = w; document.querySelector('[data-ropgo]').click(); }, why); await page.waitForTimeout(200); };
    await reopenUI('2026-02', 'Levy remittance was a bank charge'); await reopenUI('2026-03', 'Levy remittance was a bank charge');
    r = await api('classify', L.b14, 4, { reason: 'Levy remittance was a bank charge' }); await render();
    await go('statement'); await ev(() => document.querySelector('[data-mon="2026-01"]')?.click()); await page.waitForTimeout(100);
    const lnR = await stLine();
    await shot('h2-reopened.png', 'statement', '.stbox');
    const auto = await S(`!!(S.lock&&S.lock['2026-01'])`);
    await ev(() => document.querySelector('[data-cagain]')?.click()); await page.waitForTimeout(200);
    const v2 = await S(`S.lock&&S.lock['2026-01']`), cl = await S(`(S.log||[]).filter(e=>e.act==='classify'&&e.lines===${JSON.stringify(L.b14)}).map(e=>e.from+' → '+e.to)`), lc2 = await logOf('month completed');
    rec('H2-10', 'H2', 'After reopening, the change is made and logged (from → to); the month is not protected again by itself; the officer marks it completed again; the original and revised versions can be told apart', `with February and March still protected: "${r0.why}"; after reopening them too: change ok ${r.ok}; log ${cl.join(', ')}; protected again before marking: ${auto}; status line "${lnR.slice(0, 200)}"; version 2: S3 ${v2 && v2.sch[2].total / 100}, S4 ${v2 && v2.sch[3].total / 100} (version 1: S3 ${ro.hist[0] && 40000}); log: "${(lc2[lc2.length - 1] || {}).note}"`,
      r0.ok === false && /February 2026/.test(r0.why) && r.ok && cl.includes('Schedule 3 → Schedule 4') && !auto && /reopened/.test(lnR) && /Mark as completed again/.test(lnR) && v2 && v2.v === 2 && v2.sch[2].total === 0 && v2.sch[3].total === k(40300) && /completed again after reopening \(version 2\)/.test(lc2[lc2.length - 1].note), { v2: v2 && v2.fig });
    // The Excel download of a protected month agrees with its completed version
    const wb = (await wbFind('2026-01', '^Status\\||Balance as per|alance as per')).map(r => r.slice(0, 4));
    rec('H2-11', 'H2', 'Excel for the protected month shows its completed figures and status', JSON.stringify(wb), wb.some(r => /Status/.test(r[0]) && /Completed with Exceptions/.test(r[1])) && JSON.stringify(wb).includes(String(v2.fig.calculated / 100)) && JSON.stringify(wb).includes(String(v2.fig.cashbook / 100)), wb);
  }

  // =====================================================================================================
  // H3: carry-forward keeps each item's review status
  if (want('H3')) {
    const decBank = [['d1', '2025-12-05', 'TRF FROM IRS REVENUE RECEIPT 0901', 'R0901', 40000], ['d2', '2025-12-20', 'TRF FROM UNIDENTIFIED SOURCE DEC', 'UD20', 2000], ['d3', '2025-12-22', 'POS SETTLEMENT DEC', 'POS', 7000]];
    const decBook = [['e1', '2025-12-04', 'Receiv Receipts 1135000901 Receipts Receipt No: 0901 IRS', '1135000901', 40000], ['e2', '2025-12-29', 'Payabl Payments 1135500900 Payments PV 900 contractor', '1135500900', -5000], ['e3', '2025-12-30', 'Receiv Receipts 1135000950 Receipts Receipt No: 0950 fees', '1135000950', 3000], ['e4', '2025-12-12', 'Receiv Receipts 1135000960 Receipts Receipt No: 0960 POS', '1135000960', 7000]];
    const janBank = [['f1', '2026-01-06', 'CHQ 900 CLEARED CONTRACTOR', '900', -5000], ['f2', '2026-01-07', 'CASH DEPOSIT RECEIPT 0950', 'R0950', 3000], ['f3', '2026-01-15', 'TRF FROM IRS REVENUE RECEIPT 1001', 'R1001', 10000]];
    const janBook = [['g1', '2026-01-14', 'Receiv Receipts 1136000101 Receipts Receipt No: 1001 IRS', '1136000101', 10000]];
    const dOB = 900000, dEndB = totOf(decBank, dOB), dEndL = totOf(decBook, dOB);
    const ids = () => S(`Object.fromEntries(S.bank.concat(S.book).filter(x=>!x.bf).map(x=>[x.desc,x.id]))`);
    const byDesc = (m, re) => Object.entries(m).find(([d]) => re.test(d))[1];
    // A December reconciliation; how its items are left: decide(m) uses the line ids by description
    async function december(decide) {
      await fresh('0000000000');
      await imp('book', oracleText(decBook, dOB, { period: 'DEC-25' }));
      await imp('bank', bankCSV(decBank, dOB, { pre: acctLine('0000000000') }));
      const m = await ids(); await decide(m); await render();
      const st = await api('status', '2025-12');
      await ev(() => { location.hash = ''; }); await page.waitForTimeout(500);
      return st;
    }
    async function january(fromLabel) {
      await ev(() => document.getElementById('goBrs').click()); await page.waitForTimeout(150);
      await ev(() => { window.__BRS.S.officer = 'Test Officer A'; });
      await setAcct('0000000000');
      await imp('book', oracleText(janBook, dEndL, { period: 'JAN-26' }));
      await imp('bank', bankCSV(janBank, dEndB, { pre: acctLine('0000000000') }));
      await go('files'); await ev(() => { document.getElementById('bfBox').open = true; });
      const opts = await ev(() => [...document.getElementById('bfFrom').options].map(o => [o.value, o.textContent]));
      const o = opts.find(([, t]) => t.includes(fromLabel)) || opts[0];
      await ev(v => { document.getElementById('bfFrom').value = v; }, o[0]);
      await ev(() => document.getElementById('bfGet').click()); await page.waitForTimeout(400);
      const toast = await toastT();
      const s = await S(`(()=>{const B=window.__BRS,R=B.recon0('2026-01');const inSch=new Set(R.sch.flatMap(sc=>sc.items.map(x=>x.id)));return{bf:S.bank.concat(S.book).filter(x=>x.bf).map(x=>({desc:x.desc,cat:x.cat,cls:x.cls,unrev:!!(x.org&&x.org.unreviewed),inSch:inSch.has(x.id),exc:R.exc.some(e=>e.id===x.id),unc:R.unc.some(e=>e.id===x.id),g:x.g})),toClassify:B.api.unclassified().filter(u=>S.bank.concat(S.book).find(x=>x.id===u.id).bf).map(u=>({id:u.id,proposed:u.proposed})),sugs:B.api.suggestions().map(s=>s.kind),autoBF:S.bank.concat(S.book).filter(x=>x.bf&&x.g>0).length}})()`);
      return { toast, s, st: await status('2026-01') };
    }
    const confirmAll = async () => { for (let i = 0; i < 10; i++) { const ss = await api('suggestions'); if (!ss.length) break; await api('confirm', ss[0].id, ss[0].options ? { option: 0 } : {}); } };
    // 1. Completed source
    let dst = await december(async m => { await confirmAll(); await api('classify', byDesc(m, /UNIDENTIFIED/), 5, {}); await api('classify', byDesc(m, /PV 900/), 1, {}); await api('classify', byDesc(m, /0950/), 2, {}); });
    let j = await january('December 2025');
    rec('H3-1', 'H3', 'From a Completed month: every outstanding item comes with its treatment and goes into the schedules; nothing to classify; no warning', `December ${dst.status}; brought ${j.s.bf.length}: ${j.s.bf.map(x => x.desc.slice(0, 18) + ' cat ' + x.cat + (x.inSch ? ' in schedule' : '')).join('; ')}; to classify ${j.s.toClassify.length}; toast "${j.toast.slice(0, 120)}"`,
      dst.status === 'Completed' && j.s.bf.length === 3 && j.s.bf.every(x => x.inSch && !x.unrev && x.cat) && !j.s.toClassify.length && !/Warning/.test(j.toast), j.s);
    // 2. Completed with Exceptions source
    dst = await december(async m => { await confirmAll(); await api('classify', byDesc(m, /UNIDENTIFIED/), 'err', {}); await api('classify', byDesc(m, /PV 900/), 1, {}); await api('classify', byDesc(m, /0950/), 2, {}); });
    j = await january('December 2025');
    const ex = j.s.bf.find(x => /UNIDENTIFIED/.test(x.desc));
    rec('H3-2', 'H3', 'From a Completed with Exceptions month: the exception keeps its exception treatment, the other items their schedules', `December ${dst.status}; exception item cls ${ex && ex.cls}, on the statement as an exception ${ex && ex.exc}; others in schedules ${j.s.bf.filter(x => x !== ex).every(x => x.inSch)}`,
      dst.status === 'Completed with Exceptions' && ex && ex.cls === 'err' && ex.exc && !ex.inSch && j.s.bf.filter(x => x !== ex).every(x => x.inSch), j.s);
    // 3. In Progress source: one confirmed outstanding item, two never reviewed
    dst = await december(async m => { await confirmAll(); await api('classify', byDesc(m, /PV 900/), 1, {}); });
    j = await january('December 2025');
    const unr = j.s.bf.filter(x => x.unrev), con = j.s.bf.filter(x => !x.unrev);
    await shot('h3-to-classify-files.png', 'files', '#bfBox');
    await go('schedules'); const clsTxt = await page.innerText('#clsList').catch(() => '');
    await shot('h3-to-classify.png', 'schedules', '#clsBox');
    rec('H3-3', 'H3', 'From an In Progress month: the confirmed outstanding item keeps its treatment; the two never reviewed come as To classify (or, where a clearance is suggested, wait in that suggestion), with no treatment and outside the schedules; the month cannot complete until they are decided; the officer is told', `December ${dst.status}; confirmed: ${con.map(x => x.desc.slice(0, 16) + ' cat ' + x.cat + ' in schedule ' + x.inSch).join('; ')}; unreviewed: ${unr.map(x => x.desc.slice(0, 16) + ' cat ' + x.cat + ' cls ' + x.cls + ' in schedule ' + x.inSch + ' to classify ' + x.unc).join('; ')}; January ${j.st.status} (${j.st.checks.unclassified} to classify, ${j.st.checks.pending} lines in clearance suggestions waiting on the Matching page); toast "${j.toast.slice(0, 260)}"`,
      dst.status === 'In Progress' && con.length === 1 && con[0].inSch && con[0].cat === 1 && unr.length === 2 && unr.every(x => !x.inSch && x.unc && x.cat == null && x.cls == null) && j.st.status === 'In Progress' && /never reviewed there/.test(j.toast) && j.s.toClassify.length >= 1 && j.st.checks.pending >= 1, { s: j.s, clsTxt });
    // The officer resolves them on the Schedules page; clearances stay suggestions until confirmed
    rec('H3-4', 'H3', 'Clearances of brought-forward items are still only suggested (none matched automatically)', `suggestions ${j.s.sugs.join(', ')}; brought-forward items matched automatically ${j.s.autoBF}`, j.s.autoBF === 0 && j.s.sugs.length >= 1, j.s.sugs);
    for (const u of j.s.toClassify) { await go('schedules'); await ev(id => document.querySelector(`[data-clsok="${id}"]`)?.click(), u.id); await page.waitForTimeout(120); }
    await confirmAll(); await render();
    const after = await S(`(()=>{const R=window.__BRS.recon0('2026-01');const inSch=new Set(R.sch.flatMap(sc=>sc.items.map(x=>x.id)));return S.bank.concat(S.book).filter(x=>x.bf).map(x=>({d:x.desc.slice(0,16),cls:x.cls,inSch:inSch.has(x.id),g:x.g}))})()`);
    const lgc = await S(`(S.log||[]).filter(e=>e.act==='classify').length`);
    const stJ = await status('2026-01');
    rec('H3-5', 'H3', 'The officer classifies the item left to classify (logged) and confirms the suggested clearances; only then do they feed the schedules, and the month can complete', `after classifying: ${after.map(x => x.d + (x.g ? ' cleared' : x.inSch ? ' in schedule' : ' NOT in schedule')).join('; ')}; classifications logged ${lgc}; January ${stJ.status}`, after.every(x => x.g || x.inSch) && lgc >= 1 && stJ.status !== 'In Progress', after);
    await ev(() => { location.hash = ''; }); await page.waitForTimeout(500);
    // 4. Source with rejected suggestions: the lines whose suggestion was rejected are not confirmed outstanding items
    // (POS 7,000 on 12 and 22 December, the only lines of that amount in the month, are matched automatically now: the
    // officer unmatches that pair, which the app remembers like a rejected suggestion)
    dst = await december(async m => { await ev(() => { const S = window.__BRS.S, x = S.bank.find(r => /POS SETTLEMENT/.test(r.desc)); if (x && x.g) { const ids = [...S.bank, ...S.book].filter(r => r.g === x.g).map(r => r.id); unmatch(x.g); (S.rej = S.rej || {})[ids.slice().sort().join('+')] = 1; } });
      const ss = await api('suggestions'); for (const s of ss) await api('reject', s.id, { reason: 'not the same' }); await api('classify', byDesc(m, /PV 900/), 1, {}); });
    const rej = await S(`Object.keys(S.rej||{}).length`);
    j = await january('December 2025');
    const fromRej = j.s.bf.filter(x => /POS|0960/.test(x.desc));
    rec('H3-6', 'H3', 'From a month with rejected suggestions: the lines of a rejected suggestion come as To classify, not as confirmed outstanding items', `December ${dst.status}, rejections ${rej}; those lines: ${fromRej.map(x => x.desc.slice(0, 18) + ' unreviewed ' + x.unrev + ' in schedule ' + x.inSch).join('; ')}`, rej >= 1 && fromRej.length >= 1 && fromRej.every(x => x.unrev && !x.inSch && x.unc), j.s);
    // 5. Source that itself holds brought-forward items, one reviewed and one not: and the same items twice
    await ev(() => { location.hash = ''; }); await page.waitForTimeout(500);
    // February source = this January, left with one brought-forward item classified and the others not
    dst = await december(async m => { await confirmAll(); await api('classify', byDesc(m, /PV 900/), 1, {}); });
    j = await january('December 2025');
    const one = j.s.toClassify[0]; await api('classify', one.id, one.proposed, {}); await render();
    await go('files'); const janOpts = await ev(() => [...document.getElementById('bfFrom').options].map(o => o.value));
    await ev(() => { location.hash = ''; }); await page.waitForTimeout(500);
    await ev(() => document.getElementById('goBrs').click()); await page.waitForTimeout(150);
    await ev(() => { window.__BRS.S.officer = 'Test Officer A'; }); await setAcct('0000000000');
    await imp('book', oracleText([['h1', '2026-02-10', 'Receiv Receipts 1136000201 Receipts Receipt No: 2001', '1136000201', 500]], 0, { period: 'FEB-26' }));
    await go('files'); await ev(() => { document.getElementById('bfBox').open = true; });
    const opts = await ev(() => [...document.getElementById('bfFrom').options].map(o => [o.value, o.textContent]));
    const jo = opts.find(([v]) => !janOpts.includes(v));
    await ev(v => { document.getElementById('bfFrom').value = v; document.getElementById('bfGet').click(); }, jo[0]); await page.waitForTimeout(400);
    const t7 = await toastT();
    const fb = await S(`(()=>{const R=window.__BRS.recon0('2026-02');const inSch=new Set(R.sch.flatMap(sc=>sc.items.map(x=>x.id)));return S.bank.concat(S.book).filter(x=>x.bf).map(x=>({d:x.desc.slice(0,18),unrev:!!(x.org&&x.org.unreviewed),inSch:inSch.has(x.id)}))})()`);
    await ev(() => document.getElementById('bfGet').click()); await page.waitForTimeout(400);
    const n2 = await S(`S.bank.concat(S.book).filter(x=>x.bf).length`);
    await imp('bank', bankCSV([['i1', '2026-02-11', 'TRF FROM IRS 2001', 'R2001', 500]], 0, { pre: acctLine('0000000000') }));
    rec('H3-7', 'H3', 'From a month that holds brought-forward items itself: a reviewed one keeps its treatment, an unreviewed one stays To classify; bringing forward again adds no duplicates', `source ${jo[1]}; toast "${t7.slice(0, 200)}"; ${fb.map(x => x.d + (x.unrev ? ' (to classify)' : '') + (x.inSch ? ' in schedule' : '')).join('; ')}; after a second bring-forward: ${n2} items (was ${fb.length})`,
      fb.some(x => !x.unrev && x.inSch) && fb.some(x => x.unrev && !x.inSch) && n2 === fb.length, fb);
  }

  // =====================================================================================================
  // REG: what the five failing Task 3 page checks do is still possible, once the month is reopened
  if (want('REG')) {
    const L = await janDone();
    await go('statement');
    await ev(() => document.querySelector('[data-reopen]').click()); await page.waitForTimeout(80);
    await ev(() => { document.getElementById('ropWhy').value = 'Test: correct an earlier decision'; document.querySelector('[data-ropgo]').click(); }); await page.waitForTimeout(150);
    await go('manual');
    const li = await S(`(S.log||[]).findIndex(e=>e.act==='classify'&&e.lines===${JSON.stringify(L.b11)})`);
    await ev(i => { const b = document.querySelector(`[data-lgu="${i}"]`); if (b) b.click(); }, li); await page.waitForTimeout(150);
    const u = await S(`(S.log||[])[${li}].undone`), cls = await S(`S.bank.find(x=>x.id===${JSON.stringify(L.b11)}).cls`);
    rec('REG-1', 'REG', 'Undo from the decision log (Task 3 T22, T25) works once the month is reopened', `entry undone: ${!!u}; b11 treatment now ${cls}`, !!u && cls == null, u);
    await go('files');
    await ev(() => { document.getElementById('bfBox').open = true; document.getElementById('bfD').value = '2025-12-30'; document.getElementById('bfT').value = 'PV 999 old cheque'; document.getElementById('bfA').value = '1000'; document.getElementById('bfS').value = '1'; document.getElementById('bfAdd').click(); }); await page.waitForTimeout(150);
    await ev(() => { document.getElementById('bfD').value = '2025-12-30'; document.getElementById('bfT').value = 'PV 999 old cheque'; document.getElementById('bfA').value = '1000'; document.getElementById('bfS').value = '1'; document.getElementById('bfAdd').click(); }); await page.waitForTimeout(150);
    const nbf = await S(`S.book.concat(S.bank).filter(x=>x.bf).length`), t = await toastT();
    rec('REG-2', 'REG', 'Bringing items forward by hand (Task 3 T6, T8), with the duplicate refused, works once the month is reopened', `${nbf} item kept from two identical entries; toast "${t}"`, nbf === 1 && /already brought forward/.test(t), nbf);
  }

  const errs = app.errors.slice();
  rec('ERR', 'All', 'No page errors during the run', errs.length ? errs.slice(0, 5).join(' | ') : 'none', !errs.length, errs);
  await app.close();

  // ---------- results
  const tally = d => ({ pass: R.filter(r => (!d || r.defect === d) && r.result === 'Pass').length, fail: R.filter(r => (!d || r.defect === d) && r.result === 'Fail').length, nt: R.filter(r => (!d || r.defect === d) && r.result === 'Not tested').length });
  const info = H.appInfo();
  const out = { generated: new Date().toISOString(), app: info, only: only || 'all', tally: tally(), byDefect: Object.fromEntries(['C1', 'C2', 'H1', 'H2', 'H3', 'H4', 'REG'].map(d => [d, tally(d)])), results: R };
  const tag = only ? '-' + only : '';
  fs.writeFileSync(path.join(RES, `task6a-results${tag}.json`), JSON.stringify(out, null, 1));
  const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const md = [`# Task 6A tests`, '', `Generated ${out.generated} on index.html ${info.commit}${info.indexHtmlEdited ? ' (with uncommitted edits)' : ''}, sha256 \`${info.sha256.slice(0, 16)}\`. Synthetic data only.`, '',
    `| Defect | Passed | Failed | Not tested |`, `|---|---:|---:|---:|`, ...Object.entries(out.byDefect).map(([d, t]) => `| ${d} | ${t.pass} | ${t.fail} | ${t.nt} |`), `| Total | ${out.tally.pass} | ${out.tally.fail} | ${out.tally.nt} |`, '',
    `| ID | Defect | Expected | Actual | Result |`, `|---|---|---|---|---|`, ...R.map(r => `| ${r.id} | ${r.defect} | ${esc(r.expected)} | ${esc(r.actual).slice(0, 900)} | ${r.result} |`)].join('\n');
  fs.writeFileSync(path.join(RES, `task6a-results${tag}.md`), md + '\n');
  console.log(`\n${out.tally.pass} passed, ${out.tally.fail} failed, ${out.tally.nt} not tested`);
  process.exitCode = out.tally.fail ? 1 : 0;
})().catch(e => { console.error(e); process.exit(2); });
