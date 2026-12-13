// Corto · Academia «Se está armando»: el campus se arma pieza por pieza y las clases quedan vacías
// hasta que la gente cuenta qué quiere llevarse (encuesta en davidespanol.com/campus/armar).
// Sin fechas ni precios. Los pedidos que llenan las pantallas son ejemplos de las opciones de la encuesta.
import {
  THREE, RoundedBoxGeometry, scene, std, glow, mesh, addPart, updaters, canvasTex, rrect, base, lineaFlujo,
  prog, easeOut, easeOutBack, clamp01, lerp, C, SANS, MONO, iniciar,
} from './motor.js';

const DURATION = 39;
const T = { campus: 3.8, clases: 7.8, entregables: 11.8, encuentros: 15.8, certificado: 19.8, pedidos: 23.8, flow: 27.6, tags: 99, end: 28.4, brand: 34.4 };
const VIOLETA = 0x8b5cf6, LILA = 0xc4b5fd;
base(0, 1.0);

// Sello fijo arriba
{
  const b = document.createElement('div'); b.id = 'badge'; b.textContent = 'PRÓXIMAMENTE';
  b.style.background = '#8b5cf6'; b.style.color = '#fff';
  document.getElementById('stage').appendChild(b);
  updaters.push((t) => { b.style.opacity = Math.min(clamp01((t - 0.2) / 0.5), 1 - prog(t, T.end - 0.4, 0.5)); });
}

// Llamado del cierre más grande y en color, para que se lea bien
{
  const st = document.createElement('style');
  st.textContent = `.vertical #end .serv { font-size: 54px; line-height: 1.5; margin-top: 10px; }
    .vertical #end .serv em { font-style: normal; color: #f5f3ff; font-weight: 600; }
    .vertical #end .serv em:first-child { color: #c4b5fd; font-weight: 700; font-size: 62px; }
    .vertical #end .serv em:last-child { display: inline-block; margin-top: 18px; padding: 14px 40px; border-radius: 999px; background: #8b5cf6; color: #fff; font-weight: 700; }`;
  document.head.appendChild(st);
}

// ---------- 01 · Tu campus: el logo de cuatro cuadrados sobre un pedestal ----------
const LOGO = { x: 0, z: 2.3 };
{
  const ped = mesh(new RoundedBoxGeometry(2.2, 0.3, 2.2, 4, 0.08), std(0x22335c, { metalness: 0.5, roughness: 0.35 }));
  ped.position.set(LOGO.x, 0.55, LOGO.z);
  addPart(ped, { t0: T.campus + 0.2, from: [0, 5, 0], ringR: 1.5 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j], n) => {
    const c = mesh(new RoundedBoxGeometry(0.72, 0.72, 0.72, 3, 0.06), n === 3 ? glow(VIOLETA, 1.6) : std(0xeef0ff, { roughness: 0.35 }));
    c.position.set(LOGO.x + i * 0.41, 1.12 + (j < 0 ? 0.82 : 0), LOGO.z + 0.0);
    c.position.set(LOGO.x + i * 0.41, j < 0 ? 1.94 : 1.12, LOGO.z);
    addPart(c, { t0: T.campus + 0.7 + n * 0.25, from: [0, 4, 0], spin: 1.5 });
  });
}

