# Text motion preset demonstration

## Deliverable

A silent 1280x720 deterministic Motion Graphics test at 30 fps. The video cycles through all twelve text-motion presets in catalog order. The sample phrase remains constant so the viewer can compare the motion; the preset name, role, and granularity update with each section.

## Timing

- 12 sections × 72 frames = 864 frames / 28.8 seconds.
- Each section: 60 frames of the active preset plus a 12-frame crossfade to the next preset.
- Text: `Make ideas move`.
- Transition: the current preset and its label fade out while the next preset and its label fade in.
- Audio: none; this is a renderer verification clip.

## Preset order

1. word-blur-up
2. fade-up-words
3. masked-line-rise
4. character-blur-reveal
5. typewriter
6. tracking-expand
7. scale-pop
8. bounce-text
9. word-slide-up
10. soft-focus-in
11. flicker-in
12. rotate-rise

## Verification points

- Every section calls `drawTextMotion()` from `skill/primitives/text-motion.js`.
- The scene is a pure `render(frame)` function with no wall-clock or random state.
- Names, role, granularity, and progress indicator change at the same section boundary.
- The last section holds to the end of the file without wrapping to the first.
- Export and ffprobe checks confirm 1280x720, 30 fps, 28.8 seconds, H.264 video, and no audio stream.
