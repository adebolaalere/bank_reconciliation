# BRS matching results: classic vs hybrid

Generated 2026-12-11T04:58:49.710Z. App index.html sha256 `762705f4d8f98b39`, commit `6b0a0b9` (index.html has uncommitted edits).

## 1. Summary

| Engine | Expected matches | Correct (automatic) | Correct (suggested) | Partial | Missed | Wrong lines | Unexpected matches | Wrong suggestions | Policy breaches | Schedule errors | Duplicates kept | Months not balancing | Schedule totals wrong | Unreviewed in schedules |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| classic | 108 | 86 | 0 | 0 | 4 | 18 | 42 | 0 | 52 | 14 | 2 | 3 | 2 | 2 |
| hybrid | 108 | 67 | 41 | 0 | 0 | 0 | 0 | 10 | 0 | 0 | 0 | 2 | 0 | 0 |

## 2. By scenario

| Scenario | classic: correct / expected | hybrid: correct / expected | classic: issues | hybrid: issues |
|---|---:|---:|---|---|
| S01-date-differences | 4 / 4 | 4 / 4 | none | none |
| S02-month-end-bulk | 3 / 3 | 1 / 3 | 2 policy | none |
| S03-references | 4 / 4 | 3 / 4 | 1 policy | none |
| S04-descriptions | 2 / 2 | 1 / 2 | 1 unexpected, 2 policy, 2 schedule | none |
| S05-identical-amounts | 3 / 4 | 3 / 4 | 1 wrong, 1 unexpected, 2 schedule | none |
| S06-one-to-many | 3 / 3 | 1 / 3 | 1 unexpected, 2 policy, 3 schedule | none |
| S07-reversals | 4 / 4 | 3 / 4 | 1 policy | none |
| S08-charges-net | 1 / 3 | 1 / 3 | 2 missed | none |
| S09-cleared-later | 4 / 4 | 2 / 4 | none | none |
| S10-duplicate-brought-forward | 2 / 2 | 1 / 2 | 1 duplicate, 2 not balancing | none |
| A1-exact-amount-and-matching-reference | 2 / 2 | 2 / 2 | none | none |
| A2-exact-amount-different-references-two-ca | 1 / 3 | 1 / 3 | 2 wrong, 2 unexpected, 2 policy | none |
| A3-different-transaction-dates-bank-9-days- | 2 / 2 | 2 / 2 | none | none |
| A4-month-end-oracle-posting-vs-actual-bank- | 3 / 3 | 3 / 3 | none | none |
| A5-similar-descriptions-different-amounts | 1 / 1 | 1 / 1 | none | 1 wrong suggestions |
| A6-identical-amounts-several-times-narratio | 1 / 3 | 1 / 3 | 2 wrong, 3 unexpected, 1 policy, 2 schedule | none |
| B1-one-oracle-payment-several-bank-debits-s | 2 / 2 | 1 / 2 | 1 policy | none |
| B2-several-oracle-receipts-one-bank-lodgeme | 2 / 2 | 1 / 2 | 1 policy | none |
| B3-partial-settlement-pv-n1-000-000-bank-pa | 2 / 2 | 1 / 2 | 1 policy | none |
| B3b-partial-settlement-never-completed-in-th | 1 / 1 | 1 / 1 | none | none |
| B4-grouped-transactions-that-balance-exactl | 1 / 1 | 1 / 1 | 1 unexpected, 1 policy, 1 schedule | none |
| B5-grouped-transactions-that-do-not-balance | 1 / 1 | 1 / 1 | none | none |
| C1-missing-references-on-both-sides-two-equ | 3 / 3 | 1 / 3 | 2 policy | 2 wrong suggestions |
| C2-different-reference-formats-leading-zero | 1 / 3 | 3 / 3 | 2 wrong, 2 unexpected, 2 policy | none |
| C3-abbreviated-descriptions-min-of-hlth-vs- | 1 / 3 | 1 / 3 | 2 wrong, 2 unexpected, 2 policy | none |
| C4-similar-descriptions-different-transacti | 1 / 1 | 1 / 1 | 1 unexpected, 1 policy | none |
| D1-same-transaction-date | 2 / 2 | 1 / 2 | none | none |
| D2-oracle-posted-mid-month-bank-cleared-nex | 2 / 2 | 1 / 2 | none | none |
| D3-unrelated-items-6-and-10-months-apart-wi | 1 / 1 | 1 / 1 | 2 unexpected, 2 policy | none |
| E1-open-at-jan-end-carried-to-feb-and-mar-o | 4 / 4 | 1 / 4 | 1 unexpected | 1 wrong suggestions |
| E2-brought-forward-item-with-two-possible-c | 1 / 2 | 1 / 2 | 1 wrong, 1 unexpected, 1 policy | none |
| E3-brought-forward-cheque-cleared-automatic | 2 / 2 | 1 / 2 | 1 policy | none |
| E4-duplicate-carry-forward-entry-loaded-twi | 1 / 1 | 1 / 1 | 1 duplicate, 1 not balancing | none |
| F5-several-plausible-candidates-one-receipt | 1 / 1 | 1 / 1 | 1 unexpected, 1 policy | 2 wrong suggestions |
| K1-classification-of-unmatched-items-of-eve | 1 / 1 | 1 / 1 | 1 unexpected, 1 schedule | 1 not balancing, 1 wrong suggestions |
| T2-crossed-references-four-formats | 1 / 9 | 7 / 9 | 8 wrong, 8 unexpected, 8 policy | none |
| T3-equal-candidates-nothing-to-choose | 1 / 1 | 1 / 1 | 1 unexpected, 1 policy | 3 wrong suggestions |
| T4-window-0 | 1 / 1 | 1 / 1 | 4 unexpected, 4 policy | none |
| T4-window-1 | 2 / 2 | 1 / 2 | 3 unexpected, 4 policy | none |
| T4-window-3 | 3 / 3 | 1 / 3 | 2 unexpected, 4 policy | none |
| T4-window-6 | 4 / 4 | 1 / 4 | 1 unexpected, 4 policy | none |
| T5-coincidental-subsets-2000-lines | 1 / 1 | 1 / 1 | 3 unexpected, 3 schedule | none |
| T9-net-of-charge-nearest-charge | 1 / 2 | 1 / 2 | 1 missed | none |
| T10-partial-settlement-outstanding-balance | 1 / 2 | 1 / 2 | 1 missed, 2 totals | none |
| T13-unmatched-reversals-need-review | 1 / 1 | 1 / 1 | 2 unreviewed | 1 not balancing |

## 3. Detail

### S01-date-differences: Different bank and Oracle posting dates

Bank value dates differ from Oracle posting dates by days, across a month end.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01 | one-to-one | auto | correct | auto | Receipt 28 Jan credited 2 Feb, same receipt number |
| B02+L02 | one-to-one | auto | correct | auto | Cheque 2201 presented 4 days after posting |
| B03+L03 | one-to-one | auto | correct | auto | Receipt 26 Feb credited 3 Mar |

Schedule checks: 2 of 2 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 11,301,000.00 | 10,000,000.00 | 8,801,000.00 | 0.00 | 2,500,000.00 | 8,801,000.00 | 0.00 | - | 2,500,000.00 (1) | - | - | - |
| 2026-02 | 11,301,000.00 | 12,201,000.00 | 8,801,000.00 | 11,301,000.00 | 0.00 | 900,000.00 | 11,301,000.00 | 0.00 | - | 900,000.00 (1) | - | - | - |
| 2026-03 | 12,201,000.00 | 12,201,000.00 | 11,301,000.00 | 12,201,000.00 | 0.00 | 0.00 | 12,201,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01 | one-to-one | auto | correct | auto | Receipt 28 Jan credited 2 Feb, same receipt number |
| B02+L02 | one-to-one | auto | correct | auto | Cheque 2201 presented 4 days after posting |
| B03+L03 | one-to-one | auto | correct | auto | Receipt 26 Feb credited 3 Mar |

Schedule checks: 2 of 2 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 11,301,000.00 | 10,000,000.00 | 8,801,000.00 | 0.00 | 2,500,000.00 | 8,801,000.00 | 0.00 | - | 2,500,000.00 (1) | - | - | - |
| 2026-02 | 11,301,000.00 | 12,201,000.00 | 8,801,000.00 | 11,301,000.00 | 0.00 | 900,000.00 | 11,301,000.00 | 0.00 | - | 900,000.00 (1) | - | - | - |
| 2026-03 | 12,201,000.00 | 12,201,000.00 | 11,301,000.00 | 12,201,000.00 | 0.00 | 0.00 | 12,201,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 4 groups the same; only classic: none; only hybrid: none

### S02-month-end-bulk: Month-end bulk cash book postings

Several bank transactions during the month posted as one cash book entry on the last day.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+B02+B03+L01 | one-to-many | confirm | correct | batch | Three POS settlements summarised in one receipt |
| B04+B05+L02 | one-to-many | confirm | correct | batch | Two salary batches against one payment voucher |

Policy: B01+B02+B03+L01: Made final automatically; officer confirmation required (batch)

Policy: B04+B05+L02: Made final automatically; officer confirmation required (batch)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 6,001,000.00 | 10,000,000.00 | 6,001,000.00 | 0.00 | 0.00 | 6,001,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+B02+B03+L01 | one-to-many | confirm | suggested | - | Three POS settlements summarised in one receipt |
| B04+B05+L02 | one-to-many | confirm | suggested | - | Two salary batches against one payment voucher |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 6,001,000.00 | 10,000,000.00 | 6,001,000.00 | 0.00 | 0.00 | 6,001,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B01+B02+B03+L01; B04+B05+L02; only hybrid: none

