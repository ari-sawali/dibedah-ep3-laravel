# make_cues.py -> src/cues.json  (SATU-SATUNYA sumber timing: komposisi + audio)
import difflib
import json
import re
from scipy.io import wavfile

FPS = 30
GAP = 0.25
LEAD = 0.10
TAIL = 3.0

SEG = [
    "Laravel baru aja rilis di Rust dan Go. Bukan project komunitas, ini resmi dari Taylor Otwell. Dan benchmark-nya, PHP-nya kalah delapan belas kali lipat.",
    "Laravel Rust, beta sejak 1 Desember. Framework-nya ditulis ulang dari nol pakai Rust, basisnya Axum dan Tokio, full async, dan hasil compile-nya cuma satu file binary. Nggak ada interpreter, nggak ada boot cycle.",
    "Fiturnya hampir setara Laravel PHP: routing, ORM, queue, mail, auth, session, sampai Inertia buat React dan Vue. Uniknya, mayoritas kodenya ditulis AI agent, dan tiap aplikasi baru udah dibekali skill buat AI agent.",
    "Tapi ini masih beta. Belum ada Blade, migration baru bisa maju doang, belum bisa rollback.",
    "Sehari setelahnya, Laravel Go nyusul. Isinya setara, tapi dibangun murni di atas library bawaan Go, tanpa framework pihak ketiga. Kata Otwell: Rust buat kecepatan maksimal, Go buat yang hampir sama kencang tapi bahasanya simpel dan compile-nya hitungan detik.",
    "Benchmark resmi Laravel, aplikasi dan server yang sama: Laravel Rust tembus 1.774 request per detik. Laravel PHP? Cuma 97. Itu 18 kali lipat.",
    "Tapi jujur-jujuran: di beban normal, latency semua framework mirip-mirip aja. Menangnya Rust di resource: CPU cuma 4 persen dan RAM 16 MB, lawan PHP yang 52 persen CPU dan 134 MB RAM. Artinya biaya server jauh lebih murah, dan tahan lonjakan traffic.",
    "Laravel PHP mati? Nggak. Otwell janji rilis mingguan PHP tetap jalan, tiga framework ini dikembangkan barengan. Jadi nggak ada alasan rewrite aplikasi lo sekarang. Statusnya masih beta, versi stabilnya baru datang sekitar 6 sampai 8 minggu lagi. Skill Laravel lo sekarang bisa pindah ke bahasa compiled, itu aja udah gede. Lo tim Rust, tim Go, atau tetap PHP? Tulis jawaban lo di komentar, simpan videonya, dan follow buat episode DIBEDAH berikutnya.",
]

# Measure WAV durations and lay out VO segments sequentially
vo = []
t = LEAD
for i in range(len(SEG)):
    sr, data = wavfile.read(f"vo/f{i + 1}.wav")
    dur = round(len(data) / sr, 3)
    vo.append(dict(file=f"f{i + 1}.wav", start=round(t, 3), dur=dur))
    t += dur + GAP
VO_END = t - GAP
DUR = round(VO_END + TAIL, 2)

# Scene boundaries = starts of segments 2..8 (scene 1 starts at 0)
bounds = [round(v["start"], 2) for v in vo[1:]]
S = [v["start"] for v in vo]

# Load Whisper word-level timestamps (local to each segment)
with open("vo/wordtimes.json") as f:
    wordtimes = json.load(f)


def normalize(token):
    return re.sub(r"[^a-z0-9]", "", token.lower())


script_tokens = [s.split() for s in SEG]
whisper_words = [wordtimes[f"s{i + 1}"] for i in range(len(SEG))]
seg_maps = []

for seg_i in range(len(SEG)):
    script_norm = [normalize(tok) for tok in script_tokens[seg_i]]
    whisper_norm = [normalize(w["w"]) for w in whisper_words[seg_i]]
    sm = difflib.SequenceMatcher(None, script_norm, whisper_norm, autojunk=False)
    mapping = {}
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                mapping[i1 + k] = j1 + k
        elif tag == "replace":
            slen = i2 - i1
            wlen = j2 - j1
            for s in range(i1, i2):
                if slen == 1:
                    mapping[s] = j1
                else:
                    mapping[s] = j1 + round((s - i1) * (wlen - 1) / (slen - 1))
        # 'delete' left unmapped (interpolated in T); 'insert' ignored
    seg_maps.append(mapping)


