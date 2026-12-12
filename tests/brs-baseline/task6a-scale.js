#!/usr/bin/env node
// Task 6A, H1 at scale: a Jan-Jun reconciliation with about 5,000 cashbook lines and 5,000 bank lines, with the officer's
// decisions recorded, then the cashbook replaced with a corrected Jan-Jun report in which 20 lines differ.
// Measures what is kept, what goes back for review, and how long each step takes. Synthetic data only.
//
//   node task6a-scale.js            writes results/task6a-scale.json and .md
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness');

const RES = path.join(__dirname, 'results'), SHOTS = path.join(RES, 'real', 't6a', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

// ---------- deterministic synthetic data
let seed = 20260612; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pad = n => String(n).padStart(2, '0');
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
const day = (m, d) => `2026-${pad(m)}-${pad(d)}`;
const addDays = (s, n) => { const t = new Date(s + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const usedAmt = new Set();
const amt = (lo, hi) => { for (;;) { const v = Math.round((lo + rnd() * (hi - lo)) * 100); if (!usedAmt.has(v)) { usedAmt.add(v); return v; } } };
const OB = 5000000000;   // 50,000,000.00 in kobo
const book = [], bank = [], plan = { auto: 0, sug: 0, manual: [], cls: [] };
let n = 0;
for (let m = 1; m <= 6; m++) {
  for (let i = 0; i < 700; i++) {          // same-day pairs: matched automatically
    const d = day(m, 1 + Math.floor(rnd() * 27)), rec = rnd() < 0.55, a = amt(1000, 900000), no = 100000 + (n++);
    if (rec) { book.push({ k: 'A' + no, date: d, desc: `Receiv Receipts 11${no} Receipts Receipt No: ${no} revenue`, ref: '11' + no, amt: a }); bank.push({ k: 'A' + no, date: d, desc: `TRF FROM REVENUE RECEIPT ${no}`, ref: 'R' + no, amt: a }); }
    else { book.push({ k: 'A' + no, date: d, desc: `Payabl Payments 12${no} Payments PV ${no} supplier`, ref: '12' + no, amt: -a }); bank.push({ k: 'A' + no, date: d, desc: `CHQ ${no} CLEARED SUPPLIER PAYMENT`, ref: String(no), amt: -a }); }
    plan.auto++;
  }
  for (let i = 0; i < 70; i++) {           // bank 12-16 days later, other wording: offered as suggestions, confirmed by the officer
    const d = day(m, 1 + Math.floor(rnd() * 12)), a = amt(1000, 500000), no = 300000 + (n++);
    book.push({ k: 'S' + no, date: d, desc: `Receiv Receipts 13${no} Receipts Receipt No: ${no} fees`, ref: '13' + no, amt: a });
    bank.push({ k: 'S' + no, date: addDays(d, 12 + Math.floor(rnd() * 5)), desc: `CASH DEPOSIT FEES ${no}`, ref: 'D' + no, amt: a });
    plan.sug++;
  }
  for (let i = 0; i < 15; i++) {           // nothing in common but the amount, 20 days apart: offered as a suggestion;
    const d = day(m, 1 + Math.floor(rnd() * 8)), a = amt(1000, 300000), no = 500000 + (n++);   // half confirmed, half matched by hand
    book.push({ k: 'M' + no, date: d, desc: `Receiv Misc Rec ${no} sundry`, ref: '15' + no, amt: a });
    bank.push({ k: 'M' + no, date: addDays(d, 20), desc: `LODGEMENT BRANCH ${no}`, ref: 'L' + no, amt: a });
    plan.manual.push('M' + no);
  }
  for (let i = 0; i < 25; i++) {           // cashbook only: unpresented payments (Schedule 1)
    const no = 600000 + (n++); book.push({ k: 'U' + no, date: day(m, 28), desc: `Payabl Payments 16${no} Payments PV ${no} contractor`, ref: '16' + no, amt: -amt(1000, 200000) }); plan.cls.push(['U' + no, 1]);
  }
  for (let i = 0; i < 40; i++) {           // bank only: charges (Schedule 4) and direct credits (Schedule 5)
    const no = 700000 + (n++), ch = i < 30;
    bank.push({ k: 'B' + no, date: day(m, 1 + Math.floor(rnd() * 27)), desc: ch ? `SMS ALERT CHARGES ${no}` : `TRF FROM UNKNOWN PAYER ${no}`, ref: 'X' + no, amt: ch ? -amt(10, 500) : amt(1000, 50000) });
    plan.cls.push(['B' + no, ch ? 4 : 5]);
  }
}
const byDate = a => a.slice().sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
const fmt = k => (k < 0 ? '-' : '') + (Math.abs(k) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const oracleText = rows => {
  const out = ['General Ledger', 'Ledger: LASG LEDGER', 'Period: JAN-26 To JUN-26', 'Currency: NGN', '100-22-31001-54321 MDA REVENUE COLLECTION ACCOUNT', `Begin Balance: ${fmt(OB)}`];
  let tot = OB; for (const r of byDate(rows)) { tot += r.amt; const [y, mm, d] = r.date.split('-'); out.push(`${r.desc} ${d}-${MON[+mm - 1]}-${y.slice(2)} ${fmt(Math.abs(r.amt))}${r.amt < 0 ? ' CR' : ''}`); }
  out.push(`End Balance: ${fmt(tot)}`); return out.join('\n');
};
const bankCSV = rows => {
  let bal = OB; const q = s => /[,"]/.test(s) ? '"' + s + '"' : s, dmy = s => s.split('-').reverse().join('/');
  return ['Account Number:,0000000000', 'Trans Date,Value Date,Narration,Reference,Debit,Credit,Balance', ...byDate(rows).map(r => { bal += r.amt; return [dmy(r.date), dmy(r.date), r.desc, r.ref, r.amt < 0 ? q(fmt(-r.amt)) : '', r.amt > 0 ? q(fmt(r.amt)) : '', q(fmt(bal))].join(','); })].join('\n');
};

// ---------- the correction: 20 cashbook lines differ in the new Jan-Jun report
const pick = (pre, cnt, from) => book.filter(r => r.k.startsWith(pre) && (!from || r.date >= from)).slice(0, cnt);
const amended = [...pick('A', 4, '2026-03-01'), ...pick('S', 4, '2026-02-01'), ...pick('M', 2, '2026-04-01')];  // amount corrected
const removed = [...pick('U', 3, '2026-05-01'), ...pick('A', 1, '2026-06-01')];                                  // reversed in Oracle and taken out
const added = Array.from({ length: 6 }, (_, i) => ({ k: 'N' + i, date: day(6, 10 + i), desc: `Receiv Receipts 19${i}0000 Receipts Receipt No: 9${i}000 late posting`, ref: '19' + i + '0000', amt: amt(1000, 90000) }));
const amendSet = new Set(amended.map(r => r.k)), remSet = new Set(removed.map(r => r.k));
// Each amended line's amount changes by 10.00, so every match it is in goes back for review
const book2 = [...book.filter(r => !remSet.has(r.k)).map(r => amendSet.has(r.k) ? { ...r, amt: r.amt + (r.amt > 0 ? 1000 : -1000) } : r), ...added];

(async () => {
  const app = await H.launch(), page = app.page;
  const ev = (f, a) => page.evaluate(f, a);
  const api = (fn, ...a) => page.evaluate(([fn, a]) => window.__BRS.api[fn](...a), [fn, a]);
  const t0 = () => Date.now();
  await page.click('#goBrs'); await page.waitForTimeout(120);
  await ev(() => { window.__BRS.S.officer = 'Test Officer A'; const e = document.getElementById('iAcct'); e.value = '0000000000'; e.dispatchEvent(new Event('change', { bubbles: true })); });
  async function upload(side, text, timeout = 600000) {
    await ev(s => document.querySelector(s === 'bank' ? '#upBank' : '#upBook').click(), side);
    await ev(t => { const p = document.getElementById('paste'); p.value = t; p.dispatchEvent(new Event('input', { bubbles: true })); }, text);
    await page.waitForFunction(() => !document.getElementById('impGo').disabled || /Not accepted|No transaction/.test(document.getElementById('impChk').innerText + document.getElementById('prev').textContent), null, { timeout });
  }
  const timing = {};
  let s = t0(); await upload('book', oracleText(book)); await ev(() => document.getElementById('impGo').click());
  await page.waitForFunction(() => !document.getElementById('ov').classList.contains('show'), null, { timeout: 600000 }); timing.uploadBook = t0() - s;
  s = t0(); await upload('bank', bankCSV(bank)); await ev(() => document.getElementById('impGo').click());
  await page.waitForFunction(() => !document.getElementById('ov').classList.contains('show'), null, { timeout: 600000 }); timing.uploadBankAndMatch = t0() - s;

  // Line ids by key (side|date|amount|description)
  const ids = async () => ev(() => { const S = window.__BRS.S, o = {}; for (const [sd, arr] of [['book', S.book], ['bank', S.bank]]) for (const x of arr) o[sd + '|' + x.date + '|' + x.amt + '|' + x.desc] = x.id; return o; });
  let I = await ids();
  const id = (side, r) => I[side + '|' + r.date + '|' + r.amt + '|' + r.desc];

  // The officer: half of the 10.00-off pairs are matched by hand with the reason; every other suggestion is confirmed;
  // the open lines are classified
  s = t0();
  const manK = plan.manual.filter((k, i) => i % 2 === 1);
  const pairs = manK.map(k => [id('bank', bank.find(r => r.k === k)), id('book', book.find(r => r.k === k))]);
  const manIds = new Set(pairs.flat());
  const ss = await api('suggestions'); let conf = 0, skip = 0;
  for (const g of ss) { const lines = g.options ? [...g.options[0].bank, ...g.options[0].book] : [...g.bank, ...g.book];
    if (lines.some(x => manIds.has(x))) { skip++; continue; }
    const r = await api('confirm', g.id, g.options ? { option: 0 } : {}); if (r.ok) conf++; }
  const man = await ev(pairs => { const S = window.__BRS.S, at = new Date().toISOString(); let n = 0;
    for (const [b, l] of pairs) { const B = S.bank.find(x => x.id === b), L = S.book.find(x => x.id === l); if (!B || !L || B.g || L.g) continue; const g = group([B], [L], 'manual'); Object.assign(S.groups[g], { by: 'Test Officer A', at, reason: 'Matched by the officer from the lodgement slip' }); n++; } return n; }, pairs);
  let cls = 0; for (const [k, c] of plan.cls) { const side = k.startsWith('U') ? 'book' : 'bank'; const r = (side === 'book' ? book : bank).find(x => x.k === k); const x = id(side, r); if (x && (await api('classify', x, c, { reason: 'test' })).ok) cls++; }
  await ev(() => window.__BRS.render()); timing.officerDecisions = t0() - s;

  // What the officer has decided, by line (a line that is unchanged in the new report keeps its id)
  const decided = () => ev(() => {
    const S = window.__BRS.S, gs = {}, all = [...S.book, ...S.bank];
    for (const x of all) if (x.g > 0) (gs[x.g] = gs[x.g] || []).push(x.id);
    const G = Object.entries(gs).map(([g, ks]) => { const H = S.groups[g]; return { how: H.how === 'manual' ? 'manual' : H.st === 'ok' ? 'confirmed' : 'automatic', ids: ks.sort(), sig: ks.sort().join('+') }; });
    const C = all.filter(x => x.cls != null && !x.g).map(x => ({ id: x.id, of: x.splitOf || null, c: String(x.cls) }));
    const st = {}; for (const m of ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06']) st[m] = window.__BRS.api.status(m).status;
    const splitOf = Object.fromEntries(all.filter(x => x.splitOf).map(x => [x.id, x.splitOf]));
    return { groups: G, cls: C, splitOf, status: st, locked: Object.keys(S.lock || {}).sort(), bookLines: S.book.length, bankLines: S.bank.length, log: (S.log || []).length };
  });
  const before = await decided();
  // The cashbook lines the correction changes or removes (and any part split off them)
  const changedIds = new Set([...amended, ...removed].map(r => id('book', r)));
  for (const [x, of] of Object.entries(before.splitOf)) if (changedIds.has(of)) changedIds.add(x);
  const cnt = d => ({ automatic: d.groups.filter(g => g.how === 'automatic').length, confirmed: d.groups.filter(g => g.how === 'confirmed').length, manual: d.groups.filter(g => g.how === 'manual').length, classified: d.cls.length });

  // Replace the cashbook with the corrected report: first the impact panel, then confirm with a reason
  s = t0(); await upload('book', oracleText(book2));
  await ev(() => document.getElementById('impGo').click());
  await page.waitForFunction(() => !!document.getElementById('replGo'), null, { timeout: 600000 }); timing.impactPanel = t0() - s;
  const panel = await page.innerText('#impChk');
  await ev(() => document.getElementById('impChk').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(150);
  const dlg = await page.$('.dlg'); if (dlg) await dlg.screenshot({ path: path.join(SHOTS, 'h1-scale-replace-panel.png') });
  const needsReason = await ev(() => !!document.getElementById('replWhy'));
  s = t0();
  await ev(() => { const w = document.getElementById('replWhy'); if (w) w.value = 'Oracle corrected 20 lines in Jan-Jun'; document.getElementById('replGo').click(); });
  await page.waitForFunction(() => !document.getElementById('ov').classList.contains('show'), null, { timeout: 600000 }); timing.replace = t0() - s;
  await page.waitForTimeout(300);
  const toast = await page.textContent('#toast');
  const after = await decided();
  const logR = await ev(() => (window.__BRS.S.log || []).filter(e => e.act === 'replace file' || e.act === 'reopen').map(e => ({ act: e.act, rm: e.rm, reason: e.reason, note: String(e.note || '').slice(0, 600) })));

  // Compare decisions line by line
  const touches = g => g.ids.some(x => changedIds.has(x));
  const aSig = new Set(after.groups.map(g => g.how + ' ' + g.sig)), aCls = new Set(after.cls.map(c => c.id + '=' + c.c));
  const res = {};
  for (const how of ['automatic', 'confirmed', 'manual']) {
    const b = before.groups.filter(g => g.how === how), un = b.filter(g => !touches(g)), tch = b.filter(g => touches(g));
    res[how] = { before: b.length, untouched: un.length, untouchedKept: un.filter(g => aSig.has(how + ' ' + g.sig)).length, touched: tch.length, touchedStillMatched: tch.filter(g => aSig.has(how + ' ' + g.sig)).length };
  }
  const clsUn = before.cls.filter(c => !changedIds.has(c.id));
  res.classified = { before: before.cls.length, untouched: clsUn.length, untouchedKept: clsUn.filter(c => aCls.has(c.id + '=' + c.c)).length, touched: before.cls.length - clsUn.length };
  // Automatic matching after the replacement: the new and amended lines, and the bank lines left open by them
  const reMatched = await ev(keys => { const S = window.__BRS.S; return keys.map(([d, a, t]) => { const x = S.book.find(y => y.date === d && y.amt === a && y.desc === t); return x ? (x.g ? 'matched' : 'open') : 'missing'; }); }, book2.filter(r => amendSet.has(r.k) || r.k.startsWith('N')).map(r => [r.date, r.amt, r.desc]));
  const out = {
    generated: new Date().toISOString(), app: H.appInfo(),
    data: { bookLines: book.length, bankLines: bank.length, months: 'Jan-Jun 2026', correction: { amended: amended.length, removed: removed.length, added: added.length } },
    officer: { suggestionsOffered: ss.length, suggestionsConfirmed: conf, suggestionsLeftForManual: skip, manualMatches: man, classified: cls },
    counts: { before: cnt(before), after: cnt(after) }, kept: res,
    status: { before: before.status, after: after.status, lockedBefore: before.locked, lockedAfter: after.locked },
    needsReason, panel, toast, log: logR, timingMs: timing, amendedAndNewLinesAfter: reMatched, errors: app.errors.slice(0, 5),
  };
  const pass = res.automatic.untouchedKept === res.automatic.untouched && res.confirmed.untouchedKept === res.confirmed.untouched && res.manual.untouchedKept === res.manual.untouched && res.classified.untouchedKept === res.classified.untouched && res.manual.before > 0 && res.confirmed.before > 0 && !app.errors.length;
  out.result = pass ? 'Pass' : 'Fail';
  await app.close();
  fs.writeFileSync(path.join(RES, 'task6a-scale.json'), JSON.stringify(out, null, 1));
  const row = (h, r) => `| ${h} | ${r.before} | ${r.untouched} | ${r.untouchedKept} | ${r.touched} |`;
  fs.writeFileSync(path.join(RES, 'task6a-scale.md'), [`# Task 6A: replacing a corrected Jan-Jun cashbook at scale`, '', `Generated ${out.generated} on index.html ${out.app.commit}. Synthetic data only. Result: **${out.result}**.`, '',
    `${book.length} cashbook lines and ${bank.length} bank lines; corrected report: ${amended.length} amounts changed, ${removed.length} lines removed, ${added.length} lines added.`, '',
    '| Decision | Before | On unchanged lines | Kept | On changed lines (to review) |', '|---|---:|---:|---:|---:|',
    row('Automatic matches', res.automatic), row('Confirmed matches', res.confirmed), row('Manual matches', res.manual), row('Classifications', res.classified), '',
    `Timing (ms): ${JSON.stringify(timing)}`, '', 'Impact panel:', '', '```', panel, '```', ''].join('\n'));
  console.log(JSON.stringify({ result: out.result, data: out.data, officer: out.officer, counts: out.counts, kept: res, status: out.status, needsReason, timing, reMatched, toast, errors: out.errors }, null, 1));
})().catch(e => { console.error(e); process.exit(2); });
