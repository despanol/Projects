// Corto · Reels en piloto automático (curso, próximamente): idea, guión, video y publicación en un solo flujo.
// Ideas, guión y calendario: ejemplos.
import {
  THREE, RoundedBoxGeometry, scene, camera, std, glow, mesh, addPart, updaters, alCargar, canvasTex, rrect, base, lineaFlujo,
  pantallaEnMastil, trayecto, prog, easeOut, easeOutBack, clamp01, lerp, fmt, azar, C, SANS, MONO, VERT, iniciar,
} from './motor.js';

const DURATION = 34;
const T = { idea: 7.4, guion: 11.4, video: 15.4, publi: 19.4, flow: 23.4, tags: 24.2, end: 25.4, brand: 29.4 };
base(0, 1.0);

{ // sello PRÓXIMAMENTE
  const b = document.createElement('div'); b.id = 'badge'; b.textContent = 'PRÓXIMAMENTE';
  document.getElementById('stage').appendChild(b);
  updaters.push((t) => { b.style.opacity = clamp01((t - 0.2) / 0.5); });
}

// ---------- problema: la rueda de todos los días (texto) ----------
{
  const LIN = [['Idea.', 3.5], ['Guión.', 4.1], ['Edición.', 4.7], ['Subtítulos.', 5.3], ['Y otra vez mañana.', 6.0]];
  const box = document.createElement('div');
  box.style.cssText = `position:absolute;left:70px;right:70px;top:${VERT ? 270 : 90}px;text-align:center;pointer-events:none`;
  const els = LIN.map(([txt], i) => {
    const el = document.createElement('div'); el.textContent = txt; const ult = i === LIN.length - 1;
    el.style.cssText = `opacity:0;font-weight:700;letter-spacing:-.02em;line-height:1.12;margin-top:${ult ? (VERT ? 30 : 16) : 0}px;`
      + `font-size:${VERT ? 76 : 54}px;color:${ult ? '#5eead4' : '#f1f5ff'}`;
    box.appendChild(el); return el;
  });
  document.getElementById('stage').appendChild(box);
  updaters.push((t) => els.forEach((el, i) => {
    const k = prog(t, LIN[i][1], 0.4);
    el.style.opacity = Math.min(k, 1 - prog(t, T.idea - 0.45, 0.4));
    el.style.transform = `translateY(${(1 - easeOut(k)) * 22}px)`;
  }));
}

