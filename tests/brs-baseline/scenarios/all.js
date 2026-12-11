// Every scenario in the suite, by set:
//   original    S01-S10, the baseline scenarios (unchanged)
//   assessment  A1-K1, the 25 scenarios executed in the assessment of 11 December 2026
//   extra       T2-T13, further cases recommended by the assessment
'use strict';
const tag = (set, list) => list.map(s => ({ ...s, set }));
module.exports = [
  ...tag('original', require('./index')),
  ...tag('assessment', require('./assessment')),
  ...tag('extra', require('./extra')),
];
