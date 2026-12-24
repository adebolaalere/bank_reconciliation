#!/usr/bin/env node
// A bank e-statement PDF whose page is stored sideways and turned for display (/Rotate 90, as GTB e-statements are):
// the reader must take the columns as shown, with the opening and closing balances from the summary box above the
// table. Synthetic data only, built here.   PDFJS_DIR=... node rotpdf.js
'use strict';
const H = require('./lib/harness'), fs = require('fs'), os = require('os'), path = require('path');
let pass = 0, fail = 0;
const ok = (name, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' :: ' + JSON.stringify(info).slice(0, 600))); };
const { pdf } = require('./lib/minipdf');
const T = [[57, 60, 'Statement Period :01-Mar-2026 to 31-Mar-2026'], [57, 80, 'Account No'], [135, 80, '0000000000'],
  [57, 98, 'Opening Balance'], [135, 98, '10,000.00'], [57, 116, 'Closing Balance'], [135, 116, '10,457.50'], [57, 134, 'Usable Balance'], [135, 134, '99,999.99'],
  [53, 200, 'Trans. Date'], [117, 200, 'Value. Date'], [182, 200, 'Reference'], [262, 200, 'Debits'], [343, 200, 'Credits'], [423, 200, 'Balance'], [503, 200, 'Originating Branch'], [600, 200, 'Remarks'],
  [53, 220, '03-Mar-2026'], [117, 220, '03-Mar-2026'], [182, 220, 'TRF1'], [343, 220, '500.00'], [423, 220, '10,500.00'], [503, 220, 'HEAD OFFICE'], [600, 220, 'INWARD TRANSFER FROM'],
  [600, 232, 'SAMPLE AGENCY'],
  [53, 250, '20-Mar-2026'], [117, 250, '20-Mar-2026'], [182, 250, 'BR42'], [262, 250, '42.50'], [423, 250, '10,457.50'], [503, 250, 'HEAD OFFICE'], [600, 250, 'SMS ALERT CHARGE'],
  [12, 560, 'This is a computer generated statement. Please address all enquiries to the bank.']];
(async () => {
  const f = path.join(os.tmpdir(), `rot-${process.pid}.pdf`); fs.writeFileSync(f, pdf(T));
  const app = await H.launch(), p = app.page; p.on('dialog', d => d.accept());
  await p.click('#goBrs'); await p.click('#upBank'); await p.waitForTimeout(200);
  await p.setInputFiles('#file', f);
  await p.waitForFunction(() => !/Reading|Nothing/.test(document.getElementById('prev').textContent), null, { timeout: 60000 }); await p.waitForTimeout(500);
  const prev = await p.evaluate(() => document.getElementById('prev').innerText.split('\n')[0]);
  ok('read by column layout, 2 lines, balances agree', /^2 lines read\. Net 457\.50\. Read by column layout\. Opening 10,000\.00\. Closing 10,457\.50\. Running balance check: 2 of 2 lines agree\./.test(prev), prev);
  await p.click('#impGo'); await p.waitForTimeout(1200);
  const st = await p.evaluate(() => { const S = window.__BRS.S; return { ob: S.ob, L: S.bank.map(x => [x.date, x.amt, x.bal, x.desc, x.ref]) } });
  ok('lines, amounts, balances and details as shown', JSON.stringify(st.L) === JSON.stringify([['2026-03-03', 50000, 1050000, 'INWARD TRANSFER FROM SAMPLE AGENCY', 'TRF1'], ['2026-03-20', -4250, 1045750, 'SMS ALERT CHARGE', 'BR42']]), st.L);
  ok('opening balance from the summary box, not the usable balance', st.ob === 1000000, st.ob);
  ok('no page errors', !app.errors.length, app.errors);
  await app.close(); fs.unlinkSync(f);
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
