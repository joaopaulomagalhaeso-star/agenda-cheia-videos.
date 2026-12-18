// Novelinha da Manicure: núcleo do motor (tempo, easing, câmera, utilitários de desenho).
// Funciona no navegador e no Node (@napi-rs/canvas). Tudo fica em globalThis.NM.
(function (NM) {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const E = {
    linear: (t) => t,
    in: (t) => t * t,
    out: (t) => 1 - (1 - t) * (1 - t),
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    outBack: (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    outElastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
  };
  // progresso 0..1 entre a e b com easing
  const ramp = (t, a, b, ease = E.inOut) => ease(clamp((t - a) / (b - a)));
  // interpola chaves [[t, v], ...] (v número)
  function key(t, keys, ease = E.inOut) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
        const e = keys[i][2] ? E[keys[i][2]] : ease;
        return lerp(v0, v1, e((t - t0) / (t1 - t0)));
      }
    }
    return keys[keys.length - 1][1];
  }
  // pseudo-aleatório determinístico
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // piscar automático: 1 durante a piscada
  function autoBlink(t, seed = 1) {
    let tt = 0.6 + hash(seed) * 1.5, i = 0;
    while (tt < t + 0.2 && i < 200) {
      const d = t - tt;
      if (d >= 0 && d < 0.16) return Math.sin((d / 0.16) * Math.PI);
      tt += 2.2 + hash(seed * 13 + i) * 2.4; i++;
    }
    return 0;
  }

  function rrect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circle(ctx, x, y, r, fill) {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function capsule(ctx, x1, y1, x2, y2, w, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  }
  // texto com contorno
  function strokedText(ctx, txt, x, y, size, fill, stroke, sw, weight = "800", align = "center") {
    ctx.font = `${weight} ${size}px Inter`;
    ctx.textAlign = align; ctx.textBaseline = "middle";
    if (stroke) { ctx.lineJoin = "round"; ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.strokeText(txt, x, y); }
    ctx.fillStyle = fill; ctx.fillText(txt, x, y);
  }

  // câmera: centro (cx, cy) em coordenadas do mundo e zoom; mundo base 1080 x 1920
  function applyCamera(ctx, cam, W = 1080, H = 1920) {
    ctx.translate(W / 2, H / 2);
    if (cam.rot) ctx.rotate(cam.rot);
    ctx.scale(cam.z, cam.z);
    ctx.translate(-cam.cx, -cam.cy);
  }
  function lerpCam(a, b, p) { return { cx: lerp(a.cx, b.cx, p), cy: lerp(a.cy, b.cy, p), z: lerp(a.z, b.z, p), rot: lerp(a.rot || 0, b.rot || 0, p) }; }

  // boca a partir de tempos.json (gerado pelo audio.py)
  function mouthFor(tempos, who, t) {
    if (!tempos) return { open: 0, wide: 0.5, speaking: false };
    for (const f of tempos.falas) {
      if (f.personagem !== who) continue;
      for (const p of f.partes) {
        if (t >= p.inicio && t < p.fim + 0.05) {
          const fi = (t - p.inicio) * tempos.fps;
          const i = Math.floor(fi), fr = fi - i;
          const a = p.boca[i] || 0, b = p.boca[i + 1] || 0;
          const wa = p.forma[i] ?? 0.5;
          return { open: lerp(a, b, fr), wide: wa, speaking: true };
        }
      }
    }
    return { open: 0, wide: 0.5, speaking: false };
  }
  function lineTime(tempos, id, part = 0, which = "inicio") {
    const f = tempos && tempos.falas.find((x) => x.id === id);
    return f ? f.partes[Math.min(part, f.partes.length - 1)][which] : 0;
  }

  Object.assign(NM, { clamp, lerp, E, ramp, key, hash, autoBlink, rrect, circle, ellipse, capsule, strokedText, applyCamera, lerpCam, mouthFor, lineTime });
})(globalThis.NM = globalThis.NM || {});
