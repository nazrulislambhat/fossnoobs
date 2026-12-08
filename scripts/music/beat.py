#!/usr/bin/env python3
"""
Original, royalty-free background music for FossNoobs Shorts, synthesised from scratch
(no samples, no third-party audio), so every track is ours to use anywhere.

  python3 scripts/music/beat.py --seed <slug> --style <style> --slides 7 --out media/<slug>/beat.wav

Styles (each has its own tempo range, drums, bass and instruments):
  house       122-126 BPM  four-on-the-floor, off-beat bass, pumping supersaw chords, plucky arp
  lofi         80-88  BPM  swung dusty drums, electric-piano 7th chords, vinyl crackle, warm low-pass
  synthwave   104-112 BPM  gated-reverb snare, driving octave bass, saw pads, bright arp lead
  trap        136-144 BPM  half-time snare, gliding 808, hi-hat rolls, dark bell melody
  dnb         170-176 BPM  breakbeat, detuned reese bass, airy pads
  garage      130-134 BPM  2-step kick pattern, shuffled hats, organ stabs, sub bass
  futurebass  146-152 BPM  half-time beat, wobbling supersaw chord chops, sparkly pluck lead
  tropical     98-104 BPM  claps and shakers, marimba hook, warm pads, bouncy bass

The seed picks the exact tempo, key, chord progression, patterns and sound settings, so no two
Shorts share a track even within a style. Every slide change lands on a downbeat: each slide is
`slide_bars` bars long, the first slide is the intro, and the beat drops on the second slide.

Prints JSON: {"style","bpm","bar","slide_bars","bars","pulse_beats","root","seconds"}.
pulse_beats is how often (in beats) the video should pulse with the kick (0 = no pulse).
"""
import argparse, hashlib, json, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
STYLES = ["house", "lofi", "synthwave", "trap", "dnb", "garage", "futurebass", "tropical"]

ap = argparse.ArgumentParser()
ap.add_argument("--seed", default="fossnoobs")
ap.add_argument("--style", default="", help="one of: " + ", ".join(STYLES) + " (default: picked by seed)")
ap.add_argument("--slides", type=int, default=7)
ap.add_argument("--out", required=True)
a = ap.parse_args()

rng = np.random.default_rng(int(hashlib.sha256((a.seed + a.style).encode()).hexdigest()[:8], 16))
style = a.style or STYLES[int(rng.integers(len(STYLES)))]
assert style in STYLES, f"unknown style {style}"

CFG = {  # (bpm range, bars per slide, video pulse every N beats; 0 = none)
    "house": ((122, 126), 2, 1), "lofi": ((80, 88), 2, 0), "synthwave": ((104, 112), 2, 2),
    "trap": ((136, 144), 2, 2), "dnb": ((170, 176), 4, 2), "garage": ((130, 134), 2, 2),
    "futurebass": ((146, 152), 2, 2), "tropical": ((98, 104), 2, 1),
}[style]
bpm = float(int(rng.integers(CFG[0][0], CFG[0][1] + 1)))
slide_bars, pulse_beats = CFG[1], CFG[2]
beat = 60.0 / bpm
bar = beat * 4
bars = a.slides * slide_bars
drop_at = slide_bars * bar          # the beat drops when the second slide appears
end_t = bars * bar
n = int(SR * (end_t + 1.5))

# ---------------------------------------------------------------------------------- buses
DL, DR = np.zeros(n), np.zeros(n)   # drums (not ducked)
ML, MR = np.zeros(n), np.zeros(n)   # music (ducked by the sidechain)
side = np.ones(n)

def put(L, R, x, t, g=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= n or i < 0:
        return
    x = x[: n - i]
    L[i:i + len(x)] += x * g * (1 - max(pan, 0))
    R[i:i + len(x)] += x * g * (1 + min(pan, 0))

def drum(x, t, g=1.0, pan=0.0):
    put(DL, DR, x, t, g, pan)

def mus(x, t, g=1.0, pan=0.0):
    put(ML, MR, x, t, g, pan)

def duck(t, depth=0.75, length=0.22):
    i = int(t * SR)
    m = min(int(length * SR), n - i)
    if m > 0:
        side[i:i + m] = np.minimum(side[i:i + m], (1 - depth) + depth * np.linspace(0, 1, m) ** 1.5)

# ---------------------------------------------------------------------------------- dsp helpers
def _sos(kind, f, order=2):
    f = np.clip(np.atleast_1d(np.asarray(f, float)), 20, SR / 2 - 200) / (SR / 2)
    return butter(order, f if len(f) > 1 else f[0], kind, output="sos")

def lp(x, f, o=2): return sosfilt(_sos("low", f, o), x)
def hp(x, f, o=2): return sosfilt(_sos("high", f, o), x)
def bp(x, lo, hi): return sosfilt(_sos("band", [lo, hi]), x)
def T(d): return np.arange(int(d * SR)) / SR
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)

