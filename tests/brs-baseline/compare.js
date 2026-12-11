// Scores engine snapshots against the officer-confirmed expected outcome of each scenario,
// and compares two engines (classic and, later, hybrid) with each other.
// Pure functions: no browser, no files. Amounts in snapshots are kobo.
'use strict';

const naira = k => k == null ? '' : (k < 0 ? '-' : '') + (Math.abs(k) / 100).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const key = ids => [...ids].sort().join('+');
const isAuto = how => !/^manual/.test(how) && !/suggest|confirm/.test(how);

// Line ids that count in the statement: matched, or open in a schedule (lines left out because they are dated
// before the other file starts are already inside the opening balances, so they are not counted again)
function lineIds(snap) {
  const s = new Set();
  for (const g of snap.groups) [...g.bank, ...g.book].forEach(x => s.add(x));
  for (const m of snap.months) m.schedules.forEach(x => x.items.forEach(i => s.add(i)));
  return s;
}

// Scores one snapshot against the scenario's expected outcome
function score(sc, snap) {
  const ex = sc.expect || {}, out = { id: sc.id, category: sc.category, groups: [], unexpected: [], policy: [], mustNot: [], open: [], duplicates: [], balance: [] };
  const byLine = new Map();
  snap.groups.forEach(g => [...g.bank, ...g.book].forEach(x => byLine.set(x, g)));
  const truthKeys = new Set((ex.groups || []).map(t => key([...t.bank, ...t.book])));
  // Suggestions (hybrid engine only): matches the engine proposes and the officer still has to confirm.
  // A "choice" suggestion offers several candidates for one line; each option counts as a suggestion.
  const sugs = (snap.suggestions || []).flatMap(s => s.options ? s.options.map(o => ({ kind: 'choice', lines: o.lines })) : [{ kind: s.kind, lines: s.lines }]);
  out.suggested = []; out.wrongSuggestions = [];

  for (const t of ex.groups || []) {
    const lines = [...t.bank, ...t.book], gs = [...new Set(lines.map(x => byLine.get(x)).filter(Boolean))];
    let status;
    if (!gs.length && sugs.some(sg => key(sg.lines) === key(lines))) status = 'suggested';
    else if (!gs.length) status = 'missed';
    else if (gs.length === 1 && key([...gs[0].bank, ...gs[0].book]) === key(lines)) status = 'correct';
    else if (gs.some(g => [...g.bank, ...g.book].some(x => !lines.includes(x)))) status = 'wrong';
    else status = 'partial';
    const how = gs.map(g => g.how).join(', ');
    out.groups.push({ lines: key(lines), kind: t.kind, policy: t.policy, note: t.note, status, how });
    // Business rule: uncertain matches need the Reconciliation Officer. An engine that makes them final by itself breaches it.
    if ((status === 'correct' || status === 'partial') && t.policy === 'confirm' && gs.some(g => isAuto(g.how)))
      out.policy.push({ lines: key(lines), note: t.note, how, issue: 'Made final automatically; officer confirmation required' });
  }
  for (const g of snap.groups) {
    const k = key([...g.bank, ...g.book]);
    if (!truthKeys.has(k)) out.unexpected.push({ lines: k, how: g.how });
  }
  for (const sg of sugs) if (!truthKeys.has(key(sg.lines))) out.wrongSuggestions.push({ lines: key(sg.lines), kind: sg.kind });
  for (const set of ex.mustNotAutoMatch || []) {
    const g = snap.groups.find(g => set.every(x => [...g.bank, ...g.book].includes(x)) && isAuto(g.how));
    if (g) out.mustNot.push({ lines: key(set), how: g.how, issue: 'Unrelated transactions matched automatically' });
  }
  // Schedules, duplicates and balances are checked on the statement after the officer's review where the engine
  // has a review step (snap.reviewed, see the harness), otherwise on the engine's own statement.
  const fin = snap.reviewed || snap;
  for (const o of ex.open || []) for (const mon of o.months) {
    const m = fin.months.find(m => m.month === mon);
    const sch = m && m.schedules.find(s => s.items.includes(o.id));
    const ok = !!sch && sch.n === o.schedule;
    const fg = fin.groups.find(g => [...g.bank, ...g.book].includes(o.id));
    out.open.push({ id: o.id, month: mon, expected: o.schedule, actual: sch ? sch.n : (fg ? 'matched' : 'not listed'), ok, note: o.note });
  }
  const ids = lineIds(fin);
  for (const [a, b2] of ex.duplicates || []) out.duplicates.push({ lines: a + ' / ' + b2, prevented: !(ids.has(a) && ids.has(b2)) });
  for (const m of fin.months) out.balance.push({ month: m.month, difference: m.difference, ok: m.difference === 0 });
  // Schedule totals after review (for example the unpaid balance of a partial settlement)
  out.totals = (ex.scheduleTotals || []).map(t => {
    const m = fin.months.find(m => m.month === t.month), sc = m && m.schedules.find(x => x.n === t.schedule), got = sc ? sc.total : null;
    return { month: t.month, schedule: t.schedule, expected: Math.round(t.total * 100), actual: got, ok: got === Math.round(t.total * 100), note: t.note };
  });
  // Lines that must not reach a final schedule before the officer has decided their treatment: checked on the
  // engine's own statement, before any review
  out.unreviewed = (ex.notInFinalSchedule || []).map(id => ({ id, inSchedule: snap.months.some(m => m.schedules.some(s => s.items.includes(id))) }));

  const n = s => out.groups.filter(g => g.status === s).length;
  out.summary = {
    expectedGroups: out.groups.length, correct: n('correct'), suggested: n('suggested'), partial: n('partial'), missed: n('missed'), wrong: n('wrong'),
    unexpectedMatches: out.unexpected.length, wrongSuggestions: out.wrongSuggestions.length, policyBreaches: out.policy.length + out.mustNot.length,
    openItemChecks: out.open.length, openItemFailures: out.open.filter(x => !x.ok).length,
    duplicatesNotPrevented: out.duplicates.filter(x => !x.prevented).length,
    monthsNotBalancing: out.balance.filter(x => !x.ok).length,
    totalsWrong: out.totals.filter(x => !x.ok).length,
    unreviewedInSchedules: out.unreviewed.filter(x => x.inSchedule).length,
  };
  return out;
}

