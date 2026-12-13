// Corto · Claude para contadores (curso, próximamente): del cierre de mes a contrarreloj a un asistente armado.
// Clientes, montos, vencimientos y tablero: ejemplos.
import {
  THREE, RoundedBoxGeometry, scene, std, glow, mesh, addPart, updaters, alCargar, canvasTex, rrect, lineas, base, lineaFlujo,
  pantallaEnMastil, kpi, trayecto, prog, easeOut, easeOutBack, clamp01, lerp, fmt, azar, C, SANS, MONO, iniciar,
} from './motor.js';

const DURATION = 35;
const T = { conc: 8.0, resu: 12.0, venc: 16.0, asis: 20.0, flow: 24.0, tags: 24.8, end: 26.0, brand: 30.0 };
base(0, 1.0);

{ // sello PRÓXIMAMENTE
  const b = document.createElement('div'); b.id = 'badge'; b.textContent = 'PRÓXIMAMENTE';
  document.getElementById('stage').appendChild(b);
  updaters.push((t) => { b.style.opacity = clamp01((t - 0.2) / 0.5); });
}

// ---------- gancho: pila de papeles que crece y después se ordena en columnas ----------
{
  const r = azar(41), N = 18, COLS = [-1.6, -0.55, 0.5, 1.55];
  const TIPOS = [['FACTURA', '#475569'], ['EXTRACTO', '#1d4ed8'], ['F. 931', '#0f766e'], ['TICKET', '#7c3aed']];
  for (let i = 0; i < N; i++) {
    const [tit, col] = TIPOS[i % 4], s = canvasTex(240, 320);
    alCargar.push(() => {
      const { ctx } = s; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 240, 320);
      ctx.fillStyle = col; ctx.fillRect(0, 0, 240, 46);
      ctx.fillStyle = '#fff'; ctx.font = `700 26px ${SANS}`; ctx.fillText(tit, 16, 32);
      ctx.fillStyle = '#cbd5e1'; for (let y = 76; y < 260; y += 28) ctx.fillRect(16, y, 110 + ((i * 31 + y) % 90), 9);
      ctx.fillStyle = '#0f172a'; ctx.font = `700 24px ${MONO}`; ctx.fillText(`$ ${fmt(((i * 7919) % 90 + 10) * 1000)}`, 16, 300);
      s.tex.needsUpdate = true;
    });
    const g = new THREE.Group();
    g.add(mesh(new THREE.BoxGeometry(0.75, 0.02, 1.0), std(0xffffff, { roughness: 0.9 })));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.0), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
    f.rotation.x = -Math.PI / 2; f.position.y = 0.011; g.add(f); scene.add(g);
    const pila = [(r() - 0.5) * 1.6, 0.43 + i * 0.045, 0.9 + (r() - 0.5) * 1.2], ry = (r() - 0.5) * 1.8;
    const c = i % 4, n = Math.floor(i / 4);
    const claves = [
      { p: [pila[0], pila[1] + 1.6, pila[2]], ry },
      { t: 0.3 + i * 0.18, dur: 0.4, p: pila, ry },
      { t: 4.4 + i * 0.07, dur: 0.8, p: [COLS[c], 0.43 + n * 0.04, 0.9], ry: 0, arc: 0.8 },
      { t: T.conc + 0.2 + i * 0.05, dur: 0.8, p: [COLS[c] * 0.4 - 4.2, 0.43 + i * 0.03, 2.6], ry: 0.2, arc: 1.0 },
    ];
    updaters.push((t) => { const ps = trayecto(claves, t); g.visible = t > claves[1].t; g.position.set(ps.x, ps.y, ps.z); g.rotation.y = ps.ry; });
  }
}