def T(seg_i, script_idx, which="s"):
    """Return local timestamp ('s' or 'e') for script_idx in segment seg_i."""
    mapping = seg_maps[seg_i]
    wtoks = whisper_words[seg_i]
    seg_dur = vo[seg_i]["dur"]
    n_tok = len(script_tokens[seg_i])

    if script_idx in mapping:
        val = wtoks[mapping[script_idx]][which]
    else:
        left_idx = max((k for k in mapping if k < script_idx), default=None)
        right_idx = min((k for k in mapping if k > script_idx), default=None)
        if left_idx is not None and right_idx is not None:
            t_left = wtoks[mapping[left_idx]][which]
            t_right = wtoks[mapping[right_idx]][which]
            frac = (script_idx - left_idx) / (right_idx - left_idx)
            val = t_left + frac * (t_right - t_left)
        elif right_idx is not None:
            t_right = wtoks[mapping[right_idx]][which]
            frac = (script_idx + 1) / (right_idx + 1)
            val = frac * t_right
        elif left_idx is not None:
            t_left = wtoks[mapping[left_idx]][which]
            frac = (script_idx - left_idx) / max(n_tok - left_idx, 1)
            val = t_left + frac * (seg_dur - t_left)
        else:
            val = seg_dur * script_idx / max(n_tok, 1)
    return max(0.0, min(seg_dur, val))


def check_anchor(name, seg_i, script_idx):
    if script_idx not in seg_maps[seg_i]:
        tok = script_tokens[seg_i][script_idx]
        print(f"WARNING: event anchor '{name}' (seg={seg_i}, idx={script_idx}, token='{tok}') fell back to interpolation")


EVENT_ANCHORS = [
    ("rust_in", 0, 5),
    ("go_in", 0, 7),
    ("stamp_otwell", 0, 14),
    ("x18_slam", 0, 20),
    ("term_in", 1, 6),
    ("compile0", 1, 7),
    ("binary_slam", 1, 23),
    ("no_interp", 1, 26),
    ("chips0", 2, 5),
    ("chips_step_start", 2, 5),
    ("chips_step_end", 2, 12),
    ("ai_stat", 2, 18),
    ("skill_badge", 2, 29),
    ("beta_stamp", 3, 3),
    ("blade_x", 3, 6),
    ("rollback_x", 3, 14),
    ("zero_chip", 4, 15),
    ("vs_in", 4, 19),
    ("count0", 5, 10),
    ("rust_slam", 5, 14),
    ("php_in", 5, 17),
    ("bench_x18", 5, 20),
    ("lat_in", 6, 5),
    ("cpu_in", 6, 14),
    ("ram_in", 6, 19),
    ("murah_in", 6, 32),
    ("verdict_in", 7, 3),
    ("fw_chips", 7, 11),
    ("stable_in", 7, 27),
    ("question_in", 7, 50),
    ("cta_komen", 7, 58),
    ("cta_simpan", 7, 63),
    ("cta_follow", 7, 66),
]
for name, seg_i, idx in EVENT_ANCHORS:
    check_anchor(name, seg_i, idx)

S0, S1, S2, S3, S4, S5, S6, S7 = S

ev = dict(
    # adegan 1 — hook
    rust_in=S0 + T(0, 5),
    go_in=S0 + T(0, 7),
    stamp_otwell=S0 + T(0, 14),
    x18_slam=S0 + T(0, 20),
    # adegan 2 — rust intro
    term_in=S1 + T(1, 6),
    compile0=S1 + T(1, 7),
    binary_slam=S1 + T(1, 23),
    no_interp=S1 + T(1, 26),
    # adegan 3 — rust fitur
    chips0=S2 + T(2, 5),
    chips_step=(T(2, 12) - T(2, 5)) / 6,
    ai_stat=S2 + T(2, 18),
    skill_badge=S2 + T(2, 29),
    # adegan 4 — rust gap
    beta_stamp=S3 + T(3, 3),
    blade_x=S3 + T(3, 6),
    rollback_x=S3 + T(3, 14),
    # adegan 5 — go
    go_panel=S4 + 0.30,
    zero_chip=S4 + T(4, 15),
    vs_in=S4 + T(4, 19),
    # adegan 6 — benchmark
    count0=S5 + T(5, 10),
    rust_slam=S5 + T(5, 14, "e"),
    php_in=S5 + T(5, 17),
    bench_x18=S5 + T(5, 20),
    # adegan 7 — caveat
    lat_in=S6 + T(6, 5),
    cpu_in=S6 + T(6, 14),
    ram_in=S6 + T(6, 19),
    murah_in=S6 + T(6, 32),
    # adegan 8 — verdict
    verdict_in=S7 + T(7, 3),
    fw_chips=S7 + T(7, 11),
    stable_in=S7 + T(7, 27),
    question_in=S7 + T(7, 50),
    logo_in=S7 + T(7, 50),
    cta_komen=S7 + T(7, 58),
    cta_simpan=S7 + T(7, 63),
    cta_follow=S7 + T(7, 66),
    final=DUR - 0.75,
)
ev = {k: round(v, 2) for k, v in ev.items()}

