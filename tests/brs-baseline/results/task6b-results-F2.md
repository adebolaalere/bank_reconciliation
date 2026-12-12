# Task 6B corrections: tests

Generated 2026-12-12T07:41:08.853Z on index.html 69baba5 (with uncommitted edits), sha256 `8c8cd63e27af6701`. Synthetic data only.

| Finding | Passed | Failed | Not tested |
|---|---:|---:|---:|
| F1 | 0 | 0 | 0 |
| F2 | 3 | 0 | 0 |
| F3 | 0 | 0 | 0 |
| F4 | 0 | 0 | 0 |
| F5 | 0 | 0 | 0 |
| F6 | 0 | 0 | 0 |
| Total | 4 | 0 | 0 |

| ID | Finding | Expected | Actual | Result |
|---|---|---|---|---|
| F2-1 | F2 | Delete on a reconciliation with a completed month asks for a reason and archives it: still stored with every line, protection and log entry, listed under Archived, the archiving recorded in its log | flag in list: prot true; reason form shown: true; without a reason: "Give the reason for archiving", unchanged true; with a reason: "Give the reason for archiving"; archived {"at":"2026-12-12T07:41:04.009Z","by":"Test Officer A","reason":"Duplicate reconciliation opened by mistake"}; stored lines 29, protected ["2026-01"]; log "Test Officer A: Archived: Duplicate reconciliation opened by mistake"; in active list false, in archive true | Pass |
| F2-2 | F2 | An archived reconciliation can be restored and opened with its months, status and log intact; the restore is recorded | archived flag after restore: false; log ["archive","restore"]; opened: 29 lines, January Completed with Exceptions, protected true | Pass |
| F2-3 | F2 | A reconciliation with no completed month is still deleted after the two-click confirmation | first click: "Click again to delete"; after the second: in list false, stored false | Pass |
| ERR | All | No page errors during the run | none | Pass |
