// BRS baseline harness.
// Loads the application's own index.html (never edited) in a headless browser and runs its real matching engine
// and BRS calculation. The app keeps its code inside one block, so the harness writes a temporary copy of the page
// with one read-only line added inside that block, which hands the test the app's own functions. Nothing in the
// repository is changed.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { execSync } = require('child_process');

const REPO = path.resolve(__dirname, '../../..');
const APP = path.join(REPO, 'index.html');

// The only line added to the temporary copy: references to existing functions, nothing redefined
// BRSAPI is the review interface of the hybrid engine (suggestions, confirmation, classification, status); it is
// passed as null for an app version that has none, so the same harness runs both.
const HOOK = "\nwindow.__BRS={get S(){return S},set S(v){S=v},empty,reconcile,recon0,months,bfPut,lab,workbook,toSheet,load,XLIB,render,summary,api:typeof BRSAPI!=='undefined'?BRSAPI:null};\n";

function appInfo() {
  const src = fs.readFileSync(APP, 'utf8');
  let commit = '';
  try { commit = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim(); } catch (e) {}
  let dirty = false;
  try { dirty = !!execSync('git status --porcelain -- index.html', { cwd: REPO }).toString().trim(); } catch (e) {}
  return { sha256: crypto.createHash('sha256').update(src).digest('hex'), commit, indexHtmlEdited: dirty };
}

function instrumentedCopy() {
  const src = fs.readFileSync(APP, 'utf8');
  const end = src.lastIndexOf('</script>');
  const close = src.lastIndexOf('}', end);
  if (end < 0 || close < 0 || src.slice(close, end).trim() !== '}') throw new Error('Could not find the end of the app script block');
  let out = src.slice(0, close) + HOOK + src.slice(close);
  // Relative paths (vendor/…) resolve against the repository
  out = out.replace('<head>', `<head><base href="file://${REPO.replace(/\\/g, '/')}/">`);
  const file = path.join(os.tmpdir(), `brs-baseline-${process.pid}.html`);
  fs.writeFileSync(file, out);
  return file;
}

async function launch() {
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) {
    throw new Error('Playwright is needed: run "npm install" in tests/brs-baseline');
  }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // PDF reading loads pdf.js from cdnjs; PDFJS_DIR points at a local copy when the network is closed
  if (process.env.PDFJS_DIR) await page.route(/cdnjs/, r => r.fulfill({ path: path.join(process.env.PDFJS_DIR, r.request().url().split('/').pop()), contentType: 'application/javascript' }));
  const file = instrumentedCopy();
  await page.goto('file://' + file);
  await page.waitForFunction(() => !!window.__BRS);
  return { browser, page, errors, file, close: async () => { await browser.close(); fs.rmSync(file, { force: true }); } };
}

// Reads the app's current state: groups, and for every month the BRS figures and schedules (amounts in kobo).
// Runs inside the page.
function snapshotInPage() {
  const B = window.__BRS, S = B.S;
  const groups = Object.entries(S.groups).map(([g, G]) => ({
    how: G.how + (G.ko ? '+knockoff' : ''),
    bank: S.bank.filter(x => String(x.g) === g).map(x => x.id).sort(),
    book: S.book.filter(x => String(x.g) === g).map(x => x.id).sort(),
  })).filter(G => G.bank.length + G.book.length)
    .sort((a, b) => (a.bank[0] || a.book[0]) < (b.bank[0] || b.book[0]) ? -1 : 1);
  const months = B.months().map(m => {
    const R = B.recon0(m);
    return {
      month: m, cashbookBalance: R.lc, bankBalance: R.actual, bankFromLines: R.bc, bankPrinted: R.printed,
      add: R.add, less: R.less, adjustedCashbook: R.calc, difference: R.diff,
      schedules: R.sch.map(s => ({ n: s.n, label: s.t, total: s.tot, items: s.items.map(x => x.id) })),
      excludedBeforeOtherFileStarts: { book: R.preL.map(x => x.id), bank: R.preB.map(x => x.id) },
    };
  });
  const lb = Object.values(S.codes || {}).reduce((t, c) => t + (c.lb || 0), 0);
  // Hybrid engine only: what still waits for the officer. Left out for an engine without a review step, so the
  // classic snapshot (and its recorded baseline) keeps exactly its old shape.
  const review = B.api ? {
    suggestions: B.api.suggestions().map(s => ({ kind: s.kind, lines: [...s.bank, ...s.book].sort(), score: s.score,
      ...(s.options ? { options: s.options.map(o => ({ lines: [...o.bank, ...o.book].sort(), score: o.score })) } : {}) }))
      .sort((a, b) => a.lines[0] < b.lines[0] ? -1 : 1),
    unclassified: B.api.unclassified().map(u => ({ id: u.id, proposed: u.proposed })).sort((a, b) => a.id < b.id ? -1 : 1),
    status: months.map(m => ({ month: m.month, status: B.api.status(m.month).status })),
  } : {};
  return { ...review,
    counts: { bank: S.bank.length, book: S.book.length, broughtForward: [...S.bank, ...S.book].filter(x => x.bf).length,
      matchedBank: S.bank.filter(x => x.g).length, matchedBook: S.book.filter(x => x.g).length, groups: groups.length },
    groups, months,
    settings: { windowMonths: S.win, bankOpening: S.ob, cashbookOpening: lb, codes: Object.keys(S.codes || {}) },
  };
}

