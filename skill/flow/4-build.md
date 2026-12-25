# Build scene by scene
Start from `engine/template.html` (copy it and `engine/engine.js` into `project/`). The engine handles timing, camera, motion blur, loading and preview; **you design every shot**.

For each scene: read its storyboard entry → open the needed `craft/` files → add it to `scenes` → preview, then export a short test and inspect consecutive frames with `scripts/sheet.py` → send the player → revise → approval → next.
- Start each scene from the end of the previous one and check the boundary.
- Draw from `info.W`, `info.H` and `info.unit`, not fixed pixels, when more than one aspect is wanted.
- If an earlier decision changes, return to that stage and update the files.

## Case A: the user's footage
- The page stays **transparent**; never draw a full background unless the storyboard replaces the shot.
- Size, fps and length come from the footage automatically.
- Find face and speaker areas with `scripts/sheet.py`, then protect them:
  `python scripts/overlay.py in.mp4 project/video.html --protect x,y,w,h --still 4.2 --out check.png`
- A protected-zone warning means move the graphic, unless the storyboard covers it on purpose.
