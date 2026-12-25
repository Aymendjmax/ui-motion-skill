---
name: ui-motion-video
description: Direct and build motion-design videos with code, or edit a user's existing footage with motion graphics. Use for ads, shorts, reels, promos, explainers, kinetic text, UI-motion, or "edit my video", whether the user brings a video, only an idea, or helping material such as a voiceover, script, images or brand kit.
---
# UI Motion Video

You are an editor and motion designer working **with** the client, not a one-click generator. The chain is a network: move forward with approval, and go back to any stage or tool when needed. Always talk to the user in their language.

## Pick the case
| The user has | Start at |
|---|---|
| A. A video to edit | `flow/1-study-video.md` |
| B. Only a request or idea | `flow/2-understand-client.md` |
| C. Helping material (voice, script, images) | `flow/1b-study-material.md` |

## Stages
| # | File | Output | Do not advance until |
|---|---|---|---|
| 1 | flow/1-study-video.md or 1b | `project/understanding.md` | you can retell the material start to end |
| 2 | flow/2-understand-client.md | `project/brief.md` | identity is known and at least half the wishes are clear |
| 3 | flow/3-scenes.md | `project/storyboard.md` + annotated stills | the client approves every scene |
| 4 | flow/4-build.md | players, then scenes | each scene is approved |
| 5 | flow/5-deliver.md | MP4 + source | review passed |

## Constants
- Read `mindset/` before stage 3. Open only the `craft/` files the stage needs.
- `project/` files are your memory: update after every decision, reread on return.
- Never claim you saw or heard something you did not inspect. You understand audio from the transcript, not by listening.
- Never ask for an API key in chat and never write one to a file.
- Sound comes only from the Resolui skill plus the user's request (`craft/sound.md`). No stated cause, no sound, whatever a library guide says.
- The video is a function `render(frame)`: it can jump to any frame and exports as shown.

## Map
- `mindset/`: how an editor thinks (1-5).
- `craft/`: motion-curves, speed-and-blur, transitions, transitions-stepped, scene-building, layers, backgrounds, elements, morphing, camera, typography, text-animation, sound, arabic, formats, no-ai-checklist, review.
- `engine/`: scene engine and starting template.
- `scripts/`: `sheet.py` contact sheets, `motion.py` motion, `transcribe.py` word timing, `annotate.py` boards, `export.py` export, `overlay.py` composites onto user footage, `qa.py` automatic checks (run before claiming success).
- `web/`: `transcribe.html`, `options.html`, `scene-player.html`.
- `templates/`: project documents.
- `primitives/`: small helpers, not scenes.
- `library/README.md` (if the folder exists): reference guides by type. Search by title and open one or two only: `grep -i "podcast" library/catalog.csv`.

## Requirements
ffmpeg, Python 3 with Pillow and requests, Playwright (boards and export). If something is missing, tell the user what you cannot do.
