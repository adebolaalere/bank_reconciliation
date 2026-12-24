#!/usr/bin/env node
// Autosum suggestions: lines in the same month whose amounts add up exactly are offered (never matched automatically):
// several cashbook lines to one bank line, several bank lines to one cashbook line, and on one side lines that cancel
// out (bank to bank, cashbook to cashbook). Synthetic data only.   node autosum.js
'use strict';
const H = require('./lib/harness');
let pass = 0, fail = 0;
const ok = (name, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' :: ' + JSON.stringify(info).slice(0, 700))); };
(async () => {
  const app = await H.launch(), page = app.page; page.on('dialog', d => d.accept());
  const ev = (f, a) => page.evaluate(f, a);
  await page.click('#goBrs'); await page.waitForTimeout(120);
  const BANK = [
    ['B1', '2026-03-20', 'INWARD TRANSFER', 10000],                    // = cashbook L1a + L1b (4,000 + 6,000), 8 and 9 days before
    ['B2a', '2026-03-08', 'POS SETTLEMENT', 2000], ['B2b', '2026-03-10', 'POS SETTLEMENT', 3000], ['B2c', '2026-03-24', 'POS SETTLEMENT', 4100], // = cashbook L2
    ['B3a', '2026-03-05', 'TRANSFER OUT', -550], ['B3b', '2026-03-07', 'TRANSFER IN', 550],   // bank to bank: cancel out
    ['B4a', '2026-03-18', 'NIP OUTWARD', -1000], ['B4b', '2026-03-19', 'RETURNED', 400], ['B4c', '2026-03-20', 'RETURNED', 600], // bank to bank: add up to nil
    ['B5', '2026-03-03', 'INWARD TRANSFER', 800],                      // cashbook 300 in February and 500 in March: not combined
    ['B6', '2026-03-22', 'INWARD TRANSFER', 1234],                     // nothing adds up: left open
    ['B7', '2026-04-03', 'INWARD TRANSFER', 9000],                     // cashbook 25 Mar and 1 Apr (5,000 + 4,000): across the month end
    ['B8', '2026-04-20', 'INWARD TRANSFER', 1500],                     // 1,000 + 500 and 650 + 850 both add up: not offered
  ];
  const BOOK = [
    ['L1a', '2026-03-11', 'Receiv Misc Receipt AAA', 4000], ['L1b', '2026-03-12', 'Receiv Misc Receipt BBB', 6000],
    ['L2', '2026-03-16', 'Receiv Misc Receipt FEES', 9100],
    ['L3a', '2026-03-11', 'Payabl Payments PV 1', -700], ['L3b', '2026-03-25', 'Receiv Misc Receipt X', 700],  // cashbook to cashbook
    ['L7a', '2026-03-25', 'Receiv Misc Receipt E', 5000], ['L7b', '2026-04-01', 'Receiv Misc Receipt F', 4000],
    ['L8a', '2026-04-15', 'Receiv Misc Receipt G', 1000], ['L8b', '2026-04-16', 'Receiv Misc Receipt H', 500], ['L8c', '2026-04-17', 'Receiv Misc Receipt I', 650], ['L8d', '2026-04-18', 'Receiv Misc Receipt J', 850],
    ['L5a', '2026-02-16', 'Receiv Misc Receipt C', 300], ['L5b', '2026-03-02', 'Receiv Misc Receipt D', 500],
  ];
  const st = await ev(([BANK, BOOK]) => {
    const B = window.__BRS, k = v => Math.round(v * 100);
    B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
    const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}) });
    S.bank = BANK.map(r => mk(r)); S.book = BOOK.map(r => mk(r, 1));
    B.reconcile(false); S.mon = '2026-03'; B.render();
    const sg = (S.sugs || []).map(s => ({ id: s.id, kind: s.kind, sum: !!s.sum, ids: [...s.bank, ...s.book].sort().join('+'), why: s.why.join('; ') }));
    return { sg, auto: Object.values(S.groups).filter(G => G.how === 'auto' || G.how === 'batch' || G.how === 'rev').length, groups: Object.entries(S.groups).map(([g, G]) => [G.how, S.bank.concat(S.book).filter(r => r.g == g).map(r => r.id).join('+')]) };
  }, [BANK, BOOK]);
  const has = (ids, kind, any) => st.sg.find(s => s.ids === ids.sort().join('+') && s.kind === kind && (any || s.sum));
  ok('two cashbook lines adding up to a bank line: suggested', !!has(['B1', 'L1a', 'L1b'], 'batch', 1), st.sg);
  ok('three bank lines adding up to a cashbook line: suggested', !!has(['B2a', 'B2b', 'B2c', 'L2'], 'batch', 1), st.sg);
  ok('two bank lines cancelling out: suggested', !!has(['B3a', 'B3b'], 'rev'), st.sg);
  ok('three bank lines adding up to nil: suggested', !!has(['B4a', 'B4b', 'B4c'], 'rev'), st.sg);
  ok('two cashbook lines cancelling out: suggested', !!has(['L3a', 'L3b'], 'rev'), st.sg);
  ok('lines in different months are not added together', !st.sg.some(s => /B5/.test(s.ids)), st.sg);
  ok('a line nothing adds up to stays open', !st.sg.some(s => /B6/.test(s.ids)), st.sg);
  ok('lines within 10 days across a month end: suggested', !!has(['B7', 'L7a', 'L7b'], 'batch'), st.sg);
  ok('two different sets add up: nothing offered (cannot tell which)', !st.sg.some(s => /B8|L8/.test(s.ids)), st.sg);
  ok('none of them is matched automatically', st.auto === 0, st.groups);
  ok('each says the amounts are all that link the lines', st.sg.filter(s => s.sum).every(s => /amounts add up exactly/.test(s.why) && /check each line/.test(s.why)), st.sg);
  // The Review page names them Autosum
  await ev(() => document.querySelector('#ptabs [data-page="manual"]').click()); await page.waitForTimeout(250);
  const heads = await ev(() => [...document.querySelectorAll('#rvList .rvh b')].map(b => b.textContent));
  ok('the Review page labels them Autosum', heads.length === 6 && heads.filter(h => /^Autosum · (Batch|Knock-off)$/.test(h)).length >= 4 && heads.every(h => /^(Autosum · )?(Batch|Knock-off)$/.test(h)), heads);
  // Confirm one, reject one
  const r = await ev(ids => { const B = window.__BRS, S = B.S, f = k => S.sugs.find(s => [...s.bank, ...s.book].sort().join('+') === k);
    const a = B.api.confirm(f(ids[0]).id, {}), b = B.api.reject(f(ids[1]).id, { reason: 'not the same' }); B.reconcile(true); B.render();
    const g = S.bank.find(x => x.id === 'B1').g; return { a: a.ok, b: b.ok, g: g > 0 && S.groups[g].how, again: (S.sugs || []).some(s => [...s.bank, ...s.book].includes('B3a')) };
  }, [['B1', 'L1a', 'L1b'].sort().join('+'), ['B3a', 'B3b'].sort().join('+')]);
  ok('confirming makes the match; a rejected one is not offered again', r.a && r.b && r.g === 'confirmed' && !r.again, r);
  ok('no page errors', !app.errors.length, app.errors);
  await app.close();
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