// ---------- 02 · Clases: 4 pantallas vacías con «?» que después se llenan con pedidos de ejemplo ----------
const PEDIDOS = ['Agenda de turnos', 'Bot de WhatsApp', 'Seguimiento de clientes', 'Presupuestador'];
const CLASES_X = [-4.05, -1.35, 1.35, 4.05], CLASES_Z = -1.9;
CLASES_X.forEach((x, i) => {
  const s = canvasTex(640, 440);
  const lleno = (t) => prog(t, T.pedidos + 0.6 + i * 0.95, 0.5);
  updaters.push((t) => {
    const k = lleno(t), key = k.toFixed(2);
    if (s.key === key) return; s.key = key;
    const { ctx } = s;
    ctx.fillStyle = '#151227'; ctx.fillRect(0, 0, 640, 440);
    ctx.fillStyle = '#211b3a'; ctx.fillRect(0, 0, 640, 70);
    ctx.fillStyle = '#c4b5fd'; ctx.font = `700 30px ${MONO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(`CLASE 0${i + 1}`, 30, 47);
    ctx.fillStyle = '#8b5cf6'; ctx.beginPath(); ctx.moveTo(586, 22); ctx.lineTo(586, 50); ctx.lineTo(610, 36); ctx.fill();
    ctx.textAlign = 'center';
    if (k < 1) { // signo de pregunta
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = '#8b5cf6'; ctx.font = `700 210px ${MONO}`; ctx.fillText('?', 320, 330);
      ctx.globalAlpha = 1;
    }
    if (k > 0) { // pedido de ejemplo
      ctx.globalAlpha = k;
      ctx.fillStyle = 'rgba(139,92,246,.18)'; rrect(ctx, 40, 140, 560, 190, 26); ctx.fill();
      ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 4; rrect(ctx, 40, 140, 560, 190, 26); ctx.stroke();
      ctx.fillStyle = '#f5f3ff'; ctx.font = `700 ${PEDIDOS[i].length > 18 ? 40 : 46}px ${SANS}`;
      const pal = PEDIDOS[i].split(' ');
      const l1 = PEDIDOS[i].length > 18 ? pal.slice(0, 2).join(' ') : PEDIDOS[i], l2 = PEDIDOS[i].length > 18 ? pal.slice(2).join(' ') : '';
      if (l2) { ctx.fillText(l1, 320, 225); ctx.fillText(l2, 320, 280); } else ctx.fillText(l1, 320, 252);
      ctx.fillStyle = '#22d3ee'; ctx.font = `600 22px ${MONO}`; ctx.fillText('EJEMPLO', 320, 390);
      ctx.globalAlpha = 1;
    }
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(2.4, 1.72, 0.12, 4, 0.06), std(0x101830, { metalness: 0.7, roughness: 0.3 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 1.54), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.062; g.add(scr);
  const pata = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 16), std(0x8fa3c8, { metalness: 0.85, roughness: 0.3 })); pata.position.y = -1.25; g.add(pata);
  const pie = mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.08, 32), std(0x22335c, { metalness: 0.5 })); pie.position.y = -1.7; g.add(pie);
  g.position.set(x, 2.14, CLASES_Z);
  addPart(g, { t0: T.clases + 0.3 + i * 0.4, from: [0, 6, 0] });
  // halo cuando se llena
  const halo = mesh(new RoundedBoxGeometry(2.56, 1.88, 0.04, 4, 0.08), glow(VIOLETA, 1.3), false);
  halo.position.set(x, 2.14, CLASES_Z - 0.08); scene.add(halo);
  updaters.push((t) => { const k = lleno(t); halo.visible = k > 0; halo.scale.setScalar(lerp(0.94, 1, easeOut(k))); });
});

// ---------- 03 · Entregables: una caja delante de cada clase que se cierra con un tilde ----------
const tilde = canvasTex(256, 256);
{
  const { ctx } = tilde;
  ctx.fillStyle = '#8b5cf6'; ctx.beginPath(); ctx.arc(128, 128, 118, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(70, 134); ctx.lineTo(112, 176); ctx.lineTo(190, 92); ctx.stroke();
  tilde.tex.needsUpdate = true;
}
CLASES_X.forEach((x, i) => {
  const t0 = T.entregables + 0.3 + i * 0.35;
  const caja = new THREE.Group();
  caja.add(mesh(new RoundedBoxGeometry(0.9, 0.62, 0.9, 3, 0.06), std(0x2a2350, { roughness: 0.45, metalness: 0.2 })));
  const tapa = mesh(new RoundedBoxGeometry(0.98, 0.14, 0.98, 3, 0.05), std(0x3b3170, { roughness: 0.4 }));
  tapa.position.y = 0.38; caja.add(tapa);
  const marca = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.48), new THREE.MeshBasicMaterial({ map: tilde.tex, transparent: true, toneMapped: false }));
  marca.position.set(0, 0.0, 0.456); caja.add(marca);
  caja.position.set(x, 0.72, -0.35);
  addPart(caja, { t0, from: [0, 4.5, 0], spin: 0.8 });
  updaters.push((t) => {
    const kt = prog(t, t0 + 0.8, 0.35);
    tapa.position.y = 0.38 + (1 - easeOut(kt)) * 0.55; tapa.rotation.z = (1 - easeOut(kt)) * 0.5;
    const km = prog(t, t0 + 1.15, 0.35);
    marca.visible = km > 0; marca.scale.setScalar(km > 0 ? easeOutBack(km) : 0.001);
  });
});

// ---------- 04 · Encuentros en vivo: pantalla de videollamada sobre un mástil ----------
const ENC = { x: -3.9, z: 2.0 };
{
  const mast = new THREE.Group();
  const pole = mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.7, 20), std(0x8fa3c8, { metalness: 0.85, roughness: 0.3 })); pole.position.y = 0.85;
  const foot = mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.1, 36), std(0x22335c, { metalness: 0.5 })); foot.position.y = 0.05;
  mast.add(pole, foot); mast.position.set(ENC.x, 0.4, ENC.z);
  addPart(mast, { t0: T.encuentros + 0.3, from: [0, 6, 0], ringR: 0.9 });
  const s = canvasTex(640, 420);
  const AV = ['#8b5cf6', '#22d3ee', '#f59e0b', '#34d399'];
  updaters.push((t) => {
    const parp = Math.floor(t * 2) % 2, hablando = Math.floor(t * 1.6) % 4, key = `${parp}${hablando}`;
    if (s.key === key) return; s.key = key;
    const { ctx } = s;
    ctx.fillStyle = '#0f0d1c'; ctx.fillRect(0, 0, 640, 420);
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([c, r], n) => {
      const x = 20 + c * 305, y = 20 + r * 170;
      ctx.fillStyle = '#1d1834'; rrect(ctx, x, y, 295, 160, 16); ctx.fill();
      if (n === hablando) { ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 5; rrect(ctx, x, y, 295, 160, 16); ctx.stroke(); }
      ctx.fillStyle = AV[n]; ctx.beginPath(); ctx.arc(x + 147, y + 66, 34, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 147, y + 150, 58, 40, 0, Math.PI, 0); ctx.fill();
    });
    ctx.fillStyle = parp ? '#ef4444' : '#7f1d1d'; ctx.beginPath(); ctx.arc(44, 392, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#f5f3ff'; ctx.font = `700 22px ${MONO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('EN VIVO', 64, 393);
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(2.5, 1.66, 0.12, 4, 0.06), std(0x101830, { metalness: 0.7, roughness: 0.3 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.34, 1.54), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.062; g.add(scr);
  g.position.set(ENC.x, 2.9, ENC.z); g.rotation.y = 0.35;
  addPart(g, { t0: T.encuentros + 0.9, dur: 1.1, from: [0, 5.5, 0] });
}

// ---------- 05 · Certificado: placa en atril y un sello que baja girando ----------
const CER = { x: 3.9, z: 2.0 };
{
  const s = canvasTex(700, 500);
  const { ctx } = s;
  const dibujar = () => {
    ctx.fillStyle = '#f7f5ff'; ctx.fillRect(0, 0, 700, 500);
    ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 10; ctx.strokeRect(22, 22, 656, 456);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#6d28d9'; ctx.font = `700 26px ${MONO}`; ctx.fillText('DAVID ESPAÑOL ACADEMIA', 350, 96);
    ctx.fillStyle = '#1e1b2e'; ctx.font = `700 54px ${MONO}`; ctx.fillText('CERTIFICADO', 350, 176);
    ctx.fillStyle = '#6b6585'; ctx.font = `500 26px ${SANS}`; ctx.fillText('se otorga a', 350, 232);
    ctx.fillStyle = '#1e1b2e'; ctx.font = `italic 600 44px ${SANS}`; ctx.fillText('Tu nombre', 350, 296);
    ctx.fillStyle = '#c9c3e0'; ctx.fillRect(170, 318, 360, 3);
    ctx.fillStyle = '#6b6585'; ctx.font = `500 24px ${SANS}`; ctx.fillText('por completar el curso y sus entregables', 350, 372);
    s.tex.needsUpdate = true;
  };
  updaters.push(() => { if (!s.key) { dibujar(); s.key = 1; } });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(2.5, 1.8, 0.1, 4, 0.04), std(0x2a2350, { roughness: 0.4 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 1.68), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.052; g.add(scr);
  const atril = new THREE.Group(); atril.add(g); g.rotation.x = -0.32; g.position.y = 1.0;
  const pie = mesh(new RoundedBoxGeometry(1.6, 0.14, 0.8, 3, 0.05), std(0x22335c, { metalness: 0.5 })); pie.position.y = 0.07; atril.add(pie);
  atril.position.set(CER.x, 0.4, CER.z); atril.rotation.y = -0.35;
  addPart(atril, { t0: T.certificado + 0.3, from: [0, 6, 0], ringR: 1.3 });
  // sello
  const sello = new THREE.Group();
  sello.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 40), glow(VIOLETA, 1.5)));
  const aro = mesh(new THREE.TorusGeometry(0.36, 0.05, 12, 40), std(LILA, { metalness: 0.6, roughness: 0.3 })); aro.rotation.x = Math.PI / 2; sello.add(aro);
  sello.rotation.x = Math.PI / 2 - 0.32;
  const hold = new THREE.Group(); hold.add(sello); hold.position.set(CER.x + 0.62, 1.05, CER.z + 0.42); hold.rotation.y = -0.35;
  addPart(hold, { t0: T.certificado + 1.2, dur: 1.1, from: [0, 3.5, 0], spin: 6.3 });
}

// ---------- todo conectado al campus ----------
CLASES_X.forEach((x, i) => lineaFlujo([LOGO.x, LOGO.z], [x, -0.35], T.pedidos + 0.1 + i * 0.12));
lineaFlujo([LOGO.x, LOGO.z], [ENC.x, ENC.z], T.pedidos + 0.6);
lineaFlujo([LOGO.x, LOGO.z], [CER.x, CER.z], T.pedidos + 0.7);

iniciar({
  DURATION, T,
  gancho: { l1: 'Estoy armando mi Academia.', l2: 'Y quiero que la armes conmigo.', t0: 0.3, t2: 1.5, t1: 3.4 },
  cierre: {
    lema: 'Lo que más me pidan es lo primero que armo.',
    servicios: ['Contame qué querés llevarte', 'Son dos minutos', 'Link en la bio'],
    cta: 'davidespanol.com/campus/armar',
    marca: { nombre: 'David Español', rol: 'Academia · Aprendé a trabajar con IA' },
  },
  STEPS: [
    { start: T.campus, t0: T.campus + 0.4, t1: T.clases - 0.4, title: 'Tu campus', sub: 'Todo en un solo lugar.', x: 110, y: 128, w: 700, noLeader: true, tag: [0, 0, 0] },
    { start: T.clases, t0: T.clases + 0.4, t1: T.entregables - 0.4, title: 'Clases grabadas', sub: 'Cortas, para mirar cuando puedas.', x: 110, y: 128, w: 700, noLeader: true, tag: [0, 0, 0] },
    { start: T.entregables, t0: T.entregables + 0.4, t1: T.encuentros - 0.4, title: 'Entregables', sub: 'Cada clase termina en algo que usás.', x: 110, y: 128, w: 700, noLeader: true, tag: [0, 0, 0] },
    { start: T.encuentros, t0: T.encuentros + 0.4, t1: T.certificado - 0.4, title: 'Encuentros en vivo', sub: 'Traés tus dudas y tu caso.', x: 110, y: 128, w: 700, noLeader: true, tag: [0, 0, 0] },
    { start: T.certificado, t0: T.certificado + 0.4, t1: T.pedidos - 0.4, title: 'Certificado', sub: 'Cuando terminás el curso.', x: 110, y: 128, w: 700, noLeader: true, tag: [0, 0, 0] },
    { start: T.pedidos, t0: T.pedidos + 0.4, t1: T.end - 0.3, title: '¿Qué te gustaría llevarte?', sub: 'Las clases las elegís vos. (Ejemplos)', x: 110, y: 128, w: 700, noLeader: true, tag: [0, 0, 0] },
  ],
  // [t, tx, ty, tz, radio, azimut°, elevación°]
  CAM_H: [
    [0, 0, 1.2, 0, 30, 0, 38], [T.campus, 0, 1.2, 0, 28, 6, 36],
    [T.campus + 0.6, LOGO.x, 1.5, LOGO.z, 12, 10, 24], [T.clases - 0.2, LOGO.x, 1.5, LOGO.z, 11.5, 16, 24],
    [T.clases + 0.4, 0, 2.0, CLASES_Z, 26, -6, 14], [T.entregables - 0.2, 0, 2.0, CLASES_Z, 25, 2, 14],
    [T.entregables + 0.4, 0, 1.2, -0.6, 24, 4, 30], [T.encuentros - 0.2, 0, 1.2, -0.6, 23, 10, 30],
    [T.encuentros + 0.4, ENC.x, 2.2, ENC.z, 11, 22, 16], [T.certificado - 0.2, ENC.x, 2.2, ENC.z, 10.5, 28, 16],
    [T.certificado + 0.4, CER.x, 1.4, CER.z, 10.5, -24, 22], [T.pedidos - 0.2, CER.x, 1.4, CER.z, 10, -30, 22],
    [T.pedidos + 0.4, 0, 1.6, 0, 27, 0, 22], [T.end, 0, 1.6, 0, 26, 4, 24],
    [T.end + 0.6, 0, 1.2, 0, 34, 0, 40], [DURATION, 0, 1.2, 0, 33, 10, 42],
  ],
  CAM_V: [
    [0, 0, 4.2, 0, 34, 0, 36], [T.campus, 0, 4.0, 0, 32, 6, 34],
    [T.campus + 0.6, LOGO.x, 3.0, LOGO.z, 12, 10, 22], [T.clases - 0.2, LOGO.x, 3.0, LOGO.z, 11.2, 18, 22],
    [T.clases + 0.4, 0, 3.8, CLASES_Z, 28, 0, 12], [T.entregables - 0.2, 0, 3.8, CLASES_Z, 27, 3, 12],
    [T.entregables + 0.4, 0, 2.7, -0.8, 24, 0, 24], [T.encuentros - 0.2, 0, 2.7, -0.8, 23, 6, 24],
    [T.encuentros + 0.4, ENC.x, 3.9, ENC.z, 11.5, 22, 14], [T.certificado - 0.2, ENC.x, 3.9, ENC.z, 11, 28, 14],
    [T.certificado + 0.4, CER.x, 3.0, CER.z, 11, -24, 22], [T.pedidos - 0.2, CER.x, 3.0, CER.z, 10.5, -30, 22],
    [T.pedidos + 0.4, -2.4, 3.0, CLASES_Z + 0.4, 14, 0, 36], [T.end - 0.2, 2.6, 3.0, CLASES_Z + 0.4, 14, 0, 36],
    [T.end + 0.6, 0, 2.0, 0, 40, 0, 44], [DURATION, 0, 2.0, 0, 39, 10, 46],
  ],
});
