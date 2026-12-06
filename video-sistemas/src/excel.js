// Corto · Del Excel al sistema en 30 días: proyecto cerrado para pymes, con precio y plazo fijos.
// Planillas, procesos, módulos y tablero: ejemplos.
import {
  THREE, RoundedBoxGeometry, scene, std, glow, mesh, addPart, updaters, alCargar, canvasTex, rrect, base, lineaFlujo,
  pantallaEnMastil, kpi, trayecto, prog, easeOut, easeOutBack, clamp01, lerp, fmt, azar, C, SANS, MONO, iniciar,
} from './motor.js';

const DURATION = 34;
const T = { s1: 4.6, s2: 9.0, s3: 13.6, s4: 18.2, flow: 22.4, tags: 23.4, end: 25.4, brand: 29.8 };
base(0, 1.0);

// ---------- línea de tiempo: 4 semanas ----------
const LINEA = { z: 3.05, w: 10.4, d: 0.95 };
{
  const s = canvasTex(2080, 190);
  const INI = [T.s1, T.s2, T.s3, T.s4];
  updaters.push((t) => {
    const ps = INI.map((t0, i) => prog(t, t0 + 0.4, (INI[i + 1] ?? T.s4 + 3.6) - t0 - 0.6));
    const k = ps.map((p) => p.toFixed(2)).join();
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#16213d'; ctx.fillRect(0, 0, 2080, 190);
    ps.forEach((p, i) => {
      const x = 30 + i * 512, act = p > 0;
      ctx.fillStyle = 'rgba(148,163,184,.12)'; rrect(ctx, x, 118, 480, 30, 15); ctx.fill();
      if (p > 0) { ctx.fillStyle = p >= 1 ? '#34d399' : '#2dd4bf'; rrect(ctx, x, 118, Math.max(30, 480 * p), 30, 15); ctx.fill(); }
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = act ? '#f1f5ff' : '#5d6f96'; ctx.font = `700 52px ${MONO}`; ctx.fillText(`SEMANA ${i + 1}`, x, 88);
      if (p >= 1) { ctx.fillStyle = '#34d399'; ctx.font = `700 52px ${SANS}`; ctx.fillText('✓', x + 430, 88); }
    });
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(LINEA.w, 0.06, LINEA.d, 2, 0.02), std(0x1b2747, { metalness: 0.4 })));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(LINEA.w - 0.02, LINEA.d - 0.02), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  f.rotation.x = -Math.PI / 2; f.position.y = 0.031; g.add(f);
  g.position.set(0, 0.43, LINEA.z);
  addPart(g, { t0: T.s1 - 0.3, from: [0, 0, 3] });
}

