/** Validate a semantic motion plan before it reaches the renderer.
 * The validator is deterministic, strict about required structure, and usable
 * both as an imported module and as a command-line tool.
 */
import fs from 'node:fs';

const issue = (path, message, severity = 'error') => ({path, message, severity});
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isFiniteNumber = value => Number.isFinite(value);

function orderedTrack(track) {
  return isFiniteNumber(track.from) && isFiniteNumber(track.to) && track.from <= track.to;
}

function scalar(value) {
  const text = value.trim();
  if (!text) return {};
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) return text.slice(1, -1);
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (text === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  if (text.startsWith('[') && text.endsWith(']')) {
    return text.slice(1, -1).split(',').map(item => item.trim()).filter(Boolean).map(scalar);
  }
  return text;
}

// Deliberately small YAML reader for the plan schema: mappings, lists, scalars,
// inline arrays, and comments. Full YAML features are not needed for plans.
function parsePlanYaml(text) {
  const root = {};
  const stack = [{indent: -1, value: root}];
  const lines = text.split(/\r?\n/).map((raw, index) => ({raw, index: index + 1}));
  for (const {raw, index} of lines) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const indent = raw.match(/^\s*/)[0].length;
    const line = raw.trim();
    while (stack.length > 1 && indent <= stack.at(-1).indent) stack.pop();
    const parent = stack.at(-1).value;
    if (line.startsWith('- ')) {
      if (!Array.isArray(parent)) throw new Error(`Unsupported YAML list at line ${index}`);
      const body = line.slice(2).trim();
      if (body.includes(':')) {
        const item = {};
        parent.push(item);
        const [key, ...rest] = body.split(':');
        item[key.trim()] = scalar(rest.join(':'));
        stack.push({indent, value: item});
      } else parent.push(scalar(body));
      continue;
    }
    const separator = line.indexOf(':');
    if (separator < 1 || !isObject(parent)) throw new Error(`Unsupported YAML mapping at line ${index}`);
    const key = line.slice(0, separator).trim();
    const remainder = line.slice(separator + 1).trim();
    if (remainder) parent[key] = scalar(remainder);
    else {
      const next = lines.find(candidate => candidate.index > index && candidate.raw.trim() && !candidate.raw.trim().startsWith('#'));
      const nextIsList = next && next.raw.match(/^\s*/)[0].length > indent && next.raw.trim().startsWith('- ');
      parent[key] = nextIsList ? [] : {};
      stack.push({indent, value: parent[key]});
    }
  }
  return root;
}

export function parsePlanFile(filename) {
  const text = fs.readFileSync(filename, 'utf8');
  if (/\.json$/i.test(filename)) return JSON.parse(text);
  return parsePlanYaml(text);
}

export function validateAttention(windows) {
  const issues = [];
  if (!Array.isArray(windows) || windows.length === 0) {
    issues.push(issue('attention', 'A plan needs at least one attention window.'));
    return issues;
  }
  windows.forEach((w, i) => {
    const path = `attention[${i}]`;
    if (!isObject(w)) { issues.push(issue(path, 'Attention window must be an object.')); return; }
    if (!w.primary) issues.push(issue(path, 'Every attention window needs one primary focus.'));
    if (!(isFiniteNumber(w.from) && isFiniteNumber(w.through) && w.from < w.through)) {
      issues.push(issue(path, 'Attention window must have an ordered frame range.'));
    }
    if (w.primary && Array.isArray(w.forbidden_motion) && w.forbidden_motion.includes(w.primary)) {
      issues.push(issue(path, 'Primary focus cannot be listed as forbidden motion.'));
    }
    if (i > 0) {
      const previous = windows[i - 1];
      if (isFiniteNumber(previous.through) && isFiniteNumber(w.from) && w.from < previous.through && !w.designed_transition) {
        issues.push(issue(path, 'Attention windows overlap without designed_transition: true.'));
      }
      if (isFiniteNumber(previous.through) && isFiniteNumber(w.from) && w.from < previous.from) {
        issues.push(issue(path, 'Attention windows must be ordered by from frame.'));
      }
    }
  });
  return issues;
}