// Month-by-month figures of two engines side by side (works with or without an expected outcome)
function diffEngines(a, b) {
  const rows = [], months = [...new Set([...a.months, ...b.months].map(m => m.month))].sort();
  for (const mon of months) {
    const A = a.months.find(m => m.month === mon) || {}, B = b.months.find(m => m.month === mon) || {};
    const sch = n => [(A.schedules || []).find(s => s.n === n), (B.schedules || []).find(s => s.n === n)];
    rows.push({ month: mon,
      fields: ['cashbookOpening', 'cashbookBalance', 'bankOpening', 'bankBalance', 'add', 'less', 'adjustedCashbook', 'difference'].map(f => ({ f, a: A[f], b: B[f] })),
      schedules: [1, 2, 3, 4, 5].map(n => { const [x, y] = sch(n); return { n, aTotal: x && x.total, bTotal: y && y.total, aCount: x ? x.items.length : 0, bCount: y ? y.items.length : 0 }; }) });
  }
  const ga = new Set(a.groups.map(g => key([...g.bank, ...g.book]))), gb = new Set(b.groups.map(g => key([...g.bank, ...g.book])));
  return { months: rows, sameGroups: [...ga].filter(x => gb.has(x)).length, onlyA: [...ga].filter(x => !gb.has(x)), onlyB: [...gb].filter(x => !ga.has(x)) };
}

const SUMMARY_COLS = [
  ['expectedGroups', 'Expected matches'], ['correct', 'Correct (automatic)'], ['suggested', 'Correct (suggested)'], ['partial', 'Partial'], ['missed', 'Missed'], ['wrong', 'Wrong lines'],
  ['unexpectedMatches', 'Unexpected matches'], ['wrongSuggestions', 'Wrong suggestions'], ['policyBreaches', 'Policy breaches'], ['openItemFailures', 'Schedule errors'],
  ['duplicatesNotPrevented', 'Duplicates kept'], ['monthsNotBalancing', 'Months not balancing'], ['totalsWrong', 'Schedule totals wrong'], ['unreviewedInSchedules', 'Unreviewed in schedules'],
];

