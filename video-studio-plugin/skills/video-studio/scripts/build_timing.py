#!/usr/bin/env python3
"""Build src/timing.ts and src/mouth.ts for a reel.

Usage:
  python3 build_timing.py lines.json words.json voice.wav OUT_SRC_DIR

lines.json : [{"id": "hook", "text": "..."}, ...]  the script, one entry per scene, exact on-screen wording
words.json : the `words` array from Speko audio.transcribe (word_timestamps=true):
             [{"text": "...", "start_ms": 0, "end_ms": 400}, ...]
             Its words are matched BY POSITION to the script words (the transcriber may normalise
             spelling, e.g. "vendes" for "vendés"; the script text is what goes on screen).
voice.wav  : the synthesized voice (PCM WAV) for the mouth/ring envelope, 30 fps.
"""
import json, sys, wave, array, math

lines = json.load(open(sys.argv[1]))
words = json.load(open(sys.argv[2]))
wav, out = sys.argv[3], sys.argv[4]
i, res = 0, []
for l in lines:
    ws = l["text"].split(" ")
    seg = words[i:i + len(ws)]
    if len(seg) != len(ws):
        sys.exit(f"word count mismatch in '{l['id']}': script {len(ws)} vs transcript {len(seg)}. Fix the split by hand.")
    i += len(ws)
    res.append({"id": l["id"], "text": l["text"], "t0": seg[0]["start_ms"] / 1000, "t1": seg[-1]["end_ms"] / 1000,
                "words": [{"w": w, "t": s["start_ms"] / 1000} for w, s in zip(ws, seg)]})
if i != len(words):
    print(f"warning: transcript has {len(words) - i} extra words", file=sys.stderr)
open(f"{out}/timing.ts", "w").write("export const SCRIPT = " + json.dumps(res, ensure_ascii=False) + ";\n")

w = wave.open(wav); sr = w.getframerate(); ch = w.getnchannels()
a = array.array("h", w.readframes(w.getnframes()))
if ch == 2: a = a[::2]
hop = sr // 30
vals = [math.sqrt(sum(x * x for x in a[k:k + hop]) / hop) for k in range(0, len(a) - hop, hop)]
mx = sorted(vals)[int(len(vals) * 0.97)] or 1
env, prev = [], 0
for v in vals:
    x = min(1, v / mx); x = 0 if x < 0.08 else x
    prev = x if x > prev else prev * 0.6 + x * 0.4
    env.append(round(prev, 3))
open(f"{out}/mouth.ts", "w").write("export const MOUTH = " + json.dumps(env) + ";\n")
print("ok:", len(res), "scenes,", len(env), "frames")