// Runs one scenario through the classic engine and returns its snapshot (amounts in kobo)
async function runScenario(page, sc, opts = {}) {
  const engineSummary = await page.evaluate(sc => {
    const B = window.__BRS, k = n => Math.round(n * 100);
    B.S = B.empty();
    const S = B.S, code = sc.code || 'C1';
    S.codes = { [code]: { lb: k(sc.cashbookOpening || 0), ends: {} } };
    S.ob = k(sc.bankOpening || 0);
    if (sc.window != null) S.win = sc.window;
    const mk = (r, isBook) => ({ id: r.id, date: r.date, desc: r.desc, ref: r.ref || '', amt: k(r.amt), g: 0, ...(isBook ? { code } : {}), ...(r.bal != null ? { bal: k(r.bal) } : {}) });
    S.bank = (sc.bank || []).map(r => mk(r, false));
    S.book = (sc.book || []).map(r => mk(r, true));
    // Brought-forward items go in through the app's own bfPut, once per load listed (a load repeated = duplicate test)
    for (const load of sc.broughtForward || []) {
      const before = new Set([...S.bank, ...S.book]);
      B.bfPut(load.items.map(it => ({ date: it.date, desc: it.desc, ref: it.ref || '', amt: k(it.amt), cat: it.schedule, side: it.side })));
      const fresh = [...S.bank, ...S.book].filter(x => !before.has(x));
      for (const it of load.items) { const x = fresh.find(r => !r.$named && r.date === it.date && r.desc === it.desc && r.amt === k(it.amt)); if (x) { x.id = it.id + (load.suffix || ''); x.$named = 1 } }
      fresh.forEach(x => delete x.$named);
    }
    return B.reconcile(false);
  }, sc);
  const snap = await page.evaluate(snapshotInPage);
  if (!snap.suggestions || opts.noReview) return { ...snap, engineSummary };
  // Hybrid engine: also record the statement after a simulated officer review (reviewInPage), which the scorer
  // uses for the schedule, duplicate and balance checks. The matching checks use the engine's own output above.
  await page.evaluate(reviewInPage, sc.expect || {});
  const reviewed = await page.evaluate(snapshotInPage);
  return { ...snap, engineSummary, reviewed: { groups: reviewed.groups, months: reviewed.months, unclassified: reviewed.unclassified, status: reviewed.status } };
}

// Simulated officer, used only to see the statement an engine leads to once its suggestions are decided.
// Runs inside the page. Confirms a suggestion only when it is exactly one of the scenario's expected groups and
// rejects every other one; then accepts the engine's proposed treatment for every item still unclassified.
function reviewInPage(expect) {
  const api = window.__BRS.api, key = a => [...a].sort().join('+');
  const want = new Set((expect.groups || []).map(g => key([...g.bank, ...g.book])));
  for (const s of api.suggestions()) {
    // A choice: confirm the expected option, or answer "none of these" when no option is expected
    if (s.options) { const i = s.options.findIndex(o => want.has(key([...o.bank, ...o.book]))); if (i >= 0) api.confirm(s.id, { option: i, by: 'Test officer' }); else api.reject(s.id, { by: 'Test officer', reason: 'No option in the expected outcome' }); continue; }
    if (want.has(key([...s.bank, ...s.book]))) api.confirm(s.id, { by: 'Test officer' }); else api.reject(s.id, { by: 'Test officer', reason: 'Not in the expected outcome' });
  }
  for (const u of api.unclassified()) api.classify(u.id, u.proposed, { by: 'Test officer', reason: 'Accepted the proposed treatment' });
}

// Real files: loads them through the app's own import screens, exactly as an officer would, then reads the result.
//   job = { bankName?, book: [paths], bank: [paths], broughtForward: [{schedule: 1-5, file}], bankOpening? }
async function runFiles(page, job) {
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForFunction(() => !!window.__BRS);
  await page.click('#goBrs'); await page.waitForTimeout(200);
  const imp = async (btn, file, first, bankName) => {
    await page.click(btn);
    if (bankName) { await page.selectOption('#bankSel', bankName); await page.waitForTimeout(100); }
    await page.setInputFiles('#file', file);
    await page.waitForFunction(() => !/Reading|Nothing/.test(document.getElementById('prev').textContent), null, { timeout: 120000 });
    const add = !first && await page.isVisible('#impAdd') && await page.isEnabled('#impAdd');
    await page.click(add ? '#impAdd' : '#impGo'); await page.waitForTimeout(400);
  };
  for (const [i, f] of (job.book || []).entries()) await imp('#upBook', f, i === 0);
  for (const [i, f] of (job.bank || []).entries()) await imp('#upBank', f, i === 0, job.bankName);
  for (const bf of job.broughtForward || []) {
    // The list selector sits in the collapsed "brought forward" panel: open it as an officer would
    await page.evaluate(() => { const d = document.getElementById('bfBox'); if (d) d.open = true; });
    await page.selectOption('#bfUS', String(bf.schedule));
    await page.setInputFiles('#bfFile', bf.file); await page.waitForTimeout(600);
  }
  if (job.bankOpening != null) await page.evaluate(v => { window.__BRS.S.ob = Math.round(v * 100); }, job.bankOpening);
  const engineSummary = await page.evaluate(() => window.__BRS.reconcile(false));
  const snap = await page.evaluate(snapshotInPage);
  return { ...snap, engineSummary };
}

// Opening balance of each month = closing of the month before (the first month opens at the file opening balances)
function addOpenings(snap) {
  let cb = snap.settings.cashbookOpening, bk = snap.settings.bankOpening;
  for (const m of snap.months) { m.cashbookOpening = cb; m.bankOpening = bk; cb = m.cashbookBalance; bk = m.bankBalance; }
  if (snap.reviewed) addOpenings({ settings: snap.settings, months: snap.reviewed.months });
  return snap;
}

module.exports = { launch, runScenario, runFiles, addOpenings, appInfo, reviewInPage, snapshotInPage, APP, REPO };
