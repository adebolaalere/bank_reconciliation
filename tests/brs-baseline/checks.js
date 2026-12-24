#!/usr/bin/env node
// BRS checks that go beyond the scenario scores. They run against whatever index.html is in the repository
// (the classic engine, or the hybrid engine when it has a review step) and record the results honestly.
//
//   node checks.js            all checks except performance
//   node checks.js --perf     also P1: matching time for a 500,000-line cashbook
//   node checks.js --only R1  one check (R1, X1, INV, UI, P1)
//
// R1   Independent recalculation of every month of every scenario (cashbook and bank closing, schedule membership,
//      side and sign, schedule totals, adjusted balance, difference).
// X1   Excel round trip: the app's own workbook for every scenario, written as .xlsx, read back, formulas evaluated
//      and compared with the screen (X2 is included: scenarios with brought-forward items and officer decisions).
// INV  Safeguard invariants on every scenario: no line in two groups, no group joining opposite directions, no
//      brought-forward item cleared without the officer, no unreviewed item in a final schedule, no "Reconciled" or
//      "Completed" status while items are unreviewed.
// UI   Page tests through the real screens: T11 manual matching, T12 schedule override options, T6 duplicate
//      brought-forward loads, T8 copy from an unbalanced reconciliation, T14 status, T15 reopening after an engine
//      upgrade, T16 replacing a file after confirmed matches.
// P1   Performance (only with --perf).
// X3 (opening one workbook in Microsoft Excel against the office template) is a manual check and is not automated.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { launch, runScenario, appInfo, reviewInPage } = require('./lib/harness');
const scenarios = require('./scenarios/all');

const args = process.argv.slice(2), only = (args.indexOf('--only') >= 0 && args[args.indexOf('--only') + 1]) || '';
const want = k => (!only || only === k) && (k !== 'P1' || args.includes('--perf') || only === 'P1');
const RES = path.join(__dirname, 'results');
const results = [];
const rec = (check, id, ok, detail) => results.push({ check, id, ok, detail });

// ---------- R1: independent recalculation (runs in the page; reads only the raw lines and the app's own output)
function recalcInPage() {
  const B = window.__BRS, S = B.S, hybrid = !!B.api, res = [];
  const gmax = {}; for (const x of [...S.bank, ...S.book]) if (x.g && !(gmax[x.g] >= x.date)) gmax[x.g] = x.date;
  const nb = S.bank.filter(x => !x.bf), nl = S.book.filter(x => !x.bf);
  const first = a => a.length ? a.map(x => x.date).sort()[0].slice(0, 7) + '-01' : '';
  const bS = first(nb), lS = first(nl);
  // Which open items belong in the schedules: every open item (classic), or only reviewed ones (hybrid): matched
  // later, brought forward from a list, or classified by the officer
  const reviewed = x => !hybrid || !!x.g || (x.bf && typeof x.cls !== 'string') || typeof x.cls === 'number';
  for (const m of B.months()) {
    const [y, mo] = m.split('-').map(Number), E = `${m}-${String(new Date(y, mo, 0).getDate()).padStart(2, '0')}`, R = B.recon0(m), e = [];
    const cb = Object.values(S.codes).reduce((t, c) => t + (c.lb || 0), 0) + nl.filter(x => x.date <= E).reduce((t, x) => t + x.amt, 0);
    let printed = null; for (const x of S.bank) if (x.date <= E && x.bal != null) printed = x.bal;
    const bank = printed ?? (S.ob + nb.filter(x => x.date <= E).reduce((t, x) => t + x.amt, 0));
    const openAt = x => x.date <= E && x.amt && (!x.g || gmax[x.g] > E);
    const oL = S.book.filter(x => openAt(x) && !(!x.bf && bS && x.date < bS) && reviewed(x)), oB = S.bank.filter(x => openAt(x) && !(!x.bf && lS && x.date < lS) && reviewed(x));
    const sch = {};
    R.sch.forEach(s => {
      sch[s.n] = s.items.reduce((t, x) => t + Math.abs(x.amt), 0);
      if (sch[s.n] !== s.tot) e.push(`schedule ${s.n} total ${s.tot} differs from its items ${sch[s.n]}`);
      for (const x of s.items) {
        const bk = S.book.includes(x);
        if ((s.n <= 2) !== bk && !(s.n === 4 && x.fee)) e.push(`${x.id} is on the wrong side for schedule ${s.n}`);
        if (s.n === 1 && !(bk && x.amt < 0) && !x.cat) e.push(`${x.id} in schedule 1 is not a cashbook payment`);
        if (s.n === 5 && !(x.amt > 0)) e.push(`${x.id} in schedule 5 is not a credit`);
        if ((s.n === 3 || s.n === 4) && !(x.amt < 0) && !x.fee) e.push(`${x.id} in schedule ${s.n} is not a debit`);
      }
    });
    const inSch = new Set(R.sch.flatMap(s => s.items));
    for (const x of [...oL, ...oB]) if (!inSch.has(x)) e.push(`${x.id} is open but in no schedule`);
    for (const x of inSch) if (!oL.includes(x) && !oB.includes(x)) e.push(`${x.id} is in a schedule but should not be`);
    // Exceptions (requires correction, left unresolved) open at the month end: on the face of the statement, added when
    // the item raises the bank side against the cashbook, deducted otherwise
    const imp = x => S.book.includes(x) ? -x.amt : x.amt;
    const ex = hybrid ? [...S.book, ...S.bank].filter(x => openAt(x) && !(!x.bf && (S.book.includes(x) ? bS : lS) && x.date < (S.book.includes(x) ? bS : lS)) && (x.cls === 'err' || x.cls === 'hold')) : [];
    const exNet = ex.reduce((t, x) => t + imp(x), 0);
    if (hybrid) {
      const onFace = (R.xl || []).flatMap(l => l.items.map(x => [x, l]));
      if (onFace.length !== ex.length) e.push(`${onFace.length} exception(s) on the statement vs ${ex.length} independent`);
      for (const [x, l] of onFace) { if (!ex.includes(x)) e.push(`${x.id} is shown as an exception but should not be`); if (l.t !== x.cls || l.add !== imp(x) > 0) e.push(`${x.id} is on the wrong exception line`); }
      if ((R.xadd || 0) - (R.xless || 0) !== exNet) e.push(`exceptions net ${(R.xadd || 0) - (R.xless || 0)} vs independent ${exNet}`);
    }
    const calc = cb + sch[1] + sch[5] - sch[2] - sch[3] - sch[4] + exNet;
    if (cb !== R.lc) e.push(`cashbook ${R.lc} vs independent ${cb}`);
    if (bank !== R.actual) e.push(`bank ${R.actual} vs independent ${bank}`);
    if (calc !== R.calc) e.push(`adjusted ${R.calc} vs independent ${calc}`);
    if (bank - calc !== R.diff) e.push(`difference ${R.diff} vs independent ${bank - calc}`);
    if (R.add !== sch[1] + sch[5] || R.less !== sch[2] + sch[3] + sch[4]) e.push('add or less total');
    res.push({ m, diff: (bank - calc) / 100, errors: e });
  }
  return res;
}

