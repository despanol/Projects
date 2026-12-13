// Corto · El vendedor que nunca duerme: una consulta a las 2:14 AM que a las 8:00 ya está agendada en el CRM.
// Nombres, chat, agenda y tablero: ejemplos.
import {
  THREE, RoundedBoxGeometry, scene, renderer, std, glow, mesh, addPart, updaters, canvasTex, rrect, lineas, base, lineaFlujo,
  pantallaEnMastil, kpi, prog, easeOut, easeOutBack, clamp01, lerp, fmt, C, SANS, MONO, iniciar,
} from './motor.js';

const DURATION = 34;
const T = { resp: 4.6, calif: 9.0, agenda: 13.6, crm: 18.2, flow: 22.4, tags: 23.4, end: 25.4, brand: 29.8 };
base(0, 1.0);

// ---------- noche → mañana ----------
{
  const noche = new THREE.Color(0x03050b), dia = new THREE.Color(C.bg);
  updaters.push((t) => {
    const k = easeOut(prog(t, T.crm + 0.2, 1.6));
    scene.background.copy(noche).lerp(dia, k); scene.fog.color.copy(scene.background);
    renderer.toneMappingExposure = lerp(0.42, 1.05, k);
  });
}
const hora = (t) => (t < T.calif ? '02:14' : t < T.agenda ? '02:15' : t < T.crm + 0.4 ? '02:17' : '08:00');

// ---------- reloj ----------
const RELOJ = { x: 0.1, z: -0.5 };
{
  const s = canvasTex(640, 340);
  updaters.push((t) => {
    const h = hora(t), dia = h === '08:00';
    if (s.key === h) return; s.key = h;
    const { ctx } = s;
    ctx.fillStyle = '#060a14'; ctx.fillRect(0, 0, 640, 340);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = dia ? '#fbbf24' : '#5eead4'; ctx.font = `700 170px ${MONO}`; ctx.fillText(h, 320, 200);
    ctx.fillStyle = '#8fa2c6'; ctx.font = `600 40px ${SANS}`; ctx.fillText(dia ? 'AM · Buenos días' : 'AM · Todos duermen', 320, 280);
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  const caja = mesh(new RoundedBoxGeometry(2.3, 1.3, 0.4, 4, 0.08), std(0x101830, { metalness: 0.6, roughness: 0.35 })); caja.position.y = 0.65;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.14), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); scr.position.set(0, 0.65, 0.202);
  g.add(caja, scr); g.position.set(RELOJ.x, 0.4, RELOJ.z); g.rotation.y = -0.15;
  addPart(g, { t0: 0.3, from: [0, 5, 0] });
}

