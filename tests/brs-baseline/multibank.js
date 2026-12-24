#!/usr/bin/env node
// Several bank statements in one upload: chosen in any order, read one by one, joined in date order; the balances are
// checked to run on from one statement to the next, and an overlap or a missing month is flagged. PDF and CSV.
// Synthetic data only, built here.   PDFJS_DIR=... node multibank.js
'use strict';
const H = require('./lib/harness'), { pdf } = require('./lib/minipdf'), fs = require('fs'), os = require('os'), path = require('path');
let pass = 0, fail = 0;
const ok = (name, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' :: ' + JSON.stringify(info).slice(0, 700))); };
const f2 = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const MON = ['Jan', 'Feb', 'Mar', 'Apr'];
// One GTB-style month: summary box, then the table
function month(m, open, rows) {
  let bal = open; const T = [[57, 60, `Statement Period :01-${MON[m]}-2026 to 28-${MON[m]}-2026`], [57, 80, 'Account No'], [135, 80, '0000000000'],
    [57, 98, 'Opening Balance'], [135, 98, f2(open)], [57, 134, 'Usable Balance'], [135, 134, '99,999.99'],
    [53, 200, 'Trans. Date'], [117, 200, 'Value. Date'], [182, 200, 'Reference'], [262, 200, 'Debits'], [343, 200, 'Credits'], [423, 200, 'Balance'], [600, 200, 'Remarks']];
  rows.forEach(([d, amt, desc], i) => { bal = Math.round((bal + amt) * 100) / 100; const y = 220 + i * 20, dt = `${String(d).padStart(2, '0')}-${MON[m]}-2026`;
    T.push([53, y, dt], [117, y, dt], [182, y, 'R' + m + i], amt < 0 ? [262, y, f2(-amt)] : [343, y, f2(amt)], [423, y, f2(bal)], [600, y, desc]); });
  T.splice(5, 0, [57, 116, 'Closing Balance'], [135, 116, f2(bal)]);
  return { buf: pdf(T), close: bal };
}
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-'));
  const jan = month(0, 1000, [[5, 500, 'INWARD TRANSFER A'], [20, -42.5, 'SMS ALERT CHARGE']]);
  const feb = month(1, jan.close, [[3, 250, 'INWARD TRANSFER B']]);
  const mar = month(2, feb.close, [[10, -100, 'NIP TRANSFER OUT'], [25, 75, 'INWARD TRANSFER C']]);
  const P = n => path.join(dir, n);
  fs.writeFileSync(P('jan.pdf'), jan.buf); fs.writeFileSync(P('feb.pdf'), feb.buf); fs.writeFileSync(P('mar.pdf'), mar.buf);
  const app = await H.launch(), p = app.page; p.on('dialog', d => d.accept());
  const ev = (f, a) => p.evaluate(f, a);
  await p.click('#goBrs');
  const pick = async files => { await ev(() => { const o = document.getElementById('ov'); if (!o.classList.contains('show')) document.getElementById('upBank').click(); }); await p.waitForTimeout(200);
    await p.setInputFiles('#file', files); await p.waitForFunction(() => !/Reading/.test(document.getElementById('prev').textContent), null, { timeout: 60000 }); await p.waitForTimeout(400);
    return ev(() => document.getElementById('prev').innerText.split('\n')[0]); };
  ok('the bank upload accepts several files', await ev(() => { document.getElementById('upBank').click(); return document.getElementById('file').multiple; }));
  // Chosen out of order: March, January, February
  let t = await pick([P('mar.pdf'), P('jan.pdf'), P('feb.pdf')]);
  ok('three statements joined in date order, balances run on', /^3 statements joined, in date order: jan\.pdf \(05-Jan-2026 to 20-Jan-2026, 2 lines\); feb\.pdf \(03-Feb-2026 to 03-Feb-2026, 1 line\); mar\.pdf \(10-Mar-2026 to 25-Mar-2026, 2 lines\)\. The balances run on from each statement to the next\./.test(t), t);
  ok('5 lines, opening from January, closing from March, every balance agrees', /5 lines read\. Net 682\.50\. Read by column layout\. Opening 1,000\.00\. Closing 1,682\.50\. Running balance check: 5 of 5 lines agree\./.test(t), t);
  await p.click('#impGo'); await p.waitForTimeout(1200);
  const st = await ev(() => { const S = window.__BRS.S; return { ob: S.ob, n: S.bank.length, d: S.bank.map(x => x.date + ' ' + x.amt).join('|'), months: window.__BRS.months() } });
  ok('uploaded: 5 lines in order, opening 1,000.00, months Jan to Mar', st.n === 5 && st.ob === 100000 && st.d === '2026-01-05 50000|2026-01-20 -4250|2026-02-03 25000|2026-03-10 -10000|2026-03-25 7500' && st.months.join() === '2026-01,2026-02,2026-03', st);
  // A missing month: January and March only
  t = await pick([P('jan.pdf'), P('mar.pdf')]);
  ok('a missing statement is flagged', /Check: mar\.pdf opens at 1,707\.50 but jan\.pdf closes at 1,457\.50: a statement may be missing in between\./.test(t), t);
  // The same statement twice
  t = await pick([P('feb.pdf'), P('jan.pdf'), P('jan.pdf')]);
  ok('a statement chosen twice is flagged as an overlap', /the statements overlap, or one was chosen twice/.test(t), t);
  // One file still works as before
  t = await pick([P('feb.pdf')]);
  ok('a single statement reads as before, with no joined note', /^1 lines read\. Net 250\.00\. Read by column layout\. Opening 1,457\.50\./.test(t), t);
  // CSV exports
  const csv = (rows, ob) => { let b = ob; return 'Date,Narration,Debit,Credit,Balance\n' + rows.map(([d, a, s]) => { b = Math.round((b + a) * 100) / 100; return `${d},${s},${a < 0 ? -a : ''},${a > 0 ? a : ''},${b}`; }).join('\n'); };
  fs.writeFileSync(P('a.csv'), csv([['2026-04-02', 300, 'LODGEMENT'], ['2026-04-09', -20, 'CHARGE']], 1000));
  fs.writeFileSync(P('b.csv'), csv([['2026-05-04', 50, 'LODGEMENT']], 1280));
  t = await pick([P('b.csv'), P('a.csv')]);
  ok('CSV statements are joined too, header of the second dropped', /^2 statements joined, in date order: a\.csv .*; b\.csv .*\. The balances run on from each statement to the next\. 3 lines read\. Net 330\.00\./.test(t), t);
  t = await pick([P('a.csv'), P('jan.pdf')]);
  ok('a mix of PDF and CSV is refused', /Choose statements of one kind/.test(t), t);
  ok('no page errors', !app.errors.length, app.errors);
  await app.close(); fs.rmSync(dir, { recursive: true });
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