// Markdown report. engines = [{name, scores: [...], snaps: {id: snap}}], one or two of them.
function markdown({ title, meta, scenarios, engines }) {
  const L = [], e0 = engines[0], e1 = engines[1];
  L.push(`# ${title}`, '');
  L.push(`Generated ${meta.generated}. App index.html sha256 \`${meta.app.sha256.slice(0, 16)}\`, commit \`${meta.app.commit}\`${meta.app.indexHtmlEdited ? ' (index.html has uncommitted edits)' : ''}.`, '');
  L.push('## 1. Summary', '');
  L.push('| Engine | ' + SUMMARY_COLS.map(c => c[1]).join(' | ') + ' |', '|---|' + SUMMARY_COLS.map(() => '---:').join('|') + '|');
  for (const e of engines) {
    const tot = Object.fromEntries(SUMMARY_COLS.map(([k]) => [k, e.scores.reduce((t, s) => t + s.summary[k], 0)]));
    L.push(`| ${e.name} | ` + SUMMARY_COLS.map(([k]) => tot[k]).join(' | ') + ' |');
  }
  L.push('', '## 2. By scenario', '');
  L.push('| Scenario | ' + engines.map(e => `${e.name}: correct / expected`).join(' | ') + ' | ' + engines.map(e => `${e.name}: issues`).join(' | ') + ' |');
  L.push('|---|' + engines.map(() => '---:').join('|') + '|' + engines.map(() => '---').join('|') + '|');
  for (const sc of scenarios) {
    const ss = engines.map(e => e.scores.find(s => s.id === sc.id).summary);
    const issues = ss.map(s => [s.missed && `${s.missed} missed`, s.wrong && `${s.wrong} wrong`, s.partial && `${s.partial} partial`, s.unexpectedMatches && `${s.unexpectedMatches} unexpected`, s.policyBreaches && `${s.policyBreaches} policy`, s.openItemFailures && `${s.openItemFailures} schedule`, s.duplicatesNotPrevented && `${s.duplicatesNotPrevented} duplicate`, s.monthsNotBalancing && `${s.monthsNotBalancing} not balancing`, s.totalsWrong && `${s.totalsWrong} totals`, s.unreviewedInSchedules && `${s.unreviewedInSchedules} unreviewed`, s.wrongSuggestions && `${s.wrongSuggestions} wrong suggestions`].filter(Boolean).join(', ') || 'none');
    L.push(`| ${sc.id} | ` + ss.map(s => `${s.correct} / ${s.expectedGroups}`).join(' | ') + ' | ' + issues.join(' | ') + ' |');
  }
  L.push('', '## 3. Detail', '');
  for (const sc of scenarios) {
    L.push(`### ${sc.id}: ${sc.category}`, '', sc.purpose, '');
    for (const e of engines) {
      const s = e.scores.find(x => x.id === sc.id);
      L.push(`**${e.name}**`, '', '| Expected match | Kind | Policy | Result | Engine group type | Note |', '|---|---|---|---|---|---|');
      s.groups.forEach(g => L.push(`| ${g.lines} | ${g.kind} | ${g.policy} | ${g.status} | ${g.how || '-'} | ${g.note} |`));
      if (s.unexpected.length) L.push('', 'Matches that are not in the expected outcome: ' + s.unexpected.map(u => `${u.lines} (${u.how})`).join('; '));
      [...s.policy, ...s.mustNot].forEach(p => L.push('', `Policy: ${p.lines}: ${p.issue}${p.how ? ' (' + p.how + ')' : ''}`));
      const bad = s.open.filter(o => !o.ok);
      if (s.open.length) L.push('', `Schedule checks: ${s.open.length - bad.length} of ${s.open.length} correct` + (bad.length ? '. Wrong: ' + bad.map(o => `${o.id} ${o.month} expected Schedule ${o.expected}, got ${o.actual}`).join('; ') : ''));
      s.duplicates.forEach(d => L.push('', `Duplicate ${d.lines}: ${d.prevented ? 'prevented' : 'NOT prevented: both copies count in the statement'}`));
      if (s.wrongSuggestions.length) L.push('', 'Suggestions that are not in the expected outcome (the officer would reject them): ' + s.wrongSuggestions.map(u => `${u.lines} (${u.kind})`).join('; '));
      s.totals.forEach(t => L.push('', `Schedule ${t.schedule} total at ${t.month}: expected ${naira(t.expected)}, got ${naira(t.actual)}${t.ok ? '' : ' (WRONG)'}. ${t.note || ''}`));
      s.unreviewed.forEach(u => L.push('', `${u.id}: ${u.inSchedule ? 'placed in a final schedule without review (WRONG)' : 'kept out of the schedules until reviewed'}`));
      L.push('', e.snaps[sc.id].reviewed ? 'Statement by month, after the simulated officer review:' : 'Statement by month:', '', '| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |', '|---|' + '---:|'.repeat(13));
      for (const m of (e.snaps[sc.id].reviewed || e.snaps[sc.id]).months) {
        const t = n => { const x = m.schedules.find(s => s.n === n); return x && x.items.length ? `${naira(x.total)} (${x.items.length})` : '-'; };
        L.push(`| ${m.month} | ${naira(m.cashbookOpening)} | ${naira(m.cashbookBalance)} | ${naira(m.bankOpening)} | ${naira(m.bankBalance)} | ${naira(m.add)} | ${naira(m.less)} | ${naira(m.adjustedCashbook)} | ${naira(m.difference)} | ${t(1)} | ${t(2)} | ${t(3)} | ${t(4)} | ${t(5)} |`);
      }
      L.push('');
    }
    if (e1) {
      const d = diffEngines(e0.snaps[sc.id], e1.snaps[sc.id]);
      L.push(`**${e0.name} vs ${e1.name}**: ${d.sameGroups} groups the same; only ${e0.name}: ${d.onlyA.join('; ') || 'none'}; only ${e1.name}: ${d.onlyB.join('; ') || 'none'}`, '');
    }
    if (sc.expect && sc.expect.notes) L.push(`_Note: ${sc.expect.notes}_`, '');
  }
  return L.join('\n');
}

module.exports = { score, diffEngines, markdown, naira, key };
