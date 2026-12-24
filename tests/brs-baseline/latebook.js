#!/usr/bin/env node
// An updated Oracle cashbook or bank statement after months are completed: a new line dated in a completed month goes
// in on its own date, and that month (with every later completed month it changes) is reopened, the reason naming the
// new lines. The officer checks it and completes it again; the first completed version is kept.
// Also: lines put into a later month by the earlier rule (x.late) go back on their own dates when the work is opened.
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
  let dlgNo = false, dlgMsg = '';
  page.on('dialog', d => { dlgMsg = d.message(); dlgNo ? d.dismiss() : d.accept(); });
  const ev = (f, a) => page.evaluate(f, a);
  const S = f => page.evaluate(`(()=>{const B=window.__BRS,S=B.S;return (${f})})()`);
  async function fresh() {
    await ev(() => { localStorage.clear(); indexedDB.deleteDatabase('recon'); });
    await page.reload(); await page.waitForFunction(() => !!window.__BRS);
    await page.click('#goBrs'); await page.waitForTimeout(120);
    await ev(() => { window.__BRS.S.officer = 'Test Officer A'; const e = document.getElementById('iAcct'); e.value = '0000000000'; e.dispatchEvent(new Event('change', { bubbles: true })); });
  }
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
    const r = { ask, toast: await page.textContent('#toast'), open };
    if (open) await ev(() => document.getElementById('ov').classList.remove('show'));
    return r;
  }
  const settleAll = async () => {
    for (let i = 0; i < 20; i++) { const ss = await S('B.api.suggestions()'); if (!ss.length) break; let a = false; for (const s of ss) { const r = await ev(id => window.__BRS.api.confirm(id, {}), s.id); if (r.ok) { a = true; break; } } if (!a) break; }
    await ev(() => window.__BRS.render());
  };
  const again = m => ev(m => { const e = completeAgain(m); window.__BRS.render(); return e; }, m);
  // Same amount in the same month is matched automatically; these scenarios need the February pair left open, so the
  // officer unmatches it (reopening February if it completed itself), which the app remembers
  const unpair = () => ev(() => { const S = window.__BRS.S, y = S.book.find(x => x.date === '2026-02-25'); if (!y || !y.g) return;
    for (const m of Object.keys(S.lock || {}).sort().reverse()) if (m >= '2026-02') reopenMonth(m, 'unmatching a pair');
    const ids = [...S.bank, ...S.book].filter(r => r.g === y.g).map(r => r.id); unmatch(y.g); (S.rej = S.rej || {})[ids.slice().sort().join('+')] = 1; window.__BRS.render(); });
  const relock = async ms => { for (const m of ms) if (!(await state()).lock[m]) await again(m); };
  const state = () => S(`{lock:Object.fromEntries(Object.entries(S.lock||{}).map(([m,L])=>[m,{fp:L.fp,v:L.v}])),
    reopen:Object.fromEntries(Object.entries(S.reopen||{}).map(([m,r])=>[m,r.reason])),hist:(S.lockHist||[]).map(h=>h.k+' v'+h.v),
    st:Object.fromEntries(B.months().map(m=>[m,B.api.status(m).status])),
    fig:Object.fromEntries(B.months().map(m=>{const R=B.recon0(m);return[m,{lc:R.lc,bank:R.actual,end:(Object.values(S.codes||{})[0]||{}).ends?.[m],diff:R.diff}]})),
    late:S.bank.concat(S.book).filter(x=>x.late).length,nbook:S.book.filter(x=>!x.bf).length,nbank:S.bank.filter(x=>!x.bf).length,
    line:d=>0,dates:S.bank.concat(S.book).filter(x=>!x.bf).map(x=>x.date+' '+x.amt+' '+(x.g?'M':'-')).join('|'),
    log:(S.log||[]).filter(e=>e.act==='reopen').map(e=>e.rm+': '+e.reason)}`);
  const has = (st, d, amt) => st.dates.split('|').some(t => t.startsWith(d + ' ' + amt + ' '));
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
    const T = how === 'add' ? 'Cashbook Add' : 'Cashbook Replace';
    const s0 = await setup();
    ok(`${T}: setup has January and February completed`, s0.lock['2026-01'] && s0.lock['2026-02'] && /Completed/.test(s0.st['2026-02']), s0);
    const r = await imp('book', oracle(BOOK2, OB, 'JAN-26 To APR-26'), how);
    const s1 = await state();
    ok(`${T}: the update is accepted without asking for a reason`, s1.nbook === BOOK2.length && !/Not done|Give the reason/i.test(r.toast), { r, n: s1.nbook });
    if (how === 'go') ok(`${T}: the replacement summary says January and February reopen, and why`, /January 2026, February 2026 are completed and protected, and would change\. Confirming reopens them: the updated Oracle cashbook has 2 new lines dated in January 2026 and February 2026/.test(r.ask), r.ask);
    else ok(`${T}: the message after uploading says January and February are reopened`, /reopened January 2026 and February 2026: new lines are dated in completed months/.test(r.toast), r.toast);
    ok(`${T}: the late lines are on their own dates`, s1.late === 0 && has(s1, '2026-02-18', 25000) && has(s1, '2026-01-25', -10000), s1.dates);
    ok(`${T}: January and February are reopened, the reason naming the new lines; version 1 of each is kept`, !s1.lock['2026-01'] && !s1.lock['2026-02'] && /2 new lines dated in January 2026 and February 2026/.test(s1.reopen['2026-01'] || '') && s1.hist.join() === '2026-01 v1,2026-02 v1', s1);
    ok(`${T}: the reopened months take the new report's month-end balances`, s1.fig['2026-01'].end === k(OB + 300 - 100) && s1.fig['2026-02'].end === k(OB + 600 - 100 + 250) && s1.fig['2026-02'].lc === s1.fig['2026-02'].end, s1.fig);
    await imp('bank', bankCSV([...BANK1, ...BANK2], OB), 'add');
    await settleAll();
    const s2 = await state();
    ok(`${T}: the late receipt is matched with the February bank credit`, s2.dates.split('|').filter(t => /^2026-02-18 25000 M/.test(t)).length === 2, s2.dates);
    ok(`${T}: February now reconciles with nothing outstanding from the receipt`, s2.fig['2026-02'].diff === 0 && s2.fig['2026-01'].diff === 0, s2.fig);
    const e1 = await again('2026-01'), e2 = await again('2026-02');
    const s3 = await state();
    ok(`${T}: January and February are completed again (version 2)`, !e1 && !e2 && s3.lock['2026-01']?.v === 2 && s3.lock['2026-02']?.v === 2 && !Object.keys(s3.reopen).length, { e1, e2, lock: s3.lock, reopen: s3.reopen });
    const r4 = await imp('book', oracle(BOOK2, OB, 'JAN-26 To APR-26'), how);
    const s4 = await state();
    ok(`${T} again: the same report changes nothing and reopens nothing`, s4.nbook === BOOK2.length && !Object.keys(s4.reopen).length && s4.lock['2026-02']?.v === 2 && s4.lock['2026-02'].fp === s3.lock['2026-02'].fp, { toast: r4.toast, ask: r4.ask.slice(-300), s4 });
  }

  // ---------- The same for an updated bank statement
  const CB = [...BOOK1, ['2026-02-16', 'Receipt No: INF 8 LODGEMENT E', 'L005', 250], ['2026-03-04', 'Receipt No: INF 3 LODGEMENT C', 'L003', 400]];
  const BK1 = BANK1.filter(r => r[2] !== 'T900');
  const BLATE = [['2026-01-28', 'SMS ALERT CHARGES', 'X01', -50], ['2026-02-18', 'LODGEMENT E', 'L005', 250]];
  const BK2 = [...BK1, ...BLATE, ['2026-03-04', 'LODGEMENT C', 'L003', 400]].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  async function setupB() {
    await fresh();
    await imp('book', oracle(CB, OB, 'JAN-26 To MAR-26'));
    await imp('bank', bankCSV(BK1, OB));
    await settleAll();
    const lod = await S(`S.book.find(x=>x.date==='2026-02-16').id`);
    await ev(id => window.__BRS.api.classify(id, 2, { reason: 'lodged, not yet credited' }), lod);
    await ev(() => window.__BRS.render());
    return state();
  }
  for (const how of ['add', 'go']) {
    const T = 'Bank ' + (how === 'add' ? 'Add' : 'Replace');
    const s0 = await setupB();
    ok(`${T}: setup has January and February completed`, s0.lock['2026-01'] && s0.lock['2026-02'] && !s0.lock['2026-03'], s0);
    const r = await imp('bank', bankCSV(BK2, OB), how);
    const s1 = await state();
    ok(`${T}: the update is accepted; January and February are reopened, the reason naming the bank lines`, s1.nbank === BK2.length && !s1.lock['2026-01'] && !s1.lock['2026-02'] && /updated bank statement has 2 new lines dated in January 2026 and February 2026/.test(s1.reopen['2026-02'] || ''), { r, s1 });
    ok(`${T}: the late bank lines are on their own dates and the bank balances are the statement's`, has(s1, '2026-01-28', -5000) && has(s1, '2026-02-18', 25000) && s1.fig['2026-01'].bank === k(OB + 300 - 50) && s1.fig['2026-02'].bank === k(OB + 600 - 50 + 250), s1);
    await settleAll();
    const ch = await S(`S.bank.find(x=>x.date==='2026-01-28').id`);
    await ev(id => window.__BRS.api.classify(id, 4, { reason: 'bank charge' }), ch);
    await ev(() => window.__BRS.render());
    const s2 = await state();
    ok(`${T}: the late credit is matched with the February lodgement; January and February reconcile`, s2.dates.split('|').some(t => /^2026-02-18 25000 M/.test(t)) && s2.fig['2026-01'].diff === 0 && s2.fig['2026-02'].diff === 0, s2.fig);
    const e1 = await again('2026-01'), e2 = await again('2026-02'); const s3 = await state();
    ok(`${T}: completed again as version 2`, !e1 && !e2 && s3.lock['2026-01']?.v === 2 && s3.lock['2026-02']?.v === 2, { e1, e2, s3: s3.lock });
  }

  // ---------- Lines already put into a later month by the earlier rule go back when the work is opened
  {
    await setup();
    // As the earlier rule left it: the 18 February receipt of an updated report in March, marked with its Oracle date
    await ev(() => { const S = window.__BRS.S; S.book.push({ id: 'zz1', date: '2026-03-01', desc: 'Receipt No: INF 9 TRF [Oracle date 18-Feb-2026; posted after February 2026 was completed]', ref: 'T900', amt: 25000, late: { d: '2026-02-18', desc: 'Receipt No: INF 9 TRF', k: '2026-02', to: '2026-03' } }); });
    const id = await ev(async () => { const id = JSON.parse(localStorage.getItem('recon-ws')).cur; wsPut(id, structuredClone(window.__BRS.S)); flushSave(); await new Promise(r => setTimeout(r, 300)); await window.loadWS(id); window.__BRS.render(); return id; });
    await page.waitForTimeout(600);
    const s = await state(), t = await page.textContent('#toast');
    ok('Opened: a moved line is back on its own date, its details as in the report', s.late === 0 && has(s, '2026-02-18', 25000) && await S(`!S.book.some(x=>/Oracle date/.test(x.desc))`), s.dates);
    ok('Opened: February is reopened with the reason, and the officer is told', !s.lock['2026-02'] && /put back on their own dates in February 2026/.test(s.reopen['2026-02'] || '') && /February 2026 reopened/.test(t), { s, t });
    ok('Opened: January stays completed', !!s.lock['2026-01'], s.lock);
    ok('Opened: matching runs again, so the receipt is matched with the February bank credit (classified as a Direct Credit before)', s.dates.split('|').filter(t => /^2026-02-18 25000 M/.test(t)).length === 2 || await S(`B.api.suggestions().some(g=>g.book.includes('zz1'))`), s.dates);
  }

  // ---------- Matching two lines that are both dated in a completed month, while working in a later month
  {
    await fresh();
    const bk = [...BOOK1, ['2026-02-25', 'Receipt No: INF 7 MISC RECEIPT', 'R777', 250]];
    await imp('book', oracle(bk, OB, 'JAN-26 To FEB-26'));
    await imp('bank', bankCSV(BANK1, OB));
    // the officer did not take the suggested pair in February and left both lines outstanding
    for (const sg of await S(`B.api.suggestions().filter(g=>g.book.some(id=>S.book.find(x=>x.id===id).date==='2026-02-25'))`)) await ev(id => window.__BRS.api.reject(id, {}), sg.id);
    await unpair();
    await settleAll();
    const ids = await S(`({b:S.bank.find(x=>x.date==='2026-02-18').id,l:S.book.find(x=>x.date==='2026-02-25').id})`);
    await ev(i => { window.__BRS.api.classify(i.b, 5, { reason: 'x' }); window.__BRS.api.classify(i.l, 2, { reason: 'x' }); window.__BRS.render(); }, ids);
    await relock(['2026-02']);
    const s0 = await state(), f0 = await S(`JSON.stringify(B.recon0('2026-02').sch.map(s=>s.items.map(x=>x.id)))`);
    ok('Late match: setup has February completed with both lines outstanding', s0.lock['2026-02'] && f0.includes(ids.b) && f0.includes(ids.l), { s0, f0 });
    await ev(() => { window.__BRS.S.mon = '2026-03'; document.querySelector('[data-page="statement"]').click(); });
    await page.waitForTimeout(150);
    for (const id of [ids.b, ids.l]) { const c = await page.$(`input[data-sel="${id}"]`); if (!c) { await ev(() => { window.__BRS.S.mon = '2026-02'; window.__BRS.render(); }); } }
    for (const id of [ids.b, ids.l]) await ev(id => { const c = document.querySelector(`input[data-sel="${id}"]`); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }, id);
    await page.waitForTimeout(100);
    await ev(() => document.getElementById('match').click());
    await page.waitForTimeout(150);
    const t = await page.textContent('#toast'), s1 = await state();
    const g = await S(`(()=>{const x=S.bank.find(r=>r.id===${JSON.stringify(ids.b)});return x.g?Object.assign({g:x.g},S.groups[x.g]):null})()`);
    const f1 = await S(`JSON.stringify(B.recon0('2026-02').sch.map(s=>s.items.map(x=>x.id)))`), m1 = await S(`JSON.stringify(B.recon0('2026-03').sch.map(s=>s.items.map(x=>x.id)))`);
    ok('Late match: the match is made, not refused', g && /Matched as M/.test(t) && !/Not done/.test(t), { t, g });
    ok('Late match: it counts from March 2026, the first month not completed', g && g.eff === '2026-03-01', g);
    ok('Late match: February stays as completed (same fingerprint, both lines still outstanding there)', s1.lock['2026-02'] && s1.lock['2026-02'].fp === s0.lock['2026-02'].fp && f1 === f0, { f0, f1, lock: s1.lock });
    ok('Late match: from March the two lines are cleared', !m1.includes(ids.b) && !m1.includes(ids.l), m1);
    await ev(() => document.getElementById('rerun').click()); await page.waitForTimeout(200);
    const s2 = await state();
    ok('Late match: Match again keeps it and February is still unchanged', s2.lock['2026-02']?.fp === s0.lock['2026-02'].fp && await S(`!!S.bank.find(r=>r.id===${JSON.stringify(ids.b)}).g`), s2.lock);
  }

  // ---------- Matching in a reopened month lines that a later completed month still lists as outstanding
  {
    await fresh();
    const bk = [...BOOK1, ['2026-02-25', 'Receipt No: INF 7 MISC RECEIPT', 'R777', 250], ['2026-03-04', 'Receipt No: INF 3 LODGEMENT C', 'L003', 400]];
    await imp('book', oracle(bk, OB, 'JAN-26 To MAR-26'));
    await imp('bank', bankCSV([...BANK1, ['2026-03-04', 'LODGEMENT C', 'L003', 400]], OB));
    for (const sg of await S(`B.api.suggestions().filter(g=>g.book.some(id=>S.book.find(x=>x.id===id).date==='2026-02-25'))`)) await ev(id => window.__BRS.api.reject(id, {}), sg.id);
    await unpair(); await settleAll();
    const ids = await S(`({b:S.bank.find(x=>x.date==='2026-02-18').id,l:S.book.find(x=>x.date==='2026-02-25').id})`);
    await ev(i => { window.__BRS.api.classify(i.b, 5, { reason: 'x' }); window.__BRS.api.classify(i.l, 2, { reason: 'x' }); window.__BRS.render(); }, ids);
    await relock(['2026-02', '2026-03']);
    await ev(() => { reopenMonth('2026-02', 'checking February again'); window.__BRS.render(); });
    const s0 = await state();
    ok('Match, later month completed: setup has February reopened, January and March completed', !s0.lock['2026-02'] && s0.lock['2026-01'] && s0.lock['2026-03'], s0);
    const tick = async () => { await ev(() => { window.__BRS.S.mon = '2026-02'; document.querySelector('[data-page="statement"]').click(); }); await page.waitForTimeout(100);
      for (const id of [ids.b, ids.l]) await ev(id => { const c = document.querySelector(`input[data-sel="${id}"]`); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }, id);
      await ev(() => document.getElementById('match').click()); await page.waitForTimeout(150); };
    dlgNo = true; dlgMsg = ''; await tick(); dlgNo = false;
    const s1 = await state();
    ok('Match, later month completed: the officer is asked, naming March; saying no changes nothing', /outstanding in March 2026, already completed\. Matching reopens it/.test(dlgMsg) && s1.lock['2026-03']?.fp === s0.lock['2026-03'].fp && !(await S(`S.bank.find(r=>r.id===${JSON.stringify(ids.b)}).g`)), { dlgMsg, s1 });
    await ev(() => window.__BRS.S.mon = '2026-02'); dlgMsg = ''; await tick();
    const s2 = await state(), t = await page.textContent('#toast');
    const g = await S(`(()=>{const x=S.bank.find(r=>r.id===${JSON.stringify(ids.b)});return x.g?Object.assign({g:x.g},S.groups[x.g]):null})()`);
    ok('Match, later month completed: saying yes matches the lines in February and reopens March with the reason', g && !g.eff && /Matched as M/.test(t) && !s2.lock['2026-03'] && /A match made in February 2026 clears 2 lines that were outstanding in March 2026/.test(s2.reopen['2026-03'] || '') && s2.lock['2026-01']?.fp === s0.lock['2026-01'].fp, { t, g, s2 });
    ok('Match, later month completed: February and March reconcile, and can be completed again', s2.fig['2026-02'].diff === 0 && s2.fig['2026-03'].diff === 0 && !(await again('2026-02')) && !(await again('2026-03')), s2.fig);
  }

  // ---------- Match again finds a new pair that completed months list as outstanding: a suggestion, not refused
  {
    await fresh();
    const bk = [...BOOK1, ['2026-02-18', 'TRF FROM IGR COLLECTION T900', 'T900', 250], ['2026-03-04', 'Receipt No: INF 3 LODGEMENT C', 'L003', 400]];
    await imp('book', oracle(bk, OB, 'JAN-26 To MAR-26'));
    await imp('bank', bankCSV([...BANK1, ['2026-03-04', 'LODGEMENT C', 'L003', 400]], OB));
    // as left by earlier work: February and March reopened, the pair unmatched and filed in schedules, March completed again
    await settleAll();
    await ev(() => { const S = window.__BRS.S; reopenMonth('2026-02', 'checking'); reopenMonth('2026-03', 'checking');
      const x = S.bank.find(r => r.date === '2026-02-18'), y = S.book.find(r => r.date === '2026-02-18'); if (x.g) unmatch(x.g);
      window.__BRS.api.classify(x.id, 5, { reason: 'x' }); window.__BRS.api.classify(y.id, 2, { reason: 'x' }); S.sugs = []; window.__BRS.render(); completeAgain('2026-03'); window.__BRS.render(); });
    const s0 = await state();
    ok('Match again: setup has the pair open, February reopened, January and March completed', !(await S(`S.bank.find(r=>r.date==='2026-02-18').g`)) && s0.lock['2026-01'] && !s0.lock['2026-02'] && s0.lock['2026-03'], s0);
    await ev(() => document.getElementById('rerun').click()); await page.waitForTimeout(200);
    const s1 = await state(), t = await page.textContent('#toast');
    const sg = await S(`B.api.suggestions().filter(g=>g.bank.some(id=>S.bank.find(x=>x.id===id).date==='2026-02-18'))`);
    ok('Match again: completed months stay as they were and nothing is refused', ['2026-01', '2026-03'].every(m => s0.lock[m] && s1.lock[m]?.fp === s0.lock[m].fp) && !/Not done/.test(t), { t, s0: s0.lock, s1: s1.lock });
    ok('Match again: the new pair is offered as a suggestion that says why', sg.length === 1 && sg[0].why.some(w => /completed month/.test(w)), sg);
    dlgMsg = '';
    const res = await ev(id => window.__BRS.api.confirm(id, {}), sg[0].id);
    ok('Match again: confirming it without agreeing to reopen is refused with the month named', !res.ok && /March 2026/.test(res.why) && res.hits.join() === '2026-03', res);
    const res2 = await ev(id => { const r = window.__BRS.api.confirm(id, { reopenOk: true }); window.__BRS.render(); return r; }, sg[0].id);
    const s2 = await state();
    ok('Match again: confirming it after agreeing reopens March with the reason and makes the match', res2.ok && !s2.lock['2026-03'] && /A match made in February 2026 clears 2 lines that were outstanding in March 2026/.test(s2.reopen['2026-03'] || '') && s2.lock['2026-01']?.fp === s0.lock['2026-01'].fp, { res2, s2 });
  }
  ok('no page errors', !app.errors.length, app.errors);
  console.log(`\n${pass} passed, ${fail} failed`);
  await app.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
