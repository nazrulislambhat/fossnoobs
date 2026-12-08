#!/usr/bin/env python3
"""
Original, royalty-free background music for FossNoobs Shorts, synthesised from scratch
(no samples, no third-party audio), so every track is ours to use anywhere.

  python3 scripts/music/beat.py --seed <slug> --bars 14 --out media/<slug>/beat.wav [--bpm 124]

Style: upbeat house / future-bass loop. Four-on-the-floor kick, claps on 2 and 4, open and
closed hats, an off-beat bassline, wide detuned chords that "pump" against the kick, a plucky
16th-note arpeggio, a noise riser into the drop and an impact on the drop.

Structure (in bars): 2-bar filtered intro -> drop for the middle -> last bar thins out and fades.
The seed picks the key, the chord progression and the arpeggio pattern, so each post sounds
different but every bar lines up with the video's slide changes (2 bars per slide).
Prints the BPM and bar length so the video can cut exactly on the beat.
"""
import argparse, hashlib, json, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100

ap = argparse.ArgumentParser()
ap.add_argument("--seed", default="fossnoobs")
ap.add_argument("--bars", type=int, default=14)
ap.add_argument("--bpm", type=float, default=124.0)
ap.add_argument("--out", required=True)
a = ap.parse_args()

rng = np.random.default_rng(int(hashlib.sha256(a.seed.encode()).hexdigest()[:8], 16))
beat = 60.0 / a.bpm
bar = beat * 4
n = int(SR * bar * a.bars) + SR  # 1 s tail
L = np.zeros(n)
R = np.zeros(n)

def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100) / (SR / 2), "low", output="sos"), x)

def hp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), "high", output="sos"), x)

def bp(x, lo, hi):
    return sosfilt(butter(2, [lo / (SR / 2), hi / (SR / 2)], "band", output="sos"), x)

def add(buf, x, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    x = x[: len(buf) - i]
    buf[i : i + len(x)] += x * gain

def addst(x, t, gain=1.0, pan=0.0):
    add(L, x, t, gain * (1 - max(pan, 0)))
    add(R, x, t, gain * (1 + min(pan, 0)))

def env(dur, a_=0.002, d=0.1, s=0.0, r=0.05):
    m = int(dur * SR)
    e = np.zeros(m)
    na, nd = max(1, int(a_ * SR)), max(1, int(d * SR))
    e[:na] = np.linspace(0, 1, na)
    e[na : na + nd] = np.linspace(1, s, len(e[na : na + nd]))
    e[na + nd :] = s
    nr = int(r * SR)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e

def saw(f, dur, phase=0.0):
    t = np.arange(int(dur * SR)) / SR
    return 2 * ((t * f + phase) % 1) - 1

def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)

# ---- music choices from the seed ---------------------------------------------------------
root = 57 + int(rng.integers(-3, 4))  # around A3
progs = [  # minor-key progressions as scale degrees (semitones from root, chord quality)
    [(0, "m"), (8, "M"), (3, "M"), (10, "M")],   # i  VI III VII
    [(0, "m"), (10, "M"), (8, "M"), (10, "M")],  # i  VII VI VII
    [(0, "m"), (5, "m"), (8, "M"), (7, "m")],    # i  iv VI v
    [(8, "M"), (10, "M"), (0, "m"), (0, "m")],   # VI VII i i
]
prog = progs[int(rng.integers(len(progs)))]
arp_pat = [[0, 1, 2, 1], [0, 2, 1, 2], [0, 1, 2, 3], [2, 1, 0, 1]][int(rng.integers(4))]

def chord(deg, q):
    third = 3 if q == "m" else 4
    return [root + deg, root + deg + third, root + deg + 7, root + deg + 12]

drop_at = 2 * bar  # the drop lands on bar 3
end_t = a.bars * bar

# ---- drums -------------------------------------------------------------------------------
def kick():
    d = 0.42
    t = np.arange(int(d * SR)) / SR
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 7.5)
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 300) * 0.25
    return np.tanh((body + click) * 1.6)

def clap():
    d = 0.3
    t = np.arange(int(d * SR)) / SR
    nz = bp(rng.standard_normal(len(t)), 900, 5000)
    e = np.exp(-t * 18)
    for off in (0.0, 0.011, 0.022):  # three quick bursts
        k = int(off * SR)
        e[k : k + int(0.006 * SR)] += 0.8
    return nz * e * 0.9

def hat(open_=False):
    d = 0.25 if open_ else 0.06
    t = np.arange(int(d * SR)) / SR
    return hp(rng.standard_normal(len(t)), 7500) * np.exp(-t * (14 if open_ else 70))

K, C, HC, HO = kick(), clap(), hat(), hat(True)

# Sidechain envelope: everything melodic ducks on each kick for that "pumping" feel.
side = np.ones(n)
t_all = np.arange(n) / SR

