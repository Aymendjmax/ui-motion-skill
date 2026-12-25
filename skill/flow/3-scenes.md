# Scenes
Read all of `mindset/` first.
1. **Treatment:** feeling, message, arc and 3 hooks. The client picks.
2. **Split** by length and words in `templates/storyboard.md`.
3. **A completed still per scene:** draw it in `web/scene-player.html` with every element present, export the frame, then:
   `python scripts/annotate.py scene1.png keys.json --out project/boards/s1.png`
   Keys: arrow = entrance or motion path, frame = large element, number = order. Colors: enter green, move blue, exit red, text yellow. Legend under the image.
4. If asked, give a player for the element or scene.
5. **Animatic:** the stills timed to the voice, to test rhythm.
6. Apply changes → update `storyboard.md` → approval of all.

If a shot is not beautiful as a still, motion will not save it.
