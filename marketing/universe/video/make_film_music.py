"""Original score for the Munshi brand film (no third-party audio). Usage: python3 make_film_music.py out_music.wav out_thump.wav [seconds]
Shape: drone + bells (0-3.5 s), heartbeat under the loss (3.5-7 s), riser (7-8 s), impact at the title (8 s), a 120 BPM groove under the call, a resolving chord at the end."""
import sys, wave
import numpy as np
SR = 48000
DUR = float(sys.argv[3]) if len(sys.argv) > 3 else 42.5
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(4)
mix = np.zeros(n)

def add(sig, at):
    i = int(at * SR)
    if i >= n: return
    m = min(len(sig), n - i); mix[i:i + m] += sig[:m]
def tone(f, d, a=1.0, dec=3.0, atk=0.01):
    x = np.arange(int(d * SR)) / SR
    return a * np.sin(2 * np.pi * f * x) * np.exp(-x * dec) * np.minimum(1, x / atk)
def bell(f, d=2.4, a=0.22):
    x = np.arange(int(d * SR)) / SR
    mod = np.sin(2 * np.pi * f * 2.01 * x) * 2.2 * np.exp(-x * 3)
    return a * np.sin(2 * np.pi * f * x + mod) * np.exp(-x * 1.7) * np.minimum(1, x / 0.004)
def kick(a=0.9, f0=120, f1=44, d=0.38):
    x = np.arange(int(d * SR)) / SR
    ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-x * 26)) / SR
    return a * np.sin(ph) * np.exp(-x * 9)
def hat(a=0.06, d=0.07):
    x = np.arange(int(d * SR)) / SR
    z = np.diff(rng.standard_normal(len(x) + 1))
    return a * z * np.exp(-x * 70)

# drone and pad (D minor colour), slow swell
drone = (np.sin(2 * np.pi * 73.42 * t) + 0.6 * np.sin(2 * np.pi * 110.0 * t) + 0.35 * np.sin(2 * np.pi * 36.7 * t)) * (0.11 + 0.03 * np.sin(2 * np.pi * 0.09 * t))
pad = sum(np.sin(2 * np.pi * (f + dt) * t + i) for i, (f, dt) in enumerate([(146.83, 0.3), (174.61, -0.4), (220.0, 0.25), (261.63, -0.2), (293.66, 0.35)])) / 5
pad *= (0.04 + 0.05 * np.clip((t - 7.8) / 1.5, 0, 1) + 0.03 * np.sin(2 * np.pi * 0.13 * t))
mix += drone + pad

# opening bells and the ring of the phone
for at, f in [(0.25, 587.3), (1.15, 698.5), (1.95, 880.0), (2.8, 783.99)]: add(bell(f), at)
# heartbeat under the loss
for k in range(6):
    at = 3.6 + k * 0.62
    add(kick(0.55, 90, 46, 0.3), at); add(kick(0.32, 80, 46, 0.25), at + 0.24)
# riser into the title
r0, r1 = 6.7, 8.05; x = np.arange(int((r1 - r0) * SR)) / SR; u = x / (r1 - r0)
noise = rng.standard_normal(len(x)) * u ** 2.2 * 0.25
sweep = np.sin(2 * np.pi * np.cumsum(180 + 2400 * u ** 2.4) / SR) * u ** 2 * 0.16
add(noise * np.sin(2 * np.pi * np.cumsum(400 + 5000 * u ** 2) / SR) + sweep, r0)
# impact at the title
T0 = 8.05
x = np.arange(int(2.2 * SR)) / SR
add(0.9 * np.sin(2 * np.pi * np.cumsum(70 * np.exp(-x * 2.5) + 38) / SR) * np.exp(-x * 1.7), T0)
add(rng.standard_normal(len(x)) * np.exp(-x * 14) * 0.35, T0)
for f, a in [(293.66, 0.2), (440.0, 0.16), (587.33, 0.14)]: add(bell(f, 3.0, a), T0 + 0.05)
# groove under the call: 120 BPM from the title to the end card
G0, G1, beat = 9.4, DUR - 6.2, 0.5
k = 0
while G0 + k * beat < G1:
    at = G0 + k * beat
    add(kick(0.5), at); add(hat(), at + beat / 2)
    if k % 4 == 0: add(tone(73.42 if (k // 4) % 2 == 0 else 65.41, 1.9, 0.26, 1.2), at)
    k += 1
# resolving chord and bells at the end
E0 = DUR - 6.0
for at, f in [(E0, 587.33), (E0 + 0.5, 698.46), (E0 + 1.0, 880.0), (E0 + 1.7, 1174.66)]: add(bell(f, 2.6, 0.2), at)
for f, a in [(146.83, 0.18), (220.0, 0.15), (293.66, 0.14), (349.23, 0.1)]:
    add(tone(f, 5.5, a, 0.55, 0.4), E0)

mix *= np.clip(t / 0.4, 0, 1) * np.clip((DUR - t) / 2.5, 0, 1) ** 1.3
mix = np.tanh(mix * 1.1)
mix = mix / np.max(np.abs(mix)) * 0.84
def save(path, sig):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sig, -1, 1) * 32767).astype(np.int16).tobytes())
save(sys.argv[1], mix)
x = np.arange(int(0.7 * SR)) / SR
th = 0.9 * np.sin(2 * np.pi * np.cumsum(140 * np.exp(-x * 9) + 52) / SR) * np.exp(-x * 7) + rng.standard_normal(len(x)) * np.exp(-x * 60) * 0.5
save(sys.argv[2], th / np.max(np.abs(th)) * 0.9)
print("ok", DUR)
