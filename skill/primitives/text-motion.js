import { clamp, cubicInOut, cubicOut, expoOut, lerp, spring } from './curves.js';

const RTL = /[\u0590-\u08FF\uFB1D-\uFEFC]/;
const PRESET = Object.freeze({
  'word-blur-up': { label: 'Word-by-word Blur Up', granularity: 'words', role: 'reveal', useFor: ['voiceover emphasis', 'editorial explainer'], avoidFor: ['dense paragraphs', 'rapid factual lists'], duration: [16, 36], curve: 'cubicOut', blur: true },
  'fade-up-words': { label: 'Fade Up Words', granularity: 'words', role: 'reveal', useFor: ['clean editorial entrance'], avoidFor: ['high urgency', 'decorative filler'], duration: [12, 28], curve: 'cubicOut', blur: false },
  'masked-line-rise': { label: 'Masked Line Rise', granularity: 'line', role: 'reveal', useFor: ['titles', 'section headers'], avoidFor: ['multi-line body copy'], duration: [10, 24], curve: 'cubicOut', mask: true },
  'character-blur-reveal': { label: 'Character Blur Reveal', granularity: 'chars', role: 'softness', useFor: ['cinematic title', 'quiet reveal'], avoidFor: ['long Arabic paragraphs', 'small captions'], duration: [20, 42], curve: 'cubicOut', blur: true },
  'typewriter': { label: 'Typewriter', granularity: 'chars', role: 'reveal', useFor: ['literal typed message', 'terminal-like UI'], avoidFor: ['luxury titles', 'long scripts'], duration: [12, 30], curve: 'linear', step: true },
  'tracking-expand': { label: 'Tracking Expand', granularity: 'whole', role: 'softness', useFor: ['brand title', 'luxury title'], avoidFor: ['body copy', 'RTL text without review'], duration: [14, 30], curve: 'cubicInOut', tracking: true },
  'scale-pop': { label: 'Scale Pop', granularity: 'whole', role: 'emphasis', useFor: ['single-word emphasis', 'confirmation'], avoidFor: ['every title', 'long text'], duration: [6, 14], curve: 'spring', overshoot: true },
  'bounce-text': { label: 'Bounce Text', granularity: 'whole', role: 'emphasis', useFor: ['playful impact', 'friendly UI'], avoidFor: ['serious editorial', 'calm narration'], duration: [8, 18], curve: 'spring', overshoot: true },
  'word-slide-up': { label: 'Word Slide Up', granularity: 'words', role: 'urgency', useFor: ['short social caption', 'fast list'], avoidFor: ['slow cinematic reveal'], duration: [8, 20], curve: 'cubicOut', blur: false },
  'soft-focus-in': { label: 'Soft Focus In', granularity: 'whole', role: 'softness', useFor: ['quiet transition', 'premium minimal title'], avoidFor: ['high-energy hook'], duration: [18, 36], curve: 'cubicInOut', blur: true },
  'flicker-in': { label: 'Flicker In', granularity: 'whole', role: 'urgency', useFor: ['digital accent', 'glitch punctuation'], avoidFor: ['readability-critical copy'], duration: [6, 14], curve: 'cubicOut', flicker: true },
  'rotate-rise': { label: 'Rotate and Rise', granularity: 'whole', role: 'reveal', useFor: ['casual kinetic entrance'], avoidFor: ['formal body copy', 'repeated use'], duration: [10, 24], curve: 'cubicOut', rotation: true },
});

export const TEXT_MOTION_PRESETS = PRESET;

const ease = (name, p) => ({ cubicInOut, cubicOut, expoOut, spring })[name]?.(clamp(p)) ?? clamp(p);
const unitsFor = (text, granularity) => {
  if (granularity === 'chars') return Array.from(text).map((value, index) => ({ value, index }));
  if (granularity === 'words') return text.trim().split(/\s+/).filter(Boolean).map((value, index) => ({ value, index }));
  return [{ value: text, index: 0 }];
};

function unitProgress(index, count, frame, start, duration, stagger, curve, step = false) {
  const local = clamp((frame - start - index * stagger) / Math.max(1, duration));
  return step ? (local >= 1 ? 1 : 0) : ease(curve, local);
}

