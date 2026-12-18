// Novelinha da Manicure: camada de interface (selo, balões, legendas) e efeitos (fumaça, PUF, envio).
// Zonas seguras dos Reels (1080 x 1920): topo até y=220, base a partir de y=1480, ícones à direita x>950 entre y=1000 e 1800.
(function (NM) {
  const { circle, ellipse, rrect, clamp, lerp, strokedText, E } = NM;

  NM.ZONAS = { balao: { y: 300, x0: 70, x1: 940 }, legenda: { yc: 1300, x0: 80, x1: 940, maxw: 840 } };

  NM.drawSelo = function (ctx, texto, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a * 0.92;
    ctx.font = "700 30px Inter";
    const w = ctx.measureText(texto).width + 44;
    ctx.fillStyle = "rgba(40,14,24,0.55)"; rrect(ctx, 50, 240, w, 52, 26); ctx.fill();
    circle(ctx, 74, 266, 8, "#ff8fab");
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(texto, 90, 267);
    ctx.restore();
  };

  // balão de áudio recebido (Sumilda)
  NM.drawBalaoAudio = function (ctx, p, progress, nome) {
    if (p <= 0) return;
    const s = E.outBack(clamp(p));
    ctx.save(); ctx.translate(110, NM.ZONAS.balao.y + 70); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 2);
    ctx.fillStyle = "rgba(0,0,0,0.15)"; rrect(ctx, 6, -54, 640, 124, 34); ctx.fill();
    ctx.fillStyle = "#ffffff"; rrect(ctx, 0, -60, 640, 124, 34); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, 40); ctx.lineTo(-22, 66); ctx.lineTo(50, 50); ctx.fill();
    NM.drawCharacter(ctx, "sumilda", { x: 62, y: 2, R: 30, smile: 0.7, body: false });
    circle(ctx, 140, 2, 26, "#25a35a");
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(132, -12); ctx.lineTo(152, 2); ctx.lineTo(132, 16); ctx.fill();
    for (let i = 0; i < 26; i++) {
      const h = 10 + 34 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6));
      ctx.fillStyle = i / 26 < progress ? "#25a35a" : "#b9c2bb";
      rrect(ctx, 188 + i * 15, 2 - h / 2, 8, h, 4); ctx.fill();
    }
    ctx.fillStyle = "#7b857e"; ctx.font = "600 26px Inter"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
    ctx.fillText("0:02", 618, 40);
    ctx.fillStyle = "#c2405a"; ctx.font = "800 26px Inter"; ctx.textAlign = "left"; ctx.fillText(nome, 188, -36);
    ctx.restore();
  };

  // balão "Visualizado"
  NM.drawBalaoVisto = function (ctx, p) {
    if (p <= 0) return;
    const s = E.outBack(clamp(p));
    ctx.save(); ctx.translate(920, NM.ZONAS.balao.y + 62); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 2);
    ctx.font = "800 46px Inter";
    const w = ctx.measureText("Visualizado").width + 150;
    ctx.fillStyle = "rgba(0,0,0,0.15)"; rrect(ctx, -w + 6, -50, w, 108, 34); ctx.fill();
    ctx.fillStyle = "#ffffff"; rrect(ctx, -w, -56, w, 108, 34); ctx.fill();
    ctx.fillStyle = "#2b2326"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("Visualizado", -w + 34, -2);
    ctx.strokeStyle = "#34b7f1"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const dx of [0, 20]) { ctx.beginPath(); ctx.moveTo(-96 + dx, -2); ctx.lineTo(-84 + dx, 12); ctx.lineTo(-60 + dx, -16); ctx.stroke(); }
    ctx.restore();
  };

  // legendas grandes, até 2 linhas, na faixa segura
  NM.drawLegenda = function (ctx, tempos, t) {
    if (!tempos) return;
    const c = tempos.legendas.find((q) => t >= q.inicio && t < q.fim);
    if (!c) return;
    const Z = NM.ZONAS.legenda;
    const xc = (Z.x0 + Z.x1) / 2;
    let size = 66;
    ctx.font = `800 ${size}px Inter`;
    const maxw = Math.max(...c.linhas.map((l) => ctx.measureText(l).width));
    if (maxw > Z.maxw) size = Math.floor(size * Z.maxw / maxw);
    const lh = size * 1.22;
    const a = clamp((t - c.inicio) / 0.08) * clamp((c.fim - t) / 0.06);
    ctx.save(); ctx.globalAlpha = a;
    c.linhas.forEach((l, i) => {
      const y = Z.yc + (i - (c.linhas.length - 1) / 2) * lh;
      ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
      strokedText(ctx, l, xc, y, size, "#ffffff", "#1a0f12", 13);
      ctx.shadowColor = "transparent";
      strokedText(ctx, l, xc, y, size, c.personagem === "dani" ? "#ffffff" : c.personagem === "sumilda" ? "#fff2b3" : "#f3e1ff", null, 0);
    });
    ctx.restore();
  };

  // nuvem de fumaça: p 0..1
  NM.drawFumaca = function (ctx, x, y, R, p, seed = 3) {
    if (p <= 0 || p >= 1) return;
    const grow = E.out(clamp(p / 0.3));
    const fade = 1 - clamp((p - 0.45) / 0.55);
    ctx.save(); ctx.globalAlpha = fade;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + NM.hash(i + seed) * 0.5;
      const d = R * (0.45 + 0.75 * grow + p * 0.4) * (0.7 + NM.hash(i * 7 + seed) * 0.5);
      const r = R * (0.42 + 0.3 * NM.hash(i * 3 + seed)) * (0.6 + 0.6 * grow) * (1 - p * 0.35);
      circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85 - p * R * 0.6, r, i % 3 ? "#f2eef0" : "#d9d2d6");
    }
    circle(ctx, x, y - p * R * 0.4, R * (0.8 + 0.4 * grow) * (1 - p * 0.3), "#faf7f8");
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.45 - p * R * 0.4, R * 0.35 * (1 - p * 0.4), "#ffffff");
    }
    ctx.restore();
  };

  // "PUF!" em estilo de quadrinho
  NM.drawPuf = function (ctx, x, y, p) {
    if (p <= 0 || p >= 1) return;
    const s = p < 0.2 ? E.outBack(p / 0.2) : 1;
    const a = 1 - clamp((p - 0.7) / 0.3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(s, s); ctx.globalAlpha = a;
    ctx.fillStyle = "#ffd23f"; ctx.beginPath();
    for (let i = 0; i < 24; i++) { const ang = (i / 24) * Math.PI * 2, rr = i % 2 ? 120 : 175; ctx.lineTo(Math.cos(ang) * rr * 1.25, Math.sin(ang) * rr * 0.8); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#2b1a14"; ctx.lineWidth = 8; ctx.stroke();
    strokedText(ctx, "PUF!", 0, 6, 120, "#e2533f", "#2b1a14", 16, "900");
    ctx.restore();
  };

  // risquinhos de envio saindo do celular
  NM.drawEnvio = function (ctx, x, y, p) {
    if (p <= 0 || p >= 1) return;
    ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = "#25a35a"; ctx.lineWidth = 7; ctx.lineCap = "round";
    for (let i = -1; i <= 1; i++) {
      const a = -Math.PI / 2 + i * 0.5, d0 = 40 + p * 80, d1 = 70 + p * 110;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0); ctx.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1); ctx.stroke();
    }
    ctx.restore();
  };

  // tremidinhas de vibração
  NM.drawVibra = function (ctx, x, y, p, s = 1) {
    if (p <= 0 || p >= 1) return;
    ctx.save(); ctx.globalAlpha = Math.sin(p * Math.PI); ctx.strokeStyle = "#e2533f"; ctx.lineWidth = 6 * s; ctx.lineCap = "round";
    for (const side of [-1, 1]) for (let k = 0; k < 2; k++) {
      ctx.beginPath(); ctx.arc(x, y, (70 + k * 26) * s, side > 0 ? -0.5 : Math.PI - 0.5, side > 0 ? 0.5 : Math.PI + 0.5); ctx.stroke();
    }
    ctx.restore();
  };

  // ponto de interrogação flutuante (curiosidade)
  NM.drawInterrogacao = function (ctx, x, y, p) {
    if (p <= 0) return;
    ctx.save(); ctx.globalAlpha = clamp(p * 3); ctx.translate(x, y - p * 20); ctx.rotate(0.15 * Math.sin(p * 6));
    strokedText(ctx, "?", 0, 0, 110, "#ffd23f", "#2b1a14", 12, "900");
    ctx.restore();
  };
})(globalThis.NM = globalThis.NM || {});
