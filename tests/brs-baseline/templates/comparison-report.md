# BRS matching comparison: classic engine vs hybrid engine

Fill in one report per test run. Sections 3 to 6 come out of `node run.js report classic hybrid` (synthetic scenarios) and `node run.js real <manifest> hybrid` (golden MDA datasets). Sections 1, 2, 7 and 8 are written by the team and the Reconciliation Officer.

## 1. Run details

| Item | Value |
|---|---|
| Date of run | |
| Prepared by | |
| Reviewed by (Reconciliation Officer) | |
| Classic engine: index.html commit and sha256 | (from baseline/classic/_meta.json) |
| Hybrid engine: version / branch / commit | |
| Hybrid thresholds used | Automatic 90–100 · Suggested 65–89 · Uncertain below 65 |
| Matching window (months) | |
| Datasets | Synthetic S01–S10; golden: MDA 1 …, MDA 2 …, MDA 3 … |

## 2. Datasets

| Dataset | MDA | Bank | Account | Months | Bank lines | Cash book lines | Brought-forward items | Officer-confirmed answer key? |
|---|---|---|---|---|---:|---:|---:|---|
| | | | | | | | | Yes / No |

## 3. Matching accuracy against the officer-confirmed answer key

One row per engine per dataset.

| Dataset | Engine | Expected matches | Correct | Partial | Missed | Wrong lines | Unexpected matches | Precision | Recall |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| | Classic | | | | | | | | |
| | Hybrid | | | | | | | | |

Precision = correct ÷ (correct + wrong + unexpected). Recall = correct ÷ expected.

## 4. Business rules and policy

| Rule | Classic | Hybrid | Pass required |
|---|---|---|---|
| Unrelated future-month transactions not matched automatically (mustNotAutoMatch) | breaches: | breaches: | 0 breaches |
| Uncertain matches go to the Reconciliation Officer (policy "confirm" made final automatically) | breaches: | breaches: | 0 breaches |
| Automatic matches (confidence 90–100) that the officer later rejected | n/a | count: | Agreed tolerance, e.g. 0 |
| Suggested (65–89) accepted / rejected by the officer | n/a | / | Reported |
| Brought-forward items checked against the current month only | | | Yes |
| Duplicate brought-forward loads prevented or flagged | kept: | kept: | 0 kept |
| Final approval blocked while any item is unreviewed | No such control | | Blocked |
| Provisional BRS lists unresolved exceptions | No such control | | Listed |

## 5. Statement figures by month

One table per dataset. Differences between the two engines in any figure need an explanation in section 7.

| Month | Figure | Classic | Hybrid | Change | Explained? |
|---|---|---:|---:|---:|---|
| | Cash book opening | | | | |
| | Cash book closing | | | | |
| | Bank opening | | | | |
| | Bank closing | | | | |
| | Schedule 1 Unpresented (total, count) | | | | |
| | Schedule 2 Uncredited (total, count) | | | | |
| | Schedule 3 Direct debits (total, count) | | | | |
| | Schedule 4 Bank charges (total, count) | | | | |
| | Schedule 5 Direct credits (total, count) | | | | |
| | Adjusted cash book | | | | |
| | Reconciliation difference | | | | Must be 0 |

The opening and closing balances must be identical for both engines: matching never changes them. Schedule totals may move between schedules only where a match changed.

## 6. Line-level differences

| Dataset | Lines | Classic result | Hybrid result | Hybrid confidence | Officer's answer | Better engine |
|---|---|---|---|---:|---|---|
| | B0123 + L0456 | matched (auto) | suggested | 78 | match | |

## 7. Explanations and findings

For every row in section 6 where the hybrid result differs from the officer's answer: the cause, and whether a threshold, rule or data fix is needed.

## 8. Decision

| Question | Answer |
|---|---|
| Hybrid at least as accurate as classic on every dataset? | |
| Zero policy breaches? | |
| Every month balances (difference 0)? | |
| Officer workload: items needing confirmation per month | |
| Recommendation | Adopt / adjust thresholds and re-run / do not adopt |
| Signed off by Reconciliation Officer, date | |
