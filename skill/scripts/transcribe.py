#!/usr/bin/env python3
"""Word-level timestamps via Groq Whisper.  GROQ_API_KEY=... python transcribe.py voice.mp3 > words.json"""
import os, sys, requests
with open(sys.argv[1], "rb") as audio:
    r = requests.post("https://api.groq.com/openai/v1/audio/transcriptions",
        headers={"Authorization": f"Bearer {os.environ['GROQ_API_KEY']}"},
        files={"file": audio},
        data={"model": "whisper-large-v3", "response_format": "verbose_json",
              "timestamp_granularities[]": "word"}, timeout=300)
r.raise_for_status()
print(r.text)
