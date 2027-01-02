"""Door, footstep and wind sounds made from scratch (no recording, no licence). usage: python synth_sfx.py sfx"""
import sys, os, wave
import numpy as np
SR = 48000; out = sys.argv[1]

def reson(x, f, bw):
    """two-pole resonator, applied as its (finite) impulse response"""
    t = np.arange(int(SR * min(0.25, 5 / (np.pi * bw)))) / SR; h = np.exp(-np.pi * bw * t) * np.sin(2 * np.pi * f * t)
    n = len(x) + len(h); m = 1 << int(np.ceil(np.log2(n))); return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[: len(x)]
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F * (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)), len(x))
def creak(d, r0, r1, body, seed):
    """a hinge sticks and slips: one knock per slip, the slip rate wanders, the wood rings"""
    rng = np.random.default_rng(seed); n = int(d * SR); x = np.zeros(n); t = 0.01
    while t < d * 0.96:
        u = t / d; rate = (r0 + (r1 - r0) * np.sin(np.pi * u) ** 1.4) * (1 + 0.13 * np.sin(2 * np.pi * 3.1 * u + seed) + rng.normal(0, 0.035))
        x[int(t * SR)] = (0.6 + 0.4 * rng.random()) * (np.sin(np.pi * min(1, u * 1.04)) ** 0.5); t += 1 / max(12, rate)
    y = sum(g * reson(x, f, bw) for f, bw, g in body); return y
def save(name, y):
    k = int(0.004 * SR); y = y.copy(); y[:k] *= np.linspace(0, 1, k); y[-k * 4:] *= np.linspace(1, 0, k * 4); y = y / np.abs(y).max() * 0.8
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    print(f"{name}: {len(y) / SR:.2f} s")

big = creak(1.7, 34, 120, [(180, 40, 1.0), (430, 60, 0.9), (870, 90, 0.7), (1650, 160, 0.4), (2600, 260, 0.2)], 3)
rumble = band(np.random.default_rng(5).standard_normal(len(big)), 35, 110) * np.sin(np.pi * np.linspace(0, 1, len(big)))
save("creak_big", big / np.abs(big).max() + 0.35 * rumble / np.abs(rumble).max())
save("creak_small", creak(0.55, 95, 290, [(620, 70, 1.0), (1250, 110, 0.8), (2300, 180, 0.5), (3600, 300, 0.25)], 8))
def thud(seed, f, d=0.3):
    t = np.arange(int(d * SR)) / SR; r = np.random.default_rng(seed)
    return np.sin(2 * np.pi * (f * t + 1.2 * np.exp(-t / 0.02))) * np.exp(-t / 0.05) + 0.6 * band(r.standard_normal(len(t)), 300, 2200) * np.exp(-t / 0.03)
steps = np.zeros(int(1.5 * SR))
for i in range(4): w = thud(20 + i, 78 + 6 * (i % 2)) * (0.6 + 0.13 * i); a = int(i * 0.36 * SR); steps[a:a + len(w)] += w
save("footsteps", steps)
save("door_shut", thud(40, 88, 0.45) + 0.4 * np.pad(thud(41, 150, 0.3), (int(0.03 * SR), int(0.12 * SR)))[: int(0.45 * SR)])
n = 24 * SR; t = np.arange(n) / SR; r = np.random.default_rng(9)          # wind: periodic, so it loops without a seam
save("wind_night", band(r.standard_normal(n), 120, 420) * (1 + 0.5 * np.sin(2 * np.pi * t / 8) + 0.3 * np.sin(2 * np.pi * t / 4.8 + 1)) + 0.25 * band(r.standard_normal(n), 500, 900) * (1 + np.sin(2 * np.pi * t / 6)) / 2)
# ---- episode 2: water, knocks, bubbles
n = 6 * SR; t = np.arange(n) / SR; r = np.random.default_rng(31)
save("water_rush", band(r.standard_normal(n), 180, 900) * (1 + 0.25 * np.sin(2 * np.pi * 1.7 * t) + 0.2 * np.sin(2 * np.pi * 4.3 * t)) + 0.5 * band(r.standard_normal(n), 1500, 6000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 2.9 * t))) + 0.8 * band(r.standard_normal(n), 50, 160))
click = np.zeros(int(0.22 * SR)); click[0] = 1.0; a1, a2 = reson(click, 210, 40), reson(click, 480, 90); save("knock", a1 / np.abs(a1).max() + 0.6 * a2 / np.abs(a2).max() + 0.5 * thud(61, 130, 0.22))
b = np.zeros(int(1.3 * SR)); r = np.random.default_rng(17)
for i in range(22):
    d = 0.05 + 0.07 * r.random(); u = np.arange(int(d * SR)) / SR; f0 = 320 + 620 * r.random(); w = np.sin(2 * np.pi * (f0 * u + f0 * 2.2 * u * u)) * np.sin(np.pi * u / d) ** 1.5 * (0.3 + 0.7 * r.random()); a = int(r.random() ** 1.3 * 1.15 * SR); b[a:a + len(w)] += w
save("bubbles", b)
