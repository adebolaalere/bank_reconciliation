// Hybrid engine adapter: the matching engine in index.html from rules version 6 (scored candidates, suggestions the
// officer confirms, classification of unmatched lines). Same functions and snapshot shape as the classic adapter;
// the harness adds the review state (suggestions, unclassified items, status) because the app exposes BRSAPI.
'use strict';
const { runScenario, runFiles } = require('../lib/harness');
module.exports = {
  name: 'hybrid',
  describe: 'Hybrid engine in index.html: scored candidates, automatic only when unique and high-confidence, everything else suggested to the officer; unmatched lines classified before they enter the schedules',
  runScenario, runFiles,
  // Groups the engine made by itself. "confirmed" groups are suggestions the officer confirmed; "manual" the officer's own.
  automatic: how => !/^(manual|confirmed)/.test(how),
};
