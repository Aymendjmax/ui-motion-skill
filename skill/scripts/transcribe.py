#!/usr/bin/env python3
"""Word timestamps via Groq Whisper. Key comes from the GROQ_API_KEY environment variable."""
import argparse, json, os, subprocess, tempfile, requests
p = argparse.ArgumentParser(description=__doc__)
p.add_argument("media"); p.add_argument("--out", default="words.json"); p.add_argument("--language")
a = p.parse_args()
key = os.environ.get("GROQ_API_KEY")
if not key: raise SystemExit("GROQ_API_KEY is not set. Use web/transcribe.html instead.")
with tempfile.TemporaryDirectory() as d:
    audio = os.path.join(d, "a.mp3")
    subprocess.run(["ffmpeg","-v","error","-i",a.media,"-vn","-ac","1","-ar","16000","-b:a","48k",audio], check=True)
    data = {"model": "whisper-large-v3", "response_format": "verbose_json", "timestamp_granularities[]": "word"}
    if a.language: data["language"] = a.language
    with open(audio, "rb") as f:
        r = requests.post("https://api.groq.com/openai/v1/audio/transcriptions", headers={"Authorization": f"Bearer {key}"}, files={"file": f}, data=data, timeout=600)
r.raise_for_status()
os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
json.dump(r.json(), open(a.out, "w"), ensure_ascii=False, indent=1)
for w in r.json().get("words", []): print(f"{w['start']:7.2f} {w['end']:7.2f}  {w['word']}")
