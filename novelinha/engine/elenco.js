// Novelinha da Manicure: elenco reutilizável (desenho vetorial no estilo aprovado do Agenda Cheia).
// Cada personagem é um "spec" (cores, cabelo, roupa) + um "estado" por quadro (olhar, boca, sobrancelhas...).
(function (NM) {
  const { circle, ellipse, rrect, capsule, clamp, lerp } = NM;

  NM.ELENCO = {
    dani: {
      nome: "Dani", pele: "#f1c3a5", peleClara: "#f8d3b8", peleSombra: "#e2ad8e", cabelo: "#492327", cabeloLuz: "#5a2c31",
      penteado: "coque", roupa: "colete", blusa: "#f9f5ef", colete: "#6b1f3a", brinco: "#d6a53c",
      boca: "#e56a74", bochecha: "#ec8f9c", unha: "#d9304f", sobrancelha: "#3d1c1f",
    },
    sumilda: {
      nome: "Sumilda", pele: "#a86a45", peleClara: "#b97a52", peleSombra: "#91573a", cabelo: "#24160f", cabeloLuz: "#3a2418",
      penteado: "cachos", roupa: "camiseta", blusa: "#f4b738", detalhe: "#e2533f", brinco: "#e8c04f", argola: true,
      boca: "#c23d5b", batom: true, bochecha: "#c76a6a", unha: "#9b5de5", sobrancelha: "#1d110b", cilios: true, faixa: "#e2533f",
    },
    cida: {
      nome: "Dona Cida", pele: "#d39a74", peleClara: "#dfaa86", peleSombra: "#bb8260", cabelo: "#c9c3c8", cabeloLuz: "#e0dbe0",
      penteado: "chanel", roupa: "jaleco", blusa: "#9a6bbf", detalhe: "#f6eefb", brinco: "#f2efe9", perola: true,
      boca: "#b8475e", batom: true, bochecha: "#d98282", unha: "#c2185b", sobrancelha: "#8a7f86", oculos: "#5b3a6e", rugas: true,
    },
    marcia: {
      nome: "Márcia", pele: "#e8b48f", peleClara: "#f0c3a2", peleSombra: "#d39d79", cabelo: "#2e1d18", cabeloLuz: "#3e2820",
      penteado: "rabo", roupa: "camiseta", blusa: "#e0445a", detalhe: "#ffffff", brinco: "#d6a53c",
      boca: "#d0606e", bochecha: "#e98f96", unha: "#ff6f91", sobrancelha: "#2a1714",
    },
  };

  const DEF = { turn: 0, lookX: 0, lookY: 0, tilt: 0, lean: 0, browUp: 0, browWorry: 0, browAsym: 0, smile: 0.2, open: 0, wide: 0.5,
    blink: 0, happyEyes: 0, squint: 0, eyeWide: 0, sweat: 0 };

  // ------------------------------------------------------------ corpo
  function drawBody(ctx, s, R, st) {
    // pescoço
    ctx.fillStyle = s.peleSombra;
    ctx.fillRect(-0.19 * R, 0.7 * R, 0.38 * R, 0.95 * R);
    if (s.roupa === "colete") {
      circle(ctx, -1.12 * R, 1.82 * R, 0.4 * R, s.blusa);
      circle(ctx, 1.12 * R, 1.82 * R, 0.4 * R, s.blusa);
      rrect(ctx, -1.25 * R, 1.48 * R, 2.5 * R, 3.2 * R, 0.55 * R); ctx.fillStyle = s.blusa; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-0.78 * R, 1.9 * R); ctx.lineTo(-0.3 * R, 1.9 * R); ctx.lineTo(0, 2.42 * R); ctx.lineTo(0.3 * R, 1.9 * R);
      ctx.lineTo(0.78 * R, 1.9 * R); ctx.lineTo(0.84 * R, 4.7 * R); ctx.lineTo(-0.84 * R, 4.7 * R); ctx.closePath();
      ctx.fillStyle = s.colete; ctx.fill();
      // bolsinho com lixa (detalhe de manicure)
      ctx.fillStyle = "rgba(0,0,0,0.12)"; rrect(ctx, 0.3 * R, 2.85 * R, 0.38 * R, 0.32 * R, 0.06 * R); ctx.fill();
      ctx.fillStyle = "#f0a6b5"; rrect(ctx, 0.42 * R, 2.62 * R, 0.07 * R, 0.4 * R, 0.03 * R); ctx.fill();
    } else if (s.roupa === "camiseta") {
      rrect(ctx, -1.3 * R, 1.5 * R, 2.6 * R, 3.2 * R, 0.6 * R); ctx.fillStyle = s.blusa; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 1.52 * R, 0.36 * R, 0, Math.PI); ctx.fillStyle = s.peleSombra; ctx.fill();
      ctx.strokeStyle = s.detalhe; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.arc(0, 1.52 * R, 0.4 * R, 0.1, Math.PI - 0.1); ctx.stroke();
    } else if (s.roupa === "jaleco") {
      rrect(ctx, -1.3 * R, 1.5 * R, 2.6 * R, 3.2 * R, 0.6 * R); ctx.fillStyle = s.blusa; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.45 * R, 1.5 * R); ctx.lineTo(0, 2.25 * R); ctx.lineTo(0.45 * R, 1.5 * R); ctx.closePath();
      ctx.fillStyle = s.peleSombra; ctx.fill();
      ctx.strokeStyle = s.detalhe; ctx.lineWidth = 0.07 * R; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(-0.5 * R, 1.5 * R); ctx.lineTo(0, 2.3 * R); ctx.lineTo(0.5 * R, 1.5 * R); ctx.stroke();
      // crachá
      ctx.fillStyle = s.detalhe; rrect(ctx, 0.45 * R, 2.4 * R, 0.5 * R, 0.25 * R, 0.05 * R); ctx.fill();
      if (s.perola) for (let i = -3; i <= 3; i++) circle(ctx, i * 0.12 * R, 1.62 * R + Math.abs(i) * -0.025 * R + 0.08 * R, 0.055 * R, "#fbf7ef");
    }
  }

  // ------------------------------------------------------------ cabelo de trás
  function drawHairBack(ctx, s, R, st) {
    const c = s.cabelo;
    if (s.penteado === "coque") {
      circle(ctx, st.turn * 0.12 * R, -1.12 * R, 0.46 * R, c);
      circle(ctx, 0, -0.04 * R, 1.05 * R, c);
    } else if (s.penteado === "cachos") {
      const pts = 18;
      for (let i = 0; i < pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const rr = 1.28 * R + Math.sin(i * 2.3) * 0.06 * R;
        circle(ctx, Math.cos(a) * rr * 1.08, -0.18 * R + Math.sin(a) * rr * 0.98, 0.42 * R, c);
      }
      circle(ctx, 0, -0.18 * R, 1.35 * R, c);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        circle(ctx, Math.cos(a) * 1.18 * R, -0.25 * R + Math.sin(a) * 1.05 * R, 0.16 * R, s.cabeloLuz);
      }
    } else if (s.penteado === "chanel") {
      ctx.beginPath();
      ctx.moveTo(-1.18 * R, 0.55 * R);
      ctx.quadraticCurveTo(-1.35 * R, -1.25 * R, 0, -1.22 * R);
      ctx.quadraticCurveTo(1.35 * R, -1.25 * R, 1.18 * R, 0.55 * R);
      ctx.quadraticCurveTo(0.9 * R, 0.75 * R, 0.7 * R, 0.5 * R);
      ctx.lineTo(-0.7 * R, 0.5 * R);
      ctx.quadraticCurveTo(-0.9 * R, 0.75 * R, -1.18 * R, 0.55 * R);
      ctx.fillStyle = c; ctx.fill();
    } else if (s.penteado === "rabo") {
      ellipse(ctx, 1.05 * R, 0.1 * R, 0.3 * R, 0.75 * R, c, -0.3);
      circle(ctx, 0, -0.04 * R, 1.05 * R, c);
    }
  }

  // ------------------------------------------------------------ cabelo da frente
  function drawFringe(ctx, s, R, st) {
    const T = st.turn * 0.22 * R;
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R * 1.001, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = s.cabelo;
    ctx.beginPath();
    if (s.penteado === "coque" || s.penteado === "rabo") {
      ctx.moveTo(-1.1 * R, -0.25 * R);
      ctx.lineTo(-0.15 * R + T, -0.27 * R);
      ctx.bezierCurveTo(0.15 * R + T, -0.55 * R, 0.55 * R + T, -0.62 * R, 1.1 * R, -0.18 * R);
      ctx.lineTo(1.1 * R, -1.2 * R); ctx.lineTo(-1.1 * R, -1.2 * R);
    } else if (s.penteado === "cachos") {
      ctx.moveTo(-1.1 * R, -0.2 * R);
      for (let i = 0; i <= 6; i++) {
        const x = -1.0 * R + (i / 6) * 2.0 * R + T * 0.6;
        ctx.quadraticCurveTo(x - 0.17 * R, -0.18 * R, x, -0.42 * R + Math.abs(i - 3) * 0.06 * R);
      }
      ctx.lineTo(1.1 * R, -1.3 * R); ctx.lineTo(-1.1 * R, -1.3 * R);
    } else if (s.penteado === "chanel") {
      ctx.moveTo(-1.1 * R, 0.3 * R);
      ctx.quadraticCurveTo(-0.9 * R, -0.35 * R, -0.2 * R + T, -0.42 * R);
      ctx.quadraticCurveTo(0.5 * R + T, -0.5 * R, 0.75 * R + T, -0.15 * R);
      ctx.quadraticCurveTo(0.95 * R, -0.5 * R, 1.1 * R, 0.3 * R);
      ctx.lineTo(1.1 * R, -1.3 * R); ctx.lineTo(-1.1 * R, -1.3 * R);
    }
    ctx.closePath(); ctx.fill();
    if (s.penteado === "chanel") { // mecha
      ctx.strokeStyle = s.cabeloLuz; ctx.lineWidth = 0.07 * R; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-0.5 * R + T, -0.85 * R); ctx.quadraticCurveTo(-0.1 * R + T, -0.6 * R, 0.3 * R + T, -0.55 * R); ctx.stroke();
    }
    if (s.faixa) {
      ctx.strokeStyle = s.faixa; ctx.lineWidth = 0.14 * R;
      ctx.beginPath(); ctx.ellipse(0, -0.05 * R, 1.05 * R, 0.62 * R, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ rosto
  function drawFace(ctx, s, R, st) {
    const T = st.turn;
    // orelhas e brincos
    for (const side of [-1, 1]) {
      const hide = side * T > 0 ? 1 - side * T * 0.6 : 1;
      const ex = side * (0.96 - (side * T > 0 ? 0 : side * T * -0.05)) * R - T * 0.1 * R;
      circle(ctx, ex, 0.1 * R, 0.17 * R * hide, s.peleSombra);
      if (s.argola) {
        ctx.strokeStyle = s.brinco; ctx.lineWidth = 0.05 * R;
        ctx.beginPath(); ctx.arc(ex, 0.5 * R, 0.2 * R * hide, 0, Math.PI * 2); ctx.stroke();
      } else if (s.perola) circle(ctx, ex, 0.32 * R, 0.07 * R, s.brinco);
      else circle(ctx, ex, 0.32 * R, 0.055 * R, s.brinco);
    }
    // rosto com luz lateral (como no Agenda Cheia)
    const g = ctx.createLinearGradient(-R, 0, R, 0);
    g.addColorStop(0, s.peleSombra); g.addColorStop(0.35, s.pele); g.addColorStop(0.7, s.peleClara); g.addColorStop(1, s.pele);
    circle(ctx, 0, 0, R, g);
    // bochechas
    ctx.globalAlpha = 0.55 + 0.25 * clamp(st.smile);
    ellipse(ctx, -0.45 * R + T * 0.22 * R, 0.4 * R, 0.16 * R, 0.1 * R, s.bochecha);
    ellipse(ctx, 0.45 * R + T * 0.22 * R, 0.4 * R, 0.16 * R, 0.1 * R, s.bochecha);
    ctx.globalAlpha = 1;
    if (s.rugas) {
      ctx.strokeStyle = s.peleSombra; ctx.lineWidth = 0.025 * R; ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.arc(side * 0.62 * R + T * 0.25 * R, 0.08 * R, 0.1 * R, side > 0 ? -0.5 : Math.PI - 0.5 + 1, side > 0 ? 0.5 : Math.PI + 0.5 + 1 - 1); ctx.stroke();
        ctx.beginPath(); ctx.arc(side * 0.3 * R + T * 0.2 * R, 0.48 * R, 0.14 * R, side > 0 ? -0.2 : Math.PI - 0.4, side > 0 ? 0.4 : Math.PI + 0.2); ctx.stroke();
      }
    }
    drawEyes(ctx, s, R, st);
    drawBrows(ctx, s, R, st);
    drawMouth(ctx, s, R, st);
    if (s.oculos) {
      ctx.strokeStyle = s.oculos; ctx.lineWidth = 0.045 * R;
      const ex = 0.33 * R, off = T * 0.28 * R;
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(side * ex + off, 0.08 * R, 0.24 * R, 0, Math.PI * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-0.09 * R + off, 0.05 * R); ctx.quadraticCurveTo(off, -0.02 * R, 0.09 * R + off, 0.05 * R); ctx.stroke();
      ctx.lineWidth = 0.018 * R; ctx.strokeStyle = "#d4af37";
      ctx.beginPath(); ctx.moveTo(-0.57 * R + off, 0.1 * R); ctx.bezierCurveTo(-1.25 * R, 0.5 * R, -1.1 * R, 1.3 * R, -0.35 * R, 1.62 * R); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.57 * R + off, 0.1 * R); ctx.bezierCurveTo(1.25 * R, 0.5 * R, 1.1 * R, 1.3 * R, 0.35 * R, 1.62 * R); ctx.stroke();
    }
    if (st.sweat > 0.01) {
      ctx.globalAlpha = clamp(st.sweat);
      ctx.fillStyle = "#7fb2dc";
      ctx.beginPath(); const sx = 0.72 * R, sy = -0.35 * R + (1 - st.sweat) * -0.1 * R;
      ctx.moveTo(sx, sy - 0.16 * R); ctx.quadraticCurveTo(sx + 0.12 * R, sy, sx, sy + 0.08 * R); ctx.quadraticCurveTo(sx - 0.12 * R, sy, sx, sy - 0.16 * R); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawEyes(ctx, s, R, st) {
    const T = st.turn;
    const blink = clamp(Math.max(st.blink, st.squint * 0.45));
    for (const side of [-1, 1]) {
      const cx = side * 0.33 * R + T * 0.28 * R, cy = 0.08 * R;
      const sx = 1 - Math.max(0, side * T) * 0.3;
      const r = 0.17 * R * (1 + st.eyeWide * 0.18);
      if (st.happyEyes > 0.5) { // olhos fechados sorrindo ^ ^
        ctx.strokeStyle = "#2a1718"; ctx.lineWidth = 0.055 * R; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(cx, cy + 0.06 * R, 0.13 * R, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        continue;
      }
      ctx.save();
      ctx.translate(cx, cy); ctx.scale(sx, 1);
      circle(ctx, 0, 0, r, "#ffffff");
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
      const px = clamp(st.lookX, -1, 1) * 0.075 * R, py = clamp(st.lookY, -1, 1) * 0.065 * R;
      circle(ctx, px, py, 0.088 * R, "#24161a");
      circle(ctx, px + 0.03 * R, py - 0.035 * R, 0.028 * R, "#ffffff");
      // pálpebra
      if (blink > 0.01) {
        ctx.fillStyle = s.peleSombra;
        ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4 * blink * 0.95 + (blink > 0.95 ? r * 0.3 : 0));
        ctx.strokeStyle = "#3a2224"; ctx.lineWidth = 0.03 * R;
        ctx.beginPath(); ctx.moveTo(-r, -r + 2 * r * blink * 0.95); ctx.lineTo(r, -r + 2 * r * blink * 0.95); ctx.stroke();
      }
      ctx.restore();
      if (s.cilios) {
        ctx.strokeStyle = "#1d110b"; ctx.lineWidth = 0.035 * R; ctx.lineCap = "round";
        const ly = -r + 2 * r * blink * 0.95;
        ctx.beginPath(); ctx.moveTo(side * 0.6 * r, ly + 0.1 * r); ctx.lineTo(side * 1.1 * r, ly - 0.3 * r); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawBrows(ctx, s, R, st) {
    const T = st.turn;
    ctx.strokeStyle = s.sobrancelha; ctx.lineCap = "round";
    ctx.lineWidth = (s.rugas ? 0.045 : 0.06) * R;
    for (const side of [-1, 1]) {
      const cx = side * 0.34 * R + T * 0.27 * R;
      const up = st.browUp + (side === 1 ? st.browAsym : -st.browAsym * 0.3);
      const cy = -0.2 * R - up * 0.12 * R;
      const worry = st.browWorry; // >0: interno sobe (preocupada); <0: bravo
      const inner = -worry * 0.09 * R, outer = worry * 0.03 * R;
      const len = 0.15 * R;
      ctx.beginPath();
      ctx.moveTo(cx - side * len, cy + inner);
      ctx.quadraticCurveTo(cx, cy - 0.035 * R + (inner + outer) / 2, cx + side * len, cy + outer);
      ctx.stroke();
    }
  }

  function drawMouth(ctx, s, R, st) {
    const T = st.turn;
    const mx = T * 0.22 * R, my = 0.5 * R;
    const open = clamp(st.open), smile = clamp(st.smile, -1, 1);
    const w = (0.13 + 0.09 * clamp(st.wide) + 0.06 * Math.max(0, smile)) * R * (1 - Math.abs(T) * 0.15);
    if (open < 0.08 && smile < 0.55) {
      // boca fechada: curva
      ctx.strokeStyle = s.batom ? s.boca : "#7d2b33"; ctx.lineWidth = (s.batom ? 0.06 : 0.04) * R; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(mx - w * 0.8, my - smile * 0.05 * R);
      ctx.quadraticCurveTo(mx, my + smile * 0.12 * R, mx + w * 0.8, my - smile * 0.05 * R); ctx.stroke();
      return;
    }
    // boca aberta: topo reto, fundo redondo (estilo aprovado)
    const h = (0.05 + 0.2 * open + 0.06 * Math.max(0, smile - 0.4)) * R;
    const roundness = 1 - clamp(st.wide) * 0.4;
    const ww = w * (open > 0.5 ? lerp(1, 0.8, roundness - 0.6) : 1);
    ctx.beginPath();
    ctx.moveTo(mx - ww, my - 0.02 * R - smile * 0.03 * R);
    ctx.quadraticCurveTo(mx, my + 0.01 * R, mx + ww, my - 0.02 * R - smile * 0.03 * R);
    ctx.bezierCurveTo(mx + ww, my + h * 1.1, mx - ww, my + h * 1.1, mx - ww, my - 0.02 * R - smile * 0.03 * R);
    ctx.closePath();
    ctx.fillStyle = "#6e1f2c"; ctx.fill();
    ctx.save(); ctx.clip();
    if (smile > 0.3) { ctx.fillStyle = "#ffffff"; ctx.fillRect(mx - ww, my - 0.06 * R, ww * 2, 0.08 * R); }
    ellipse(ctx, mx, my + h * 0.95, ww * 0.7, h * 0.45, s.batom ? "#e47b8c" : s.boca);
    ctx.restore();
    if (s.batom) {
      ctx.strokeStyle = s.boca; ctx.lineWidth = 0.04 * R; ctx.beginPath();
      ctx.moveTo(mx - ww, my - 0.02 * R - smile * 0.03 * R);
      ctx.bezierCurveTo(mx + ww * 0.0, my + h * 1.1 + 0.02 * R, mx + ww * 0.0, my + h * 1.1 + 0.02 * R, mx + ww, my - 0.02 * R - smile * 0.03 * R); ctx.stroke();
    }
  }

  // ------------------------------------------------------------ personagem completo (sem braços)
  // st.x, st.y: centro da cabeça no mundo. st.R: raio da cabeça.
  NM.drawCharacter = function (ctx, spec, state) {
    const st = Object.assign({}, DEF, state);
    const s = typeof spec === "string" ? NM.ELENCO[spec] : spec;
    const R = st.R;
    ctx.save();
    ctx.translate(st.x + st.lean * 0.35 * R, st.y);
    ctx.save();
    ctx.translate(-st.lean * 0.35 * R, 0);
    ctx.rotate(st.lean * 0.06);
    if (st.body !== false) drawBody(ctx, s, R, st);
    ctx.restore();
    ctx.rotate(st.tilt);
    drawHairBack(ctx, s, R, st);
    drawFace(ctx, s, R, st);
    drawFringe(ctx, s, R, st);
    ctx.restore();
  };

  // ------------------------------------------------------------ braços e mãos
  // ombro e mão em coordenadas do mundo; bend: +1 cotovelo para fora/baixo
  NM.drawArm = function (ctx, spec, sx, sy, hx, hy, R, opts = {}) {
    const s = typeof spec === "string" ? NM.ELENCO[spec] : spec;
    let L1 = (opts.L1 || 1.45) * R, L2 = (opts.L2 || 1.35) * R;
    let dx = hx - sx, dy = hy - sy; let d = Math.hypot(dx, dy);
    // mão perto do ombro: encurta o braço para o cotovelo não abrir demais
    const k = clamp(d / (0.8 * (L1 + L2)), 0.62, 1); L1 *= k; L2 *= k;
    const dd = Math.min(d, L1 + L2 - 1);
    const a = Math.atan2(dy, dx);
    const cosB = clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1);
    const b = Math.acos(cosB) * (opts.bend || 1);
    const ex = sx + Math.cos(a + b) * L1, ey = sy + Math.sin(a + b) * L1;
    capsule(ctx, sx, sy, ex, ey, 0.3 * R, s.peleSombra);
    capsule(ctx, ex, ey, hx, hy, 0.26 * R, s.pele);
    if (s.roupa === "jaleco" || s.roupa === "camiseta") { // manga
      const mx = lerp(sx, ex, 0.55), my = lerp(sy, ey, 0.55);
      capsule(ctx, sx, sy, mx, my, 0.44 * R, s.blusa);
    } else circle(ctx, sx, sy, 0.38 * R, s.blusa);
    NM.drawHand(ctx, s, hx, hy, R, opts.handAngle ?? Math.atan2(hy - ey, hx - ex), opts.pose || "flat", opts.mirror);
  };

  NM.drawHand = function (ctx, spec, x, y, R, angle, pose = "flat", mirror = false) {
    const s = typeof spec === "string" ? NM.ELENCO[spec] : spec;
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); if (mirror) ctx.scale(1, -1);
    const u = R * 0.1;
    if (pose === "flat" || pose === "pinch") {
      ellipse(ctx, 0, 0, 2.6 * u, 2.1 * u, s.pele);
      const fingers = [[-1.4, 0.9], [-0.45, 1.05], [0.5, 1.0], [1.35, 0.8]];
      for (let i = 0; i < 4; i++) {
        const [fy, fl] = fingers[i];
        const len = (pose === "pinch" && i < 2 ? 1.6 : 2.6) * fl * u;
        capsule(ctx, 1.6 * u, fy * u, 1.6 * u + len, fy * u * 1.05, 0.95 * u, s.pele);
        ellipse(ctx, 1.6 * u + len + 0.1 * u, fy * u * 1.05, 0.42 * u, 0.36 * u, s.unha);
      }
      capsule(ctx, -0.5 * u, -1.6 * u, 1.3 * u, -2.6 * u, 1.05 * u, s.peleSombra);
      ellipse(ctx, 1.5 * u, -2.7 * u, 0.4 * u, 0.35 * u, s.unha);
    } else if (pose === "fist" || pose === "hold") {
      ellipse(ctx, 0, 0, 2.4 * u, 2.2 * u, s.pele);
      for (let i = 0; i < 4; i++) circle(ctx, 1.9 * u, (-1.4 + i * 0.95) * u, 0.75 * u, s.peleSombra);
      for (let i = 0; i < 4; i++) ellipse(ctx, 2.35 * u, (-1.4 + i * 0.95) * u, 0.3 * u, 0.28 * u, s.unha);
      capsule(ctx, 0, -1.8 * u, 1.2 * u, -2.4 * u, 1.0 * u, s.pele);
    } else if (pose === "wave") {
      ellipse(ctx, 0, 0, 2.3 * u, 2.4 * u, s.pele);
      for (let i = 0; i < 4; i++) {
        const ang = -0.35 + i * 0.23;
        capsule(ctx, Math.cos(ang) * 1.5 * u, Math.sin(ang) * 1.5 * u, Math.cos(ang) * 4.3 * u, Math.sin(ang) * 4.3 * u, 0.95 * u, s.pele);
        circle(ctx, Math.cos(ang) * 4.5 * u, Math.sin(ang) * 4.5 * u, 0.38 * u, s.unha);
      }
      capsule(ctx, 0, -1.4 * u, 1.0 * u, -3.4 * u, 1.0 * u, s.pele);
    }
    ctx.restore();
  };
})(globalThis.NM = globalThis.NM || {});
