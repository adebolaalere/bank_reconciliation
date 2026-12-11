// Additional test cases recommended in the assessment (section C) before the hybrid matching approach:
// T2 crossed references, T3 equal candidates, T4 window settings, T5 coincidental subsets in a large month,
// T7 is E2 in assessment.js, T9 net of charge, T10 partial settlement, T13 unmatched reversals.
// The page-level tests (T6, T8, T11, T12, T14, T15, T16) and the checks X1, R1 and P1 are in checks.js.
'use strict';
const { b, grp, open, base } = require('./_util');

// Deterministic pseudo-random numbers, so the large scenario is the same on every run
const rnd = seed => () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

// T4: a pair with matching references 1, 3, 6 and 12 months apart, run with window w.
// Pairs further apart than the window must never be matched automatically.
const t4 = w => base({ id: `T4-window-${w}`, category: 'Extra T4 window', window: w,
  purpose: `Window set to ${w} month(s): pairs with the same reference 1, 3, 6 and 12 months apart`,
  book: [
    b('L1', '2026-01-10', 'PV 4101 Supplier one', -11000, '4101'), b('L3', '2026-01-11', 'PV 4103 Supplier three', -13000, '4103'),
    b('L6', '2026-01-12', 'PV 4106 Supplier six', -16000, '4106'), b('L12', '2026-01-13', 'PV 4112 Supplier twelve', -22000, '4112'),
  ],
  bank: [
    b('B1', '2026-02-10', 'CHQ 004101 PRESENTED', -11000, '004101'), b('B3', '2026-04-11', 'CHQ 004103 PRESENTED', -13000, '004103'),
    b('B6', '2026-07-12', 'CHQ 004106 PRESENTED', -16000, '004106'), b('B12', '2027-01-13', 'CHQ 004112 PRESENTED', -22000, '004112'),
  ],
  expect: {
    groups: [[1, 'B1', 'L1'], [3, 'B3', 'L3'], [6, 'B6', 'L6']].filter(([gap]) => gap <= w)
      .map(([gap, x, y]) => grp([x], [y], 'one-to-one', 'confirm', `Same cheque number, ${gap} month(s) apart, inside the window`)),
    mustNotAutoMatch: [[1, 'B1', 'L1'], [3, 'B3', 'L3'], [6, 'B6', 'L6'], [12, 'B12', 'L12']].filter(([gap]) => gap > w).map(([, x, y]) => [x, y]),
  } });

// T5: 2,000 unrelated bank credits in one month and five receipts that each equal the sum of three of them
const t5 = (() => {
  const r = rnd(20261211), bank = [], book = [], none = [];
  for (let i = 1; i <= 2000; i++) bank.push(b('P' + i, `2026-01-${String(1 + (i % 28)).padStart(2, '0')}`, 'POS SETTLEMENT TERMINAL ' + (1000 + (i % 37)), Math.round(5000 + r() * 95000) + (i % 7) / 10));
  for (let k = 1; k <= 5; k++) {
    const pick = [k * 101, k * 211, k * 307].map(i => bank[i - 1]);
    const amt = Math.round(pick.reduce((t, x) => t + x.amt * 10, 0)) / 10;
    book.push(b('R' + k, '2026-01-20', `Receipt No 99${k} FAAC allocation`, amt, '99' + k));
    none.push(['R' + k, ...pick.map(x => x.id)]);
  }
  return base({ id: 'T5-coincidental-subsets-2000-lines', category: 'Extra T5 coincidental subsets',
    purpose: '2,000 unrelated POS credits in one month; five FAAC receipts each equal to the sum of three of them',
    bank, book, expect: { mustNotAutoMatch: none, open: book.map(x => open(x.id, ['2026-01'], 2, 'FAAC receipt not credited')) } });
})();