// ---------- X1: Excel round trip (in the page: the app's own workbook code and the bundled xlsx library)
function excelInPage() {
  const B = window.__BRS, ms = B.months(), sheets = B.workbook(ms[ms.length - 1], true);
  const wb = XLSX.utils.book_new(); sheets.forEach(sh => XLSX.utils.book_append_sheet(wb, B.toSheet(sh), sh.name));
  const back = XLSX.read(XLSX.write(wb, { type: 'base64', bookType: 'xlsx' }), { type: 'base64' }), out = {};
  for (const n of back.SheetNames) { out[n] = {}; const ws = back.Sheets[n]; for (const a in ws) if (a[0] !== '!') out[n][a] = { v: ws[a].v, f: ws[a].f } }
  const bd = B.S.bank.filter(x => !x.bf).map(x => x.date.slice(0, 7)).sort(), noBank = m => bd.length > 0 && (m < bd[0] || m > bd[bd.length - 1]);
  const screen = ms.map(m => { const R = B.recon0(m); return { m, noBank: noBank(m), lc: R.lc, calc: R.calc, actual: R.actual, diff: R.diff, sch: R.sch.map(s => ({ n: s.n, t: s.t, tot: s.tot, k: s.items.length })) } });
  return { names: back.SheetNames, out, screen };
}
function evalWB(sheets) {
  const cache = {};
  const val = (sh, a) => { const k = sh + '!' + a; if (k in cache) return cache[k]; const c = (sheets[sh] || {})[a]; return cache[k] = !c ? 0 : c.f ? ev(sh, c.f) : typeof c.v === 'number' ? c.v : 0 };
  const ev = (sh, f) => {
    let s = f.replace(/SUM\(([A-Z]+)(\d+):([A-Z]+)(\d+)\)/g, (_, c1, r1, c2, r2) => { let t = 0; for (let r = +r1; r <= +r2; r++) t += val(sh, c1 + r); return '(' + t + ')' });
    s = s.replace(/'([^']+)'!([A-Z]+\d+)/g, (_, s2, a) => '(' + val(s2, a) + ')').replace(/\b([A-Z]{1,2}\d+)\b/g, (_, a) => '(' + val(sh, a) + ')');
    return Function('return ' + s)();
  };
  return val;
}
function excelCheck(r) {
  const val = evalWB(r.out), e = [], MN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], near = (a, b) => Math.abs(a - b) < 0.005;
  for (const M of r.screen) {
    const tag = MN[+M.m.slice(5) - 1] + ' ' + M.m.slice(0, 4), brs = r.names.find(n => n === 'BRS ' + tag);
    if (!brs) { e.push('no BRS sheet for ' + tag); continue }
    const cells = r.out[brs], rowOf = t => Object.keys(cells).filter(a => a[0] === 'A' && String(cells[a].v).startsWith(t)).map(a => +a.slice(1))[0];
    const fin = rowOf('Balance as per Bank Statement'), cb = rowOf('Balance as per Cashbook'), chk = rowOf('Balance on the bank statement (check)'), dif = rowOf('Difference');
    if (!near(val(brs, 'C' + fin), M.calc / 100)) e.push(`${tag} adjusted balance: Excel ${val(brs, 'C' + fin)}, screen ${M.calc / 100}`);
    if (!near(val(brs, 'C' + cb), M.lc / 100)) e.push(`${tag} cashbook balance`);
    // A month the bank statement does not cover has no bank balance or difference: both say so instead of a figure
    if (M.noBank) { const na = row => /^Not available: no bank statement uploaded for this month/.test(String((cells['C' + row] || {}).v)); if (!na(chk)) e.push(`${tag} bank balance should be marked not available (no bank statement)`); if (!na(dif)) e.push(`${tag} difference should be marked not available (no bank statement)`) }
    else {
    if (!near(val(brs, 'C' + chk), M.actual / 100)) e.push(`${tag} bank balance`);
    if (!near(val(brs, 'C' + dif), M.diff / 100)) e.push(`${tag} difference: Excel ${val(brs, 'C' + dif)}, screen ${M.diff / 100}`);
    }
    for (const s of M.sch) {
      const row = rowOf(`${s.t} (Schedule ${s.n})`);
      if (row) { if (!near(val(brs, 'B' + row), s.tot / 100)) e.push(`${tag} schedule ${s.n} line`) } else if (s.tot) e.push(`${tag} schedule ${s.n} missing on the BRS sheet`);
      if (!s.k) continue;
      const sn = r.names.find(n => n.startsWith(s.t.toUpperCase().slice(0, 20)) && n.endsWith(tag));
      if (!sn) { e.push(`${tag} no sheet for schedule ${s.n}`); continue }
      const c = r.out[sn], totRow = Object.keys(c).filter(a => a[0] === 'B' && c[a].v === 'TOTAL').map(a => +a.slice(1))[0];
      const items = Object.keys(c).filter(a => a[0] === 'C' && !c[a].f && typeof c[a].v === 'number').reduce((t, a) => t + c[a].v, 0);
      if (!Object.values(c).some(x => String(x.v).startsWith(`SCHEDULE ${s.n}: ${s.t.toUpperCase()}`))) e.push(`${sn} title`);
      if (!near(val(sn, 'C' + totRow), s.tot / 100)) e.push(`${sn} TOTAL formula ${val(sn, 'C' + totRow)} vs screen ${s.tot / 100}`);
      if (!near(items, s.tot / 100)) e.push(`${sn} items ${items} vs screen ${s.tot / 100}`);
    }
  }
  if (JSON.stringify(r.out).match(/Unpresented Lodgements|UNPRESENTED LODGEMENTS/)) e.push('old Schedule 1 name in the workbook');
  return e;
}

