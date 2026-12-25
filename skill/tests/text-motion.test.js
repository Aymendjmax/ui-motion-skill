import assert from 'node:assert/strict';
import { TEXT_MOTION_PRESETS, textMotionBoardKeys, textMotionState } from '../primitives/text-motion.js';

const names = Object.keys(TEXT_MOTION_PRESETS);
assert.equal(names.length, 12);
for (const name of names) {
  const a = textMotionState(name, { text: 'Move ideas', frame: 12, start: 0, duration: 18 });
  const b = textMotionState(name, { text: 'Move ideas', frame: 12, start: 0, duration: 18 });
  assert.deepEqual(a, b, `${name} must be deterministic`);
  assert.ok(a.units.length > 0, `${name} must expose units`);
  assert.ok(a.units.every(unit => Number.isFinite(unit.alpha) && Number.isFinite(unit.blur)), `${name} state must be numeric`);
  assert.ok(textMotionBoardKeys(name).length >= 2, `${name} must explain itself on a board`);
}
const rtl = textMotionState('word-blur-up', { text: '\u0645\u0631\u062d\u0628\u0627 \u0628\u0627\u0644\u0639\u0627\u0644\u0645', frame: 10 });
assert.equal(rtl.direction, 'rtl');
assert.equal(textMotionState('typewriter', { text: 'ABC', frame: 0 }).units.filter(x => x.alpha > 0).length, 0);
assert.equal(textMotionState('typewriter', { text: 'ABC', frame: 100 }).units.filter(x => x.alpha > 0).length, 3);
assert.throws(() => textMotionState('not-a-preset'), /Unknown text motion preset/);
console.log(`text-motion tests passed (${names.length} presets)`);