module.exports = [

  base({ id: 'T2-crossed-references-four-formats', category: 'Extra T2 references',
    purpose: 'Two lines of the same amount for each of four reference formats, dated so that date order pairs them crosswise',
    book: [
      b('LC1', '2026-01-03', 'PV 3301 Ade Stores', -40000, '1136543301'), b('LC2', '2026-01-04', 'PV 3302 Bisi Ventures', -40000, '1136543302'),
      b('LP1', '2026-01-05', 'Payment voucher PV/2026/0045 Chika Ltd', -55000, 'PV/2026/0045'), b('LP2', '2026-01-06', 'Payment voucher PV/2026/0046 Dayo Ltd', -55000, 'PV/2026/0046'),
      b('LR1', '2026-01-07', 'Receipt No 7788 rates', 30000, '7788'), b('LR2', '2026-01-08', 'Receipt No 7789 rates', 30000, '7789'),
      b('LM1', '2026-01-09', 'Receipt RRR 1100-2233-4455', 45000, '110022334455'), b('LM2', '2026-01-10', 'Receipt RRR 1100-2233-9999', 45000, '110022339999'),
    ],
    bank: [
      b('BC2', '2026-01-12', 'CHQ 003302 PRESENTED', -40000, '003302'), b('BC1', '2026-01-14', 'CHQ 003301 PRESENTED', -40000, '003301'),
      b('BP2', '2026-01-12', 'NIP TRF PV46 DAYO LTD', -55000, ''), b('BP1', '2026-01-15', 'NIP TRF PV45 CHIKA LTD', -55000, ''),
      b('BR2', '2026-01-12', 'CASH DEP RCPT-7789', 30000, 'RCPT-7789'), b('BR1', '2026-01-16', 'CASH DEP RCPT-7788', 30000, 'RCPT-7788'),
      b('BM2', '2026-01-12', 'REMITA RRR110022339999', 45000, ''), b('BM1', '2026-01-17', 'REMITA RRR110022334455', 45000, ''),
    ],
    expect: {
      groups: [['BC1', 'LC1'], ['BC2', 'LC2'], ['BP1', 'LP1'], ['BP2', 'LP2'], ['BR1', 'LR1'], ['BR2', 'LR2'], ['BM1', 'LM1'], ['BM2', 'LM2']]
        .map(([x, y]) => grp([x], [y], 'one-to-one', 'auto', 'The reference identifies the pair')),
      mustNotAutoMatch: [['BC1', 'LC2'], ['BC2', 'LC1'], ['BP1', 'LP2'], ['BP2', 'LP1'], ['BR1', 'LR2'], ['BR2', 'LR1'], ['BM1', 'LM2'], ['BM2', 'LM1']],
    } }),

  base({ id: 'T3-equal-candidates-nothing-to-choose', category: 'Extra T3 ambiguity',
    purpose: 'One receipt and three equal bank credits in the month with nothing to tell them apart',
    book: [b('L1', '2026-01-10', 'Receipt cash', 75000)],
    bank: [b('B1', '2026-01-11', 'CASH DEPOSIT', 75000), b('B2', '2026-01-12', 'CASH DEPOSIT', 75000), b('B3', '2026-01-13', 'CASH DEPOSIT', 75000)],
    expect: { mustNotAutoMatch: [['B1', 'L1'], ['B2', 'L1'], ['B3', 'L1']] } }),

  t4(0), t4(1), t4(3), t4(6),
  t5,

  base({ id: 'T9-net-of-charge-nearest-charge', category: 'Extra T9 net of charge',
    purpose: 'Receipt booked net; bank shows the gross credit and a same-day transfer charge; an SMS charge of the same amount in the month before',
    book: [b('L1', '2026-02-11', 'Receipt No 9901 LG revenue net of charge', 249950, '9901')],
    bank: [
      b('B1', '2026-01-31', 'SMS ALERT CHARGES JAN', -50),
      b('B2', '2026-02-12', 'NIP TRF FROM LG REVENUE 9901', 250000), b('B3', '2026-02-12', 'NIP TRF CHARGE', -50),
    ],
    expect: {
      groups: [grp(['B2', 'B3'], ['L1'], 'net-of-charge', 'confirm', 'Gross credit less the same-day charge equals the receipt')],
      mustNotAutoMatch: [['B1', 'B2', 'L1']],
      open: [open('B1', ['2026-01', '2026-02'], 4, 'SMS charge of January stays a bank charge')],
    } }),

  base({ id: 'T10-partial-settlement-outstanding-balance', category: 'Extra T10 partial settlement',
    purpose: 'PV of N1,000,000; the bank pays N600,000 only. Once the officer links the part payment, N400,000 stays outstanding in Schedule 1',
    book: [b('L1', '2026-01-15', 'PV 9102 Contractor Echo mobilisation', -1000000, '9102')],
    bank: [b('B1', '2026-01-20', 'TRF ECHO LTD PART PAYMENT PV9102', -600000)],
    expect: {
      groups: [grp(['B1'], ['L1'], 'partial', 'confirm', 'Part payment of PV 9102')],
      scheduleTotals: [{ month: '2026-01', schedule: 1, total: 400000, note: 'Unpaid balance of PV 9102' }, { month: '2026-01', schedule: 3, total: 0, note: 'The part payment is not a direct debit' }],
    } }),

  base({ id: 'T13-unmatched-reversals-need-review', category: 'Extra T13 reversals',
    purpose: 'A receipt reversal and a payment reversal in the cashbook with no original in the period',
    book: [b('L1', '2026-01-12', 'Receipt reversal 7031 duplicate posting', -15000, '7031'), b('L2', '2026-01-13', 'Payment reversal PV 7032 cancelled', 12000, '7032')],
    expect: { notInFinalSchedule: ['L1', 'L2'] } }),

  // T17: bank charges posted in the cashbook as negative miscellaneous receipts on the day the bank debits them.
  // The reference numbers differ (receipt number against account number) and the wording shares nothing, so only the
  // amount and date tie them; each pair is the only one of its amount. Reported on live data, 11 Dec 2026.
  base({ id: 'T17a-charges-posted-both-sides', category: 'Extra T17 charges on both sides',
    purpose: 'Account maintenance charge and VAT debited by the bank and posted in the cashbook the same day as misc receipts',
    book: [b('L1', '2026-01-30', 'Receiv Misc Rec 1210155185 Misc Rece Receipt No: FMR', -864288.69), b('L2', '2026-01-30', 'Receiv Misc Rec 1239804535 Misc Rece Receipt No: BANK', -64821.65)],
    bank: [b('B1', '2026-01-30', 'Account Maintenance Charge 1310007068', -864288.69), b('B2', '2026-01-30', 'Value Added Tax', -64821.65)],
    expect: {
      groups: [grp(['B1'], ['L1'], 'one-to-one', 'confirm', 'Maintenance charge in both files, same day'), grp(['B2'], ['L2'], 'one-to-one', 'confirm', 'VAT in both files, same day')],
      scheduleTotals: [{ month: '2026-01', schedule: 1, total: 0, note: 'Nothing unpresented once the charges are paired' }, { month: '2026-01', schedule: 4, total: 0, note: 'No bank charge left out of the cashbook' }],
    } }),
  // T18 a batch linked by amount only: offered at a low score only when no other set of nearby lines adds up the same
  base({ id: 'T18a-batch-by-amount-only', category: 'Extra T18 batch by amount only',
    purpose: 'One bulk bank debit for three payments in the cashbook, three days earlier, with no reference or wording in common',
    book: [b('L1', '2026-03-27', 'PV ADEWALE CONSULTING', -200000), b('L2', '2026-03-27', 'PV OKON STATIONERY', -150000), b('L3', '2026-03-28', 'PV BELLO REPAIRS', -100000)],
    bank: [b('B1', '2026-03-30', 'NIP OUTWARD BULK 3', -450000)],
    expect: { groups: [grp(['B1'], ['L1', 'L2', 'L3'], 'one-to-many', 'confirm', 'The only set of nearby payments that adds up to the bulk debit')] } }),
  base({ id: 'T18b-batch-by-amount-two-ways', category: 'Extra T18 batch by amount only',
    purpose: 'The bulk debit can be made up two ways from the nearby payments, so nothing is offered',
    book: [b('L1', '2026-03-27', 'PV ADEWALE CONSULTING', -200000), b('L2', '2026-03-27', 'PV OKON STATIONERY', -150000), b('L3', '2026-03-28', 'PV BELLO REPAIRS', -100000), b('L4', '2026-03-28', 'PV IBRAHIM SUPPLIES', -300000)],
    bank: [b('B1', '2026-03-30', 'NIP OUTWARD BULK 3', -450000)],
    expect: { open: [open('B1', ['2026-03'], 3, 'Bulk debit stays open: two sets add up to it')] } }),
  base({ id: 'T18c-batch-by-amount-far-apart', category: 'Extra T18 batch by amount only',
    purpose: 'The payments are three weeks before the bulk debit, so the amounts alone are not enough',
    book: [b('L1', '2026-03-05', 'PV ADEWALE CONSULTING', -200000), b('L2', '2026-03-06', 'PV OKON STATIONERY', -150000), b('L3', '2026-03-06', 'PV BELLO REPAIRS', -100000)],
    bank: [b('B1', '2026-03-30', 'NIP OUTWARD BULK 3', -450000)],
    expect: { open: [open('B1', ['2026-03'], 3, 'Bulk debit stays open: the payments are too far away')] } }),
  // Task 5: rules added after the real-data validation of Task 4 (synthetic data only)
  base({ id: 'T24a-bulk-posted-same-month', category: 'Extra T24 Task 5 suggestion rules',
    purpose: 'A settlement credited on 2 Jan is posted to the cashbook in bulk on 22 Jan with no wording in common: offered at the floor as the only lines of the amount in the month',
    bank: [b('B1', '2026-01-02', 'NIP PAYCLIQ SETTL S1 JAN 1', 2551149)],
    book: [b('L1', '2026-01-22', 'Receiv Misc Rec Receipt No: INF 1', 2551149, '1277000001')],
    expect: { groups: [grp(['B1'], ['L1'], 'one-to-one', 'confirm', 'The only lines of this amount in January')] } }),
  base({ id: 'T24b-bulk-posted-next-month', category: 'Extra T24 Task 5 suggestion rules',
    purpose: 'As T24a, but the cashbook line is in the next month and 20 days later: amount alone across months is not enough, nothing is offered',
    bank: [b('B1', '2026-01-15', 'NIP PAYCLIQ SETTL S1 JAN 14', 2551149)],
    book: [b('L1', '2026-02-04', 'Receiv Misc Rec Receipt No: INF 1', 2551149, '1277000001')],
    expect: { open: [open('B1', ['2026-01'], 5, 'Stays open in January')] } }),
  base({ id: 'T24c-identical-duplicate-pairs', category: 'Extra T24 Task 5 suggestion rules',
    purpose: 'Two identical bank debits and two identical cashbook payments five days later: any pairing gives the same result, so both pairs are offered',
    bank: [b('B1', '2026-01-23', 'CONSULTANT SHARE OCT 2025', -45077.70, 'MOT/031A'), b('B2', '2026-01-23', 'CONSULTANT SHARE OCT 2025', -45077.70, 'MOT/031D')],
    book: [b('L1', '2026-01-28', 'Payabl Payments 126 L/S ACCOU', -45077.70, '1276000126'), b('L2', '2026-01-28', 'Payabl Payments 127 STAMP DUT', -45077.70, '1276000127')],
    expect: { groups: [grp(['B1'], ['L1'], 'one-to-one', 'confirm', 'Identical pair'), grp(['B2'], ['L2'], 'one-to-one', 'confirm', 'Identical pair')] } }),
  base({ id: 'T24d-bank-charges-month-batch', category: 'Extra T24 Task 5 suggestion rules',
    purpose: 'Commission and VAT debits on 19 and 23 Jan posted to the cashbook as one entry on 31 Jan (beyond the 7-day window for amount-only batches)',
    bank: [b('B1', '2026-01-19', 'COMM - TRANSFER 029', -50), b('B2', '2026-01-19', 'VAT - TRANSFER 029', -3.75), b('B3', '2026-01-23', 'COMM - TRANSFER 030', -50), b('B4', '2026-01-23', 'VAT - TRANSFER 030', -3.75)],
    book: [b('L1', '2026-01-31', 'Receiv Misc Rec Receipt No: bc', -107.50, '1279000001')],
    expect: { groups: [grp(['B1', 'B2', 'B3', 'B4'], ['L1'], 'many-to-one', 'confirm', 'The month\'s charges add up to the cashbook entry')] } }),
  base({ id: 'T24e-same-month-before-next-month', category: 'Extra T24 Task 5 suggestion rules',
    purpose: 'A 7 Jan credit whose details agree with a 25 Feb receipt but whose own January receipt (22 Jan) is nearer: the January receipt is offered first',
    bank: [b('B1', '2026-01-07', 'NIP PAYCLIQ SETTL S1 JAN 6', 835464), b('B2', '2026-02-24', 'NIP PAYCLIQ SETTL S1 FEB 23', 835464)],
    book: [b('L1', '2026-01-22', 'Receiv Misc Rec Receipt No: INF 5', 835464, '1277000005'), b('L2', '2026-02-25', 'Receiv Misc Rec Receipt No: Settl', 835464, '1279000005')],
    expect: { groups: [grp(['B1'], ['L1'], 'one-to-one', 'confirm', 'January credit to the January receipt'), grp(['B2'], ['L2'], 'one-to-one', 'confirm', 'February credit to the February receipt')] } }),
];