// ---------- INV: safeguard invariants on the engine's own result (before any review)
function invariantsInPage() {
  const B = window.__BRS, S = B.S, api = B.api, e = [], seen = new Map();
  const lines = [...S.bank, ...S.book], isBank = new Set(S.bank);
  for (const x of lines) if (x.g) { if (!S.groups[x.g]) e.push(`${x.id} points to a missing group`) }
  // A line belongs to at most one group by construction (one group field); check no group shares a line object
  for (const [g] of Object.entries(S.groups)) for (const x of lines.filter(r => String(r.g) === g)) { if (seen.has(x)) e.push(`${x.id} in two groups`); seen.set(x, g) }
  const auto = how => !/^manual/.test(how) && !(S.groups && false);
  for (const [g, G] of Object.entries(S.groups)) {
    const ls = lines.filter(r => String(r.g) === g), bk = ls.filter(r => isBank.has(r)), cb = ls.filter(r => !isBank.has(r));
    const sb = bk.reduce((t, r) => t + r.amt, 0), sc = cb.reduce((t, r) => t + r.amt, 0);
    if (bk.length && cb.length && Math.sign(sb) !== Math.sign(sc)) e.push(`group ${g} (${G.how}) joins a bank ${sb > 0 ? 'credit' : 'debit'} with a cashbook ${sc > 0 ? 'receipt' : 'payment'}`);
    const officer = /^manual/.test(G.how) || G.st === 'ok';
    if (!officer && ls.some(r => r.bf)) e.push(`brought-forward item ${ls.find(r => r.bf).id} cleared without the officer (group ${G.how})`);
  }
  // Items in the final schedules that nobody reviewed: never matched, not from a brought-forward list, not classified
  const ms = B.months(); let unrev = 0;
  for (const m of ms) for (const s of B.recon0(m).sch) for (const x of s.items) if (!x.g && !x.bf && typeof x.cls !== 'number') unrev++;
  if (unrev) e.push(`${unrev} schedule entries (item-months) are unreviewed unmatched lines`);
  // Status: never "Reconciled" or "Completed" while anything is unreviewed or pending.
  // Status is set month by month (decision of 11 Dec 2026), so each month is tested on its own: a month may not be
  // Completed while a line dated in or before it is unclassified, or is an unmatched line in a pending suggestion.
  // Brought-forward items are left out: they carry the treatment they had at the end of the earlier period.
  // Engines without a per-month status (classic) are tested on the workspace as a whole, as before.
  if (api) {
    const byId = new Map(lines.map(x => [x.id, x])), sugLines = new Set();
    for (const s of api.suggestions()) for (const o of [s, ...(s.options || [])]) for (const id of [...(o.bank || []), ...(o.book || [])]) sugLines.add(id);
    const unc = api.unclassified();
    for (const m of ms) {
      const st = api.status(m).status; if (st !== 'Reconciled' && st !== 'Completed') continue;
      const upTo = x => x && !x.bf && String(x.date).slice(0, 7) <= m;
      const pend = [...sugLines].map(id => byId.get(id)).filter(x => upTo(x) && !x.g && typeof x.cls !== 'number').length;
      const un = unc.filter(u => upTo(byId.get(u.id) || u)).length;
      if (pend || un) e.push(`${m}: status "${st}" while ${pend} line(s) in pending suggestions and ${un} unreviewed item(s) dated in or before that month remain`);
    }
  } else {
    const st = B.summary().status;
    if (unrev && (st === 'Reconciled' || st === 'Completed')) e.push(`status "${st}" while ${unrev} unreviewed item(s) remain`);
  }
  return e;
}

