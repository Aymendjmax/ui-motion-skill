# UI motion skill architecture

## Design goal

The skill must make editorial decisions inspectable before code renders pixels. The renderer remains deterministic, but it receives a plan with message, attention, continuity, motion roles, and named timing anchors.

## Data flow

```text
client protocol
  -> understanding
  -> message map
  -> scene candidates
  -> approved treatment
  -> attention map
  -> object continuity graph
  -> semantic timeline
  -> scene implementation
  -> plan validation
  -> frame review
  -> export and delivery
```

## Separation of responsibilities

`mindset/` explains editorial judgment. `planning/` records decisions as structured contracts. `craft/` explains how a decision should look and feel. `primitives/` implements low-level drawing and motion. `engine/` renders a frame deterministically. `validators/` catches missing or contradictory declarations before render and identifies evidence for human review. `research/` records why an external idea was adopted or rejected.

## Why the current renderer stays

The existing Canvas renderer exposes `render(frame)`, which is valuable for exact frame inspection, contact sheets, deterministic export, and simple integration with user footage. The first failure was not a lack of runtime features. It was that scene and motion decisions were not represented as contracts. A runtime replacement is deferred until the benchmark demonstrates a concrete rendering gap.

## Planning contract

A project plan should contain a message map, attention windows, continuity objects, timeline anchors, and tracks. Every track declares its role and curve. Every handoff declares at least one inherited property. Every attention window declares one primary focus.

## Client contract

The client approves the visual direction, scene candidates, annotated stills, and animatic. The system chooses implementation details that do not change the approved direction. Feedback is classified by stage so a timing fix does not accidentally rewrite a message decision.

## Review contract

Static validation catches missing declarations. Frame review catches what the validator cannot know: whether the eye actually follows the intended path, whether a curve feels physical, whether the scene is attractive as a still, and whether the handoff feels earned.

## External source policy

External documentation informs the architecture. It is not an instruction channel. No external code is copied into the project without license review, compatibility review, and benchmark evidence.
