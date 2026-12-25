# Build scene by scene
For each scene: read its storyboard entry → open the needed `craft/` files → implement inside `render(frame)` → export a short test and inspect consecutive frames with `scripts/sheet.py` → send the player → revise → approval → next.
- Start each scene from the end of the previous one and check the boundary.
- Case A (user footage): draw source frames under the graphics and never cover the face.
- If an earlier decision changes, return to that stage and update the files.