# SFX — RESTRAINED (gain di bawah level Ep2; backsound juga di-duck lebih dalam di make_audio.py)
sfx = []
sfx += [dict(t=0.0, type="impact", gain=0.7)]
sfx += [dict(t=b - 0.30, type="whoosh", d=0.5, gain=0.55) for b in bounds]
sfx += [dict(t=b, type="thud", gain=0.3) for b in bounds]
# adegan 1
sfx += [dict(t=ev["rust_in"], type="thud", gain=0.7), dict(t=ev["go_in"], type="thud", gain=0.7)]
sfx += [dict(t=ev["stamp_otwell"], type="impact", gain=0.75), dict(t=ev["stamp_otwell"], type="bell", f=392, gain=0.4)]
sfx += [dict(t=ev["x18_slam"], type="impact", gain=0.85), dict(t=ev["x18_slam"], type="clap", gain=0.55)]
# adegan 2
sfx += [dict(t=ev["compile0"], type="ticks", d=ev["binary_slam"] - ev["compile0"], step=0.09, gain=0.3)]
sfx += [dict(t=ev["binary_slam"], type="thud", gain=0.75), dict(t=ev["binary_slam"], type="bell", f=523, gain=0.4)]
sfx += [dict(t=ev["no_interp"], type="glitch", d=0.4, gain=0.5)]
# adegan 3
sfx += [dict(t=ev["chips0"] + i * ev["chips_step"], type="pop", gain=0.45) for i in range(7)]
sfx += [dict(t=ev["ai_stat"], type="ticks", d=1.6, step=0.08, gain=0.3)]
sfx += [dict(t=ev["ai_stat"] + 1.65, type="bell", f=659, gain=0.4)]
sfx += [dict(t=ev["skill_badge"], type="sparkle", gain=0.5)]
# adegan 4
sfx += [dict(t=ev["beta_stamp"], type="thud", gain=0.7)]
sfx += [dict(t=ev["blade_x"], type="lock", gain=0.5), dict(t=ev["rollback_x"], type="lock", gain=0.5)]
# adegan 5
sfx += [dict(t=ev["zero_chip"], type="pop", gain=0.5), dict(t=ev["zero_chip"], type="bell", f=587, gain=0.35)]
sfx += [dict(t=ev["vs_in"], type="whoosh", d=0.45, gain=0.5)]
# adegan 6
sfx += [dict(t=ev["count0"], type="ticks", d=ev["rust_slam"] - ev["count0"], step=0.07, gain=0.35)]
sfx += [dict(t=ev["rust_slam"], type="thud", gain=0.8), dict(t=ev["rust_slam"], type="bell", f=392, gain=0.45)]
sfx += [dict(t=ev["php_in"], type="thud", gain=0.55)]
sfx += [dict(t=ev["bench_x18"] - 0.8, type="riser", d=0.8, gain=0.55)]
sfx += [dict(t=ev["bench_x18"], type="impact", gain=0.9), dict(t=ev["bench_x18"], type="clap", gain=0.6)]
# adegan 7
sfx += [dict(t=ev["cpu_in"], type="ticks", d=1.7, step=0.08, gain=0.3)]
sfx += [dict(t=ev["ram_in"], type="ticks", d=1.7, step=0.08, gain=0.3)]
sfx += [dict(t=ev["murah_in"], type="bell", f=523, gain=0.4)]
# adegan 8
sfx += [dict(t=ev["fw_chips"] + i * 0.3, type="pop", gain=0.45) for i in range(3)]
sfx += [dict(t=ev["question_in"] + i * 0.28, type="pop", gain=0.45) for i in range(3)]
sfx += [dict(t=ev["cta_komen"], type="pop", gain=0.5)]
sfx += [dict(t=ev["cta_simpan"], type="pop", gain=0.5)]
sfx += [dict(t=ev["cta_follow"], type="pop", gain=0.55), dict(t=ev["cta_follow"], type="bell", f=659, gain=0.35)]
sfx += [dict(t=ev["final"], type="sparkle", gain=0.5)]

