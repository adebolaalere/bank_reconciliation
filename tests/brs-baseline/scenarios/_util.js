// Helpers for writing scenarios. Amounts are in naira: bank credit +, bank debit -, cash book receipt +, cash book payment -.
'use strict';
const b = (id, date, desc, amt, ref) => ({ id, date, desc, amt, ref: ref || '' });
// One matching line on 2 January in both files, so both files cover the same months
// (the app leaves out lines dated before the other file starts).
const anchor = {
  bank: b('B00', '2026-01-02', 'TRF FROM TSA OPENING SWEEP 0001', 1000, 'A0001'),
  book: b('L00', '2026-01-02', 'Receipt No 0001 TSA opening sweep', 1000, 'A0001'),
  group: { bank: ['B00'], book: ['L00'], kind: 'one-to-one', policy: 'auto', note: 'Anchor line present in every scenario' },
};
// Expected outcome for one group of lines that belong together
//   kind:   one-to-one | many-to-one (several cash book lines, one bank line) | one-to-many | reversal | net-of-charge | brought-forward
//   policy: auto    = a hybrid engine may match it without asking (high confidence, unique)
//           confirm = a hybrid engine must ask the Reconciliation Officer
const grp = (bank, book, kind, policy, note) => ({ bank, book, kind, policy, note });
// Expected open item at a month end, with its schedule (1 Unpresented, 2 Uncredited, 3 Direct Debits, 4 Bank Charges, 5 Direct Credits)
const open = (id, months, schedule, note) => ({ id, months, schedule, note });
const base = sc => ({ cashbookOpening: 10000000, bankOpening: 10000000, window: 6, ...sc,
  bank: [anchor.bank, ...(sc.bank || [])], book: [anchor.book, ...(sc.book || [])],
  expect: { ...sc.expect, groups: [anchor.group, ...((sc.expect || {}).groups || [])] } });
module.exports = { b, grp, open, base };
