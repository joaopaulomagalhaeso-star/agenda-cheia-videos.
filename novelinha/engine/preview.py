#!/usr/bin/env python3
"""Gera a prévia executável (um único HTML, abre direto no navegador, com som).

Uso: python3 preview.py <pasta-episodio> <saida.html> [variante ...]
"""
import base64, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIRS = [os.path.join(HERE, "fontes"), "/usr/share/fonts/opentype/inter"]
FONTS = [("Inter-SemiBold.otf", 600, "normal"), ("Inter-Bold.otf", 700, "normal"), ("Inter-ExtraBold.otf", 800, "normal"),
         ("Inter-Black.otf", 900, "normal"), ("Inter-BoldItalic.otf", 700, "italic"), ("Inter-ExtraBoldItalic.otf", 800, "italic")]


def b64(path):
    return base64.b64encode(open(path, "rb").read()).decode()


def main():
    ep_dir, out = sys.argv[1], sys.argv[2]
    variants = sys.argv[3:] or ["principal"]
    ep = json.load(open(os.path.join(ep_dir, "episodio.json"), encoding="utf-8"))
    css = []
    for f, w, st in FONTS:
        for d in FONT_DIRS:
            p = os.path.join(d, f)
            if os.path.exists(p):
                css.append(f"@font-face{{font-family:'Inter';src:url(data:font/otf;base64,{b64(p)}) format('opentype');font-weight:{w};font-style:{st};}}")
                break
    data = {}
    for v in variants:
        bd = os.path.join(ep_dir, "build", v)
        with tempfile.TemporaryDirectory() as td:
            mp3 = os.path.join(td, "a.mp3")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(bd, "mix.wav"), "-b:a", "160k", mp3], check=True)
            data[v] = {"tempos": json.load(open(os.path.join(bd, "tempos.json"), encoding="utf-8")), "audio": "data:audio/mpeg;base64," + b64(mp3)}
    js = "".join(open(os.path.join(HERE, f), encoding="utf-8").read() + "\n" for f in ["core.js", "elenco.js", "cenarios.js", "ui.js"])
    js += open(os.path.join(ep_dir, "cenas.js"), encoding="utf-8").read()
    html = TEMPLATE.replace("/*CSS*/", "\n".join(css)).replace("/*ENGINE*/", js) \
        .replace("/*DATA*/", json.dumps(data, ensure_ascii=False)).replace("/*EP*/", json.dumps(ep, ensure_ascii=False)) \
        .replace("{{TITULO}}", f"{ep['serie']} · Ep. 1 — {ep['titulo']}")
    open(out, "w", encoding="utf-8").write(html)
    print("ok ->", out, f"({os.path.getsize(out) / 1e6:.1f} MB)")