// ---------- el caos: planillas, chat y cuaderno ----------
const SIS = { x: 1.9, z: -1.0 }; // dónde entra todo (pantalla del sistema)
const caos = [];
function planilla(seed) {
  const s = canvasTex(420, 300), r = azar(seed);
  alCargar.push(() => {
    const { ctx } = s;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 420, 300);
    ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, 420, 34);
    ctx.fillStyle = '#e5e7eb'; for (let x = 0; x <= 420; x += 84) ctx.fillRect(x, 34, 2, 266); for (let y = 34; y <= 300; y += 30) ctx.fillRect(0, y, 420, 2);
    ctx.fillStyle = '#334155'; ctx.font = `500 17px ${MONO}`;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) if (r() > 0.25) ctx.fillText(String(Math.floor(r() * 9000 + 100)), 8 + x * 84, 58 + y * 30);
    ctx.fillStyle = '#fecaca'; ctx.fillRect(170, 124, 82, 28); ctx.fillStyle = '#b91c1c'; ctx.fillText('#¡REF!', 176, 144);
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(1.4, 0.03, 1.0), std(0xffffff, { roughness: 0.9 })));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.9 }));
  f.rotation.x = -Math.PI / 2; f.position.y = 0.017; g.add(f);
  return g;
}
function telefono() {
  const s = canvasTex(200, 400);
  alCargar.push(() => {
    const { ctx } = s; ctx.fillStyle = '#e8edf3'; ctx.fillRect(0, 0, 200, 400);
    ctx.fillStyle = '#0f766e'; ctx.fillRect(0, 0, 200, 50);
    [[12, 70, 140, '#fff'], [48, 130, 140, '#d1fae5'], [12, 190, 120, '#fff'], [12, 250, 150, '#fff'], [60, 310, 128, '#d1fae5']].forEach(([x, y, w, c]) => { ctx.fillStyle = c; rrect(ctx, x, y, w, 46, 12); ctx.fill(); });
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(176, 25, 18, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 20px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('37', 176, 26);
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(0.6, 0.06, 1.15, 3, 0.03), std(0x0d1426, { metalness: 0.7 })));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 1.04), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  f.rotation.x = -Math.PI / 2; f.position.y = 0.032; g.add(f);
  return g;
}
function cuaderno() {
  const s = canvasTex(400, 300);
  alCargar.push(() => {
    const { ctx } = s; ctx.fillStyle = '#fef9c3'; ctx.fillRect(0, 0, 400, 300);
    ctx.fillStyle = '#93c5fd'; for (let y = 40; y < 300; y += 34) ctx.fillRect(0, y, 400, 2);
    ctx.fillStyle = '#f87171'; ctx.fillRect(48, 0, 2, 300);
    ctx.fillStyle = '#1e3a8a'; ctx.font = `italic 500 24px ${SANS}`;
    ['Sra. Paz - 2 cajas', 'Ruiz debe $ 18.000', 'llamar a Luna!!', 'pedido jueves?'].forEach((l, j) => ctx.fillText(l, 62, 66 + j * 68));
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.12, 0.92), std(0x7c2d12, { roughness: 0.8 })));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.84), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.9 }));
  f.rotation.x = -Math.PI / 2; f.position.y = 0.062; g.add(f);
  return g;
}
{
  const r = azar(5);
  const objs = [planilla(1), telefono(), planilla(2), cuaderno(), planilla(3), planilla(4)];
  const POS = [[-1.6, 1.2, 0.4], [-0.3, 0.9, 1.5], [0.8, 1.5, 0.2], [2.4, 1.0, 1.4], [-0.6, 2.0, -0.4], [1.8, 2.3, 0.9]];
  objs.forEach((g, i) => {
    scene.add(g);
    const p = POS[i], rx = (r() - 0.5) * 0.9, rz = (r() - 0.5) * 0.9, ry0 = (r() - 0.5) * 1.6;
    const claves = [
      { p: [p[0], p[1] + 5, p[2]], ry: ry0 },
      { t: 0.2 + i * 0.25, dur: 0.7, p, ry: ry0 },
      { t: T.s1 + 0.1 + i * 0.08, dur: 0.8, p: [-2.6 + i * 1.15, 0.46 + (i % 2) * 0.05, 1.7 + (i % 2) * 0.35], ry: (i % 2 ? 0.25 : -0.2), arc: 0.4 },
      { t: T.s3 + 0.5 + i * 0.4, dur: 0.9, p: [SIS.x, 1.7, SIS.z + 0.2], ry: 0, arc: 1.2 },
    ];
    const tIn = claves[3].t, tPiso = claves[2].t;
    updaters.push((t) => {
      const ps = trayecto(claves, t);
      const k = prog(t, tIn, 0.9);
      g.visible = t > claves[1].t && k < 1;
      g.position.set(ps.x, ps.y + Math.sin(t * 1.3 + i) * 0.08 * (1 - easeOut(prog(t, tPiso, 0.8))), ps.z);
      const lib = 1 - easeOut(prog(t, tPiso, 0.8));
      g.rotation.set(rx * lib, ps.ry, rz * lib);
      g.scale.setScalar(lerp(1, 0.15, easeOut(k)));
    });
    caos.push(tIn);
  });
}