export function validateContinuity(objects) {
  const issues = [];
  if (objects == null) return [issue('continuity', 'A plan must declare continuity as an array.')];
  if (!Array.isArray(objects)) return [issue('continuity', 'Continuity must be an array.')];
  objects.forEach((object, i) => {
    const path = `continuity[${i}]`;
    if (!object.id) issues.push(issue(path, 'Continuity object needs an id.'));
    if (!object.semantic_identity) issues.push(issue(path, 'Continuity object needs a semantic identity.'));
    if (object.handoff) {
      const inherited = ['preserve_position', 'preserve_direction', 'preserve_velocity', 'preserve_color', 'preserve_scale_relationship']
        .some(key => object.handoff[key] === true);
      if (!inherited) issues.push(issue(path, 'A handoff must preserve at least one visual property.'));
    }
  });
  return issues;
}

export function validateTimeline(timeline) {
  const issues = [];
  if (!isObject(timeline)) return [issue('timeline', 'A plan must declare a timeline object.')];
  if (!isFiniteNumber(timeline.fps) || timeline.fps <= 0) issues.push(issue('timeline.fps', 'Timeline fps must be a positive number.'));
  if (!Array.isArray(timeline.tracks) || timeline.tracks.length === 0) {
    issues.push(issue('timeline.tracks', 'A plan needs at least one timeline track.'));
    return issues;
  }
  timeline.tracks.forEach((track, i) => {
    const path = `timeline.tracks[${i}]`;
    if (!track.id) issues.push(issue(path, 'Track needs an id.'));
    if (!track.role) issues.push(issue(path, 'Track needs a motion role.'));
    if (!orderedTrack(track)) issues.push(issue(path, 'Track range must be finite and ordered.'));
    if (track.focus_from != null && track.focus_to != null && track.focus_from > track.focus_to) {
      issues.push(issue(path, 'Focus range must be ordered.'));
    }
    if (track.inherited_from && !track.handoff) issues.push(issue(path, 'Inherited tracks must declare a handoff.'));
  });
  return issues;
}

export function validateMotionRoles(tracks) {
  const issues = [];
  if (!Array.isArray(tracks)) return [issue('timeline.tracks', 'Motion roles require timeline tracks.')];
  tracks.forEach((track, i) => {
    const path = `timeline.tracks[${i}]`;
    if (!track.role) issues.push(issue(path, 'Animated tracks must declare a role.'));
    if (!track.curve) issues.push(issue(path, 'Animated tracks must declare a curve.'));
    if (track.effectOvershoot) issues.push(issue(path, 'Effect properties cannot overshoot by default.'));
  });
  return issues;
}

export function validatePlan(plan) {
  const issues = [];
  if (!isObject(plan)) return {ok: false, issues: [issue('plan', 'Plan must be an object.')]};
  if (!plan.project) issues.push(issue('project', 'Plan needs a project name.'));
  if (!isFiniteNumber(plan.fps) || plan.fps <= 0) issues.push(issue('fps', 'Plan fps must be a positive number.'));
  if (!isObject(plan.message_map)) issues.push(issue('message_map', 'Plan needs a message_map object.'));
  else for (const key of ['promise', 'audience', 'action']) if (!plan.message_map[key]) issues.push(issue(`message_map.${key}`, `Message map needs ${key}.`));
  issues.push(...validateAttention(plan.attention));
  issues.push(...validateContinuity(plan.continuity));
  issues.push(...validateTimeline(plan.timeline));
  issues.push(...validateMotionRoles(plan.timeline?.tracks));
  return {ok: issues.every(item => item.severity !== 'error'), issues};
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const filename = process.argv[2];
  if (!filename) {
    console.error('Usage: node skill/validators/validate-plan.js <plan.json|plan.yaml>');
    process.exit(2);
  }
  try {
    const result = validatePlan(parsePlanFile(filename));
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  } catch (error) {
    console.error(`Could not parse plan: ${error.message}`);
    process.exit(2);
  }
}
