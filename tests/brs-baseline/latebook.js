#!/usr/bin/env node
// An updated Oracle cashbook after months are completed: lines posted later but dated in a completed month go into the
// first month that is not completed, keep their Oracle date, and are matched there. Completed months do not change.
// Synthetic data only (account 0000000000).   node latebook.js
'use strict';
const H = require('./lib/harness');
const k = n => Math.round(n * 100), MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const fmt = n => (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dmy = d => d.split('-').reverse().join('/');
function bankCSV(rows, ob) {
  let bal = k(ob); const out = ['Account Number:,0000000000', 'Trans Date,Value Date,Narration,Reference,Debit,Credit,Balance'];
  for (const [date, desc, ref, amt] of rows) { bal += k(amt); out.push([dmy(date), dmy(date), desc, ref, amt < 0 ? `"${fmt(-amt)}"` : '', amt > 0 ? `"${fmt(amt)}"` : '', `"${fmt(bal / 100)}"`].join(',')); }
  return out.join('\n');
}
// Oracle report with an End Balance after each month
function oracle(rows, ob, period) {
  const out = ['General Ledger', 'Ledger: LASG LEDGER', `Period: ${period}`, 'Currency: NGN', '100-22-31001-12345 MDA REVENUE COLLECTION ACCOUNT', `Begin Balance: ${fmt(ob)}`];
  let tot = k(ob); const s = [...rows].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  s.forEach(([date, desc, , amt], i) => {
    tot += k(amt); const [y, m, d] = date.split('-');
    out.push(`${desc} ${d}-${MON[+m - 1]}-${y.slice(2)} ${fmt(Math.abs(amt))}${amt < 0 ? ' CR' : ''}`);
    const nx = s[i + 1]; if (!nx || nx[0].slice(0, 7) !== date.slice(0, 7)) out.push(`End Balance: ${fmt(tot / 100)} ${MON[+m - 1]}-${y.slice(2)}`);
  });
  return out.join('\n');
}
const OB = 1000;
const BANK1 = [['2026-01-05', 'LODGEMENT A', 'L001', 500], ['2026-01-20', 'CHQ 000101', 'C101', -200], ['2026-02-03', 'LODGEMENT B', 'L002', 300], ['2026-02-18', 'TRF FROM IGR COLLECTION', 'T900', 250]];
const BANK2 = [['2026-03-04', 'LODGEMENT C', 'L003', 400], ['2026-03-22', 'CHQ 000102', 'C102', -150], ['2026-04-02', 'CHQ 000103', 'C103', -100], ['2026-04-06', 'LODGEMENT D', 'L004', 600]];
const BOOK1 = [['2026-01-05', 'Receipt No: INF 1 LODGEMENT A', 'L001', 500], ['2026-01-20', 'Payment 000101', 'C101', -200], ['2026-02-03', 'Receipt No: INF 2 LODGEMENT B', 'L002', 300]];
// The updated report: two lines posted later but dated in January and February, and the March and April lines
const LATE = [['2026-02-18', 'Receipt No: INF 9 TRF FROM IGR COLLECTION', 'T900', 250], ['2026-01-25', 'Payment 000103', 'C103', -100]];
const BOOK2 = [...BOOK1, ...LATE, ['2026-03-04', 'Receipt No: INF 3 LODGEMENT C', 'L003', 400], ['2026-03-22', 'Payment 000102', 'C102', -150], ['2026-04-06', 'Receipt No: INF 4 LODGEMENT D', 'L004', 600]];
let pass = 0, fail = 0;
const ok = (name, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' :: ' + JSON.stringify(info).slice(0, 600))); };

