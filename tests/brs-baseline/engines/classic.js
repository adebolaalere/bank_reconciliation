// Classic engine adapter: the matching engine in index.html exactly as it is today.
// A future hybrid engine gets its own adapter with the same two functions and the same snapshot shape,
// so the two can be compared line for line.
'use strict';
const { runScenario, runFiles } = require('../lib/harness');
module.exports = {
  name: 'classic',
  describe: 'Current matching engine in index.html (reference, amount and date passes, batches, reversals, late pass)',
  runScenario, runFiles,
  // How the classic engine creates each group. It has no "suggested" or "awaiting confirmation" state:
  // every group it makes is final unless an officer undoes it.
  automatic: how => !/^manual/.test(how),
};
