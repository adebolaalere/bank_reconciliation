# BRS checks: classic engine

Generated 2026-12-11T04:32:08.313Z. index.html commit `1c396a1`, sha256 `00760b760b4047c6`.

| Check | Passed | Failed | Not run |
|---|---:|---:|---:|
| INV | 26 | 19 | 0 |
| R1 | 45 | 0 | 0 |
| X1 | 45 | 0 | 0 |
| UI | 2 | 10 | 1 |

## INV

| Result | Test | Detail |
|---|---|---|
| pass | S01-date-differences |  |
| pass | S02-month-end-bulk |  |
| pass | S03-references |  |
| pass | S04-descriptions |  |
| **FAIL** | S05-identical-amounts | 5 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 5 unreviewed item(s) remain |
| pass | S06-one-to-many |  |
| pass | S07-reversals |  |
| **FAIL** | S08-charges-net | 13 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 13 unreviewed item(s) remain |
| **FAIL** | S09-cleared-later | brought-forward item F01 cleared without the officer (group auto) |
| **FAIL** | S10-duplicate-brought-forward | brought-forward item F01 cleared without the officer (group auto) |
| pass | A1-exact-amount-and-matching-reference |  |
| pass | A2-exact-amount-different-references-two-ca |  |
| pass | A3-different-transaction-dates-bank-9-days- |  |
| pass | A4-month-end-oracle-posting-vs-actual-bank- |  |
| **FAIL** | A5-similar-descriptions-different-amounts | 2 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 2 unreviewed item(s) remain |
| pass | A6-identical-amounts-several-times-narratio |  |
| pass | B1-one-oracle-payment-several-bank-debits-s |  |
| pass | B2-several-oracle-receipts-one-bank-lodgeme |  |
| pass | B3-partial-settlement-pv-n1-000-000-bank-pa |  |
| **FAIL** | B3b-partial-settlement-never-completed-in-th | 2 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 2 unreviewed item(s) remain |
| pass | B4-grouped-transactions-that-balance-exactl |  |
| **FAIL** | B5-grouped-transactions-that-do-not-balance | 3 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 3 unreviewed item(s) remain |
| pass | C1-missing-references-on-both-sides-two-equ |  |
| pass | C2-different-reference-formats-leading-zero |  |
| pass | C3-abbreviated-descriptions-min-of-hlth-vs- |  |
| pass | C4-similar-descriptions-different-transacti |  |
| pass | D1-same-transaction-date |  |
| pass | D2-oracle-posted-mid-month-bank-cleared-nex |  |
| **FAIL** | D3-unrelated-items-6-and-10-months-apart-wi | 1 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 1 unreviewed item(s) remain |
| **FAIL** | E1-open-at-jan-end-carried-to-feb-and-mar-o | 3 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 3 unreviewed item(s) remain |
| **FAIL** | E2-brought-forward-item-with-two-possible-c | brought-forward item F1 cleared without the officer (group auto); 1 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 1 unreviewed item(s) remain |
| **FAIL** | E3-brought-forward-cheque-cleared-automatic | brought-forward item F1 cleared without the officer (group auto) |
| **FAIL** | E4-duplicate-carry-forward-entry-loaded-twi | 1 schedule entries (item-months) are unreviewed unmatched lines |
| **FAIL** | F5-several-plausible-candidates-one-receipt | 1 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 1 unreviewed item(s) remain |
| **FAIL** | K1-classification-of-unmatched-items-of-eve | 9 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 9 unreviewed item(s) remain |
| pass | T2-crossed-references-four-formats |  |
| **FAIL** | T3-equal-candidates-nothing-to-choose | 2 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 2 unreviewed item(s) remain |
| pass | T4-window-0 |  |
| pass | T4-window-1 |  |
| pass | T4-window-3 |  |
| pass | T4-window-6 |  |
| **FAIL** | T5-coincidental-subsets-2000-lines | 1987 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 1987 unreviewed item(s) remain |
| **FAIL** | T9-net-of-charge-nearest-charge | 5 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 5 unreviewed item(s) remain |
| **FAIL** | T10-partial-settlement-outstanding-balance | 2 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 2 unreviewed item(s) remain |
| **FAIL** | T13-unmatched-reversals-need-review | 2 schedule entries (item-months) are unreviewed unmatched lines; status "Reconciled" while 0 suggestion(s) and 2 unreviewed item(s) remain |

## R1

