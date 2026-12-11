#!/usr/bin/env node
// BRS baseline runner
//   node run.js record [engine]   run every scenario through the engine (classic by default) and save the results as its baseline
//   node run.js check [engine]    run again and fail if anything differs from that saved baseline (regression test)
//   node run.js report [b]        score engine "classic" (recorded) and engine b (e.g. hybrid, run live) against the expected outcomes
//   node run.js real [manifest]   run real MDA files (data/real-files.json, never committed) and save results in results/real
// Options: --only S03   run one scenario;  --set original|assessment|extra   run one set of scenarios
'use strict';
const fs = require('fs'), path = require('path');
const { launch, addOpenings, appInfo } = require('./lib/harness');
const { score, markdown, diffEngines } = require('./compare');
const scenarios = require('./scenarios/all');

const DIR = __dirname, BASE = p => path.join(DIR, 'baseline', p), RES = path.join(DIR, 'results');
const args = process.argv.slice(2), cmd = args[0] || 'check';
const opt = k => (args.indexOf(k) >= 0 && args[args.indexOf(k) + 1]) || '';
const only = opt('--only'), set = opt('--set');
const list = scenarios.filter(s => (!only || s.id.startsWith(only)) && (!set || s.set === set));
// The engine a command records or checks: "classic" by default, or "hybrid"
const engName = args[1] && !args[1].startsWith('--') && cmd !== 'report' && cmd !== 'real' ? args[1] : 'classic';
const engine = name => require(`./engines/${name}`);
const write = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof o === 'string' ? o : JSON.stringify(o, null, 1) + '\n'); };

async function runAll(eng) {
  const app = await launch(), out = {};
  try {
    for (const sc of list) out[sc.id] = addOpenings(await eng.runScenario(app.page, sc));
    if (app.errors.length) throw new Error('Page errors: ' + app.errors.join('; '));
  } finally { await app.close(); }
  return out;
}

// First difference between two values, as a path
function firstDiff(a, b, p = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = firstDiff(a[k], b[k], p + '.' + k); if (d) return d; }
  }
  return `${p || '(root)'}: baseline ${JSON.stringify(b)} / now ${JSON.stringify(a)}`;
}

(async () => {
  const meta = { generated: new Date().toISOString(), app: appInfo() };

  if (cmd === 'record') {
    const snaps = await runAll(engine(engName));
    for (const [id, s] of Object.entries(snaps)) write(BASE(`${engName}/${id}.json`), s);
    const prev = fs.existsSync(BASE(`${engName}/_meta.json`)) ? JSON.parse(fs.readFileSync(BASE(`${engName}/_meta.json`), 'utf8')).scenarios || [] : [];
    write(BASE(`${engName}/_meta.json`), { ...meta, engine: engName, scenarios: [...new Set([...prev, ...Object.keys(snaps)])] });
    console.log(`Recorded ${Object.keys(snaps).length} scenario(s) in baseline/${engName}`);
    for (const [id, s] of Object.entries(snaps)) console.log(`  ${id.padEnd(32)} groups ${String(s.groups.length).padStart(2)}  months ${s.months.length}  difference ${s.months.map(m => m.difference).join(',')}`);

  } else if (cmd === 'check') {
    const saved = JSON.parse(fs.readFileSync(BASE(`${engName}/_meta.json`), 'utf8'));
    if (saved.app.sha256 !== meta.app.sha256) console.log(`index.html has changed since the baseline was recorded (${saved.app.commit} → ${meta.app.commit}). Any difference below comes from that change.`);
    const snaps = await runAll(engine(engName));
    let bad = 0;
    for (const [id, s] of Object.entries(snaps)) {
      const f = BASE(`${engName}/${id}.json`);
      if (!fs.existsSync(f)) { console.log(`NEW   ${id} (no baseline: run record)`); bad++; continue; }
      const d = firstDiff(s, JSON.parse(fs.readFileSync(f, 'utf8')));
      console.log(d ? `DIFF  ${id}  ${d}` : `ok    ${id}`); if (d) bad++;
    }
    console.log(bad ? `${bad} scenario(s) differ from the ${engName} baseline` : `All ${list.length} scenario(s) match the ${engName} baseline`);
    process.exitCode = bad ? 1 : 0;

  } else if (cmd === 'report') {
    const names = ['classic', ...args.slice(1).filter(a => !a.startsWith('--') && a !== only && a !== set)];
    const engines = [];
    for (const name of names) {
      const rec = name === 'classic' && !args.includes('--fresh') && list.every(s => fs.existsSync(BASE(`classic/${s.id}.json`)));
      const snaps = rec ? Object.fromEntries(list.map(s => [s.id, JSON.parse(fs.readFileSync(BASE(`classic/${s.id}.json`), 'utf8'))]))
        : await runAll(engine(name));
      engines.push({ name, snaps, scores: list.map(sc => score(sc, snaps[sc.id])) });
    }
    const md = markdown({ title: `BRS matching results: ${names.join(' vs ')}`, meta, scenarios: list, engines });
    const rname = `report-${names.join('-vs-')}${set ? '-' + set : ''}${only ? '-' + only : ''}`;
    write(path.join(RES, `${rname}.md`), md);
    write(path.join(RES, `${rname}.json`), { meta, engines: engines.map(e => ({ name: e.name, scores: e.scores })) });
    console.log(md.split('## 3.')[0]);
    console.log(`Full report: results/${rname}.md`);

  } else if (cmd === 'real') {
    // Manifest: [{ name, bankName?, bankOpening?, book: [files], bank: [files], broughtForward: [{schedule, file}], expect?: file }]
    // Paths are relative to the manifest. Results go to results/real (ignored by git: they contain MDA data).
    const mf = path.resolve(args[1] || path.join(DIR, 'data/real-files.json')), base = path.dirname(mf);
    const jobs = JSON.parse(fs.readFileSync(mf, 'utf8')), names = args.slice(2).filter(a => !a.startsWith('--'));
    const engs = ['classic', ...names].map(engine);
    const rel = p => path.resolve(base, p);
    for (const job of jobs) {
      const j = { ...job, book: (job.book || []).map(rel), bank: (job.bank || []).map(rel), broughtForward: (job.broughtForward || []).map(b => ({ ...b, file: rel(b.file) })) };
      const snaps = [];
      for (const eng of engs) {
        const app = await launch();
        try { snaps.push(addOpenings(await eng.runFiles(app.page, j))); if (app.errors.length) console.log('  page errors:', app.errors.join('; ')); } finally { await app.close(); }
      }
      const out = { meta, name: job.name, engines: engs.map((e, i) => ({ name: e.name, snapshot: snaps[i] })) };
      if (job.expect) {
        const sc = { id: job.name, category: 'Real data', purpose: '', expect: JSON.parse(fs.readFileSync(rel(job.expect), 'utf8')) };
        out.scores = snaps.map(s => score(sc, s));
      }
      if (snaps[1]) out.classicVs = diffEngines(snaps[0], snaps[1]);
      write(path.join(RES, 'real', `${job.name}.json`), out);
      const s = snaps[0];
      console.log(`${job.name}: bank ${s.counts.bank} lines (${s.counts.matchedBank} matched), cash book ${s.counts.book} (${s.counts.matchedBook} matched), ${s.counts.groups} groups, months ${s.months.map(m => m.month + ' diff ' + m.difference).join('; ')}`);
    }
  } else {
    console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 9).join('\n').replace(/^\/\/ ?/gm, ''));
  }
})().catch(e => { console.error(e.message); process.exitCode = 2; });
