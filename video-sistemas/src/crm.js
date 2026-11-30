// Corto 1 · CRM: de consultas dormidas a un sistema de seguimiento.
// Datos de las fichas, el chat y el tablero: ejemplos. El 876 y el 4,2× son del caso publicado en davidespanol.com/casos/concesionaria-interior.
import {
  THREE, RoundedBoxGeometry, scene, std, glow, mesh, addPart, updaters, alCargar, canvasTex, rrect, lineas, base, lineaFlujo,
  pantallaEnMastil, kpi, trayecto, prog, easeOut, easeOutBack, clamp01, lerp, fmt, azar, C, SANS, MONO, iniciar,
} from './motor.js';

const DURATION = 33;
const T = { fichas: 4.6, embudo: 8.8, auto: 13.6, panel: 18.2, flow: 22.4, tags: 23.4, end: 25.6, brand: 28.1 };
base(0, 1.0);

// ---------- fichas de clientes ----------
const PERSONAS = [ // [nombre, origen, interés]
  ['Tomás Díaz', 'WhatsApp', 'Consulta de precio'], ['Carla Vega', 'Instagram', 'Presupuesto'],
  ['Nicolás Ferro', 'Web', 'Plan de cuotas'], ['Julieta Sosa', 'Facebook', 'Turno de visita'],
  ['Martín Ruiz', 'Web', 'Presupuesto'], ['Rocío Paz', 'Referido', 'Consulta de precio'], ['Pablo Ríos', 'Mostrador', 'Plan de cuotas'],
  ['Valentina Cruz', 'Instagram', 'Presupuesto'], ['Federico Ortiz', 'WhatsApp', 'Turno de visita'], ['Laura Gómez', 'Instagram', 'Plan de cuotas'],
  ['Agustina Bel', 'Referido', 'Presupuesto'], ['Diego Luna', 'Web', 'Plan de cuotas'],
];
const ORIGEN_COL = { WhatsApp: '#16a34a', Instagram: '#db2777', Web: '#2563eb', Facebook: '#4f46e5', Referido: '#d97706', Mostrador: '#0d9488' };
const iniciales = (n) => n.split(' ').map((p) => p[0]).join('');
const COL0 = [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3], SLOT0 = [0, 1, 2, 3, 0, 1, 2, 0, 1, 2, 0, 1];
// Avanzan de etapa (de derecha a izquierda, siempre la última de cada columna, para no dejar huecos)
const AVANCES = [{ i: 9, col: 3, slot: 2, t: T.embudo + 2.9 }, { i: 6, col: 2, slot: 2, t: T.embudo + 3.5 }, { i: 3, col: 1, slot: 2, t: T.embudo + 4.1 }];
const ETAPAS = [['NUEVO', '#4f8cff'], ['CONTACTADO', '#2dd4bf'], ['PROPUESTA', '#fbbf24'], ['GANADO', '#34d399']];

const BOARD = { x: 1.3, z: -0.2, w: 6.6, d: 4.2, top: 0.52 };
const colX = (c) => BOARD.x - BOARD.w / 2 + 0.075 + 0.75 + c * 1.65;
const slotZ = (s) => -1.25 + s * 0.72;
const CARD = { w: 1.25, d: 0.6 };
const gris = new THREE.Color(0x3c4252), blanco = new THREE.Color(0xffffff);

