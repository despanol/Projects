// Corto · Curso (próximamente): de los apuntes a un sistema propio funcionando.
// Clases, proyecto y tablero son de ejemplo: el curso todavía no tiene temario, fecha ni precio publicados.
import {
  THREE, RoundedBoxGeometry, scene, std, glow, mesh, addPart, updaters, alCargar, canvasTex, rrect, base, lineaFlujo,
  pantallaEnMastil, kpi, prog, easeOut, easeOutBack, clamp01, lerp, fmt, azar, C, SANS, MONO, VERT, iniciar,
} from './motor.js';

const DURATION = 34;
const T = { plan: 4.6, clases: 9.0, piezas: 13.6, panel: 18.2, flow: 22.4, tags: 23.4, end: 25.4, brand: 29.8 };
base(0, 1.0);

// Sello «PRÓXIMAMENTE» fijo durante todo el corto
{
  const b = document.createElement('div'); b.id = 'badge'; b.textContent = 'PRÓXIMAMENTE';
  document.getElementById('stage').appendChild(b);
  updaters.push((t) => { b.style.opacity = clamp01((t - 0.2) / 0.5); });
}

// Avance del proyecto: 0 → 100 % a medida que se suman las partes
const AVANCE = [[T.plan + 1.4, 0], [T.clases + 1.0, 25], [T.piezas + 1.0, 50], [T.panel + 1.0, 75], [T.panel + 2.6, 100]];
const avance = (t) => {
  let v = 0;
  for (let i = 1; i < AVANCE.length; i++) v = lerp(v, AVANCE[i][1], easeOut(prog(t, AVANCE[i][0] - 0.9, 0.9)));
  return v;
};

// ---------- gancho: pila de apuntes que crece y después se va ----------
{
  const rnd = azar(11), N = 16, mat = std(0xf1f5f9, { roughness: 0.9 }), lin = std(0x93a4c4, { roughness: 0.9 });
  const pila = new THREE.Group(); pila.position.set(-1.2, 0.4, 0.5); scene.add(pila);
  const hojas = Array.from({ length: N }, (_, i) => {
    const h = new THREE.Group();
    h.add(mesh(new THREE.BoxGeometry(1.5, 0.03, 1.95), mat));
    for (let j = 0; j < 5; j++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.1 - (j % 2) * 0.3, 0.002, 0.05), lin); l.position.set(-0.1, 0.017, -0.7 + j * 0.3); h.add(l); }
    h.rotation.y = (rnd() - 0.5) * 0.6; h.userData = { y: 0.03 + i * 0.045, t: 0.3 + i * 0.2, dx: (rnd() - 0.5) * 0.25, dz: (rnd() - 0.5) * 0.25 };
    pila.add(h); return h;
  });
  updaters.push((t) => {
    hojas.forEach((h) => {
      const k = easeOut(prog(t, h.userData.t, 0.45));
      h.visible = k > 0; h.position.set(h.userData.dx, h.userData.y + (1 - k) * 3, h.userData.dz);
    });
    const fuera = easeOut(prog(t, T.plan - 0.6, 0.9));
    pila.position.x = -1.2 - fuera * 10; pila.visible = fuera < 1;
  });
}

// ---------- 01 · proyecto real ----------
const PLAN = { x: -3.1, z: -1.0, w: 4.6, d: 3.4, top: 0.52 };
{
  const plate = mesh(new RoundedBoxGeometry(PLAN.w, 0.08, PLAN.d, 3, 0.03), std(0x1b2747, { metalness: 0.4, roughness: 0.45 }));
  const s = canvasTex(1150, 850);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(PLAN.w - 0.02, PLAN.d - 0.02), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.7 }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.041; face.receiveShadow = true;
  const g = new THREE.Group(); g.add(plate, face); g.position.set(PLAN.x, PLAN.top - 0.04, PLAN.z);
  addPart(g, { t0: T.plan, from: [0, 4, 0] });
  const HITOS = ['Tu caso de negocio', 'Datos ordenados', 'Automatizaciones', 'Tablero propio'];
  updaters.push((t) => {
    const v = avance(t), k = v.toFixed(1);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#16213d'; ctx.fillRect(0, 0, 1150, 850);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#5eead4'; ctx.font = `700 30px ${MONO}`; ctx.fillText('PROYECTO DEL CURSO', 60, 92);
    ctx.fillStyle = '#f1f5ff'; ctx.font = `700 62px ${SANS}`; ctx.fillText('Un sistema real,', 60, 180); ctx.fillText('de punta a punta', 60, 252);
    HITOS.forEach((h, j) => {
      const y = 350 + j * 92, ok = v >= (j + 1) * 25 - 0.5;
      ctx.fillStyle = ok ? '#34d399' : 'rgba(148,163,184,.25)'; rrect(ctx, 60, y - 40, 52, 52, 12); ctx.fill();
      if (ok) { ctx.fillStyle = '#04201c'; ctx.font = `700 36px ${SANS}`; ctx.fillText('✓', 72, y); }
      ctx.fillStyle = ok ? '#f1f5ff' : '#8fa2c6'; ctx.font = `600 40px ${SANS}`; ctx.fillText(h, 140, y);
    });
    ctx.fillStyle = '#1e2b4d'; rrect(ctx, 60, 730, 860, 40, 20); ctx.fill();
    if (v > 0.5) { ctx.fillStyle = v >= 99.5 ? '#34d399' : '#2dd4bf'; rrect(ctx, 60, 730, Math.max(40, 8.6 * v), 40, 20); ctx.fill(); }
    ctx.fillStyle = '#f1f5ff'; ctx.font = `700 46px ${MONO}`; ctx.fillText(`${Math.round(v)} %`, 950, 767);
    s.tex.needsUpdate = true;
  });
}

