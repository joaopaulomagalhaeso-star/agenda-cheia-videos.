// Novelinha da Manicure: cenários e objetos reutilizáveis.
// Salão da Dani (mundo base 1080 x 1920), rua com o Salão da Cida, sala da Sumilda, agenda em detalhe, boleto, celular.
(function (NM) {
  const { circle, ellipse, rrect, capsule, clamp, lerp, strokedText } = NM;

  NM.CORES = {
    parede: "#f6dcd2", paredeListra: "#f1cfc4", rodape: "#e8bfb2",
    bancadaTampo: "#fbf4ec", bancadaBorda: "#e9d9c9", bancadaFrente: "#c98f6a", bancadaRipa: "#b97d59",
    agendaDani: "#e48aa3", agendaDaniEscura: "#c96c86", agendaCida: "#5b3a6e", caderninho: "#ffd23f",
    esmaltes: ["#d9304f", "#ff8fab", "#9b5de5", "#f15bb5", "#00a6a6", "#ffb703", "#e85d04", "#6a4c93"],
  };
  const C = NM.CORES;

  // ------------------------------------------------------------ esmalte
  NM.drawPolish = function (ctx, x, y, s, color) {
    // y = base do frasco
    rrect(ctx, x - 22 * s, y - 52 * s, 44 * s, 52 * s, 12 * s); ctx.fillStyle = color; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)"; rrect(ctx, x - 14 * s, y - 46 * s, 8 * s, 30 * s, 4 * s); ctx.fill();
    rrect(ctx, x - 8 * s, y - 60 * s, 16 * s, 10 * s, 3 * s); ctx.fillStyle = "#e9e1d8"; ctx.fill();
    rrect(ctx, x - 11 * s, y - 104 * s, 22 * s, 46 * s, 7 * s); ctx.fillStyle = "#2b2326"; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.18)"; rrect(ctx, x - 7 * s, y - 100 * s, 5 * s, 36 * s, 2 * s); ctx.fill();
  };

  // ------------------------------------------------------------ celular deitado na mesa (vista de cima, em perspectiva leve)
  NM.drawPhoneFlat = function (ctx, x, y, s, rot, glow = 0, shake = 0) {
    ctx.save(); ctx.translate(x + shake, y); ctx.rotate(rot); ctx.scale(1, 0.62);
    ctx.fillStyle = "rgba(0,0,0,0.12)"; rrect(ctx, -52 * s + 6, -95 * s + 10, 104 * s, 190 * s, 20 * s); ctx.fill();
    ctx.fillStyle = "#f28aa5"; rrect(ctx, -52 * s, -95 * s, 104 * s, 190 * s, 20 * s); ctx.fill();
    ctx.fillStyle = "#1d1a22"; rrect(ctx, -45 * s, -88 * s, 90 * s, 176 * s, 14 * s); ctx.fill();
    if (glow > 0) {
      ctx.globalAlpha = glow;
      const g = ctx.createLinearGradient(0, -88 * s, 0, 88 * s); g.addColorStop(0, "#7ee0b5"); g.addColorStop(1, "#2a9d8f");
      ctx.fillStyle = g; rrect(ctx, -45 * s, -88 * s, 90 * s, 176 * s, 14 * s); ctx.fill();
      ctx.fillStyle = "#ffffff"; rrect(ctx, -36 * s, -60 * s, 72 * s, 34 * s, 8 * s); ctx.fill();
      circle(ctx, -24 * s, -43 * s, 9 * s, "#25d366");
      ctx.fillStyle = "#c9c9c9"; ctx.fillRect(-10 * s, -50 * s, 38 * s, 5 * s); ctx.fillRect(-10 * s, -40 * s, 26 * s, 5 * s);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  // celular na mão (vemos as costas, capinha rosa)
  NM.drawPhoneHeld = function (ctx, x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = "#f28aa5"; rrect(ctx, -40 * s, -72 * s, 80 * s, 144 * s, 16 * s); ctx.fill();
    ctx.fillStyle = "#d96d8a"; rrect(ctx, -30 * s, -62 * s, 26 * s, 34 * s, 8 * s); ctx.fill();
    circle(ctx, -22 * s, -53 * s, 6 * s, "#2b2326"); circle(ctx, -12 * s, -38 * s, 6 * s, "#2b2326");
    ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.7; circle(ctx, 14 * s, 10 * s, 10 * s); ctx.fill();
    ctx.beginPath(); ctx.moveTo(14 * s, 22 * s); ctx.lineTo(9 * s, 10 * s); ctx.lineTo(19 * s, 10 * s); ctx.fill(); ctx.globalAlpha = 1;
    ctx.restore();
  };

  // ------------------------------------------------------------ agenda da Dani na bancada (vista de frente, deitada)
  // open: 0 fechada .. 1 aberta
  NM.drawAgendaDesk = function (ctx, x, y, s, open = 0, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const w = 230 * s, h = 120 * s;
    ctx.fillStyle = "rgba(0,0,0,0.10)"; rrect(ctx, -w / 2 + 6, -h / 2 + 8, w * (1 + open), h, 10 * s); ctx.fill();
    if (open < 0.5) {
      ctx.fillStyle = "#fffaf2"; rrect(ctx, -w / 2 + 4 * s, -h / 2 + 6 * s, w, h, 10 * s); ctx.fill();
      ctx.fillStyle = C.agendaDani; rrect(ctx, -w / 2, -h / 2, w, h, 10 * s); ctx.fill();
      ctx.fillStyle = C.agendaDaniEscura; ctx.fillRect(w / 2 - 40 * s, -h / 2, 12 * s, h);
      ctx.fillStyle = "#fff3f6"; rrect(ctx, -w / 2 + 30 * s, -h / 2 + 28 * s, 120 * s, 50 * s, 8 * s); ctx.fill();
      ctx.fillStyle = C.agendaDaniEscura; ctx.font = `800 ${28 * s}px Inter`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("2026", -w / 2 + 90 * s, -h / 2 + 54 * s);
    } else {
      // aberta: duas páginas
      for (const side of [0, 1]) {
        const px = -w / 2 + side * w;
        ctx.fillStyle = side ? "#fffdf8" : "#fbf6ee"; rrect(ctx, px, -h / 2, w, h, 6 * s); ctx.fill();
        ctx.strokeStyle = "#e6d9cc"; ctx.lineWidth = 2 * s;
        for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(px + 16 * s, -h / 2 + i * h / 6); ctx.lineTo(px + w - 16 * s, -h / 2 + i * h / 6); ctx.stroke(); }
      }
      ctx.fillStyle = "#3a6fb0";
      ctx.fillRect(-w / 2 + 22 * s, -h / 2 + h / 6 - 12 * s, 60 * s, 7 * s);
      ctx.fillRect(w / 2 + 22 * s, -h / 2 + 3 * h / 6 - 12 * s, 70 * s, 7 * s);
      ctx.fillStyle = C.agendaDaniEscura; ctx.fillRect(w / 2 - 3 * s, -h / 2, 6 * s, h);
    }
    ctx.restore();
  };

  // ------------------------------------------------------------ boleto (só a palavra ALUGUEL)
  NM.drawBoleto = function (ctx, x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = "rgba(0,0,0,0.13)"; rrect(ctx, -150 * s + 6, -80 * s + 8, 300 * s, 160 * s, 6 * s); ctx.fill();
    ctx.fillStyle = "#fffdf5"; rrect(ctx, -150 * s, -80 * s, 300 * s, 160 * s, 6 * s); ctx.fill();
    ctx.strokeStyle = "#e7dfcf"; ctx.lineWidth = 3 * s; ctx.strokeRect(-140 * s, -70 * s, 280 * s, 140 * s);
    ctx.fillStyle = "#c62839"; ctx.font = `900 ${58 * s}px Inter`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("ALUGUEL", 0, -18 * s);
    ctx.fillStyle = "#2b2326";
    let bx = -120 * s;
    for (let i = 0; i < 46; i++) { const bw = (NM.hash(i * 3.1) > 0.6 ? 5 : 2.5) * s; ctx.fillRect(bx, 30 * s, bw, 34 * s); bx += bw + 2.6 * s; }
    ctx.restore();
  };

  // ------------------------------------------------------------ rua com o Salão da Cida (espaço local 1000 x 1100)
  // st: { t, cida: estado, marcia: {x, wave, show}, agendaCidaOpen, maoNoCaderninho, brilho }
  NM.drawRuaCida = function (ctx, st = {}) {
    const t = st.t || 0;
    // céu
    const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#9fd8ea"); g.addColorStop(1, "#d8f1f5");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 320);
    ellipse(ctx, 220 + (t * 6) % 200, 90, 90, 28, "rgba(255,255,255,0.85)");
    ellipse(ctx, 700 + (t * 4) % 120, 60, 70, 22, "rgba(255,255,255,0.75)");
    // prédio vizinho
    ctx.fillStyle = "#f3c98b"; ctx.fillRect(-100, 120, 180, 820);
    ctx.fillStyle = "#f7a6a1"; ctx.fillRect(920, 90, 200, 850);
    // fachada do Salão da Cida
    ctx.fillStyle = "#8fd1c4"; ctx.fillRect(80, 130, 840, 790);
    ctx.fillStyle = "#7cc0b3"; for (let i = 0; i < 6; i++) ctx.fillRect(80, 140 + i * 18, 840, 4);
    // janelas de cima
    for (const wx of [170, 620]) {
      ctx.fillStyle = "#fffaf0"; rrect(ctx, wx, 150, 210, 120, 10); ctx.fill();
      ctx.fillStyle = "#bfe6ef"; rrect(ctx, wx + 12, 162, 186, 96, 6); ctx.fill();
      for (let i = 0; i < 4; i++) circle(ctx, wx + 30 + i * 50, 272, 16, "#e2533f");
      ctx.fillStyle = "#5bbf6a"; for (let i = 0; i < 5; i++) ellipse(ctx, wx + 25 + i * 42, 262, 18, 10, "#5bbf6a");
    }
    // letreiro
    ctx.fillStyle = "#fff6ea"; rrect(ctx, 250, 292, 500, 86, 43); ctx.fill();
    ctx.strokeStyle = "#e2668a"; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = "#c2185b"; ctx.font = "italic 800 50px Inter"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("Salão da Cida", 500, 337);
    // toldo listrado
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff" : "#ee7fa0";
      ctx.beginPath(); const x0 = 100 + i * 66.6;
      ctx.moveTo(x0, 392); ctx.lineTo(x0 + 66.6, 392); ctx.lineTo(x0 + 66.6 + 4, 450); ctx.lineTo(x0 - 4, 450); ctx.fill();
      ctx.beginPath(); ctx.arc(x0 + 33.3, 450, 33.3, 0, Math.PI); ctx.fill();
    }
    // vitrine aberta (interior)
    ctx.fillStyle = "#fde7ee"; ctx.fillRect(130, 480, 600, 410);
    ctx.fillStyle = "#f8d6e1"; for (let i = 0; i < 8; i++) ctx.fillRect(130 + i * 80, 480, 36, 410);
    // espelho redondo e prateleira
    circle(ctx, 250, 600, 62, "#f2c14e"); circle(ctx, 250, 600, 50, "#d6eef3");
    ctx.fillStyle = "#c98f6a"; ctx.fillRect(560, 560, 150, 10);
    for (let i = 0; i < 5; i++) NM.drawPolish(ctx, 578 + i * 28, 558, 0.38, C.esmaltes[(i + 3) % 8]);
    // porta de vidro à direita
    ctx.fillStyle = "#fffaf0"; ctx.fillRect(745, 470, 160, 430);
    ctx.fillStyle = "#cfe9ef"; ctx.fillRect(760, 485, 130, 405);
    ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.moveTo(780, 485); ctx.lineTo(820, 485); ctx.lineTo(770, 600); ctx.lineTo(760, 560); ctx.fill();
    circle(ctx, 872, 700, 8, "#c9a227");
    // Cida atrás da bancada
    const cs = Object.assign({ x: 430, y: 640, R: 78 }, st.cida || {});
    NM.drawCharacter(ctx, "cida", cs);
    // bancada da Cida
    ctx.fillStyle = "#fbf4ec"; ctx.fillRect(170, 760, 540, 34);
    ctx.fillStyle = "#b07ad0"; ctx.fillRect(180, 794, 520, 106);
    ctx.fillStyle = "#9b63bd"; for (let i = 0; i < 6; i++) ctx.fillRect(200 + i * 85, 804, 6, 86);
    // agenda da Cida (abrindo/fechando)
    const ao = clamp(st.agendaCidaOpen ?? 1);
    ctx.save(); ctx.translate(380, 770);
    ctx.fillStyle = C.agendaCida; rrect(ctx, -90, -14, 90, 22, 4); ctx.fill();
    if (ao > 0.02) { ctx.fillStyle = "#fffdf8"; rrect(ctx, 0, -14, 90 * ao, 22, 4); ctx.fill(); ctx.fillStyle = "#fbf6ee"; rrect(ctx, -86, -14, 84, 18, 3); ctx.fill(); }
    else { ctx.fillStyle = "#7a5292"; rrect(ctx, -90, -18, 90, 24, 4); ctx.fill(); }
    ctx.restore();
    // caderninho (amarelo, espiral, estrela) — visivelmente diferente da agenda
    ctx.save(); ctx.translate(560, 752); ctx.rotate(-0.06);
    if (st.brilho > 0) {
      ctx.globalAlpha = clamp(st.brilho) * 0.9;
      circle(ctx, 0, 0, 70 + 10 * Math.sin(t * 9), "rgba(255,240,160,0.55)");
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "#e0a800"; rrect(ctx, -40, -30, 84, 56, 6); ctx.fill();
    ctx.fillStyle = C.caderninho; rrect(ctx, -42, -32, 84, 56, 6); ctx.fill();
    ctx.fillStyle = "#e2533f"; star(ctx, 6, -4, 16, 7); ctx.fill();
    ctx.strokeStyle = "#4b4b4b"; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-34 + i * 11, -32, 4, Math.PI, 0); ctx.stroke(); }
    ctx.fillStyle = "#e2533f"; ctx.fillRect(28, 18, 6, 22);
    ctx.restore();
    // braços da Cida
    const R = cs.R, sx = cs.x, sy = cs.y;
    const armL = st.cidaMaoEsq || { x: 340, y: 762 }, armR = st.cidaMaoDir || { x: 560, y: 750 };
    NM.drawArm(ctx, "cida", sx - 1.1 * R, sy + 1.75 * R, armL.x, armL.y, R, { bend: -1, pose: armL.pose || "flat", L1: 1.3, L2: 1.3 });
    NM.drawArm(ctx, "cida", sx + 1.1 * R, sy + 1.75 * R, armR.x, armR.y, R, { bend: 1, pose: armR.pose || "flat", L1: 1.3, L2: 1.3, handAngle: armR.angle });
    // calçada e rua
    ctx.fillStyle = "#d9d4cf"; ctx.fillRect(-100, 900, 1200, 70);
    ctx.fillStyle = "#c7c1bb"; for (let i = 0; i < 12; i++) ctx.fillRect(-100 + i * 100, 900, 4, 70);
    // Márcia indo embora
    if (st.marcia && st.marcia.show) {
      const m = st.marcia;
      NM.drawCharacter(ctx, "marcia", { x: m.x, y: m.y || 770, R: 52, turn: m.turn ?? 0.5, smile: 0.8, blink: m.blink || 0, lookX: m.lookX ?? -0.8, tilt: m.tilt || 0 });
      const wave = Math.sin(t * 12) * 0.3;
      NM.drawArm(ctx, "marcia", m.x - 1.1 * 52, (m.y || 770) + 1.75 * 52, m.x - 1.7 * 52 + wave * 30, (m.y || 770) + 0.3 * 52, 52, { bend: 1, pose: "wave", handAngle: -1.6 + wave });
    }
    ctx.fillStyle = "#59585e"; ctx.fillRect(-100, 970, 1200, 200);
    ctx.fillStyle = "#f1d35b"; for (let i = 0; i < 7; i++) ctx.fillRect(-60 + i * 180, 1040, 100, 12);
  };

  function star(ctx, x, y, R, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }
  NM.star = star;

  // ------------------------------------------------------------ salão da Dani (parede, janela, prateleiras)
  NM.drawSalaoDani = function (ctx, st = {}) {
    const t = st.t || 0;
    ctx.fillStyle = C.parede; ctx.fillRect(-400, -200, 1880, 1700);
    ctx.fillStyle = C.paredeListra; for (let i = -6; i < 22; i++) ctx.fillRect(i * 90, -200, 40, 1700);
    // janela (vê o Salão da Cida do outro lado da rua)
    const wx = 40, wy = 380, ww = 450, wh = 600;
    ctx.save();
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    ctx.translate(wx - 20, wy - 40); ctx.scale(0.5, 0.6);
    NM.drawRuaCida(ctx, st.rua || { t });
    ctx.restore();
    ctx.strokeStyle = "#fffaf3"; ctx.lineWidth = 26; ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
    ctx.fillStyle = "#efe3d6"; ctx.fillRect(wx - 30, wy + wh, ww + 60, 26);
    // cortina
    ctx.fillStyle = "#f5b6c4";
    ctx.beginPath(); ctx.moveTo(wx + ww - 10, wy - 30); ctx.lineTo(wx + ww + 70, wy - 30); ctx.lineTo(wx + ww + 70, wy + wh + 20);
    ctx.quadraticCurveTo(wx + ww + 20, wy + wh * 0.6, wx + ww - 10, wy + wh * 0.35); ctx.fill();
    ctx.fillStyle = "#e99aac"; for (let i = 0; i < 3; i++) ctx.fillRect(wx + ww + 8 + i * 20, wy - 30, 5, wh * 0.55 + i * 60);
    ctx.fillStyle = "#c98f6a"; ctx.fillRect(wx - 40, wy - 44, ww + 140, 14);
    // vaso na janela
    ctx.fillStyle = "#d9734e"; rrect(ctx, wx + 40, wy + wh - 60, 70, 60, 10); ctx.fill();
    for (let i = 0; i < 5; i++) ellipse(ctx, wx + 75 + (i - 2) * 16, wy + wh - 82 - Math.abs(i - 2) * -6, 12, 34, "#4caf6a", (i - 2) * 0.35);
    // prateleiras de esmaltes
    for (const [sy, off] of [[620, 0], [820, 3]]) {
      ctx.fillStyle = "#c98f6a"; ctx.fillRect(800, sy, 300, 16);
      ctx.fillStyle = "rgba(0,0,0,0.08)"; ctx.fillRect(800, sy + 16, 300, 10);
      for (let i = 0; i < 6; i++) NM.drawPolish(ctx, 830 + i * 46, sy, 0.62, C.esmaltes[(i + off) % 8]);
    }
    // quadrinho "Espaço Dani"
    ctx.save(); ctx.translate(640, 300); ctx.rotate(-0.03);
    ctx.fillStyle = "#fffaf3"; rrect(ctx, -150, -60, 300, 120, 14); ctx.fill();
    ctx.strokeStyle = "#e48aa3"; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = "#6b1f3a"; ctx.font = "italic 800 44px Inter"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("Espaço Dani", 0, -6);
    ctx.fillStyle = "#e48aa3"; ctx.font = "600 22px Inter"; ctx.fillText("unhas com carinho", 0, 34);
    ctx.restore();
    // rodapé
    ctx.fillStyle = C.rodape; ctx.fillRect(-400, 1240, 1880, 60);
  };

  // tampo e frente da bancada
  NM.drawBancadaTampo = function (ctx) {
    ctx.fillStyle = C.bancadaTampo; ctx.fillRect(-400, 1290, 1880, 230);
    ctx.fillStyle = "rgba(200,180,170,0.18)"; for (let i = 0; i < 9; i++) ellipse(ctx, 100 + i * 130, 1400 + (i % 3) * 30, 90, 14, "rgba(220,200,190,0.25)", 0.1);
    ctx.fillStyle = C.bancadaBorda; ctx.fillRect(-400, 1290, 1880, 8);
  };
  NM.drawBancadaFrente = function (ctx) {
    ctx.fillStyle = "#efe1d3"; ctx.fillRect(-400, 1515, 1880, 30);
    ctx.fillStyle = C.bancadaFrente; ctx.fillRect(-400, 1545, 1880, 600);
    ctx.fillStyle = C.bancadaRipa; for (let i = -4; i < 22; i++) ctx.fillRect(i * 70, 1560, 8, 600);
    // toalhinha pendurada
    ctx.fillStyle = "#bfe3d6"; rrect(ctx, 470, 1500, 170, 150, 10); ctx.fill();
    ctx.fillStyle = "#a6d6c5"; ctx.fillRect(470, 1600, 170, 12); ctx.fillRect(470, 1622, 170, 6);
  };

  // ------------------------------------------------------------ sala da Sumilda
  NM.drawSalaSumilda = function (ctx) {
    ctx.fillStyle = "#d9c6ef"; ctx.fillRect(-400, -200, 1880, 2300);
    ctx.fillStyle = "#cfb9ea"; for (let i = -4; i < 20; i++) circle(ctx, i * 120 + 60, 300 + (i % 2) * 60, 10, "#cdb6e8");
    // quadro
    ctx.fillStyle = "#fffaf3"; rrect(ctx, 120, 380, 240, 180, 10); ctx.fill();
    ctx.fillStyle = "#ffcf5c"; ctx.fillRect(140, 400, 200, 140); circle(ctx, 290, 440, 26, "#ff8a5c");
    ctx.fillStyle = "#6cc3a0"; ctx.beginPath(); ctx.moveTo(140, 540); ctx.lineTo(220, 460); ctx.lineTo(300, 540); ctx.fill();
    // janela
    ctx.fillStyle = "#fffaf3"; rrect(ctx, 720, 300, 300, 380, 12); ctx.fill();
    ctx.fillStyle = "#bfe6ef"; rrect(ctx, 738, 318, 264, 344, 6); ctx.fill();
    ctx.fillStyle = "#fffaf3"; ctx.fillRect(864, 318, 12, 344);
    // planta
    ctx.fillStyle = "#e07a5f"; rrect(ctx, 60, 1030, 140, 150, 16); ctx.fill();
    for (let i = 0; i < 7; i++) ellipse(ctx, 130 + (i - 3) * 22, 980 - Math.abs(i - 3) * -10, 20, 70, "#3f9f62", (i - 3) * 0.3);
    // sofá
    ctx.fillStyle = "#2f9c96"; rrect(ctx, 100, 1180, 900, 300, 60); ctx.fill();
    ctx.fillStyle = "#3ab0aa"; rrect(ctx, 160, 1060, 780, 260, 50); ctx.fill();
    ctx.fillStyle = "#f7a6a1"; rrect(ctx, 200, 1110, 160, 140, 30); ctx.fill();
    ctx.fillStyle = "#2a8a85"; rrect(ctx, 60, 1420, 980, 600, 40); ctx.fill();
  };

  // ------------------------------------------------------------ agenda em detalhe (plano 4)
  // flip: 0 = página anterior, 1 = semana da virada; open: 0..1 abrindo a capa
  NM.drawAgendaInsert = function (ctx, st) {
    const { open = 1, flip = 0 } = st;
    // tampo da bancada
    ctx.fillStyle = C.bancadaTampo; ctx.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 14; i++) ellipse(ctx, (i * 173) % 1080, 200 + i * 130, 160, 18, "rgba(220,200,190,0.25)", 0.08);
    const cx = 540, cy = 860, W = 470, H = 700;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.025);
    ctx.fillStyle = "rgba(0,0,0,0.12)"; rrect(ctx, -W + 14, -H / 2 + 18, W * 2, H, 18); ctx.fill();
    ctx.fillStyle = NM.CORES.agendaDaniEscura; rrect(ctx, -W - 10, -H / 2 - 10, W * 2 + 20, H + 20, 18); ctx.fill();
    // página da esquerda e da direita
    const week = flip >= 0.5;
    page(ctx, -W, -H / 2, W, H, week ? ["SEG 29", "TER 30"] : ["SEG 22", "TER 23"], week ? [[1, 2, "Bia"]] : [[0, 0, "Lu"], [0, 3, "Rose"], [1, 1, "Ana"], [1, 4, "Bia"]], "esq");
    page(ctx, 0, -H / 2, W, H, week ? ["QUA 31", "QUI 1"] : ["QUA 24", "QUI 25"], week ? [[0, 0, "Rose"]] : [[0, 1, "Mel"], [1, 2, "Ju"]], "dir", week);
    // folha virando (da direita para a esquerda)
    if (flip > 0 && flip < 1) {
      const p = flip; const w = W * Math.cos(p * Math.PI);
      ctx.fillStyle = p < 0.5 ? "#fffdf8" : "#fbf6ee";
      ctx.beginPath(); ctx.moveTo(0, -H / 2); ctx.lineTo(w, -H / 2 - 30 * Math.sin(p * Math.PI)); ctx.lineTo(w, H / 2 - 30 * Math.sin(p * Math.PI)); ctx.lineTo(0, H / 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.08)"; ctx.lineWidth = 3; ctx.stroke();
    }
    // capa abrindo
    if (open < 1) {
      const w = W * Math.cos(open * Math.PI);
      ctx.fillStyle = NM.CORES.agendaDani;
      ctx.beginPath(); ctx.moveTo(0, -H / 2 - 10); ctx.lineTo(w + (w > 0 ? 10 : -10), -H / 2 - 10 - 40 * Math.sin(open * Math.PI)); ctx.lineTo(w + (w > 0 ? 10 : -10), H / 2 + 10 - 40 * Math.sin(open * Math.PI)); ctx.lineTo(0, H / 2 + 10); ctx.closePath(); ctx.fill();
      if (open < 0.3) { ctx.fillStyle = "#fff3f6"; rrect(ctx, 80 * Math.cos(open * Math.PI), -60, 280 * Math.cos(open * Math.PI), 110, 14); ctx.fill();
        ctx.fillStyle = NM.CORES.agendaDaniEscura; ctx.font = `800 ${64}px Inter`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("2026", 220 * Math.cos(open * Math.PI), -5); }
    }
    ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(-4, -H / 2, 8, H);
    ctx.restore();
  };
  function page(ctx, x, y, W, H, days, filled, side, virada) {
    ctx.fillStyle = side === "esq" ? "#fbf6ee" : "#fffdf8"; rrect(ctx, x, y, W, H, 8); ctx.fill();
    const hours = ["9h", "10h", "11h", "14h", "15h", "16h", "17h"];
    days.forEach((d, di) => {
      const top = y + 30 + di * (H / 2);
      ctx.fillStyle = "#c96c86"; ctx.font = "800 40px Inter"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(d, x + 34, top + 22);
      if (virada && di === 0) { ctx.font = "800 34px Inter"; ctx.fillStyle = "#f2b632"; NM.star(ctx, x + W - 60, top + 22, 22, 10); ctx.fill(); }
      hours.forEach((h, hi) => {
        const ly = top + 72 + hi * 38;
        ctx.strokeStyle = "#e6d9cc"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x + 100, ly + 14); ctx.lineTo(x + W - 30, ly + 14); ctx.stroke();
        ctx.fillStyle = "#b9a89a"; ctx.font = "600 24px Inter"; ctx.fillText(h, x + 34, ly);
        const f = filled.find((q) => q[0] === di && q[1] === hi);
        if (f) { ctx.fillStyle = "#2f63a8"; ctx.font = "italic 700 32px Inter"; ctx.fillText(f[2] + " ♥", x + 112, ly - 2); }
      });
    });
  }
})(globalThis.NM = globalThis.NM || {});
