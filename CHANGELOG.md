# Changelog

## Decision-system foundation

Added a client collaboration protocol with approval gates, plain-language review vocabulary, and revision routing.

Added message mapping and candidate-scene selection so the AI must justify why a scene exists and what it hands to the next beat.

Added attention windows with one primary focus, secondary support, forbidden motion, and explicit handoff targets.

Added continuity contracts for semantic objects that persist or change roles between scenes.

Added semantic timelines with named anchors instead of unrelated delays.

Added motion roles that separate reveal, emphasis, confirmation, weight, urgency, softness, continuity, transformation, interaction, exit, and breathing.

Added a pure validation module for attention, continuity, timeline, and motion-role contracts.

Added source studies and an adoption log covering Remotion, Motion Canvas, GSAP, Rive, Web Animations, Material motion, Google motion guidance, and animation principles.

Added a benchmark based on the two supplied reference videos. It evaluates decisions and continuity without copying their identity or coordinates.

Updated the main skill flow so planning and validation are required before scene implementation.

## Deferred by design

The project does not yet replace the Canvas renderer, import third-party runtime code, or claim that the benchmark has passed. Those changes require a later implementation pass and visual renders.
