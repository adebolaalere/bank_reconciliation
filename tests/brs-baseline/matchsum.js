#!/usr/bin/env node
// Matching summary, its own page (step 2): lines matched automatically, from confirmed suggestions and by hand,
// and the lines left out (in suggestions, not yet classified, in the schedules, exceptions). Sample data only.
//   node matchsum.js [--shot dir]
'use strict';
const H = require('./lib/harness');
const shot = process.argv.includes('--shot') ? process.argv[process.argv.indexOf('--shot') + 1] : null;
let pass = 0, fail = 0;
const ok = (name, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' :: ' + JSON.stringify(info).slice(0, 600))); };
(async () => {
  const app = await H.launch(), page = app.page;
  page.on('dialog', d => d.accept());
  const ev = (f, a) => page.evaluate(f, a);
  await ev(() => { localStorage.clear(); indexedDB.deleteDatabase('recon'); });
  await page.reload(); await page.waitForFunction(() => !!window.__BRS);
  await page.click('#goBrs'); await page.waitForTimeout(120);
  ok('Summary tab disabled before files', await ev(() => document.querySelector('#ptabs [data-page=summary]').disabled));
  await page.click('#smpB'); await page.waitForTimeout(600);
  await page.click('#ptabs [data-page=files]'); await page.waitForTimeout(200);
  ok('Upload page leads to the summary', await ev(() => [...document.querySelectorAll('[data-pg=files] [data-next]')].some(b => b.dataset.next === 'summary' && b.offsetParent)));
  await page.click('[data-pg=files] [data-next=summary]'); await page.waitForTimeout(250);
  const tabs = await ev(() => [...document.querySelectorAll('#ptabs [data-page]')].map(b => (b.querySelector('.sn')?.textContent || '') + ' ' + b.querySelector('.tl').textContent));
  ok('steps: Upload, Summary, Review, Classify, Schedules, Statement', tabs.slice(0, 6).join('|') === '1 Upload|2 Summary|3 Review|4 Classify|5 Schedules|6 Statement', tabs);
  ok('page heading', (await page.textContent('#secM .sh[data-pg=summary] h2')) === 'Matching summary');
  ok('Review content not on the summary page', await ev(() => document.getElementById('rvBox').offsetParent === null));
  // Independent count from the state
  const truth = all => ev(all => { const B = window.__BRS, S = B.S, k = S.mon, P = new Set(); for (const g of B.api.suggestions()) { [...(g.bank || []), ...(g.book || [])].forEach(i => P.add(i)); (g.options || []).forEach(o => [...o.bank, ...o.book].forEach(i => P.add(i))) }
    const c = { auto: 0, conf: 0, man: 0, pend: 0, unc: 0, sch: 0, exc: 0, all: 0 };
    for (const x of S.book.concat(S.bank)) { if (!x.amt || !all && x.date.slice(0, 7) !== k) continue; c.all++; const G = x.g > 0 && S.groups[x.g];
      if (G) c[G.how === 'confirmed' ? 'conf' : G.how === 'manual' ? 'man' : 'auto']++; else if (P.has(x.id)) c.pend++; else if (typeof x.cls === 'string') c.exc++; else if (typeof x.cls === 'number') c.sch++; else c.unc++ }
    return c }, all);
  const shown = id => ev(id => { const el = document.getElementById(id); const rows = [...el.querySelectorAll('tbody tr')].map(r => [...r.cells].map(c => { const d = c.cloneNode(true); d.querySelectorAll('button').forEach(b => b.remove()); return d.textContent.trim() }));
    const v = t => +(rows.find(r => r[0] === t) || [, , , '-1'])[3].replace(/,/g, ''); return { vis: !el.hidden && !el.closest('.pgoff') && el.offsetParent !== null, head: el.querySelector('.mh .note').textContent,
      auto: v('Matched automatically'), conf: v('Matched from suggestions you confirmed'), man: v('Matched by hand'), pend: v('Waiting in suggestions to review'), unc: v('Not yet classified'), sch: v('Classified into the schedules'), exc: v('Exceptions'), all: v('All lines'), matched: v('Matched'), left: v('Left out (not matched)'), rows: rows.length } }, id);
  const same = (a, t) => ['auto', 'conf', 'man', 'pend', 'unc', 'sch', 'exc', 'all'].every(f => a[f] === t[f]) && a.matched === t.auto + t.conf + t.man && a.left === t.all - a.matched;
  let a = await shown('msM'), t = await truth(false);
  ok('Summary page shows the summary', a.vis, a);
  ok('month counts agree with the lines', same(a, t), { a, t });
  ok('heading names the month', /^Lines dated in \w+ \d{4}: [\d,]+ of [\d,]+ matched/.test(a.head), a.head);
  ok('some matched automatically', t.auto > 0, t);
  if (shot) await page.screenshot({ path: shot + '/matchsum-page.png', fullPage: true });
  await page.click('#msM [data-ms="1"]'); await page.waitForTimeout(200);
  a = await shown('msM'); t = await truth(true);
  ok('All months counts agree', same(a, t), { a, t });
  ok('All months heading', a.head.startsWith('All lines in this reconciliation'), a.head);
  const tm = await truth(false); ok('All months covers more than one month', t.all > tm.all, { t, tm });
  await page.click('#msM [data-ms="0"]'); await page.waitForTimeout(200);
  ok('tab badge shows the share matched', /^\d+% matched$/.test(await page.textContent('#ptabs [data-page=summary] .bdg')));
  await page.click('[data-pg=summary] [data-next=manual]'); await page.waitForTimeout(250);
  ok('Next goes to Review, summary hidden there', await ev(() => document.querySelector('#ptabs [data-page=manual]').getAttribute('aria-pressed') === 'true' && document.getElementById('msM').offsetParent === null));
  await page.click('#ptabs [data-page=summary]'); await page.waitForTimeout(250);
  let m = await shown('msM');
  // Confirm a suggestion: counts move from waiting to confirmed. Use all months so the suggestion's lines are counted.
  await page.click('#msM [data-ms="1"]'); await page.waitForTimeout(200);
  const before = await truth(true);
  const sg = await ev(() => window.__BRS.api.suggestions().find(s => s.kind !== 'choice'));
  if (sg) {
    const r = await ev(id => { const r = window.__BRS.api.confirm(id, {}); window.__BRS.render(); return r }, sg.id); await page.waitForTimeout(200);
    m = await shown('msM'); const after = await truth(true);
    ok('confirm accepted', r.ok, r);
    ok('confirmed count goes up', after.conf > before.conf && m.conf === after.conf, { before, after, m });
    ok('counts still agree after confirm', same(m, after), { m, after });
  } else ok('sample has a suggestion', false);
  // Links go to the pages
  const link = await ev(() => [...document.querySelectorAll('#msM [data-go]')].map(b => b.dataset.go));
  ok('links for left-out rows', link.length > 0 && link.every(g => ['matched', 'review', 'classify', 'lists', 'exceptions'].includes(g)), link);
  // Classify one line: it moves from not yet classified to the schedules
  const u = await ev(() => window.__BRS.api.unclassified(window.__BRS.S.mon)[0]);
  if (u) { const b0 = await truth(true); const r = await ev(([id, u2]) => { const r = window.__BRS.api.classify(id, u2.proposed, {}); window.__BRS.render(); return r }, [u.id, u]); await page.waitForTimeout(200);
    const a1 = await truth(true); m = await shown('msM');
    ok('classify moves a line into the schedules', r && r.ok !== false && a1.sch === b0.sch + 1 && a1.unc === b0.unc - 1 && same(m, a1), { r, b0, a1, m }) }
  const link2 = await ev(() => [...document.querySelectorAll('#msM [data-go]')].map(b => b.dataset.go)); link.splice(0, link.length, ...link2);
  if (link.includes('lists')) { await page.click('#msM [data-go=lists]'); await page.waitForTimeout(200); ok('Schedules link opens the schedules page', await ev(() => !document.getElementById('scheds').closest('.pgoff'))); }
  if (shot) { await page.click('#ptabs [data-page=summary]'); await page.waitForTimeout(200); await page.screenshot({ path: shot + '/matchsum-review.png', fullPage: false }); }
  ok('no page errors', !app.errors.length, app.errors);
  await app.close();
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