### S03-references: Missing and inconsistent references

References with leading zeros or prefixes on one side, and no reference at all.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01 | one-to-one | auto | correct | auto | Same reference apart from leading zeros |
| B02+L02 | one-to-one | confirm | correct | auto | No reference on either side; amount and dates only |
| B03+L03 | one-to-one | auto | correct | auto | RRR number appears in both narrations in different forms |

Policy: B02+L02: Made final automatically; officer confirmation required (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 11,276,000.00 | 10,000,000.00 | 11,276,000.00 | 0.00 | 0.00 | 11,276,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01 | one-to-one | auto | correct | auto | Same reference apart from leading zeros |
| B02+L02 | one-to-one | confirm | suggested | - | No reference on either side; amount and dates only |
| B03+L03 | one-to-one | auto | correct | auto | RRR number appears in both narrations in different forms |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 11,276,000.00 | 10,000,000.00 | 11,276,000.00 | 0.00 | 0.00 | 11,276,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 3 groups the same; only classic: B02+L02; only hybrid: none

### S04-descriptions: Different transaction descriptions

The same transaction worded differently, and an unrelated later credit with the same amount.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01 | one-to-one | confirm | correct | auto | Same day and amount, narrations share no words |

Matches that are not in the expected outcome: B02+L02 (auto)

Policy: B01+L01: Made final automatically; officer confirmation required (auto)

Policy: B02+L02: Unrelated transactions matched automatically (auto)

Schedule checks: 2 of 4 correct. Wrong: L02 2026-03 expected Schedule 2, got matched; B02 2026-03 expected Schedule 5, got matched

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 12,751,000.00 | 10,000,000.00 | 11,751,000.00 | 0.00 | 1,000,000.00 | 11,751,000.00 | 0.00 | - | 1,000,000.00 (1) | - | - | - |
| 2026-02 | 12,751,000.00 | 12,751,000.00 | 11,751,000.00 | 11,751,000.00 | 0.00 | 1,000,000.00 | 11,751,000.00 | 0.00 | - | 1,000,000.00 (1) | - | - | - |
| 2026-03 | 12,751,000.00 | 12,751,000.00 | 11,751,000.00 | 12,751,000.00 | 0.00 | 0.00 | 12,751,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01 | one-to-one | confirm | suggested | - | Same day and amount, narrations share no words |

Schedule checks: 4 of 4 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 12,751,000.00 | 10,000,000.00 | 11,751,000.00 | 0.00 | 1,000,000.00 | 11,751,000.00 | 0.00 | - | 1,000,000.00 (1) | - | - | - |
| 2026-02 | 12,751,000.00 | 12,751,000.00 | 11,751,000.00 | 11,751,000.00 | 0.00 | 1,000,000.00 | 11,751,000.00 | 0.00 | - | 1,000,000.00 (1) | - | - | - |
| 2026-03 | 12,751,000.00 | 12,751,000.00 | 11,751,000.00 | 12,751,000.00 | 1,000,000.00 | 1,000,000.00 | 12,751,000.00 | 0.00 | - | 1,000,000.00 (1) | - | - | 1,000,000.00 (1) |

**classic vs hybrid**: 1 groups the same; only classic: B01+L01; B02+L02; only hybrid: none

### S05-identical-amounts: Identical transaction amounts

Different transactions with the same amount; and genuine identical lines on one day.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L02 | one-to-one | confirm | wrong | auto | LIRS credit 31 Jan belongs to the LIRS receipt posted 1 Feb |
| B04+L03 | one-to-one | auto | correct | auto | Teller number 4471 on both sides |
| B05+L04 | one-to-one | auto | correct | auto | Teller number 4472 on both sides |

Matches that are not in the expected outcome: B01+L01 (auto)

Schedule checks: 4 of 6 correct. Wrong: L01 2026-01 expected Schedule 2, got matched; L01 2026-02 expected Schedule 2, got matched

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,501,000.00 | 10,000,000.00 | 10,500,900.00 | 0.00 | 100.00 | 10,500,900.00 | 0.00 | - | - | - | 100.00 (2) | - |
| 2026-02 | 10,501,000.00 | 11,201,000.00 | 10,500,900.00 | 10,700,900.00 | 0.00 | 500,100.00 | 10,700,900.00 | 0.00 | - | 500,000.00 (1) | - | 100.00 (2) | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L02 | one-to-one | confirm | suggested | - | LIRS credit 31 Jan belongs to the LIRS receipt posted 1 Feb |
| B04+L03 | one-to-one | auto | correct | auto | Teller number 4471 on both sides |
| B05+L04 | one-to-one | auto | correct | auto | Teller number 4472 on both sides |

Schedule checks: 6 of 6 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,501,000.00 | 10,000,000.00 | 10,500,900.00 | 500,000.00 | 500,100.00 | 10,500,900.00 | 0.00 | - | 500,000.00 (1) | - | 100.00 (2) | 500,000.00 (1) |
| 2026-02 | 10,501,000.00 | 11,201,000.00 | 10,500,900.00 | 10,700,900.00 | 0.00 | 500,100.00 | 10,700,900.00 | 0.00 | - | 500,000.00 (1) | - | 100.00 (2) | - |

**classic vs hybrid**: 3 groups the same; only classic: B01+L01; only hybrid: none

### S06-one-to-many: One-to-many and many-to-one

Several receipts in one lodgement, one payment cleared in several debits, and a coincidental subset.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01+L02+L03 | many-to-one | auto | correct | batch | Lodgement narration names receipts 601 to 603 |
| B02+B03+L04 | one-to-many | confirm | correct | batch | Salary paid in two batches |

Matches that are not in the expected outcome: B04+L05+L06 (batch)

Policy: B02+B03+L04: Made final automatically; officer confirmation required (batch)

Policy: B04+L05+L06: Unrelated transactions matched automatically (batch)

Schedule checks: 0 of 3 correct. Wrong: L05 2026-03 expected Schedule 2, got matched; L06 2026-03 expected Schedule 2, got matched; B04 2026-03 expected Schedule 5, got matched

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,251,000.00 | 10,000,000.00 | 10,251,000.00 | 0.00 | 0.00 | 10,251,000.00 | 0.00 | - | - | - | - | - |
| 2026-02 | 10,251,000.00 | 7,251,000.00 | 10,251,000.00 | 7,251,000.00 | 0.00 | 0.00 | 7,251,000.00 | 0.00 | - | - | - | - | - |
| 2026-03 | 7,251,000.00 | 7,551,000.00 | 7,251,000.00 | 7,551,000.00 | 0.00 | 0.00 | 7,551,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01+L02+L03 | many-to-one | auto | suggested | - | Lodgement narration names receipts 601 to 603 |
| B02+B03+L04 | one-to-many | confirm | suggested | - | Salary paid in two batches |

Schedule checks: 3 of 3 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,251,000.00 | 10,000,000.00 | 10,251,000.00 | 0.00 | 0.00 | 10,251,000.00 | 0.00 | - | - | - | - | - |
| 2026-02 | 10,251,000.00 | 7,251,000.00 | 10,251,000.00 | 7,251,000.00 | 0.00 | 0.00 | 7,251,000.00 | 0.00 | - | - | - | - | - |
| 2026-03 | 7,251,000.00 | 7,551,000.00 | 7,251,000.00 | 7,551,000.00 | 300,000.00 | 300,000.00 | 7,551,000.00 | 0.00 | - | 300,000.00 (2) | - | - | 300,000.00 (1) |

**classic vs hybrid**: 1 groups the same; only classic: B01+L01+L02+L03; B02+B03+L04; B04+L05+L06; only hybrid: none

### S07-reversals: Reversals and correcting entries

Reversals on the same side, and an Oracle correcting entry reversing several receipts.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| L01+L02 | reversal | auto | correct | rev | Receipt reversed two days later, same reference |
| B01+B02 | reversal | auto | correct | rev | Failed transfer reversed by the bank |
| L03+L04+L05 | reversal | confirm | correct | rev | One correcting entry reverses two receipts |

Policy: L03+L04+L05: Made final automatically; officer confirmation required (rev)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,000,000.00 | 10,001,000.00 | 0.00 | 0.00 | 10,001,000.00 | 0.00 | - | - | - | - | - |
| 2026-02 | 10,001,000.00 | 10,001,000.00 | 10,001,000.00 | 10,001,000.00 | 0.00 | 0.00 | 10,001,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| L01+L02 | reversal | auto | correct | rev | Receipt reversed two days later, same reference |
| B01+B02 | reversal | auto | correct | rev | Failed transfer reversed by the bank |
| L03+L04+L05 | reversal | confirm | suggested | - | One correcting entry reverses two receipts |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,000,000.00 | 10,001,000.00 | 0.00 | 0.00 | 10,001,000.00 | 0.00 | - | - | - | - | - |
| 2026-02 | 10,001,000.00 | 10,001,000.00 | 10,001,000.00 | 10,001,000.00 | 0.00 | 0.00 | 10,001,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 3 groups the same; only classic: L03+L04+L05; only hybrid: none

### S08-charges-net: Bank charges and net-of-charge transactions

Charges with no cash book entry, a remittance that names VAT, and credits net of a charge.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B05+L01 | net-of-charge | confirm | missed | - | Credited net of a N50 charge with no separate charge line |
| B06+B07+L02 | net-of-charge | confirm | missed | - | Gross credit less a separate charge equals the receipt |

Schedule checks: 8 of 8 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,000,000.00 | 9,924,825.00 | 0.00 | 76,175.00 | 9,924,825.00 | 0.00 | - | - | 75,000.00 (1) | 1,175.00 (3) | - |
| 2026-02 | 10,001,000.00 | 11,250,950.00 | 9,924,825.00 | 11,174,725.00 | 1,249,950.00 | 1,326,175.00 | 11,174,725.00 | 0.00 | - | 1,249,950.00 (2) | 75,000.00 (1) | 1,225.00 (4) | 1,249,950.00 (2) |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B05+L01 | net-of-charge | confirm | suggested | - | Credited net of a N50 charge with no separate charge line |
| B06+B07+L02 | net-of-charge | confirm | suggested | - | Gross credit less a separate charge equals the receipt |

Schedule checks: 8 of 8 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,000,000.00 | 9,924,825.00 | 0.00 | 76,175.00 | 9,924,825.00 | 0.00 | - | - | 75,000.00 (1) | 1,175.00 (3) | - |
| 2026-02 | 10,001,000.00 | 11,250,950.00 | 9,924,825.00 | 11,174,725.00 | 0.00 | 76,225.00 | 11,174,725.00 | 0.00 | - | - | 75,000.00 (1) | 1,225.00 (4) | - |

**classic vs hybrid**: 1 groups the same; only classic: none; only hybrid: none

_Note: The N50 charge inside B05 needs a cash book adjustment; how it is shown is an accounting decision._

### S09-cleared-later: Outstanding items cleared in later months

Items open at one month end that clear in a later month, including an item brought forward.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01 | one-to-one | auto | correct | auto | Cheque 4411 presented in March |
| B02+L02 | one-to-one | auto | correct | auto | Receipt credited next day |
| B03+F01 | brought-forward | auto | correct | auto | Last year's unpresented cheque 1999 presented in January |

Schedule checks: 3 of 3 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,651,000.00 | 10,080,000.00 | 10,001,000.00 | 250,000.00 | 900,000.00 | 10,001,000.00 | 0.00 | 250,000.00 (1) | 900,000.00 (1) | - | - | - |
| 2026-02 | 10,651,000.00 | 10,651,000.00 | 10,001,000.00 | 10,901,000.00 | 250,000.00 | 0.00 | 10,901,000.00 | 0.00 | 250,000.00 (1) | - | - | - | - |
| 2026-03 | 10,651,000.00 | 10,651,000.00 | 10,901,000.00 | 10,651,000.00 | 0.00 | 0.00 | 10,651,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+L01 | one-to-one | auto | suggested | - | Cheque 4411 presented in March |
| B02+L02 | one-to-one | auto | correct | auto | Receipt credited next day |
| B03+F01 | brought-forward | auto | suggested | - | Last year's unpresented cheque 1999 presented in January |

Schedule checks: 3 of 3 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,651,000.00 | 10,080,000.00 | 10,001,000.00 | 250,000.00 | 900,000.00 | 10,001,000.00 | 0.00 | 250,000.00 (1) | 900,000.00 (1) | - | - | - |
| 2026-02 | 10,651,000.00 | 10,651,000.00 | 10,001,000.00 | 10,901,000.00 | 250,000.00 | 0.00 | 10,901,000.00 | 0.00 | 250,000.00 (1) | - | - | - | - |
| 2026-03 | 10,651,000.00 | 10,651,000.00 | 10,901,000.00 | 10,651,000.00 | 0.00 | 0.00 | 10,651,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 2 groups the same; only classic: B01+L01; B03+F01; only hybrid: none

### S10-duplicate-brought-forward: Duplicate brought-forward transactions

The same brought-forward list loaded twice, and a brought-forward item that is also in the uploaded cash book.

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+F01 | brought-forward | auto | correct | auto | Cheque 1777 presented in January |

Duplicate F01 / F01-again: NOT prevented: both copies count in the statement

Duplicate F02 / L01: prevented

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2025-12 | 10,060,000.00 | 10,000,000.00 | 10,100,000.00 | 10,100,000.00 | 140,000.00 | 0.00 | 10,140,000.00 | -40,000.00 | 140,000.00 (3) | - | - | - | - |
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,100,000.00 | 10,061,000.00 | 100,000.00 | 0.00 | 10,101,000.00 | -40,000.00 | 100,000.00 (2) | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B01+F01 | brought-forward | auto | suggested | - | Cheque 1777 presented in January |

Duplicate F01 / F01-again: prevented

Duplicate F02 / L01: prevented

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2025-12 | 10,060,000.00 | 10,000,000.00 | 10,100,000.00 | 10,100,000.00 | 100,000.00 | 0.00 | 10,100,000.00 | 0.00 | 100,000.00 (2) | - | - | - | - |
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,100,000.00 | 10,061,000.00 | 60,000.00 | 0.00 | 10,061,000.00 | 0.00 | 60,000.00 (1) | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B01+F01; only hybrid: none

_Note: Expected: one copy of F01. A second load of the same list must be refused or flagged. PV 1888 is in the uploaded cash book (dated before the bank file starts) and also brought forward: it must count once._

### A1-exact-amount-and-matching-reference: Assessment A

Exact amount and matching reference

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Exact amount and matching reference |

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,651,000.00 | 10,000,000.00 | 9,651,000.00 | 0.00 | 0.00 | 9,651,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Exact amount and matching reference |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,651,000.00 | 10,000,000.00 | 9,651,000.00 | 0.00 | 0.00 | 9,651,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 2 groups the same; only classic: none; only hybrid: none

### A2-exact-amount-different-references-two-ca: Assessment A

Exact amount, different references, two candidates in the month (crossed order)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L2 | one-to-one | confirm | wrong | auto, auto | Exact amount, different references, two candidates in the month (crossed order) |
| B2+L1 | one-to-one | confirm | wrong | auto, auto | Exact amount, different references, two candidates in the month (crossed order) |

Matches that are not in the expected outcome: B1+L1 (auto); B2+L2 (auto)

Policy: B1+L1: Unrelated transactions matched automatically (auto)

Policy: B2+L2: Unrelated transactions matched automatically (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,901,000.00 | 10,000,000.00 | 9,901,000.00 | 0.00 | 0.00 | 9,901,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L2 | one-to-one | confirm | suggested | - | Exact amount, different references, two candidates in the month (crossed order) |
| B2+L1 | one-to-one | confirm | suggested | - | Exact amount, different references, two candidates in the month (crossed order) |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,901,000.00 | 10,000,000.00 | 9,901,000.00 | 0.00 | 0.00 | 9,901,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B2+L2; only hybrid: none

### A3-different-transaction-dates-bank-9-days-: Assessment A

Different transaction dates (bank 9 days after Oracle)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Different transaction dates (bank 9 days after Oracle) |

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,821,000.00 | 10,000,000.00 | 10,821,000.00 | 0.00 | 0.00 | 10,821,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Different transaction dates (bank 9 days after Oracle) |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,821,000.00 | 10,000,000.00 | 10,821,000.00 | 0.00 | 0.00 | 10,821,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 2 groups the same; only classic: none; only hybrid: none

### A4-month-end-oracle-posting-vs-actual-bank-: Assessment A

Month-end Oracle posting vs actual bank date (bank 6 Jan, Oracle 31 Jan; bank 29 Jan, Oracle 3 Feb)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Month-end Oracle posting vs actual bank date (bank 6 Jan, Oracle 31 Jan; bank 29 Jan, Oracle 3 Feb) |
| B2+L2 | one-to-one | auto | correct | auto | Month-end Oracle posting vs actual bank date (bank 6 Jan, Oracle 31 Jan; bank 29 Jan, Oracle 3 Feb) |

Schedule checks: 1 of 1 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,856,000.00 | 10,000,000.00 | 10,116,000.00 | 260,000.00 | 0.00 | 10,116,000.00 | 0.00 | - | - | - | - | 260,000.00 (1) |
| 2026-02 | 9,856,000.00 | 10,116,000.00 | 10,116,000.00 | 10,116,000.00 | 0.00 | 0.00 | 10,116,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Month-end Oracle posting vs actual bank date (bank 6 Jan, Oracle 31 Jan; bank 29 Jan, Oracle 3 Feb) |
| B2+L2 | one-to-one | auto | correct | auto | Month-end Oracle posting vs actual bank date (bank 6 Jan, Oracle 31 Jan; bank 29 Jan, Oracle 3 Feb) |

Schedule checks: 1 of 1 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,856,000.00 | 10,000,000.00 | 10,116,000.00 | 260,000.00 | 0.00 | 10,116,000.00 | 0.00 | - | - | - | - | 260,000.00 (1) |
| 2026-02 | 9,856,000.00 | 10,116,000.00 | 10,116,000.00 | 10,116,000.00 | 0.00 | 0.00 | 10,116,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 3 groups the same; only classic: none; only hybrid: none

### A5-similar-descriptions-different-amounts: Assessment A

Similar descriptions, different amounts

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 2 of 2 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,901,050.00 | 10,000,000.00 | 9,901,000.00 | 99,950.00 | 100,000.00 | 9,901,000.00 | 0.00 | 99,950.00 (1) | - | 100,000.00 (1) | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 2 of 2 correct

Suggestions that are not in the expected outcome (the officer would reject them): B1+L1 (net)

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,901,050.00 | 10,000,000.00 | 9,901,000.00 | 99,950.00 | 100,000.00 | 9,901,000.00 | 0.00 | 99,950.00 (1) | - | 100,000.00 (1) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: none; only hybrid: none

### A6-identical-amounts-several-times-narratio: Assessment A

Identical amounts several times; narration identifies the payer

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L2 | one-to-one | confirm | wrong | auto, auto | Identical amounts several times; narration identifies the payer |
| B2+L1 | one-to-one | confirm | wrong | auto, auto | Identical amounts several times; narration identifies the payer |

Matches that are not in the expected outcome: B1+L1 (auto); B2+L2 (auto); B3+L3 (auto)

Policy: B3+L3: Unrelated transactions matched automatically (auto)

Schedule checks: 0 of 2 correct. Wrong: L3 2026-03 expected Schedule 2, got matched; B3 2026-03 expected Schedule 5, got matched

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,401,000.00 | 10,000,000.00 | 10,401,000.00 | 0.00 | 0.00 | 10,401,000.00 | 0.00 | - | - | - | - | - |
| 2026-02 | 10,401,000.00 | 10,401,000.00 | 10,401,000.00 | 10,601,000.00 | 200,000.00 | 0.00 | 10,601,000.00 | 0.00 | - | - | - | - | 200,000.00 (1) |
| 2026-03 | 10,401,000.00 | 10,601,000.00 | 10,601,000.00 | 10,601,000.00 | 0.00 | 0.00 | 10,601,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L2 | one-to-one | confirm | suggested | - | Identical amounts several times; narration identifies the payer |
| B2+L1 | one-to-one | confirm | suggested | - | Identical amounts several times; narration identifies the payer |

Schedule checks: 2 of 2 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,401,000.00 | 10,000,000.00 | 10,401,000.00 | 0.00 | 0.00 | 10,401,000.00 | 0.00 | - | - | - | - | - |
| 2026-02 | 10,401,000.00 | 10,401,000.00 | 10,401,000.00 | 10,601,000.00 | 200,000.00 | 0.00 | 10,601,000.00 | 0.00 | - | - | - | - | 200,000.00 (1) |
| 2026-03 | 10,401,000.00 | 10,601,000.00 | 10,601,000.00 | 10,601,000.00 | 200,000.00 | 200,000.00 | 10,601,000.00 | 0.00 | - | 200,000.00 (1) | - | - | 200,000.00 (1) |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B2+L2; B3+L3; only hybrid: none

### B1-one-oracle-payment-several-bank-debits-s: Assessment B

One Oracle payment, several bank debits (salary in 3 batches)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+B2+B3+L1 | batch | confirm | correct | batch | One Oracle payment, several bank debits (salary in 3 batches) |

Policy: B1+B2+B3+L1: Made final automatically; officer confirmation required (batch)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 4,001,000.00 | 10,000,000.00 | 4,001,000.00 | 0.00 | 0.00 | 4,001,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+B2+B3+L1 | batch | confirm | suggested | - | One Oracle payment, several bank debits (salary in 3 batches) |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 4,001,000.00 | 10,000,000.00 | 4,001,000.00 | 0.00 | 0.00 | 4,001,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+B2+B3+L1; only hybrid: none

### B2-several-oracle-receipts-one-bank-lodgeme: Assessment B

Several Oracle receipts, one bank lodgement

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1+L2+L3 | batch | confirm | correct | batch | Several Oracle receipts, one bank lodgement |

Policy: B1+L1+L2+L3: Made final automatically; officer confirmation required (batch)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,101,000.00 | 10,000,000.00 | 10,101,000.00 | 0.00 | 0.00 | 10,101,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1+L2+L3 | batch | confirm | suggested | - | Several Oracle receipts, one bank lodgement |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,101,000.00 | 10,000,000.00 | 10,101,000.00 | 0.00 | 0.00 | 10,101,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1+L2+L3; only hybrid: none

### B3-partial-settlement-pv-n1-000-000-bank-pa: Assessment B

Partial settlement: PV N1,000,000, bank pays N600,000 in Jan, N400,000 in Feb

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+B2+L1 | batch | confirm | correct | batch | Partial settlement: PV N1,000,000, bank pays N600,000 in Jan, N400,000 in Feb |

Policy: B1+B2+L1: Made final automatically; officer confirmation required (batch)

Schedule checks: 1 of 1 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,001,000.00 | 10,000,000.00 | 9,401,000.00 | 1,000,000.00 | 600,000.00 | 9,401,000.00 | 0.00 | 1,000,000.00 (1) | - | 600,000.00 (1) | - | - |
| 2026-02 | 9,001,000.00 | 9,001,000.00 | 9,401,000.00 | 9,001,000.00 | 0.00 | 0.00 | 9,001,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+B2+L1 | batch | confirm | suggested | - | Partial settlement: PV N1,000,000, bank pays N600,000 in Jan, N400,000 in Feb |

Schedule checks: 1 of 1 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,001,000.00 | 10,000,000.00 | 9,401,000.00 | 1,000,000.00 | 600,000.00 | 9,401,000.00 | 0.00 | 1,000,000.00 (1) | - | 600,000.00 (1) | - | - |
| 2026-02 | 9,001,000.00 | 9,001,000.00 | 9,401,000.00 | 9,001,000.00 | 0.00 | 0.00 | 9,001,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+B2+L1; only hybrid: none

### B3b-partial-settlement-never-completed-in-th: Assessment B

Partial settlement never completed in the period: PV N1,000,000, bank N600,000 only

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 2 of 2 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,001,000.00 | 10,000,000.00 | 9,401,000.00 | 1,000,000.00 | 600,000.00 | 9,401,000.00 | 0.00 | 1,000,000.00 (1) | - | 600,000.00 (1) | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 2 of 2 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,001,000.00 | 10,000,000.00 | 9,401,000.00 | 1,000,000.00 | 600,000.00 | 9,401,000.00 | 0.00 | 1,000,000.00 (1) | - | 600,000.00 (1) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: none; only hybrid: none

### B4-grouped-transactions-that-balance-exactl: Assessment B

Grouped transactions that balance exactly but are unrelated (coincidental sum)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Matches that are not in the expected outcome: B1+B2+B3+L1 (batch)

Policy: B1+B2+B3+L1: Unrelated transactions matched automatically (batch)

Schedule checks: 0 of 1 correct. Wrong: L1 2026-02 expected Schedule 2, got matched

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,000,000.00 | 10,001,000.00 | 0.00 | 0.00 | 10,001,000.00 | 0.00 | - | - | - | - | - |
| 2026-02 | 10,001,000.00 | 10,451,000.00 | 10,001,000.00 | 10,451,000.00 | 0.00 | 0.00 | 10,451,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 1 of 1 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,000,000.00 | 10,001,000.00 | 0.00 | 0.00 | 10,001,000.00 | 0.00 | - | - | - | - | - |
| 2026-02 | 10,001,000.00 | 10,451,000.00 | 10,001,000.00 | 10,451,000.00 | 450,000.00 | 450,000.00 | 10,451,000.00 | 0.00 | - | 450,000.00 (1) | - | - | 450,000.00 (3) |

**classic vs hybrid**: 1 groups the same; only classic: B1+B2+B3+L1; only hybrid: none

### B5-grouped-transactions-that-do-not-balance: Assessment B

Grouped transactions that do not balance (N900,000 vs N1,000,000)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 3 of 3 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,001,000.00 | 10,000,000.00 | 9,101,000.00 | 1,000,000.00 | 900,000.00 | 9,101,000.00 | 0.00 | 1,000,000.00 (1) | - | 900,000.00 (2) | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 3 of 3 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,001,000.00 | 10,000,000.00 | 9,101,000.00 | 1,000,000.00 | 900,000.00 | 9,101,000.00 | 0.00 | 1,000,000.00 (1) | - | 900,000.00 (2) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: none; only hybrid: none

### C1-missing-references-on-both-sides-two-equ: Assessment C

Missing references on both sides, two equal amounts

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | confirm | correct | auto | Missing references on both sides, two equal amounts |
| B2+L2 | one-to-one | confirm | correct | auto | Missing references on both sides, two equal amounts |

Policy: B1+L1: Made final automatically; officer confirmation required (auto)

Policy: B2+L2: Made final automatically; officer confirmation required (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,301,000.00 | 10,000,000.00 | 10,301,000.00 | 0.00 | 0.00 | 10,301,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | confirm | suggested | - | Missing references on both sides, two equal amounts |
| B2+L2 | one-to-one | confirm | suggested | - | Missing references on both sides, two equal amounts |

Suggestions that are not in the expected outcome (the officer would reject them): B1+L2 (choice); B2+L1 (choice)

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,301,000.00 | 10,000,000.00 | 10,301,000.00 | 0.00 | 0.00 | 10,301,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B2+L2; only hybrid: none

### C2-different-reference-formats-leading-zero: Assessment C

Different reference formats (leading zeros, prefixes) decide the pairing

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L2 | one-to-one | auto | wrong | auto, auto | Different reference formats (leading zeros, prefixes) decide the pairing |
| B2+L1 | one-to-one | auto | wrong | auto, auto | Different reference formats (leading zeros, prefixes) decide the pairing |

Matches that are not in the expected outcome: B1+L1 (auto); B2+L2 (auto)

Policy: B1+L1: Unrelated transactions matched automatically (auto)

Policy: B2+L2: Unrelated transactions matched automatically (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,181,000.00 | 10,000,000.00 | 10,181,000.00 | 0.00 | 0.00 | 10,181,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L2 | one-to-one | auto | correct | auto | Different reference formats (leading zeros, prefixes) decide the pairing |
| B2+L1 | one-to-one | auto | correct | auto | Different reference formats (leading zeros, prefixes) decide the pairing |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,181,000.00 | 10,000,000.00 | 10,181,000.00 | 0.00 | 0.00 | 10,181,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B2+L2; only hybrid: B1+L2; B2+L1

### C3-abbreviated-descriptions-min-of-hlth-vs-: Assessment C

Abbreviated descriptions (MIN OF HLTH vs Ministry of Health), equal amounts, crossed dates

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L2 | one-to-one | confirm | wrong | auto, auto | Abbreviated descriptions (MIN OF HLTH vs Ministry of Health), equal amounts, crossed dates |
| B2+L1 | one-to-one | confirm | wrong | auto, auto | Abbreviated descriptions (MIN OF HLTH vs Ministry of Health), equal amounts, crossed dates |

Matches that are not in the expected outcome: B1+L1 (auto); B2+L2 (auto)

Policy: B1+L1: Unrelated transactions matched automatically (auto)

Policy: B2+L2: Unrelated transactions matched automatically (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,601,000.00 | 10,000,000.00 | 10,601,000.00 | 0.00 | 0.00 | 10,601,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L2 | one-to-one | confirm | suggested | - | Abbreviated descriptions (MIN OF HLTH vs Ministry of Health), equal amounts, crossed dates |
| B2+L1 | one-to-one | confirm | suggested | - | Abbreviated descriptions (MIN OF HLTH vs Ministry of Health), equal amounts, crossed dates |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,601,000.00 | 10,000,000.00 | 10,601,000.00 | 0.00 | 0.00 | 10,601,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B2+L2; only hybrid: none

### C4-similar-descriptions-different-transacti: Assessment C

Similar descriptions, different transactions, same amount, different months

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Matches that are not in the expected outcome: B1+L1 (auto)

Policy: B1+L1: Unrelated transactions matched automatically (auto)

Schedule checks: 1 of 1 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,926,000.00 | 10,000,000.00 | 10,001,000.00 | 75,000.00 | 0.00 | 10,001,000.00 | 0.00 | 75,000.00 (1) | - | - | - | - |
| 2026-02 | 9,926,000.00 | 9,926,000.00 | 10,001,000.00 | 10,001,000.00 | 75,000.00 | 0.00 | 10,001,000.00 | 0.00 | 75,000.00 (1) | - | - | - | - |
| 2026-03 | 9,926,000.00 | 9,926,000.00 | 10,001,000.00 | 10,001,000.00 | 75,000.00 | 0.00 | 10,001,000.00 | 0.00 | 75,000.00 (1) | - | - | - | - |
| 2026-04 | 9,926,000.00 | 9,926,000.00 | 10,001,000.00 | 9,926,000.00 | 0.00 | 0.00 | 9,926,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 1 of 1 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,926,000.00 | 10,000,000.00 | 10,001,000.00 | 75,000.00 | 0.00 | 10,001,000.00 | 0.00 | 75,000.00 (1) | - | - | - | - |
| 2026-02 | 9,926,000.00 | 9,926,000.00 | 10,001,000.00 | 10,001,000.00 | 75,000.00 | 0.00 | 10,001,000.00 | 0.00 | 75,000.00 (1) | - | - | - | - |
| 2026-03 | 9,926,000.00 | 9,926,000.00 | 10,001,000.00 | 10,001,000.00 | 75,000.00 | 0.00 | 10,001,000.00 | 0.00 | 75,000.00 (1) | - | - | - | - |
| 2026-04 | 9,926,000.00 | 9,926,000.00 | 10,001,000.00 | 9,926,000.00 | 75,000.00 | 75,000.00 | 9,926,000.00 | 0.00 | 75,000.00 (1) | - | 75,000.00 (1) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; only hybrid: none

### D1-same-transaction-date: Assessment D

Same transaction date

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Same transaction date |

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,065,000.00 | 10,000,000.00 | 10,065,000.00 | 0.00 | 0.00 | 10,065,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | suggested | - | Same transaction date |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,065,000.00 | 10,000,000.00 | 10,065,000.00 | 0.00 | 0.00 | 10,065,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; only hybrid: none

### D2-oracle-posted-mid-month-bank-cleared-nex: Assessment D

Oracle posted mid-month, bank cleared next month (cheque)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Oracle posted mid-month, bank cleared next month (cheque) |

Schedule checks: 1 of 1 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,913,000.00 | 10,000,000.00 | 10,001,000.00 | 88,000.00 | 0.00 | 10,001,000.00 | 0.00 | 88,000.00 (1) | - | - | - | - |
| 2026-02 | 9,913,000.00 | 9,913,000.00 | 10,001,000.00 | 9,913,000.00 | 0.00 | 0.00 | 9,913,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | suggested | - | Oracle posted mid-month, bank cleared next month (cheque) |

Schedule checks: 1 of 1 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,913,000.00 | 10,000,000.00 | 10,001,000.00 | 88,000.00 | 0.00 | 10,001,000.00 | 0.00 | 88,000.00 (1) | - | - | - | - |
| 2026-02 | 9,913,000.00 | 9,913,000.00 | 10,001,000.00 | 9,913,000.00 | 0.00 | 0.00 | 9,913,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; only hybrid: none

### D3-unrelated-items-6-and-10-months-apart-wi: Assessment D

Unrelated items 6 and 10 months apart with the same amount

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Matches that are not in the expected outcome: B1+L1 (auto); B2+L2 (late)

Policy: B1+L1: Unrelated transactions matched automatically (auto)

Policy: B2+L2: Unrelated transactions matched automatically (late)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,023,000.00 | 10,000,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-02 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-03 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-04 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-05 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-06 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-07 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,056,000.00 | 33,000.00 | 0.00 | 10,056,000.00 | 0.00 | 33,000.00 (1) | - | - | - | - |
| 2026-08 | 10,023,000.00 | 10,023,000.00 | 10,056,000.00 | 10,056,000.00 | 33,000.00 | 0.00 | 10,056,000.00 | 0.00 | 33,000.00 (1) | - | - | - | - |
| 2026-09 | 10,023,000.00 | 10,023,000.00 | 10,056,000.00 | 10,056,000.00 | 33,000.00 | 0.00 | 10,056,000.00 | 0.00 | 33,000.00 (1) | - | - | - | - |
| 2026-10 | 10,023,000.00 | 10,023,000.00 | 10,056,000.00 | 10,056,000.00 | 33,000.00 | 0.00 | 10,056,000.00 | 0.00 | 33,000.00 (1) | - | - | - | - |
| 2026-11 | 10,023,000.00 | 10,023,000.00 | 10,056,000.00 | 10,023,010.00 | 10.00 | 0.00 | 10,023,010.00 | 0.00 | - | - | - | - | 10.00 (1) |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,023,000.00 | 10,000,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-02 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-03 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-04 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-05 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-06 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,001,000.00 | 33,000.00 | 55,000.00 | 10,001,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | - |
| 2026-07 | 10,023,000.00 | 10,023,000.00 | 10,001,000.00 | 10,056,000.00 | 88,000.00 | 55,000.00 | 10,056,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | 55,000.00 (1) |
| 2026-08 | 10,023,000.00 | 10,023,000.00 | 10,056,000.00 | 10,056,000.00 | 88,000.00 | 55,000.00 | 10,056,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | 55,000.00 (1) |
| 2026-09 | 10,023,000.00 | 10,023,000.00 | 10,056,000.00 | 10,056,000.00 | 88,000.00 | 55,000.00 | 10,056,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | 55,000.00 (1) |
| 2026-10 | 10,023,000.00 | 10,023,000.00 | 10,056,000.00 | 10,056,000.00 | 88,000.00 | 55,000.00 | 10,056,000.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | - | - | 55,000.00 (1) |
| 2026-11 | 10,023,000.00 | 10,023,000.00 | 10,056,000.00 | 10,023,010.00 | 88,010.00 | 88,000.00 | 10,023,010.00 | 0.00 | 33,000.00 (1) | 55,000.00 (1) | 33,000.00 (1) | - | 55,010.00 (2) |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B2+L2; only hybrid: none

### E1-open-at-jan-end-carried-to-feb-and-mar-o: Assessment E

Open at Jan end carried to Feb and Mar; one clears in Feb, one stays open, one appears in Mar

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | correct | auto | Open at Jan end carried to Feb and Mar; one clears in Feb, one stays open, one appears in Mar |
| B2+L2 | one-to-one | auto | correct | auto | Open at Jan end carried to Feb and Mar; one clears in Feb, one stays open, one appears in Mar |
| B4+L4 | one-to-one | auto | correct | auto | Open at Jan end carried to Feb and Mar; one clears in Feb, one stays open, one appears in Mar |

Matches that are not in the expected outcome: B5+L5 (auto)

Schedule checks: 7 of 7 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,066,000.00 | 10,000,000.00 | 10,001,000.00 | 165,000.00 | 230,000.00 | 10,001,000.00 | 0.00 | 165,000.00 (2) | 230,000.00 (1) | - | - | - |
| 2026-02 | 10,066,000.00 | 10,136,000.00 | 10,001,000.00 | 9,881,000.00 | 45,000.00 | 300,000.00 | 9,881,000.00 | 0.00 | 45,000.00 (1) | 300,000.00 (2) | - | - | - |
| 2026-03 | 10,136,000.00 | 10,137,000.00 | 9,881,000.00 | 10,182,000.00 | 45,000.00 | 0.00 | 10,182,000.00 | 0.00 | 45,000.00 (1) | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+L1 | one-to-one | auto | suggested | - | Open at Jan end carried to Feb and Mar; one clears in Feb, one stays open, one appears in Mar |
| B2+L2 | one-to-one | auto | suggested | - | Open at Jan end carried to Feb and Mar; one clears in Feb, one stays open, one appears in Mar |
| B4+L4 | one-to-one | auto | suggested | - | Open at Jan end carried to Feb and Mar; one clears in Feb, one stays open, one appears in Mar |

Schedule checks: 7 of 7 correct

Suggestions that are not in the expected outcome (the officer would reject them): B5+L5 (one)

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,066,000.00 | 10,000,000.00 | 10,001,000.00 | 165,000.00 | 230,000.00 | 10,001,000.00 | 0.00 | 165,000.00 (2) | 230,000.00 (1) | - | - | - |
| 2026-02 | 10,066,000.00 | 10,136,000.00 | 10,001,000.00 | 9,881,000.00 | 45,000.00 | 300,000.00 | 9,881,000.00 | 0.00 | 45,000.00 (1) | 300,000.00 (2) | - | - | - |
| 2026-03 | 10,136,000.00 | 10,137,000.00 | 9,881,000.00 | 10,182,000.00 | 46,000.00 | 1,000.00 | 10,182,000.00 | 0.00 | 45,000.00 (1) | 1,000.00 (1) | - | - | 1,000.00 (1) |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B2+L2; B4+L4; B5+L5; only hybrid: none

### E2-brought-forward-item-with-two-possible-c: Assessment E

Brought-forward item with two possible clearances (conflict)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B2+F1 | one-to-one | confirm | wrong | auto | Brought-forward item with two possible clearances (conflict) |

Matches that are not in the expected outcome: B1+F1 (auto)

Policy: B1+F1: Unrelated transactions matched automatically (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,080,000.00 | 9,921,000.00 | 0.00 | 80,000.00 | 9,921,000.00 | 0.00 | - | - | 80,000.00 (1) | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B2+F1 | one-to-one | confirm | suggested | - | Brought-forward item with two possible clearances (conflict) |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,080,000.00 | 9,921,000.00 | 0.00 | 80,000.00 | 9,921,000.00 | 0.00 | - | - | 80,000.00 (1) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+F1; only hybrid: none

### E3-brought-forward-cheque-cleared-automatic: Assessment E

Brought-forward cheque cleared automatically with no officer step

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+F1 | one-to-one | confirm | correct | auto | Brought-forward cheque cleared automatically with no officer step |

Policy: B1+F1: Made final automatically; officer confirmation required (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,080,000.00 | 10,001,000.00 | 0.00 | 0.00 | 10,001,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |
| B1+F1 | one-to-one | confirm | suggested | - | Brought-forward cheque cleared automatically with no officer step |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,080,000.00 | 10,001,000.00 | 0.00 | 0.00 | 10,001,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+F1; only hybrid: none

### E4-duplicate-carry-forward-entry-loaded-twi: Assessment E

Duplicate carry-forward entry loaded twice (manual add / file)

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Duplicate F1 / F1-again: NOT prevented: both copies count in the statement

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,080,000.00 | 10,080,950.00 | 160,000.00 | 50.00 | 10,160,950.00 | -80,000.00 | 160,000.00 (2) | - | - | 50.00 (1) | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Duplicate F1 / F1-again: prevented

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,080,000.00 | 10,080,950.00 | 80,000.00 | 50.00 | 10,080,950.00 | 0.00 | 80,000.00 (1) | - | - | 50.00 (1) | - |

**classic vs hybrid**: 1 groups the same; only classic: none; only hybrid: none

### F5-several-plausible-candidates-one-receipt: Assessment F

Several plausible candidates: one receipt, two equal bank credits in the month

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Matches that are not in the expected outcome: B1+L1 (auto)

Policy: B1+L1: Unrelated transactions matched automatically (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,301,000.00 | 10,000,000.00 | 10,601,000.00 | 300,000.00 | 0.00 | 10,601,000.00 | 0.00 | - | - | - | - | 300,000.00 (1) |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Suggestions that are not in the expected outcome (the officer would reject them): B1+L1 (choice); B2+L1 (choice)

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,301,000.00 | 10,000,000.00 | 10,601,000.00 | 600,000.00 | 300,000.00 | 10,601,000.00 | 0.00 | - | 300,000.00 (1) | - | - | 600,000.00 (2) |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; only hybrid: none

### K1-classification-of-unmatched-items-of-eve: Assessment K

Classification of unmatched items of every kind

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Matches that are not in the expected outcome: B1+B6 (rev)

Schedule checks: 7 of 8 correct. Wrong: B1 2026-01 expected Schedule 4, got matched

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,996,000.00 | 10,000,000.00 | 9,992,599.00 | 45,310.00 | 48,711.00 | 9,992,599.00 | 0.00 | 45,000.00 (2) | 40,000.00 (1) | 7,500.00 (2) | 1,211.00 (3) | 310.00 (1) |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line |

Schedule checks: 8 of 8 correct

Suggestions that are not in the expected outcome (the officer would reject them): B1+B6 (rev)

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,996,000.00 | 10,000,000.00 | 9,992,599.00 | 30,330.00 | 48,731.00 | 9,977,599.00 | 15,000.00 | 30,000.00 (1) | 40,000.00 (1) | 7,500.00 (2) | 1,231.00 (4) | 330.00 (2) |

**classic vs hybrid**: 1 groups the same; only classic: B1+B6; only hybrid: none

### T2-crossed-references-four-formats: Extra T2 references

Two lines of the same amount for each of four reference formats, dated so that date order pairs them crosswise

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| BC1+LC1 | one-to-one | auto | wrong | auto, auto | The reference identifies the pair |
| BC2+LC2 | one-to-one | auto | wrong | auto, auto | The reference identifies the pair |
| BP1+LP1 | one-to-one | auto | wrong | auto, auto | The reference identifies the pair |
| BP2+LP2 | one-to-one | auto | wrong | auto, auto | The reference identifies the pair |
| BR1+LR1 | one-to-one | auto | wrong | auto, auto | The reference identifies the pair |
| BR2+LR2 | one-to-one | auto | wrong | auto, auto | The reference identifies the pair |
| BM1+LM1 | one-to-one | auto | wrong | auto, auto | The reference identifies the pair |
| BM2+LM2 | one-to-one | auto | wrong | auto, auto | The reference identifies the pair |

Matches that are not in the expected outcome: BC1+LC2 (auto); BC2+LC1 (auto); BM1+LM2 (auto); BM2+LM1 (auto); BP1+LP2 (auto); BP2+LP1 (auto); BR1+LR2 (auto); BR2+LR1 (auto)

Policy: BC1+LC2: Unrelated transactions matched automatically (auto)

Policy: BC2+LC1: Unrelated transactions matched automatically (auto)

Policy: BP1+LP2: Unrelated transactions matched automatically (auto)

Policy: BP2+LP1: Unrelated transactions matched automatically (auto)

Policy: BR1+LR2: Unrelated transactions matched automatically (auto)

Policy: BR2+LR1: Unrelated transactions matched automatically (auto)

Policy: BM1+LM2: Unrelated transactions matched automatically (auto)

Policy: BM2+LM1: Unrelated transactions matched automatically (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,961,000.00 | 10,000,000.00 | 9,961,000.00 | 0.00 | 0.00 | 9,961,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| BC1+LC1 | one-to-one | auto | correct | auto | The reference identifies the pair |
| BC2+LC2 | one-to-one | auto | correct | auto | The reference identifies the pair |
| BP1+LP1 | one-to-one | auto | suggested | - | The reference identifies the pair |
| BP2+LP2 | one-to-one | auto | suggested | - | The reference identifies the pair |
| BR1+LR1 | one-to-one | auto | correct | auto | The reference identifies the pair |
| BR2+LR2 | one-to-one | auto | correct | auto | The reference identifies the pair |
| BM1+LM1 | one-to-one | auto | correct | auto | The reference identifies the pair |
| BM2+LM2 | one-to-one | auto | correct | auto | The reference identifies the pair |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,961,000.00 | 10,000,000.00 | 9,961,000.00 | 0.00 | 0.00 | 9,961,000.00 | 0.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: BC1+LC2; BC2+LC1; BM1+LM2; BM2+LM1; BP1+LP2; BP2+LP1; BR1+LR2; BR2+LR1; only hybrid: BC1+LC1; BC2+LC2; BM1+LM1; BM2+LM2; BR1+LR1; BR2+LR2

### T3-equal-candidates-nothing-to-choose: Extra T3 ambiguity

One receipt and three equal bank credits in the month with nothing to tell them apart

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |

Matches that are not in the expected outcome: B1+L1 (auto)

Policy: B1+L1: Unrelated transactions matched automatically (auto)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,076,000.00 | 10,000,000.00 | 10,226,000.00 | 150,000.00 | 0.00 | 10,226,000.00 | 0.00 | - | - | - | - | 150,000.00 (2) |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |

Suggestions that are not in the expected outcome (the officer would reject them): B1+L1 (choice); B2+L1 (choice); B3+L1 (choice)

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,076,000.00 | 10,000,000.00 | 10,226,000.00 | 225,000.00 | 75,000.00 | 10,226,000.00 | 0.00 | - | 75,000.00 (1) | - | - | 225,000.00 (3) |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; only hybrid: none

### T4-window-0: Extra T4 window

Window set to 0 month(s): pairs with the same reference 1, 3, 6 and 12 months apart

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |

Matches that are not in the expected outcome: B1+L1 (late); B12+L12 (late); B3+L3 (late); B6+L6 (late)

Policy: B1+L1: Unrelated transactions matched automatically (late)

Policy: B3+L3: Unrelated transactions matched automatically (late)

Policy: B6+L6: Unrelated transactions matched automatically (late)

Policy: B12+L12: Unrelated transactions matched automatically (late)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,939,000.00 | 10,000,000.00 | 10,001,000.00 | 62,000.00 | 0.00 | 10,001,000.00 | 0.00 | 62,000.00 (4) | - | - | - | - |
| 2026-02 | 9,939,000.00 | 9,939,000.00 | 10,001,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-03 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-04 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-05 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-06 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-07 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-08 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-09 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-10 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-11 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-12 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2027-01 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,939,000.00 | 0.00 | 0.00 | 9,939,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,939,000.00 | 10,000,000.00 | 10,001,000.00 | 62,000.00 | 0.00 | 10,001,000.00 | 0.00 | 62,000.00 (4) | - | - | - | - |
| 2026-02 | 9,939,000.00 | 9,939,000.00 | 10,001,000.00 | 9,990,000.00 | 62,000.00 | 11,000.00 | 9,990,000.00 | 0.00 | 62,000.00 (4) | - | 11,000.00 (1) | - | - |
| 2026-03 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,990,000.00 | 62,000.00 | 11,000.00 | 9,990,000.00 | 0.00 | 62,000.00 (4) | - | 11,000.00 (1) | - | - |
| 2026-04 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,977,000.00 | 62,000.00 | 24,000.00 | 9,977,000.00 | 0.00 | 62,000.00 (4) | - | 24,000.00 (2) | - | - |
| 2026-05 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 62,000.00 | 24,000.00 | 9,977,000.00 | 0.00 | 62,000.00 (4) | - | 24,000.00 (2) | - | - |
| 2026-06 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 62,000.00 | 24,000.00 | 9,977,000.00 | 0.00 | 62,000.00 (4) | - | 24,000.00 (2) | - | - |
| 2026-07 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,961,000.00 | 62,000.00 | 40,000.00 | 9,961,000.00 | 0.00 | 62,000.00 (4) | - | 40,000.00 (3) | - | - |
| 2026-08 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 62,000.00 | 40,000.00 | 9,961,000.00 | 0.00 | 62,000.00 (4) | - | 40,000.00 (3) | - | - |
| 2026-09 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 62,000.00 | 40,000.00 | 9,961,000.00 | 0.00 | 62,000.00 (4) | - | 40,000.00 (3) | - | - |
| 2026-10 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 62,000.00 | 40,000.00 | 9,961,000.00 | 0.00 | 62,000.00 (4) | - | 40,000.00 (3) | - | - |
| 2026-11 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 62,000.00 | 40,000.00 | 9,961,000.00 | 0.00 | 62,000.00 (4) | - | 40,000.00 (3) | - | - |
| 2026-12 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 62,000.00 | 40,000.00 | 9,961,000.00 | 0.00 | 62,000.00 (4) | - | 40,000.00 (3) | - | - |
| 2027-01 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,939,000.00 | 62,000.00 | 62,000.00 | 9,939,000.00 | 0.00 | 62,000.00 (4) | - | 62,000.00 (4) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B12+L12; B3+L3; B6+L6; only hybrid: none

### T4-window-1: Extra T4 window

Window set to 1 month(s): pairs with the same reference 1, 3, 6 and 12 months apart

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B1+L1 | one-to-one | confirm | correct | auto | Same cheque number, 1 month(s) apart, inside the window |

Matches that are not in the expected outcome: B12+L12 (late); B3+L3 (late); B6+L6 (late)

Policy: B1+L1: Made final automatically; officer confirmation required (auto)

Policy: B3+L3: Unrelated transactions matched automatically (late)

Policy: B6+L6: Unrelated transactions matched automatically (late)

Policy: B12+L12: Unrelated transactions matched automatically (late)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,939,000.00 | 10,000,000.00 | 10,001,000.00 | 62,000.00 | 0.00 | 10,001,000.00 | 0.00 | 62,000.00 (4) | - | - | - | - |
| 2026-02 | 9,939,000.00 | 9,939,000.00 | 10,001,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-03 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-04 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-05 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-06 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-07 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-08 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-09 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-10 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-11 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-12 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2027-01 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,939,000.00 | 0.00 | 0.00 | 9,939,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B1+L1 | one-to-one | confirm | suggested | - | Same cheque number, 1 month(s) apart, inside the window |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,939,000.00 | 10,000,000.00 | 10,001,000.00 | 62,000.00 | 0.00 | 10,001,000.00 | 0.00 | 62,000.00 (4) | - | - | - | - |
| 2026-02 | 9,939,000.00 | 9,939,000.00 | 10,001,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-03 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-04 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,977,000.00 | 51,000.00 | 13,000.00 | 9,977,000.00 | 0.00 | 51,000.00 (3) | - | 13,000.00 (1) | - | - |
| 2026-05 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 51,000.00 | 13,000.00 | 9,977,000.00 | 0.00 | 51,000.00 (3) | - | 13,000.00 (1) | - | - |
| 2026-06 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 51,000.00 | 13,000.00 | 9,977,000.00 | 0.00 | 51,000.00 (3) | - | 13,000.00 (1) | - | - |
| 2026-07 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,961,000.00 | 51,000.00 | 29,000.00 | 9,961,000.00 | 0.00 | 51,000.00 (3) | - | 29,000.00 (2) | - | - |
| 2026-08 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 51,000.00 | 29,000.00 | 9,961,000.00 | 0.00 | 51,000.00 (3) | - | 29,000.00 (2) | - | - |
| 2026-09 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 51,000.00 | 29,000.00 | 9,961,000.00 | 0.00 | 51,000.00 (3) | - | 29,000.00 (2) | - | - |
| 2026-10 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 51,000.00 | 29,000.00 | 9,961,000.00 | 0.00 | 51,000.00 (3) | - | 29,000.00 (2) | - | - |
| 2026-11 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 51,000.00 | 29,000.00 | 9,961,000.00 | 0.00 | 51,000.00 (3) | - | 29,000.00 (2) | - | - |
| 2026-12 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 51,000.00 | 29,000.00 | 9,961,000.00 | 0.00 | 51,000.00 (3) | - | 29,000.00 (2) | - | - |
| 2027-01 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,939,000.00 | 51,000.00 | 51,000.00 | 9,939,000.00 | 0.00 | 51,000.00 (3) | - | 51,000.00 (3) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B12+L12; B3+L3; B6+L6; only hybrid: none

### T4-window-3: Extra T4 window

Window set to 3 month(s): pairs with the same reference 1, 3, 6 and 12 months apart

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B1+L1 | one-to-one | confirm | correct | auto | Same cheque number, 1 month(s) apart, inside the window |
| B3+L3 | one-to-one | confirm | correct | auto | Same cheque number, 3 month(s) apart, inside the window |

Matches that are not in the expected outcome: B12+L12 (late); B6+L6 (late)

Policy: B1+L1: Made final automatically; officer confirmation required (auto)

Policy: B3+L3: Made final automatically; officer confirmation required (auto)

Policy: B6+L6: Unrelated transactions matched automatically (late)

Policy: B12+L12: Unrelated transactions matched automatically (late)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,939,000.00 | 10,000,000.00 | 10,001,000.00 | 62,000.00 | 0.00 | 10,001,000.00 | 0.00 | 62,000.00 (4) | - | - | - | - |
| 2026-02 | 9,939,000.00 | 9,939,000.00 | 10,001,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-03 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-04 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-05 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-06 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-07 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-08 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-09 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-10 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-11 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-12 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2027-01 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,939,000.00 | 0.00 | 0.00 | 9,939,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B1+L1 | one-to-one | confirm | suggested | - | Same cheque number, 1 month(s) apart, inside the window |
| B3+L3 | one-to-one | confirm | suggested | - | Same cheque number, 3 month(s) apart, inside the window |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,939,000.00 | 10,000,000.00 | 10,001,000.00 | 62,000.00 | 0.00 | 10,001,000.00 | 0.00 | 62,000.00 (4) | - | - | - | - |
| 2026-02 | 9,939,000.00 | 9,939,000.00 | 10,001,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-03 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-04 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-05 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-06 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-07 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,961,000.00 | 38,000.00 | 16,000.00 | 9,961,000.00 | 0.00 | 38,000.00 (2) | - | 16,000.00 (1) | - | - |
| 2026-08 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 38,000.00 | 16,000.00 | 9,961,000.00 | 0.00 | 38,000.00 (2) | - | 16,000.00 (1) | - | - |
| 2026-09 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 38,000.00 | 16,000.00 | 9,961,000.00 | 0.00 | 38,000.00 (2) | - | 16,000.00 (1) | - | - |
| 2026-10 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 38,000.00 | 16,000.00 | 9,961,000.00 | 0.00 | 38,000.00 (2) | - | 16,000.00 (1) | - | - |
| 2026-11 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 38,000.00 | 16,000.00 | 9,961,000.00 | 0.00 | 38,000.00 (2) | - | 16,000.00 (1) | - | - |
| 2026-12 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 38,000.00 | 16,000.00 | 9,961,000.00 | 0.00 | 38,000.00 (2) | - | 16,000.00 (1) | - | - |
| 2027-01 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,939,000.00 | 38,000.00 | 38,000.00 | 9,939,000.00 | 0.00 | 38,000.00 (2) | - | 38,000.00 (2) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B12+L12; B3+L3; B6+L6; only hybrid: none

### T4-window-6: Extra T4 window

Window set to 6 month(s): pairs with the same reference 1, 3, 6 and 12 months apart

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B1+L1 | one-to-one | confirm | correct | auto | Same cheque number, 1 month(s) apart, inside the window |
| B3+L3 | one-to-one | confirm | correct | auto | Same cheque number, 3 month(s) apart, inside the window |
| B6+L6 | one-to-one | confirm | correct | auto | Same cheque number, 6 month(s) apart, inside the window |

Matches that are not in the expected outcome: B12+L12 (late)

Policy: B1+L1: Made final automatically; officer confirmation required (auto)

Policy: B3+L3: Made final automatically; officer confirmation required (auto)

Policy: B6+L6: Made final automatically; officer confirmation required (auto)

Policy: B12+L12: Unrelated transactions matched automatically (late)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,939,000.00 | 10,000,000.00 | 10,001,000.00 | 62,000.00 | 0.00 | 10,001,000.00 | 0.00 | 62,000.00 (4) | - | - | - | - |
| 2026-02 | 9,939,000.00 | 9,939,000.00 | 10,001,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-03 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-04 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-05 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-06 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-07 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-08 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-09 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-10 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-11 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-12 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2027-01 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,939,000.00 | 0.00 | 0.00 | 9,939,000.00 | 0.00 | - | - | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B1+L1 | one-to-one | confirm | suggested | - | Same cheque number, 1 month(s) apart, inside the window |
| B3+L3 | one-to-one | confirm | suggested | - | Same cheque number, 3 month(s) apart, inside the window |
| B6+L6 | one-to-one | confirm | suggested | - | Same cheque number, 6 month(s) apart, inside the window |

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,939,000.00 | 10,000,000.00 | 10,001,000.00 | 62,000.00 | 0.00 | 10,001,000.00 | 0.00 | 62,000.00 (4) | - | - | - | - |
| 2026-02 | 9,939,000.00 | 9,939,000.00 | 10,001,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-03 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,990,000.00 | 51,000.00 | 0.00 | 9,990,000.00 | 0.00 | 51,000.00 (3) | - | - | - | - |
| 2026-04 | 9,939,000.00 | 9,939,000.00 | 9,990,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-05 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-06 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,977,000.00 | 38,000.00 | 0.00 | 9,977,000.00 | 0.00 | 38,000.00 (2) | - | - | - | - |
| 2026-07 | 9,939,000.00 | 9,939,000.00 | 9,977,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-08 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-09 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-10 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-11 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2026-12 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,961,000.00 | 22,000.00 | 0.00 | 9,961,000.00 | 0.00 | 22,000.00 (1) | - | - | - | - |
| 2027-01 | 9,939,000.00 | 9,939,000.00 | 9,961,000.00 | 9,939,000.00 | 22,000.00 | 22,000.00 | 9,939,000.00 | 0.00 | 22,000.00 (1) | - | 22,000.00 (1) | - | - |

**classic vs hybrid**: 1 groups the same; only classic: B1+L1; B12+L12; B3+L3; B6+L6; only hybrid: none

### T5-coincidental-subsets-2000-lines: Extra T5 coincidental subsets

2,000 unrelated POS credits in one month; five FAAC receipts each equal to the sum of three of them

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |

Matches that are not in the expected outcome: P1+P18+P2+P42+P6+R2 (batch); P17+P21+P27+P3+P34+P39+R4 (batch); P29+P36+P37+P4+R5 (batch)

Schedule checks: 2 of 5 correct. Wrong: R2 2026-01 expected Schedule 2, got matched; R4 2026-01 expected Schedule 2, got matched; R5 2026-01 expected Schedule 2, got matched

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,948,463.20 | 10,000,000.00 | 114,184,811.00 | 103,508,475.70 | 272,127.90 | 114,184,811.00 | 0.00 | - | 272,127.90 (2) | - | - | 103,508,475.70 (1985) |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |

Schedule checks: 5 of 5 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,948,463.20 | 10,000,000.00 | 114,184,811.00 | 104,183,811.00 | 947,463.20 | 114,184,811.00 | 0.00 | - | 947,463.20 (5) | - | - | 104,183,811.00 (2000) |

**classic vs hybrid**: 1 groups the same; only classic: P1+P18+P2+P42+P6+R2; P17+P21+P27+P3+P34+P39+R4; P29+P36+P37+P4+R5; only hybrid: none

### T9-net-of-charge-nearest-charge: Extra T9 net of charge

Receipt booked net; bank shows the gross credit and a same-day transfer charge; an SMS charge of the same amount in the month before

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B2+B3+L1 | net-of-charge | confirm | missed | - | Gross credit less the same-day charge equals the receipt |

Schedule checks: 2 of 2 correct

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,000,000.00 | 10,000,950.00 | 0.00 | 50.00 | 10,000,950.00 | 0.00 | - | - | - | 50.00 (1) | - |
| 2026-02 | 10,001,000.00 | 10,250,950.00 | 10,000,950.00 | 10,250,900.00 | 250,000.00 | 250,050.00 | 10,250,900.00 | 0.00 | - | 249,950.00 (1) | - | 100.00 (2) | 250,000.00 (1) |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B2+B3+L1 | net-of-charge | confirm | suggested | - | Gross credit less the same-day charge equals the receipt |

Schedule checks: 2 of 2 correct

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 10,001,000.00 | 10,000,000.00 | 10,000,950.00 | 0.00 | 50.00 | 10,000,950.00 | 0.00 | - | - | - | 50.00 (1) | - |
| 2026-02 | 10,001,000.00 | 10,250,950.00 | 10,000,950.00 | 10,250,900.00 | 0.00 | 50.00 | 10,250,900.00 | 0.00 | - | - | - | 50.00 (1) | - |

**classic vs hybrid**: 1 groups the same; only classic: none; only hybrid: none

### T10-partial-settlement-outstanding-balance: Extra T10 partial settlement

PV of N1,000,000; the bank pays N600,000 only. Once the officer links the part payment, N400,000 stays outstanding in Schedule 1

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B1+L1 | partial | confirm | missed | - | Part payment of PV 9102 |

Schedule 1 total at 2026-01: expected 400,000.00, got 1,000,000.00 (WRONG). Unpaid balance of PV 9102

Schedule 3 total at 2026-01: expected 0.00, got 600,000.00 (WRONG). The part payment is not a direct debit

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,001,000.00 | 10,000,000.00 | 9,401,000.00 | 1,000,000.00 | 600,000.00 | 9,401,000.00 | 0.00 | 1,000,000.00 (1) | - | 600,000.00 (1) | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |
| B1+L1 | partial | confirm | suggested | - | Part payment of PV 9102 |

Schedule 1 total at 2026-01: expected 400,000.00, got 400,000.00. Unpaid balance of PV 9102

Schedule 3 total at 2026-01: expected 0.00, got 0.00. The part payment is not a direct debit

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,001,000.00 | 10,000,000.00 | 9,401,000.00 | 400,000.00 | 0.00 | 9,401,000.00 | 0.00 | 400,000.00 (1) | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: none; only hybrid: none

### T13-unmatched-reversals-need-review: Extra T13 reversals

A receipt reversal and a payment reversal in the cashbook with no original in the period

**classic**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |

L1: placed in a final schedule without review (WRONG)

L2: placed in a final schedule without review (WRONG)

Statement by month:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,998,000.00 | 10,000,000.00 | 10,001,000.00 | 15,000.00 | 12,000.00 | 10,001,000.00 | 0.00 | 15,000.00 (1) | 12,000.00 (1) | - | - | - |

**hybrid**

| Expected match | Kind | Policy | Result | Engine group type | Note |
|---|---|---|---|---|---|
| B00+L00 | one-to-one | auto | correct | auto | Anchor line present in every scenario |

L1: kept out of the schedules until reviewed

L2: kept out of the schedules until reviewed

Statement by month, after the simulated officer review:

| Month | Cash book opening | Cash book closing | Bank opening | Bank closing | Add | Less | Adjusted cash book | Difference | Sch 1 | Sch 2 | Sch 3 | Sch 4 | Sch 5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-01 | 10,000,000.00 | 9,998,000.00 | 10,000,000.00 | 10,001,000.00 | 0.00 | 0.00 | 9,998,000.00 | 3,000.00 | - | - | - | - | - |

**classic vs hybrid**: 1 groups the same; only classic: none; only hybrid: none
