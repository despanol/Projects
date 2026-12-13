// Corto · Curso (próximamente): dejá de guardar cursos, llevate tu sistema armado de punta a punta.
// Clases, proyecto y tablero son de ejemplo: el curso todavía no tiene temario, fecha ni precio publicados.
import {
  THREE, RoundedBoxGeometry, scene, std, glow, mesh, addPart, updaters, alCargar, canvasTex, rrect, base, lineaFlujo,
  pantallaEnMastil, kpi, prog, easeOut, easeOutBack, clamp01, lerp, fmt, azar, C, SANS, MONO, VERT, iniciar,
} from './motor.js';

const DURATION = 36;
const T = { prob: 4.4, camino: 8.6, plan: 12.6, clases: 16.6, piezas: 20.6, panel: 21.2, flow: 24.6, tags: 25.4, end: 26.8, brand: 30.8 };
base(0, 1.0);

// Sello «PRÓXIMAMENTE» fijo durante todo el corto
{
  const b = document.createElement('div'); b.id = 'badge'; b.textContent = 'PRÓXIMAMENTE';
  document.getElementById('stage').appendChild(b);
  updaters.push((t) => { b.style.opacity = clamp01((t - 0.2) / 0.5); });
}

// Avance del proyecto: 0 → 100 % a medida que se suman las partes
const AVANCE = [[T.plan + 1.4, 0], [T.plan + 2.6, 25], [T.clases + 2.2, 50], [T.piezas + 2.0, 75], [T.panel + 2.6, 100]];
const avance = (t) => {
  let v = 0;
  for (let i = 1; i < AVANCE.length; i++) v = lerp(v, AVANCE[i][1], easeOut(prog(t, AVANCE[i][0] - 0.9, 0.9)));
  return v;
};

// ---------- problema: lo guardado «para después» (texto) ----------
{
  const LIN = [['Ver más tarde.', 4.6], ['Reels guardados.', 5.3], ['PDFs en Descargas.', 6.0], ['Y tu sistema, sin armar.', 6.9]];
  const box = document.createElement('div');
  box.style.cssText = `position:absolute;left:70px;right:70px;top:${VERT ? 270 : 90}px;text-align:center;pointer-events:none`;
  const els = LIN.map(([txt], i) => {
    const el = document.createElement('div'); el.textContent = txt; const ult = i === LIN.length - 1;
    el.style.cssText = `opacity:0;font-weight:700;letter-spacing:-.02em;line-height:1.15;margin-top:${ult ? (VERT ? 34 : 18) : 0}px;`
      + `font-size:${VERT ? 76 : 54}px;color:${ult ? '#5eead4' : '#f1f5ff'}`;
    box.appendChild(el); return el;
  });
  document.getElementById('stage').appendChild(box);
  updaters.push((t) => els.forEach((el, i) => {
    const k = prog(t, LIN[i][1], 0.45);
    el.style.opacity = Math.min(k, 1 - prog(t, T.camino - 0.45, 0.4));
    el.style.transform = `translateY(${(1 - easeOut(k)) * 22}px)`;
  }));
}

