# BRS checks: hybrid engine

Generated 2026-12-12T14:33:49.279Z. index.html commit `14763d2` (with uncommitted edits), sha256 `d528864576b02af8`.

| Check | Passed | Failed | Not run |
|---|---:|---:|---:|
| INV | 54 | 0 | 0 |
| R1 | 108 | 0 | 0 |
| X1 | 108 | 0 | 0 |
| UI | 20 | 0 | 1 |

## INV

| Result | Test | Detail |
|---|---|---|
| pass | S01-date-differences |  |
| pass | S02-month-end-bulk |  |
| pass | S03-references |  |
| pass | S04-descriptions |  |
| pass | S05-identical-amounts |  |
| pass | S06-one-to-many |  |
| pass | S07-reversals |  |
| pass | S08-charges-net |  |
| pass | S09-cleared-later |  |
| pass | S10-duplicate-brought-forward |  |
| pass | A1-exact-amount-and-matching-reference |  |
| pass | A2-exact-amount-different-references-two-ca |  |
| pass | A3-different-transaction-dates-bank-9-days- |  |
| pass | A4-month-end-oracle-posting-vs-actual-bank- |  |
| pass | A5-similar-descriptions-different-amounts |  |
| pass | A6-identical-amounts-several-times-narratio |  |
| pass | B1-one-oracle-payment-several-bank-debits-s |  |
| pass | B2-several-oracle-receipts-one-bank-lodgeme |  |
| pass | B3-partial-settlement-pv-n1-000-000-bank-pa |  |
| pass | B3b-partial-settlement-never-completed-in-th |  |
| pass | B4-grouped-transactions-that-balance-exactl |  |
| pass | B5-grouped-transactions-that-do-not-balance |  |
| pass | C1-missing-references-on-both-sides-two-equ |  |
| pass | C2-different-reference-formats-leading-zero |  |
| pass | C3-abbreviated-descriptions-min-of-hlth-vs- |  |
| pass | C4-similar-descriptions-different-transacti |  |
| pass | D1-same-transaction-date |  |
| pass | D2-oracle-posted-mid-month-bank-cleared-nex |  |
| pass | D3-unrelated-items-6-and-10-months-apart-wi |  |
| pass | E1-open-at-jan-end-carried-to-feb-and-mar-o |  |
| pass | E2-brought-forward-item-with-two-possible-c |  |
| pass | E3-brought-forward-cheque-cleared-automatic |  |
| pass | E4-duplicate-carry-forward-entry-loaded-twi |  |
| pass | F5-several-plausible-candidates-one-receipt |  |
| pass | K1-classification-of-unmatched-items-of-eve |  |
| pass | T2-crossed-references-four-formats |  |
| pass | T3-equal-candidates-nothing-to-choose |  |
| pass | T4-window-0 |  |
| pass | T4-window-1 |  |
| pass | T4-window-3 |  |
| pass | T4-window-6 |  |
| pass | T5-coincidental-subsets-2000-lines |  |
| pass | T9-net-of-charge-nearest-charge |  |
| pass | T10-partial-settlement-outstanding-balance |  |
| pass | T13-unmatched-reversals-need-review |  |
| pass | T17a-charges-posted-both-sides |  |
| pass | T18a-batch-by-amount-only |  |
| pass | T18b-batch-by-amount-two-ways |  |
| pass | T18c-batch-by-amount-far-apart |  |
| pass | T24a-bulk-posted-same-month |  |
| pass | T24b-bulk-posted-next-month |  |
| pass | T24c-identical-duplicate-pairs |  |
| pass | T24d-bank-charges-month-batch |  |
| pass | T24e-same-month-before-next-month |  |

## R1

