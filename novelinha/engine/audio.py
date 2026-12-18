#!/usr/bin/env python3
"""Novelinha da Manicure: vozes, efeitos, ambiente, trilha, mixagem e legendas.

Uso:  python3 audio.py <pasta-do-episodio> [variante]
Gera em <episodio>/build/<variante>/: mix.wav, dialogo.wav, tempos.json, legendas.srt
"""
import hashlib, json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MODELS = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models"))
RNG = np.random.default_rng(7)
PRONUNCIA = json.load(open(os.path.join(ROOT, "elenco", "pronuncia.json"), encoding="utf-8"))


# ---------------------------------------------------------------- utilidades
def load_episode(ep_dir, variant):
    ep = json.load(open(os.path.join(ep_dir, "episodio.json"), encoding="utf-8"))
    if variant and variant != "principal":
        over = ep["variantes"][variant]
        for f in ep["falas"]:
            if f["id"] in over:
                f.update(over[f["id"]])
    return ep


def butter(x, kind, freq, order=4):
    sos = signal.butter(order, freq, btype=kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def place(track, clip, t, gain=1.0):
    i = int(round(t * SR))
    if i >= len(track):
        return
    n = min(len(clip), len(track) - i)
    track[i:i + n] += clip[:n] * gain


def env_adsr(n, a=0.005, r=0.1):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
    return e


# ---------------------------------------------------------------- vozes
_kokoro = None


def kokoro():
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    return _kokoro


def tts(text, voz, cache_dir):
    key = hashlib.sha1(json.dumps([text, voz["mix"], voz["speed"], voz["pitch"], PRONUNCIA], ensure_ascii=False).encode()).hexdigest()[:16]
    path = os.path.join(cache_dir, key + ".wav")
    if not os.path.exists(path):
        k = kokoro()
        style = sum(k.get_voice_style(v) * w for v, w in voz["mix"])
        ph = k.tokenizer.phonemize(text, "pt-br")
        for palavra, fon in PRONUNCIA.items():
            if palavra.startswith("_") or palavra not in text:
                continue
            ph = ph.replace(k.tokenizer.phonemize(palavra, "pt-br").strip(), fon)
        s, sr = k.create(ph, voice=style, speed=voz["speed"], lang="pt-br", is_phonemes=True)
        raw = path + ".raw.wav"
        sf.write(raw, s, sr)
        af = f"aresample={SR}"
        if abs(voz["pitch"] - 1) > 1e-3:
            af = f"aresample={SR},rubberband=pitch={voz['pitch']}:formant=preserved"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", af, "-ac", "1", path], check=True)
        os.remove(raw)
    x, _ = sf.read(path)
    # corta silêncio nas pontas
    a = np.abs(x)
    th = 0.02 * a.max()
    idx = np.where(a > th)[0]
    x = x[max(0, idx[0] - int(0.02 * SR)): idx[-1] + int(0.06 * SR)]
    return x / (np.abs(x).max() + 1e-9) * 0.9


def voice_filter(x, kind):
    if kind == "audio_whatsapp":
        y = butter(x, "bandpass", [300, 3600], 3)
        y = np.tanh(y * 2.2) / np.tanh(2.2)
        return y * 0.95
    if kind == "do_outro_lado_da_rua":
        y = butter(x, "lowpass", 7000, 2)
        y = butter(y, "highpass", 140, 2)
        out = y.copy()
        for d, g in [(0.019, 0.16), (0.037, 0.10), (0.061, 0.06)]:
            n = int(d * SR)
            out[n:] += y[:-n] * g
        return out * 0.92
    return butter(x, "highpass", 90, 2)


def lipsync(x, fps):
    """Abertura da boca (0..1) e forma (0 = redonda, 1 = larga) por quadro."""
    hop = SR // fps
    n = len(x) // hop + 1
    hi = butter(x, "highpass", 2500, 2)
    op, wd = [], []
    for i in range(n):
        seg = x[i * hop:(i + 1) * hop]
        sh = hi[i * hop:(i + 1) * hop]
        if len(seg) == 0:
            op.append(0); wd.append(0.5); continue
        r = np.sqrt(np.mean(seg ** 2))
        h = np.sqrt(np.mean(sh ** 2))
        op.append(r); wd.append(h / (r + 1e-6))
    op = np.array(op); wd = np.array(wd)
    op = op / (np.percentile(op, 95) + 1e-9)
    op = np.clip((op - 0.12) / 0.88, 0, 1) ** 0.8
    op = np.convolve(op, [0.25, 0.5, 0.25], "same")
    wd = np.clip(wd * 3, 0, 1)
    return [round(float(v), 3) for v in op], [round(float(v), 3) for v in wd]


# ---------------------------------------------------------------- efeitos
def sfx(kind):
    t = lambda d: np.arange(int(d * SR)) / SR
    if kind == "vibra":
        out = np.zeros(int(0.62 * SR))
        for st in (0.0, 0.3):
            tt = t(0.22)
            buzz = signal.square(2 * np.pi * 165 * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * tt))
            buzz = butter(buzz, "lowpass", 900, 2) * np.minimum(1, tt / 0.01) * np.minimum(1, (0.22 - tt) / 0.02)
            rattle = butter(RNG.normal(0, 1, len(tt)), "bandpass", [1800, 4200], 2) * 0.12 * (np.sin(2 * np.pi * 165 * tt) > 0.7)
            place(out, buzz * 0.55 + rattle, st)
        return out
    if kind == "tecla":
        tt = t(0.03)
        return butter(RNG.normal(0, 1, len(tt)), "highpass", 2500, 2) * np.exp(-tt / 0.006) * 0.25
    if kind == "envio":
        tt = t(0.22)
        f = 520 + 1100 * (tt / 0.22) ** 0.6
        ph = 2 * np.pi * np.cumsum(f) / SR
        return np.sin(ph) * env_adsr(len(tt), 0.004, 0.06) * 0.42
    if kind == "visto":
        tt = t(0.12)
        return (np.sin(2 * np.pi * 1320 * tt) * 0.5 + np.sin(2 * np.pi * 1980 * tt) * 0.25) * env_adsr(len(tt), 0.002, 0.03) * 0.35
    if kind == "puf":
        tt = t(0.7)
        f = 110 * np.exp(-tt / 0.08) + 38
        thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.12)
        noise = butter(RNG.normal(0, 1, len(tt)), "bandpass", [180, 2400], 2)
        noise *= np.minimum(1, tt / 0.004) * np.exp(-tt / 0.16)
        air = butter(RNG.normal(0, 1, len(tt)), "bandpass", [2500, 7000], 2) * np.exp(-tt / 0.25) * 0.15
        y = thump * 0.9 + noise * 0.7 + air
        return y / np.abs(y).max() * 0.85
    if kind == "folha":
        tt = t(0.45)
        e = np.sin(np.pi * tt / 0.45) ** 1.5 * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * tt)))
        return butter(RNG.normal(0, 1, len(tt)), "bandpass", [900, 7000], 2) * e * 0.33
    if kind == "papel_mesa":
        tt = t(0.12)
        slap = butter(RNG.normal(0, 1, len(tt)), "lowpass", 3500, 2) * np.exp(-tt / 0.012)
        thud = np.sin(2 * np.pi * 140 * tt) * np.exp(-tt / 0.03)
        return (slap * 0.6 + thud * 0.35) * 0.7
    if kind == "sino_porta":
        tt = t(1.4)
        y = sum(np.sin(2 * np.pi * f * tt) * g * np.exp(-tt / d) for f, g, d in [(2093, .5, .5), (2794, .35, .35), (4186, .2, .2), (2100, .4, .45)])
        y2 = np.zeros_like(y); place(y2, y[: int(1.2 * SR)], 0.13, 0.7)
        return butter((y + y2) * 0.12, "lowpass", 6000, 2)
    if kind == "agenda_fecha":
        tt = t(0.15)
        return (butter(RNG.normal(0, 1, len(tt)), "lowpass", 1800, 2) * np.exp(-tt / 0.02) * 0.4 + np.sin(2 * np.pi * 110 * tt) * np.exp(-tt / 0.04) * 0.3) * 0.5
    raise ValueError(kind)


