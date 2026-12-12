# Task 6A: replacing a corrected Jan-Jun cashbook at scale

Generated 2026-12-12T02:26:27.764Z on index.html 4c52e74. Synthetic data only. Result: **Pass**.

4860 cashbook lines and 4950 bank lines; corrected report: 10 amounts changed, 4 lines removed, 6 lines added.

| Decision | Before | On unchanged lines | Kept | On changed lines (to review) |
|---|---:|---:|---:|---:|
| Automatic matches | 4620 | 4611 | 4611 | 9 |
| Confirmed matches | 45 | 44 | 44 | 1 |
| Manual matches | 45 | 44 | 44 | 1 |
| Classifications | 390 | 387 | 387 | 3 |

Timing (ms): {"uploadBook":247,"uploadBankAndMatch":422,"officerDecisions":531,"impactPanel":428,"replace":316}

Impact panel:

```
Cashbook opening balance 50,000,000.00 read from the report.

Check against the End Balance: Begin Balance 50,000,000.00 + debits 1,147,112,094.84 − credits 866,475,576.85 = 330,636,517.99, which agrees with the End Balance on the report (330,636,517.99).

Replace the Oracle cashbook? Check what it does first.
Now: 01-Jan-2026 to 28-Jun-2026, 4860 lines. New file: 01-Jan-2026 to 28-Jun-2026, 4862 lines.
4846 lines are identical in the new file and keep their matches and classifications. 14 lines are not in the new file and will be removed; 16 lines are new.
Confirmed matches: 44 of 45 kept. Manual matches: 44 of 45 kept. Classified items: 147 of 150 kept. Exceptions: 0 of 0 kept.
To review again (a line in them changed or was removed): M4691 (manual), M4652 (confirmed).
January 2026: Completed (unchanged); outstanding items 65.
February 2026: Completed → In Progress; outstanding items 130.
March 2026: Completed → In Progress; outstanding items 195.
April 2026: Completed → In Progress; outstanding items 260.
May 2026: Completed → In Progress; outstanding items 325 → 322.
June 2026: Completed → In Progress; outstanding items 390 → 387.
February 2026, March 2026, April 2026, May 2026, June 2026 are completed and protected, and would change. Confirming reopens them; give the reason below.
Confirm replacement
Keep the current file
```
