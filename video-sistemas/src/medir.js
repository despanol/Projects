// Corto · ¿Cuánto te cuesta no medir?: consultoría de datos con diagnóstico gratuito.
// Facturas, tablero, fugas y decisiones: ejemplos. Las cuentas cierran: $ 4.820.000 × 18 % = $ 867.600.
import {
  THREE, RoundedBoxGeometry, scene, std, glow, mesh, addPart, updaters, alCargar, canvasTex, rrect, base, lineaFlujo,
  pantallaEnMastil, kpi, trayecto, prog, easeOut, easeOutBack, clamp01, lerp, fmt, azar, C, SANS, MONO, VERT, iniciar,
} from './motor.js';

const DURATION = 38;
const T = { preg: 3.4, datos: 13.4, orden: 17.0, fugas: 20.6, plan: 24.2, flow: 27.8, tags: 28.6, end: 30.2, brand: 34.2 };
const PREGUNTAS = [
  ['¿Sabés tu margen real?', 3.6, 6.2],
  ['¿Qué cliente te hace perder plata?', 6.2, 8.8],
  ['¿Qué producto te come tiempo y no deja nada?', 8.8, 11.4],
  ['Si dudaste, no es tu culpa. Nadie te lo mostró en números.', 11.4, 13.3],
];
base(0, 1.0);

// ---------- preguntas incómodas (texto grande, una por vez) ----------
{
  const box = document.createElement('div');
  box.style.cssText = `position:absolute;left:${VERT ? 70 : 160}px;right:${VERT ? 70 : 160}px;top:${VERT ? 300 : 110}px;text-align:center;pointer-events:none`;
  const els = PREGUNTAS.map(([txt], i) => {
    const el = document.createElement('div'); el.textContent = txt;
    const ult = i === PREGUNTAS.length - 1;
    el.style.cssText = `position:absolute;left:0;right:0;top:0;opacity:0;font-weight:700;letter-spacing:-.02em;line-height:1.1;`
      + `font-size:${ult ? (VERT ? 64 : 50) : (VERT ? 84 : 64)}px;color:${ult ? '#5eead4' : '#f1f5ff'}`;
    box.appendChild(el); return el;
  });
  document.getElementById('stage').appendChild(box);
  updaters.push((t) => els.forEach((el, i) => {
    const [, a, b] = PREGUNTAS[i], k = prog(t, a, 0.45);
    el.style.opacity = Math.min(k, 1 - prog(t, b - 0.35, 0.35));
    el.style.transform = `translateY(${(1 - easeOut(k)) * 26}px)`;
  }));
}