// ---------- 02 · clases cortas ----------
const CLASES = ['Tu caso', 'Base de datos', 'Formularios', 'Automatización', 'Tablero', 'Puesta en marcha'];
const cardX = (i) => -1.45 + (i % 3) * 1.75, cardZ = (i) => 1.95 + Math.floor(i / 3) * 1.12, CARD_Z = 2.5;
CLASES.forEach((nombre, i) => {
  const s = canvasTex(520, 330);
  const tOk = T.panel + 1.6 + i * 0.22;
  updaters.push((t) => {
    const ok = t > tOk, k = String(ok);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#f6f8fc'; ctx.fillRect(0, 0, 520, 330);
    ctx.fillStyle = ok ? '#10b981' : '#2dd4bf'; ctx.fillRect(0, 0, 520, 12);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f766e'; ctx.font = `700 30px ${MONO}`; ctx.fillText(`CLASE ${String(i + 1).padStart(2, '0')}`, 34, 78);
    ctx.fillStyle = '#0f172a'; ctx.font = `700 46px ${SANS}`;
    const pal = nombre.split(' '); if (pal.length > 2) { ctx.fillText(pal.slice(0, 2).join(' '), 34, 170); ctx.fillText(pal.slice(2).join(' '), 34, 226); } else ctx.fillText(nombre, 34, 170);
    if (ok) {
      ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.arc(462, 270, 34, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 38px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText('✓', 462, 284);
    }
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(1.5, 0.06, 0.95, 2, 0.02), std(0xffffff, { roughness: 0.8 })));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.91), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.85 }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.031; g.add(face);
  const marco = mesh(new RoundedBoxGeometry(1.6, 0.02, 1.05, 2, 0.03), glow(C.green, 1.3), false); marco.position.y = -0.02; g.add(marco);
  updaters.push((t) => { const k = prog(t, tOk, 0.4); marco.visible = k > 0; marco.scale.setScalar(lerp(0.85, 1, easeOutBack(k))); });
  g.position.set(cardX(i), 0.43, cardZ(i));
  addPart(g, { t0: T.clases + 0.5 + i * 0.32, dur: 0.8, from: [0, 3.5, -1.5], spin: 0.6 });
});

