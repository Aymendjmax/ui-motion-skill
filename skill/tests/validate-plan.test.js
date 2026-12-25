import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {validatePlan} from '../validators/validate-plan.js';

const valid = {
  project: 'test',
  fps: 30,
  message_map: {promise: 'A clear promise', audience: 'viewers', action: 'continue'},
  attention: [{from: 0, through: 20, primary: 'hero'}],
  continuity: [],
  timeline: {fps: 30, tracks: [{id: 'hero', role: 'reveal', curve: 'cubicOut', from: 0, to: 20}]}
};

assert.equal(validatePlan({}).ok, false, 'empty plans must fail');
assert.equal(validatePlan(valid).ok, true, 'a complete minimal plan should pass');
assert.equal(validatePlan({...valid, attention: [
  {from: 0, through: 20, primary: 'a'},
  {from: 10, through: 30, primary: 'b'}
]}).ok, false, 'overlapping attention windows must fail');

const cli = spawnSync(process.execPath, ['skill/validators/validate-plan.js', 'skill/planning/example-plan.yaml'], {encoding: 'utf8'});
assert.equal(cli.status, 0, `example plan CLI failed: ${cli.stderr}`);
assert.match(cli.stdout, /"ok": true/);

console.log('validate-plan tests passed');