| Result | Test | Detail |
|---|---|---|
| pass | S01-date-differences (engine) | 3 month(s) |
| pass | S01-date-differences (reviewed) | 3 month(s) |
| pass | S02-month-end-bulk (engine) | 1 month(s) |
| pass | S02-month-end-bulk (reviewed) | 1 month(s) |
| pass | S03-references (engine) | 1 month(s) |
| pass | S03-references (reviewed) | 1 month(s) |
| pass | S04-descriptions (engine) | 3 month(s) |
| pass | S04-descriptions (reviewed) | 3 month(s) |
| pass | S05-identical-amounts (engine) | 2 month(s) |
| pass | S05-identical-amounts (reviewed) | 2 month(s) |
| pass | S06-one-to-many (engine) | 3 month(s) |
| pass | S06-one-to-many (reviewed) | 3 month(s) |
| pass | S07-reversals (engine) | 2 month(s) |
| pass | S07-reversals (reviewed) | 2 month(s) |
| pass | S08-charges-net (engine) | 2 month(s) |
| pass | S08-charges-net (reviewed) | 2 month(s) |
| pass | S09-cleared-later (engine) | 3 month(s) |
| pass | S09-cleared-later (reviewed) | 3 month(s) |
| pass | S10-duplicate-brought-forward (engine) | 2 month(s) |
| pass | S10-duplicate-brought-forward (reviewed) | 2 month(s) |
| pass | A1-exact-amount-and-matching-reference (engine) | 1 month(s) |
| pass | A1-exact-amount-and-matching-reference (reviewed) | 1 month(s) |
| pass | A2-exact-amount-different-references-two-ca (engine) | 1 month(s) |
| pass | A2-exact-amount-different-references-two-ca (reviewed) | 1 month(s) |
| pass | A3-different-transaction-dates-bank-9-days- (engine) | 1 month(s) |
| pass | A3-different-transaction-dates-bank-9-days- (reviewed) | 1 month(s) |
| pass | A4-month-end-oracle-posting-vs-actual-bank- (engine) | 2 month(s) |
| pass | A4-month-end-oracle-posting-vs-actual-bank- (reviewed) | 2 month(s) |
| pass | A5-similar-descriptions-different-amounts (engine) | 1 month(s) |
| pass | A5-similar-descriptions-different-amounts (reviewed) | 1 month(s) |
| pass | A6-identical-amounts-several-times-narratio (engine) | 3 month(s) |
| pass | A6-identical-amounts-several-times-narratio (reviewed) | 3 month(s) |
| pass | B1-one-oracle-payment-several-bank-debits-s (engine) | 1 month(s) |
| pass | B1-one-oracle-payment-several-bank-debits-s (reviewed) | 1 month(s) |
| pass | B2-several-oracle-receipts-one-bank-lodgeme (engine) | 1 month(s) |
| pass | B2-several-oracle-receipts-one-bank-lodgeme (reviewed) | 1 month(s) |
| pass | B3-partial-settlement-pv-n1-000-000-bank-pa (engine) | 2 month(s) |
| pass | B3-partial-settlement-pv-n1-000-000-bank-pa (reviewed) | 2 month(s) |
| pass | B3b-partial-settlement-never-completed-in-th (engine) | 1 month(s) |
| pass | B3b-partial-settlement-never-completed-in-th (reviewed) | 1 month(s) |
| pass | B4-grouped-transactions-that-balance-exactl (engine) | 2 month(s) |
| pass | B4-grouped-transactions-that-balance-exactl (reviewed) | 2 month(s) |
| pass | B5-grouped-transactions-that-do-not-balance (engine) | 1 month(s) |
| pass | B5-grouped-transactions-that-do-not-balance (reviewed) | 1 month(s) |
| pass | C1-missing-references-on-both-sides-two-equ (engine) | 1 month(s) |
| pass | C1-missing-references-on-both-sides-two-equ (reviewed) | 1 month(s) |
| pass | C2-different-reference-formats-leading-zero (engine) | 1 month(s) |
| pass | C2-different-reference-formats-leading-zero (reviewed) | 1 month(s) |
| pass | C3-abbreviated-descriptions-min-of-hlth-vs- (engine) | 1 month(s) |
| pass | C3-abbreviated-descriptions-min-of-hlth-vs- (reviewed) | 1 month(s) |
| pass | C4-similar-descriptions-different-transacti (engine) | 4 month(s) |
| pass | C4-similar-descriptions-different-transacti (reviewed) | 4 month(s) |
| pass | D1-same-transaction-date (engine) | 1 month(s) |
| pass | D1-same-transaction-date (reviewed) | 1 month(s) |
| pass | D2-oracle-posted-mid-month-bank-cleared-nex (engine) | 2 month(s) |
| pass | D2-oracle-posted-mid-month-bank-cleared-nex (reviewed) | 2 month(s) |
| pass | D3-unrelated-items-6-and-10-months-apart-wi (engine) | 11 month(s) |
| pass | D3-unrelated-items-6-and-10-months-apart-wi (reviewed) | 11 month(s) |
| pass | E1-open-at-jan-end-carried-to-feb-and-mar-o (engine) | 3 month(s) |
| pass | E1-open-at-jan-end-carried-to-feb-and-mar-o (reviewed) | 3 month(s) |
| pass | E2-brought-forward-item-with-two-possible-c (engine) | 1 month(s) |
| pass | E2-brought-forward-item-with-two-possible-c (reviewed) | 1 month(s) |
| pass | E3-brought-forward-cheque-cleared-automatic (engine) | 1 month(s) |
| pass | E3-brought-forward-cheque-cleared-automatic (reviewed) | 1 month(s) |
| pass | E4-duplicate-carry-forward-entry-loaded-twi (engine) | 1 month(s) |
| pass | E4-duplicate-carry-forward-entry-loaded-twi (reviewed) | 1 month(s) |
| pass | F5-several-plausible-candidates-one-receipt (engine) | 1 month(s) |
| pass | F5-several-plausible-candidates-one-receipt (reviewed) | 1 month(s) |
| pass | K1-classification-of-unmatched-items-of-eve (engine) | 1 month(s) |
| pass | K1-classification-of-unmatched-items-of-eve (reviewed) | 1 month(s) |
| pass | T2-crossed-references-four-formats (engine) | 1 month(s) |
| pass | T2-crossed-references-four-formats (reviewed) | 1 month(s) |
| pass | T3-equal-candidates-nothing-to-choose (engine) | 1 month(s) |
| pass | T3-equal-candidates-nothing-to-choose (reviewed) | 1 month(s) |
| pass | T4-window-0 (engine) | 13 month(s) |
| pass | T4-window-0 (reviewed) | 13 month(s) |
| pass | T4-window-1 (engine) | 13 month(s) |
| pass | T4-window-1 (reviewed) | 13 month(s) |
| pass | T4-window-3 (engine) | 13 month(s) |
| pass | T4-window-3 (reviewed) | 13 month(s) |
| pass | T4-window-6 (engine) | 13 month(s) |
| pass | T4-window-6 (reviewed) | 13 month(s) |
| pass | T5-coincidental-subsets-2000-lines (engine) | 1 month(s) |
| pass | T5-coincidental-subsets-2000-lines (reviewed) | 1 month(s) |
| pass | T9-net-of-charge-nearest-charge (engine) | 2 month(s) |
| pass | T9-net-of-charge-nearest-charge (reviewed) | 2 month(s) |
| pass | T10-partial-settlement-outstanding-balance (engine) | 1 month(s) |
| pass | T10-partial-settlement-outstanding-balance (reviewed) | 1 month(s) |
| pass | T13-unmatched-reversals-need-review (engine) | 1 month(s) |
| pass | T13-unmatched-reversals-need-review (reviewed) | 1 month(s) |
| pass | T17a-charges-posted-both-sides (engine) | 1 month(s) |
| pass | T17a-charges-posted-both-sides (reviewed) | 1 month(s) |
| pass | T18a-batch-by-amount-only (engine) | 3 month(s) |
| pass | T18a-batch-by-amount-only (reviewed) | 3 month(s) |
| pass | T18b-batch-by-amount-two-ways (engine) | 3 month(s) |
| pass | T18b-batch-by-amount-two-ways (reviewed) | 3 month(s) |
| pass | T18c-batch-by-amount-far-apart (engine) | 3 month(s) |
| pass | T18c-batch-by-amount-far-apart (reviewed) | 3 month(s) |
| pass | T24a-bulk-posted-same-month (engine) | 1 month(s) |
| pass | T24a-bulk-posted-same-month (reviewed) | 1 month(s) |
| pass | T24b-bulk-posted-next-month (engine) | 2 month(s) |
| pass | T24b-bulk-posted-next-month (reviewed) | 2 month(s) |
| pass | T24c-identical-duplicate-pairs (engine) | 1 month(s) |
| pass | T24c-identical-duplicate-pairs (reviewed) | 1 month(s) |
| pass | T24d-bank-charges-month-batch (engine) | 1 month(s) |
| pass | T24d-bank-charges-month-batch (reviewed) | 1 month(s) |
| pass | T24e-same-month-before-next-month (engine) | 2 month(s) |
| pass | T24e-same-month-before-next-month (reviewed) | 2 month(s) |