// ---------- 01 · responde al instante (teléfono con el chat) ----------
const PHONE = { x: -2.0, z: 0.9 };
const CHAT = [ // [desde cliente, texto, hora, segundo en que aparece]
  [true, 'Hola, quiero pedir un presupuesto.', '02:14', 1.0],
  [false, '¡Hola Martín! Gracias por escribir. ¿Para qué tipo de trabajo es?', '02:14', T.resp + 1.3],
  [true, 'Renovar la cocina. Si se puede, este mes.', '02:15', T.calif + 0.6],
  [false, 'Perfecto. ¿Te viene bien una reunión el martes a las 10?', '02:16', T.calif + 2.0],
  [true, 'Sí, dale.', '02:17', T.agenda + 0.4],
  [false, 'Listo, agendado ✓ Te espera Laura el martes a las 10.', '02:17', T.agenda + 1.0],
];
{
  const s = canvasTex(540, 1060);
  const burbuja = (ctx, txt, h, cliente, y, medir) => {
    ctx.font = `500 26px ${SANS}`;
    const ls = lineas(ctx, txt, 330), alto = 30 + ls.length * 34 + 26;
    if (medir) return alto + 18;
    const w = Math.max(...ls.map((l) => ctx.measureText(l).width)) + 44, x = cliente ? 24 : 540 - 24 - w;
    ctx.fillStyle = cliente ? '#ffffff' : '#d1fae5'; rrect(ctx, x, y, w, alto, 20); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ls.forEach((l, j) => ctx.fillText(l, x + 22, y + 40 + j * 34));
    ctx.fillStyle = '#64748b'; ctx.font = `500 17px ${SANS}`; ctx.textAlign = 'right';
    ctx.fillText(cliente ? h : `${h} ✓✓`, x + w - 18, y + alto - 10); ctx.textAlign = 'left';
    return y + alto + 18;
  };
  updaters.push((t) => {
    const n = CHAT.filter((m) => t > m[3]).length;
    const escribiendo = CHAT.some((m) => !m[0] && t > m[3] - 0.7 && t <= m[3]);
    const dots = escribiendo ? Math.floor(t * 4) % 4 : 0, k = `${n}|${escribiendo}|${dots}|${hora(t)}`;
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#e8edf3'; ctx.fillRect(0, 0, 540, 1060);
    // mensajes (si no entran, se corren hacia arriba)
    const vis = CHAT.slice(0, n);
    let alto = vis.reduce((a, m) => a + burbuja(ctx, m[1], m[2], m[0], 0, true), 0) + (escribiendo ? 82 : 0);
    let y = Math.min(180, 1040 - alto);
    vis.forEach((m) => { y = burbuja(ctx, m[1], m[2], m[0], y, false); });
    if (escribiendo) {
      ctx.fillStyle = '#d1fae5'; rrect(ctx, 540 - 24 - 120, y, 120, 64, 20); ctx.fill();
      for (let j = 0; j < 3; j++) { ctx.fillStyle = j < dots ? '#0f766e' : '#94a3b8'; ctx.beginPath(); ctx.arc(540 - 24 - 90 + j * 30, y + 32, 8, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = '#0f766e'; ctx.fillRect(0, 0, 540, 150);
    ctx.fillStyle = '#ccfbf1'; ctx.font = `600 20px ${SANS}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(hora(t), 28, 38);
    ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(66, 100, 32, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 24px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MR', 66, 102);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `700 30px ${SANS}`; ctx.fillText('Martín Ruiz', 114, 98);
    ctx.fillStyle = '#ccfbf1'; ctx.font = `500 20px ${SANS}`; ctx.fillText(escribiendo ? 'Asistente escribiendo…' : 'WhatsApp · consulta nueva', 114, 126);
    s.tex.needsUpdate = true;
  });
  const body = mesh(new RoundedBoxGeometry(1.22, 2.36, 0.1, 4, 0.08), std(0x0d1426, { metalness: 0.7, roughness: 0.3 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.16), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.052;
  const tilt = new THREE.Group(); tilt.add(body, scr); tilt.position.y = 1.22; tilt.rotation.x = -0.12;
  const pie = mesh(new RoundedBoxGeometry(1.0, 0.06, 0.6, 2, 0.02), std(0x22335c, { metalness: 0.5 })); pie.position.set(0, 0.03, -0.12);
  const ph = new THREE.Group(); ph.add(tilt, pie); ph.scale.setScalar(1.45); ph.position.set(PHONE.x, 0.4, PHONE.z); ph.rotation.y = 0.22;
  addPart(ph, { t0: 0.5, from: [0, 4, 0], ringR: 1.1 });
  // aviso que late cuando entra el mensaje
  const aro = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: C.teal, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  aro.rotation.x = -Math.PI / 2; aro.position.set(PHONE.x, 0.43, PHONE.z); scene.add(aro);
  updaters.push((t) => {
    const q = ((t - 1.0) % 1.2) / 1.2, on = t > 1.0 && t < T.resp + 1.3;
    aro.visible = on; aro.scale.setScalar(lerp(0.8, 2.2, q)); aro.material.opacity = 0.7 * (1 - q);
  });
}

// ---------- 02 · califica al cliente ----------
const FICHA = { x: 1.3, z: 1.75, w: 3.4, d: 2.0 };
{
  const s = canvasTex(1020, 600);
  const CHECKS = [['Necesidad', 'Renovar la cocina'], ['Plazo', 'Este mes'], ['Zona', 'Dentro de cobertura']];
  updaters.push((t) => {
    const n = CHECKS.filter((_, j) => t > T.calif + 1.2 + j * 0.45).length, cal = t > T.calif + 2.8, k = `${n}|${cal}`;
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#f6f8fc'; ctx.fillRect(0, 0, 1020, 600);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(0, 0, 14, 600);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f172a'; ctx.font = `700 54px ${SANS}`; ctx.fillText('Martín Ruiz', 60, 92);
    ctx.fillStyle = '#64748b'; ctx.font = `500 30px ${SANS}`; ctx.fillText('WhatsApp · 02:14', 60, 140);
    CHECKS.forEach(([a, b], j) => {
      const y = 240 + j * 92, ok = j < n;
      ctx.fillStyle = ok ? '#10b981' : '#cbd5e1'; ctx.beginPath(); ctx.arc(84, y - 12, 24, 0, 7); ctx.fill();
      if (ok) { ctx.fillStyle = '#fff'; ctx.font = `700 30px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText('✓', 84, y - 1); ctx.textAlign = 'left'; }
      ctx.fillStyle = '#64748b'; ctx.font = `500 32px ${SANS}`; ctx.fillText(a, 130, y);
      ctx.fillStyle = '#0f172a'; ctx.font = `600 34px ${SANS}`; ctx.fillText(ok ? b : '…', 330, y);
    });
    if (cal) {
      ctx.font = `700 34px ${SANS}`; const txt = 'Lead caliente', w = ctx.measureText(txt).width + 60;
      ctx.fillStyle = '#f97316'; rrect(ctx, 960 - w, 52, w, 64, 32); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(txt, 960 - w + 30, 96);
    }
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(FICHA.w, 0.07, FICHA.d, 2, 0.03), std(0xffffff, { roughness: 0.8 })));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(FICHA.w - 0.04, FICHA.d - 0.04), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.85 }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.036; g.add(face);
  const marco = mesh(new RoundedBoxGeometry(FICHA.w + 0.14, 0.02, FICHA.d + 0.14, 2, 0.04), glow(0xf97316, 1.4), false); marco.position.y = -0.02; g.add(marco);
  updaters.push((t) => { const k = prog(t, T.calif + 2.8, 0.4); marco.visible = k > 0; marco.scale.setScalar(lerp(0.9, 1, easeOutBack(k))); });
  g.position.set(FICHA.x, 0.44, FICHA.z);
  addPart(g, { t0: T.calif + 0.3, from: [-3, 2.5, 0], spin: 0.5 });
}