// ---------- UI page tests
async function uiTests(page, hybrid) {
  const b = (id, date, desc, amt, ref) => ({ id, date, desc, amt, ref: ref || '' });
  // One open, unclassified bank line dated early in January. It keeps every month of a fixture In Progress, so
  // completed-month protection (Task 6A) does not refuse the change a check is testing. It has no counterpart and
  // is not a decision, so it adds nothing to the decision log. T22 and T25 run inside the page, where OPEN does not
  // exist, so they write the same line out in full.
  const OPEN = () => b('B9', '2026-01-05', 'UNIDENTIFIED CREDIT', 123.45);
  const setS = sc => page.evaluate(sc => {
    const B = window.__BRS, k = n => Math.round(n * 100); B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: k(10000000), ends: {} } }, ob: k(10000000) });
    const S = B.S, mk = (r, bk) => ({ id: r.id, date: r.date, desc: r.desc, ref: r.ref || '', amt: k(r.amt), g: 0, ...(bk ? { code: 'C1' } : {}) });
    S.bank = sc.bank.map(r => mk(r)); S.book = sc.book.map(r => mk(r, 1)); B.reconcile(false); B.render();
  }, sc);
  const st = () => page.evaluate(() => { const S = window.__BRS.S; return { groups: Object.entries(S.groups).map(([g, G]) => G.how + ':' + [...S.bank, ...S.book].filter(x => String(x.g) === g).map(x => x.id).sort().join('+')), match: document.getElementById('match').textContent, disabled: document.getElementById('match').disabled } });
  const click = id => page.evaluate(id => { const r = document.querySelector(`.row[data-id="${id}"]`); if (!r) return false; r.click(); return true }, id);
  const toastText = () => page.evaluate(() => (document.querySelector('.toast,#toast') || {}).textContent || '');
  await page.evaluate(() => document.getElementById('goBrs').click()); await page.waitForTimeout(300);

  // T11 manual matching safeguards
  const data = { book: [b('L00', '2026-01-02', 'Receipt 0001', 1000, 'A1'), b('L1', '2026-01-10', 'Receipt No 9 rates', 50000, '9'), b('L3', '2026-01-12', 'Receipt No 11', 20000, '11')],
    bank: [b('B00', '2026-01-02', 'TRF', 1000, 'A1'), b('B1', '2026-01-15', 'TRF TO SUPPLIER', -50000), b('B2', '2026-01-16', 'CASH DEPOSIT', 65000)] };
  await setS(data); await page.evaluate(() => { document.querySelector('[data-page="manual"]').click() });
  await click('B1'); await click('L1'); await page.evaluate(() => document.getElementById('match').click()); await page.waitForTimeout(100);
  let s = await st();
  rec('UI', 'T11a manual match of a bank debit with a cashbook receipt is refused', !s.groups.some(g => g.includes('B1+L1')), s.groups.join(' | '));
  await page.evaluate(() => { window.__BRS.render() });
  await page.evaluate(() => { for (const id of ['B1', 'L1']) document.querySelectorAll('.row.on').forEach(() => 0) });
  await page.evaluate(() => document.getElementById('selClr') && document.getElementById('selClr').click());
  await click('B2'); await click('L3'); s = await st();
  const before = s.groups.length; await page.evaluate(() => document.getElementById('match').click()); await page.waitForTimeout(100);
  const s2 = await st(), noReason = s2.groups.length === before;
  let withReason = false;
  if (noReason && await page.evaluate(() => !!document.getElementById('mReason'))) {
    await page.fill('#mReason', 'Teller deposit includes another receipt; investigating').catch(() => page.evaluate(() => { const i = document.getElementById('mReason'); i.value = 'Teller deposit includes another receipt; investigating'; i.dispatchEvent(new Event('input', { bubbles: true })) }));
    await page.evaluate(() => document.getElementById('match').click()); await page.waitForTimeout(100);
    const s3 = await page.evaluate(() => { const S = window.__BRS.S; const g = Object.values(S.groups).find(G => G.reason); return g ? { reason: g.reason, by: g.by } : null });
    withReason = !!(s3 && s3.reason);
  }
  rec('UI', 'T11b unequal amounts cannot be matched without a reason', noReason, `button read "${s.match}"; groups before ${before}, after ${s2.groups.length}`);
  rec('UI', 'T11c unequal amounts can be matched with a reason, and the reason and officer are recorded', withReason, withReason ? 'reason recorded' : 'no reason field or not recorded');
  const matchedRow = await page.evaluate(() => { const S = window.__BRS.S, x = [...S.bank, ...S.book].find(r => r.g); if (!x) return 'none'; const r = document.querySelector(`.row[data-id="${x.id}"]`); if (!r) return 'not shown in the open list'; r.click(); return window.__BRS.S && document.querySelectorAll('.row.on').length ? 'selectable' : 'not selectable' });
  rec('UI', 'T11d an already-matched line cannot be selected again', matchedRow !== 'selectable', matchedRow);

  // T12 schedule override options offered for each kind of open line
  const k12 = { book: [b('L00', '2026-01-02', 'Receipt 0001', 1000, 'A1'), b('LP', '2026-01-10', 'PV 702 Supplier', -30000, '702'), b('LR', '2026-01-11', 'Receipt No 701 remittance', 40000, '701')],
    bank: [b('B00', '2026-01-02', 'TRF', 1000, 'A1'), b('BD', '2026-01-13', 'NAPS PAYMENT FIRS', -5000), b('BC', '2026-01-14', 'INTEREST ON CURRENT ACCT', 310)] };
  await setS(k12);
  const opts = await page.evaluate(() => {
    const B = window.__BRS; if (B.api) for (const u of B.api.unclassified()) B.api.classify(u.id, u.proposed, { by: 'Test officer' });
    B.render(); document.querySelector('[data-page="schedules"]').click(); B.render();
    const o = {}; for (const id of ['LP', 'LR', 'BD', 'BC']) { const sel = document.querySelector(`select[data-cat="${id}"]`); o[id] = sel ? [...sel.options].map(x => x.value).filter(v => /^\d$/.test(v)).join(',') : 'no selector' } return o });
  const ok12 = opts.LP === '1' && opts.LR === '2' && opts.BD === '3,4' && (opts.BC === '5' || opts.BC === 'no selector');
  rec('UI', 'T12 schedule overrides offer only treatments that suit the side and sign', ok12, `payment ${opts.LP}; receipt ${opts.LR}; bank debit ${opts.BD}; bank credit ${opts.BC}`);

  // T6 duplicate brought-forward loads: manual add twice, the same list file twice
  await setS({ book: [b('L00', '2026-01-02', 'Receipt 0001', 1000, 'A1')], bank: [b('B00', '2026-01-02', 'TRF', 1000, 'A1'), OPEN()] });
  await page.evaluate(() => { document.querySelector('[data-page="files"]').click(); document.getElementById('bfBox').open = true; window.__BRS.render() });
  for (let i = 0; i < 2; i++) {
    await page.fill('#bfD', '2025-12-18'); await page.fill('#bfT', 'PV 1999 Supplier payment'); await page.fill('#bfA', '80,000'); await page.selectOption('#bfS', '1');
    await page.click('#bfAdd'); await page.waitForTimeout(150);
  }
  const nAdd = await page.evaluate(() => window.__BRS.S.book.filter(x => x.bf).length);
  rec('UI', 'T6a the same item added twice by hand is kept once', nAdd === 1, `${nAdd} copies kept`);
  const csv = path.join(os.tmpdir(), `brs-bf-${process.pid}.csv`);
  fs.writeFileSync(csv, 'Date,Description,Amount\n2025-12-20,PV 1777 Supplier payment,40000\n2025-12-22,PV 1778 Supplier payment,25000\n');
  for (let i = 0; i < 2; i++) { await page.selectOption('#bfUS', '1'); await page.evaluate(() => { document.getElementById('bfFile').value = '' }); await page.setInputFiles('#bfFile', csv); await page.waitForTimeout(500) }
  fs.rmSync(csv, { force: true });
  const nFile = await page.evaluate(() => window.__BRS.S.book.filter(x => x.bf && /177[78]/.test(x.desc)).length);
  rec('UI', 'T6b the same list uploaded twice is kept once', nFile === 2, `${nFile} items kept from two uploads of a 2-item list`);
  const origin = await page.evaluate(() => window.__BRS.S.book.filter(x => x.bf).map(x => x.org ? (x.org.src || JSON.stringify(x.org)) : 'none'));
  rec('UI', 'T6c each brought-forward item keeps its origin', origin.every(o => o !== 'none'), origin.join('; '));

  // T8 copy from a saved reconciliation that does not balance; T6d the copy repeated
  const saved = await page.evaluate(async () => {
    const B = window.__BRS, k = n => Math.round(n * 100);
    // Reconciliation A for December 2025, left with a difference: saved through the app's own storage
    B.S = Object.assign(B.empty(), { info: { name: 'Account A December' }, codes: { C1: { lb: k(1000000), ends: {} } }, ob: k(1000000) });
    const S = B.S; S.book = [{ id: 'a1', date: '2025-12-10', desc: 'PV 1999 Supplier payment', ref: '1999', amt: k(-80000), g: 0, code: 'C1' }];
    S.bank = [{ id: 'a2', date: '2025-12-05', desc: 'SMS ALERT', ref: '', amt: k(-50), g: 0 }, { id: 'a3', date: '2025-12-28', desc: 'UNKNOWN CREDIT', ref: '', amt: k(5000), g: 0 }];
    S.ob = k(1000000) + 777; // a wrong opening balance leaves an unexplained difference
    B.reconcile(false); if (B.api) for (const u of B.api.unclassified()) B.api.classify(u.id, u.proposed, { by: 'Test officer' });
    B.render(); return true });
  await page.waitForTimeout(700);
  await page.evaluate(() => { location.hash = '#home' }); await page.waitForTimeout(300);
  await page.evaluate(() => document.getElementById('goBrs').click()); await page.waitForTimeout(300);
  await setS({ book: [b('L00', '2026-01-02', 'Receipt 0001', 1000, 'A1')], bank: [b('B00', '2026-01-02', 'TRF', 1000, 'A1'), OPEN()] });
  await page.evaluate(() => { document.querySelector('[data-page="files"]').click(); document.getElementById('bfBox').open = true; window.__BRS.render() });
  const hasFrom = await page.evaluate(() => [...document.getElementById('bfFrom').options].some(o => o.value));
  let warn = '', nCopy = -1;
  if (saved && hasFrom) {
    await page.evaluate(() => { const o = [...document.getElementById('bfFrom').options].find(o => /Account A/.test(o.textContent)); if (o) document.getElementById('bfFrom').value = o.value });
    await page.click('#bfGet'); await page.waitForTimeout(500); warn = await toastText();
    await page.click('#bfGet'); await page.waitForTimeout(500);
    nCopy = await page.evaluate(() => window.__BRS.S.book.filter(x => x.bf).length + window.__BRS.S.bank.filter(x => x.bf).length);
  }
  rec('UI', 'T8 copying from a reconciliation that does not balance gives a warning', /not (complete|balance|reconciled)|difference|warning|In Progress/i.test(warn), warn || (hasFrom ? 'no message' : 'saved reconciliation not offered'));
  rec('UI', 'T6d copying the same reconciliation twice does not duplicate', nCopy >= 0 && nCopy <= 3, `${nCopy} brought-forward items after two copies`);

  // T14 status of a balancing reconciliation with unreviewed items or pending suggestions (A2: wrong but balancing)
  // A2 with the cheque numbers taken off the bank lines: two candidates of one amount linked by name only, so they wait
  // as suggestions (with the numbers, the right pairs score 85 and are matched automatically)
  const a20 = scenarios.find(x => x.id.startsWith('A2')), a2 = JSON.parse(JSON.stringify(a20));
  a2.bank.forEach(x => { x.desc = x.desc.replace(/\d+/g, '').replace(/\s+/g, ' ').trim(); x.ref = ''; });
  await runScenario(page, a2, { noReview: true });
  const t14 = await page.evaluate(() => { const B = window.__BRS; return { summary: B.summary().status, month: B.api ? B.api.status('2026-01').status : null, pending: B.api ? B.api.suggestions().length : 0, diff: B.recon0('2026-01').diff } });
  rec('UI', 'T14 a zero-difference month with wrong or unconfirmed matches is not shown as Reconciled or Completed', !/^(Reconciled|Completed)$/.test(t14.summary) && t14.month !== 'Completed', JSON.stringify(t14));

  // T15 reopening a reconciliation saved by an older engine version: its matches must not change
  const t15 = await page.evaluate(async () => {
    const id = 'wT15' + Date.now().toString(36), B = window.__BRS, k = n => Math.round(n * 100);
    const st = Object.assign(B.empty(), { info: { name: 'Old version' }, codes: { C1: { lb: 0, ends: {} } }, mv: 4, next: 3 });
    st.book = [{ id: 'o1', date: '2026-01-05', desc: 'Receipt 1', ref: '', amt: k(100), g: 1, code: 'C1' }, { id: 'o2', date: '2026-01-06', desc: 'Receipt 2', ref: '', amt: k(100), g: 0, code: 'C1' }];
    st.bank = [{ id: 'p1', date: '2026-01-20', desc: 'DEPOSIT', ref: '', amt: k(100), g: 1 }, { id: 'p2', date: '2026-01-21', desc: 'DEPOSIT', ref: '', amt: k(100), g: 0 }];
    st.groups = { 1: { how: 'manual', n: 2 } };
    st.book[0].g = 1; st.bank[0].g = 1;
    // o2 and p2 were left open on purpose by the officer; the old engine would pair them on reopening
    const req = indexedDB.open('recon', 1); const db = await new Promise(ok => { req.onsuccess = () => ok(req.result) });
    await new Promise(ok => { const t = db.transaction('ws', 'readwrite'); t.objectStore('ws').put(st, id); t.oncomplete = ok });
    await window.loadWS(id);
    const S = window.__BRS.S; return { groups: Object.keys(S.groups).length, o2: S.book.find(x => x.id === 'o2').g, p2: S.bank.find(x => x.id === 'p2').g };
  });
  rec('UI', 'T15 reopening a reconciliation saved by an older engine does not change its matches', t15.groups === 1 && !t15.o2 && !t15.p2, JSON.stringify(t15));

  // T18 a match made by hand before the safeguards, joining two charges with two unrelated receipts (seen on live data,
  // 11 Dec 2026): it is listed for the officer, keeps the month In Progress, and one action keeps the part that balances
  if (hybrid) {
    const t18 = await page.evaluate(() => {
      const B = window.__BRS, k = v => Math.round(v * 100); B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
      const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
      S.bank = [['B1', '2026-01-30', 'Account Maintenance Charge 1310007068', -864288.69], ['B2', '2026-01-30', 'Value Added Tax', -64821.65]].map(r => mk(r));
      S.book = [['L1', '2026-01-30', 'Receiv Misc Rec 1210155185 Misc Rece Receipt No: FMR', -864288.69], ['L2', '2026-01-30', 'Receiv Misc Rec 1239804535 Misc Rece Receipt No: BANK', -64821.65],
        ['L3', '2026-02-18', 'Receiv Misc Rec 1213837587 Misc Rece Receipt No: FMR', 19718244.12], ['L4', '2026-02-19', 'Receiv Misc Rec 1213837588 Misc Rece Receipt No: FMR', 58143477.52]].map(r => mk(r, 1));
      const g = S.next++; S.groups[g] = { how: 'manual', n: 6, by: 'Earlier officer' }; [...S.bank, ...S.book].forEach(x => x.g = g); B.render();
      const before = { listed: B.api.manualToCheck().length, jan: B.api.status('2026-01').status };
      B.api.fixManual(g, 'keep');
      const after = { listed: B.api.manualToCheck().length, kept: [...S.bank, ...S.book].filter(x => x.g === g).map(x => x.id).sort().join('+'), released: [...S.bank, ...S.book].filter(x => !x.g).map(x => x.id).join('+') };
      return { before, after };
    });
    rec('UI', 'T18 a match made by hand that the current rules would refuse is listed, holds the month open, and keeps only the part that balances in one action',
      t18.before.listed === 1 && t18.before.jan === 'In Progress' && t18.after.listed === 0 && t18.after.kept === 'B1+B2+L1+L2' && t18.after.released === 'L3+L4', JSON.stringify(t18));
  }

  // T19 every decision can be undone from the decision log; T20 an item in a schedule can be set back to not classified
  if (hybrid) {
    const t19 = await page.evaluate(async () => {
      const B = window.__BRS, k = v => Math.round(v * 100), A = B.api; B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
      const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
      S.bank = [['B1', '2026-01-30', 'Account Maintenance Charge 1310007068', -864288.69], ['B2', '2026-01-30', 'Value Added Tax', -64821.65], ['B3', '2026-01-20', 'POS CREDIT', 5000]].map(r => mk(r));
      S.book = [['L1', '2026-01-30', 'Receiv Misc Rec 1210155185 Misc Rece Receipt No: FMR', -864288.69], ['L2', '2026-01-30', 'Receiv Misc Rec 1239804535 Misc Rece Receipt No: BANK', -64821.65], ['L3', '2026-01-25', 'PV 501 supplier', -7000]].map(r => mk(r, 1));
      B.reconcile(false); B.render();
      const snapS = () => JSON.stringify({ g: Object.keys(S.groups).length, rej: Object.keys(S.rej || {}).sort(), cls: [...S.bank, ...S.book].map(x => x.cls ?? null) });
      const start = snapS(), sg = A.suggestions(), n0 = (S.log || []).length;
      A.confirm(sg.find(s => s.bank.includes('B1')).id, {}); A.reject(sg.find(s => s.bank.includes('B2')).id, {}); A.classify('L3', 1, {}); A.classify('B3', 5, {}); A.classify('B3', 'hold', {});
      const n1 = S.log.length, msgs = []; for (let i = n1 - 1; i >= n0; i--) msgs.push(A.undoDecision(i));
      const t19 = { decisions: n1 - n0, undone: msgs.filter(m => /^Undone/.test(m)).length, sameAsStart: snapS() === start, again: A.undoDecision(n1 - 1) };
      A.classify('L3', 1, {}); S.mon = '2026-01'; B.render(); document.querySelector('#ptabs [data-page="schedules"]').click(); await new Promise(r => setTimeout(r, 200));
      const sel = document.querySelector('select[data-cat="L3"]'), hasOpt = !!sel && [...sel.options].some(o => o.value === '' && /Not classified/.test(o.textContent));
      if (sel) { sel.value = ''; sel.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 200)); }
      return { t19, t20: { hasOpt, cls: S.book.find(x => x.id === 'L3').cls ?? null, toClassify: A.unclassified().some(u => u.id === 'L3') } };
    });
    rec('UI', 'T19 each decision (confirm, reject, classify) can be undone from the decision log, once', t19.t19.decisions === 5 && t19.t19.undone === 5 && t19.t19.sameAsStart && /already/.test(t19.t19.again), JSON.stringify(t19.t19));
    rec('UI', 'T20 an item in a schedule can be set back to Not classified', t19.t20.hasOpt && t19.t20.cls === null && t19.t20.toClassify, JSON.stringify(t19.t20));
  }

  // T21 counts follow the selected month: the tab bar, the status line (which names what makes up the difference)
  // and To review, which opens on the month's suggestions with a switch to all months
  if (hybrid) {
    const t21 = await page.evaluate(async () => {
      const B = window.__BRS, k = v => Math.round(v * 100), A = B.api, w = () => new Promise(r => setTimeout(r, 200));
      B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
      const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
      S.bank = [['B1', '2026-04-03', 'NIP TRANSFER PV 77 SUPPLIER', -150000], ['B2', '2026-03-31', 'INWARD TRF FROM MINISTRY', 298850], ['B3', '2026-04-28', 'INWARD TRF REFUND', 41000]].map(r => mk(r));
      // each pair spans two months, so it stays a suggestion (same amount in the same month is matched automatically)
      S.book = [['L1', '2026-03-31', 'PV 77 VENDOR', -150000], ['L2', '2026-04-02', 'Receiv Misc Rec 99 Receipt No: FMR', 298850], ['L3', '2026-05-03', 'Receiv Misc Rec 100', 41000]].map(r => mk(r, 1));
      B.reconcile(false); S.mon = '2026-03'; B.render(); await w();
      const o = { sugs: A.suggestions().length, status: document.querySelector('.stbox').innerText, tab: document.querySelector('#ptabs [data-page="manual"]').innerText };
      document.querySelector('[data-go="review"]').click(); await w();
      o.month = document.querySelectorAll('#rvList .rv').length; o.page = document.querySelector('#ptabs [aria-pressed="true"]').dataset.page;
      document.querySelector('[data-rvall]').click(); await w(); o.all = document.querySelectorAll('#rvList .rv').length;
      return o;
    });
    rec('UI', 'T21 the tab bar, status line and To review count the selected month, and the status line says what makes up the difference',
      t21.sugs === 3 && /differs by 448,850\.00/.test(t21.status) && /2 suggestions \(2 lines\) waiting under To review \(accounts for all of the difference\)/.test(t21.status)
      && /2 to review · 2 open lines in Mar/.test(t21.tab) && /all months 6 open, 3 to review/.test(t21.tab) && t21.page === 'manual' && t21.month === 2 && t21.all === 3, JSON.stringify(t21));
  }

  // T22 the decision log shows the cash book and bank amounts side by side, sorts by month or amount, and Undo still
  // reverses the entry it sits on after sorting
  if (hybrid) {
    const t22 = await page.evaluate(async () => {
      const B = window.__BRS, k = v => Math.round(v * 100), A = B.api, w = () => new Promise(r => setTimeout(r, 150));
      B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
      const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
      S.bank = [['B1', '2026-01-30', 'Account Maintenance Charge 1310007068', -864288.69], ['B3', '2026-03-31', 'INWARD TRF FROM MINISTRY', 298850], ['B9', '2026-01-05', 'UNIDENTIFIED CREDIT', 123.45]].map(r => mk(r));
      S.book = [['L1', '2026-01-30', 'Receiv Misc Rec 1210155185 Misc Rece Receipt No: FMR', -864288.69], ['L3', '2026-04-02', 'Receiv Misc Rec 99 Receipt No: FMR', 298850], ['L4', '2026-02-11', 'PV 9 supplier', -7000]].map(r => mk(r, 1));
      B.reconcile(false); B.render();
      const sg = A.suggestions(); A.confirm(sg.find(s => s.bank.includes('B3')).id, {}); A.classify('L4', 1, {}); A.confirm(sg.find(s => s.bank.includes('B1')).id, {}); B.render(); document.getElementById('lgBox').open = true;
      const read = () => [...document.querySelectorAll('#lgList tbody tr')].map(t => [...t.cells].slice(3, 6).map(c => c.innerText).join('|'));
      const sort = async v => { const el = document.querySelector('[data-lgs]'); el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); await w(); return read(); };
      const o = { month: await sort('month'), amount: await sort('amount') };
      [...document.querySelectorAll('#lgList tbody tr')].find(t => /Classified/.test(t.innerText)).querySelector('[data-lgu]').click(); await w();
      o.l4 = S.book.find(x => x.id === 'L4').cls ?? null; o.b1 = !!S.bank.find(x => x.id === 'B1').g; return o;
    });
    rec('UI', 'T22 the decision log shows cash book and bank amounts side by side, sorts by month and by amount, and Undo keeps to its row',
      t22.month.join(';') === 'Jan 2026|−864,288.69|−864,288.69;Feb 2026|−7,000.00|;Mar 2026|298,850.00|298,850.00'
      && t22.amount.join(';') === 'Jan 2026|−864,288.69|−864,288.69;Mar 2026|298,850.00|298,850.00;Feb 2026|−7,000.00|'
      && t22.l4 === null && t22.b1, JSON.stringify(t22));
  }

  // T23 the Excel download carries the decision log, oldest first, with numeric cash book and bank amounts
  if (hybrid) {
    const t23 = await page.evaluate(async () => {
      const B = window.__BRS, k = v => Math.round(v * 100), A = B.api;
      B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
      const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
      S.bank = [['B1', '2026-01-30', 'Account Maintenance Charge 1310007068', -864288.69]].map(r => mk(r));
      S.book = [['L1', '2026-01-30', 'Receiv Misc Rec 1210155185 Misc Rece Receipt No: FMR', -864288.69], ['L4', '2026-01-11', 'PV 9 supplier', -7000]].map(r => mk(r, 1));
      B.reconcile(false); S.mon = '2026-01'; S.book[0].ref = 'FMR 1210155185'; const before = B.workbook('2026-01', false).some(x => x.name === 'DECISION LOG');
      A.confirm(A.suggestions()[0].id, { reason: 'agreed to bank advice' }); A.classify('L4', 1, {});
      const sh = B.workbook('2026-01', false), lg = sh.find(x => x.name === 'DECISION LOG');
      await B.load(B.XLIB); const wb = XLSX.utils.book_new(); sh.forEach(x => XLSX.utils.book_append_sheet(wb, B.toSheet(x), x.name));
      const back = XLSX.read(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }), { type: 'array' }), ws = back.Sheets['DECISION LOG'];
      const v = a => ws && ws[a] ? ws[a].v : null;
      return { before, last: sh[sh.length - 1].name, rows: lg ? lg.rows.length : 0, head: ['A1', 'B1', 'C1', 'D1', 'E1', 'F1', 'G1', 'H1', 'I1'].map(v).join('|'), r2: ['A2', 'B2', 'C2', 'D2', 'E2', 'F2', 'G2', 'I2'].map(v), f3: v('F3') };
    });
    rec('UI', 'T23 the Excel DECISION LOG gives reporting month, reference, description, both amounts, decision, officer, date and time, and reason',
      !t23.before && t23.last === 'DECISION LOG' && t23.rows === 3
      && t23.head === 'Reporting month|Reference|Description|Cash book amount|Bank amount|Decision|Officer|Date and time (WAT)|Reason or note'
      && t23.r2[0] === 'Jan 2026' && t23.r2[1] === 'Cash book: FMR 1210155185 | Bank: —' && /^Cash book: 30-Jan-2026 Receiv Misc Rec .* \| Bank: 30-Jan-2026 Account Maintenance Charge/.test(t23.r2[2])
      && t23.r2[3] === -864288.69 && t23.r2[4] === -864288.69 && t23.r2[5] === 'Confirmed · One-to-one' && t23.r2[6] === 'Test Officer' && t23.r2[7] === 'agreed to bank advice'
      && t23.f3 === 'Classified: Schedule 1 (Unpresented Payments)', JSON.stringify(t23));
  }

  // T25 (Task 5) the decision log names the lines by date, details and reference, gives Lagos time, shows the amount a
  // knock-off reverses, and says when older decisions have been removed to save space
  if (hybrid) {
    const t25 = await page.evaluate(async () => {
      const B = window.__BRS, k = v => Math.round(v * 100), A = B.api;
      B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
      const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: r[4] || '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
      S.bank = [['B1', '2026-01-30', 'Account Maintenance Charge', -864288.69], ['B9', '2026-01-05', 'UNIDENTIFIED CREDIT', 123.45]].map(r => mk(r));
      S.book = [['L1', '2026-01-30', 'Receiv Misc Rec Receipt No: FMR', -864288.69, 'FMR 1210155185'], ['L5', '2026-01-12', 'Receipt No 77 rates', 50000, 'R77'], ['L6', '2026-01-14', 'REVERSAL rates', -50000, 'X12']].map(r => mk(r, 1));
      B.reconcile(false); S.mon = '2026-01';
      for (const s of A.suggestions()) A.confirm(s.id, s.options ? { option: 0 } : {});
      B.render(); document.getElementById('lgBox').open = true;
      const rows = [...document.querySelectorAll('#lgList tbody tr')].map(t => [...t.cells].map(c => c.innerText));
      const one = rows.find(r => /Account Maintenance/.test(r[6])), ko = rows.find(r => /REVERSAL/.test(r[6]));
      const at = S.log[0].at, wat = new Date(Date.parse(at) + 36e5).toISOString().slice(11, 16);
      const sh = B.workbook('2026-01', false).find(x => x.name === 'DECISION LOG'), xr = sh.rows.find(r => /REVERSAL/.test(JSON.stringify(r)));
      // the cap: fill the log to just below it, then two more decisions
      const n0 = S.log.length; for (let i = n0; i < 4999; i++) S.log.unshift({ at, by: 'Test Officer', act: 'classify', lines: 'X' + i });
      S.book.push(mk(['L7', '2026-01-20', 'PV 12 supplier', -7000], 1), mk(['L8', '2026-01-21', 'PV 13 supplier', -9000], 1));
      A.classify('L7', 1, {}); A.classify('L8', 1, {}); B.render(); await new Promise(r => setTimeout(r, 50));
      return { one: one && one[6], kocb: ko && ko[4], time: one && one[0], wat, xcb: xr && xr[3], xnote: xr && xr[8], len: S.log.length, cut: S.logCut, note: document.getElementById('lgList').innerText.includes('1 older decision was removed'), toast: document.getElementById('toast').textContent };
    });
    rec('UI', 'T25 the decision log reads lines by date, details and reference, in Lagos time, shows the amount a knock-off reverses, and reports removed entries',
      /Cash book: 30-Jan-2026 Receiv Misc Rec Receipt No: FMR \(ref FMR 1210155185\)/.test(t25.one) && /Bank: 30-Jan-2026 Account Maintenance Charge/.test(t25.one) && !/\bL1\b|\bB1\b/.test(t25.one)
      && t25.time.endsWith(t25.wat + ' WAT') && /50,000\.00\s*reversed/.test(t25.kocb) && t25.xcb && t25.xcb.v === 50000 && /^Knock-off: the amount shown is the amount reversed/.test(t25.xnote)
      && t25.len === 5000 && t25.cut === 1 && t25.note && /decision log holds 5,000 decisions/.test(t25.toast), JSON.stringify(t25));
  }

  // T26 exceptions stay on the face of the statement: requires correction and left unresolved each get their own line
  // in Add or Less, the statement agrees with the bank, the status is Completed with Exceptions, and Excel lists them
  if (hybrid) {
    const t26 = await page.evaluate(() => {
      const B = window.__BRS, k = v => Math.round(v * 100), A = B.api;
      B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
      const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
      S.bank = [['B1', '2026-01-10', 'UNKNOWN CREDIT', 2500], ['B2', '2026-01-12', 'DEBIT QUERY', -800]].map(r => mk(r));
      S.book = [['L1', '2026-01-15', 'Receipt posted twice', 4000], ['L2', '2026-01-18', 'PV 44 wrong amount', -600]].map(r => mk(r, 1));
      B.reconcile(false); S.mon = '2026-01';
      A.classify('B1', 'err', { reason: 'not ours' }); A.classify('L1', 'err', { reason: 'duplicate' }); A.classify('B2', 'hold', {}); A.classify('L2', 'hold', {});
      document.querySelector('[data-page="statement"]').click(); B.render();
      const rows = [...document.querySelectorAll('#rs tbody tr')].map(t => t.innerText.replace(/\s+/g, ' ').trim());
      const R = B.recon0('2026-01'), wb = B.workbook('2026-01', false), st = wb.find(x => /^BRS /.test(x.name)), ex = wb.find(x => /^EXCEPTIONS/.test(x.name));
      const txt = r => r.map(c => c && typeof c === 'object' ? (c.v ?? '') : c ?? '').join('|');
      return { rows, diff: R.diff, status: A.status('2026-01').status, st: st.rows.map(txt), ex: ex ? ex.rows.map(txt) : null, names: wb.map(x => x.name) };
    });
    const has = (a, re) => a.some(r => re.test(r));
    rec('UI', 'T26 exceptions stay on the face of the statement, each treatment on its own line in Add or Less, and Excel lists them',
      has(t26.rows, /^Items requiring correction \(Exceptions, 1\) 2,500\.00/) && has(t26.rows, /^Items requiring correction \(Exceptions, 1\) 4,000\.00/)
      && has(t26.rows, /^Items left unresolved \(Exceptions, 1\) 600\.00/) && has(t26.rows, /^Items left unresolved \(Exceptions, 1\) 800\.00/)
      && t26.diff === 0 && t26.status === 'Completed with Exceptions'
      && has(t26.st, /^Items requiring correction \(Exceptions, 1\)\|2500\|/) && has(t26.st, /^Difference\|\|0$/)
      && !!t26.ex && has(t26.ex, /^ITEMS REQUIRING CORRECTION: ADDED ON THE STATEMENT/) && has(t26.ex, /Cash book\|Receipt posted twice\|Requires correction\|4000/),
      JSON.stringify(t26));
  }

  // T16 replacing an uploaded file after the officer has confirmed matches (outside the Task 3 scope: recorded only)
  rec('UI', 'T16 confirmed matches survive replacing an uploaded file (not in Task 3 scope; not automated)', null, 'Not run: replacing a file re-reads every line, and keeping confirmations across a replaced file was not part of Task 3');
}