def ambience(dur):
    n = int(dur * SR)
    room = butter(RNG.normal(0, 1, n), "lowpass", 400, 2) * 0.035
    hiss = butter(RNG.normal(0, 1, n), "bandpass", [2000, 6000], 2) * 0.004
    out = room + hiss
    # carros passando lá fora e um ventilador
    for t0 in (3.5, 19.0, 26.5):
        L = int(3.0 * SR)
        e = np.sin(np.linspace(0, np.pi, L)) ** 2
        car = butter(RNG.normal(0, 1, L), "lowpass", 700, 2) * e * 0.05
        place(out, car, t0)
    tt = np.arange(n) / SR
    out += np.sin(2 * np.pi * 55 * tt) * 0.004
    return out


# ---------------------------------------------------------------- trilha
def pluck(freq, dur, bright=0.5):
    N = int(SR / freq)
    buf = RNG.uniform(-1, 1, N)
    buf = butter(buf, "lowpass", 1500 + 6000 * bright, 1) if N > 20 else buf
    n = int(dur * SR)
    out = np.empty(n)
    b = list(buf)
    decay = 0.996
    j = 0
    for i in range(n):
        v = b[j]
        nxt = b[(j + 1) % N]
        b[j] = decay * 0.5 * (v + nxt)
        out[i] = v
        j = (j + 1) % N
    return out * np.minimum(1, np.arange(n) / (0.003 * SR))


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def music(dur, clima):
    out = np.zeros(int(dur * SR) + SR)
    sections = clima + [[dur + 1, None]]
    for (t0, mood), (t1, _) in zip(sections[:-1], sections[1:]):
        if mood == "leve":
            bpm, prog, pat, vol = 104, [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], [0, 1, 2, 1, 0, 2, 1, 2], 1.0
        elif mood == "preocupada":
            bpm, prog, pat, vol = 76, [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]], [0, -1, 2, -1], 0.7
        else:
            bpm, prog, pat, vol = 96, [[50, 53, 57], [55, 59, 62], [50, 53, 57], [52, 55, 59]], [0, 2, 1, 2, 0, -1, 2, 1], 0.85
        step = 60 / bpm / 2
        t, k = t0, 0
        while t < t1 - 0.05:
            ch = prog[(k // len(pat)) % len(prog)]
            p = pat[k % len(pat)]
            if k % len(pat) == 0:
                place(out, pluck(mtof(ch[0] - 24), 1.4, 0.2) * 0.32 * vol, t)  # baixo
            if p >= 0:
                place(out, pluck(mtof(ch[p] + 12), 0.6, 0.6) * 0.20 * vol, t)
            if mood == "leve" and k % 2 == 1:
                tt = np.arange(int(0.05 * SR)) / SR
                place(out, butter(RNG.normal(0, 1, len(tt)), "highpass", 6000, 2) * np.exp(-tt / 0.01) * 0.05, t)
            t += step; k += 1
        # respiro entre climas
        i0, i1 = int(t0 * SR), int(min(t1, dur) * SR)
        fade = int(0.25 * SR)
        if i1 - i0 > 2 * fade:
            out[i1 - fade:i1] *= np.linspace(1, 0.3, fade)
    return out[: int(dur * SR)]


# ---------------------------------------------------------------- legendas
def wrap(text, maxc=23):
    """Até duas linhas equilibradas; prefere quebrar depois de vírgula ou ponto."""
    if len(text) <= maxc:
        return [text]
    words = text.split()
    best, score = None, 1e9
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        sc = abs(len(a) - len(b)) + (0 if a[-1] in ",.?!…" else 6) + max(0, max(len(a), len(b)) - maxc - 6) * 10
        if sc < score:
            best, score = [a, b], sc
    return best


def srt_time(s):
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


# ---------------------------------------------------------------- principal
def main():
    ep_dir = os.path.abspath(sys.argv[1])
    variant = sys.argv[2] if len(sys.argv) > 2 else "principal"
    ep = load_episode(ep_dir, variant)
    vozes = json.load(open(os.path.join(ROOT, "elenco", "vozes.json"), encoding="utf-8"))
    fmt = ep["formato"]; dur = fmt["duracao"]; fps = fmt["fps"]
    out_dir = os.path.join(ep_dir, "build", variant)
    cache = os.path.join(ep_dir, "build", "cache_vozes")
    os.makedirs(out_dir, exist_ok=True); os.makedirs(cache, exist_ok=True)

    n = int(dur * SR)
    dialog = np.zeros(n)
    tempos = {"variante": variant, "duracao": dur, "fps": fps, "falas": [], "legendas": [], "boca": {}}
    warnings = []
    for f in ep["falas"]:
        voz = vozes[f["personagem"]]
        t = f["inicio"]
        partes = []
        for i, txt in enumerate(f["partes"]):
            x = tts(txt, voz, cache)
            d = len(x) / SR
            y = voice_filter(x, voz["filtro"]) * f.get("volume", 1.0)
            place(dialog, y, t)
            op, wd = lipsync(x, fps)
            partes.append({"texto": txt, "inicio": round(t, 3), "fim": round(t + d, 3), "boca": op, "forma": wd})
            t += d + f.get("pausa", 0.3)
        tempos["falas"].append({"id": f["id"], "personagem": f["personagem"], "partes": partes})
        print(f"  {f['id']} {f['personagem']:8s} {partes[0]['inicio']:6.2f} -> {partes[-1]['fim']:6.2f}  {' / '.join(f['partes'])}")

    # legendas: uma por parte; segura até a próxima ou +0.5s
    cues = [(p["inicio"], p["fim"], p["texto"], fl["personagem"]) for fl in tempos["falas"] for p in fl["partes"]]
    for i, (a, b, txt, who) in enumerate(cues):
        nxt = cues[i + 1][0] if i + 1 < len(cues) else dur
        end = min(b + 0.45, nxt - 0.04, dur - 0.02)
        tempos["legendas"].append({"inicio": round(a, 3), "fim": round(end, 3), "linhas": wrap(txt), "personagem": who})
    with open(os.path.join(out_dir, "legendas.srt"), "w", encoding="utf-8") as fh:
        for i, c in enumerate(tempos["legendas"], 1):
            fh.write(f"{i}\n{srt_time(c['inicio'])} --> {srt_time(c['fim'])}\n" + "\n".join(c["linhas"]) + "\n\n")

    fx = np.zeros(n)
    for e in ep["efeitos"]:
        place(fx, sfx(e["tipo"]), e["t"])
    amb = ambience(dur)
    mus = music(dur, ep["trilha"]["clima"]) * ep["trilha"]["volume"]
    # ducking: trilha abaixa enquanto houver fala
    env = np.abs(dialog)
    win = int(0.05 * SR)
    env = np.convolve(env, np.ones(win) / win, "same")
    speaking = (env > 0.01).astype(float)
    att = int(0.25 * SR)
    sm = np.convolve(speaking, np.ones(att) / att, "same")
    duck = 1 - (1 - ep["trilha"]["abaixa_na_fala"]) * np.clip(sm * 1.5, 0, 1)
    mus *= duck
    amb *= 1 - 0.35 * np.clip(sm * 1.5, 0, 1)

    mix = dialog * 1.0 + fx * 0.8 + amb + mus
    # corte seco no fim: 15 ms de rampa só para não estalar
    r = int(0.015 * SR); mix[-r:] *= np.linspace(1, 0, r)
    mix = mix / (np.abs(mix).max() + 1e-9) * 0.89
    sf.write(os.path.join(out_dir, "mix_bruto.wav"), mix, SR)
    sf.write(os.path.join(out_dir, "dialogo.wav"), dialog / (np.abs(dialog).max() + 1e-9) * 0.89, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(out_dir, "mix_bruto.wav"),
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), os.path.join(out_dir, "mix.wav")], check=True)
    os.remove(os.path.join(out_dir, "mix_bruto.wav"))
    json.dump(tempos, open(os.path.join(out_dir, "tempos.json"), "w", encoding="utf-8"), ensure_ascii=False)
    for w in warnings:
        print("AVISO:", w)
    print("ok ->", out_dir)


if __name__ == "__main__":
    main()
