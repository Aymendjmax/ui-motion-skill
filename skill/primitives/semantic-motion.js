/** Semantic motion contracts.
 * Choose a role before choosing a curve. These are policy defaults for scene plans,
 * not automatic permission to animate every property.
 */

export const MOTION_ROLES = Object.freeze({
  reveal: {
    curves: ['expoOut', 'quintOut', 'cubicOut'],
    frames: [8, 16],
    overshoot: false,
    effectOvershoot: false,
    velocity: 'early-peak-long-tail',
  },
  emphasis: {
    curves: ['expoOut', 'spring'],
    frames: [4, 12],
    overshoot: 'small',
    effectOvershoot: false,
    velocity: 'early-peak-short-tail',
  },
  confirmation: {
    curves: ['cubicOut', 'spring'],
    frames: [5, 10],
    overshoot: 'minimal',
    effectOvershoot: false,
    velocity: 'local-response',
  },
  weight: {
    curves: ['cubicInOut', 'quartInOut', 'spring'],
    frames: [12, 24],
    overshoot: 'controlled',
    effectOvershoot: false,
    velocity: 'slow-start-slow-settle',
  },
  urgency: {
    curves: ['expoOut', 'cubicIn'],
    frames: [3, 10],
    overshoot: false,
    effectOvershoot: false,
    velocity: 'sharp-peak',
  },
  softness: {
    curves: ['cubicInOut', 'quartInOut'],
    frames: [14, 30],
    overshoot: false,
    effectOvershoot: false,
    velocity: 'low-energy',
  },
  continuity: {
    curves: ['cubicInOut', 'quartInOut', 'monoSpline'],
    frames: [8, 20],
    overshoot: 'inherited-only',
    effectOvershoot: false,
    velocity: 'inherit-direction-and-speed',
  },
  transformation: {
    curves: ['cubicInOut', 'squeezeSnap', 'monoSpline'],
    frames: [12, 24],
    overshoot: 'controlled',
    effectOvershoot: false,
    velocity: 'coordinated-properties',
  },
  interaction: {
    curves: ['cubicOut', 'spring'],
    frames: [4, 12],
    overshoot: 'component-dependent',
    effectOvershoot: false,
    velocity: 'immediate-reversible',
  },
  exit: {
    curves: ['cubicIn', 'expoOut'],
    frames: [5, 12],
    overshoot: false,
    effectOvershoot: false,
    velocity: 'late-peak',
  },
  breathing: {
    curves: ['linear', 'cubicInOut'],
    frames: [12, 60],
    overshoot: false,
    effectOvershoot: false,
    velocity: 'near-still',
  },
});

export function motionRole(name) {
  const role = MOTION_ROLES[name];
  if (!role) throw new Error(`Unknown motion role: ${name}`);
  return role;
}

export function roleAllows({ role, curve, property = 'position', overshoot = false }) {
  const spec = motionRole(role);
  if (!spec.curves.includes(curve)) return false;
  if (overshoot && property !== 'position' && property !== 'scale' && property !== 'rotation') {
    return false;
  }
  if (overshoot && spec.overshoot === false) return false;
  if (overshoot && spec.overshoot === 'inherited-only' && role !== 'continuity') return false;
  return true;
}