// ---------- P1 performance: 500,000-line cashbook, 500,000-line bank statement
async function perf(page) {
  const r = await page.evaluate(() => {
    const B = window.__BRS, k = n => Math.round(n * 100); B.S = Object.assign(B.empty(), { codes: { C1: { lb: 0, ends: {} } } });
    const S = B.S, N = 500000; let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < N; i++) {
      const m = 1 + (i % 12), d = 1 + (i % 28), amt = k(1000 + Math.floor(rnd() * 900000)) * (i % 3 ? 1 : -1), ref = String(100000 + i);
      S.book.push({ id: 'L' + i, date: `2026-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, desc: (amt > 0 ? 'Receipt No ' : 'PV ') + ref + ' MDA', ref, amt, g: 0, code: 'C1' });
      if (i % 10) S.bank.push({ id: 'B' + i, date: `2026-${String(m).padStart(2, '0')}-${String(Math.min(28, d + 2)).padStart(2, '0')}`, desc: (amt > 0 ? 'NIP FROM ' : 'TRF ') + ref, ref: '00' + ref, amt, g: 0 });
      else S.bank.push({ id: 'B' + i, date: `2026-${String(m).padStart(2, '0')}-15`, desc: 'POS SETTLEMENT', ref: '', amt: k(500 + (i % 997)), g: 0 });
    }
    const t0 = performance.now(), out = B.reconcile(false), ms = performance.now() - t0;
    const t1 = performance.now(); B.recon0('2026-12'); const ms2 = performance.now() - t1;
    return { lines: S.book.length + S.bank.length, matchMs: Math.round(ms), statementMs: Math.round(ms2), summary: out, matched: S.book.filter(x => x.g).length };
  });
  rec('P1', '500,000-line cashbook and 500,000-line bank statement', r.matchMs < 60000, `${r.lines.toLocaleString()} lines; matching ${(r.matchMs / 1000).toFixed(1)} s; December statement ${r.statementMs} ms; ${r.matched.toLocaleString()} cashbook lines matched automatically; ${JSON.stringify(r.summary)}`);
}

(async () => {
  const app = await launch(), page = app.page, info = appInfo();
  const hybrid = await page.evaluate(() => !!window.__BRS.api);
  const engineName = hybrid ? 'hybrid' : 'classic';
  console.log(`Checks on index.html ${info.commit}${info.indexHtmlEdited ? ' (edited)' : ''}, ${engineName} engine`);
  try {
    if (want('R1') || want('X1') || want('INV')) {
      if (want('X1')) await page.evaluate(() => window.__BRS.load(window.__BRS.XLIB));
      for (const sc of scenarios) {
        // State 1: the engine's own result. State 2 (hybrid): after the simulated officer review.
        await runScenario(page, sc, { noReview: true });
        const states = [['engine', null]];
        if (want('INV')) { const e = await page.evaluate(invariantsInPage); rec('INV', sc.id, !e.length, e.join('; ')) }
        if (hybrid) states.push(['reviewed', true]);
        for (const [label, rev] of states) {
          if (rev) await page.evaluate(reviewInPage, sc.expect || {});
          if (want('R1')) { const r = await page.evaluate(recalcInPage), bad = r.filter(x => x.errors.length); rec('R1', `${sc.id} (${label})`, !bad.length, `${r.length} month(s)` + (bad.length ? ': ' + bad.map(x => x.m + ' ' + x.errors.join(', ')).join(' / ') : '')); }
          if (want('X1')) { const r = await page.evaluate(excelInPage), e = excelCheck(r); rec('X1', `${sc.id} (${label})`, !e.length, `${r.names.length} sheets` + (e.length ? ': ' + e.join('; ') : '')); }
        }
      }
    }
    if (want('UI')) await uiTests(page, hybrid);
    if (want('P1')) await perf(page);
  } finally { if (app.errors.length) rec('PAGE', 'page errors', false, app.errors.join('; ')); await app.close() }

  // Report
  const by = {}; for (const r of results) (by[r.check] = by[r.check] || []).push(r);
  const L = [`# BRS checks: ${engineName} engine`, '', `Generated ${new Date().toISOString()}. index.html commit \`${info.commit}\`${info.indexHtmlEdited ? ' (with uncommitted edits)' : ''}, sha256 \`${info.sha256.slice(0, 16)}\`.`, '', '| Check | Passed | Failed | Not run |', '|---|---:|---:|---:|'];
  for (const [k, rs] of Object.entries(by)) L.push(`| ${k} | ${rs.filter(r => r.ok === true).length} | ${rs.filter(r => r.ok === false).length} | ${rs.filter(r => r.ok == null).length} |`);
  for (const [k, rs] of Object.entries(by)) { L.push('', `## ${k}`, '', '| Result | Test | Detail |', '|---|---|---|'); for (const r of rs) L.push(`| ${r.ok === true ? 'pass' : r.ok === false ? '**FAIL**' : 'not run'} | ${r.id} | ${String(r.detail || '').replace(/\|/g, '/').slice(0, 600)} |`) }
  const name = `checks-${engineName}${only ? '-' + only : ''}`;
  fs.mkdirSync(RES, { recursive: true });
  fs.writeFileSync(path.join(RES, name + '.md'), L.join('\n') + '\n');
  fs.writeFileSync(path.join(RES, name + '.json'), JSON.stringify({ app: info, engine: engineName, results }, null, 1) + '\n');
  console.log(L.slice(0, 6 + Object.keys(by).length).join('\n'));
  for (const r of results) if (r.ok === false) console.log(`FAIL ${r.check} ${r.id}: ${String(r.detail).slice(0, 300)}`);
  console.log(`Full report: results/${name}.md`);
})().catch(e => { console.error(e); process.exitCode = 2 });
