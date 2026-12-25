# UI Motion Video Skill

An agent skill that works like a motion editor: it studies footage or an idea, agrees on every scene with the client using annotated stills, then builds the video in deterministic code, scene by scene.

## Architecture

The repository is deliberately split into a small runtime skill and private, optional reference packs:

```text
skill/                  Core skill: rules, renderer, validators, scripts, and metadata index
reference-packs/        Private heavy references; never required for Core installation
research/               Maintainer research; not installed at runtime
```

The Core contains only the decision system and the lightweight catalog. It does not include the 650+ MB reference payload. The library loader searches metadata first, reads a guide directly when possible, and fetches one exact guide or asset only after an explicit catalog match and reason.

## Requirements

ffmpeg, Python 3 (`pip install pillow requests playwright && playwright install chromium`). A Groq API key is optional for word timing. Sound design uses [Resolui motion-sound](https://github.com/Aymendjmax/Resol-ui-motion-sound-skill).

## Install modes

### Core-only (default)

Copy only `skill/` into the agent's skills folder as `ui-motion-video`. This is the recommended installation and is small.

```bash
python3 install.py --destination ~/.local/share/skills/ui-motion-video
```

### Core + selected pack

Keep the Core installation and place only a needed pack in a private location. The loader can use it through `UI_MOTION_LIBRARY_ROOT` or a private HTTP source.

```bash
python3 install.py \
  --destination ~/.local/share/skills/ui-motion-video \
  --pack motion-in-code \
  --pack text-and-captions \
  --pack-destination ~/.local/share/ui-motion/reference-packs
```

### Remote/private catalog source

Set `UI_MOTION_LIBRARY_URL` for an approved private HTTP source, or `UI_MOTION_LIBRARY_ROOT` for a local/private pack directory. No source is downloaded automatically.

```bash
export UI_MOTION_LIBRARY_ROOT=/private/path/to/reference-packs/library
python3 skill/scripts/library.py search "voiceover scene typography" --role type
python3 skill/scripts/library.py inspect library/a-motion-explainer-on-an-ivory-card --mode excerpt
python3 skill/scripts/library.py fetch \
  library/a-motion-explainer-on-an-ivory-card \
  --files guide \
  --reason "Need a deterministic voiceover explainer with a single subject per beat"
```

## Core tree

```text
skill/
  SKILL.md      router and rules
  flow/         intake → client → storyboard → build → delivery
  mindset/      how an editor thinks
  craft/        motion, transitions, scenes, text, and quality
  engine/       deterministic scene engine and template
  scripts/      render helpers, QA, and lazy library access
  web/          transcription page, option picker, scene player
  templates/    project documents
  primitives/   small helper functions
  validators/   inspectable contracts
  library/      metadata index, source policy, and loader contract
```

## Privacy and source policy

The packs contain private third-party references. Do not publish them or copy code from them without a file-level license decision. The loader records source, license, SHA-256, fetch reason, and cache provenance. It refuses unmatched IDs, unsafe paths, bulk download, and asset access without an exact filename.