/** Return deterministic per-unit state. No DOM, clock, random, or wall time is used. */
export function textMotionState(name, options = {}) {
  const spec = PRESET[name];
  if (!spec) throw new Error(`Unknown text motion preset: ${name}`);
  const text = String(options.text ?? '');
  const frame = Number(options.frame ?? 0);
  const start = Number(options.start ?? 0);
  const duration = Number(options.duration ?? Math.round((spec.duration[0] + spec.duration[1]) / 2));
  const stagger = Number(options.stagger ?? (spec.granularity === 'chars' ? 1.5 : spec.granularity === 'words' ? 4 : 0));
  const units = unitsFor(text, spec.granularity);
  const span = Math.max(1, duration + Math.max(0, units.length - 1) * stagger);
  const overall = ease(spec.curve === 'spring' ? 'cubicOut' : spec.curve, (frame - start) / span);
  const state = units.map(unit => {
    const p = unitProgress(unit.index, units.length, frame, start, duration, stagger, spec.curve === 'spring' ? 'cubicOut' : spec.curve, spec.step);
    const flicker = spec.flicker && p < 1 ? 0.25 + 0.75 * ((Math.sin((frame - start) * 1.7 + unit.index * 2.3) + 1) / 2) : 1;
    const settled = p >= 1;
    const positionY = spec.mask ? 28 * (1 - p) : spec.granularity === 'chars' ? 5 * (1 - p) : spec.granularity === 'words' ? 28 * (1 - p) : 0;
    return {
      index: unit.index,
      text: unit.value,
      progress: p,
      alpha: p * flicker,
      x: 0,
      y: positionY,
      blur: spec.blur ? (spec.granularity === 'whole' ? 15 : 10) * (1 - p) : 0,
      scale: name === 'scale-pop' ? lerp(.65, 1, spring(p, 5, 10)) : name === 'bounce-text' ? lerp(.92, 1, spring(p, 4.5, 12)) : 1,
      rotation: spec.rotation ? lerp(-12, 0, p) : 0,
      tracking: spec.tracking ? lerp(.45, -.04, cubicInOut(p)) : 0,
      clip: Boolean(spec.mask),
      settled,
    };
  });
  return { name, text, role: spec.role, granularity: spec.granularity, frame, start, duration, stagger, overallProgress: overall, units: state, direction: options.rtl || RTL.test(text) ? 'rtl' : 'ltr' };
}

/** Draw one preset with Canvas 2D. Layout is centered and direction-aware. */
export function drawTextMotion(ctx, options = {}) {
  const state = textMotionState(options.preset ?? 'word-blur-up', options);
  const x = Number(options.x ?? ctx.canvas.width / 2);
  const y = Number(options.y ?? ctx.canvas.height / 2);
  const lineHeight = Number(options.lineHeight ?? parseFloat(ctx.font.match(/\d+(?:\.\d+)?/)?.[0] ?? 32) * 1.25);
  const widths = state.units.map(unit => ctx.measureText(unit.text).width);
  const gap = ctx.measureText(' ').width;
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, widths.length - 1);
  let cursor = x - total / 2;
  state.units.forEach((unit, index) => {
    const width = widths[index];
    ctx.save();
    ctx.globalAlpha *= clamp(unit.alpha);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = state.direction;
    if (unit.blur > .1) ctx.filter = `blur(${unit.blur}px)`;
    ctx.translate(cursor + width / 2, y + unit.y);
    ctx.rotate(unit.rotation * Math.PI / 180);
    ctx.scale(unit.scale, unit.scale);
    if (unit.clip) { ctx.beginPath(); ctx.rect(-width / 2, -lineHeight / 2, width, lineHeight); ctx.clip(); }
    if (unit.tracking && Math.abs(unit.tracking) > .001) {
      const fontSize = parseFloat(ctx.font.match(/\d+(?:\.\d+)?/)?.[0] ?? 32);
      const chars = Array.from(unit.text);
      const charWidths = chars.map(char => ctx.measureText(char).width);
      let charX = -((charWidths.reduce((sum, value) => sum + value, 0) + (chars.length - 1) * unit.tracking * fontSize) / 2);
      for (let charIndex = 0; charIndex < chars.length; charIndex++) {
        ctx.fillText(chars[charIndex], charX + charWidths[charIndex] / 2, 0);
        charX += charWidths[charIndex] + unit.tracking * fontSize;
      }
    } else ctx.fillText(unit.text, 0, 0);
    ctx.restore();
    cursor += width + gap;
  });
  return state;
}

/** Produce the visual explanation consumed by scripts/annotate.py. */
export function textMotionBoardKeys(name, options = {}) {
  const spec = PRESET[name];
  if (!spec) throw new Error(`Unknown text motion preset: ${name}`);
  const x = Number(options.x ?? 100), y = Number(options.y ?? 100);
  const width = Number(options.width ?? 600), height = Number(options.height ?? 120);
  const labels = {
    enter: `${spec.label}: ${spec.granularity}-level entrance`,
    move: spec.blur ? 'Position, opacity and blur resolve together' : 'Motion resolves to the final readable position',
    text: `Role: ${spec.role}. Use for: ${spec.useFor.join(', ')}`,
    note: `Avoid: ${spec.avoidFor.join(', ')}`,
  };
  const keys = [{ type: 'text', text: labels.text, box: [x, y, width, height] }];
  if (spec.granularity !== 'whole') keys.push({ type: 'move', text: labels.move, arrow: [x + width * .15, y + height * 1.35, x + width * .38, y + height * 1.05], curve: 12 });
  if (spec.rotation || spec.overshoot) keys.push({ type: 'enter', text: labels.enter, arrow: [x + width * .65, y + height * 1.4, x + width * .65, y + height * 1.05], curve: -10 });
  keys.push({ type: 'note', text: labels.note, box: [x, y + height * 1.7, width, height * .7] });
  return keys;
}

export function textMotionPreset(name) {
  const spec = PRESET[name];
  if (!spec) throw new Error(`Unknown text motion preset: ${name}`);
  return Object.freeze({ name, ...spec });
}