// ---------- 01 · conciliación ----------
const CONC = { x: -3.1, z: -1.1, w: 4.8, d: 2.85 };
{
  const plate = mesh(new RoundedBoxGeometry(CONC.w, 0.08, CONC.d, 3, 0.03), std(0x1b2747, { metalness: 0.4 }));
  const s = canvasTex(1350, 800);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CONC.w - 0.02, CONC.d - 0.02), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.041;
  const g = new THREE.Group(); g.add(plate, face); g.position.set(CONC.x, 0.48, CONC.z);
  addPart(g, { t0: T.conc, from: [0, 4, 0] });
  const FILAS = [['02/11', 'Transferencia Paz SRL', 412000, 412000], ['05/11', 'Débito servicios', 38400, 38400], ['09/11', 'Cobro Ruiz', 150000, 137600],
    ['14/11', 'Comisión bancaria', 6200, null], ['21/11', 'Pago proveedor', 98500, 98500], ['28/11', 'Cobro Luna', 230000, 230000]];
  updaters.push((t) => {
    const n = FILAS.filter((_, j) => t > T.conc + 1.2 + j * 0.3).length, k = String(n);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#16213d'; ctx.fillRect(0, 0, 1350, 800);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#5eead4'; ctx.font = `700 34px ${MONO}`; ctx.fillText('CONCILIACIÓN · NOVIEMBRE', 50, 70);
    ctx.fillStyle = '#8fa2c6'; ctx.font = `600 26px ${SANS}`;
    ctx.fillText('Extracto', 570, 130); ctx.fillText('Tus registros', 800, 130);
    FILAS.forEach(([f, d, a, b], j) => {
      const y = 190 + j * 96, ok = j < n, dif = b !== a;
      ctx.fillStyle = ok ? (dif ? 'rgba(251,191,36,.16)' : 'rgba(52,211,153,.12)') : 'rgba(148,163,184,.08)'; rrect(ctx, 40, y - 52, 1270, 80, 12); ctx.fill();
      ctx.fillStyle = '#8fa2c6'; ctx.font = `500 24px ${MONO}`; ctx.fillText(f, 60, y);
      ctx.fillStyle = '#f1f5ff'; ctx.font = `600 26px ${SANS}`; ctx.fillText(d, 190, y);
      ctx.font = `600 25px ${MONO}`; ctx.fillText(`$ ${fmt(a)}`, 570, y);
      ctx.fillStyle = b === null ? '#fbbf24' : '#f1f5ff'; ctx.fillText(b === null ? '—' : `$ ${fmt(b)}`, 800, y);
      if (ok) {
        ctx.fillStyle = dif ? '#fbbf24' : '#34d399'; ctx.font = `700 28px ${SANS}`;
        ctx.fillText(dif ? (b === null ? 'Falta cargar' : `Dif. $ ${fmt(a - b)}`) : '✓', 1080, y);
      }
    });
    s.tex.needsUpdate = true;
  });
}

