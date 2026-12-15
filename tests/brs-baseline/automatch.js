#!/usr/bin/env node
// Automatic matching without a shared reference, the Unmatch button, and how confirmed possible matches are counted.
// A pair is matched automatically without a reference only when it is the only open cashbook line and the only open bank
// line of that amount, at most a week apart, its details agree, it is not a correcting entry and not brought forward.
// Synthetic data only.   node automatch.js
'use strict';
const H = require('./lib/harness');
let pass = 0, fail = 0;
const ok = (name, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' :: ' + JSON.stringify(info).slice(0, 600))); };
(async () => {
  const app = await H.launch(), page = app.page;
  let dlgNo = false, dlgMsg = '';
  page.on('dialog', d => { dlgMsg = d.message(); dlgNo ? d.dismiss() : d.accept(); });
  const ev = (f, a) => page.evaluate(f, a);
  await page.click('#goBrs'); await page.waitForTimeout(120);
  const BANK = [
    ['B1', '2026-03-10', 'INWARD TRF FROM ALPHA SUPPLIES', 125000],   // unique, 2 days, details agree -> automatic
    ['B2', '2026-03-20', 'INWARD TRF FROM BETA FARMS', 88000],        // unique, 12 days apart -> suggestion
    ['B3', '2026-03-11', 'INWARD TRF FROM GAMMA WORKS', 51000],       // two cashbook lines of this amount -> not automatic
    ['B4', '2026-03-12', 'INWARD TRF FROM DELTA', 33000],             // details do not agree -> not automatic
    ['B5', '2026-03-05', 'INWARD TRF FROM OMEGA HOLDINGS', 70000],    // cashbook side brought forward -> not automatic
    ['B6', '2026-03-16', 'CHQ 000777 ZETA STORES', -42000],             // two cashbook lines of this amount: the right one
                                                                       // shares the number and a name, scores 85 -> automatic
  ];
  const BOOK = [
    ['L1', '2026-03-08', 'Receiv Misc Receipt ALPHA SUPPLIES', 125000],
    ['L2', '2026-03-08', 'Receiv Misc Receipt BETA FARMS', 88000],
    ['L3', '2026-03-10', 'Receiv Misc Receipt GAMMA WORKS', 51000], ['L3b', '2026-03-12', 'Receiv Misc Receipt GAMMA WORKS', 51000],
    ['L4', '2026-03-11', 'Receiv Misc Receipt KAPPA STORES', 33000],
    ['L5', '2026-02-27', 'Receiv Misc Receipt OMEGA HOLDINGS', 70000, 1],
    ['L6', '2026-03-09', 'PV 0777 Zeta', -42000], ['L6b', '2026-03-10', 'PV 0778 Theta', -42000],
  ];
  const st = await ev(([BANK, BOOK]) => {
    const B = window.__BRS, k = v => Math.round(v * 100);
    B.S = Object.assign(B.empty(), { info: {}, codes: { C1: { lb: 0, ends: {} } }, ob: 0, mv: 6, officer: 'Test Officer' });
    const S = B.S, mk = (r, bk) => ({ id: r[0], date: r[1], desc: r[2], ref: '', amt: k(r[3]), g: 0, ...(bk ? { code: 'C1' } : {}), ...(r[4] ? { bf: 1 } : {}) });
    S.bank = BANK.map(r => mk(r)); S.book = BOOK.map(r => mk(r, 1));
    B.reconcile(false); S.mon = '2026-03'; B.render();
    const G = id => { const x = S.bank.concat(S.book).find(r => r.id === id); return x.g > 0 ? S.groups[x.g] : null };
    const sug = id => B.api.suggestions().some(s => [...s.bank, ...s.book].includes(id) || (s.options || []).some(o => [...o.bank, ...o.book].includes(id)));
    return { B6: G('B6'), B6p: (S.book.find(r => r.g && r.g === S.bank.find(x => x.id === 'B6').g) || {}).id, B1: G('B1'), B2: G('B2'), B2s: sug('B2'), B3: G('B3'), B4: G('B4'), B5: G('B5'), gB1: S.bank[0].g };
  }, [BANK, BOOK]);
  ok('unique pair, no reference, 2 days, details agree: matched automatically', st.B1 && st.B1.how === 'auto' && st.B1.uq === 1, st);
  ok('score 85 (short number and a name agree) with a rival line: matched automatically to the right line', st.B6 && st.B6.how === 'auto' && st.B6.sc === 85 && !st.B6.uq && st.B6p === 'L6', st);
  ok('12 days apart: suggested, not automatic', !st.B2 && st.B2s, st);
  ok('two cashbook lines of the amount: not automatic', !st.B3 || st.B3.how !== 'auto', st);
  ok('details do not agree: not automatic', !st.B4 || st.B4.how !== 'auto', st);
  ok('brought-forward line: not automatic', !st.B5 || st.B5.how !== 'auto', st);
  const cnt = await ev(() => matchCounts('2026-03'));
  ok('summary counts them as automatic', cnt.bank.auto === 2 && cnt.book.auto === 2, cnt);
  // Summary link to the matched lines
  await ev(() => document.querySelector('#ptabs [data-page=summary]').click()); await page.waitForTimeout(200);
  const lk = await ev(() => [...document.querySelectorAll('#msM [data-go=matched]')].map(b => b.textContent));
  ok('summary has View or unmatch beside matched rows', lk.length >= 1 && lk.every(t => t === 'View or unmatch'), lk);
  await page.click('#msM [data-go=matched]'); await page.waitForTimeout(200);
  const pg = await ev(() => ({ page: document.querySelector('#ptabs [aria-pressed=true]').dataset.page, f: document.querySelector('[data-f=done]').getAttribute('aria-pressed'), btn: [...document.querySelectorAll('#bank .row .unm')].map(b => b.textContent) }));
  ok('opens the Match page on Matched lines, with an Unmatch button', pg.page === 'manual' && pg.f === 'true' && pg.btn.includes('Unmatch'), pg);
  // Unmatch: cancelling changes nothing
  dlgNo = true; dlgMsg = '';
  await ev(g => document.querySelector(`#bank .unm[data-un="${g}"]`).click(), st.gB1); await page.waitForTimeout(150);
  ok('asks first, naming the lines', /^Unmatch M\d+\? Both lines go back to open:/.test(dlgMsg) && /ALPHA SUPPLIES/.test(dlgMsg) && /will not match them together again/.test(dlgMsg), dlgMsg);
  ok('cancel leaves it matched', await ev(g => window.__BRS.S.bank[0].g === g, st.gB1));
  dlgNo = false;
  await ev(g => document.querySelector(`#bank .unm[data-un="${g}"]`).click(), st.gB1); await page.waitForTimeout(150);
  const after = await ev(() => { const S = window.__BRS.S; return { g: S.bank[0].g, rej: !!(S.rej || {})['B1+L1'], log: (S.log || []).slice(-1)[0]?.act } });
  ok('accept unmatches it, logs it, and remembers the refusal', after.g === 0 && after.rej && after.log === 'unmatch', after);
  await ev(() => document.getElementById('rerun').click()); await page.waitForTimeout(250);
  ok('Match again does not pair them again', await ev(() => !window.__BRS.S.bank[0].g && !window.__BRS.S.book[0].g));
  // Labels: possible matches and knock-offs confirmed from the Review page count as confirmed suggestions
  const lab = await ev(() => { const S = window.__BRS.S, x = S.bank.find(r => r.id === 'B4'), y = S.book.find(r => r.id === 'L4'), z = S.book.find(r => r.id === 'L3'), w = S.book.find(r => r.id === 'L3b');
    if (x.g) unmatch(x.g); if (z.g) unmatch(z.g);
    let g = S.next++; S.groups[g] = { how: 'manual', reason: 'Possible match confirmed', n: 2 }; x.g = y.g = g;       // made before this change
    g = S.next++; S.groups[g] = { how: 'manual', ko: true, sug: 1, n: 2 }; z.g = w.g = g;                               // knock-off confirmed
    const c = matchCounts('2026-03'); return { conf: c.bank.conf + c.book.conf, man: c.bank.man + c.book.man } });
  ok('confirmed possible matches and knock-offs count as confirmed, not by hand', lab.conf === 4 && lab.man === 0, lab);
  ok('no page errors', !app.errors.length, app.errors);
  await app.close();
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