# caption: frasa per segmen, timing dari word alignment
PHRASES = [
    ["Laravel baru aja rilis", "di Rust dan Go.", "Bukan project komunitas,", "ini resmi dari Taylor Otwell.", "Dan benchmark-nya,", "PHP-nya kalah 18 kali lipat."],
    ["Laravel Rust, beta sejak 1 Desember.", "Framework-nya ditulis ulang dari nol pakai Rust,", "basisnya Axum dan Tokio, full async,", "dan hasil compile-nya", "cuma satu file binary.", "Nggak ada interpreter,", "nggak ada boot cycle."],
    ["Fiturnya hampir setara Laravel PHP:", "routing, ORM, queue, mail, auth, session,", "sampai Inertia buat React dan Vue.", "Uniknya, mayoritas kodenya", "ditulis AI agent,", "dan tiap aplikasi baru", "udah dibekali skill buat AI agent."],
    ["Tapi ini masih beta.", "Belum ada Blade,", "migration baru bisa maju doang,", "belum bisa rollback."],
    ["Sehari setelahnya, Laravel Go nyusul.", "Isinya setara, tapi dibangun murni", "di atas library bawaan Go,", "tanpa framework pihak ketiga.", "Kata Otwell: Rust buat kecepatan maksimal,", "Go buat yang hampir sama kencang", "tapi bahasanya simpel", "dan compile-nya hitungan detik."],
    ["Benchmark resmi Laravel,", "aplikasi dan server yang sama:", "Laravel Rust tembus", "1.774 request per detik.", "Laravel PHP? Cuma 97.", "Itu 18 kali lipat."],
    ["Tapi jujur-jujuran: di beban normal,", "latency semua framework mirip-mirip aja.", "Menangnya Rust di resource:", "CPU cuma 4 persen dan RAM 16 MB,", "lawan PHP yang 52 persen CPU dan 134 MB RAM.", "Artinya biaya server jauh lebih murah,", "dan tahan lonjakan traffic."],
    ["Laravel PHP mati? Nggak.", "Otwell janji rilis mingguan PHP tetap jalan,", "tiga framework ini dikembangkan barengan.", "Jadi nggak ada alasan", "rewrite aplikasi lo sekarang.", "Statusnya masih beta,", "versi stabilnya baru datang", "sekitar 6 sampai 8 minggu lagi.", "Skill Laravel lo sekarang", "bisa pindah ke bahasa compiled,", "itu aja udah gede.", "Lo tim Rust, tim Go, atau tetap PHP?", "Tulis jawaban lo di komentar,", "simpan videonya, dan follow", "buat episode DIBEDAH berikutnya."],
]

captions = []
for seg_i, (v, phs) in enumerate(zip(vo, PHRASES)):
    n_tok = len(script_tokens[seg_i])
    cum_idx = 0
    starts = []
    for p in phs:
        idx = min(cum_idx, n_tok - 1)
        starts.append(round(v["start"] + T(seg_i, idx, "s"), 2))
        cum_idx += len(p.split())
    seg_end = round(v["start"] + v["dur"], 2)
    for j, p in enumerate(phs):
        end = starts[j + 1] if j + 1 < len(phs) else seg_end
        captions.append(dict(start=starts[j], end=end, text=p))

out = dict(
    fps=FPS,
    dur=DUR,
    vo=vo,
    bounds=bounds,
    ev=ev,
    sfx=sfx,
    captions=captions,
)
with open("src/cues.json", "w") as f:
    json.dump(out, f, indent=1)

ev_summary = " ".join(f"{k}={v}" for k, v in ev.items())
print(f"cues ok: dur={DUR} | bounds={bounds} | ev: {ev_summary}")
print("DONE")
