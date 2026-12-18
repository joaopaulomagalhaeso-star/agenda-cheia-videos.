#!/usr/bin/env node
// Renderizador Node: desenha cada quadro com @napi-rs/canvas e envia ao ffmpeg.
// Uso:
//   node render.mjs <pasta-episodio> <variante> video <saida.mp4> [--sem-legenda]
//   node render.mjs <pasta-episodio> <variante> stills <pasta-saida> t1 t2 ...
import fs from "fs";
import path from "path";
import vm from "vm";
import { spawn } from "child_process";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
let canvasMod;
for (const p of [process.env.NAPI_CANVAS, path.join(HERE, "node_modules/@napi-rs/canvas"), "@napi-rs/canvas"]) {
  if (!p) continue;
  try { canvasMod = require(p); break; } catch {}
}
if (!canvasMod) { console.error("Instale com: cd engine && npm install"); process.exit(1); }
const { createCanvas, GlobalFonts } = canvasMod;

for (const f of ["Inter-Regular.otf", "Inter-SemiBold.otf", "Inter-Bold.otf", "Inter-ExtraBold.otf", "Inter-Black.otf", "Inter-BoldItalic.otf", "Inter-ExtraBoldItalic.otf"]) {
  for (const dir of [path.join(HERE, "fontes"), "/usr/share/fonts/opentype/inter"]) {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) { GlobalFonts.registerFromPath(p, "Inter"); break; }
  }
}

const [epDir, variant = "principal", mode = "video", out, ...rest] = process.argv.slice(2);
for (const f of ["core.js", "elenco.js", "cenarios.js", "ui.js"]) vm.runInThisContext(fs.readFileSync(path.join(HERE, f), "utf8"), { filename: f });
vm.runInThisContext(fs.readFileSync(path.join(epDir, "cenas.js"), "utf8"), { filename: "cenas.js" });
const NM = globalThis.NM;
const ep = JSON.parse(fs.readFileSync(path.join(epDir, "episodio.json"), "utf8"));
const tempos = JSON.parse(fs.readFileSync(path.join(epDir, "build", variant, "tempos.json"), "utf8"));
const { largura: W, altura: H, fps, duracao } = ep.formato;
const legendas = !rest.includes("--sem-legenda");
const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");

if (mode === "stills") {
  fs.mkdirSync(out, { recursive: true });
  for (const ts of rest.filter((x) => !x.startsWith("--"))) {
    const t = parseFloat(ts);
    NM.renderFrame(ctx, t, { tempos, legendas, selo: ep.selo });
    fs.writeFileSync(path.join(out, `t${t.toFixed(2)}.png`), canvas.toBuffer("image/png"));
  }
  process.exit(0);
}

if (mode === "capa") {
  // capa: quadro do episódio + texto da capa grande na área central
  const t = parseFloat(rest.find((x) => !x.startsWith("--")) || "12.9");
  NM.renderFrame(ctx, t, { tempos, legendas: false, selo: ep.selo });
  ctx.fillStyle = "rgba(20,8,12,0.28)"; ctx.fillRect(0, 0, W, H);
  const words = ep.capa.split(" "); const half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half).join(" "), words.slice(half).join(" ")];
  lines.forEach((l, i) => {
    ctx.save(); ctx.translate(W / 2 - 20, 1200 + i * 135); ctx.rotate(-0.04);
    NM.strokedText(ctx, l, 0, 0, 104, i ? "#ffd23f" : "#ffffff", "#1a0f12", 20, "900");
    ctx.restore();
  });
  fs.writeFileSync(out, canvas.toBuffer("image/png"));
  process.exit(0);
}

const audio = path.join(epDir, "build", variant, "mix.wav");
const n = Math.round(duracao * fps);
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(fps), "-i", "-",
  "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high",
  "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-t", String(duracao), out], { stdio: ["pipe", "inherit", "inherit"] });
const t0 = Date.now();
for (let i = 0; i < n; i++) {
  NM.renderFrame(ctx, i / fps, { tempos, legendas, selo: ep.selo });
  const buf = canvas.data ? canvas.data() : ctx.getImageData(0, 0, W, H).data;
  if (!ff.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength))) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 150 === 0) process.stdout.write(`  quadro ${i}/${n} (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
console.log("ok ->", out);
