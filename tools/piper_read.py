"""Reads posts aloud with Piper (free, open-source, runs on this machine) and saves MP3s.
Called by tools/audio.mjs:  python tools/piper_read.py <jobs.json> <voice.onnx>
jobs.json: [{"out": "audio/w2.mp3", "parts": ["title", "summary", "paragraph", ...]}, ...]
"""
import json, sys, wave, io
try:
    from piper_tts import PiperVoice  # newer name
except ImportError:
    from piper import PiperVoice
import lameenc

jobs = json.load(open(sys.argv[1], encoding="utf-8"))
voice = PiperVoice.load(sys.argv[2])
rate = voice.config.sample_rate
pause = b"\x00\x00" * int(rate * 0.6)  # silence between paragraphs

for job in jobs:
    pcm = bytearray()
    for text in job["parts"]:
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            voice.synthesize_wav(text, w)
        buf.seek(0)
        with wave.open(buf, "rb") as r:
            pcm += r.readframes(r.getnframes())
        pcm += pause
    enc = lameenc.Encoder()
    enc.set_bit_rate(48); enc.set_in_sample_rate(rate); enc.set_channels(1); enc.set_quality(2)
    mp3 = enc.encode(bytes(pcm)) + enc.flush()
    with open(job["out"], "wb") as f:
        f.write(mp3)
    print(f"audio: {job['out']} ({len(pcm) / 2 / rate:.0f} s)", flush=True)
