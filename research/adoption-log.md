# Adoption log

## Adopted now

- Frame-deterministic interpolation and explicit clamping from Remotion's interpolation model.
- Hierarchical scene ownership and transform continuity from Motion Canvas.
- Named timeline anchors and explicit overlaps from GSAP timelines.
- State and transition graphs from Rive state machines.
- Separate keyframe and timing concepts from the Web Animations API.
- Product-level motion schemes and spatial/effect separation from Material 3.
- Timing, spacing, staging, anticipation, follow-through, and overlap from animation principles.
- Meaningful motion, focal guidance, and symbolic transitions from Google Material design practice.

## Deferred

- Replacing the current Canvas renderer with a full external runtime.
- Importing third-party code into `primitives/`.
- Adding a new dependency before the benchmark demonstrates a gap.
- Using a full state-machine runtime for ordinary linear video scenes.

## Reason

The current project already has a deterministic renderer and a useful library. The first bottleneck is decision quality and inspectable contracts. The project should earn new runtime complexity through a benchmark failure, not through popularity of a repository.

## Repository research — adopted as knowledge only

- **Remocn/remocn:** adopt the separation between video director, component catalog, storyboard approval, and scene reviewer; do not import its React runtime.
- **remotion-bits:** adopt catalog fields, example-first lookup, source paths, registry dependencies, and catalog parity checks.
- **Opus Motion Library:** adopt roles, `useFor`, `bestLength`, formats, recipes, pairing metadata, and the distinction between subject/backdrop/accent/type.
- **Motion Canvas:** adopt hierarchy and parent-child continuity as architectural vocabulary; defer its engine.
- **Remotion templates:** use as low-risk fixtures and anti-pattern evidence; do not treat generic templates as art direction.
- **React Bits / Magic UI:** use as UI vocabulary and catalog architecture references; defer component porting because they target browser interaction.
- **Remotion official skills:** use to separate Remotion API correctness from editorial/art-direction decisions.

## Explicitly not adopted yet

- No external runtime dependency.
- No bulk component copy.
- No MCP dependency in the renderer.
- No claim that a component gallery proves premium visual quality.