| Result | Test | Detail |
|---|---|---|
| pass | S01-date-differences (engine) | 3 month(s) |
| pass | S02-month-end-bulk (engine) | 1 month(s) |
| pass | S03-references (engine) | 1 month(s) |
| pass | S04-descriptions (engine) | 3 month(s) |
| pass | S05-identical-amounts (engine) | 2 month(s) |
| pass | S06-one-to-many (engine) | 3 month(s) |
| pass | S07-reversals (engine) | 2 month(s) |
| pass | S08-charges-net (engine) | 2 month(s) |
| pass | S09-cleared-later (engine) | 3 month(s) |
| pass | S10-duplicate-brought-forward (engine) | 2 month(s) |
| pass | A1-exact-amount-and-matching-reference (engine) | 1 month(s) |
| pass | A2-exact-amount-different-references-two-ca (engine) | 1 month(s) |
| pass | A3-different-transaction-dates-bank-9-days- (engine) | 1 month(s) |
| pass | A4-month-end-oracle-posting-vs-actual-bank- (engine) | 2 month(s) |
| pass | A5-similar-descriptions-different-amounts (engine) | 1 month(s) |
| pass | A6-identical-amounts-several-times-narratio (engine) | 3 month(s) |
| pass | B1-one-oracle-payment-several-bank-debits-s (engine) | 1 month(s) |
| pass | B2-several-oracle-receipts-one-bank-lodgeme (engine) | 1 month(s) |
| pass | B3-partial-settlement-pv-n1-000-000-bank-pa (engine) | 2 month(s) |
| pass | B3b-partial-settlement-never-completed-in-th (engine) | 1 month(s) |
| pass | B4-grouped-transactions-that-balance-exactl (engine) | 2 month(s) |
| pass | B5-grouped-transactions-that-do-not-balance (engine) | 1 month(s) |
| pass | C1-missing-references-on-both-sides-two-equ (engine) | 1 month(s) |
| pass | C2-different-reference-formats-leading-zero (engine) | 1 month(s) |
| pass | C3-abbreviated-descriptions-min-of-hlth-vs- (engine) | 1 month(s) |
| pass | C4-similar-descriptions-different-transacti (engine) | 4 month(s) |
| pass | D1-same-transaction-date (engine) | 1 month(s) |
| pass | D2-oracle-posted-mid-month-bank-cleared-nex (engine) | 2 month(s) |
| pass | D3-unrelated-items-6-and-10-months-apart-wi (engine) | 11 month(s) |
| pass | E1-open-at-jan-end-carried-to-feb-and-mar-o (engine) | 3 month(s) |
| pass | E2-brought-forward-item-with-two-possible-c (engine) | 1 month(s) |
| pass | E3-brought-forward-cheque-cleared-automatic (engine) | 1 month(s) |
| pass | E4-duplicate-carry-forward-entry-loaded-twi (engine) | 1 month(s) |
| pass | F5-several-plausible-candidates-one-receipt (engine) | 1 month(s) |
| pass | K1-classification-of-unmatched-items-of-eve (engine) | 1 month(s) |
| pass | T2-crossed-references-four-formats (engine) | 1 month(s) |
| pass | T3-equal-candidates-nothing-to-choose (engine) | 1 month(s) |
| pass | T4-window-0 (engine) | 13 month(s) |
| pass | T4-window-1 (engine) | 13 month(s) |
| pass | T4-window-3 (engine) | 13 month(s) |
| pass | T4-window-6 (engine) | 13 month(s) |
| pass | T5-coincidental-subsets-2000-lines (engine) | 1 month(s) |
| pass | T9-net-of-charge-nearest-charge (engine) | 2 month(s) |
| pass | T10-partial-settlement-outstanding-balance (engine) | 1 month(s) |
| pass | T13-unmatched-reversals-need-review (engine) | 1 month(s) |

## X1

