# UI Motion Video Skill

An agent skill that works like a motion editor: it studies your footage or idea, agrees on every scene with you using annotated stills, then builds the video in code, scene by scene.

**Start here:** [`skill/SKILL.md`](skill/SKILL.md)

```
skill/
  SKILL.md      router and rules
  flow/         intake → client → storyboard → build → delivery
  mindset/      how an editor thinks
  craft/        motion, transitions, scenes, text, quality
  engine/       scene engine and template
  scripts/      compositing over footage, quality checks, contact sheets, motion analysis, word timing, boards, export
  web/          transcription page, option picker, scene player
  templates/    project documents
  primitives/   small helper functions
  library/      private references (not for publishing)
```

## Requirements
ffmpeg, Python 3 (`pip install pillow requests playwright && playwright install chromium`). A Groq API key is optional, for word timing. Sound design uses [Resolui motion-sound](https://github.com/Aymendjmax/Resol-ui-motion-sound-skill).

## Install
Copy `skill/` into your agent's skills folder as `ui-motion-video`.

## Before going public
`skill/library/` holds third-party material, and it stays in Git history even if deleted. Never flip this repository to public. Run `./make_public.sh ../public-copy` and publish that new folder.