def env(d, at=0.003, dec=0.1, sus=0.0, rel=0.03):
    m = max(1, int(d * SR))
    e = np.full(m, float(sus))
    na, nd = min(max(1, int(at * SR)), m), max(1, int(dec * SR))
    e[:na] = np.linspace(0, 1, na)
    seg = e[na:na + nd]
    e[na:na + nd] = np.linspace(1, sus, len(seg))
    nr = min(int(rel * SR), m)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e

def saw(f, d): return 2 * ((T(d) * f + rng.random()) % 1) - 1
def sq(f, d, pw=0.5): return np.where((T(d) * f + rng.random()) % 1 < pw, 1.0, -1.0)
def sine(f, d): return np.sin(2 * np.pi * f * T(d))

def supersaw(f, d, voices=5, det=0.18):
    return sum(saw(f * 2 ** (dv / 12), d) for dv in np.linspace(-det, det, voices)) / voices

def reverb(x, decay=1.2, mix=0.25, bright=6000):
    m = int(decay * SR)
    ir = lp(rng.standard_normal(m), bright) * np.exp(-np.linspace(0, 6, m))
    wet = fftconvolve(x, ir)[: len(x)]
    wet *= (np.abs(x).max() or 1) / (np.abs(wet).max() or 1)
    return x * (1 - mix) + wet * mix

# ---------------------------------------------------------------------------------- instruments
def kick(f0=150, f1=45, dec=7.5, click=0.25, d=0.42):
    t = T(d)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec)
    return np.tanh((body + hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 300) * click) * 1.6)

def snare(tone=190, dec=16, noise=0.8, d=0.3):
    t = T(d)
    return np.sin(2 * np.pi * tone * t) * np.exp(-t * 30) * 0.6 + bp(rng.standard_normal(len(t)), 1200, 8000) * np.exp(-t * dec) * noise

def clap(d=0.3):
    t = T(d)
    e = np.exp(-t * 18)
    for off in (0.0, 0.011, 0.022):
        k = int(off * SR)
        e[k:k + int(0.006 * SR)] += 0.8
    return bp(rng.standard_normal(len(t)), 900, 5000) * e * 0.9

def hat(open_=False, tone=7500):
    t = T(0.25 if open_ else 0.06)
    return hp(rng.standard_normal(len(t)), tone) * np.exp(-t * (14 if open_ else 70))

def shaker(d=0.09):
    t = T(d)
    return bp(rng.standard_normal(len(t)), 4000, 12000) * np.sin(np.pi * t / d) ** 2

def rim(d=0.08):
    t = T(d)
    return (np.sin(2 * np.pi * 1700 * t) + 0.5 * np.sin(2 * np.pi * 820 * t)) * np.exp(-t * 60)

def epiano(f, d, bright=1.0):
    t = T(d)
    x = np.sin(2 * np.pi * f * t + 1.8 * bright * np.exp(-t * 3) * np.sin(2 * np.pi * f * t))
    x += 0.12 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 30)  # tine "ding"
    return x * env(d, 0.004, 0.6, 0.35, 0.15) * (1 + 0.15 * np.sin(2 * np.pi * 5 * t))  # tremolo

def bell(f, d):
    t = T(d)
    return sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for g, r, k in ((1, 1, 3), (0.5, 2.76, 6), (0.3, 5.4, 10), (0.15, 8.9, 16)))

def marimba(f, d):
    t = T(d)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 25)) * np.exp(-t * 9)

def organ(f, d):
    t = T(d)
    return sum(g * np.sin(2 * np.pi * f * r * t) for g, r in ((1, 1), (0.6, 2), (0.4, 3), (0.25, 4), (0.15, 6))) / 2.4

def pluck(f, d, cut=3800):
    return lp(saw(f, d) + 0.5 * saw(f * 1.005, d), cut) * env(d, 0.002, 0.08, 0.0, 0.01)

