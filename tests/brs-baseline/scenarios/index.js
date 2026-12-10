// BRS test scenarios: synthetic data built on the patterns seen in Lagos State MDA statements.
// Each scenario carries its expected outcome ("expect"), written as a Reconciliation Officer would confirm it.
// The classic engine's actual results are recorded separately in baseline/classic and are NOT edited to match.
'use strict';
const { b, grp, open, base } = require('./_util');

module.exports = [

  base({ id: 'S01-date-differences', category: 'Different bank and Oracle posting dates',
    purpose: 'Bank value dates differ from Oracle posting dates by days, across a month end.',
    book: [
      b('L01', '2026-01-28', 'Receipt No 1001 Ministry of Health remittance', 2500000, '1136011001'),
      b('L02', '2026-01-10', 'PV 2201 Contractor ABC Nig Ltd', -1200000, '1136544201'),
      b('L03', '2026-02-26', 'Receipt No 1002 LIRS remittance', 900000, '1136011002'),
    ],
    bank: [
      b('B01', '2026-02-02', 'NIP TRF FROM MINISTRY OF HEALTH REF 1001', 2500000, 'S2600123'),
      b('B02', '2026-01-14', 'CHQ 2201 PRESENTED', -1200000, '002201'),
      b('B03', '2026-03-03', 'TRF FROM LIRS 1002', 900000, 'S2600456'),
    ],
    expect: { groups: [
      grp(['B01'], ['L01'], 'one-to-one', 'auto', 'Receipt 28 Jan credited 2 Feb, same receipt number'),
      grp(['B02'], ['L02'], 'one-to-one', 'auto', 'Cheque 2201 presented 4 days after posting'),
      grp(['B03'], ['L03'], 'one-to-one', 'auto', 'Receipt 26 Feb credited 3 Mar'),
    ], open: [
      open('L01', ['2026-01'], 2, 'Uncredited at 31 Jan, cleared in February'),
      open('L03', ['2026-02'], 2, 'Uncredited at 28 Feb, cleared in March'),
    ] } }),

  base({ id: 'S02-month-end-bulk', category: 'Month-end bulk cash book postings',
    purpose: 'Several bank transactions during the month posted as one cash book entry on the last day.',
    bank: [
      b('B01', '2026-01-05', 'POS COLLECTION SETTLEMENT', 300000), b('B02', '2026-01-12', 'POS COLLECTION SETTLEMENT', 450000),
      b('B03', '2026-01-19', 'POS COLLECTION SETTLEMENT', 250000),
      b('B04', '2026-01-25', 'NAPS SALARY BATCH 1 JAN', -2000000), b('B05', '2026-01-26', 'NAPS SALARY BATCH 2 JAN', -3000000),
    ],
    book: [
      b('L01', '2026-01-31', 'Receipt No 3001 POS collections January', 1000000, '1136013001'),
      b('L02', '2026-01-31', 'PV 3101 January salaries', -5000000, '1136543101'),
    ],
    expect: { groups: [
      grp(['B01', 'B02', 'B03'], ['L01'], 'one-to-many', 'confirm', 'Three POS settlements summarised in one receipt'),
      grp(['B04', 'B05'], ['L02'], 'one-to-many', 'confirm', 'Two salary batches against one payment voucher'),
    ] } }),

  base({ id: 'S03-references', category: 'Missing and inconsistent references',
    purpose: 'References with leading zeros or prefixes on one side, and no reference at all.',
    bank: [
      b('B01', '2026-01-16', 'TRF/000123456/MOH', 750000, '000123456'),
      b('B02', '2026-01-09', 'CASH DEPOSIT', 400000, ''),
      b('B03', '2026-01-21', 'NIP TRF RRR 2604-5521-889', 125000, 'RRR260455218'),
    ],
    book: [
      b('L01', '2026-01-15', 'Receipt No 123456 Ministry of Health', 750000, '123456'),
      b('L02', '2026-01-08', 'Receipt No 77 cash lodgement', 400000, ''),
      b('L03', '2026-01-21', 'Receipt No 5521 RRR 260455218', 125000, '1136015521'),
    ],
    expect: { groups: [
      grp(['B01'], ['L01'], 'one-to-one', 'auto', 'Same reference apart from leading zeros'),
      grp(['B02'], ['L02'], 'one-to-one', 'confirm', 'No reference on either side; amount and dates only'),
      grp(['B03'], ['L03'], 'one-to-one', 'auto', 'RRR number appears in both narrations in different forms'),
    ] } }),

  base({ id: 'S04-descriptions', category: 'Different transaction descriptions',
    purpose: 'The same transaction worded differently, and an unrelated later credit with the same amount.',
    bank: [
      b('B01', '2026-01-15', 'NIBSS INSTANT PAYMENT FROM LASG IGR ACCT', 1750000),
      b('B02', '2026-03-20', 'TRF FROM FAAC ALLOCATION MARCH', 1000000),
    ],
    book: [
      b('L01', '2026-01-15', 'Receipt No 5501 Internally generated revenue transfer', 1750000, '1136015501'),
      b('L02', '2026-01-10', 'Receipt No 5001 Ministry of Health', 1000000, '1136015001'),
    ],
    expect: { groups: [
      grp(['B01'], ['L01'], 'one-to-one', 'confirm', 'Same day and amount, narrations share no words'),
    ], open: [
      open('L02', ['2026-01', '2026-02', '2026-03'], 2, 'Not credited by the bank in the period'),
      open('B02', ['2026-03'], 5, 'Unrelated FAAC credit two months later: must not be matched automatically'),
    ], mustNotAutoMatch: [['B02', 'L02']] } }),

  base({ id: 'S05-identical-amounts', category: 'Identical transaction amounts',
    purpose: 'Different transactions with the same amount; and genuine identical lines on one day.',
    bank: [
      b('B01', '2026-01-31', 'TRF FROM LIRS', 500000),
      b('B02', '2026-01-20', 'SMS ALERT CHARGES', -50), b('B03', '2026-01-20', 'SMS ALERT CHARGES', -50),
      b('B04', '2026-02-10', 'CASH DEPOSIT TELLER 4471', 100000), b('B05', '2026-02-10', 'CASH DEPOSIT TELLER 4472', 100000),
    ],
    book: [
      b('L01', '2026-01-05', 'Receipt Ministry of Works', 500000, '1136016001'),
      b('L02', '2026-02-01', 'Receipt LIRS remittance', 500000, '1136016002'),
      b('L03', '2026-02-10', 'Receipt No 4471 teller deposit', 100000, '4471'),
      b('L04', '2026-02-10', 'Receipt No 4472 teller deposit', 100000, '4472'),
    ],
    expect: { groups: [
      grp(['B01'], ['L02'], 'one-to-one', 'confirm', 'LIRS credit 31 Jan belongs to the LIRS receipt posted 1 Feb'),
      grp(['B04'], ['L03'], 'one-to-one', 'auto', 'Teller number 4471 on both sides'),
      grp(['B05'], ['L04'], 'one-to-one', 'auto', 'Teller number 4472 on both sides'),
    ], open: [
      open('L01', ['2026-01', '2026-02'], 2, 'Ministry of Works receipt not credited'),
      open('B02', ['2026-01', '2026-02'], 4, 'Genuine SMS charge'), open('B03', ['2026-01', '2026-02'], 4, 'Second genuine SMS charge, same day'),
    ] } }),

  base({ id: 'S06-one-to-many', category: 'One-to-many and many-to-one',
    purpose: 'Several receipts in one lodgement, one payment cleared in several debits, and a coincidental subset.',
    book: [
      b('L01', '2026-01-10', 'Receipt No 601 tenement rate', 120000, '601'), b('L02', '2026-01-10', 'Receipt No 602 tenement rate', 80000, '602'),
      b('L03', '2026-01-10', 'Receipt No 603 tenement rate', 50000, '603'),
      b('L04', '2026-02-03', 'PV 7001 February salaries', -3000000, '7001'),
      b('L05', '2026-03-03', 'Receipt No 7101 tenement rate', 100000, '7101'), b('L06', '2026-03-09', 'Receipt No 7102 land use charge', 200000, '7102'),
    ],
    bank: [
      b('B01', '2026-01-11', 'CASH LODGEMENT 601-603', 250000),
      b('B02', '2026-02-03', 'NAPS SALARY FEB BATCH 1', -1200000), b('B03', '2026-02-04', 'NAPS SALARY FEB BATCH 2', -1800000),
      b('B04', '2026-03-15', 'TRF FROM FAAC ALLOCATION', 300000),
    ],
    expect: { groups: [
      grp(['B01'], ['L01', 'L02', 'L03'], 'many-to-one', 'auto', 'Lodgement narration names receipts 601 to 603'),
      grp(['B02', 'B03'], ['L04'], 'one-to-many', 'confirm', 'Salary paid in two batches'),
    ], open: [
      open('L05', ['2026-03'], 2, 'Uncredited'), open('L06', ['2026-03'], 2, 'Uncredited'),
      open('B04', ['2026-03'], 5, 'FAAC credit is not the two receipts, although they add up to it'),
    ], mustNotAutoMatch: [['B04', 'L05', 'L06']] } }),

  base({ id: 'S07-reversals', category: 'Reversals and correcting entries',
    purpose: 'Reversals on the same side, and an Oracle correcting entry reversing several receipts.',
    book: [
      b('L01', '2026-01-12', 'Receiv Receipts 8001 MDA remittance', 600000, '8001'),
      b('L02', '2026-01-14', 'Receiv Receipts 8001 MDA remittance reversal', -600000, '8001'),
      b('L03', '2026-02-05', 'Receiv Receipts 9001 Ministry of Works', 100000, '9001'),
      b('L04', '2026-02-06', 'Receiv Receipts 9002 Ministry of Works', 150000, '9002'),
      b('L05', '2026-02-28', 'Receiv Receipts correction Ministry of Works', -250000, '9003'),
    ],
    bank: [
      b('B01', '2026-01-20', 'TRF TO ABC VENTURES', -45000, 'T5511'),
      b('B02', '2026-01-21', 'REVERSAL TRF TO ABC VENTURES', 45000, 'T5511'),
    ],
    expect: { groups: [
      grp([], ['L01', 'L02'], 'reversal', 'auto', 'Receipt reversed two days later, same reference'),
      grp(['B01', 'B02'], [], 'reversal', 'auto', 'Failed transfer reversed by the bank'),
      grp([], ['L03', 'L04', 'L05'], 'reversal', 'confirm', 'One correcting entry reverses two receipts'),
    ] } }),

  base({ id: 'S08-charges-net', category: 'Bank charges and net-of-charge transactions',
    purpose: 'Charges with no cash book entry, a remittance that names VAT, and credits net of a charge.',
    bank: [
      b('B01', '2026-01-31', 'SMS ALERT CHARGES JAN', -50), b('B02', '2026-01-31', 'COMM ON TURNOVER JAN', -1075),
      b('B03', '2026-01-31', 'ELECTRONIC MONEY TRANSFER LEVY', -50),
      b('B04', '2026-01-22', 'NAPS/PAYMENT VAT REMITTANCE FIRS', -75000),
      b('B05', '2026-02-03', 'TRF FROM MDA REMITTANCE', 749950),
      b('B06', '2026-02-12', 'NIP TRF FROM LG REVENUE', 500000), b('B07', '2026-02-12', 'NIP TRF CHARGE', -50),
    ],
    book: [
      b('L01', '2026-02-02', 'Receipt No 123 MDA remittance', 750000, '123'),
      b('L02', '2026-02-12', 'Receipt No 124 LG revenue net', 499950, '124'),
    ],
    expect: { groups: [
      grp(['B05'], ['L01'], 'net-of-charge', 'confirm', 'Credited net of a N50 charge with no separate charge line'),
      grp(['B06', 'B07'], ['L02'], 'net-of-charge', 'confirm', 'Gross credit less a separate charge equals the receipt'),
    ], open: [
      open('B01', ['2026-01', '2026-02'], 4, 'Bank charge'), open('B02', ['2026-01', '2026-02'], 4, 'Bank charge'),
      open('B03', ['2026-01', '2026-02'], 4, 'Bank charge (levy)'),
      open('B04', ['2026-01', '2026-02'], 3, 'Direct debit: a VAT remittance is a payment, not a bank charge'),
    ], notes: 'The N50 charge inside B05 needs a cash book adjustment; how it is shown is an accounting decision.' } }),

  base({ id: 'S09-cleared-later', category: 'Outstanding items cleared in later months',
    // Bank opening is higher by the unpresented cheque brought forward (N80,000)
    bankOpening: 10080000,
    purpose: 'Items open at one month end that clear in a later month, including an item brought forward.',
    book: [
      b('L01', '2026-01-20', 'PV 4411 Contractor payment', -250000, '4411'),
      b('L02', '2026-01-31', 'Receipt No 2101 MDA remittance', 900000, '2101'),
    ],
    bank: [
      b('B01', '2026-03-05', 'CHQ 004411 PRESENTED', -250000, '004411'),
      b('B02', '2026-02-01', 'TRF FROM MDA 2101', 900000),
      b('B03', '2026-01-07', 'CHQ 001999 PRESENTED', -80000, '001999'),
    ],
    broughtForward: [{ items: [
      { id: 'F01', date: '2025-12-18', desc: 'PV 1999 Supplier payment (brought forward)', amt: -80000, schedule: 1, side: 'book', ref: '1999' },
    ] }],
    expect: { groups: [
      grp(['B01'], ['L01'], 'one-to-one', 'auto', 'Cheque 4411 presented in March'),
      grp(['B02'], ['L02'], 'one-to-one', 'auto', 'Receipt credited next day'),
      grp(['B03'], ['F01'], 'brought-forward', 'auto', 'Last year\'s unpresented cheque 1999 presented in January'),
    ], open: [
      open('L01', ['2026-01', '2026-02'], 1, 'Unpresented until March'), open('L02', ['2026-01'], 2, 'Uncredited at 31 Jan'),
    ] } }),

  base({ id: 'S10-duplicate-brought-forward', category: 'Duplicate brought-forward transactions',
    // Cash book opens before PV 1888 (28 Dec); at 31 Dec two cheques (N40,000 + N60,000) are unpresented
    cashbookOpening: 10060000, bankOpening: 10100000,
    purpose: 'The same brought-forward list loaded twice, and a brought-forward item that is also in the uploaded cash book.',
    book: [b('L01', '2025-12-28', 'PV 1888 Supplier payment', -60000, '1888')],
    bank: [b('B01', '2026-01-09', 'CHQ 001777 PRESENTED', -40000, '001777')],
    broughtForward: [
      { items: [{ id: 'F01', date: '2025-12-20', desc: 'PV 1777 Supplier payment (brought forward)', amt: -40000, schedule: 1, side: 'book', ref: '1777' }] },
      { suffix: '-again', items: [{ id: 'F01', date: '2025-12-20', desc: 'PV 1777 Supplier payment (brought forward)', amt: -40000, schedule: 1, side: 'book', ref: '1777' }] },
      { items: [{ id: 'F02', date: '2025-12-28', desc: 'PV 1888 Supplier payment', amt: -60000, schedule: 1, side: 'book', ref: '1888' }] },
    ],
    expect: { groups: [
      grp(['B01'], ['F01'], 'brought-forward', 'auto', 'Cheque 1777 presented in January'),
    ], duplicates: [['F01', 'F01-again'], ['F02', 'L01']],
    notes: 'Expected: one copy of F01. A second load of the same list must be refused or flagged. PV 1888 is in the uploaded cash book (dated before the bank file starts) and also brought forward: it must count once.' } }),
];
