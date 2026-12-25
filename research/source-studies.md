# Source studies

This file records adopted ideas, not copied instructions or code. External pages are treated as technical references only.

## Remotion

Source: https://www.remotion.dev/docs/interpolate

Adopted ideas:

- Animation is a frame function, not an imperative playback side effect.
- Interpolation must declare input and output ranges.
- Extrapolation must be explicit. Motion plans default to clamped ranges so values do not drift outside the intended state.
- Per-segment easing is useful when a single transition contains anticipation, travel, and settle phases.

Rejected as a default:

- Linear interpolation for expressive motion.
- Unbounded extrapolation for scene elements.

## Motion Canvas

Source: https://motioncanvas.io/docs/hierarchy

Adopted ideas:

- A scene is a hierarchy, not a flat list of unrelated drawings.
- Parent-child transforms are first-class because groups often carry the meaning of the transition.
- Reparenting should preserve the absolute visual transform when an element changes ownership between scenes.

## GSAP

Source: https://gsap.com/resources/getting-started/timelines/

Adopted ideas:

- A named timeline is more resilient than independent delays.
- Position parameters are useful for explicit overlaps and handoffs.
- Overlap should be expressed relative to meaningful anchors, not scattered magic numbers.

Adaptation for this skill:

- Use semantic anchors such as `heroFocus`, `contentReady`, `handoffStart`, and `sceneExit`.
- Keep the final renderer frame-deterministic rather than adopting an imperative runtime.

## Rive

Source: https://rive.app/docs/editor/state-machine/state-machine

Adopted ideas:

- Visual states and transitions deserve an explicit graph.
- State transitions can be driven by data, time, or interaction.
- Layers are useful when independent motion channels must coexist without flattening the whole scene.

Adaptation for this skill:

- The scene planner stores semantic states and transition conditions before implementation.

## Web Animations API

Source: https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API

Adopted ideas:

- Keyframes and timing are separate concepts.
- Playback control and timing metadata should remain inspectable.
- Reduced-motion and pause requirements belong in the motion contract.

## Material 3 motion

Source: https://m3.material.io/styles/motion/overview/how-it-works

Adopted ideas:

- A motion scheme is a product-level voice.
- Spatial motion and effect motion should not use the same behavior by default.
- Expressive and standard modes are useful semantic presets, but a component may override the scheme when the story requires it.
- Spring behavior should be parameterized by stiffness, damping, and initial velocity rather than described only as “bouncy”.

## Google: Making Motion Meaningful

Source: https://design.google/library/making-motion-meaningful

Adopted ideas:

- Motion communicates path, focus, resistance, and continuity.
- Symbolic transitions can be clearer than literal animation of every object.
- Designers and engineers need a shared review loop; code is the delivery medium, not the design itself.

## Adobe animation principles

Source: https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html

Adopted ideas:

- Timing and spacing are separate decisions.
- Staging owns the viewer's attention.
- Anticipation prepares a major action.
- Follow-through and overlapping action explain why elements do not stop together.
- Secondary action is allowed only while it supports the primary action.

## Decision

The skill keeps its deterministic Canvas renderer. It adds a planning layer that produces semantic timelines and contracts before rendering. External frameworks are studied for concepts and APIs; no external code is copied into the project without a separate license and compatibility review.

## Open-source repository phase

The repository survey is recorded in [`repository-studies-2026-12.md`](./repository-studies-2026-12.md), with a capability ranking in [`capability-matrix.md`](./capability-matrix.md), a proposed catalog schema in [`catalog-schema.md`](./catalog-schema.md), and provenance decisions in [`license-register.md`](./license-register.md).

The first conclusion is intentionally conservative: `Remocn/remocn` is the strongest reference for agent workflow, component selection, and visual review; `av/remotion-bits` is the clearest reference for searchable example-first catalogs; `opus-motion-library` is the richest source of scene vocabulary and metadata; and Motion Canvas remains the strongest architectural reference for hierarchy and scene ownership. None of these is yet adopted as a runtime dependency. The current renderer stays until a benchmark demonstrates a specific gap.