// ---------- semana 1: cómo trabajás hoy ----------
const PROC = { x: -3.4, z: -1.2, w: 4.2, d: 2.8, top: 0.52 };
{
  const plate = mesh(new RoundedBoxGeometry(PROC.w, 0.08, PROC.d, 3, 0.03), std(0x1b2747, { metalness: 0.4, roughness: 0.45 }));
  const s = canvasTex(1050, 700);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(PROC.w - 0.02, PROC.d - 0.02), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.7 }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.041;
  const g = new THREE.Group(); g.add(plate, face); g.position.set(PROC.x, PROC.top - 0.04, PROC.z);
  addPart(g, { t0: T.s1, from: [0, 4, 0] });
  const PASOS = [['Pedido', 'WhatsApp', '#16a34a'], ['Stock', 'Excel', '#15803d'], ['Entrega', 'Cuaderno', '#d97706'], ['Cobro', 'Otro Excel', '#15803d']];
  updaters.push((t) => {
    const n = PASOS.filter((_, j) => t > T.s1 + 1.3 + j * 0.45).length, k = String(n);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#16213d'; ctx.fillRect(0, 0, 1050, 700);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#5eead4'; ctx.font = `700 34px ${MONO}`; ctx.fillText('CÓMO TRABAJÁS HOY', 50, 84);
    PASOS.slice(0, n).forEach(([a, b, col], j) => {
      const x = 50 + (j % 2) * 500, y = 150 + Math.floor(j / 2) * 270;
      ctx.fillStyle = '#121c36'; rrect(ctx, x, y, 450, 210, 18); ctx.fill();
      ctx.fillStyle = col; rrect(ctx, x, y, 10, 210, 5); ctx.fill();
      ctx.fillStyle = '#f1f5ff'; ctx.font = `700 58px ${SANS}`; ctx.fillText(a, x + 40, y + 92);
      ctx.fillStyle = '#fbbf24'; ctx.font = `600 38px ${SANS}`; ctx.fillText(b, x + 40, y + 160);
    });
    s.tex.needsUpdate = true;
  });
}

