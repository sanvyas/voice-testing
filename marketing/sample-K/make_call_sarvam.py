"""Natural-sounding two-voice call for the Munshi sample reel, using Sarvam text-to-speech (bulbul:v3).
Usage: python3 make_call_sarvam.py <out_dir>
Needs the Sarvam key as header `api-subscription-key` (here the session proxy injects it; locally set SARVAM_API_KEY).
Writes <out_dir>/k4_call.wav (the whole call mixed, phone-speaker sound) and <out_dir>/k4_call.json (turn times, captions, loudness curves at 30 fps)."""
import base64, io, json, os, subprocess, sys, wave
import numpy as np
import urllib.request

OUT = sys.argv[1]
KEY = os.environ.get("SARVAM_API_KEY", "proxy-injected")
SR = 24000
MUNSHI, CALLER = "ritu", "amit"

# who, spoken text (numbers as words), caption text, gap before in seconds (negative = starts over the end of the previous turn)
TURNS = [
    ("ai",     "हेलो, शर्मा किराना। मैं Munshi, यहाँ की AI असिस्टेंट। जी बताइए?",              "हेलो, शर्मा किराना। मैं Munshi, यहाँ की AI असिस्टेंट। जी बताइए?",   0.0),
    ("caller", "हाँ... भैया हैं क्या?",                                                       "हाँ… भैया हैं क्या?",                                          0.35),
    ("ai",     "वो अभी थोड़ा busy हैं। मैं नोट कर लेती हूँ, बताइए, क्या चाहिए था?",             "वो अभी थोड़ा busy हैं। मैं नोट कर लेती हूँ, बताइए, क्या चाहिए था?", 0.30),
    ("caller", "अच्छा। वो... दस किलो आटा, और दो किलो चीनी।",                                   "अच्छा। वो… 10 किलो आटा, और 2 किलो चीनी।",                      0.45),
    ("ai",     "जी, दस किलो आटा, दो किलो चीनी। कब तक चाहिए?",                                  "जी, 10 किलो आटा, 2 किलो चीनी। कब तक चाहिए?",                    0.20),
    ("caller", "कल सुबह तक हो जाए तो अच्छा रहेगा।",                                            "कल सुबह तक हो जाए तो अच्छा रहेगा।",                            0.40),
    ("ai",     "ठीक है। घर पर भिजवाना है? पता बता दीजिए।",                                    "ठीक है। घर पर भिजवाना है? पता बता दीजिए।",                      0.25),
    ("caller", "हाँ, इक्कीस, मेन बाज़ार। रमेश कुमार।",                                          "हाँ, 21, मेन बाज़ार। रमेश कुमार।",                              0.50),
    ("ai",     "नोट कर लिया, रमेश जी। मालिक आपसे बात करेंगे।",                                  "नोट कर लिया, रमेश जी। मालिक आपसे बात करेंगे।",                  0.20),
    ("caller", "ठीक है, धन्यवाद।",                                                            "ठीक है, धन्यवाद।",                                             -0.15),
]

def tts(text, speaker, pace):
    body = {"text": text, "target_language_code": "hi-IN", "speaker": speaker, "model": "bulbul:v3", "pace": pace, "speech_sample_rate": SR}
    req = urllib.request.Request("https://api.sarvam.ai/text-to-speech", data=json.dumps(body).encode(), headers={"api-subscription-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=90) as r:
        wav = base64.b64decode(json.load(r)["audios"][0])
    with wave.open(io.BytesIO(wav)) as w:
        assert w.getframerate() == SR, w.getframerate()
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return a

def trim(a, thr=0.006, pad=int(0.04 * SR)):
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - pad): idx[-1] + pad] if len(idx) else a

clips = []
for who, spoken, cap, gap in TURNS:
    a = trim(tts(spoken, MUNSHI if who == "ai" else CALLER, 1.0 if who == "ai" else 1.05))
    clips.append(a)
    print(who, round(len(a) / SR, 2), "s", spoken[:30])

lead = 1.0  # seconds of room before the first word
pos, starts = lead, []
for (who, _, _, gap), a in zip(TURNS, clips):
    start = pos + gap if starts else lead
    starts.append(start)
    pos = start + len(a) / SR
total = pos + 1.0
n = int(total * SR)
mix = np.zeros(n, np.float32)
tracks = {"ai": np.zeros(n, np.float32), "caller": np.zeros(n, np.float32)}
for (who, _, _, _), a, s in zip(TURNS, clips, starts):
    i = int(s * SR)
    tracks[who][i:i + len(a)] += a
mix = tracks["ai"] + tracks["caller"] * 0.95
rng = np.random.default_rng(3)
mix += rng.standard_normal(n).astype(np.float32) * 0.0012          # faint line / room noise
raw = os.path.join(OUT, "_raw.wav")
with wave.open(raw, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "highpass=f=260,lowpass=f=4200,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000", "-ac", "1", os.path.join(OUT, "k4_call.wav")], check=True)
os.remove(raw)

def env(track):
    hop = SR // 30
    e = np.array([np.sqrt((track[i:i + hop] ** 2).mean()) for i in range(0, n - hop, hop)])
    e = e / max(np.percentile(e[e > 0.002], 95), 1e-6) if (e > 0.002).any() else e
    return [round(float(v), 2) for v in np.clip(e, 0, 1)]

json.dump({"total": round(total, 2), "turns": [{"who": w, "start": round(s, 2), "end": round(s + len(a) / SR, 2), "text": cap} for (w, _, cap, _), a, s in zip(TURNS, clips, starts)],
           "env_ai": env(tracks["ai"]), "env_caller": env(tracks["caller"])}, open(os.path.join(OUT, "k4_call.json"), "w"), ensure_ascii=False)
print("total", round(total, 1), "s")
