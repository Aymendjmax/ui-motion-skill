# Scenes
Read all of `mindset/` first.
1. **Message map:** write the promise, viewer questions, proof, energy, and candidate scenes in `planning/message-map.md`. The client picks the treatment, not a curve name.
2. **Scene vocabulary:** before naming a reusable component, read `planning/scene-vocabulary.md` and classify it as primitive, component, scene, template, engine, or workflow. Record `use_for`, `avoid_for`, role, own duration, evidence, and license.
3. **Attention map:** assign exactly one primary focus to each time window in `planning/attention-map.md`.
4. **Continuity map:** record what each scene inherits and hands to the next in `planning/continuity.md`.
5. **Treatment:** feeling, message, arc and 3 hooks. The client picks.
6. **Split** by length and words in `templates/storyboard.md`, then add semantic roles and anchors from `planning/motion-roles.md` and `planning/timeline.md`.
7. **A completed still per scene:** draw it in `web/scene-player.html` with every element present, export the frame, then:
   `python scripts/annotate.py scene1.png keys.json --out project/boards/s1.png`
   Keys: arrow = entrance or motion path, frame = large element, number = order. Colors: enter green, move blue, exit red, text yellow. Legend under the image.
8. If asked, give a player for the element or scene.
9. **Animatic:** the stills timed to the voice, to test rhythm and reading holds.
10. Apply changes → update `storyboard.md`, the attention map, and the continuity map → approval of all.

If a shot is not beautiful as a still, motion will not save it.