| Result | Test | Detail |
|---|---|---|
| pass | S01-date-differences (engine) | 6 sheets |
| pass | S02-month-end-bulk (engine) | 2 sheets |
| pass | S03-references (engine) | 2 sheets |
| pass | S04-descriptions (engine) | 6 sheets |
| pass | S05-identical-amounts (engine) | 6 sheets |
| pass | S06-one-to-many (engine) | 4 sheets |
| pass | S07-reversals (engine) | 3 sheets |
| pass | S08-charges-net (engine) | 9 sheets |
| pass | S09-cleared-later (engine) | 7 sheets |
| pass | S10-duplicate-brought-forward (engine) | 5 sheets |
| pass | A1-exact-amount-and-matching-reference (engine) | 2 sheets |
| pass | A2-exact-amount-different-references-two-ca (engine) | 2 sheets |
| pass | A3-different-transaction-dates-bank-9-days- (engine) | 2 sheets |
| pass | A4-month-end-oracle-posting-vs-actual-bank- (engine) | 4 sheets |
| pass | A5-similar-descriptions-different-amounts (engine) | 4 sheets |
| pass | A6-identical-amounts-several-times-narratio (engine) | 5 sheets |
| pass | B1-one-oracle-payment-several-bank-debits-s (engine) | 2 sheets |
| pass | B2-several-oracle-receipts-one-bank-lodgeme (engine) | 2 sheets |
| pass | B3-partial-settlement-pv-n1-000-000-bank-pa (engine) | 5 sheets |
| pass | B3b-partial-settlement-never-completed-in-th (engine) | 4 sheets |
| pass | B4-grouped-transactions-that-balance-exactl (engine) | 3 sheets |
| pass | B5-grouped-transactions-that-do-not-balance (engine) | 4 sheets |
| pass | C1-missing-references-on-both-sides-two-equ (engine) | 2 sheets |
| pass | C2-different-reference-formats-leading-zero (engine) | 2 sheets |
| pass | C3-abbreviated-descriptions-min-of-hlth-vs- (engine) | 2 sheets |
| pass | C4-similar-descriptions-different-transacti (engine) | 8 sheets |
| pass | D1-same-transaction-date (engine) | 2 sheets |
| pass | D2-oracle-posted-mid-month-bank-cleared-nex (engine) | 4 sheets |
| pass | D3-unrelated-items-6-and-10-months-apart-wi (engine) | 29 sheets |
| pass | E1-open-at-jan-end-carried-to-feb-and-mar-o (engine) | 9 sheets |
| pass | E2-brought-forward-item-with-two-possible-c (engine) | 3 sheets |
| pass | E3-brought-forward-cheque-cleared-automatic (engine) | 2 sheets |
| pass | E4-duplicate-carry-forward-entry-loaded-twi (engine) | 4 sheets |
| pass | F5-several-plausible-candidates-one-receipt (engine) | 3 sheets |
| pass | K1-classification-of-unmatched-items-of-eve (engine) | 7 sheets |
| pass | T2-crossed-references-four-formats (engine) | 2 sheets |
| pass | T3-equal-candidates-nothing-to-choose (engine) | 3 sheets |
| pass | T4-window-0 (engine) | 26 sheets |
| pass | T4-window-1 (engine) | 26 sheets |
| pass | T4-window-3 (engine) | 26 sheets |
| pass | T4-window-6 (engine) | 26 sheets |
| pass | T5-coincidental-subsets-2000-lines (engine) | 4 sheets |
| pass | T9-net-of-charge-nearest-charge (engine) | 7 sheets |
| pass | T10-partial-settlement-outstanding-balance (engine) | 4 sheets |
| pass | T13-unmatched-reversals-need-review (engine) | 4 sheets |

## UI

| Result | Test | Detail |
|---|---|---|
| **FAIL** | T11a manual match of a bank debit with a cashbook receipt is refused | auto:B00+L00 / manual:B1+L1 |
| **FAIL** | T11b unequal amounts cannot be matched without a reason | button read "Match anyway"; groups before 2, after 3 |
| **FAIL** | T11c unequal amounts can be matched with a reason, and the reason and officer are recorded | no reason field or not recorded |
| pass | T11d an already-matched line cannot be selected again | not shown in the open list |
| **FAIL** | T12 schedule overrides offer only treatments that suit the side and sign | payment 1,5; receipt 2,3,4; bank debit 2,3,4; bank credit 1,5 |
| **FAIL** | T6a the same item added twice by hand is kept once | 2 copies kept |
| **FAIL** | T6b the same list uploaded twice is kept once | 4 items kept from two uploads of a 2-item list |
| **FAIL** | T6c each brought-forward item keeps its origin | none; none; none; none; none; none |
| **FAIL** | T8 copying from a reconciliation that does not balance gives a warning | Brought forward 3 items open at the end of December 2025 from Account A December |
| pass | T6d copying the same reconciliation twice does not duplicate | 3 brought-forward items after two copies |
| **FAIL** | T14 a zero-difference month with wrong or unconfirmed matches is not shown as Reconciled or Completed | {"summary":"Reconciled","month":null,"pending":0,"diff":0} |
| **FAIL** | T15 reopening a reconciliation saved by an older engine does not change its matches | {"groups":2,"o2":3,"p2":3} |
| not run | T16 confirmed matches survive replacing an uploaded file (not in Task 3 scope; not automated) | Not run: replacing a file re-reads every line, and keeping confirmations across a replaced file was not part of Task 3 |
