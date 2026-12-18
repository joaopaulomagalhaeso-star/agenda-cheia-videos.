// Episódio 1 — A Agenda Vazia. Planos, câmera e atuação.
// Tempos de fala vêm de tempos.json (gerado a partir de episodio.json). Aqui ficam só imagem e ação.
(function (NM) {
  const { clamp, lerp, ramp, key, E, autoBlink, mouthFor, hash } = NM;

  const DANI = { x: 720, y: 900, R: 160 };
  const OMBRO_D = { dx: -1.12, dy: 1.82 }, OMBRO_E = { dx: 1.12, dy: 1.82 }; // D = mão do lado esquerdo da tela

  // ---------------------------------------------------------------- estado contínuo do mundo (continuidade entre planos)
  function mundo(t) {
    const w = {};
    // esmaltes na bancada (o último é arrumado pela Dani no plano 1)
    const pArr = ramp(t, 0.0, 0.42, E.inOut);
    w.esmaltes = [[260, 1398], [305, 1398], [350, 1398], [395, 1398], [440, 1398]].map((p, i) => ({ x: p[0], y: p[1], c: NM.CORES.esmaltes[i] }));
    w.esmaltes.push({ x: lerp(505, 485, pArr), y: lerp(1455, 1398, pArr) - Math.sin(pArr * Math.PI) * 40, c: NM.CORES.esmaltes[5] });
    // agenda: puxada para perto em 4.0–4.9, aberta no plano 4
    const pull = ramp(t, 4.05, 4.9, E.inOut);
    w.agenda = { x: lerp(890, 770, pull), y: lerp(1415, 1435, pull), open: t >= 14.6 ? 1 : 0, rot: lerp(0.05, -0.02, pull) };
    if (w.agenda.open) w.agenda.x = 735;
    // celular: mesa -> mão (5.0–5.5) -> mesa à direita (a partir do plano 4)
    const pick = ramp(t, 5.15, 5.5, E.inOut);
    if (t < 5.15) w.phone = { mode: "mesa", x: 585, y: 1445, rot: -0.1 };
    else if (t < 14.0) {
      const bob = t > 6.4 && t < 6.75 ? -Math.sin(((t - 6.4) / 0.35) * Math.PI) * 18 : 0;
      const sway = t > 6.8 ? Math.sin(t * 2.4) * 4 : 0;
      w.phone = { mode: pick < 1 ? "subindo" : "mao", p: pick, x: lerp(585, 640, pick), y: lerp(1445, 1265, pick) + bob + sway, rot: lerp(-0.1, -0.08, pick) };
    } else w.phone = { mode: "mesa", x: 1000, y: 1475, rot: 0.35 };
    w.vibra = t >= 0.05 && t < 0.7 ? Math.sin(t * 90) * 5 : 0;
    w.boleto = t >= 16.35 ? { x: 440, y: 1452, rot: 0.14 } : null;
    return w;
  }

  // ---------------------------------------------------------------- atuação da Dani
  function daniState(t, tempos) {
    const m = mouthFor(tempos, "dani", t);
    const s = { x: DANI.x, y: DANI.y, R: DANI.R };
    // olhar e rosto
    s.lookX = key(t, [[0, -0.7], [0.5, -0.7], [0.85, -0.6], [3.1, -0.6], [3.4, 0.0], [3.9, 0.0], [4.1, 0.5], [4.9, 0.5], [5.1, -0.3], [8.0, -0.3], [8.15, -0.1], [8.9, -0.1], [11.0, -0.3], [17.15, -0.3], [17.3, -0.7], [18.7, -0.7], [19.0, 0.25], [21.6, 0.25], [22.4, -1], [30.0, -1], [31.5, -1], [31.8, 0.35], [34, 0.35]]);
    s.lookY = key(t, [[0, 0.9], [0.5, 0.9], [0.85, 1.0], [3.1, 1.0], [3.4, 0.0], [3.9, 0.0], [4.1, 0.8], [4.9, 0.8], [5.1, 0.9], [8.0, 0.9], [8.15, 0.6], [8.9, 0.6], [11.0, 0.9], [17.15, 0.9], [18.7, 0.9], [19.0, 1], [21.6, 1], [22.4, -0.2], [30.0, -0.2], [31.5, -0.2], [31.8, 1], [34, 1]]);
    s.turn = key(t, [[0, -0.15], [0.55, -0.15], [0.9, -0.3], [3.1, -0.3], [3.4, 0], [4.0, 0], [4.3, 0.12], [4.9, 0.12], [5.2, -0.05], [8.9, -0.05], [11.0, -0.05], [17.15, -0.05], [17.3, -0.2], [18.7, -0.2], [19.0, 0.05], [21.8, 0.05], [22.5, -0.45], [28.4, -0.45], [29.0, -0.55], [30.0, -0.5], [31.5, -0.45], [31.8, 0.05], [34, 0.05]]);
    s.tilt = key(t, [[0, 0], [12.6, 0], [13.0, 0.08], [14, 0.08], [17.15, 0], [21.8, 0], [22.2, 0.05], [22.5, 0], [28.4, 0], [28.9, -0.24], [30.0, -0.2], [30.5, -0.08], [32.6, -0.04], [33.0, 0.09], [34, 0.09]]);
    s.lean = key(t, [[0, 0], [28.4, 0], [29.0, -0.7], [30.0, -0.6], [30.5, -0.25], [34, -0.25]]);
    s.smile = key(t, [[0, 0.3], [1.3, 0.3], [1.7, 0.55], [3.0, 0.55], [3.35, 0.95], [5.5, 0.8], [6.6, 0.85], [8.15, 0.95], [8.9, 0.95], [11.0, 0.95], [11.35, 0.95], [12.1, -0.05], [14, -0.1], [17.15, -0.2], [22, -0.25], [28.4, 0], [31.7, 0], [32.0, 0.2], [34, 0.22]]);
    s.browUp = key(t, [[0, 0], [0.6, 0], [0.8, 0.6], [2.5, 0.5], [3.3, 0.7], [5.0, 0.4], [8.0, 0.3], [8.15, 0.9], [8.9, 0.9], [11.0, 0.9], [11.4, 0.6], [12.0, 0.1], [14, 0.1], [17.15, 0.1], [23, 0.1], [28.4, 0.1], [28.8, 0.4], [31.5, 0.3], [31.9, 0.35], [34, 0.35]]);
    s.browAsym = key(t, [[0, 0], [11.6, 0], [12.0, 0.65], [14, 0.65], [17.15, 0], [28.4, 0], [28.8, 0.4], [31.6, 0.4], [32.0, 0.8], [34, 0.8]]);
    s.browWorry = key(t, [[0, 0], [11.6, 0], [12.0, 0.25], [14, 0.25], [17.15, 0.55], [19.2, 0.8], [22.3, 0.8], [22.6, 0.2], [28.4, 0.1], [31.6, 0], [34, 0]]);
    s.eyeWide = key(t, [[0, 0], [0.6, 0], [0.8, 0.4], [2.0, 0.2], [8.0, 0], [8.15, 0.5], [8.9, 0.5], [11.0, 0.5], [11.5, 0.2], [13, 0.4], [14, 0.4], [17.15, 0], [30, 0], [31.6, 0], [31.9, 0.3], [34, 0.3]]);
    s.squint = key(t, [[0, 0], [28.5, 0], [29.0, 0.5], [30.4, 0.45], [31.6, 0.2], [32, 0.15], [34, 0.15]]);
    s.happyEyes = t > 3.25 && t < 3.75 ? 1 : 0;
    s.sweat = t > 15.0 && t < 23.0 ? ramp(t, 19.5, 20.2) * (1 - ramp(t, 22.6, 23)) : 0;
    let blink = autoBlink(t, 5);
    if (t > 11.7 && t < 11.86) blink = Math.sin(((t - 11.7) / 0.16) * Math.PI);
    if (t > 21.7 && t < 22.15) blink = Math.sin(((t - 21.7) / 0.45) * Math.PI); // suspiro
    if (t > 31.55 && t < 31.7) blink = Math.sin(((t - 31.55) / 0.15) * Math.PI);
    s.blink = blink;
    s.open = m.open; s.wide = m.wide;
    if (t > 21.7 && t < 22.15) s.open = 0.25 * Math.sin(((t - 21.7) / 0.45) * Math.PI); // suspiro
    return s;
  }

  function daniMaos(t, w) {
    // mão D (lado esquerdo da tela) e mão E (lado direito)
    let hD, hE;
    // D
    if (t < 0.45) { const e = w.esmaltes[5]; hD = { x: e.x - 30, y: e.y - 70, pose: "pinch", angle: -0.4 }; }
    else if (t < 5.0) { hD = { x: lerp(455, 430, ramp(t, 0.45, 0.8)), y: lerp(1328, 1440, ramp(t, 0.45, 0.8)), pose: "flat", angle: -0.6 }; }
    else if (t < 5.15) { const p = ramp(t, 5.0, 5.15); hD = { x: lerp(430, 560, p), y: lerp(1440, 1460, p), pose: "flat", angle: -0.3 }; }
    else if (t < 14.0) { hD = { x: w.phone.x - 28, y: w.phone.y + 62, pose: "hold", angle: -1.0 }; }
    else if (t < 28.4) { hD = { x: 500 + Math.sin(t * 0.7) * 4, y: 1470, pose: "flat", angle: -0.5 }; }
    else hD = { x: 600, y: 1460, pose: "flat", angle: -0.4 };
    // E
    if (t < 3.6) hE = { x: 715, y: 1470, pose: "flat", angle: -2.6 };
    else if (t < 4.05) { const p = ramp(t, 3.6, 4.05); hE = { x: lerp(715, w.agenda.x + 70, p), y: lerp(1470, w.agenda.y + 5, p), pose: "flat", angle: -2.6 }; }
    else if (t < 5.45) hE = { x: w.agenda.x + 70, y: w.agenda.y + 5, pose: "flat", angle: -2.6 };
    else if (t < 6.4) {
      const tap = Math.max(0, Math.sin((t - 5.45) * 18)) * 10;
      hE = { x: w.phone.x + 42, y: w.phone.y - 5 + tap, pose: "fist", angle: -2.3 };
    } else if (t < 14.0) {
      const drum = t > 7.0 && t < 8.0 ? Math.abs(Math.sin(t * 14)) * 8 : 0;
      hE = { x: 840, y: 1450 - drum, pose: "flat", angle: -2.6 };
    } else if (t < 28.4) {
      const tap = t > 18.4 && t < 19.8 ? Math.abs(Math.sin((t - 18.4) * 9)) * 14 : 0;
      hE = { x: 860, y: 1418 - tap, pose: "flat", angle: -2.5 };
    } else hE = { x: 870, y: 1440, pose: "flat", angle: -2.6 };
    return { hD, hE };
  }

  // ---------------------------------------------------------------- salão da Dani completo
  function drawSalao(ctx, t, tempos, extra = {}) {
    const w = mundo(t);
    const d = daniState(t, tempos);
    NM.drawSalaoDani(ctx, { t, rua: ruaState(t) });
    NM.drawCharacter(ctx, "dani", d);
    NM.drawBancadaTampo(ctx);
    // objetos na bancada
    for (const e of w.esmaltes) NM.drawPolish(ctx, e.x, e.y, 0.9, e.c);
    NM.drawAgendaDesk(ctx, w.agenda.x, w.agenda.y, w.agenda.open ? 0.85 : 0.95, w.agenda.open, w.agenda.rot);
    if (w.boleto) NM.drawBoleto(ctx, w.boleto.x, w.boleto.y, 0.5, w.boleto.rot);
    if (w.phone.mode === "mesa") NM.drawPhoneFlat(ctx, w.phone.x, w.phone.y, 0.85, w.phone.rot, t < 3.0 && t > 0.05 ? 1 : 0, w.vibra);
    if (t < 0.7) NM.drawVibra(ctx, w.phone.x, w.phone.y, (t - 0.05) / 0.65, 0.8);
    // braços
    const { hD, hE } = daniMaos(t, w);
    const R = d.R, lx = d.lean * 0.35 * R;
    NM.drawArm(ctx, "dani", d.x + lx + OMBRO_D.dx * R, d.y + OMBRO_D.dy * R, hD.x, hD.y, R, { bend: 1, pose: hD.pose, handAngle: hD.angle, L1: 1.25, L2: 1.2 });
    if (w.phone.mode !== "mesa") NM.drawPhoneHeld(ctx, w.phone.x, w.phone.y, 0.95, w.phone.rot);
    if (w.phone.mode !== "mesa") NM.drawHand(ctx, "dani", hD.x, hD.y, R, hD.angle, "hold");
    NM.drawArm(ctx, "dani", d.x + lx + OMBRO_E.dx * R, d.y + OMBRO_E.dy * R, hE.x, hE.y, R, { bend: -1, pose: hE.pose, handAngle: hE.angle, L1: 1.25, L2: 1.2 });
    NM.drawEnvio(ctx, w.phone.x, w.phone.y - 60, (t - 6.4) / 0.45);
    NM.drawBancadaFrente(ctx);
    return d;
  }

  // ---------------------------------------------------------------- rua / Cida
  function ruaState(t) {
    const tempos = NM._tempos;
    const m = mouthFor(tempos, "cida", t);
    const fecha = ramp(t, 26.55, 27.15, E.inOut);
    const pousa = ramp(t, 27.15, 27.55, E.inOut);
    const waving = t < 25.9;
    const wave = Math.sin(t * 11) * 22;
    const cida = {
      lookX: key(t, [[0, 0.9], [25.9, 0.9], [26.3, 0.2], [34, 0.2]]),
      lookY: key(t, [[0, 0], [25.9, 0], [26.3, 0.9], [27.6, 0.9], [27.9, 0], [34, 0]]),
      turn: key(t, [[0, 0.3], [25.9, 0.3], [26.3, 0.05], [34, 0.05]]),
      smile: key(t, [[0, 0.7], [27.6, 0.6], [27.9, 0.85], [34, 0.85]]),
      browUp: key(t, [[0, 0.2], [27.7, 0.1], [28.0, 0.35], [34, 0.35]]),
      open: m.open, wide: m.wide,
      blink: autoBlink(t, 11),
      happyEyes: t > 27.85 && t < 28.4 ? 1 : 0,
      tilt: key(t, [[0, 0.04], [27.6, 0.04], [27.9, -0.06], [34, -0.06]]),
    };
    const out = { t, cida, agendaCidaOpen: 1 - fecha, brilho: ramp(t, 27.4, 27.7) };
    out.cidaMaoDir = waving ? { x: 560 + wave, y: 560, pose: "wave", angle: -1.5 + wave * 0.01 } : { x: lerp(560, 556, pousa), y: lerp(700, 748, pousa), pose: "flat", angle: 1.2 };
    out.cidaMaoEsq = t < 26.55 ? { x: 345, y: 762 } : { x: lerp(430, 335, fecha), y: 758 - Math.sin(fecha * Math.PI) * 20, pose: "flat" };
    const mx = key(t, [[0, 610], [23.0, 610], [26.2, 1000]], E.linear);
    out.marcia = { show: t < 26.2, x: mx, y: 770 + Math.abs(Math.sin(t * 7)) * -8, turn: 0.4, lookX: -0.9 };
    return out;
  }

  function drawPOVJanela(ctx, t) {
    // vista pela janela da Dani: rua + moldura
    const cam = { cx: key(t, [[23.0, 450], [26.3, 455], [28.4, 500]]), cy: key(t, [[23.0, 690], [26.3, 700], [28.4, 720]]), z: key(t, [[23.0, 1.5], [26.3, 1.56], [28.4, 1.72]]) };
    ctx.save(); NM.applyCamera(ctx, cam); NM.drawRuaCida(ctx, ruaState(t)); ctx.restore();
    // moldura da janela da Dani (mesma cor e cortina do plano geral)
    ctx.fillStyle = NM.CORES.parede; ctx.fillRect(0, 1560, 1080, 400); ctx.fillRect(0, 0, 1080, 120);
    ctx.strokeStyle = "#fffaf3"; ctx.lineWidth = 46; ctx.strokeRect(-10, 120, 1100, 1440);
    ctx.fillStyle = "#efe3d6"; ctx.fillRect(-20, 1560, 1120, 46);
    ctx.fillStyle = "#f5b6c4"; ctx.beginPath(); ctx.moveTo(900, 90); ctx.lineTo(1100, 90); ctx.lineTo(1100, 1600); ctx.quadraticCurveTo(980, 1000, 1000, 700); ctx.quadraticCurveTo(940, 400, 900, 90); ctx.fill();
    ctx.fillStyle = "#e99aac"; for (let i = 0; i < 3; i++) ctx.fillRect(960 + i * 38, 90, 10, 700 + i * 200);
    ctx.fillStyle = "#d9734e"; NM.rrect(ctx, 80, 1440, 150, 120, 18); ctx.fill();
    for (let i = 0; i < 5; i++) NM.ellipse(ctx, 155 + (i - 2) * 30, 1390, 22, 70, "#4caf6a", (i - 2) * 0.35);
  }

  // ---------------------------------------------------------------- Sumilda
  function drawSumilda(ctx, t, tempos) {
    const cam = { cx: 540, cy: key(t, [[8.9, 1010], [11, 990]]), z: key(t, [[8.9, 1.0], [11, 1.05]]) };
    ctx.save(); NM.applyCamera(ctx, cam);
    NM.drawSalaSumilda(ctx);
    const some = t >= 10.1;
    if (!some) {
      const st = {
        x: 540, y: 820, R: 175,
        lookX: key(t, [[8.9, 0], [9.75, 0], [9.85, 0.95], [10.1, 0.95]]),
        lookY: key(t, [[8.9, 1], [9.75, 1], [9.85, 0.1], [10.1, 0.1]]),
        turn: key(t, [[8.9, 0], [9.75, 0], [9.9, 0.25]]),
        smile: key(t, [[8.9, 0.45], [9.35, 0.45], [9.5, 0.0], [10.1, -0.1]]),
        browUp: key(t, [[8.9, 0.1], [9.35, 0.1], [9.5, 0.95], [10.1, 0.8]]),
        eyeWide: key(t, [[8.9, 0], [9.35, 0], [9.5, 0.7], [10.1, 0.5]]),
        open: key(t, [[8.9, 0], [9.35, 0], [9.5, 0.45], [9.75, 0.3], [9.85, 0], [10.1, 0]]),
        wide: 0.0, blink: t > 9.1 && t < 9.26 ? Math.sin(((t - 9.1) / 0.16) * Math.PI) : 0,
      };
      // encolhe um tiquinho antes do puf
      const sq = ramp(t, 9.95, 10.1);
      ctx.save(); ctx.translate(540, 1100); ctx.scale(1 + sq * 0.06, 1 - sq * 0.08); ctx.translate(-540, -1100);
      NM.drawCharacter(ctx, "sumilda", st);
      NM.drawPhoneHeld(ctx, 540, 1170, 1.15, 0);
      NM.drawArm(ctx, "sumilda", 540 - 1.15 * 175, 820 + 1.8 * 175, 478, 1235, 175, { bend: 1, pose: "hold", handAngle: -0.4 });
      NM.drawArm(ctx, "sumilda", 540 + 1.15 * 175, 820 + 1.8 * 175, 602, 1235, 175, { bend: -1, pose: "hold", handAngle: -2.7 });
      ctx.restore();
    } else {
      // só sobra uma marquinha no sofá
      NM.ellipse(ctx, 540, 1430, 200, 26, "rgba(0,0,0,0.08)");
    }
    NM.drawFumaca(ctx, 540, 1000, 330, (t - 10.05) / 1.2, 3);
    ctx.restore();
    NM.drawPuf(ctx, 560, 640, (t - 10.05) / 0.85);
  }

  // ---------------------------------------------------------------- agenda em detalhe
  function drawInsert(ctx, t) {
    const z = key(t, [[14.0, 1.0], [17.15, 1.07]]);
    const shake = t > 16.35 && t < 16.55 ? Math.sin(t * 120) * 6 * (1 - (t - 16.35) / 0.2) : 0;
    ctx.save(); NM.applyCamera(ctx, { cx: 540, cy: 960 + shake, z }, 1080, 1920);
    const open = ramp(t, 14.1, 14.6, E.inOut);
    const flip = ramp(t, 15.35, 15.85, E.inOut);
    NM.drawAgendaInsert(ctx, { open, flip });
    // mãos da Dani entrando por baixo (ponto de vista dela)
    const R = 380;
    let hx, hy;
    if (t < 14.1) { hx = 900; hy = 900; }
    else if (t < 14.6) { const p = open; hx = 540 + 400 * Math.cos(p * Math.PI); hy = 900 - 120 * Math.sin(p * Math.PI); }
    else if (t < 15.35) { hx = lerp(140, 900, ramp(t, 14.6, 15.2)); hy = lerp(900, 1050, ramp(t, 14.6, 15.2)); }
    else if (t < 15.85) { const p = flip; hx = 540 + 400 * Math.cos(p * Math.PI); hy = 1000 - 140 * Math.sin(p * Math.PI); }
    else { hx = lerp(140, 260, ramp(t, 15.85, 16.6)); hy = lerp(1000, 1500, ramp(t, 15.85, 16.6)); }
    if (hy < 1700) NM.drawArm(ctx, "dani", hx + 160, 2300, hx, hy, R * 0.55, { bend: 1, pose: "flat", handAngle: -1.9, L1: 2.2, L2: 2.2 });
    // boleto escorrega da página e cai na bancada
    if (t >= 15.7) {
      const p = ramp(t, 15.7, 16.35, E.in);
      const bx = lerp(620, 600, p), by = lerp(780, 1440, p) - (t > 16.35 ? Math.max(0, Math.sin((t - 16.35) * 14) * 14 * Math.exp(-(t - 16.35) * 7)) : 0);
      const rot = lerp(-0.4, 0.1, p) + Math.sin(p * 9) * 0.15 * (1 - p);
      NM.drawBoleto(ctx, bx, by, lerp(1.25, 1.55, p), rot);
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- roteiro de planos
  const camDani = (t, a, b, c0, c1, ease = E.inOut) => NM.lerpCam(c0, c1, ramp(t, a, b, ease));
  NM.PLANOS = [
    { id: "1a", ini: 0.0, fim: 1.75, nome: "Mãos nos esmaltes, celular vibra" },
    { id: "1b", ini: 1.75, fim: 3.0, nome: "Dani vira o rosto para o celular" },
    { id: "2", ini: 3.0, fim: 8.9, nome: "Dani se anima, puxa a agenda e responde" },
    { id: "3b", ini: 8.9, fim: 11.0, nome: "Sumilda visualiza e evapora" },
    { id: "3c", ini: 11.0, fim: 14.0, nome: "Dani ainda esperando: Ué… evaporou" },
    { id: "4a", ini: 14.0, fim: 17.15, nome: "Agenda da virada e o boleto do aluguel" },
    { id: "4b", ini: 17.15, fim: 23.0, nome: "Dani olha do boleto para a agenda" },
    { id: "5a", ini: 23.0, fim: 28.4, nome: "Pela janela: Dona Cida e o caderninho" },
    { id: "5b", ini: 28.4, fim: 30.0, nome: "Dani inclina a cabeça para ver melhor" },
    { id: "6", ini: 30.0, fim: 34.0, nome: "Gancho: Ela já sai com o próximo marcado?" },
  ];

  NM.renderFrame = function (ctx, t, opts = {}) {
    const tempos = opts.tempos; NM._tempos = tempos;
    const plano = NM.PLANOS.find((p) => t >= p.ini && t < p.fim) || NM.PLANOS[NM.PLANOS.length - 1];
    ctx.save();
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 1080, 1920);
    const world = (cam) => { ctx.save(); NM.applyCamera(ctx, cam); const d = drawSalao(ctx, t, tempos); ctx.restore(); return d; };
    switch (plano.id) {
      case "1a": world(camDani(t, 0, 1.75, { cx: 420, cy: 1415, z: 2.55 }, { cx: 432, cy: 1405, z: 2.68 })); break;
      case "1b": world(camDani(t, 1.75, 3.0, { cx: 690, cy: 905, z: 1.9 }, { cx: 680, cy: 915, z: 1.96 })); break;
      case "2": world(camDani(t, 3.0, 8.9, { cx: 680, cy: 1075, z: 1.3 }, { cx: 690, cy: 1080, z: 1.36 })); break;
      case "3b": drawSumilda(ctx, t, tempos); break;
      case "3c": world(camDani(t, 12.5, 14.0, { cx: 690, cy: 1080, z: 1.36 }, { cx: 700, cy: 1040, z: 1.6 })); break;
      case "4a": drawInsert(ctx, t); break;
      case "4b": world(camDani(t, 17.15, 23.0, { cx: 690, cy: 1135, z: 1.55 }, { cx: 690, cy: 1120, z: 1.66 })); break;
      case "5a": drawPOVJanela(ctx, t); break;
      case "5b": world(camDani(t, 28.4, 30.0, { cx: 560, cy: 1050, z: 1.12 }, { cx: 545, cy: 1040, z: 1.18 })); break;
      case "6": {
        const d = daniState(t, tempos);
        const hx = d.x + d.lean * 0.35 * d.R;
        world(camDani(t, 30.0, 34.0, { cx: hx - 10, cy: 965, z: 2.4 }, { cx: hx - 5, cy: 955, z: 2.58 }));
        NM.drawInterrogacao(ctx, 960, 520, ramp(t, 32.75, 33.2));
        break;
      }
    }
    // ---------------- interface
    NM.drawBalaoAudio(ctx, ramp(t, 0.25, 0.55, E.linear) * (1 - ramp(t, 2.85, 3.0, E.linear)), clamp((t - 0.35) / 1.4), "Sumilda");
    if (t >= 8.05 && t < 8.9) NM.drawBalaoVisto(ctx, ramp(t, 8.05, 8.3, E.linear));
    if (opts.legendas !== false) NM.drawLegenda(ctx, tempos, t);
    NM.drawSelo(ctx, opts.selo || "Novelinha da Manicure · Ep. 1", ramp(t, 1.3, 1.8, E.linear));
    ctx.restore();
    return plano;
  };
})(globalThis.NM = globalThis.NM || {});