// ---------- semana 2 y 3: un solo lugar, con todo adentro ----------
{
  const s = canvasTex(1280, 820);
  const MOD = [['Clientes', 214, '#4f8cff'], ['Pedidos', 1026, '#2dd4bf'], ['Stock', 386, '#fbbf24']];
  updaters.push((t) => {
    const m = easeOut(prog(t, T.s3 + 0.6, 3.0)), mods = MOD.filter((_, j) => t > T.s2 + 1.2 + j * 0.35).length;
    const k = `${m.toFixed(3)}|${mods}`;
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 820);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 52px ${SANS}`; ctx.fillText('Tu sistema', 60, 96);
    ctx.fillStyle = '#7f92b8'; ctx.font = `500 30px ${SANS}`; ctx.fillText('Un solo lugar', 380, 94);
    MOD.slice(0, mods).forEach(([n, v, col], j) => {
      const x = 60 + j * 395;
      ctx.fillStyle = '#121c36'; rrect(ctx, x, 150, 365, 330, 20); ctx.fill();
      ctx.fillStyle = col; rrect(ctx, x, 150, 365, 10, 5); ctx.fill();
      ctx.fillStyle = '#a9b8d6'; ctx.font = `600 36px ${SANS}`; ctx.fillText(n, x + 34, 232);
      ctx.fillStyle = '#f1f5ff'; ctx.font = `700 92px ${SANS}`; ctx.fillText(fmt(Math.round(v * m)), x + 34, 360);
      ctx.fillStyle = '#7f92b8'; ctx.font = `500 26px ${SANS}`; ctx.fillText('registros', x + 34, 420);
    });
    if (t > T.s3 + 0.3) {
      ctx.fillStyle = '#121c36'; rrect(ctx, 60, 520, 1160, 240, 20); ctx.fill();
      ctx.fillStyle = '#c9d5ee'; ctx.font = `600 34px ${SANS}`; ctx.fillText('Migración de planillas', 100, 590);
      ctx.fillStyle = '#1e2b4d'; rrect(ctx, 100, 630, 800, 34, 17); ctx.fill();
      ctx.fillStyle = m >= 1 ? '#34d399' : '#2dd4bf'; rrect(ctx, 100, 630, Math.max(34, 800 * m), 34, 17); ctx.fill();
      ctx.fillStyle = '#f1f5ff'; ctx.font = `700 40px ${MONO}`; ctx.fillText(`${Math.round(100 * m)} %`, 940, 662);
      ctx.fillStyle = m >= 1 ? '#34d399' : '#7f92b8'; ctx.font = `600 28px ${SANS}`; ctx.fillText(m >= 1 ? '0 datos perdidos ✓' : 'Pasando planillas…', 100, 730);
    }
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 20px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Datos de ejemplo', 1230, 800);
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(3.6, 2.35, 0.1, 3, 0.04), std(0x101830, { metalness: 0.6, roughness: 0.35 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 2.23), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.052; g.add(scr);
  const tilt = new THREE.Group(); tilt.add(g); g.position.y = 1.4; tilt.rotation.x = -0.1;
  const foot = mesh(new RoundedBoxGeometry(2.6, 0.06, 0.7, 2, 0.02), std(0x22335c, { metalness: 0.5 })); foot.position.set(0, 0.03, -0.1);
  const pole = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 16), std(0x8fa3c8, { metalness: 0.85 })); pole.position.y = 0.15;
  const sis = new THREE.Group(); sis.add(tilt, foot, pole); sis.position.set(SIS.x, 0.4, SIS.z); sis.rotation.y = -0.15;
  addPart(sis, { t0: T.s2 + 0.1, from: [0, 6, 0], ringR: 1.8 });
}

// ---------- semana 4: equipo capacitado, sistema andando ----------
const MX = -2.0;
pantallaEnMastil({
  x: MX, z: -3.1, t0: T.s4,
  dibujar(s, t) {
    const td = t - (T.s4 + 1.7), a = easeOut(clamp01(td / 1.6)), k = a.toFixed(3);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 720);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 34px ${SANS}`; ctx.fillText('Hoy en el negocio', 40, 62);
    ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(1010, 52, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fb0d0'; ctx.font = `500 20px ${SANS}`; ctx.fillText('3 usuarios conectados', 1028, 59);
    kpi(ctx, 40, 92, 384, 150, 'Pedidos de hoy', fmt(Math.round(18 * a)), '6 listos para entregar', '#2dd4bf', a);
    kpi(ctx, 448, 92, 384, 150, 'Por cobrar', `$ ${fmt(Math.round(412000 * a))}`, '4 clientes', '#4f8cff', a);
    kpi(ctx, 856, 92, 384, 150, 'Stock bajo', fmt(Math.round(3 * a)), 'productos para reponer', '#fbbf24', a);
    ctx.fillStyle = '#121c36'; rrect(ctx, 40, 266, 1200, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Últimos pedidos', 68, 308);
    [['#1026', 'Sra. Paz', 'Listo para entregar', '#34d399'], ['#1025', 'Ruiz', 'Esperando pago', '#fbbf24'], ['#1024', 'Luna', 'Entregado', '#4f8cff']].forEach(([n, c, e, col], j) => {
      const y = 340 + j * 104;
      ctx.globalAlpha = clamp01((td - 0.3 - j * 0.25) / 0.5);
      ctx.fillStyle = '#17223f'; rrect(ctx, 68, y, 1144, 84, 12); ctx.fill();
      ctx.fillStyle = '#8fa2c6'; ctx.font = `600 24px ${MONO}`; ctx.fillText(n, 96, y + 51);
      ctx.fillStyle = '#f1f5ff'; ctx.font = `600 26px ${SANS}`; ctx.fillText(c, 250, y + 52);
      ctx.font = `600 22px ${SANS}`; const w = ctx.measureText(e).width + 32;
      ctx.fillStyle = col + '33'; rrect(ctx, 1186 - w, y + 22, w, 40, 20); ctx.fill(); ctx.fillStyle = col; ctx.fillText(e, 1202 - w, y + 50);
      ctx.globalAlpha = 1;
    });
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 16px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Datos de ejemplo', 1240, 706); ctx.textAlign = 'left';
    s.tex.needsUpdate = true;
  },
});

// ---------- todo conectado ----------
lineaFlujo([PROC.x + PROC.w / 2 + 0.1, PROC.z], [SIS.x - 1.4, SIS.z + 0.1], T.flow);
lineaFlujo([SIS.x - 0.4, SIS.z - 0.5], [MX + 1.0, -2.75], T.flow + 0.1);
lineaFlujo([-3.0, 2.5], [PROC.x + 0.4, PROC.z + PROC.d / 2 + 0.1], T.flow + 0.2);

iniciar({
  DURATION, T,
  gancho: { l1: 'Tu negocio funciona…', l2: 'a pesar de tus planillas.', nota: 'WhatsApp · Excel · cuaderno', t0: 0.4, t2: 1.8, t1: 4.4 },
  cierre: { lema: 'Del Excel al sistema en 30 días.', servicios: ['Precio fijo', 'Plazo fijo', 'Sin sorpresas'], cta: 'Diagnóstico gratuito 1 a 1' },
  STEPS: [
    { start: T.s1, t0: 5.6, t1: 8.7, title: 'Semana 1 · Cómo trabajás hoy', sub: 'Mapeamos cada paso: dónde entra un pedido, dónde se anota y dónde se pierde.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [PROC.x, 1.0, PROC.z - 1.0], tagText: 'Semana 1' },
    { start: T.s2, t0: 10.0, t1: 13.3, title: 'Semana 2 · Un solo lugar', sub: 'Diseñamos tu sistema: clientes, pedidos y stock, todo junto.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [SIS.x, 3.4, SIS.z], tagText: 'Semana 2' },
    { start: T.s3, t0: 14.6, t1: 17.9, title: 'Semana 3 · Adiós planillas', sub: 'Pasamos tus planillas al sistema, sin perder un dato.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [0.2, 1.0, 1.6], tagText: 'Semana 3' },
    { start: T.s4, t0: 19.0, t1: 22.2, title: 'Semana 4 · Andando', sub: 'Tu equipo capacitado y el sistema funcionando desde el primer día.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [MX, 6.4, -3.1], tagText: 'Semana 4' },
  ],
  CAM_H: [
    [0.0, 0.3, 1.2, 0.8, 10.5, 16, 36], [4.4, 0.3, 1.2, 0.8, 9.8, 10, 36],
    [5.6, PROC.x, 0.4, PROC.z, 7.6, 8, 60], [8.6, PROC.x, 0.4, PROC.z, 7.3, 14, 60],
    [9.8, SIS.x, 1.8, SIS.z, 7.2, -8, 10], [13.2, SIS.x, 1.8, SIS.z, 6.9, -2, 10],
    [14.4, 1.0, 1.4, 0.2, 10.5, -12, 26], [17.8, 1.0, 1.4, 0.2, 10.0, -4, 26],
    [19.0, MX, 4.6, -3.0, 12.4, 4, 8], [22.2, MX, 4.6, -3.0, 12.0, 0, 8],
    [23.6, 0.2, 2.3, -0.4, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.4, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, 0.4, 3.0, 0.8, 14.5, 16, 38], [4.4, 0.4, 2.8, 0.8, 13.5, 10, 38],
    [5.6, PROC.x, 2.4, PROC.z, 11.5, 8, 60], [8.6, PROC.x, 2.4, PROC.z, 11.0, 14, 60],
    [9.8, SIS.x, 3.3, SIS.z, 10.8, -8, 10], [13.2, SIS.x, 3.3, SIS.z, 10.3, -2, 10],
    [14.4, 1.2, 3.0, 0.0, 14.0, -12, 26], [17.8, 1.2, 3.0, 0.0, 13.4, -4, 26],
    [19.0, MX, 4.9, -3.0, 16.0, 5, 8], [22.2, MX, 4.9, -3.0, 15.5, 1, 8],
    [23.6, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