// ---------- 03 · agenda la reunión ----------
const AGENDA = { x: 3.3, z: -0.7 };
{
  const s = canvasTex(960, 640);
  updaters.push((t) => {
    const k = String(t > T.agenda + 1.3);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#f6f8fc'; ctx.fillRect(0, 0, 960, 640);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f172a'; ctx.font = `700 46px ${SANS}`; ctx.fillText('Agenda · Martes', 40, 72);
    ['09:00', '10:00', '11:00', '12:00'].forEach((h, j) => {
      const y = 130 + j * 120;
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(150, y, 770, 2);
      ctx.fillStyle = '#64748b'; ctx.font = `500 26px ${MONO}`; ctx.fillText(h, 40, y + 10);
    });
    ctx.fillStyle = '#cbd5e1'; rrect(ctx, 170, 142, 730, 96, 14); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.font = `600 30px ${SANS}`; ctx.fillText('Visita en obra', 196, 200);
    ctx.fillStyle = '#cbd5e1'; rrect(ctx, 170, 502, 730, 96, 14); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.fillText('Pedido de materiales', 196, 560);
    if (k === 'true') {
      ctx.fillStyle = '#2dd4bf'; rrect(ctx, 170, 262, 730, 96, 14); ctx.fill();
      ctx.fillStyle = '#04201c'; ctx.font = `700 32px ${SANS}`; ctx.fillText('Reunión con Martín Ruiz', 196, 304);
      ctx.font = `500 24px ${SANS}`; ctx.fillText('Agendada por el asistente · 02:17', 196, 340);
    }
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(2.6, 1.75, 0.08, 3, 0.03), std(0x101830, { metalness: 0.6, roughness: 0.35 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.66), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.042; g.add(scr);
  const tilt = new THREE.Group(); tilt.add(g); g.position.y = 0.95; tilt.rotation.x = -0.14;
  const foot = mesh(new RoundedBoxGeometry(2.3, 0.06, 0.5, 2, 0.02), std(0x22335c, { metalness: 0.5 })); foot.position.set(0, 0.03, -0.1);
  const cal = new THREE.Group(); cal.add(tilt, foot); cal.position.set(AGENDA.x, 0.4, AGENDA.z); cal.rotation.y = -0.3;
  addPart(cal, { t0: T.agenda + 0.1, from: [0, 5, 0], ringR: 1.4 });
}

// ---------- 04 · a las 8:00 está todo en el CRM ----------
const MX = 0.2;
pantallaEnMastil({
  x: MX, z: -3.05, t0: T.crm,
  dibujar(s, t) {
    const td = t - (T.crm + 1.7), a = easeOut(clamp01(td / 1.6)), k = a.toFixed(3);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 720);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 34px ${SANS}`; ctx.fillText('CRM · Buenos días, Laura', 40, 62);
    ctx.fillStyle = '#9fb0d0'; ctx.font = `500 22px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Esta noche, mientras dormías', 1240, 59); ctx.textAlign = 'left';
    kpi(ctx, 40, 92, 384, 150, 'Consultas nuevas', fmt(Math.round(3 * a)), 'entre las 2:00 y las 6:00', '#4f8cff', a);
    kpi(ctx, 448, 92, 384, 150, 'Respondidas', fmt(Math.round(3 * a)), 'todas en menos de 1 minuto', '#2dd4bf', a);
    kpi(ctx, 856, 92, 384, 150, 'Reuniones agendadas', fmt(Math.round(2 * a)), 'ya en tu calendario', '#34d399', a);
    ctx.fillStyle = '#121c36'; rrect(ctx, 40, 266, 1200, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Consultas de la noche', 68, 308);
    [['Martín Ruiz', '02:14', 'Lead caliente', '#f97316', 'Reunión mar 10:00'], ['Sofía Paz', '03:40', 'Calificada', '#2dd4bf', 'Reunión mié 11:30'],
      ['Diego Luna', '05:12', 'Pidió información', '#4f8cff', 'Seguimiento hoy']].forEach(([n, h, et, col, sig], j) => {
      const y = 340 + j * 104;
      ctx.globalAlpha = clamp01((td - 0.3 - j * 0.25) / 0.5);
      ctx.fillStyle = '#17223f'; rrect(ctx, 68, y, 1144, 84, 12); ctx.fill();
      ctx.fillStyle = '#f1f5ff'; ctx.font = `600 26px ${SANS}`; ctx.fillText(n, 96, y + 52);
      ctx.fillStyle = '#8fa2c6'; ctx.font = `500 22px ${MONO}`; ctx.fillText(h, 360, y + 51);
      ctx.font = `600 22px ${SANS}`; const w = ctx.measureText(et).width + 32;
      ctx.fillStyle = col + '33'; rrect(ctx, 500, y + 22, w, 40, 20); ctx.fill(); ctx.fillStyle = col; ctx.fillText(et, 516, y + 50);
      ctx.fillStyle = '#c9d5ee'; ctx.font = `500 23px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText(sig, 1186, y + 51); ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    });
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 16px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Datos de ejemplo', 1240, 706); ctx.textAlign = 'left';
    s.tex.needsUpdate = true;
  },
});

// ---------- todo conectado ----------
lineaFlujo([PHONE.x + 0.8, PHONE.z + 0.5], [FICHA.x - FICHA.w / 2 - 0.1, FICHA.z], T.calif + 0.4);
lineaFlujo([FICHA.x + 1.0, FICHA.z - 1.1], [AGENDA.x - 0.3, AGENDA.z + 0.5], T.agenda + 0.3);
lineaFlujo([AGENDA.x - 1.0, AGENDA.z - 0.6], [MX + 1.0, -2.7], T.flow);
lineaFlujo([PHONE.x - 0.3, PHONE.z - 0.8], [MX - 1.0, -2.7], T.flow + 0.1);

iniciar({
  DURATION, T,
  gancho: { l1: 'Son las 2:14 AM.', l2: 'Entra un cliente.', nota: 'Todos duermen. Menos uno.', t0: 0.4, t2: 1.6, t1: 4.4 },
  cierre: { lema: 'Tu equipo duerme. Tu vendedor, no.', servicios: ['Responde al instante', 'Califica cada consulta', 'Agenda solo', 'Todo en tu CRM'] },
  STEPS: [
    { start: T.resp, t0: 5.6, t1: 8.7, title: '2:14 · Responde al instante', sub: 'El cliente escribe y recibe respuesta en segundos, con el tono de tu negocio.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [PHONE.x, 4.2, PHONE.z], tagText: 'Responde' },
    { start: T.calif, t0: 10.0, t1: 13.3, title: '2:15 · Califica al cliente', sub: 'Hace las preguntas clave y separa al que está listo para comprar.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [FICHA.x, 0.9, FICHA.z - 0.9], tagText: 'Califica' },
    { start: T.agenda, t0: 14.6, t1: 17.9, title: '2:17 · Agenda la reunión', sub: 'Busca un hueco libre y la deja en tu calendario.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [AGENDA.x, 2.6, AGENDA.z], tagText: 'Agenda' },
    { start: T.crm, t0: 19.0, t1: 22.2, title: '8:00 · Todo en el CRM', sub: 'Llegás y encontrás cada consulta respondida, calificada y agendada.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [MX, 6.4, -3.05], tagText: 'En el CRM' },
  ],
  CAM_H: [
    [0.0, PHONE.x, 1.6, PHONE.z, 9.0, 14, 22], [4.4, PHONE.x, 1.6, PHONE.z, 8.4, 8, 22],
    [5.6, PHONE.x, 2.0, PHONE.z, 6.6, 10, 12], [8.6, PHONE.x, 2.0, PHONE.z, 6.3, 16, 12],
    [9.8, FICHA.x - 0.6, 0.8, FICHA.z - 0.3, 8.0, -6, 50], [13.2, FICHA.x - 0.6, 0.8, FICHA.z - 0.3, 7.6, 0, 50],
    [14.4, AGENDA.x, 1.4, AGENDA.z, 7.2, -22, 14], [17.8, AGENDA.x, 1.4, AGENDA.z, 6.9, -16, 14],
    [19.0, MX, 4.6, -3.0, 12.4, 4, 8], [22.2, MX, 4.6, -3.0, 12.0, 0, 8],
    [23.6, 0.2, 2.3, -0.4, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.4, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, PHONE.x + 1.0, 3.2, PHONE.z - 0.6, 14.5, 10, 26], [4.4, PHONE.x + 1.0, 3.0, PHONE.z - 0.6, 13.5, 4, 26],
    [5.6, PHONE.x, 3.3, PHONE.z, 9.8, 10, 14], [8.6, PHONE.x, 3.3, PHONE.z, 9.4, 16, 14],
    [9.8, FICHA.x - 0.8, 2.6, FICHA.z - 1.0, 13.5, -6, 46], [13.2, FICHA.x - 0.8, 2.6, FICHA.z - 1.0, 13.0, 0, 46],
    [14.4, AGENDA.x - 0.3, 2.9, AGENDA.z, 10.5, -22, 16], [17.8, AGENDA.x - 0.3, 2.9, AGENDA.z, 10.1, -16, 16],
    [19.0, MX, 4.9, -3.0, 16.0, 5, 8], [22.2, MX, 4.9, -3.0, 15.5, 1, 8],
    [23.6, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