for b in range(a.bars):
    for q in range(4):
        t = b * bar + q * beat
        in_drop = t >= drop_at
        last_bar = b == a.bars - 1
        if in_drop and not (last_bar and q >= 2):
            add(L, K, t, 0.8); add(R, K, t, 0.8)
            i = int(t * SR)
            m = int(0.22 * SR)
            side[i : i + m] = np.minimum(side[i : i + m], 0.25 + 0.75 * np.linspace(0, 1, m) ** 1.5)
        if in_drop and q in (1, 3):
            addst(C, t, 0.55, pan=0.05)
        # hats: closed 16ths quietly, open hat on every off-beat
        if t >= bar:  # hats enter in the 2nd intro bar
            addst(HO, t + beat / 2, 0.22 if in_drop else 0.12, pan=-0.2)
            if in_drop:
                for s in (1, 3):
                    addst(HC, t + s * beat / 4, 0.12 * (1.0 if s == 1 else 0.7), pan=0.25)

# ---- riser into the drop, impact on the drop --------------------------------------------------
rd = 1.6
rt = np.arange(int(rd * SR)) / SR
riser = rng.standard_normal(len(rt))
riser = np.concatenate([lp(riser[i : i + 2205], 300 + 9000 * (i / len(rt)) ** 2) for i in range(0, len(rt), 2205)])[: len(rt)]
riser *= (rt / rd) ** 2 * 0.35
addst(riser, drop_at - rd, 1.0)
imp_t = np.arange(int(1.2 * SR)) / SR
impact = (np.sin(2 * np.pi * 50 * imp_t) * 0.8 + lp(rng.standard_normal(len(imp_t)), 2500) * 0.4) * np.exp(-imp_t * 4)
addst(impact, drop_at, 0.55)

# ---- melodic parts (written into a separate bus, then pumped) ----------------------------------
ML = np.zeros(n)
MR = np.zeros(n)

def madd(x, t, gl, gr):
    add(ML, x, t, gl)
    add(MR, x, t, gr)

for b in range(a.bars):
    deg, q = prog[b % len(prog)]
    notes = chord(deg, q)
    t0 = b * bar
    in_drop = t0 >= drop_at
    # wide detuned chords (supersaw), filtered darker in the intro
    cut = 1800 + (b / 2) * 1500 if not in_drop else 5200
    for side_i, g in ((0, (1.0, 0.35)), (1, (0.35, 1.0))):
        voice = np.zeros(int(bar * SR))
        for m_ in notes:
            for det in (-0.12, -0.05, 0.05, 0.12):
                voice += saw(midi(m_) * 2 ** ((det + (0.02 if side_i else -0.02)) / 12), bar, rng.random())
        voice = lp(voice / (len(notes) * 4), cut, 2) * env(bar, 0.02, 0.3, 0.75, 0.08)
        cg = 0.5 if in_drop else 0.95  # intro chords carry the first bars on their own
        madd(voice, t0, cg * g[0], cg * g[1])
    if in_drop:
        # off-beat bass (house style): root note an octave down on every "and"
        bn = root + deg - 24 if root + deg - 24 >= 33 else root + deg - 12
        for qq in range(4):
            x = saw(midi(bn), beat / 2) * 0.6 + np.sin(2 * np.pi * midi(bn) * np.arange(int(beat / 2 * SR)) / SR) * 0.8
            x = lp(x, 900) * env(beat / 2, 0.004, 0.18, 0.5, 0.03)
            madd(x, t0 + qq * beat + beat / 2, 0.42, 0.42)
        # plucky 16th arpeggio an octave up
        if b % 2 == 1 or b >= 6:
            for s in range(16):
                m_ = notes[arp_pat[s % 4]] + 12
                d = beat / 4
                x = lp(saw(midi(m_), d) + 0.5 * saw(midi(m_) * 1.005, d), 3800) * env(d, 0.002, 0.07, 0.0, 0.01)
                pan = 0.35 if s % 2 else -0.35
                madd(x, t0 + s * d, 0.22 * (1 - max(pan, 0)), 0.22 * (1 + min(pan, 0)))

ML *= side
MR *= side
L += ML
R += MR

# ---- master: fade out over the last bar, gentle glue, limit ------------------------------------
fade = np.ones(n)
fs, fe = int((end_t - bar * 0.75) * SR), int((end_t + 0.6) * SR)
fade[fs:fe] = np.linspace(1, 0, fe - fs)
fade[fe:] = 0
L *= fade
R *= fade
peak = max(np.abs(L).max(), np.abs(R).max()) or 1
L, R = np.tanh(L / peak * 1.4) * 0.89, np.tanh(R / peak * 1.4) * 0.89  # soft clip ~ -1 dBFS
out = np.stack([L, R], 1)[: int((end_t + 0.6) * SR)]

with wave.open(a.out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())

print(json.dumps({"bpm": a.bpm, "bar": bar, "bars": a.bars, "drop_at": drop_at, "root": root, "seconds": round(end_t, 3)}))
