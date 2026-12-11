# BRS baseline tests

Records how the current ("classic") Bank Reconciliation Statement matching engine behaves, so a future hybrid engine can be measured against it. Covers BRS only; Ledger Reconciliation is out of scope.

Nothing here changes the app. The harness loads `index.html` in a headless browser from a temporary copy that has one extra line. That line hands the test the app's own functions (`reconcile`, `recon0`, `months`, `bfPut`). The matching algorithm, the calculations and the imports and exports are used exactly as they are.

## Setup

```bash
cd tests/brs-baseline
npm install
```

When the network is closed, point `PDFJS_DIR` at a local pdf.js build folder; real PDF statements need it.

## Commands

| Command | What it does |
|---|---|
| `node run.js record [engine]` | Runs every scenario through the engine in `index.html` (adapter `classic` by default, or `hybrid`). Saves each result in `baseline/<engine>/` and the app's commit and checksum in `_meta.json`. |
| `node run.js check [engine]` | Runs them again and fails if any figure, group or schedule differs from that saved baseline. This is the regression test to run before and after any engine change. |
| `node run.js report` | Scores the saved classic results against each scenario's expected outcome. Writes `results/report-classic.md` and `.json`. |
| `node run.js report hybrid` | Recorded classic results and the live hybrid engine side by side. |
| `node run.js real <manifest> [hybrid]` | Loads real MDA files through the app's own upload screens. Writes `results/real/<name>.json`. |
| `node checks.js [--perf]` | Checks beyond the scores: R1 independent recalculation, X1 Excel round trip, safeguard invariants, page tests (T6, T8, T11, T12, T14, T15) and, with `--perf`, P1 (1,000,000 lines). Writes `results/checks-<engine>.md`. |

Add `--only S05` to run one scenario, or `--set original`, `--set assessment` or `--set extra` to run one set.

## Scenario sets

| Set | File | Scenarios |
|---|---|---|
| original | `scenarios/index.js` | S01–S10, the first baseline (unchanged) |
| assessment | `scenarios/assessment.js` | A1–K1, the 25 scenarios executed in the assessment of 11 December 2026 |
| extra | `scenarios/extra.js` | T2, T3, T4 (windows 0, 1, 3, 6), T5 (2,000 lines), T9, T10, T13 |

## Engines with a review step

When the app has a review step (suggestions the officer confirms or rejects, and a classification step for unmatched items), the harness records two states for each scenario: the engine's own result, scored for matching, and the statement after a simulated officer review (`reviewed`), used for the schedule, duplicate and balance checks. The simulated officer confirms only suggestions that are exactly an expected group, rejects every other suggestion, and accepts the engine's proposed treatment for every unclassified item. "Correct (suggested)" counts expected matches the engine proposed for confirmation; "Wrong suggestions" counts proposals the officer would reject.

## What is recorded for every scenario and month

- Each matched group, with how it was made: `auto`, `batch`, `rev`, `late`, `manual`.
- Cash book opening and closing balances.
- Bank opening and closing balances, both from the lines and as printed.
- The add and less totals, the adjusted cash book and the reconciliation difference.
- Schedules 1–5: total and item ids.
- Lines left out because they are dated before the other file starts.

## Files

| Path | Purpose |
|---|---|
| `lib/harness.js` | Browser harness: `runScenario` for synthetic data, `runFiles` for real files, and snapshot capture. |
| `engines/classic.js` | Adapter for the current engine. A hybrid adapter must export the same `runScenario`/`runFiles` and return the same snapshot shape. |
| `scenarios/index.js`, `assessment.js`, `extra.js`, `all.js` | The scenarios. Each has data and the expected outcome that an officer would confirm (`expect`). |
| `checks.js` | Recalculation, Excel, invariant, page and performance checks. |
| `compare.js` | Scoring and engine-to-engine comparison: correct, partial, missed, wrong, unexpected, policy breaches, schedule errors, duplicates, balancing. |
| `templates/comparison-report.md` | Report template for classic vs hybrid on golden datasets. |
| `baseline/classic/` | Recorded classic results (synthetic data only). |
| `results/` | Generated reports. `results/real/` is git-ignored. |

## Expected outcome format

```js
expect: {
  groups: [{ bank: ['B01'], book: ['L01'], kind: 'one-to-one', policy: 'auto' | 'confirm', note }],
  open: [{ id: 'L02', months: ['2026-01'], schedule: 2, note }],   // must be open in this schedule at these month ends
  mustNotAutoMatch: [['B02', 'L02']],                              // must never be matched without the officer
  duplicates: [['F01', 'F01-again']],                              // only one of these may count
  scheduleTotals: [{ month: '2026-01', schedule: 1, total: 400000 }], // schedule total after review
  notInFinalSchedule: ['L1'],                                      // must not reach a schedule before the officer decides
}
```

`policy: 'confirm'` means the officer must confirm the match; an engine that makes it final by itself breaches the rule. The classic engine has no confirmation step, so it breaches this rule every time it finds such a match.

## Real data manifest (keep it outside the repository or in `data/`, which is git-ignored)

```json
[{ "name": "mda1-2026-01", "bankName": "Zenith Bank",
   "book": ["oracle-jan.txt"], "bank": ["statement-jan.pdf"],
   "broughtForward": [{ "schedule": 1, "file": "unpresented-dec.xlsx" }],
   "expect": "mda1-answer-key.json" }]
```

Never commit MDA statements, cash books or their results. This repository is public.

## Hybrid engine (rules version 6)

`engines/hybrid.js` is the adapter for the hybrid engine (index.html from branch `hybrid-matching`). Its baseline is in `baseline/hybrid/`; `node run.js check hybrid` is the regression test for it. `node run.js check` (classic) now reports differences on purpose: the classic baseline records the engine before Task 3. The screenshots of the officer review workflow are in `results/screens/`.