// ---------- 02 · resumen para el cliente (teléfono) ----------
const PHONE = { x: 2.2, z: 1.0 };
{
  const s = canvasTex(540, 1060);
  const MSG = 'Hola Marta 👋 Tu resumen de noviembre: vendiste $ 3.240.000, un 8 % más que octubre. El IVA a pagar es $ 182.300 y vence el 18/12. Todo en orden ✓';
  updaters.push((t) => {
    const st = (t > T.resu + 1.0) + (t > T.resu + 1.6), k = String(st);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#e8edf3'; ctx.fillRect(0, 0, 540, 1060);
    ctx.fillStyle = '#0f766e'; ctx.fillRect(0, 0, 540, 150);
    ctx.fillStyle = '#db2777'; ctx.beginPath(); ctx.arc(66, 100, 32, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 24px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MP', 66, 102);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = `700 30px ${SANS}`; ctx.fillText('Marta Paz', 114, 98);
    ctx.fillStyle = '#ccfbf1'; ctx.font = `500 20px ${SANS}`; ctx.fillText('Cliente del estudio', 114, 126);
    if (st >= 1) {
      ctx.font = `500 27px ${SANS}`;
      const ls = lineas(ctx, MSG, 400), h = 40 + ls.length * 38;
      ctx.fillStyle = '#d1fae5'; rrect(ctx, 540 - 24 - 452, 200, 452, h, 22); ctx.fill();
      ctx.fillStyle = '#0f172a'; ls.forEach((l, j) => ctx.fillText(l, 540 - 24 - 430, 248 + j * 38));
      if (st >= 2) {
        ctx.font = `600 22px ${SANS}`; const txt = 'Redactado con Claude · revisado por el estudio', w = ctx.measureText(txt).width + 40;
        ctx.fillStyle = '#0f766e'; rrect(ctx, 270 - w / 2, 230 + h, w, 48, 24); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, 270, 262 + h); ctx.textAlign = 'left';
      }
    }
    s.tex.needsUpdate = true;
  });
  const body = mesh(new RoundedBoxGeometry(1.22, 2.36, 0.1, 4, 0.08), std(0x0d1426, { metalness: 0.7, roughness: 0.3 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.16), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); scr.position.z = 0.052;
  const tilt = new THREE.Group(); tilt.add(body, scr); tilt.position.y = 1.22; tilt.rotation.x = -0.12;
  const pie = mesh(new RoundedBoxGeometry(1.0, 0.06, 0.6, 2, 0.02), std(0x22335c, { metalness: 0.5 })); pie.position.set(0, 0.03, -0.12);
  const ph = new THREE.Group(); ph.add(tilt, pie); ph.scale.setScalar(1.35); ph.position.set(PHONE.x, 0.4, PHONE.z); ph.rotation.y = -0.25;
  addPart(ph, { t0: T.resu, from: [0, 5, 0], ringR: 1.1 });
}

// ---------- 03 · vencimientos (calendario) ----------
const CAL = { x: 0.95, z: -1.0 };
{
  const s = canvasTex(1000, 760);
  const ALERTAS = [[13, 'Ganancias · Ruiz', '#f87171'], [18, 'IVA · Paz SRL', '#fbbf24'], [20, 'Monotributo · 5 clientes', '#4f8cff']];
  updaters.push((t) => {
    const n = ALERTAS.filter((_, j) => t > T.venc + 1.2 + j * 0.45).length, k = String(n);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#f6f8fc'; ctx.fillRect(0, 0, 1000, 760);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f172a'; ctx.font = `700 44px ${SANS}`; ctx.fillText('Diciembre', 40, 66);
    const dias = ALERTAS.slice(0, n).map((a) => a[0]);
    for (let d = 1; d <= 31; d++) {
      const c = (d + 0) % 7, f = Math.floor(d / 7), x = 40 + c * 132, y = 100 + f * 70;
      const al = ALERTAS.find((a) => a[0] === d && dias.includes(d));
      ctx.fillStyle = al ? al[2] : '#e2e8f0'; rrect(ctx, x, y, 120, 60, 10); ctx.fill();
      ctx.fillStyle = al ? '#fff' : '#475569'; ctx.font = `600 26px ${MONO}`; ctx.fillText(String(d), x + 14, y + 40);
    }
    ALERTAS.slice(0, n).forEach(([d, txt, col], j) => {
      const y = 480 + j * 88;
      ctx.fillStyle = col; rrect(ctx, 40, y, 10, 66, 5); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = `700 32px ${SANS}`; ctx.fillText(`${d}/12 · ${txt}`, 70, y + 44);
    });
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(2.7, 2.05, 0.08, 3, 0.03), std(0x101830, { metalness: 0.6 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.97), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); scr.position.z = 0.042; g.add(scr);
  const tilt = new THREE.Group(); tilt.add(g); g.position.y = 1.1; tilt.rotation.x = -0.14;
  const foot = mesh(new RoundedBoxGeometry(2.3, 0.06, 0.5, 2, 0.02), std(0x22335c, { metalness: 0.5 })); foot.position.set(0, 0.03, -0.1);
  const cal = new THREE.Group(); cal.add(tilt, foot); cal.position.set(CAL.x, 0.4, CAL.z); cal.rotation.y = -0.12;
  addPart(cal, { t0: T.venc + 0.1, from: [0, 5, 0], ringR: 1.4 });
}

// ---------- 04 · tu asistente armado ----------
const MX = -0.6;
pantallaEnMastil({
  x: MX, z: -3.1, t0: T.asis,
  dibujar(s, t) {
    const td = t - (T.asis + 1.7), a = easeOut(clamp01(td / 1.6)), k = a.toFixed(3);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 720);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 34px ${SANS}`; ctx.fillText('Estudio · Cierre de noviembre', 40, 62);
    kpi(ctx, 40, 92, 384, 150, 'Conciliados', `${Math.round(37 * a)} de 37`, 'clientes', '#34d399', a);
    kpi(ctx, 448, 92, 384, 150, 'Para revisar', fmt(Math.round(2 * a)), 'diferencias marcadas', '#fbbf24', a);
    kpi(ctx, 856, 92, 384, 150, 'Resúmenes enviados', fmt(Math.round(37 * a)), 'uno por cliente', '#4f8cff', a);
    ctx.fillStyle = '#121c36'; rrect(ctx, 40, 266, 1200, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Esta semana', 68, 308);
    [['Ruiz', 'Ganancias · vence el 13', 'Listo para presentar', '#34d399'], ['Paz SRL', 'IVA · vence el 18', 'Revisar diferencia', '#fbbf24'], ['5 monotributistas', 'Cuota · vence el 20', 'Avisos enviados', '#4f8cff']]
      .forEach(([n, d, e, col], j) => {
        const y = 340 + j * 104;
        ctx.globalAlpha = clamp01((td - 0.3 - j * 0.25) / 0.5);
        ctx.fillStyle = '#17223f'; rrect(ctx, 68, y, 1144, 84, 12); ctx.fill();
        ctx.fillStyle = '#f1f5ff'; ctx.font = `600 26px ${SANS}`; ctx.fillText(n, 96, y + 52);
        ctx.fillStyle = '#a9b8d6'; ctx.font = `500 23px ${SANS}`; ctx.fillText(d, 400, y + 51);
        ctx.font = `600 22px ${SANS}`; const w = ctx.measureText(e).width + 32;
        ctx.fillStyle = col + '33'; rrect(ctx, 1186 - w, y + 22, w, 40, 20); ctx.fill(); ctx.fillStyle = col; ctx.fillText(e, 1202 - w, y + 50);
        ctx.globalAlpha = 1;
      });
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 16px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Datos de ejemplo', 1240, 706); ctx.textAlign = 'left';
    s.tex.needsUpdate = true;
  },
});

lineaFlujo([CONC.x + CONC.w / 2 + 0.1, CONC.z + 0.6], [PHONE.x - 0.9, PHONE.z - 0.2], T.flow);
lineaFlujo([PHONE.x - 0.4, PHONE.z - 0.7], [CAL.x + 0.6, CAL.z + 0.5], T.flow + 0.1);
lineaFlujo([CONC.x + 1.0, CONC.z - CONC.d / 2 - 0.1], [MX - 1.0, -2.75], T.flow + 0.2);

iniciar({
  DURATION, T,
  gancho: { num: 37, l1: 'clientes. Día 20. Todos para ayer.', l2: '¿Y si la parte repetitiva la hiciera Claude?', t0: 0.4, t2: 4.0, t1: 7.6 },
  cierre: { lema: 'Menos carga manual. Más tiempo para asesorar.', servicios: ['Conciliación', 'Resúmenes para clientes', 'Vencimientos', 'Tu asistente armado'],
    cta: 'Próximamente · Comentá CONTADOR y te aviso primero' },
  STEPS: [
    { start: T.conc, t0: 8.8, t1: 11.7, title: 'Conciliación', sub: 'Cruza el extracto con tus registros y marca las diferencias.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [CONC.x, 1.0, CONC.z - 1.3], tagText: 'Conciliación' },
    { start: T.resu, t0: 12.8, t1: 15.7, title: 'Resumen para el cliente', sub: 'Le explica sus números en lenguaje simple.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [PHONE.x + 0.4, 4.3, PHONE.z], tagText: 'Resúmenes' },
    { start: T.venc, t0: 16.8, t1: 19.7, title: 'Vencimientos', sub: 'Te avisa qué vence y de quién, antes de que pase.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [CAL.x - 0.6, 3.0, CAL.z], tagText: 'Vencimientos' },
    { start: T.asis, t0: 20.8, t1: 23.7, title: 'Tu asistente armado', sub: 'Con tus plantillas y tu forma de trabajar.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [MX, 6.4, -3.1], tagText: 'Tu asistente' },
  ],
  CAM_H: [
    [0.0, 0, 0.8, 0.9, 8, 10, 44], [7.6, 0, 0.8, 0.9, 7.4, 2, 50],
    [8.6, CONC.x, 0.5, CONC.z, 8.2, 6, 60], [11.6, CONC.x, 0.5, CONC.z, 7.8, 12, 60],
    [12.6, PHONE.x, 2.0, PHONE.z, 6.8, -12, 12], [15.6, PHONE.x, 2.0, PHONE.z, 6.5, -6, 12],
    [16.6, CAL.x, 1.5, CAL.z, 7.0, -18, 14], [19.6, CAL.x, 1.5, CAL.z, 6.7, -12, 14],
    [20.6, MX, 4.6, -3.0, 12.4, 4, 8], [23.6, MX, 4.6, -3.0, 12.0, 0, 8],
    [25.0, 0.2, 2.3, -0.4, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.4, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, 0, 2.0, 0.9, 10.5, 10, 46], [7.6, 0, 1.8, 0.9, 9.6, 2, 52],
    [8.6, CONC.x, 2.0, CONC.z + 0.3, 12.0, 6, 62], [11.6, CONC.x, 2.0, CONC.z + 0.3, 11.5, 10, 62],
    [12.6, PHONE.x, 3.4, PHONE.z, 10.0, -12, 14], [15.6, PHONE.x, 3.4, PHONE.z, 9.6, -6, 14],
    [16.6, CAL.x - 0.5, 2.9, CAL.z, 11.0, -30, 16], [19.6, CAL.x - 0.5, 2.9, CAL.z, 10.6, -24, 16],
    [20.6, MX, 4.9, -3.0, 16.0, 5, 8], [23.6, MX, 4.9, -3.0, 15.5, 1, 8],
    [25.0, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