// ---------- rueda de tareas que gira cada vez más rápido ----------
{
  const rueda = new THREE.Group(); rueda.position.set(0, 1.3, 0.4); scene.add(rueda);
  const aro = mesh(new THREE.TorusGeometry(1.6, 0.06, 12, 80), glow(C.teal, 1.2), false); aro.rotation.x = Math.PI / 2; rueda.add(aro);
  const TAREAS = [['IDEA', '#fbbf24'], ['GUIÓN', '#4f8cff'], ['EDICIÓN', '#f472b6'], ['SUBTÍTULOS', '#2dd4bf']];
  const fichas = TAREAS.map(([txt, col], i) => {
    const s = canvasTex(360, 140);
    alCargar.push(() => {
      const { ctx } = s; ctx.fillStyle = '#121c36'; rrect(ctx, 0, 0, 360, 140, 24); ctx.fill();
      ctx.fillStyle = col; rrect(ctx, 0, 0, 14, 140, 7); ctx.fill();
      ctx.fillStyle = '#f1f5ff'; ctx.font = `700 46px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 186, 74);
      s.tex.needsUpdate = true;
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), new THREE.MeshBasicMaterial({ map: s.tex, transparent: true, toneMapped: false, }));
    rueda.add(m); return m;
  });
  updaters.push((t) => {
    const a = Math.min(prog(t, 0.3, 0.6), 1 - prog(t, T.idea - 0.3, 0.6));
    rueda.visible = a > 0; rueda.scale.setScalar(Math.max(0.01, a));
    const ang = 0.6 * t + 0.09 * t * t; // acelera
    fichas.forEach((m, i) => {
      const th = ang + (i / 4) * Math.PI * 2;
      m.position.set(Math.cos(th) * 1.6, 0.35, Math.sin(th) * 1.6);
      m.quaternion.copy(camera.quaternion);
    });
  });
}

// ---------- 01 · ideas ----------
const IDEAS = ['3 errores al presupuestar', 'Antes y después de un sistema', 'Respondo a las 2 AM', 'Excel vs. sistema', 'Un día con mi CRM'];
const ideaX = (i) => (i < 3 ? -1.6 + i * 1.6 : -0.8 + (i - 3) * 1.6), ideaZ = (i) => (i < 3 ? 1.85 : 2.95), IDEA_Z = 2.4;
IDEAS.forEach((txt, i) => {
  const s = canvasTex(440, 300), elegida = i === 1;
  updaters.push((t) => {
    const sel = elegida && t > T.guion, k = String(sel);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = sel ? '#fef3c7' : '#f6f8fc'; ctx.fillRect(0, 0, 440, 300);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(0, 0, 440, 12);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#b45309'; ctx.font = `700 26px ${MONO}`; ctx.fillText(`IDEA ${String(i + 1).padStart(2, '0')}`, 28, 62);
    ctx.fillStyle = '#0f172a'; ctx.font = `700 40px ${SANS}`;
    const pal = txt.split(' '), mitad = Math.ceil(pal.length / 2);
    ctx.fillText(pal.slice(0, mitad).join(' '), 28, 150); ctx.fillText(pal.slice(mitad).join(' '), 28, 200);
    if (sel) { ctx.fillStyle = '#d97706'; ctx.font = `700 28px ${SANS}`; ctx.fillText('★ Elegida', 28, 268); }
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(1.4, 0.05, 0.95, 2, 0.02), std(0xffffff, { roughness: 0.8 })));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.91), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  f.rotation.x = -Math.PI / 2; f.position.y = 0.026; g.add(f);
  if (elegida) {
    const m = mesh(new RoundedBoxGeometry(1.5, 0.02, 1.05, 2, 0.03), glow(C.amber, 1.4), false); m.position.y = -0.02; g.add(m);
    updaters.push((t) => { const k = prog(t, T.guion, 0.4); m.visible = k > 0; m.scale.setScalar(lerp(0.85, 1, easeOutBack(k))); });
  }
  g.position.set(ideaX(i), 0.43, ideaZ(i));
  addPart(g, { t0: T.idea + 0.4 + i * 0.25, dur: 0.7, from: [0, 3, -1], spin: 0.5 });
});

// ---------- 02 · guión ----------
const GUION = { x: -2.9, z: -1.1, w: 4.4, d: 3.0 };
{
  const plate = mesh(new RoundedBoxGeometry(GUION.w, 0.08, GUION.d, 3, 0.03), std(0x1b2747, { metalness: 0.4 }));
  const s = canvasTex(1100, 750);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(GUION.w - 0.02, GUION.d - 0.02), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.041;
  const g = new THREE.Group(); g.add(plate, face); g.position.set(GUION.x, 0.48, GUION.z);
  addPart(g, { t0: T.guion, from: [0, 4, 0] });
  const ESC = [['0–3 s', 'Gancho: "Tu negocio funciona… a pesar de tus planillas"'], ['3–8 s', 'El antes: WhatsApp, Excel y cuaderno'], ['8–24 s', '4 pasos, uno por semana'], ['24–30 s', 'Cierre y llamado a la acción'], ['Caption', 'Listo, con hashtags']];
  updaters.push((t) => {
    const n = ESC.filter((_, j) => t > T.guion + 1.0 + j * 0.42).length, k = String(n);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#16213d'; ctx.fillRect(0, 0, 1100, 750);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#5eead4'; ctx.font = `700 32px ${MONO}`; ctx.fillText('GUIÓN · REEL 30 s', 50, 70);
    ctx.fillStyle = '#f1f5ff'; ctx.font = `700 44px ${SANS}`; ctx.fillText('Antes y después de un sistema', 50, 130);
    ESC.slice(0, n).forEach(([a, b], j) => {
      const y = 220 + j * 104;
      ctx.fillStyle = '#121c36'; rrect(ctx, 50, y - 50, 1000, 84, 14); ctx.fill();
      ctx.fillStyle = '#fbbf24'; ctx.font = `700 26px ${MONO}`; ctx.fillText(a, 76, y);
      ctx.fillStyle = '#e8eefb'; ctx.font = `600 27px ${SANS}`; ctx.fillText(b, 240, y);
    });
    s.tex.needsUpdate = true;
  });
}

// ---------- 03 · el video (celular con el reel renderizándose) ----------
const PHONE = { x: 1.3, z: -0.6 };
{
  const s = canvasTex(540, 960);
  updaters.push((t) => {
    const p = easeOut(prog(t, T.video + 0.8, 2.2)), k = p.toFixed(2);
    if (s.key === k) return; s.key = k;
    const { ctx } = s, g = ctx.createLinearGradient(0, 0, 0, 960);
    g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 540, 960);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.globalAlpha = clamp01(p * 1.5);
    ctx.fillStyle = '#fbbf24'; ctx.font = `700 120px ${SANS}`; ctx.fillText('30', 270, 300);
    ctx.fillStyle = '#f1f5ff'; ctx.font = `700 44px ${SANS}`; ctx.fillText('días para pasar', 270, 380); ctx.fillText('del Excel', 270, 436); ctx.fillText('a un sistema', 270, 492);
    ctx.globalAlpha = 1;
    if (p < 1) {
      ctx.fillStyle = 'rgba(0,0,0,.55)'; rrect(ctx, 60, 760, 420, 110, 20); ctx.fill();
      ctx.fillStyle = '#e8eefb'; ctx.font = `600 28px ${SANS}`; ctx.fillText(`Renderizando… ${Math.round(p * 100)} %`, 270, 805);
      ctx.fillStyle = '#334155'; rrect(ctx, 90, 830, 360, 16, 8); ctx.fill();
      ctx.fillStyle = '#2dd4bf'; rrect(ctx, 90, 830, Math.max(16, 360 * p), 16, 8); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(270, 650, 60, 0, 7); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.moveTo(250, 620); ctx.lineTo(250, 680); ctx.lineTo(300, 650); ctx.fill();
      ctx.fillStyle = '#34d399'; ctx.font = `700 30px ${SANS}`; ctx.fillText('Reel listo ✓', 270, 820);
    }
    s.tex.needsUpdate = true;
  });
  const body = mesh(new RoundedBoxGeometry(1.22, 2.2, 0.1, 4, 0.08), std(0x0d1426, { metalness: 0.7, roughness: 0.3 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.96), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); scr.position.z = 0.052;
  const tilt = new THREE.Group(); tilt.add(body, scr); tilt.position.y = 1.15; tilt.rotation.x = -0.1;
  const pie = mesh(new RoundedBoxGeometry(1.0, 0.06, 0.6, 2, 0.02), std(0x22335c, { metalness: 0.5 })); pie.position.set(0, 0.03, -0.12);
  const ph = new THREE.Group(); ph.add(tilt, pie); ph.scale.setScalar(1.4); ph.position.set(PHONE.x, 0.4, PHONE.z); ph.rotation.y = -0.1;
  addPart(ph, { t0: T.video, from: [0, 5, 0], ringR: 1.2 });
  // escenas que vuelan del guión al celular
  const r = azar(9);
  for (let i = 0; i < 5; i++) {
    const m = mesh(new RoundedBoxGeometry(0.5, 0.05, 0.85, 2, 0.02), glow([C.amber, C.blue, C.teal, 0xf472b6, C.green][i], 0.9), false); scene.add(m);
    const a = [GUION.x + (r() - 0.5) * 2, 0.6, GUION.z + (r() - 0.5) * 1.5];
    const claves = [{ p: a, ry: 0 }, { t: T.video + 0.2 + i * 0.18, dur: 0.7, p: [PHONE.x, 2.0, PHONE.z + 0.1], ry: 1.2, arc: 1.4 }];
    updaters.push((t) => { const ps = trayecto(claves, t), k = prog(t, claves[1].t, 0.7); m.visible = t > claves[1].t && k < 1; m.position.set(ps.x, ps.y, ps.z); m.rotation.y = ps.ry; });
  }
}

// ---------- 04 · publicación programada ----------
const MX = 2.6;
pantallaEnMastil({
  x: MX, z: -3.1, t0: T.publi,
  dibujar(s, t) {
    const td = t - (T.publi + 1.7), a = easeOut(clamp01(td / 1.6));
    const n = [0, 1, 2, 3, 4, 5, 6].filter((j) => td > 0.2 + j * 0.22).length, k = `${a.toFixed(2)}|${n}`;
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 720);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 34px ${SANS}`; ctx.fillText('Esta semana', 40, 62);
    ctx.fillStyle = '#34d399'; ctx.font = `600 24px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText(`${n} de 7 programados`, 1240, 60); ctx.textAlign = 'left';
    const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], COL = ['#fbbf24', '#4f8cff', '#2dd4bf', '#f472b6', '#34d399', '#a78bfa', '#fb923c'];
    DIAS.forEach((d, j) => {
      const x = 40 + j * 172;
      ctx.fillStyle = '#121c36'; rrect(ctx, x, 96, 160, 584, 14); ctx.fill();
      ctx.fillStyle = '#a9b8d6'; ctx.font = `600 26px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText(d, x + 80, 140);
      if (j < n) {
        ctx.fillStyle = COL[j]; rrect(ctx, x + 18, 170, 124, 220, 12); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(x + 66, 252); ctx.lineTo(x + 66, 308); ctx.lineTo(x + 104, 280); ctx.fill();
        ctx.fillStyle = '#f1f5ff'; ctx.font = `700 28px ${MONO}`; ctx.fillText('19:00', x + 80, 440);
        ctx.fillStyle = '#34d399'; ctx.font = `600 20px ${SANS}`; ctx.fillText('Programado ✓', x + 80, 480);
      }
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 16px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Ejemplo', 1240, 706); ctx.textAlign = 'left';
    s.tex.needsUpdate = true;
  },
});

lineaFlujo([ideaX(0) - 0.75, ideaZ(0)], [GUION.x + 0.6, GUION.z + GUION.d / 2 + 0.1], T.flow);
lineaFlujo([GUION.x + GUION.w / 2 + 0.1, GUION.z], [PHONE.x - 0.9, PHONE.z], T.flow + 0.1);
lineaFlujo([PHONE.x + 0.8, PHONE.z - 0.4], [MX + 0.3, -2.75], T.flow + 0.2);

iniciar({
  DURATION, T,
  gancho: { l1: '', l2: 'Este reel no lo edité yo.', nota: 'Lo hizo el sistema que enseña el curso', t0: 0.2, t2: 0.4, t1: 3.0 },
  cierre: { lema: 'Vos aprobás. El sistema hace el resto.', servicios: ['Ideas', 'Guiones', 'Videos', 'Publicación programada'],
    cta: 'Próximamente · Comentá REELS y te aviso primero' },
  STEPS: [
    { start: T.idea, t0: 8.2, t1: 11.1, title: 'La idea', sub: 'Claude te propone temas a partir de lo que vendés.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [0, 1.0, 1.2], tagText: 'Ideas' },
    { start: T.guion, t0: 12.2, t1: 15.1, title: 'El guión', sub: 'Escenas, texto en pantalla y caption, en tu tono.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [GUION.x, 1.0, GUION.z - 1.4], tagText: 'Guión' },
    { start: T.video, t0: 16.2, t1: 19.1, title: 'El video', sub: 'Se arma y se renderiza solo, en vertical.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [PHONE.x, 4.2, PHONE.z], tagText: 'Video' },
    { start: T.publi, t0: 20.2, t1: 23.1, title: 'La publicación', sub: 'Queda programada en tu calendario.',
      x: 110, y: 128, w: 760, noLeader: true, tag: [MX, 6.4, -3.1], tagText: 'Publicación' },
  ],
  CAM_H: [
    [0.0, 0, 1.4, 0.4, 9, 10, 26], [7.0, 0, 1.4, 0.4, 8.2, -6, 26],
    [8.0, 0, 0.4, IDEA_Z, 9.0, 0, 50], [11.0, 0, 0.4, IDEA_Z, 8.6, 6, 50],
    [12.0, GUION.x, 0.5, GUION.z, 7.8, 8, 60], [15.0, GUION.x, 0.5, GUION.z, 7.5, 14, 60],
    [16.0, PHONE.x, 2.0, PHONE.z, 7.0, -10, 10], [19.0, PHONE.x, 2.0, PHONE.z, 6.7, -4, 10],
    [20.0, MX, 4.6, -3.0, 12.4, 4, 8], [23.0, MX, 4.6, -3.0, 12.0, 0, 8],
    [24.4, 0.2, 2.3, -0.4, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.4, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, 0, 2.6, 0.4, 11.5, 10, 26], [7.0, 0, 2.4, 0.4, 10.5, -6, 26],
    [8.0, 0, 1.4, IDEA_Z - 0.9, 12.5, 0, 62], [11.0, 0, 1.4, IDEA_Z - 0.9, 12.0, 4, 62],
    [12.0, GUION.x, 2.4, GUION.z + 0.3, 11.5, 8, 60], [15.0, GUION.x, 2.4, GUION.z + 0.3, 11.0, 12, 60],
    [16.0, PHONE.x, 3.3, PHONE.z, 10.0, -10, 12], [19.0, PHONE.x, 3.3, PHONE.z, 9.6, -4, 12],
    [20.0, MX, 4.9, -3.0, 16.0, 5, 8], [23.0, MX, 4.9, -3.0, 15.5, 1, 8],
    [24.4, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