(async () => {
  const app = await H.launch(), page = app.page;
  page.on('dialog', d => d.accept());
  const ev = (f, a) => page.evaluate(f, a);
  const S = f => page.evaluate(`(()=>{const B=window.__BRS,S=B.S;return (${f})})()`);
  async function fresh() {
    await ev(() => { localStorage.clear(); indexedDB.deleteDatabase('recon'); });
    await page.reload(); await page.waitForFunction(() => !!window.__BRS);
    await page.click('#goBrs'); await page.waitForTimeout(120);
    await ev(() => { window.__BRS.S.officer = 'Test Officer A'; const e = document.getElementById('iAcct'); e.value = '0000000000'; e.dispatchEvent(new Event('change', { bubbles: true })); });
  }
  // Upload window: paste, press Use (go) or Add; for a replacement, read the summary and confirm it
  async function imp(side, text, how = 'go') {
    await ev(s => document.querySelector(s === 'bank' ? '#upBank' : '#upBook').click(), side);
    await page.waitForTimeout(60);
    await ev(t => { const p = document.getElementById('paste'); p.value = t; p.dispatchEvent(new Event('input', { bubbles: true })); }, text);
    await page.waitForTimeout(120);
    await ev(b => document.querySelector(b).click(), how === 'add' ? '#impAdd' : '#impGo');
    await page.waitForTimeout(250);
    let ask = '';
    if (await ev(() => !!document.getElementById('replGo'))) { ask = await page.innerText('#impChk'); await ev(() => document.getElementById('replGo').click()); await page.waitForTimeout(250); }
    const open = await ev(() => document.getElementById('ov').classList.contains('show'));
    const r = { ask, toast: await page.textContent('#toast'), open, chk: open ? await page.innerText('#impChk') : '' };
    if (open) await ev(() => document.getElementById('ov').classList.remove('show'));
    return r;
  }
  const settleAll = async () => {
    for (let i = 0; i < 20; i++) { const ss = await S('B.api.suggestions()'); if (!ss.length) break; let a = false; for (const s of ss) { const r = await ev(id => window.__BRS.api.confirm(id, {}), s.id); if (r.ok) { a = true; break; } } if (!a) break; }
    await ev(() => window.__BRS.render());
  };
  const state = () => S(`{lock:Object.fromEntries(Object.entries(S.lock||{}).map(([m,L])=>[m,{fp:L.fp,same:L.fp===fpOf(m),v:L.v}])),
    st:Object.fromEntries(B.months().map(m=>[m,B.api.status(m).status])),
    fig:Object.fromEntries(B.months().map(m=>{const R=B.recon0(m);return[m,{lc:R.lc,end:(Object.values(S.codes||{})[0]||{}).ends?.[m],diff:R.diff,open:R.sch.map(s=>s.items.length).join(',')}]})),
    late:S.book.filter(x=>x.late).map(x=>({date:x.date,amt:x.amt,d:x.late.d,k:x.late.k,desc:x.desc,g:x.g,with:x.g?S.bank.filter(b=>b.g===x.g).map(b=>b.date+' '+b.amt):[]})),
    nbook:S.book.filter(x=>!x.bf).length,reopen:Object.keys(S.reopen||{}),log:(S.log||[]).filter(e=>e.act==='late lines').map(e=>e.note)}`);
  // January and February reconciled and completed; the direct credit of 18 February is outstanding (Direct Credits)
  async function setup() {
    await fresh();
    await imp('book', oracle(BOOK1, OB, 'JAN-26 To FEB-26'));
    await imp('bank', bankCSV(BANK1, OB));
    await settleAll();
    const dc = await S(`S.bank.find(x=>x.date==='2026-02-18').id`);
    await ev(id => window.__BRS.api.classify(id, 5, { reason: 'credited by the bank, not yet in the cashbook' }), dc);
    await ev(() => window.__BRS.render());
    return state();
  }

  for (const how of ['add', 'go']) {
    const T = how === 'add' ? 'Add' : 'Replace';
    const s0 = await setup();
    ok(`${T}: setup has January and February completed`, s0.lock['2026-01'] && s0.lock['2026-02'] && /Completed/.test(s0.st['2026-02']), s0);
    const r = await imp('book', oracle(BOOK2, OB, 'JAN-26 To APR-26'), how);
    const s1 = await state();
    ok(`${T}: the update is accepted (no completed month to reopen)`, s1.nbook === BOOK2.length && !s1.reopen.length && !/Not done|reason/i.test(r.toast), { r, n: s1.nbook });
    if (how === 'go') ok(`${T}: the replacement summary says completed months are unchanged and names the moved lines`, !/would change|reopen/i.test(r.ask) && /completed month/i.test(r.ask), r.ask);
    ok(`${T}: completed months keep their fingerprint, version and status`, ['2026-01', '2026-02'].every(m => s1.lock[m] && s1.lock[m].same && s1.lock[m].fp === s0.lock[m].fp && s1.lock[m].v === 1 && s1.st[m] === s0.st[m]), { s0: s0.lock, s1: s1.lock, st: s1.st });
    ok(`${T}: completed months keep their figures`, ['2026-01', '2026-02'].every(m => JSON.stringify(s1.fig[m]) === JSON.stringify(s0.fig[m])), { s0: s0.fig, s1: s1.fig });
    const L = Object.fromEntries(s1.late.map(x => [x.d, x]));
    ok(`${T}: the two back-dated lines are moved to 1 March with their Oracle dates kept`, s1.late.length === 2 && L['2026-02-18']?.date === '2026-03-01' && L['2026-01-25']?.date === '2026-03-01' && L['2026-02-18'].k === '2026-02' && L['2026-01-25'].k === '2026-01', s1.late);
    ok(`${T}: their details say so`, s1.late.every(x => /\[Oracle date \d\d-\w{3}-2026; posted after (January|February) 2026 was completed\]/.test(x.desc)), s1.late.map(x => x.desc));
    ok(`${T}: the decision log records the moved lines`, s1.log.length === 1 && /1 dated January 2026 → March 2026; 1 dated February 2026 → March 2026/.test(s1.log[0]), s1.log);
    if (how === 'add') ok(`${T}: the message after uploading names the moved lines`, /next open month: 1 dated January 2026 → March 2026/.test(r.toast), r.toast);
    ok(`${T}: March cashbook balance agrees with the Oracle month-end`, s1.fig['2026-03'].lc === s1.fig['2026-03'].end && s1.fig['2026-03'].end === k(OB + 500 - 200 + 300 + 250 - 100 + 400 - 150), s1.fig['2026-03']);
    ok(`${T}: January and February keep the month-end balances they were completed with`, s1.fig['2026-01'].end === k(OB + 300) && s1.fig['2026-02'].end === k(OB + 600), s1.fig);
    // The bank statement for March and April follows: the moved lines are matched in March
    await imp('bank', bankCSV([...BANK1, ...BANK2], OB), 'add');
    await settleAll();
    const s2 = await state();
    const L2 = Object.fromEntries(s2.late.map(x => [x.d, x]));
    ok(`${T}: the late receipt is matched with the bank credit outstanding since February`, L2['2026-02-18']?.g && L2['2026-02-18'].with.join() === '2026-02-18 25000', s2.late);
    ok(`${T}: the late payment is matched with the cheque presented in April`, L2['2026-01-25']?.g && L2['2026-01-25'].with.join() === '2026-04-02 -10000', s2.late);
    ok(`${T}: completed months are still unchanged after matching`, ['2026-01', '2026-02'].every(m => s2.lock[m]?.same && s2.lock[m].fp === s0.lock[m].fp), s2.lock);
    ok(`${T}: March and April reconcile (difference 0)`, s2.fig['2026-03'].diff === 0 && s2.fig['2026-04'].diff === 0, s2.fig);
    // Uploading the same report again changes nothing: the moved lines are recognised by their Oracle date
    const r3 = await imp('book', oracle(BOOK2, OB, 'JAN-26 To APR-26'), how);
    const s3 = await state();
    ok(`${T} again: the same report adds nothing and moves nothing`, s3.nbook === BOOK2.length && s3.late.length === 2 && s3.log.length === 1 && s3.late.every(x => x.g) && !s3.reopen.length, { toast: r3.toast, ask: r3.ask.slice(-400), n: s3.nbook, late: s3.late, log: s3.log });
  }
  ok('no page errors', !app.errors.length, app.errors);
  console.log(`\n${pass} passed, ${fail} failed`);
  await app.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