// ---------- signo de pregunta flotante (intro) ----------
{
  const s = canvasTex(400, 400);
  alCargar.push(() => {
    const { ctx } = s; ctx.clearRect(0, 0, 400, 400);
    ctx.fillStyle = '#fbbf24'; ctx.font = `700 360px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 200, 215);
    s.tex.needsUpdate = true;
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: s.tex, transparent: true, toneMapped: false, depthWrite: false }));
  scene.add(m);
  updaters.push((t) => {
    const a = Math.min(prog(t, 0.3, 0.6), 1 - prog(t, T.datos - 0.6, 0.6));
    m.visible = a > 0; m.material.opacity = a;
    m.position.set(0, 2.6 + Math.sin(t * 1.4) * 0.15, 0.3); m.rotation.y = Math.sin(t * 0.8) * 0.4;
  });
}

// ---------- papeles sueltos: facturas, tickets, planilla ----------
const DB = { x: -3.6, z: 0.4 };
{
  const r = azar(21);
  const papel = (tipo) => {
    const s = canvasTex(300, 400);
    alCargar.push(() => {
      const { ctx } = s; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 300, 400);
      ctx.fillStyle = tipo === 'excel' ? '#15803d' : '#475569'; ctx.fillRect(0, 0, 300, 44);
      ctx.fillStyle = '#fff'; ctx.font = `700 24px ${SANS}`; ctx.fillText(tipo === 'excel' ? 'Ventas.xlsx' : tipo === 'ticket' ? 'TICKET' : 'FACTURA', 16, 30);
      ctx.fillStyle = '#cbd5e1'; for (let y = 70; y < 340; y += 34) ctx.fillRect(16, y, 160 + r() * 100, 10);
      ctx.fillStyle = '#0f172a'; ctx.font = `700 26px ${MONO}`; ctx.fillText(`$ ${fmt(Math.floor(r() * 90 + 10) * 1000)}`, 16, 380);
      s.tex.needsUpdate = true;
    });
    const g = new THREE.Group();
    g.add(mesh(new THREE.BoxGeometry(0.75, 0.02, 1.0), std(0xffffff, { roughness: 0.9 })));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.0), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.9 }));
    f.rotation.x = -Math.PI / 2; f.position.y = 0.012; g.add(f);
    return g;
  };
  const TIPOS = ['factura', 'excel', 'ticket', 'factura', 'excel', 'factura', 'ticket', 'factura', 'excel'];
  TIPOS.forEach((tp, i) => {
    const g = papel(tp); scene.add(g);
    const p = [(r() - 0.5) * 7, 0.45 + i * 0.01, -0.6 + r() * 2.8], ry = (r() - 0.5) * 2;
    const claves = [
      { p: [p[0], p[1] + 5, p[2]], ry },
      { t: 0.3 + i * 0.15, dur: 0.6, p, ry },
      { t: T.datos + 0.6 + i * 0.22, dur: 0.8, p: [DB.x, 1.9, DB.z], ry: 0, arc: 1.3 },
    ];
    const tIn = claves[2].t;
    updaters.push((t) => {
      const ps = trayecto(claves, t), k = prog(t, tIn, 0.8);
      g.visible = t > claves[1].t && k < 1;
      g.position.set(ps.x, ps.y, ps.z); g.rotation.y = ps.ry; g.scale.setScalar(lerp(1, 0.2, easeOut(k)));
    });
  });
}

// ---------- 01 · juntamos tus datos ----------
{
  const g = new THREE.Group();
  for (let j = 0; j < 3; j++) {
    const d = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.42, 48), std(0x1f3b66, { metalness: 0.5, roughness: 0.35 })); d.position.y = 0.23 + j * 0.48;
    const r = mesh(new THREE.TorusGeometry(0.75, 0.03, 8, 64), glow(C.teal, 1.6), false); r.rotation.x = Math.PI / 2; r.position.y = 0.45 + j * 0.48;
    g.add(d, r);
  }
  g.position.set(DB.x, 0.4, DB.z);
  addPart(g, { t0: T.datos + 0.1, from: [0, 6, 0], ringR: 1.2 });
  // contador de registros sobre la base
  const s = canvasTex(600, 160);
  updaters.push((t) => {
    const v = Math.round(3842 * easeOut(prog(t, T.datos + 0.8, 2.4))), k = String(v);
    if (s.key === k) return; s.key = k;
    const { ctx } = s; ctx.fillStyle = '#121c36'; ctx.fillRect(0, 0, 600, 160);
    ctx.textAlign = 'center'; ctx.fillStyle = '#5eead4'; ctx.font = `700 70px ${MONO}`; ctx.fillText(fmt(v), 300, 88);
    ctx.fillStyle = '#8fa2c6'; ctx.font = `600 28px ${SANS}`; ctx.fillText('registros juntos', 300, 136);
    s.tex.needsUpdate = true;
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.53), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; const gg = new THREE.Group(); gg.add(m); gg.position.set(DB.x, 0.415, DB.z + 1.45);
  addPart(gg, { t0: T.datos + 0.6, from: [0, 0.6, 0] });
}

// ---------- 02 y 03 · tablero con tus números reales y las fugas ----------
const MX = 1.0;
pantallaEnMastil({
  x: MX, z: -3.05, t0: T.orden,
  dibujar(s, t) {
    const td = t - (T.orden + 1.5), a = easeOut(clamp01(td / 1.6)), f = easeOut(prog(t, T.fugas + 0.6, 0.8));
    const k = `${a.toFixed(3)}|${f.toFixed(2)}`;
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 720);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 34px ${SANS}`; ctx.fillText('Tus números reales', 40, 62);
    ctx.fillStyle = '#7f92b8'; ctx.font = `500 22px ${SANS}`; ctx.fillText('Último mes', 360, 61);
    kpi(ctx, 40, 92, 384, 150, 'Ventas', `$ ${fmt(Math.round(4820000 * a))}`, 'facturado en el mes', '#4f8cff', a);
    kpi(ctx, 448, 92, 384, 150, 'Margen real', `${Math.round(18 * a)} %`, `$ ${fmt(867600)} de ganancia`, '#2dd4bf', a);
    kpi(ctx, 856, 92, 384, 150, 'Fugas encontradas', f > 0 ? String(Math.round(3 * f)) : '—', f > 0 ? 'te restan cada mes' : 'analizando…', '#f87171', f > 0 ? f : a);
    // margen por cliente
    ctx.fillStyle = '#121c36'; rrect(ctx, 40, 266, 560, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Margen por cliente', 68, 308);
    const zero = 300;
    [['Cliente A', 26], ['Cliente B', 21], ['Cliente C', -4], ['Cliente D', 17]].forEach(([n, v], j) => {
      const y = 340 + j * 80, w = (v / 26) * 240 * easeOut(clamp01((td - 0.2 - j * 0.12) / 1.2)), mal = v < 0;
      ctx.fillStyle = mal && f > 0 ? '#fca5a5' : '#a9b8d6'; ctx.font = `500 22px ${SANS}`; ctx.fillText(n, 68, y + 30);
      ctx.fillStyle = '#1e2b4d'; ctx.fillRect(zero, y + 6, 2, 34);
      ctx.fillStyle = mal ? (f > 0 ? '#f87171' : '#64748b') : '#2dd4bf';
      if (Math.abs(w) > 1) { rrect(ctx, w > 0 ? zero : zero + w, y + 8, Math.abs(w), 30, 6); ctx.fill(); }
      ctx.fillStyle = mal && f > 0 ? '#f87171' : '#f1f5ff'; ctx.font = `700 22px ${MONO}`; ctx.fillText(`${Math.round(v * a)} %`, mal ? zero + 12 : zero + w + 12, y + 31);
    });
    // fugas
    ctx.fillStyle = '#121c36'; rrect(ctx, 624, 266, 616, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Dónde se va la plata', 652, 308);
    [['Cliente C', 'vende con margen negativo: −4 %'], ['Producto X', '31 % del tiempo, 6 % de la ganancia'], ['Envíos', 'subieron 22 % en 3 meses']].forEach(([l1, l2], j) => {
      const y = 340 + j * 104;
      ctx.globalAlpha = clamp01((t - T.fugas - 0.8 - j * 0.35) / 0.5);
      ctx.fillStyle = '#f87171'; rrect(ctx, 652, y, 8, 74, 4); ctx.fill();
      ctx.fillStyle = '#f1f5ff'; ctx.font = `600 24px ${SANS}`; ctx.fillText(l1, 678, y + 30);
      ctx.fillStyle = '#a9b8d6'; ctx.font = `500 20px ${SANS}`; ctx.fillText(l2, 678, y + 62);
      ctx.globalAlpha = 1;
    });
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 16px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Datos de ejemplo', 1240, 706); ctx.textAlign = 'left';
    s.tex.needsUpdate = true;
  },
});
// alertas rojas que laten junto al tablero
[[-2.4, 5.0], [4.4, 5.4], [4.5, 3.8]].forEach(([x, y], j) => {
  const m = mesh(new THREE.SphereGeometry(0.16, 20, 14), glow(0xf87171, 2.4), false); scene.add(m);
  const aro = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.26, 40), new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, toneMapped: false, depthWrite: false }));
  scene.add(aro);
  updaters.push((t) => {
    const k = prog(t, T.fugas + 0.8 + j * 0.35, 0.4), on = k > 0 && t < T.plan + 0.5;
    m.visible = aro.visible = on; m.position.set(x, y, -2.85); aro.position.copy(m.position);
    m.scale.setScalar(easeOutBack(k)); const q = (t * 1.1 + j * 0.3) % 1; aro.scale.setScalar(1 + q * 1.8); aro.material.opacity = 0.8 * (1 - q);
  });
});

