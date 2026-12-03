# make_cues.py -> src/cues.json  (SATU-SATUNYA sumber timing: komposisi + audio)
import json

FPS = 30
GAP = 0.25
LEAD = 0.10

# durasi VO final (trim silence, tempo natural TANPA atempo), diukur dari vo/f*.wav
VO_DUR = [11.196, 16.419, 18.551, 4.901, 19.698, 14.371, 23.325, 27.816]

vo = []
t = LEAD
for i, d in enumerate(VO_DUR):
    vo.append(dict(file=f"f{i+1}.wav", start=round(t, 3), dur=d))
    t += d + GAP
VO_END = t - GAP
DUR = round(VO_END + 0.35, 2)

# batas adegan = awal segmen VO (adegan 1 mulai 0)
bounds = [round(v["start"], 2) for v in vo[1:]]
S = [v["start"] for v in vo]  # awal tiap segmen (absolut)

# peristiwa visual (absolut, dari proporsi kata narasi)
ev = dict(
    # adegan 1 — hook
    rust_in=round(S[0] + 1.15, 2),        # chip RUST menghantam
    go_in=round(S[0] + 2.30, 2),          # chip GO menghantam
    stamp_otwell=round(S[0] + 5.90, 2),   # stempel RESMI DARI TAYLOR OTWELL
    x18_slam=round(S[0] + 10.05, 2),      # angka 18x menghantam
    # adegan 2 — rust intro
    term_in=round(S[1] + 0.40, 2),        # jendela terminal masuk
    compile0=round(S[1] + 5.20, 2),       # progress compile mulai
    binary_slam=round(S[1] + 11.40, 2),   # chip 1 FILE BINARY
    no_interp=round(S[1] + 13.60, 2),     # coret interpreter / boot cycle
    # adegan 3 — rust fitur
    chips0=round(S[2] + 3.30, 2),         # chip fitur pertama
    ai_stat=round(S[2] + 9.60, 2),        # statistik 76% AI agent
    skill_badge=round(S[2] + 13.60, 2),   # badge AI SKILLS INCLUDED
    # adegan 4 — rust gap
    beta_stamp=round(S[3] + 0.85, 2),     # stempel MASIH BETA
    blade_x=round(S[3] + 1.75, 2),        # baris Blade dicoret
    rollback_x=round(S[3] + 3.55, 2),     # baris rollback dicoret
    # adegan 5 — go
    go_panel=round(S[4] + 0.35, 2),       # panel GO masuk
    zero_chip=round(S[4] + 8.20, 2),      # chip 0 FRAMEWORK PIHAK KETIGA
    vs_in=round(S[4] + 10.40, 2),         # kartu versus Rust vs Go
    # adegan 6 — benchmark
    count0=round(S[5] + 5.60, 2),         # count-up req/s Rust mulai
    rust_slam=round(S[5] + 7.60, 2),      # 1.774 berhenti + slam
    php_in=round(S[5] + 11.30, 2),        # bar PHP 97 muncul
    bench_x18=round(S[5] + 13.00, 2),     # stempel 18x LIPAT
    # adegan 7 — caveat
    lat_in=round(S[6] + 3.00, 2),         # pita latency 58-78 ms
    cpu_in=round(S[6] + 8.30, 2),         # bar CPU mulai
    ram_in=round(S[6] + 11.10, 2),        # bar RAM mulai
    murah_in=round(S[6] + 18.30, 2),      # teks biaya server murah
    # adegan 8 — verdict
    verdict_in=round(S[7] + 0.40, 2),     # teks PHP NGGAK MATI
    fw_chips=round(S[7] + 6.20, 2),       # 3 chip framework barengan
    stable_in=round(S[7] + 14.20, 2),     # chip STABLE ±6-8 MINGGU
    question_in=round(S[7] + 24.30, 2),   # tombol pertanyaan penutup
    logo_in=round(S[7] + 24.30, 2),
    final=DUR - 0.75,
)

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
sfx += [dict(t=ev["chips0"] + i * 0.42, type="pop", gain=0.45) for i in range(7)]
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
sfx += [dict(t=ev["final"], type="sparkle", gain=0.5)]

music = dict(
    bpm=100,
    bars=["Am", "F", "Dm", "E"] * 18,
    breaks=[[bounds[3], bounds[3] + 1.2]],
    build=[ev["bench_x18"] - 2.2, ev["bench_x18"] - 0.8],
    final=ev["final"], arp_from=2.0, hat_from=1.2, clap_from=4.8,
    final_chord="Am",
)

# caption: frasa per segmen, timing proporsional jumlah kata
PHRASES = [
    ["Laravel baru aja rilis", "di Rust dan Go.", "Bukan project komunitas,", "ini resmi dari Taylor Otwell.", "Dan benchmark-nya,", "PHP-nya kalah 18 kali lipat."],
    ["Laravel Rust, beta sejak 1 Desember.", "Framework-nya ditulis ulang dari nol pakai Rust,", "basisnya Axum dan Tokio, full async,", "dan hasil compile-nya", "cuma satu file binary.", "Nggak ada interpreter,", "nggak ada boot cycle."],
    ["Fiturnya hampir setara Laravel PHP:", "routing, ORM, queue, mail, auth, session,", "sampai Inertia buat React dan Vue.", "Uniknya, mayoritas kodenya", "ditulis AI agent,", "dan tiap aplikasi baru", "udah dibekali skill buat AI agent."],
    ["Tapi ini masih beta.", "Belum ada Blade,", "migration baru bisa maju doang,", "belum bisa rollback."],
    ["Sehari setelahnya, Laravel Go nyusul.", "Isinya setara, tapi dibangun murni", "di atas library bawaan Go,", "tanpa framework pihak ketiga.", "Kata Otwell: Rust buat kecepatan maksimal,", "Go buat yang hampir sama kencang", "tapi bahasanya simpel", "dan compile-nya hitungan detik."],
    ["Benchmark resmi Laravel,", "aplikasi dan server yang sama:", "Laravel Rust tembus", "1.774 request per detik.", "Laravel PHP? Cuma 97.", "Itu 18 kali lipat."],
    ["Tapi jujur-jujuran: di beban normal,", "latency semua framework mirip-mirip aja.", "Menangnya Rust di resource:", "CPU cuma 4 persen dan RAM 16 MB,", "lawan PHP yang 52 persen CPU dan 134 MB RAM.", "Artinya biaya server jauh lebih murah,", "dan tahan lonjakan traffic."],
    ["Laravel PHP mati? Nggak.", "Otwell janji rilis mingguan PHP tetap jalan,", "tiga framework ini dikembangkan barengan.", "Jadi nggak ada alasan", "rewrite aplikasi lo sekarang.", "Statusnya masih beta,", "versi stabilnya baru datang", "sekitar 6 sampai 8 minggu lagi.", "Skill Laravel lo sekarang", "bisa pindah ke bahasa compiled,", "itu aja udah gede.", "Lo tim Rust, tim Go, atau tetap PHP?"],
]
captions = []
for v, phs in zip(vo, PHRASES):
    total_words = sum(len(p.split()) for p in phs)
    ct = v["start"]
    for p in phs:
        d = v["dur"] * len(p.split()) / total_words
        captions.append(dict(start=round(ct, 2), end=round(ct + d, 2), text=p))
        ct += d

out = dict(fps=FPS, dur=DUR, vo=vo, bounds=bounds, ev=ev,
           sfx=sfx, music=music, captions=captions)
json.dump(out, open("src/cues.json", "w"), indent=1)
print("cues ok: dur", DUR, "| bounds", bounds, "| captions", len(captions))
