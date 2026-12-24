#!/usr/bin/env node
// Find lines that add up: with one open line selected, the button lists the sets of open lines (other side, or the
// lines on its own side that cancel it) adding up to it exactly; "Select these" selects them for Match.
// Synthetic data only.   node findsum.js
'use strict';
const H = require('./lib/harness');
let pass = 0, fail = 0;
const ok = (name, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' :: ' + JSON.stringify(info).slice(0, 700))); };
(async () => {
  const app = await H.launch(), page = app.page; page.on('dialog', d => d.accept());
  const ev = (f, a) => page.evaluate(f, a);
  await page.click('#goBrs'); await page.waitForTimeout(120);
  const BANK = [
    ['B1', '2026-03-20', 'BULK LODGEMENT', 1500],                       // 1,000 + 500 and 650 + 850 both add up: two sets listed
    ['B2', '2026-03-05', 'NIP OUTWARD', -1000], ['B3', '2026-03-06', 'RETURNED', 400], ['B4', '2026-03-07', 'RETURNED', 600], // cancel out
    ['B9', '2026-03-25', 'INWARD TRANSFER', 1234],                     // nothing adds up
  ];
  const BOOK = [
    ['L1', '2026-03-15', 'Receiv Misc Receipt G', 1000], ['L2', '2026-03-16', 'Receiv Misc Receipt H', 500],
    ['L3', '2026-03-17', 'Receiv Misc Receipt I', 650], ['L4', '2026-03-18', 'Receiv Misc Receipt J', 850],
    ['L5', '2026-06-01', 'Receiv Misc Receipt K', 500],                // too far away (over 31 days): not used
  ];
  await ev(([BANK, BOOK]) => {
    const B = window.__BRS, k = v => Math.round(v * 100);
    B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
    const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
    S.bank = BANK.map(r => mk(r)); S.book = BOOK.map(r => mk(r, 1)); S.mon = '2026-03'; B.render();
    document.querySelector('#ptabs [data-page="manual"]').click();
  }, [BANK, BOOK]);
  await page.waitForTimeout(200);
  const pickRow = id => ev(id => document.querySelector(`#bank .row[data-id="${id}"], #book .row[data-id="${id}"]`).click(), id);
  ok('the button is hidden until a line is selected', await ev(() => document.getElementById('fsum').hidden));
  await pickRow('B1'); await page.waitForTimeout(150);
  ok('with one open line selected, the button shows', await ev(() => !document.getElementById('fsum').hidden && document.getElementById('bar').classList.contains('show')));
  await pickRow('L1'); await page.waitForTimeout(150);
  ok('with two lines selected, it hides again', await ev(() => document.getElementById('fsum').hidden));
  await pickRow('L1'); await page.waitForTimeout(150);
  await page.click('#fsum'); await page.waitForTimeout(200);
  const d1 = await ev(() => ({ show: document.getElementById('fsOv').classList.contains('show'), head: document.getElementById('fsH').textContent,
    sets: [...document.querySelectorAll('#fsList .fsopt')].map(o => [...o.querySelectorAll('td:first-child')].map(td => td.textContent).join(',')) }));
  ok('lists both sets that add up, nearest by date first', d1.show && d1.sets.length === 2 && d1.sets[0] === '17-Mar-2026,18-Mar-2026' && d1.sets[1] === '15-Mar-2026,16-Mar-2026', d1);
  ok('says amounts alone link them', /Amounts alone link them, so check each line/.test(d1.head), d1.head);
  ok('a line more than 31 days away is not used', !d1.sets.some(s => /Jun/.test(s)), d1);
  await ev(() => document.querySelector('[data-fsp="1"]').click()); await page.waitForTimeout(200);
  const s1 = await ev(() => ({ ov: document.getElementById('fsOv').classList.contains('show'), sl: document.getElementById('sl').textContent, sb: document.getElementById('sb').textContent, d: document.getElementById('sd').textContent }));
  ok('"Select these" selects the line and the set, totals agree, nothing matched yet', !s1.ov && /^2 · 1,500\.00$/.test(s1.sl) && /^1 · 1,500\.00$/.test(s1.sb) && /^0\.00$/.test(s1.d) && await ev(() => !window.__BRS.S.bank[0].g), s1);
  await page.click('#match'); await page.waitForTimeout(250);
  ok('Match then matches them by hand', await ev(() => { const S = window.__BRS.S, g = S.bank.find(r => r.id === 'B1').g; return g > 0 && S.groups[g].how === 'manual' && S.book.find(r => r.id === 'L1').g === g && S.book.find(r => r.id === 'L2').g === g; }));
  // Bank to bank
  await pickRow('B2'); await page.waitForTimeout(150); await page.click('#fsum'); await page.waitForTimeout(200);
  const d2 = await ev(() => [...document.querySelectorAll('#fsList .fsopt h3 .note')].map(n => n.textContent));
  ok('lines on its own side that cancel it out are listed', d2.length === 1 && d2[0] === '2 bank lines cancelling it out', d2);
  await ev(() => document.getElementById('fsX').click());
  await ev(() => document.getElementById('selClr').click()); await page.waitForTimeout(100);
  await pickRow('B9'); await page.waitForTimeout(150); await page.click('#fsum'); await page.waitForTimeout(200);
  ok('nothing adds up: it says so', await ev(() => /No set of open lines adds up to this line/.test(document.getElementById('fsList').textContent)));
  await ev(() => document.getElementById('fsX').click());
  ok('Close shuts the list', await ev(() => !document.getElementById('fsOv').classList.contains('show')));
  ok('no page errors', !app.errors.length, app.errors);
  await app.close();
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