// ---------- 04 · plan de acción: 3 decisiones ----------
const PLAN = { x: 1.6, z: 1.3, w: 4.4, d: 2.6 };
{
  const s = canvasTex(1100, 650);
  const DEC = ['Subir 8 % el precio del producto X', 'Renegociar condiciones con el cliente C', 'Agrupar los envíos por zona'];
  updaters.push((t) => {
    const n = DEC.filter((_, j) => t > T.plan + 1.3 + j * 0.5).length, k = String(n);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#f6f8fc'; ctx.fillRect(0, 0, 1100, 650);
    ctx.fillStyle = '#2dd4bf'; ctx.fillRect(0, 0, 1100, 14);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f766e'; ctx.font = `700 34px ${MONO}`; ctx.fillText('PLAN DEL PRÓXIMO MES', 60, 92);
    DEC.forEach((d, j) => {
      const y = 220 + j * 140, ok = j < n;
      ctx.fillStyle = ok ? '#10b981' : '#e2e8f0'; rrect(ctx, 60, y - 50, 70, 70, 16); ctx.fill();
      if (ok) { ctx.fillStyle = '#fff'; ctx.font = `700 48px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText('✓', 95, y + 3); ctx.textAlign = 'left'; }
      ctx.fillStyle = ok ? '#0f172a' : '#94a3b8'; ctx.font = `600 42px ${SANS}`; ctx.fillText(d, 160, y);
    });
    ctx.fillStyle = '#94a3b8'; ctx.font = `500 22px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Ejemplo', 1060, 630);
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(PLAN.w, 0.07, PLAN.d, 2, 0.03), std(0xffffff, { roughness: 0.8 })));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(PLAN.w - 0.04, PLAN.d - 0.04), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.85 }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.036; g.add(face);
  g.position.set(PLAN.x, 0.44, PLAN.z);
  addPart(g, { t0: T.plan + 0.2, from: [0, 4, 0], spin: 0.4 });
}

// ---------- todo conectado ----------
lineaFlujo([DB.x + 0.9, DB.z - 0.5], [MX - 1.6, -2.75], T.flow);
lineaFlujo([MX + 0.4, -2.6], [PLAN.x, PLAN.z - PLAN.d / 2 - 0.1], T.flow + 0.1);
lineaFlujo([DB.x + 0.9, DB.z + 0.5], [PLAN.x - PLAN.w / 2 - 0.1, PLAN.z], T.flow + 0.2);

iniciar({
  DURATION, T,
  gancho: { l1: 'Tres preguntas incómodas', l2: '¿Cuánto te cuesta no medir?', t0: 0.3, t2: 0.9, t1: 3.1 },
  cierre: { lema: 'Lo que no se mide, se pierde.', servicios: ['Tus datos juntos', 'Tus números reales', 'Las fugas a la vista', '3 decisiones concretas'], cta: 'Diagnóstico gratuito 1 a 1' },
  STEPS: [
    { start: T.datos, t0: 14.2, t1: 16.8, title: 'Juntamos tus datos', sub: 'Ventas, costos y facturas, como estén: papel, Excel o sistema.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [DB.x, 2.4, DB.z], tagText: 'Tus datos' },
    { start: T.orden, t0: 17.8, t1: 20.4, title: 'Los ordenamos', sub: 'Un tablero con tus números reales: ventas, margen y ganancia.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [MX, 6.4, -3.05], tagText: 'Tablero' },
    { start: T.fugas, t0: 21.4, t1: 24.0, title: 'Encontramos las fugas', sub: 'Clientes, productos y gastos que te restan sin que lo veas.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [4.5, 4.4, -2.85], tagText: 'Fugas' },
    { start: T.plan, t0: 25.0, t1: 27.6, title: '3 decisiones concretas', sub: 'Te llevás un plan para el próximo mes, no un informe para archivar.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [PLAN.x, 0.9, PLAN.z - 1.3], tagText: 'Plan' },
  ],
  CAM_H: [
    [0.0, 0, 1.6, 0.6, 11, 16, 30], [13.0, 0, 1.6, 0.6, 9.5, -10, 30],
    [14.0, DB.x, 1.2, DB.z, 8.0, 24, 26], [16.8, DB.x, 1.2, DB.z, 7.6, 30, 26],
    [17.8, MX, 4.6, -3.0, 12.4, 4, 8], [20.4, MX, 4.6, -3.0, 12.0, 0, 8],
    [21.2, MX + 0.8, 4.4, -3.0, 10.4, -6, 6], [24.0, MX + 0.8, 4.4, -3.0, 10.0, -10, 6],
    [25.0, PLAN.x, 0.4, PLAN.z, 7.4, 0, 56], [27.6, PLAN.x, 0.4, PLAN.z, 7.1, 6, 56],
    [29.0, 0.2, 2.3, -0.4, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.4, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, 0, 2.8, 0.6, 14, 16, 34], [13.0, 0, 2.6, 0.6, 12.5, -10, 34],
    [14.0, DB.x + 0.3, 2.0, DB.z + 0.6, 11.5, 22, 36], [16.8, DB.x + 0.3, 2.0, DB.z + 0.6, 11.0, 28, 36],
    [17.8, MX, 4.9, -3.0, 16.0, 5, 8], [20.4, MX, 4.9, -3.0, 15.5, 1, 8],
    [21.2, MX, 4.9, -3.0, 15.2, -4, 8], [24.0, MX, 4.9, -3.0, 14.8, -8, 8],
    [25.0, PLAN.x, 1.6, PLAN.z - 0.4, 13.5, 0, 60], [27.6, PLAN.x, 1.6, PLAN.z - 0.4, 13.0, 4, 60],
    [29.0, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