## X1

| Result | Test | Detail |
|---|---|---|
| pass | S01-date-differences (engine) | 6 sheets |
| pass | S01-date-differences (reviewed) | 6 sheets |
| pass | S02-month-end-bulk (engine) | 2 sheets |
| pass | S02-month-end-bulk (reviewed) | 3 sheets |
| pass | S03-references (engine) | 2 sheets |
| pass | S03-references (reviewed) | 3 sheets |
| pass | S04-descriptions (engine) | 4 sheets |
| pass | S04-descriptions (reviewed) | 9 sheets |
| pass | S05-identical-amounts (engine) | 3 sheets |
| pass | S05-identical-amounts (reviewed) | 9 sheets |
| pass | S06-one-to-many (engine) | 4 sheets |
| pass | S06-one-to-many (reviewed) | 7 sheets |
| pass | S07-reversals (engine) | 3 sheets |
| pass | S07-reversals (reviewed) | 4 sheets |
| pass | S08-charges-net (engine) | 3 sheets |
| pass | S08-charges-net (reviewed) | 8 sheets |
| pass | S09-cleared-later (engine) | 9 sheets |
| pass | S09-cleared-later (reviewed) | 8 sheets |
| pass | S10-duplicate-brought-forward (engine) | 6 sheets |
| pass | S10-duplicate-brought-forward (reviewed) | 6 sheets |
| pass | A1-exact-amount-and-matching-reference (engine) | 2 sheets |
| pass | A1-exact-amount-and-matching-reference (reviewed) | 2 sheets |
| pass | A2-exact-amount-different-references-two-ca (engine) | 2 sheets |
| pass | A2-exact-amount-different-references-two-ca (reviewed) | 3 sheets |
| pass | A3-different-transaction-dates-bank-9-days- (engine) | 2 sheets |
| pass | A3-different-transaction-dates-bank-9-days- (reviewed) | 2 sheets |
| pass | A4-month-end-oracle-posting-vs-actual-bank- (engine) | 4 sheets |
| pass | A4-month-end-oracle-posting-vs-actual-bank- (reviewed) | 4 sheets |
| pass | A5-similar-descriptions-different-amounts (engine) | 2 sheets |
| pass | A5-similar-descriptions-different-amounts (reviewed) | 5 sheets |
| pass | A6-identical-amounts-several-times-narratio (engine) | 4 sheets |
| pass | A6-identical-amounts-several-times-narratio (reviewed) | 8 sheets |
| pass | B1-one-oracle-payment-several-bank-debits-s (engine) | 2 sheets |
| pass | B1-one-oracle-payment-several-bank-debits-s (reviewed) | 3 sheets |
| pass | B2-several-oracle-receipts-one-bank-lodgeme (engine) | 2 sheets |
| pass | B2-several-oracle-receipts-one-bank-lodgeme (reviewed) | 3 sheets |
| pass | B3-partial-settlement-pv-n1-000-000-bank-pa (engine) | 3 sheets |
| pass | B3-partial-settlement-pv-n1-000-000-bank-pa (reviewed) | 6 sheets |
| pass | B3b-partial-settlement-never-completed-in-th (engine) | 2 sheets |
| pass | B3b-partial-settlement-never-completed-in-th (reviewed) | 5 sheets |
| pass | B4-grouped-transactions-that-balance-exactl (engine) | 3 sheets |
| pass | B4-grouped-transactions-that-balance-exactl (reviewed) | 6 sheets |
| pass | B5-grouped-transactions-that-do-not-balance (engine) | 2 sheets |
| pass | B5-grouped-transactions-that-do-not-balance (reviewed) | 5 sheets |
| pass | C1-missing-references-on-both-sides-two-equ (engine) | 2 sheets |
| pass | C1-missing-references-on-both-sides-two-equ (reviewed) | 3 sheets |
| pass | C2-different-reference-formats-leading-zero (engine) | 2 sheets |
| pass | C2-different-reference-formats-leading-zero (reviewed) | 2 sheets |
| pass | C3-abbreviated-descriptions-min-of-hlth-vs- (engine) | 2 sheets |
| pass | C3-abbreviated-descriptions-min-of-hlth-vs- (reviewed) | 3 sheets |
| pass | C4-similar-descriptions-different-transacti (engine) | 5 sheets |
| pass | C4-similar-descriptions-different-transacti (reviewed) | 11 sheets |
| pass | D1-same-transaction-date (engine) | 2 sheets |
| pass | D1-same-transaction-date (reviewed) | 3 sheets |
| pass | D2-oracle-posted-mid-month-bank-cleared-nex (engine) | 3 sheets |
| pass | D2-oracle-posted-mid-month-bank-cleared-nex (reviewed) | 5 sheets |
| pass | D3-unrelated-items-6-and-10-months-apart-wi (engine) | 12 sheets |
| pass | D3-unrelated-items-6-and-10-months-apart-wi (reviewed) | 41 sheets |
| pass | E1-open-at-jan-end-carried-to-feb-and-mar-o (engine) | 4 sheets |
| pass | E1-open-at-jan-end-carried-to-feb-and-mar-o (reviewed) | 12 sheets |
| pass | E2-brought-forward-item-with-two-possible-c (engine) | 4 sheets |
| pass | E2-brought-forward-item-with-two-possible-c (reviewed) | 4 sheets |
| pass | E3-brought-forward-cheque-cleared-automatic (engine) | 4 sheets |
| pass | E3-brought-forward-cheque-cleared-automatic (reviewed) | 3 sheets |
| pass | E4-duplicate-carry-forward-entry-loaded-twi (engine) | 4 sheets |
| pass | E4-duplicate-carry-forward-entry-loaded-twi (reviewed) | 5 sheets |
| pass | F5-several-plausible-candidates-one-receipt (engine) | 2 sheets |
| pass | F5-several-plausible-candidates-one-receipt (reviewed) | 5 sheets |
| pass | K1-classification-of-unmatched-items-of-eve (engine) | 2 sheets |
| pass | K1-classification-of-unmatched-items-of-eve (reviewed) | 9 sheets |
| pass | T2-crossed-references-four-formats (engine) | 2 sheets |
| pass | T2-crossed-references-four-formats (reviewed) | 3 sheets |
| pass | T3-equal-candidates-nothing-to-choose (engine) | 2 sheets |
| pass | T3-equal-candidates-nothing-to-choose (reviewed) | 5 sheets |
| pass | T4-window-0 (engine) | 14 sheets |
| pass | T4-window-0 (reviewed) | 40 sheets |
| pass | T4-window-1 (engine) | 14 sheets |
| pass | T4-window-1 (reviewed) | 38 sheets |
| pass | T4-window-3 (engine) | 14 sheets |
| pass | T4-window-3 (reviewed) | 35 sheets |
| pass | T4-window-6 (engine) | 14 sheets |
| pass | T4-window-6 (reviewed) | 29 sheets |
| pass | T5-coincidental-subsets-2000-lines (engine) | 2 sheets |
| pass | T5-coincidental-subsets-2000-lines (reviewed) | 5 sheets |
| pass | T9-net-of-charge-nearest-charge (engine) | 3 sheets |
| pass | T9-net-of-charge-nearest-charge (reviewed) | 6 sheets |
| pass | T10-partial-settlement-outstanding-balance (engine) | 2 sheets |
| pass | T10-partial-settlement-outstanding-balance (reviewed) | 4 sheets |
| pass | T13-unmatched-reversals-need-review (engine) | 2 sheets |
| pass | T13-unmatched-reversals-need-review (reviewed) | 4 sheets |
| pass | T17a-charges-posted-both-sides (engine) | 2 sheets |
| pass | T17a-charges-posted-both-sides (reviewed) | 3 sheets |
| pass | T18a-batch-by-amount-only (engine) | 4 sheets |
| pass | T18a-batch-by-amount-only (reviewed) | 5 sheets |
| pass | T18b-batch-by-amount-two-ways (engine) | 4 sheets |
| pass | T18b-batch-by-amount-two-ways (reviewed) | 7 sheets |
| pass | T18c-batch-by-amount-far-apart (engine) | 4 sheets |
| pass | T18c-batch-by-amount-far-apart (reviewed) | 7 sheets |
| pass | T24a-bulk-posted-same-month (engine) | 2 sheets |
| pass | T24a-bulk-posted-same-month (reviewed) | 3 sheets |
| pass | T24b-bulk-posted-next-month (engine) | 3 sheets |
| pass | T24b-bulk-posted-next-month (reviewed) | 7 sheets |
| pass | T24c-identical-duplicate-pairs (engine) | 2 sheets |
| pass | T24c-identical-duplicate-pairs (reviewed) | 3 sheets |
| pass | T24d-bank-charges-month-batch (engine) | 2 sheets |
| pass | T24d-bank-charges-month-batch (reviewed) | 3 sheets |
| pass | T24e-same-month-before-next-month (engine) | 3 sheets |
| pass | T24e-same-month-before-next-month (reviewed) | 4 sheets |

