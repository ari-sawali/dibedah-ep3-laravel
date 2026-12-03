# make_audio.py — Ep3: voice-over + SFX only (no music/backsound bed)
import numpy as np, json, wave
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
np.random.seed(7)
SR = 44100
cues = json.load(open('src/cues.json'))
DUR = cues['dur']
N = int(DUR * SR) + SR
sfx = np.zeros((N, 2)); vobuf = np.zeros((N, 2))

def tt(d): return np.arange(int(d * SR)) / SR
def place(buf, sig, t, pan=0.0, gain=1.0):
    i = int(t * SR)
    if i < 0 or i >= N: return
    n = min(len(sig), N - i)
    l = np.cos((pan + 1) * np.pi / 4) * 1.4142; r = np.sin((pan + 1) * np.pi / 4) * 1.4142
    buf[i:i+n, 0] += sig[:n] * gain * l; buf[i:i+n, 1] += sig[:n] * gain * r
def filt(x, kind, f, order=3): return sosfilt(butter(order, f, btype=kind, fs=SR, output='sos'), x)
def noise(d): return np.random.randn(int(d * SR))
def sweep_tone(d, f0, f1, curve=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** curve; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def sweep_noise(d, f0, f1, q=1.6):
    x = noise(d); out = np.zeros_like(x); W = 2048; H = 1024; win = np.hanning(W); nch = max(1, len(x) // H - 1)
    for k in range(nch):
        s = k * H; fc = f0 * (f1 / f0) ** (k / max(1, nch - 1)); seg = x[s:s+W]
        if len(seg) < W: break
        out[s:s+W] += filt(seg, 'band', [max(60, fc / q), min(SR / 2 - 500, fc * q)], 2) * win
    return out / (np.max(np.abs(out)) + 1e-9)

def clap():
    t = tt(.25); n = filt(noise(.25), 'band', [900, 3500], 2); e = np.exp(-t * 20) * 0.5
    for o in (0, .011, .022): e += np.exp(-np.clip(t - o, 0, None) * 120) * (t >= o)
    return n * e * 0.7
def impact():
    t = tt(1.6); return np.sin(2*np.pi*np.cumsum(28 + 70*np.exp(-t*5))/SR) * np.exp(-t*2.6) + filt(noise(1.6), 'low', 500, 2) * np.exp(-t*3.2) * 0.7
def thud():
    t = tt(.35); return np.sin(2*np.pi*np.cumsum(50 + 70*np.exp(-t*25))/SR) * np.exp(-t*12) + filt(noise(.35), 'low', 700, 2) * np.exp(-t*45) * 0.6
def pop():
    t = tt(.16); return np.sin(2*np.pi*np.cumsum(350 + 800*np.exp(-t*30))/SR) * np.exp(-t*30)
def plink():
    t = tt(.3); f = 700 + 900*np.exp(-t*25); return (np.sin(2*np.pi*np.cumsum(f)/SR) + .3*np.sin(4*np.pi*np.cumsum(f)/SR)) * np.exp(-t*16)
def tick(): return filt(noise(.03), 'high', 3000, 2) * np.exp(-tt(.03) * 160)
def bell(f, d=1.4):
    t = tt(d); s = 0
    for m, a, k in [(1, 1, 3), (2.76, .5, 5), (5.4, .3, 8), (8.93, .15, 12)]: s = s + a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k)
    return s * 0.6
def sparkle(t0, pan=0):
    for i, fq in enumerate([880, 1318, 1760, 2637, 3520]): place(sfx, bell(fq, .9) * 0.5, t0 + i*.055, pan + (i-2)*.2, 0.5)
def whoosh(t0, d, f0, f1, gain=.8, pan=0):
    x = sweep_noise(d, f0, f1); place(sfx, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, t0, pan, gain)
def riser(t0, d, gain=.8):
    x = sweep_noise(d, 250, 7000, 1.8); e = np.linspace(0, 1, len(x)) ** 2.2
    place(sfx, (x + sweep_tone(d, 180, 1500, 2.0) * .25) * e, t0, 0, gain)
def lock():
    t = tt(.14)
    click = filt(noise(.14), 'high', 2500, 2) * np.exp(-t * 90)
    blip = np.sign(np.sin(2*np.pi*np.cumsum(1300 - 900*(t/.14))/SR)) * np.exp(-t*55) * .35
    return click * .8 + blip + thud()[:len(t)] * .5
def glitch(d=.45):
    x = filt(noise(d), 'band', [400, 5200], 2)
    g = np.ones_like(x); step = int(.028 * SR)
    rng = np.random.RandomState(42)
    for s0 in range(0, len(x), step):
        g[s0:s0+step] = rng.choice([0.0, .25, 1.0, .6, 1.0])
    y = x * g
    tone = sweep_tone(d, 900, 120, 1.0) * .12 * g
    return (y * .8 + tone)

for e in cues['sfx']:
    t, ty, g, p, d = e['t'], e['type'], e.get('gain', .8), e.get('pan', 0), e.get('d')
    if   ty == 'impact': place(sfx, impact(), t, p, g)
    elif ty == 'thud':   place(sfx, thud(), t, p, g)
    elif ty == 'clap':   place(sfx, clap(), t, p, g)
    elif ty == 'pop':    place(sfx, pop(), t, p, g)
    elif ty == 'plink':  place(sfx, plink(), t, p, g)
    elif ty == 'tick':   place(sfx, tick(), t, p, g)
    elif ty == 'lock':   place(sfx, lock(), t, p, g)
    elif ty == 'glitch': place(sfx, glitch(d or .45), t, p, g)
    elif ty == 'ticks':
        x = t
        while x < t + d: place(sfx, tick(), x, p, g); x += e.get('step', .1)
    elif ty == 'bell':    place(sfx, bell(e.get('f', 1318)), t, p, g)
    elif ty == 'sparkle': sparkle(t, p)
    elif ty == 'whoosh':  whoosh(t, d or .5, e.get('f0', 300), e.get('f1', 5200), g, p)
    elif ty == 'riser':   riser(t, d or 1.2, g)
    elif ty == 'rise':    place(sfx, sweep_tone(d, e.get('f0', 250), e.get('f1', 1000), 1.3) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) * .2, t, p, g)
    elif ty == 'shimmer': place(sfx, filt(noise(d), 'high', 5000, 2) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) * .12, t, p, g)

# ---- VO: normalisasi RMS +-18.5 dBFS, tempatkan di cues
for v in cues['vo']:
    sr, data = wavfile.read('vo/' + v['file'])
    assert sr == SR, (sr, v['file'])
    x = data.astype(np.float64) / 32768.0
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9
    g = min(0.12 / rms, 10.0)
    peak = np.max(np.abs(x)) * g
    if peak > 0.92: g *= 0.92 / peak
    place(vobuf, x * g, v['start'], 0, 1.0)
    print('VO', v['file'], 'rms', round(float(rms), 4), 'gain', round(float(g), 2))

n = int(DUR * SR)
mix = np.tanh((sfx * 0.95 + vobuf * 1.05) * 0.9)[:n]
fo = int(.8 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = mix / np.max(np.abs(mix)) * .9
with wave.open('raw_mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('audio ok', n / SR, 'dtk')
print('DONE')
