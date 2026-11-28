"""Original 120 BPM bass-led bed for the sample reels (no third-party audio). Usage: python3 make_bed.py out.wav [seconds]"""
import sys, wave
import numpy as np

SR, DUR, BPM = 48000, float(sys.argv[2]) if len(sys.argv) > 2 else 16.0, 120
n = int(SR * DUR)
t = np.arange(n) / SR
beat = 60 / BPM
L = np.zeros(n)

# kick-like pulse on every beat
for k in range(int(DUR / beat)):
    s = int(k * beat * SR)
    m = int(0.42 * SR)
    tt = np.arange(m) / SR
    freq = 48 + 70 * np.exp(-tt * 22)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    L[s:s + m] += np.sin(ph) * np.exp(-tt * 9) * (1.0 if k % 4 == 0 else 0.8)

# soft off-beat hats (filtered noise) for a little more drive
rng = np.random.default_rng(7)
for k in range(int(DUR / beat)):
    s0 = int((k + 0.5) * beat * SR); m = int(0.06 * SR)
    if s0 + m > n: break
    nz = rng.standard_normal(m); nz = np.diff(nz, prepend=0)
    L[s0:s0 + m] += 0.07 * nz * np.exp(-np.arange(m) / SR * 70)

# sub bass note per bar, alternating A1 / G1
for bar in range(int(DUR / (4 * beat))):
    s, m = int(bar * 4 * beat * SR), int(4 * beat * SR)
    f = 55.0 if bar % 2 == 0 else 49.0
    tt = np.arange(m) / SR
    env = np.minimum(1, tt / 0.05) * np.minimum(1, (4 * beat - tt) / 0.12)
    L[s:s + m] += 0.35 * np.sin(2 * np.pi * f * tt) * env

# soft mid pad (A minor) that enters at 8 s
pad = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([220, 261.63, 329.63, 440])) / 4
pad *= np.clip((t - (7.6 if DUR <= 16 else 3.8)) / 1.5, 0, 1) * 0.30

gain = np.where(t < 8, 1.0, 10 ** (-10 / 20)) if DUR <= 16 else np.where(t < DUR - 5.5, 1.0, 10 ** (-5 / 20))
mix = L * gain + pad
mix *= np.clip((DUR - t) / (4.0 if DUR <= 16 else 3.0), 0, 1) ** 1.5      # fade out over the last 4 s
mix *= np.clip(t / 0.02, 0, 1)
mix = np.tanh(mix * 0.9) * 0.78
pcm = (mix * 32767).astype(np.int16)
out = np.repeat(pcm[:, None], 2, axis=1)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