// ---------- 03 · datos, automatización y tablero ----------
const PZ = { z: -0.9, xs: [0.7, 2.55, 4.4] };
function rotulo(texto, x, z, t0) {
  const s = canvasTex(440, 110);
  alCargar.push(() => {
    const { ctx } = s; ctx.fillStyle = '#121c36'; ctx.fillRect(0, 0, 440, 110);
    ctx.fillStyle = '#5eead4'; ctx.font = `700 46px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(texto, 220, 58);
    s.tex.needsUpdate = true;
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(m); g.position.set(x, 0.415, z);
  addPart(g, { t0, from: [0, 0.6, 0] });
}
{ // datos: discos apilados
  const g = new THREE.Group();
  for (let j = 0; j < 3; j++) {
    const d = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.36, 48), std(0x1f3b66, { metalness: 0.5, roughness: 0.35 })); d.position.y = 0.2 + j * 0.42;
    const r = mesh(new THREE.TorusGeometry(0.62, 0.025, 8, 64), glow(C.teal, 1.6), false); r.rotation.x = Math.PI / 2; r.position.y = 0.39 + j * 0.42;
    g.add(d, r);
  }
  g.position.set(PZ.xs[0], 0.4, PZ.z);
  addPart(g, { t0: T.piezas + 0.2, from: [0, 6, 0], ringR: 1.0 });
  rotulo('DATOS', PZ.xs[0], PZ.z + 1.1, T.piezas + 0.6);
}
{ // automatización: caja con engranaje que gira
  const g = new THREE.Group();
  const caja = mesh(new RoundedBoxGeometry(1.25, 0.9, 1.25, 4, 0.1), std(0x22335c, { metalness: 0.5, roughness: 0.35 })); caja.position.y = 0.45;
  const eng = new THREE.Group();
  eng.add(mesh(new THREE.TorusGeometry(0.36, 0.09, 12, 40), glow(C.amber, 1.4), false));
  for (let j = 0; j < 8; j++) { const d = mesh(new THREE.BoxGeometry(0.16, 0.16, 0.14), glow(C.amber, 1.4), false); const a = (j / 8) * Math.PI * 2; d.position.set(Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0); d.rotation.z = a; eng.add(d); }
  eng.rotation.x = -Math.PI / 2; eng.position.y = 0.95; g.add(caja, eng);
  updaters.push((t) => { eng.rotation.z = t * 1.6; });
  g.position.set(PZ.xs[1], 0.4, PZ.z);
  addPart(g, { t0: T.piezas + 0.7, from: [0, 6, 0], ringR: 1.0 });
  rotulo('AUTOMATIZA', PZ.xs[1], PZ.z + 1.1, T.piezas + 1.1);
}
{ // tablero chico
  const s = canvasTex(480, 320);
  alCargar.push(() => {
    const { ctx } = s; ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 480, 320);
    [0.45, 0.62, 0.5, 0.78, 0.7, 0.92].forEach((v, j) => { ctx.fillStyle = j === 5 ? '#2dd4bf' : '#4f8cff'; rrect(ctx, 40 + j * 70, 280 - v * 220, 46, v * 220, 6); ctx.fill(); });
    s.tex.needsUpdate = true;
  });
  const sc = new THREE.Group();
  sc.add(mesh(new RoundedBoxGeometry(1.4, 0.95, 0.08, 3, 0.03), std(0x101830, { metalness: 0.6, roughness: 0.35 })));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.86), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); p.position.z = 0.042; sc.add(p);
  sc.position.y = 0.75; sc.rotation.x = -0.15;
  const pie = mesh(new RoundedBoxGeometry(1.0, 0.06, 0.5, 2, 0.02), std(0x22335c, { metalness: 0.5 })); pie.position.y = 0.03;
  const g = new THREE.Group(); g.add(sc, pie); g.position.set(PZ.xs[2], 0.4, PZ.z);
  addPart(g, { t0: T.piezas + 1.2, from: [0, 6, 0], ringR: 1.0 });
  rotulo('TABLERO', PZ.xs[2], PZ.z + 1.1, T.piezas + 1.6);
}
lineaFlujo([PZ.xs[0] + 0.65, PZ.z], [PZ.xs[1] - 0.65, PZ.z], T.piezas + 2.0);
lineaFlujo([PZ.xs[1] + 0.65, PZ.z], [PZ.xs[2] - 0.55, PZ.z], T.piezas + 2.2);

// ---------- 04 · tu sistema funcionando ----------
const MX = 2.5;
pantallaEnMastil({
  x: MX, z: -3.05, t0: T.panel,
  dibujar(s, t) {
    const td = t - (T.panel + 1.7), a = easeOut(clamp01(td / 1.6)), k = a.toFixed(3);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 720);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 34px ${SANS}`; ctx.fillText('Mi sistema · Pedidos', 40, 62);
    ctx.font = `600 22px ${SANS}`; const et = a >= 1 ? 'Funcionando ✓' : 'Arrancando…', w = ctx.measureText(et).width + 36;
    ctx.fillStyle = a >= 1 ? '#34d39933' : '#fbbf2433'; rrect(ctx, 1240 - w, 30, w, 42, 21); ctx.fill();
    ctx.fillStyle = a >= 1 ? '#34d399' : '#fbbf24'; ctx.fillText(et, 1240 - w + 18, 59);
    kpi(ctx, 40, 92, 384, 150, 'Pedidos del mes', fmt(Math.round(128 * a)), 'cargados desde el formulario', '#4f8cff', a);
    kpi(ctx, 448, 92, 384, 150, 'Clientes', fmt(Math.round(64 * a)), 'en una sola base', '#2dd4bf', a);
    kpi(ctx, 856, 92, 384, 150, 'Avisos automáticos', fmt(Math.round(312 * a)), 'sin tocar nada', '#fbbf24', a);
    ctx.fillStyle = '#121c36'; rrect(ctx, 40, 266, 1200, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Pedidos por semana', 68, 308);
    [18, 24, 21, 29, 36].forEach((v, j) => {
      const h = (v / 36) * 280 * easeOut(clamp01((td - 0.2 - j * 0.12) / 1.2)), x = 120 + j * 220;
      ctx.fillStyle = j === 4 ? '#2dd4bf' : '#4f8cff'; if (h > 1) { rrect(ctx, x, 640 - h, 130, h, 10); ctx.fill(); }
      ctx.fillStyle = '#a9b8d6'; ctx.font = `500 20px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText(`Sem ${j + 1}`, x + 65, 668);
      ctx.fillStyle = '#f1f5ff'; ctx.font = `700 22px ${MONO}`; if (h > 1) ctx.fillText(String(Math.round(v * a)), x + 65, 628 - h);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 16px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Datos de ejemplo', 1240, 706); ctx.textAlign = 'left';
    s.tex.needsUpdate = true;
  },
});

// ---------- todo conectado ----------
lineaFlujo([PLAN.x + PLAN.w / 2, 0.4], [cardX(0) - 0.8, cardZ(0)], T.flow);
lineaFlujo([PLAN.x + PLAN.w / 2 + 0.1, -1.0], [PZ.xs[0] - 0.7, PZ.z], T.flow + 0.1);
lineaFlujo([PZ.xs[2], PZ.z - 0.6], [MX + 1.2, -2.6], T.flow + 0.2);

iniciar({
  DURATION, T,
  gancho: { l1: 'Horas de teoría… y al final, nada funcionando.', l2: '¿Y si el sistema lo armás vos?', nota: 'Curso · próximamente', t0: 0.4, t2: 2.0, t1: 4.4 },
  cierre: { lema: 'Terminás con algo funcionando, no con apuntes.', servicios: ['Proyecto real', 'Clases cortas', 'Datos y automatización', 'Tu sistema andando'],
    cta: 'Próximamente · Comentá CURSO y te aviso primero' },
  STEPS: [
    { start: T.plan, t0: 5.6, t1: 8.7, title: 'Un proyecto real', sub: 'De punta a punta: arrancás con un caso de negocio y lo llevás hasta el final.',
      x: 110, y: 128, w: 700, noLeader: true, tag: [PLAN.x, 1.0, PLAN.z - 1.4], tagText: 'Proyecto real' },
    { start: T.clases, t0: 10.0, t1: 13.3, title: 'Clases cortas', sub: 'Una cosa por vez. Cada clase suma una parte del sistema.',
      x: 110, y: 128, w: 700, noLeader: true, tag: [0.3, 1.0, 1.4], tagText: 'Clases cortas' },
    { start: T.piezas, t0: 14.6, t1: 17.9, title: 'Datos, automatización y tablero', sub: 'Las tres piezas de cualquier sistema, conectadas entre sí.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [PZ.xs[1], 2.0, PZ.z], tagText: 'Datos y automatización' },
    { start: T.panel, t0: 19.0, t1: 22.2, title: 'Tu sistema funcionando', sub: 'Al final no tenés apuntes: tenés algo que anda.',
      x: 110, y: 128, w: 700, noLeader: true, tag: [MX, 6.4, -3.05], tagText: 'Tu sistema' },
  ],
  CAM_H: [
    [0.0, -1.2, 1.0, 0.5, 9.5, 20, 38], [4.4, -1.2, 1.0, 0.5, 9.0, 14, 38],
    [5.6, PLAN.x, 0.4, PLAN.z, 8.0, 8, 58], [8.6, PLAN.x, 0.4, PLAN.z, 7.7, 14, 58],
    [9.8, 0.3, 0.4, CARD_Z, 7.6, 0, 50], [13.2, 0.3, 0.4, CARD_Z, 7.3, 6, 50],
    [14.4, PZ.xs[1], 0.9, PZ.z, 7.6, -10, 26], [17.8, PZ.xs[1], 0.9, PZ.z, 7.2, -4, 26],
    [19.0, MX, 4.6, -3.0, 12.4, 4, 8], [22.2, MX, 4.6, -3.0, 12.0, 0, 8],
    [23.6, 0.2, 2.3, -0.4, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.4, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, -1.2, 2.6, 0.5, 11, 20, 44], [4.4, -1.2, 2.5, 0.5, 10.2, 14, 44],
    [5.6, PLAN.x, 2.6, PLAN.z, 12.5, 8, 58], [8.6, PLAN.x, 2.6, PLAN.z, 12.0, 14, 58],
    [9.8, 0.3, 1.4, CARD_Z - 0.9, 14.0, 0, 62], [13.2, 0.3, 1.4, CARD_Z - 0.9, 13.4, 4, 62],
    [14.4, PZ.xs[1], 2.4, PZ.z + 0.4, 14.0, -8, 32], [17.8, PZ.xs[1], 2.4, PZ.z + 0.4, 13.5, -2, 32],
    [19.0, MX, 4.9, -3.0, 16.0, 5, 8], [22.2, MX, 4.9, -3.0, 15.5, 1, 8],
    [23.6, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