// ---------- tres pilas: videos, reels y PDFs ----------
const PILAS = [];
{
  const r = azar(31);
  const miniatura = (i) => { // video horizontal con botón de play
    const s = canvasTex(320, 180);
    alCargar.push(() => {
      const { ctx } = s, g = ctx.createLinearGradient(0, 0, 320, 180);
      g.addColorStop(0, ['#334155', '#1e3a8a', '#3f3f46', '#14532d'][i % 4]); g.addColorStop(1, '#0f172a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 180);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(138, 62); ctx.lineTo(138, 118); ctx.lineTo(186, 90); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.7)'; rrect(ctx, 246, 146, 64, 24, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `600 16px ${MONO}`; ctx.fillText(`${1 + (i * 7) % 4}:${String(10 + (i * 13) % 49).padStart(2, '0')}:00`, 250, 164);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(0, 175, 30 + (i * 23) % 60, 5);
      s.tex.needsUpdate = true;
    });
    return { s, w: 1.28, d: 0.72 };
  };
  const reel = (i) => { // reel vertical con marcador de guardado
    const s = canvasTex(180, 320);
    alCargar.push(() => {
      const { ctx } = s, g = ctx.createLinearGradient(0, 0, 180, 320);
      g.addColorStop(0, ['#db2777', '#7c3aed', '#ea580c', '#0891b2'][i % 4]); g.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 180, 320);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; rrect(ctx, 20, 230, 120, 14, 7); ctx.fill(); rrect(ctx, 20, 254, 80, 14, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(140, 20); ctx.lineTo(164, 20); ctx.lineTo(164, 56); ctx.lineTo(152, 46); ctx.lineTo(140, 56); ctx.fill();
      s.tex.needsUpdate = true;
    });
    return { s, w: 0.56, d: 1.0 };
  };
  const pdf = (i) => { // archivo PDF
    const s = canvasTex(240, 320);
    alCargar.push(() => {
      const { ctx } = s; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 240, 320);
      ctx.fillStyle = '#dc2626'; rrect(ctx, 20, 20, 84, 40, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 26px ${SANS}`; ctx.fillText('PDF', 34, 50);
      ctx.fillStyle = '#cbd5e1'; for (let y = 90; y < 300; y += 26) ctx.fillRect(20, y, 120 + ((i * 37 + y) % 80), 9);
      s.tex.needsUpdate = true;
    });
    return { s, w: 0.75, d: 1.0 };
  };
  const GRUPOS = [[miniatura, -1.75, 0.5], [reel, 0, 0.5], [pdf, 1.65, 0.5]];
  GRUPOS.forEach(([hacer, cx, cz], gi) => {
    const N = 9;
    for (let i = 0; i < N; i++) {
      const { s, w, d } = hacer(i + gi * 3);
      const g = new THREE.Group();
      g.add(mesh(new THREE.BoxGeometry(w, 0.025, d), std(0xffffff, { roughness: 0.85 })));
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
      f.rotation.x = -Math.PI / 2; f.position.y = 0.014; g.add(f);
      scene.add(g);
      const p = [cx + (r() - 0.5) * 0.5, 0.43 + i * 0.05, cz + (r() - 0.5) * 0.5], ry = (r() - 0.5) * 0.9;
      const tIn = 0.3 + gi * 0.25 + i * 0.42, huye = T.camino + 0.1 + gi * 0.12, dir = cx === 0 ? 0 : Math.sign(cx);
      updaters.push((t) => {
        const k = easeOut(prog(t, tIn, 0.45)), q = easeOut(prog(t, huye, 0.9));
        g.visible = k > 0 && q < 1;
        g.position.set(p[0] + dir * q * 9, p[1] + (1 - k) * 1.4 + q * (dir === 0 ? 6 : 1), p[2] - (dir === 0 ? q * 3 : 0));
        g.rotation.y = ry + q * dir * 1.5;
      });
    }
    PILAS.push([cx, cz]);
  });
}

// ---------- 01 · un solo camino ----------
const CAMINO = { z: 1.15, x0: -5.0, x1: 5.0 };
{
  const N = 20, tiles = [];
  for (let i = 0; i < N; i++) {
    const m = mesh(new THREE.BoxGeometry(0.38, 0.03, 0.26), glow(C.teal, 1.2), false);
    m.position.set(lerp(CAMINO.x0, CAMINO.x1 - 0.6, i / (N - 1)), 0.415, CAMINO.z); scene.add(m); tiles.push(m);
  }
  const punto = mesh(new THREE.SphereGeometry(0.13, 20, 14), glow(0x99f6e4, 2.4), false); scene.add(punto);
  // meta: banderín «sistema armado»
  const meta = new THREE.Group();
  const asta = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 12), std(0x8fa3c8, { metalness: 0.8 })); asta.position.y = 0.75;
  const s = canvasTex(300, 150);
  alCargar.push(() => {
    const { ctx } = s; ctx.fillStyle = '#2dd4bf'; ctx.fillRect(0, 0, 300, 150);
    ctx.fillStyle = '#04201c'; ctx.font = `700 38px ${SANS}`; ctx.fillText('Sistema', 24, 64); ctx.fillText('armado ✓', 24, 116);
    s.tex.needsUpdate = true;
  });
  const band = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false, side: THREE.DoubleSide }));
  band.position.set(0.47, 1.25, 0);
  meta.add(asta, band); meta.position.set(CAMINO.x1, 0.4, CAMINO.z); meta.rotation.y = -Math.PI / 2.4;
  addPart(meta, { t0: T.camino + 1.6, from: [0, 4, 0], ringR: 0.7 });
  updaters.push((t) => {
    tiles.forEach((m, i) => { const k = prog(t, T.camino + 0.6 + i * 0.05, 0.3); m.visible = k > 0; m.scale.set(1, 1, Math.max(0.01, easeOutBack(k))); });
    const u = ((t - (T.camino + 1.8)) * 0.25) % 1;
    punto.visible = t > T.camino + 1.8; punto.position.set(lerp(CAMINO.x0, CAMINO.x1, u), 0.55, CAMINO.z);
  });
}

// ---------- 02 · proyecto real ----------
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

// ---------- 03 · clases cortas ----------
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

// ---------- 04 · te lo llevás armado: datos, automatización y tablero ----------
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

// ---------- 04 · y el tablero encendido ----------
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
lineaFlujo([PLAN.x + 0.6, PLAN.z + PLAN.d / 2 + 0.1], [PLAN.x + 0.6, CAMINO.z - 0.25], T.flow);
lineaFlujo([PLAN.x + PLAN.w / 2 + 0.1, -1.0], [PZ.xs[0] - 0.7, PZ.z], T.flow + 0.1);
lineaFlujo([PZ.xs[2], PZ.z - 0.6], [MX + 1.2, -2.6], T.flow + 0.2);

iniciar({
  DURATION, T,
  gancho: { num: 147, l1: 'videos, reels y PDFs guardados «para después»', l2: '¿Cuántos terminaste?', nota: 'Curso · próximamente', t0: 0.4, t2: 2.3, t1: 4.2 },
  cierre: { lema: 'Dejá de guardar cursos. Llevate tu sistema armado.', servicios: ['Un solo camino', 'Proyecto real', 'Clases cortas', 'Tu sistema armado'],
    cta: 'Próximamente · Comentá CURSO y te aviso primero' },
  STEPS: [
    { start: T.camino, t0: 9.4, t1: 12.3, title: 'Un solo camino', sub: 'Dejás de saltar de tutorial en tutorial.',
      x: 110, y: 128, w: 700, noLeader: true, tag: [CAMINO.x1, 2.2, CAMINO.z], tagText: 'Un solo camino' },
    { start: T.plan, t0: 13.4, t1: 16.3, title: 'Un proyecto real', sub: 'Lo armás mientras aprendés, de punta a punta.',
      x: 110, y: 128, w: 700, noLeader: true, tag: [PLAN.x, 1.0, PLAN.z - 1.4], tagText: 'Proyecto real' },
    { start: T.clases, t0: 17.4, t1: 20.3, title: 'Clases cortas', sub: 'Una cosa por vez, siempre sobre tu sistema.',
      x: 110, y: 128, w: 700, noLeader: true, tag: [0.3, 1.0, 3.6], tagText: 'Clases cortas' },
    { start: T.piezas, t0: 21.4, t1: 24.3, title: 'Te lo llevás armado', sub: 'Datos, automatización y tablero, funcionando.',
      x: 110, y: 128, w: 700, noLeader: true, tag: [MX, 6.4, -3.05], tagText: 'Tu sistema armado' },
  ],
  CAM_H: [
    [0.0, 0, 1.0, 0.6, 11, 14, 36], [8.4, 0, 1.0, 0.6, 10, 4, 36],
    [9.2, 0, 0.4, CAMINO.z, 11, -18, 30], [12.2, 0, 0.4, CAMINO.z, 10.4, -10, 30],
    [13.2, PLAN.x, 0.4, PLAN.z, 8.0, 8, 58], [16.2, PLAN.x, 0.4, PLAN.z, 7.7, 14, 58],
    [17.2, 0.3, 0.4, CARD_Z, 7.6, 0, 50], [20.2, 0.3, 0.4, CARD_Z, 7.3, 6, 50],
    [21.2, 2.5, 2.6, -2.0, 13.5, 2, 14], [24.2, 2.5, 2.6, -2.0, 13.0, -4, 14],
    [25.4, 0.2, 2.3, -0.4, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.4, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, 0, 2.2, 0.5, 10.5, 12, 44], [8.4, 0, 2.0, 0.5, 9.6, 4, 44],
    [9.2, 0.4, 2.0, CAMINO.z, 13.5, -66, 26], [12.2, 0.4, 2.0, CAMINO.z, 12.8, -74, 26],
    [13.2, PLAN.x, 2.6, PLAN.z, 12.5, 8, 58], [16.2, PLAN.x, 2.6, PLAN.z, 12.0, 14, 58],
    [17.2, 0.3, 1.4, CARD_Z - 0.9, 14.0, 0, 62], [20.2, 0.3, 1.4, CARD_Z - 0.9, 13.4, 4, 62],
    [21.2, 2.5, 3.8, -2.0, 18.0, 4, 16], [24.2, 2.5, 3.8, -2.0, 17.2, -2, 16],
    [25.4, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
