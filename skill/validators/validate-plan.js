/** Validate a semantic motion plan before it reaches the renderer.
 * The validator is intentionally pure and deterministic.
 */

const issue = (path, message, severity = 'error') => ({path, message, severity});

function orderedTrack(track) {
  return Number.isFinite(track.from) && Number.isFinite(track.to) && track.from <= track.to;
}

export function validateAttention(windows = []) {
  const issues = [];
  windows.forEach((w, i) => {
    const path = `attention[${i}]`;
    if (!w.primary) issues.push(issue(path, 'Every attention window needs one primary focus.'));
    if (!(Number.isFinite(w.from) && Number.isFinite(w.through) && w.from < w.through)) {
      issues.push(issue(path, 'Attention window must have an ordered frame range.'));
    }
    if (w.primary && w.forbidden_motion?.includes(w.primary)) {
      issues.push(issue(path, 'Primary focus cannot be listed as forbidden motion.'));
    }
  });
  return issues;
}

export function validateContinuity(objects = []) {
  const issues = [];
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

export function validateTimeline(timeline = {}) {
  const issues = [];
  const tracks = timeline.tracks || [];
  tracks.forEach((track, i) => {
    const path = `timeline.tracks[${i}]`;
    if (!track.id) issues.push(issue(path, 'Track needs an id.'));
    if (!track.role) issues.push(issue(path, 'Track needs a motion role.'));
    if (!orderedTrack(track)) issues.push(issue(path, 'Track range must be finite and ordered.'));
    if (track.focus_from != null && track.focus_to != null && track.focus_from > track.focus_to) {
      issues.push(issue(path, 'Focus range must be ordered.'));
    }
    if (track.inherited_from && !track.handoff) {
      issues.push(issue(path, 'Inherited tracks must declare a handoff.'));
    }
  });
  return issues;
}

export function validateMotionRoles(tracks = []) {
  const issues = [];
  tracks.forEach((track, i) => {
    const path = `tracks[${i}]`;
    if (!track.role) issues.push(issue(path, 'Animated tracks must declare a role.'));
    if (!track.curve) issues.push(issue(path, 'Animated tracks must declare a curve.'));
    if (track.effectOvershoot) issues.push(issue(path, 'Effect properties cannot overshoot by default.'));
  });
  return issues;
}

export function validatePlan(plan) {
  const issues = [
    ...validateAttention(plan.attention),
    ...validateContinuity(plan.continuity),
    ...validateTimeline(plan.timeline),
    ...validateMotionRoles(plan.timeline?.tracks),
  ];
  return {ok: issues.every(item => item.severity !== 'error'), issues};
}