## UI

| Result | Test | Detail |
|---|---|---|
| pass | T11a manual match of a bank debit with a cashbook receipt is refused | auto:B00+L00 |
| pass | T11b unequal amounts cannot be matched without a reason | button read "Match with reason"; groups before 1, after 1 |
| pass | T11c unequal amounts can be matched with a reason, and the reason and officer are recorded | reason recorded |
| pass | T11d an already-matched line cannot be selected again | not shown in the open list |
| pass | T12 schedule overrides offer only treatments that suit the side and sign | payment 1; receipt 2; bank debit 3,4; bank credit 5 |
| pass | T6a the same item added twice by hand is kept once | 1 copies kept |
| pass | T6b the same list uploaded twice is kept once | 2 items kept from two uploads of a 2-item list |
| pass | T6c each brought-forward item keeps its origin | manual; file; file |
| pass | T8 copying from a reconciliation that does not balance gives a warning | Brought forward 3 items open at the end of December 2025 from Account A December. Warning: that month is In Progress, with a difference of 7.77. Check the items before relying on them. |
| pass | T6d copying the same reconciliation twice does not duplicate | 3 brought-forward items after two copies |
| pass | T14 a zero-difference month with wrong or unconfirmed matches is not shown as Reconciled or Completed | {"summary":"In progress","month":"In Progress","pending":2,"diff":0} |
| pass | T15 reopening a reconciliation saved by an older engine does not change its matches | {"groups":1,"o2":0,"p2":0} |
| pass | T18 a match made by hand that the current rules would refuse is listed, holds the month open, and keeps only the part that balances in one action | {"before":{"listed":1,"jan":"In Progress"},"after":{"listed":0,"kept":"B1+B2+L1+L2","released":"L3+L4"}} |
| pass | T19 each decision (confirm, reject, classify) can be undone from the decision log, once | {"decisions":5,"undone":5,"sameAsStart":true,"again":"That decision has already been undone"} |
| pass | T20 an item in a schedule can be set back to Not classified | {"hasOpt":true,"cls":null,"toClassify":true} |
| pass | T21 the tab bar, status line and To review count the selected month, and the status line says what makes up the difference | {"sugs":3,"status":"Status: In Progress · provisional · differs by 298,850.00 · 2 suggestions (3 lines) waiting under To review (accounts for all of the difference)","tab":"2\nReview\n2 to review\n(3 open in Mar · 2 to review · all months 6 open, 3 to review)","month":2,"page":"matching","all":3} |
| pass | T22 the decision log shows cash book and bank amounts side by side, sorts by month and by amount, and Undo keeps to its row | {"month":["Jan 2026/−864,288.69/−864,288.69","Feb 2026/−7,000.00/","Mar 2026/298,850.00/298,850.00"],"amount":["Jan 2026/−864,288.69/−864,288.69","Mar 2026/298,850.00/298,850.00","Feb 2026/−7,000.00/"],"l4":null,"b1":true} |
| pass | T23 the Excel DECISION LOG gives reporting month, reference, description, both amounts, decision, officer, date and time, and reason | {"before":false,"last":"DECISION LOG","rows":3,"head":"Reporting month/Reference/Description/Cash book amount/Bank amount/Decision/Officer/Date and time (WAT)/Reason or note","r2":["Jan 2026","Cash book: FMR 1210155185 / Bank: —","Cash book: 30-Jan-2026 Receiv Misc Rec 1210155185 Misc Rece Receipt No: FMR / Bank: 30-Jan-2026 Account Maintenance Charge 1310007068",-864288.69,-864288.69,"Confirmed · One-to-one","Test Officer","agreed to bank advice"],"f3":"Classified: Schedule 1 (Unpresented Payments)"} |
| pass | T25 the decision log reads lines by date, details and reference, in Lagos time, shows the amount a knock-off reverses, and reports removed entries | {"one":"Cash book: 30-Jan-2026 Receiv Misc Rec Receipt No: FMR (ref FMR 1210155185)Bank: 30-Jan-2026 Account Maintenance Charge","kocb":"50,000.00reversed","time":"12-Dec-2026 15:33 WAT","wat":"15:33","xcb":{"t":"n","v":50000},"xnote":"Knock-off: the amount shown is the amount reversed; the entries net to 0","len":5000,"cut":1,"note":true,"toast":"The decision log holds 5,000 decisions. From 5,000 the oldest are removed to save space: download the Excel file now to keep a full copy."} |
| pass | T26 exceptions stay on the face of the statement, each treatment on its own line in Add or Less, and Excel lists them | {"rows":["Balance as per Cashbook 3,400.00","Add:","Unpresented Payments (Schedule 1) 0.00","Items requiring correction (Exceptions, 1) 2,500.00","Items left unresolved (Exceptions, 1) 600.00 3,100.00","Less:","Uncredited Lodgements (Schedule 2) 0.00","Items requiring correction (Exceptions, 1) 4,000.00","Items left unresolved (Exceptions, 1) 800.00 (4,800.00)","Balance as per Bank Statement 1,700.00"],"diff":0,"status":"Completed with Exceptions","st":["C1","BANK RECONCILIATION STATEMENT AS AT 31 JAN, 2026","","/₦/₦","Balance as per Cashbook//3400","Add://","Unpresented Payments (Schedule 1)/ |
| not run | T16 confirmed matches survive replacing an uploaded file (not in Task 3 scope; not automated) | Not run: replacing a file re-reads every line, and keeping confirmations across a replaced file was not part of Task 3 |