def b808(f, d, glide_from=None):
    t = T(d)
    fr = np.full(len(t), f) if glide_from is None else f + (glide_from - f) * np.exp(-t * 18)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(fr) / SR) * 2.2) * env(d, 0.003, d * 0.8, 0.6, 0.06)

def reese(f, d, cut=700):
    return lp(saw(f * 0.995, d) + saw(f * 1.006, d) + 0.6 * sine(f / 2, d), cut) / 2.2

def pad(notes, d, cut=2500, det=0.1):
    return lp(sum(supersaw(midi(m), d, 3, det) for m in notes) / len(notes), cut) * env(d, 0.25, 0.4, 0.8, 0.3)

def noise_riser(d):
    t = T(d)
    x = rng.standard_normal(len(t))
    out = np.concatenate([lp(x[i:i + 2205], 300 + 9000 * (i / len(t)) ** 2) for i in range(0, len(t), 2205)])[: len(t)]
    return out * (t / d) ** 2

def impact(d=1.2):
    t = T(d)
    return (np.sin(2 * np.pi * 50 * t) * 0.8 + lp(rng.standard_normal(len(t)), 2500) * 0.4) * np.exp(-t * 4)

def vinyl(d):
    x = np.zeros(int(d * SR))
    k = rng.integers(0, len(x), int(d * 18))
    x[k] = rng.uniform(-1, 1, len(k))
    return lp(x, 4000) * 0.6 + lp(rng.standard_normal(len(x)), 1200) * 0.02

# ---------------------------------------------------------------------------------- harmony
root = int(rng.integers(50, 60))
MINOR = [0, 2, 3, 5, 7, 8, 10]
PROGS = [[0, 5, 2, 6], [0, 6, 5, 6], [0, 3, 5, 4], [5, 6, 0, 0], [0, 5, 3, 4], [3, 0, 6, 5], [0, 2, 6, 5]]
prog = PROGS[int(rng.integers(len(PROGS)))]

