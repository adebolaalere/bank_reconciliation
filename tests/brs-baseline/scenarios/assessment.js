// Assessment scenarios A1 to K1 from the BRS baseline testing and matching engine assessment (11 December 2026).
// Data and expected outcomes exactly as executed in that assessment. They are converted below into the suite's
// expected-outcome format (groups / open / mustNotAutoMatch / duplicates) without changing their meaning:
//   expect.match [lines, policy]  -> expect.groups (policy auto = may be automatic, confirm = officer must confirm)
//   expect.none [lines]           -> expect.mustNotAutoMatch
//   expect.open [id, month, n]    -> expect.open
//   expect.dup [a, b]             -> expect.duplicates
'use strict';
const b=(id,date,desc,amt,ref)=>({id,date,desc,amt,ref:ref||''});
const A0={bank:b('B00','2026-01-02','TRF FROM TSA OPENING SWEEP',1000,'A0001'),book:b('L00','2026-01-02','Receipt No 0001 TSA opening sweep',1000,'A0001')};
const sc=o=>({...o,bank:[A0.bank,...(o.bank||[])],book:[A0.book,...(o.book||[])]});
const DATA=[
// ---------- A. One-to-one
sc({id:'A1',cat:'A',title:'Exact amount and matching reference',
 book:[b('L1','2026-01-10','PV 4501 Contractor XYZ Ltd',-350000,'4501')],bank:[b('B1','2026-01-12','CHQ PRESENTED',-350000,'4501')],
 expect:{match:[[['B1','L1'],'auto']]}}),
sc({id:'A2',cat:'A',title:'Exact amount, different references, two candidates in the month (crossed order)',
 book:[b('L1','2026-01-03','PV 0101 Supplier Alpha',-50000,'PV-0101'),b('L2','2026-01-04','PV 0102 Supplier Beta',-50000,'PV-0102')],
 bank:[b('B1','2026-01-10','CHQ 000102 BETA ENTERPRISES',-50000,'000102'),b('B2','2026-01-12','CHQ 000101 ALPHA STORES',-50000,'000101')],
 expect:{match:[[['B1','L2'],'confirm'],[['B2','L1'],'confirm']],none:[['B1','L1'],['B2','L2']]}}),
sc({id:'A3',cat:'A',title:'Different transaction dates (bank 9 days after Oracle)',
 book:[b('L1','2026-01-05','Receipt No 7001 LIRS remittance',820000,'7001')],bank:[b('B1','2026-01-14','NIP FROM LIRS RCPT 7001',820000,'S99')],
 expect:{match:[[['B1','L1'],'auto']]}}),
sc({id:'A4',cat:'A',title:'Month-end Oracle posting vs actual bank date (bank 6 Jan, Oracle 31 Jan; bank 29 Jan, Oracle 3 Feb)',
 book:[b('L1','2026-01-31','PV 6001 January diesel supply',-145000,'6001'),b('L2','2026-02-03','Receipt No 6101 MOH remittance',260000,'6101')],
 bank:[b('B1','2026-01-06','NIP TRF DIESEL SUPPLY PV6001',-145000),b('B2','2026-01-29','TRF FROM MOH 6101',260000)],
 expect:{match:[[['B1','L1'],'auto'],[['B2','L2'],'auto']],open:[['B2','2026-01',5]]}}),
sc({id:'A5',cat:'A',title:'Similar descriptions, different amounts',
 book:[b('L1','2026-01-08','PV 5501 Kola Ventures stationery',-99950,'5501')],bank:[b('B1','2026-01-09','TRF TO KOLA VENTURES PV5501',-100000)],
 expect:{none:[['B1','L1']],open:[['L1','2026-01',1],['B1','2026-01',3]]}}),
sc({id:'A6',cat:'A',title:'Identical amounts several times; narration identifies the payer',
 book:[b('L1','2026-01-05','Receipt No 801 Ministry of Health',200000,'801'),b('L2','2026-01-20','Receipt No 802 LIRS',200000,'802'),b('L3','2026-03-02','Receipt No 803 Ministry of Works',200000,'803')],
 bank:[b('B1','2026-01-22','TRF FROM LIRS RCPT 802',200000),b('B2','2026-01-25','TRF FROM MINISTRY OF HEALTH 801',200000),b('B3','2026-02-14','TRF FROM FAAC',200000)],
 expect:{match:[[['B1','L2'],'confirm'],[['B2','L1'],'confirm']],none:[['B3','L3']],open:[['L3','2026-03',2],['B3','2026-03',5]]}}),
// ---------- B. One-to-many
sc({id:'B1',cat:'B',title:'One Oracle payment, several bank debits (salary in 3 batches)',
 book:[b('L1','2026-01-25','PV 9001 January salaries',-6000000,'9001')],
 bank:[b('B1','2026-01-25','NAPS SALARY BATCH 1',-2500000),b('B2','2026-01-26','NAPS SALARY BATCH 2',-2000000),b('B3','2026-01-27','NAPS SALARY BATCH 3',-1500000)],
 expect:{match:[[['B1','B2','B3','L1'],'confirm']]}}),
sc({id:'B2',cat:'B',title:'Several Oracle receipts, one bank lodgement',
 book:[b('L1','2026-01-10','Receipt No 1201 rates',40000,'1201'),b('L2','2026-01-10','Receipt No 1202 rates',35000,'1202'),b('L3','2026-01-11','Receipt No 1203 rates',25000,'1203')],
 bank:[b('B1','2026-01-12','CASH LODGEMENT RCPTS 1201-1203',100000)],
 expect:{match:[[['B1','L1','L2','L3'],'confirm']]}}),
sc({id:'B3',cat:'B',title:'Partial settlement: PV N1,000,000, bank pays N600,000 in Jan, N400,000 in Feb',
 book:[b('L1','2026-01-15','PV 9101 Contractor Delta mobilisation',-1000000,'9101')],
 bank:[b('B1','2026-01-20','TRF DELTA CONSTRUCTION PART PAYMENT',-600000),b('B2','2026-02-10','TRF DELTA CONSTRUCTION BALANCE',-400000)],
 expect:{match:[[['B1','B2','L1'],'confirm']],open:[['L1','2026-01',1]]}}),
sc({id:'B3b',cat:'B',title:'Partial settlement never completed in the period: PV N1,000,000, bank N600,000 only',
 book:[b('L1','2026-01-15','PV 9102 Contractor Echo',-1000000,'9102')],bank:[b('B1','2026-01-20','TRF ECHO LTD PART PAYMENT',-600000)],
 expect:{none:[['B1','L1']],open:[['L1','2026-01',1],['B1','2026-01',3]]}}),
sc({id:'B4',cat:'B',title:'Grouped transactions that balance exactly but are unrelated (coincidental sum)',
 book:[b('L1','2026-02-05','Receipt No 1301 FAAC February allocation',450000,'1301')],
 bank:[b('B1','2026-02-03','POS SETTLEMENT',150000),b('B2','2026-02-11','CASH DEPOSIT TELLER 88',200000),b('B3','2026-02-19','NIP FROM LG REVENUE',100000)],
 expect:{none:[['L1','B1','B2','B3']],open:[['L1','2026-02',2]]}}),
sc({id:'B5',cat:'B',title:'Grouped transactions that do not balance (N900,000 vs N1,000,000)',
 book:[b('L1','2026-01-25','PV 9201 Payroll',-1000000,'9201')],bank:[b('B1','2026-01-25','NAPS PAYROLL B1',-400000),b('B2','2026-01-26','NAPS PAYROLL B2',-500000)],
 expect:{none:[['L1','B1','B2']],open:[['L1','2026-01',1],['B1','2026-01',3],['B2','2026-01',3]]}}),
// ---------- C. References and descriptions
sc({id:'C1',cat:'C',title:'Missing references on both sides, two equal amounts',
 book:[b('L1','2026-01-06','Receipt cash lodgement',150000),b('L2','2026-01-07','Receipt cash lodgement',150000)],
 bank:[b('B1','2026-01-08','CASH DEPOSIT',150000),b('B2','2026-01-09','CASH DEPOSIT',150000)],
 expect:{match:[[['B1','L1'],'confirm'],[['B2','L2'],'confirm']]}}),
sc({id:'C2',cat:'C',title:'Different reference formats (leading zeros, prefixes) decide the pairing',
 book:[b('L1','2026-01-03','Receipt RRR 2604-1111',90000,'RRR26041111'),b('L2','2026-01-04','Receipt RRR 2604-2222',90000,'RRR26042222')],
 bank:[b('B1','2026-01-09','NIP RRR260422220',90000,'0026042222'),b('B2','2026-01-11','NIP RRR260411110',90000,'0026041111')],
 expect:{match:[[['B1','L2'],'auto'],[['B2','L1'],'auto']],none:[['B1','L1'],['B2','L2']]}}),
sc({id:'C3',cat:'C',title:'Abbreviated descriptions (MIN OF HLTH vs Ministry of Health), equal amounts, crossed dates',
 book:[b('L1','2026-01-05','Receipt Ministry of Health subvention',300000),b('L2','2026-01-06','Receipt Lagos Internal Revenue Service',300000)],
 bank:[b('B1','2026-01-15','TRF FRM LIRS',300000),b('B2','2026-01-16','TRF FRM MIN OF HLTH',300000)],
 expect:{match:[[['B1','L2'],'confirm'],[['B2','L1'],'confirm']],none:[['B1','L1'],['B2','L2']]}}),
sc({id:'C4',cat:'C',title:'Similar descriptions, different transactions, same amount, different months',
 book:[b('L1','2026-01-10','PV 3301 Fuel for generator January',-75000,'3301')],bank:[b('B1','2026-04-10','TRF FUEL FOR GENERATOR APRIL',-75000)],
 expect:{none:[['B1','L1']],open:[['L1','2026-03',1]]}}),
// ---------- D. Dates
sc({id:'D1',cat:'D',title:'Same transaction date',book:[b('L1','2026-01-14','Receipt No 401 rates',64000,'401')],bank:[b('B1','2026-01-14','TRF RATES 401',64000)],expect:{match:[[['B1','L1'],'auto']]}}),
sc({id:'D2',cat:'D',title:'Oracle posted mid-month, bank cleared next month (cheque)',book:[b('L1','2026-01-17','PV 402 Printing',-88000,'402')],bank:[b('B1','2026-02-06','CHQ 000402',-88000,'000402')],
 expect:{match:[[['B1','L1'],'auto']],open:[['L1','2026-01',1]]}}),
sc({id:'D3',cat:'D',title:'Unrelated items 6 and 10 months apart with the same amount',
 book:[b('L1','2026-01-10','Receipt No 403 MOH',55000,'403'),b('L2','2026-01-12','PV 404 Repairs',-33000,'404')],
 bank:[b('B1','2026-07-20','TRF FROM LASU',55000),b('B2','2026-11-03','TRF TO ABC REPAIRS NOV',-33000),b('B9','2026-11-30','INTEREST',10)],
 expect:{none:[['B1','L1'],['B2','L2']]}}),
// ---------- E. Carry-forward
sc({id:'E1',cat:'E',title:'Open at Jan end carried to Feb and Mar; one clears in Feb, one stays open, one appears in Mar',bankOpening:10000000,
 book:[b('L1','2026-01-20','PV 501 Cheque supplier A',-120000,'501'),b('L2','2026-01-28','Receipt No 502 LIRS',230000,'502'),b('L3','2026-01-29','PV 503 Cheque supplier C',-45000,'503'),b('L4','2026-02-27','Receipt No 504 MOH',70000,'504'),b('L5','2026-03-02','Receipt No 505',1000,'505')],
 bank:[b('B1','2026-02-04','CHQ 000501',-120000,'000501'),b('B2','2026-03-03','TRF LIRS 502',230000),b('B4','2026-03-06','TRF MOH 504',70000),b('B5','2026-03-02','DEP 505',1000)],
 expect:{match:[[['B1','L1'],'auto'],[['B2','L2'],'auto'],[['B4','L4'],'auto']],open:[['L1','2026-01',1],['L2','2026-01',2],['L3','2026-01',1],['L2','2026-02',2],['L3','2026-02',1],['L4','2026-02',2],['L3','2026-03',1]]}}),
sc({id:'E2',cat:'E',title:'Brought-forward item with two possible clearances (conflict)',bankOpening:10080000,
 bf:[[{id:'F1',date:'2025-12-18',desc:'PV 1999 Supplier payment (b/f)',amt:-80000,schedule:1,side:'book',ref:'1999'}]],
 bank:[b('B1','2026-01-07','NAPS SUPPLIER BATCH',-80000),b('B2','2026-01-21','CHQ 001999 PRESENTED',-80000,'001999')],
 expect:{match:[[['B2','F1'],'confirm']],none:[['B1','F1']]}}),
sc({id:'E3',cat:'E',title:'Brought-forward cheque cleared automatically with no officer step',bankOpening:10080000,
 bf:[[{id:'F1',date:'2025-12-18',desc:'PV 1999 Supplier payment (b/f)',amt:-80000,schedule:1,side:'book',ref:'1999'}]],
 bank:[b('B1','2026-01-07','CHQ 001999 PRESENTED',-80000,'001999')],
 expect:{match:[[['B1','F1'],'confirm']]}}),
sc({id:'E4',cat:'E',title:'Duplicate carry-forward entry loaded twice (manual add / file)',bankOpening:10080000,cashbookOpening:10000000,
 bf:[[{id:'F1',date:'2025-12-18',desc:'PV 1999 Supplier payment (b/f)',amt:-80000,schedule:1,side:'book',ref:'1999'}],Object.assign([{id:'F1x',date:'2025-12-18',desc:'PV 1999 Supplier payment (b/f)',amt:-80000,schedule:1,side:'book',ref:'1999'}])],
 bank:[b('B1','2026-01-25','SMS ALERT',-50)],
 expect:{dup:[['F1','F1x']]}}),
// ---------- F. Safeguards
sc({id:'F5',cat:'F',title:'Several plausible candidates: one receipt, two equal bank credits in the month',
 book:[b('L1','2026-01-10','Receipt No 601 tenement rate',300000,'601')],bank:[b('B1','2026-01-12','TRF FROM LAGOS STATE UNIVERSITY',300000),b('B2','2026-01-15','POS SETTLEMENT',300000)],
 expect:{none:[['B1','L1'],['B2','L1']]}}),
// ---------- Schedule classification probes
sc({id:'K1',cat:'K',title:'Classification of unmatched items of every kind',
 book:[b('L1','2026-01-10','Receipt No 701 remittance',40000,'701'),b('L2','2026-01-11','PV 702 Supplier',-30000,'702'),b('L3','2026-01-12','Receipt reversal 703 duplicate posting',-15000,'703')],
 bank:[b('B1','2026-01-13','SMS ALERT CHARGES',-20),b('B2','2026-01-14','VAT ON COMM',-161),b('B3','2026-01-15','NAPS PAYMENT STAMP DUTY REMITTANCE FIRS',-5000),b('B4','2026-01-16','WHT DEDUCTED AT SOURCE',-2500),b('B5','2026-01-17','INTEREST ON CURRENT ACCT',310),b('B6','2026-01-18','REVERSAL OF SMS CHARGES',20),b('B7','2026-01-19','STAMP DUTY',-50),b('B8','2026-01-20','ACCOUNT MAINTENANCE FEE',-1000)],
 expect:{open:[['L1','2026-01',2],['L2','2026-01',1],['B1','2026-01',4],['B2','2026-01',4],['B3','2026-01',3],['B7','2026-01',4],['B8','2026-01',4],['B5','2026-01',5]]}}),
];
const side=id=>/^B/.test(id)?'bank':'book';
function convert(c){
  const ex=c.expect||{};
  // Brought-forward loads: a repeated load of the same item carries the suffix "-again" (E4 used F1x for it)
  const bfl=(c.bf||[]).map((load,i)=>({ ...(i>0&&load[0].id.endsWith('x')?{suffix:'-again'}:{}),
    items:load.map(it=>({...it,id:it.id.replace(/x$/,'')})) }));
  const dupName=id=>id.endsWith('x')?id.replace(/x$/,'')+'-again':id;
  return {
    id: c.id+'-'+c.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40),
    category: 'Assessment '+c.cat, purpose: c.title,
    cashbookOpening: c.cashbookOpening??10000000, bankOpening: c.bankOpening??10000000, window: 6,
    book: c.book, bank: c.bank, ...(bfl.length?{broughtForward:bfl}:{}),
    expect: {
      groups: [{bank:['B00'],book:['L00'],kind:'one-to-one',policy:'auto',note:'Anchor line'},
        ...(ex.match||[]).map(([ids,policy])=>({bank:ids.filter(x=>side(x)==='bank'),book:ids.filter(x=>side(x)==='book'),kind:ids.length>2?'batch':'one-to-one',policy,note:c.title}))],
      ...(ex.none?{mustNotAutoMatch:ex.none}:{}),
      ...(ex.open?{open:ex.open.map(([id,m,n])=>({id,months:[m],schedule:n,note:''}))}:{}),
      ...(ex.dup?{duplicates:ex.dup.map(([a,b2])=>[dupName(a),dupName(b2)])}:{}),
    },
  };
}
module.exports=DATA.map(convert);
