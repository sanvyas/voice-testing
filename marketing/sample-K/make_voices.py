"""Placeholder Hindi call voices for reel K3. Needs: pip install piper-tts, plus the Piper hi_IN voices (priyamvada = Munshi, rohan = caller).
The hi_IN Piper voices are non-commercial: replace with a licensed voice (owner's own recording, Google Cloud TTS) before this is posted as an ad.
Usage: python3 make_voices.py <models_dir> <out_dir>   (then loudnorm to -16 LUFS, 48 kHz mono)"""
import sys, wave
from piper import PiperVoice, SynthesisConfig

LINES = [  # (file, voice, text spoken)
    ("m1", "priyamvada", "नमस्ते, मैं मुंशी, शर्मा किराना का ए आई असिस्टेंट। बताइए?"),
    ("r1", "rohan", "भैया, दस किलो आटा और दो किलो चीनी चाहिए, कल सुबह।"),
    ("m2", "priyamvada", "ठीक है, ऑर्डर नोट कर लिया। आपका नाम और पता बताइए?"),
    ("r2", "rohan", "रमेश कुमार, इक्कीस, मेन बाज़ार।"),
]
models, out = sys.argv[1], sys.argv[2]
for name, voice, text in LINES:
    v = PiperVoice.load(f"{models}/vits-piper-hi_IN-{voice}-medium/hi_IN-{voice}-medium.onnx")
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        v.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=1.1))
