# BRS matching results: classic

Generated 2026-12-11T04:03:18.992Z. App index.html sha256 `00760b760b4047c6`, commit `fa60d32` (index.html has uncommitted edits).

## 1. Summary

| Engine | Expected matches | Correct | Partial | Missed | Wrong lines | Unexpected matches | Policy breaches | Schedule errors | Duplicates kept | Months not balancing |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| classic | 33 | 30 | 0 | 2 | 1 | 3 | 8 | 7 | 1 | 2 |

## 2. By scenario

| Scenario | classic: correct / expected | classic: issues |
|---|---:|---|
| S01-date-differences | 4 / 4 | none |
| S02-month-end-bulk | 3 / 3 | 2 policy |
| S03-references | 4 / 4 | 1 policy |
| S04-descriptions | 2 / 2 | 1 unexpected, 2 policy, 2 schedule |
| S05-identical-amounts | 3 / 4 | 1 wrong, 1 unexpected, 2 schedule |
| S06-one-to-many | 3 / 3 | 1 unexpected, 2 policy, 3 schedule |
| S07-reversals | 4 / 4 | 1 policy |
| S08-charges-net | 1 / 3 | 2 missed |
| S09-cleared-later | 4 / 4 | none |
| S10-duplicate-brought-forward | 2 / 2 | 1 duplicate, 2 not balancing |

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

_Note: Expected: one copy of F01. A second load of the same list must be refused or flagged. PV 1888 is in the uploaded cash book (dated before the bank file starts) and also brought forward: it must count once._
