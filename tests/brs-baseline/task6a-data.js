// Task 6 and 6A synthetic dataset (no real records): one account, Jan to Mar 2026. Amounts in naira; bank credit +, bank debit -,
// cash book receipt +, cash book payment -. Every line has a label; TRUTH says how each should end up.
'use strict';
const OB = 1000000; // both opening balances
// [label, date, narration, reference, amount]
const BANK = [
  ['b01', '2026-01-05', 'TRF FROM IRS REVENUE RECEIPT 1001', 'R1001', 250000],
  ['b02', '2026-01-10', 'CHQ 5001 CLEARED CONTRACTOR PAYMENT', '5001', -120000],
  ['b03', '2026-01-15', 'POS COLLECTION SETTLEMENT', 'POS', 50000],
  ['b04', '2026-01-15', 'POS COLLECTION SETTLEMENT', 'POS', 50000],
  ['b05', '2026-01-17', 'NIP TRF OUTWARD 88XY', 'XY88', -80000],
  ['b06', '2026-01-18', 'REFUND FROM SUPPLIER', 'RF18', 70000],
  ['b07', '2026-01-19', 'ERRONEOUS DEBIT BY BANK', 'ER19', -5000],
  ['b08', '2026-01-21', 'BULK LODGEMENT RECEIPTS 1010 1011 1012', 'BL21', 100000],
  ['b09', '2026-01-22', 'PV 88 PART PAYMENT', 'PV88', -150000],
  ['b10', '2026-01-23', 'PV 88 BALANCE PAYMENT', 'PV88', -50000],
  ['b11', '2026-01-25', 'SMS ALERT CHARGES JAN', '', -50],
  ['b12', '2026-01-25', 'COMM ON TRANSFER', '', -250],
  ['b13', '2026-01-28', 'TRF FROM FAAC ALLOCATION', 'FA28', 75000],
  ['b14', '2026-01-29', 'NIP TRF TO VENDOR LEVY REMIT', 'NV29', -40000],
  ['b15', '2026-02-02', 'CASH DEPOSIT RECEIPT 1050', 'R1050', 60000],
  ['b16', '2026-02-03', 'CHQ 5077 CLEARED PV 77', '5077', -90000],
  ['b17', '2026-02-10', 'TRF FROM IRS REVENUE RECEIPT 1101', 'R1101', 310000],
  ['b18', '2026-02-14', 'SMS ALERT CHARGES FEB', '', -100],
  ['b19', '2026-02-14', 'COMM ON TRANSFERS FEB', '', -400],
  ['b20', '2026-02-20', 'CHQ 5102 CLEARED SUPPLIES', '5102', -45500.5],
  ['b21', '2026-03-04', 'TRF FROM IRS REVENUE RECEIPT 1201', 'R1201', 222222.22],
  ['b22', '2026-03-12', 'CHQ 5150 CLEARED MAINTENANCE', '5150', -33333.33],
  ['b23', '2026-03-20', 'TRF FROM FAAC ALLOCATION MAR', 'FA20', 12000],
  ['b24', '2026-03-27', 'TRF FROM UNIDENTIFIED PAYER', 'UP27', 4100],
];
const BOOK = [
  ['l01', '2026-01-04', 'Receiv Receipts 1136000101 Receipts Receipt No: 1001 IRS revenue', '1136000101', 250000],
  ['l02', '2026-01-08', 'Payabl Payments 1136500101 Payments PV 5001 contractor', '1136500101', -120000],
  ['l03', '2026-01-12', 'Receiv Receipts 1136000120 Receipts Receipt No: 1020 rates', '1136000120', 33000],
  ['l04', '2026-01-13', 'Receiv Receipts 1136000120 Receipts Receipt No: 1020 rates REVERSAL', '1136000121', -33000],
  ['l05', '2026-01-14', 'Receiv Receipts 1136000130 Receipts Receipt No: 1030 POS', '1136000130', 50000],
  ['l06', '2026-01-14', 'Receiv Receipts 1136000131 Receipts Receipt No: 1031 POS', '1136000131', 50000],
  ['l07', '2026-01-16', 'Payabl Payments 1136500170 Payments PV 7001 consultancy', '1136500170', -80000],
  ['l08', '2026-01-18', 'Payabl Payments 1136500180 Payments PV 7002 supplier refund', '1136500180', -70000],
  ['l09', '2026-01-20', 'Receiv Receipts 1136000140 Receipts Receipt No: 1010', '1136000140', 30000],
  ['l10', '2026-01-20', 'Receiv Receipts 1136000141 Receipts Receipt No: 1011', '1136000141', 45000],
  ['l11', '2026-01-20', 'Receiv Receipts 1136000142 Receipts Receipt No: 1012', '1136000142', 25000],
  ['l12', '2026-01-21', 'Payabl Payments 1136500188 Payments PV 88 works', '1136500188', -200000],
  ['l13', '2026-01-27', 'Receiv Receipts 1136000199 Receipts Receipt No: 1099 fees', '1136000199', 12345.67],
  ['l14', '2026-01-30', 'Payabl Payments 1136500177 Payments PV 77 contractor', '1136500177', -90000],
  ['l15', '2026-01-31', 'Receiv Receipts 1136000150 Receipts Receipt No: 1050 cash', '1136000150', 60000],
  ['l16', '2026-02-09', 'Receiv Receipts 1136000201 Receipts Receipt No: 1101 IRS revenue', '1136000201', 310000],
  ['l17', '2026-02-18', 'Payabl Payments 1136500202 Payments PV 5102 supplies', '1136500202', -45500.5],
  ['l18', '2026-02-27', 'Payabl Payments 1136500203 Payments Bank charges February', '1136500203', -500],
  ['l19', '2026-02-27', 'Payabl Payments 1136500204 Payments PV 5170 stationery', '1136500204', -18750],
  ['l20', '2026-03-03', 'Receiv Receipts 1136000301 Receipts Receipt No: 1201 IRS revenue', '1136000301', 222222.22],
  ['l21', '2026-03-10', 'Payabl Payments 1136500301 Payments PV 5150 maintenance', '1136500301', -33333.33],
  ['l22', '2026-03-30', 'Receiv Receipts 1136000302 Receipts Receipt No: 1299 late lodgement', '1136000302', 4100],
];
// Groups that belong together (the officer confirms these and nothing else)
const GROUPS = [
  ['b01', 'l01'], ['b02', 'l02'], ['b03', 'l05'], ['b04', 'l06'], ['l03', 'l04'], ['b05', 'l07'],
  ['b08', 'l09', 'l10', 'l11'], ['b09', 'b10', 'l12'], ['b15', 'l15'], ['b16', 'l14'], ['b17', 'l16'],
  ['b20', 'l17'], ['b18', 'b19', 'l18'], ['b21', 'l20'], ['b22', 'l21'],
];
// Treatment of each line that stays open: schedule number or 'err'
const CLS = { b06: 5, l08: 1, b07: 'err', b11: 4, b12: 4, b13: 5, b14: 3, l13: 2, l19: 1, b23: 5, l22: 2, b24: 5 };
module.exports = { OB, BANK, BOOK, GROUPS, CLS };