TEMPLATE = r"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{{TITULO}}</title>
<style>
/*CSS*/
*{box-sizing:border-box}body{margin:0;background:#1b1013;color:#f6e9ec;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;min-height:100vh}
h1{font-size:18px;font-weight:800;margin:14px 0 4px}p.sub{margin:0 0 10px;font-size:13px;color:#c9a9b2}
.stage{position:relative;height:min(78vh,calc(100vw*16/9));aspect-ratio:9/16}
canvas{width:100%;height:100%;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.5);background:#000;cursor:pointer}
.ui{position:absolute;inset:0;pointer-events:none;border-radius:14px;outline:2px dashed rgba(255,255,255,.35);outline-offset:-2px;display:none}
.ui.on{display:block}.ui div{position:absolute;background:rgba(255,80,120,.18);border:1px dashed rgba(255,120,150,.8);font-size:11px;color:#fff;padding:2px 4px}
.bar{display:flex;gap:8px;align-items:center;margin:12px 0 4px;width:min(92vw,560px);flex-wrap:wrap;justify-content:center}
button,select{background:#3a2228;color:#fff;border:1px solid #5a3640;border-radius:8px;padding:7px 12px;font:600 13px Inter,sans-serif;cursor:pointer}
button.on{background:#c2185b;border-color:#e2668a}
input[type=range]{width:min(92vw,560px)}
.info{font:600 12px ui-monospace,monospace;color:#d8b8c0;margin:4px 0 18px;text-align:center}
</style></head><body>
<h1>{{TITULO}}</h1><p class="sub">Prévia executável · 1080×1920 · 30 fps · clique no vídeo para tocar/pausar</p>
<div class="stage"><canvas id="c" width="1080" height="1920"></canvas>
<div class="ui" id="ui">
 <div style="left:0;top:0;right:0;height:11.5%">interface do topo</div>
 <div style="left:0;bottom:0;right:0;height:23%">legenda do post / perfil</div>
 <div style="right:0;top:52%;width:12%;height:25%">ícones</div>
</div></div>
<input type="range" id="seek" min="0" max="1019" value="0" step="1">
<div class="bar">
 <button id="play">▶ Tocar</button><button id="restart">⏮ Do início</button>
 <button id="prev">− 1 quadro</button><button id="next">+ 1 quadro</button>
 <select id="variant"></select>
 <button id="subs" class="on">Legendas</button><button id="mute">Som ligado</button><button id="zones">Zonas dos Reels</button>
</div>
<div class="info" id="info"></div>
<script>
/*ENGINE*/
</script>
<script>
const DATA = /*DATA*/; const EP = /*EP*/;
const FPS = EP.formato.fps, DUR = EP.formato.duracao, N = Math.round(DUR * FPS);
const c = document.getElementById('c'), ctx = c.getContext('2d');
const seek = document.getElementById('seek'); seek.max = N - 1;
const sel = document.getElementById('variant');
for (const v of Object.keys(DATA)) { const o = document.createElement('option'); o.value = v; o.textContent = v === 'principal' ? 'Abertura principal' : 'Abertura B: "…pra virada?"'; sel.appendChild(o); }
let variant = sel.value, audio = new Audio(DATA[variant].audio), playing = false, t = 0, subs = true;
audio.preload = 'auto';
function draw() {
  const p = NM.renderFrame(ctx, Math.min(t, DUR - 1e-3), { tempos: DATA[variant].tempos, legendas: subs, selo: EP.selo });
  const f = Math.min(N - 1, Math.floor(t * FPS));
  seek.value = f;
  document.getElementById('info').textContent = `quadro ${f + 1}/${N} · ${t.toFixed(2)}s / ${DUR.toFixed(2)}s · plano ${p.id}: ${p.nome}`;
}
function loop() {
  if (!playing) return;
  t = audio.currentTime;
  if (audio.ended || t >= DUR) { playing = false; t = DUR - 1 / FPS; setBtn(); }
  draw(); requestAnimationFrame(loop);
}
function setBtn() { document.getElementById('play').textContent = playing ? '❚❚ Pausar' : '▶ Tocar'; }
function play() { if (t >= DUR - 2 / FPS) t = 0; audio.currentTime = t; audio.play(); playing = true; setBtn(); requestAnimationFrame(loop); }
function pause() { audio.pause(); playing = false; setBtn(); draw(); }
function toggle() { playing ? pause() : play(); }
document.getElementById('play').onclick = toggle; c.onclick = toggle;
document.getElementById('restart').onclick = () => { t = 0; audio.currentTime = 0; draw(); if (!playing) play(); };
document.getElementById('prev').onclick = () => { pause(); t = Math.max(0, (Math.round(t * FPS) - 1) / FPS); audio.currentTime = t; draw(); };
document.getElementById('next').onclick = () => { pause(); t = Math.min(DUR - 1 / FPS, (Math.round(t * FPS) + 1) / FPS); audio.currentTime = t; draw(); };
seek.oninput = () => { t = seek.value / FPS; audio.currentTime = t; if (!playing) draw(); };
sel.onchange = () => { const was = playing; pause(); variant = sel.value; audio = new Audio(DATA[variant].audio); t = 0; draw(); if (was) play(); };
document.getElementById('subs').onclick = (e) => { subs = !subs; e.target.classList.toggle('on', subs); if (!playing) draw(); };
document.getElementById('mute').onclick = (e) => { audio.muted = !audio.muted; e.target.textContent = audio.muted ? 'Som desligado' : 'Som ligado'; e.target.classList.toggle('on', audio.muted); };
document.getElementById('zones').onclick = (e) => { const u = document.getElementById('ui'); u.classList.toggle('on'); e.target.classList.toggle('on'); };
document.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); toggle(); } if (e.code === 'ArrowRight') document.getElementById('next').click(); if (e.code === 'ArrowLeft') document.getElementById('prev').click(); });
document.fonts.ready.then(draw); draw();
</script></body></html>"""

if __name__ == "__main__":
    main()