function dibujarFicha(ctx, [nombre, origen, interes]) {
  ctx.fillStyle = '#f6f8fc'; ctx.fillRect(0, 0, 500, 240);
  ctx.fillStyle = ORIGEN_COL[origen]; ctx.fillRect(0, 0, 10, 240);
  ctx.beginPath(); ctx.arc(70, 78, 40, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `700 30px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(iniciales(nombre), 70, 80);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0f172a'; ctx.font = `700 36px ${SANS}`; ctx.fillText(nombre, 128, 74);
  ctx.font = `600 21px ${SANS}`; const cw = ctx.measureText(origen).width + 30;
  ctx.fillStyle = ORIGEN_COL[origen] + '22'; rrect(ctx, 128, 92, cw, 34, 17); ctx.fill();
  ctx.fillStyle = ORIGEN_COL[origen]; ctx.fillText(origen, 143, 116);
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(28, 150, 444, 2);
  ctx.fillStyle = '#64748b'; ctx.font = `500 20px ${SANS}`; ctx.fillText('Interés', 30, 196);
  ctx.fillStyle = '#0f172a'; ctx.font = `600 25px ${SANS}`; ctx.fillText(interes, 118, 197);
}

const rnd = azar(7);
const fichas = PERSONAS.map((p, i) => {
  const s = canvasTex(500, 240);
  alCargar.push(() => { dibujarFicha(s.ctx, p); s.tex.needsUpdate = true; });
  const g = new THREE.Group();
  const boxMat = std(0xffffff, { roughness: 0.8 }), faceMat = new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.85 });
  g.add(mesh(new RoundedBoxGeometry(CARD.w, 0.05, CARD.d, 2, 0.02), boxMat));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CARD.w - 0.04, CARD.d - 0.04), faceMat);
  face.rotation.x = -Math.PI / 2; face.position.y = 0.026; face.receiveShadow = true; g.add(face);
  scene.add(g);
  // poses: desordenadas y apagadas → grilla ordenada → columna del embudo → (avance de etapa)
  const dormida = [(rnd() - 0.5) * 5.4, 0.43 + i * 0.012, -1.5 + rnd() * 3.4];
  const ry0 = (rnd() - 0.5) * 1.3;
  const claves = [
    { p: [dormida[0], dormida[1] + 4, dormida[2]], ry: ry0 },
    { t: 0.25 + i * 0.09, dur: 0.6, p: dormida, ry: ry0 },
    { t: T.fichas + i * 0.07, dur: 0.95, p: [-4.75 + (i % 2) * 1.4, 0.43, -1.45 + Math.floor(i / 2) * 0.72], ry: 0, arc: 0.9 },
    { t: T.embudo + 1.0 + i * 0.08, dur: 0.9, p: [colX(COL0[i]), BOARD.top + 0.03, slotZ(SLOT0[i])], ry: 0, arc: 1.1 },
  ];
  const av = AVANCES.find((a) => a.i === i);
  if (av) claves.push({ t: av.t, dur: 0.7, p: [colX(av.col), BOARD.top + 0.03, slotZ(av.slot)], ry: 0, arc: 0.6 });
  // marco verde cuando la ficha queda en «Ganado»
  const marco = mesh(new RoundedBoxGeometry(CARD.w + 0.1, 0.02, CARD.d + 0.1, 2, 0.03), glow(C.green, 1.3), false);
  marco.position.y = -0.02; g.add(marco);
  const ganadaDesde = COL0[i] === 3 ? claves[3].t + 0.9 : av?.col === 3 ? av.t + 0.7 : Infinity;
  updaters.push((t) => {
    const ps = trayecto(claves, t);
    g.visible = t > claves[1].t;
    g.position.set(ps.x, ps.y, ps.z); g.rotation.y = ps.ry;
    const vida = easeOut(prog(t, T.fichas + i * 0.07, 0.8));
    const c = gris.clone().lerp(blanco, vida); boxMat.color.copy(c); faceMat.color.copy(c);
    const a = clamp01((t - claves[1].t) / 0.25); boxMat.transparent = faceMat.transparent = a < 1; boxMat.opacity = faceMat.opacity = a;
    const gk = prog(t, ganadaDesde, 0.4); marco.visible = gk > 0; marco.scale.setScalar(lerp(0.85, 1, easeOutBack(gk)));
  });
  return { g, claves };
});

// Ficha completa de una clienta (se muestra en detalle)
{
  const s = canvasTex(960, 600);
  const HIST = [['Lun 10:02', 'Consulta por Instagram'], ['Lun 10:03', 'Respuesta automática'], ['Lun 16:40', 'Llamada de Sofía'], ['Mié 11:15', 'Propuesta enviada']];
  const ganada = AVANCES[0].t + 0.7;
  updaters.push((t) => {
    const ok = t > ganada, k = String(ok);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#f6f8fc'; ctx.fillRect(0, 0, 960, 600);
    ctx.fillStyle = '#db2777'; ctx.beginPath(); ctx.arc(84, 84, 48, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 36px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LG', 84, 86);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f172a'; ctx.font = `700 44px ${SANS}`; ctx.fillText('Laura Gómez', 156, 80);
    const [et, col] = ok ? ['Venta ganada', '#059669'] : ['Propuesta', '#d97706'];
    ctx.font = `600 22px ${SANS}`; const w = ctx.measureText(et).width + 34;
    ctx.fillStyle = col + '22'; rrect(ctx, 156, 98, w, 38, 19); ctx.fill(); ctx.fillStyle = col; ctx.fillText(et, 173, 125);
    const datos = [['Teléfono', '11 •••• 4521'], ['Origen', 'Instagram'], ['Interés', 'Plan de cuotas'], ['Vendedora', 'Sofía']];
    datos.forEach(([a, b], j) => {
      const x = 40 + (j % 2) * 300, y = 196 + Math.floor(j / 2) * 74;
      ctx.fillStyle = '#64748b'; ctx.font = `500 19px ${SANS}`; ctx.fillText(a, x, y);
      ctx.fillStyle = '#0f172a'; ctx.font = `600 25px ${SANS}`; ctx.fillText(b, x, y + 32);
    });
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(620, 160, 2, 400);
    ctx.fillStyle = '#64748b'; ctx.font = `600 19px ${SANS}`; ctx.fillText('HISTORIAL', 650, 186);
    const hist = ok ? [...HIST, ['Vie 09:30', 'Venta cerrada ✓']] : HIST;
    hist.forEach(([h, txt], j) => {
      const y = 232 + j * 70, ult = ok && j === hist.length - 1;
      ctx.fillStyle = ult ? '#059669' : '#2dd4bf'; ctx.beginPath(); ctx.arc(658, y - 7, 8, 0, 7); ctx.fill();
      if (j < hist.length - 1) { ctx.fillStyle = '#cbd5e1'; ctx.fillRect(657, y + 4, 2, 52); }
      ctx.fillStyle = '#64748b'; ctx.font = `500 17px ${MONO}`; ctx.fillText(h, 680, y - 12);
      ctx.fillStyle = ult ? '#059669' : '#0f172a'; ctx.font = `600 21px ${SANS}`; ctx.fillText(txt, 680, y + 16);
    });
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(40, 360, 540, 2);
    ctx.fillStyle = '#64748b'; ctx.font = `500 19px ${SANS}`; ctx.fillText('Próxima acción', 40, 404);
    ctx.fillStyle = ok ? '#059669' : '#0f172a'; ctx.font = `600 25px ${SANS}`;
    ctx.fillText(ok ? 'Coordinar entrega' : 'Llamar el viernes 9:30', 40, 438);
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(2.5, 1.6, 0.08, 3, 0.03), std(0x101830, { metalness: 0.6, roughness: 0.35 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.042; g.add(scr);
  const tilt = new THREE.Group(); tilt.add(g); g.position.y = 0.86; tilt.rotation.x = -0.14;
  const foot = mesh(new RoundedBoxGeometry(2.3, 0.06, 0.5, 2, 0.02), std(0x22335c, { metalness: 0.5 })); foot.position.set(0, 0.03, -0.1);
  const ficha = new THREE.Group(); ficha.add(tilt, foot); ficha.position.set(-4.05, 0.4, -2.7);
  addPart(ficha, { t0: T.fichas + 1.1, from: [0, 5, 0], ringR: 1.3 });
}

// ---------- embudo de ventas ----------
{
  const plate = mesh(new RoundedBoxGeometry(BOARD.w, 0.08, BOARD.d, 3, 0.03), std(0x1b2747, { metalness: 0.4, roughness: 0.45 }));
  const s = canvasTex(1320, 840);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w - 0.02, BOARD.d - 0.02), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.7 }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.041; face.receiveShadow = true;
  const g = new THREE.Group(); g.add(plate, face); g.position.set(BOARD.x, BOARD.top - 0.04, BOARD.z);
  addPart(g, { t0: T.embudo, from: [0, 4, 0] });
  const px = (x) => (x - (BOARD.x - BOARD.w / 2)) * 200, pz = (z) => (z - (BOARD.z - BOARD.d / 2)) * 200;
  updaters.push((t) => {
    const n = [4, 3, 3, 2];
    AVANCES.forEach((a) => { if (t > a.t + 0.35) { n[COL0[a.i]]--; n[a.col]++; } });
    const k = n.join();
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#16213d'; ctx.fillRect(0, 0, 1320, 840);
    ETAPAS.forEach(([nom, col], c) => {
      const x = px(colX(c) - 0.75);
      ctx.fillStyle = 'rgba(148,163,184,.08)'; rrect(ctx, x, 22, 300, 796, 18); ctx.fill();
      ctx.fillStyle = col; rrect(ctx, x, 22, 300, 8, 4); ctx.fill();
      ctx.fillStyle = '#e2e8f0'; ctx.font = `700 26px ${SANS}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(nom, x + 20, pz(-2.0));
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 268, pz(-2.0), 20, 0, 7); ctx.fill();
      ctx.fillStyle = '#0b1224'; ctx.font = `700 22px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText(String(n[c]), x + 268, pz(-2.0) + 1);
    });
    s.tex.needsUpdate = true;
  });
}

// ---------- respuesta automática ----------
const PHONE = { x: -4.1, z: 1.25 };
{
  const s = canvasTex(540, 1060);
  const tE = T.auto + 0.9, tTyping = T.auto + 1.4, tR = T.auto + 2.0, tB = T.auto + 2.7;
  const burbuja = (ctx, txt, hora, derecha, y) => {
    ctx.font = `500 27px ${SANS}`;
    const ls = lineas(ctx, txt, 330), h = 34 + ls.length * 36 + 26, w = Math.max(...ls.map((l) => ctx.measureText(l).width)) + 44;
    const x = derecha ? 540 - 24 - w : 24;
    ctx.fillStyle = derecha ? '#d1fae5' : '#ffffff'; rrect(ctx, x, y, w, h, 20); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ls.forEach((l, j) => ctx.fillText(l, x + 22, y + 44 + j * 36));
    ctx.fillStyle = '#64748b'; ctx.font = `500 18px ${SANS}`; ctx.textAlign = 'right';
    ctx.fillText(derecha ? `${hora} ✓✓` : hora, x + w - 18, y + h - 12); ctx.textAlign = 'left';
    return y + h + 22;
  };
  updaters.push((t) => {
    const st = (t > tE) + (t > tTyping) + (t > tR) + (t > tB), dots = st === 2 ? Math.floor(t * 4) % 4 : 0, k = `${st}|${dots}`;
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#e8edf3'; ctx.fillRect(0, 0, 540, 1060);
    ctx.fillStyle = '#0f766e'; ctx.fillRect(0, 0, 540, 150);
    ctx.fillStyle = '#ccfbf1'; ctx.font = `600 20px ${SANS}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('10:03', 28, 38);
    ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(66, 100, 32, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 24px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TD', 66, 102);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `700 30px ${SANS}`; ctx.fillText('Tomás Díaz', 114, 98);
    ctx.fillStyle = '#ccfbf1'; ctx.font = `500 20px ${SANS}`; ctx.fillText('Consulta nueva', 114, 126);
    let y = 190;
    if (st >= 1) y = burbuja(ctx, 'Hola, ¿me pasás precio y formas de pago?', '10:02', false, y);
    if (st === 2) {
      ctx.fillStyle = '#d1fae5'; rrect(ctx, 540 - 24 - 120, y, 120, 64, 20); ctx.fill();
      for (let j = 0; j < 3; j++) { ctx.fillStyle = j < dots ? '#0f766e' : '#94a3b8'; ctx.beginPath(); ctx.arc(540 - 24 - 90 + j * 30, y + 32, 8, 0, 7); ctx.fill(); }
    }
    if (st >= 3) y = burbuja(ctx, '¡Hola Tomás! Gracias por escribirnos. Te paso precios y formas de pago, y Sofía te llama hoy.', '10:03', true, y);
    if (st >= 4) {
      ctx.font = `600 22px ${SANS}`; const txt = 'Respondido en 1 minuto · automático', w = ctx.measureText(txt).width + 40;
      ctx.fillStyle = '#0f766e'; rrect(ctx, 270 - w / 2, y + 10, w, 48, 24); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, 270, y + 42); ctx.textAlign = 'left';
    }
    s.tex.needsUpdate = true;
  });
  const body = mesh(new RoundedBoxGeometry(1.22, 2.36, 0.1, 4, 0.08), std(0x0d1426, { metalness: 0.7, roughness: 0.3 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.16), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.052;
  const tilt = new THREE.Group(); tilt.add(body, scr); tilt.position.y = 1.22; tilt.rotation.x = -0.12;
  const pie = mesh(new RoundedBoxGeometry(1.0, 0.06, 0.6, 2, 0.02), std(0x22335c, { metalness: 0.5 })); pie.position.set(0, 0.03, -0.12);
  const ph = new THREE.Group(); ph.add(tilt, pie); ph.position.set(PHONE.x, 0.4, PHONE.z); ph.rotation.y = 0.35;
  addPart(ph, { t0: T.auto, from: [-6, 2, 0], ringR: 0.9 });
  // la consulta viaja de la ficha nueva al teléfono
  const m = mesh(new THREE.SphereGeometry(0.13, 20, 14), glow(0x99f6e4, 2.4), false); scene.add(m);
  const A = new THREE.Vector3(colX(0), 0.7, slotZ(0)), B = new THREE.Vector3(PHONE.x + 0.1, 1.6, PHONE.z + 0.1);
  updaters.push((t) => {
    const k = prog(t, T.auto + 0.35, 0.6); m.visible = k > 0 && k < 1;
    m.position.lerpVectors(A, B, easeOut(k)); m.position.y += Math.sin(Math.PI * k) * 1.1;
  });
}

// ---------- panel comercial ----------
pantallaEnMastil({
  x: BOARD.x, z: -3.05, t0: T.panel,
  dibujar(s, t) {
    const td = t - (T.panel + 1.7), a = easeOut(clamp01(td / 1.6)), k = a.toFixed(3);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 720);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 34px ${SANS}`; ctx.fillText('Panel comercial', 40, 62);
    const tw = ctx.measureText('Panel comercial').width;
    ctx.fillStyle = '#7f92b8'; ctx.font = `500 22px ${SANS}`; ctx.fillText('Noviembre', 40 + tw + 22, 61);
    ctx.fillStyle = '#2dd4bf'; ctx.beginPath(); ctx.arc(1064, 52, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fb0d0'; ctx.font = `500 20px ${SANS}`; ctx.fillText('Actualizado hoy', 1082, 59);
    kpi(ctx, 40, 92, 384, 150, 'Consultas del mes', fmt(Math.round(214 * a)), '▲ 18 % respecto a octubre', '#4f8cff', a);
    kpi(ctx, 448, 92, 384, 150, 'Respondidas en menos de 1 h', `${Math.round(92 * a)} %`, '197 de 214', '#2dd4bf', a);
    kpi(ctx, 856, 92, 384, 150, 'Ventas cerradas', fmt(Math.round(38 * a)), 'Tasa de cierre: 17,8 %', '#34d399', a);
    // ventas por vendedor
    ctx.fillStyle = '#121c36'; rrect(ctx, 40, 266, 720, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Ventas por vendedor', 68, 308);
    [['Sofía', 14], ['Andrés', 11], ['Lucía', 8], ['Gabriel', 5]].forEach(([n, v], j) => {
      const y = 350 + j * 78, w = (v / 14) * 440 * easeOut(clamp01((td - 0.2 - j * 0.12) / 1.2));
      ctx.fillStyle = '#a9b8d6'; ctx.font = `500 22px ${SANS}`; ctx.fillText(n, 68, y + 30);
      ctx.fillStyle = '#1e2b4d'; rrect(ctx, 190, y + 8, 440, 30, 8); ctx.fill();
      ctx.fillStyle = j === 0 ? '#2dd4bf' : '#4f8cff'; if (w > 1) { rrect(ctx, 190, y + 8, w, 30, 8); ctx.fill(); }
      ctx.fillStyle = '#f1f5ff'; ctx.font = `700 22px ${MONO}`; ctx.fillText(String(Math.round(v * a)), 650, y + 31);
    });
    // alertas
    ctx.fillStyle = '#121c36'; rrect(ctx, 784, 266, 456, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Alertas de seguimiento', 812, 308);
    [['#fbbf24', '3 consultas sin respuesta', 'hace más de 24 horas'], ['#f472b6', '5 propuestas vencen', 'esta semana'], ['#2dd4bf', '2 clientes para', 'recontactar hoy']]
      .forEach(([col, l1, l2], j) => {
        const y = 340 + j * 104;
        ctx.globalAlpha = clamp01((td - 0.5 - j * 0.25) / 0.5);
        ctx.fillStyle = col; rrect(ctx, 812, y, 8, 74, 4); ctx.fill();
        ctx.fillStyle = '#f1f5ff'; ctx.font = `600 23px ${SANS}`; ctx.fillText(l1, 838, y + 30);
        ctx.fillStyle = '#a9b8d6'; ctx.font = `500 20px ${SANS}`; ctx.fillText(l2, 838, y + 62);
        ctx.globalAlpha = 1;
      });
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 16px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Datos de ejemplo', 1240, 706); ctx.textAlign = 'left';
    s.tex.needsUpdate = true;
  },
});

// ---------- todo conectado ----------
lineaFlujo([-3.6, 1.0], [-2.05, 0.6], T.flow);
lineaFlujo([-3.3, -2.5], [-2.05, -1.4], T.flow + 0.1);
lineaFlujo([BOARD.x + 1.6, -2.35], [BOARD.x + 0.4, -2.9], T.flow + 0.2);

iniciar({
  DURATION, T,
  gancho: { num: 876, l1: 'consultas dormidas en el CRM de una concesionaria', l2: 'No faltaban clientes. Faltaba seguimiento.',
    nota: 'Caso real · nombre del cliente reservado', t0: 0.4, t2: 2.2, t1: 4.3 },
  cierre: { lema: 'Ninguna consulta sin respuesta.', servicios: ['Fichas de clientes', 'Embudo de ventas', 'Respuesta automática', 'Panel comercial'] },
  STEPS: [
    { start: T.fichas, t0: 5.6, t1: 8.5, title: 'Fichas de clientes', sub: 'Cada consulta con nombre, origen, interés e historial, en un solo lugar.',
      anchor: [-5.25, 1.5, -2.7], x: 110, y: 128, w: 620, side: 'R', tag: [-4.05, 2.35, -2.7] },
    { start: T.embudo, t0: 9.8, t1: 13.3, title: 'Embudo de ventas', sub: 'Cada oportunidad avanza por etapas: nueva, contactada, propuesta, ganada. Ninguna queda olvidada.',
      x: 640, y: 128, w: 1150, side: 'L', noLeader: true, tag: [BOARD.x, 0.7, -2.45] },
    { start: T.auto, t0: 14.4, t1: 17.9, title: 'Respuesta automática', sub: 'El cliente recibe respuesta apenas escribe. En la concesionaria, contactar en menos de 1 hora convirtió 4,2 veces más que hacerlo después de 24 horas.',
      anchor: [-3.5, 2.2, 1.5], x: 1180, y: 300, w: 620, side: 'L', tag: [PHONE.x, 2.95, PHONE.z] },
    { start: T.panel, t0: 19.0, t1: 22.2, title: 'Panel comercial', sub: 'Consultas, ventas por vendedor y alertas de seguimiento, siempre al día.',
      anchor: [BOARD.x + 2.8, 4.6, -2.95], x: 1380, y: 330, w: 430, side: 'L', tag: [BOARD.x, 6.4, -3.05] },
  ],
  CAM_H: [
    [0.0, 0, 2.2, -0.6, 14.5, 18, 44], [4.4, 0, 2.0, -0.6, 13.2, 14, 44],
    [5.6, -3.5, 1.0, -0.9, 9.4, 32, 34], [8.4, -3.5, 1.0, -0.9, 9.0, 38, 33],
    [9.6, BOARD.x, 1.3, -1.1, 10.8, 0, 58], [13.2, BOARD.x, 1.3, -1.1, 10.4, 4, 57],
    [14.4, -2.6, 1.6, 0.9, 7.6, -22, 14], [17.9, -2.6, 1.6, 0.9, 7.3, -16, 14],
    [19.0, BOARD.x + 1.7, 4.6, -3.0, 12.4, 6, 8], [22.2, BOARD.x + 1.7, 4.6, -3.0, 12.0, 2, 8],
    [23.8, 0.2, 2.3, -0.6, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.6, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, 0, 4.2, -0.4, 19, 18, 48], [4.4, 0, 4.0, -0.4, 17.5, 14, 48],
    [5.6, -3.9, 1.6, -1.0, 13.5, 30, 34], [8.4, -3.9, 1.6, -1.0, 13.0, 36, 33],
    [9.6, BOARD.x, 3.4, -1.8, 14.5, 2, 60], [13.2, BOARD.x, 3.4, -1.8, 14.0, 6, 60],
    [14.4, -3.8, 2.4, 0.9, 10.5, 28, 14], [17.9, -3.8, 2.4, 0.9, 10.1, 34, 14],
    [19.0, BOARD.x, 4.9, -3.0, 16.0, 5, 8], [22.2, BOARD.x, 4.9, -3.0, 15.5, 1, 8],
    [23.8, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