def scale_note(i): return root + MINOR[i % 7] + 12 * (i // 7)

def chord_at(b, seventh=False):
    """Chord for bar b: a triad (or 7th chord) on the progression's scale degree."""
    deg = prog[b % 4]
    return [scale_note(deg + k) for k in ((0, 2, 4, 6) if seventh else (0, 2, 4))]

def bass_note(b):
    m = scale_note(prog[b % 4]) - 24
    return m + 12 if m < 33 else m

def choose(options): return options[int(rng.integers(len(options)))]
def bar_t(b, beat_pos=0.0): return b * bar + beat_pos * beat
def in_drop(b): return b * bar >= drop_at - 1e-6
def last(b): return b == bars - 1

def riser_into_drop(g=0.35):
    d = min(1.6, drop_at * 0.8)
    mus(noise_riser(d), drop_at - d, g)
    drum(impact(), drop_at, 0.5)

# ---------------------------------------------------------------------------------- styles
def style_house():
    K, C, HO, HC = kick(), clap(), hat(True), hat()
    arp = choose([[0, 1, 2, 1], [0, 2, 1, 2], [0, 1, 2, 3], [2, 1, 0, 1]])
    for b in range(bars):
        ch = chord_at(b)
        notes = ch + [ch[0] + 12]
        for q in range(4):
            t = bar_t(b, q)
            if in_drop(b) and not (last(b) and q >= 2):
                drum(K, t, 0.85); duck(t)
            if in_drop(b) and q in (1, 3):
                drum(C, t, 0.55, 0.05)
            if b >= 1:
                drum(HO, t + beat / 2, 0.22 if in_drop(b) else 0.12, -0.2)
                if in_drop(b):
                    drum(HC, t + beat / 4, 0.12, 0.25); drum(HC, t + 3 * beat / 4, 0.09, 0.25)
        cut = 5200 if in_drop(b) else 1600 + 1400 * b
        for pan in (-0.6, 0.6):
            x = lp(sum(supersaw(midi(m), bar, 4, 0.14) for m in notes) / len(notes), cut) * env(bar, 0.02, 0.3, 0.75, 0.08)
            mus(x, bar_t(b), 0.5 if in_drop(b) else 0.9, pan)
        if in_drop(b):
            bn = midi(bass_note(b))
            for q in range(4):
                x = lp(saw(bn, beat / 2) * 0.6 + sine(bn, beat / 2) * 0.8, 900) * env(beat / 2, 0.004, 0.18, 0.5, 0.03)
                mus(x, bar_t(b, q + 0.5), 0.45)
            if b % 2 or b >= 6:
                for s in range(16):
                    mus(pluck(midi(notes[arp[s % 4]] + 12), beat / 4), bar_t(b, s / 4), 0.2, 0.35 if s % 2 else -0.35)
    riser_into_drop()

def style_lofi():
    K, S, HC, R = kick(110, 50, 9, 0.05, 0.35), snare(180, 20, 0.5), hat(tone=6000), rim()
    swing = 0.12 * beat
    kick_pat = choose([[0, 2.5], [0, 1.75, 2.5], [0, 2.25, 2.75]])
    melody = choose([[4, 2, 0], [2, 4, 7], [7, 4, 2]])
    for b in range(bars):
        voice = chord_at(b, True)
        voice[0] += 12  # open voicing
        for i, m in enumerate(sorted(voice)):  # gently strummed electric piano
            mus(epiano(midi(m), bar * 0.98, 0.8), bar_t(b) + i * 0.018, 0.22 if in_drop(b) else 0.3)
        if in_drop(b) and not last(b):
            for k in kick_pat:
                drum(K, bar_t(b, k), 0.8)
            for q in (1, 3):
                drum(S, bar_t(b, q) + 0.01, 0.45)
            for e in range(8):
                drum(HC, bar_t(b, e / 2) + (swing if e % 2 else 0), 0.1 if e % 2 else 0.14, 0.2)
            if b % 2:
                drum(R, bar_t(b, 3.5) + swing, 0.15, -0.3)
            bn = midi(bass_note(b))
            for q, l in ((0, 1.4), (2.5, 1.2)):
                mus(lp(sine(bn, l * beat) + 0.3 * sine(bn * 2, l * beat), 500) * env(l * beat, 0.01, 0.3, 0.7, 0.1), bar_t(b, q), 0.6)
        if b % 2 == 1 and b > 1:  # a little melody every other bar
            for j, step in enumerate(melody):
                mus(epiano(midi(scale_note(step) + 12), beat * 0.9, 1.3), bar_t(b, 1.5 + j * 0.75) + swing, 0.12)
    drum(vinyl(end_t + 1), 0, 0.5)

def style_synthwave():
    K, HC = kick(140, 48, 6.5, 0.2), hat(tone=8000)
    m = int(0.28 * SR)
    gated = reverb(snare(200, 9, 0.9, 0.5), 0.6, 0.6)[:m] * np.linspace(1, 0.6, m)
    for b in range(bars):
        ch = chord_at(b)
        mus(pad(ch + [ch[0] + 12], bar, 2400 if in_drop(b) else 1200, 0.12), bar_t(b), 0.5, -0.3)
        mus(pad(ch, bar, 2000, 0.07), bar_t(b), 0.35, 0.3)
        if in_drop(b) and not last(b):
            for q in range(4):
                drum(K, bar_t(b, q), 0.8); duck(bar_t(b, q), 0.4)
            for q in (1, 3):
                drum(gated, bar_t(b, q), 0.6)
            for e in range(8):
                drum(HC, bar_t(b, e / 2), 0.1, 0.3)
            bn = bass_note(b)
            for e in range(8):
                f = midi(bn + (12 if e % 2 else 0))
                mus(lp(saw(f, beat / 2) + sq(f, beat / 2, 0.3) * 0.4, 1200) * env(beat / 2, 0.003, 0.12, 0.4, 0.02), bar_t(b, e / 2), 0.4)
            if b >= 2 * slide_bars:
                arp = [ch[0], ch[1], ch[2], ch[1] + 12]
                for s in range(16):
                    x = lp(sq(midi(arp[s % 4] + 12), beat / 4, 0.25), 5000) * env(beat / 4, 0.002, 0.1, 0.0, 0.01)
                    mus(x, bar_t(b, s / 4), 0.11, 0.4 if s % 2 else -0.4)
    riser_into_drop(0.25)

def style_trap():
    K, S, HC, HO = kick(170, 50, 10, 0.3, 0.3), snare(220, 12, 1.0), hat(tone=9000), hat(True, 8000)
    melody = choose([[0, 3, 4, 3, 2, 0], [4, 3, 0, 3, 7, 4], [0, 2, 3, 4, 3, 2]])
    for b in range(bars):
        ch = chord_at(b)
        mus(pad(ch, bar, 1400, 0.06), bar_t(b), 0.3)
        for j, step in enumerate(melody):
            mus(bell(midi(scale_note(step) + 12), beat * 1.5), bar_t(b, j * 0.66), 0.13, 0.2)
        if in_drop(b) and not last(b):
            drum(K, bar_t(b, 0), 0.8)
            drum(S, bar_t(b, 2), 0.7)
            bn = bass_note(b)
            hits = choose([[0, 1.5, 3.25], [0, 0.75, 2.5], [0, 1.75, 2.75, 3.5]])
            prev = None
            for h in hits:
                if h:
                    drum(K, bar_t(b, h), 0.55)
                f = midi(bn + (12 if h == hits[-1] and b % 2 else 0))
                mus(b808(f, beat * 1.2, prev), bar_t(b, h), 0.7)
                prev = f
            for s in range(16):  # hats, with a triplet roll every other bar
                if s in (11, 12) and b % 2:
                    for r in range(3):
                        drum(HC, bar_t(b, s / 4 + r / 12), 0.09, 0.3)
                else:
                    drum(HC, bar_t(b, s / 4), 0.11 if s % 2 == 0 else 0.07, 0.3)
            drum(HO, bar_t(b, 3.5), 0.08, -0.2)
    riser_into_drop(0.3)

def style_dnb():
    K, S, HC = kick(160, 50, 11, 0.35, 0.3), snare(230, 14, 1.0), hat(tone=9000)
    for b in range(bars):
        ch = chord_at(b // 2)
        if b % 2 == 0:
            mus(pad(ch + [ch[0] + 12], bar * 2, 3500 if in_drop(b) else 1500, 0.15), bar_t(b), 0.4)
        if in_drop(b) and not last(b):
            for k in choose([[0, 2.5], [0, 1.5, 2.5]]):
                drum(K, bar_t(b, k), 0.85)
            for q in (1, 3):
                drum(S, bar_t(b, q), 0.65)
            drum(S, bar_t(b, 3.75), 0.15)  # ghost note
            for e in range(8):
                drum(HC, bar_t(b, e / 2 + 0.25), 0.1, 0.25)
            mus(reese(midi(bass_note(b // 2)), bar, 500 + 300 * np.sin(b)) * env(bar, 0.01, 0.2, 0.9, 0.05), bar_t(b), 0.5)
    riser_into_drop(0.3)

def style_garage():
    K, S, HC, R = kick(150, 48, 9, 0.2, 0.35), snare(200, 16, 0.8), hat(tone=8500), rim()
    swing = 0.1 * beat
    stab_pats = [choose([[0.75, 2.25, 3.0], [0.5, 1.75, 3.25]]), choose([[0.75, 1.5, 3.0], [0.25, 2.25, 3.5]])]
    for b in range(bars):
        ch = chord_at(b, True)
        for s in stab_pats[b % 2]:
            x = sum(organ(midi(m), beat * 0.4) for m in ch) / len(ch) * env(beat * 0.4, 0.005, 0.1, 0.5, 0.05)
            mus(x, bar_t(b, s), 0.45 if in_drop(b) else 0.3)
        if in_drop(b) and not last(b):
            for k in (0, 2.5):
                drum(K, bar_t(b, k), 0.85); duck(bar_t(b, k), 0.45, 0.18)
            for q in (1, 3):
                drum(S, bar_t(b, q), 0.55)
            for s in range(1, 16, 2):
                drum(HC, bar_t(b, s / 4) + swing, 0.1, 0.3)
            drum(R, bar_t(b, 1.75) + swing, 0.12, -0.3)
            bn = midi(bass_note(b))
            for q, l in ((0, 0.75), (1.5, 0.5), (2.5, 1.0)):
                mus(sine(bn, l * beat) * env(l * beat, 0.005, 0.2, 0.8, 0.05), bar_t(b, q), 0.6)
    riser_into_drop(0.25)

def style_futurebass():
    K, S, C, HC = kick(160, 50, 9, 0.25), snare(210, 13, 0.9), clap(), hat(tone=9000)
    chop = choose([[0, 0.75, 1.5, 2.5, 3.0], [0, 1.0, 1.5, 2.75, 3.5], [0, 0.5, 1.5, 2.0, 3.0]])
    for b in range(bars):
        ch = chord_at(b)
        notes = ch + [ch[0] + 12, ch[1] + 12]
        if in_drop(b) and not last(b):
            d = beat * 0.6
            wob = 1 + 0.012 * np.sin(2 * np.pi * 6 * T(d))
            for s in chop:  # supersaw chord chops with a pitch wobble
                x = sum(lp(2 * ((np.cumsum(midi(m) * wob) / SR + rng.random()) % 1) - 1, 6000) for m in notes) / len(notes)
                mus(x * env(d, 0.01, 0.2, 0.7, 0.05), bar_t(b, s), 0.7)
            drum(K, bar_t(b, 0), 0.85); duck(bar_t(b, 0), 0.8, 0.35)
            drum(K, bar_t(b, 2.5), 0.6); duck(bar_t(b, 2.5), 0.6, 0.25)
            drum(S, bar_t(b, 2), 0.55); drum(C, bar_t(b, 2), 0.4)
            for e in range(8):
                drum(HC, bar_t(b, e / 2), 0.09, 0.3)
            for j in range(8):  # sparkle lead
                if (j + b) % 3 != 2:
                    mus(pluck(midi(notes[(j * 2) % len(notes)] + 12), beat / 2, 6000), bar_t(b, j / 2), 0.12, 0.4 if j % 2 else -0.4)
            mus(b808(midi(bass_note(b) + 12), bar * 0.9), bar_t(b), 0.35)
        else:
            mus(pad(notes, bar, 1600 + 600 * b, 0.12), bar_t(b), 0.6)
    riser_into_drop(0.35)

def style_tropical():
    K, C, SH = kick(130, 50, 9, 0.15, 0.35), clap(), shaker()
    hook = choose([[0, 2, 4, 2, 4, 7, 4, 2], [4, 4, 2, 0, 2, 4, 7, 7], [7, 4, 2, 4, 0, 2, 4, 2]])
    for b in range(bars):
        mus(pad(chord_at(b), bar, 2200, 0.05), bar_t(b), 0.35, -0.2)
        if b >= 1:
            for j, step in enumerate(hook):
                if j % 4 != 3 or b % 2:
                    mus(marimba(midi(scale_note(step) + 12), beat * 0.5), bar_t(b, j / 2), 0.25, 0.2)
        if in_drop(b) and not last(b):
            for q in range(4):
                drum(K, bar_t(b, q), 0.75); duck(bar_t(b, q), 0.35)
            for q in (1, 3):
                drum(C, bar_t(b, q), 0.5)
            for s in range(16):
                drum(SH, bar_t(b, s / 4), 0.07 if s % 2 else 0.1, 0.3)
            bn = bass_note(b)
            for q, up in ((0, 0), (0.75, 12), (1.5, 0), (2.5, 0), (3.25, 12)):
                f = midi(bn + up)
                mus(lp(sine(f, beat / 2) + 0.3 * saw(f, beat / 2), 800) * env(beat / 2, 0.004, 0.15, 0.4, 0.03), bar_t(b, q), 0.5)
    riser_into_drop(0.2)

globals()["style_" + style]()

# ---------------------------------------------------------------------------------- master
L, R = DL + ML * side, DR + MR * side
if style == "lofi":  # warm, slightly dull "tape" sound
    L, R = lp(L, 5500), lp(R, 5500)
# Lift a too-quiet intro so it sits about 8 dB under the drop (it's on screen with the title).
i0, i1 = int(drop_at * SR), int(min(end_t, drop_at + 4 * bar) * SR)
rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-9
want = rms(L[i0:i1]) * 10 ** (-8 / 20)
have = rms(L[: i0])
if have < want:
    g = np.ones(n)
    g[:i0] = min(want / have, 6.0)
    ramp = int(0.05 * SR)
    g[i0 - ramp:i0] = np.linspace(g[0], 1, ramp)
    L, R = L * g, R * g
fade = np.ones(n)
fs, fe = int((end_t - bar * 0.75) * SR), int((end_t + 0.6) * SR)
fade[fs:fe] = np.linspace(1, 0, fe - fs)
fade[fe:] = 0
L, R = L * fade, R * fade
peak = max(np.abs(L).max(), np.abs(R).max()) or 1
L, R = np.tanh(L / peak * 1.4) * 0.89, np.tanh(R / peak * 1.4) * 0.89  # glue + limit to about -1 dBFS
out = np.stack([L, R], 1)[: int((end_t + 0.6) * SR)]

with wave.open(a.out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())

print(json.dumps({"style": style, "bpm": bpm, "bar": bar, "slide_bars": slide_bars, "bars": bars,
                  "pulse_beats": pulse_beats, "root": root, "seconds": round(end_t, 3)}))
