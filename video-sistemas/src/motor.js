// Motor compartido de los cortos: escena, piezas que se ensamblan, cámara, rótulos, gancho y cierre con marca.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MARCA } from './config.js';
export { THREE, RoundedBoxGeometry };

export const QS = new URLSearchParams(location.search);
export const VERT = QS.get('formato') === 'vertical';
export const W = VERT ? 1080 : 1920, H = VERT ? 1920 : 1080;
const CAPTURE = QS.has('capture');

// ---------- utilidades ----------
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, t0, dur) => clamp01((t - t0) / dur);
export const easeOut = (p) => 1 - Math.pow(1 - p, 3);
export const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const easeOutBack = (p) => { const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
export const fmt = (n, dec = 0) => n.toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
export const pesos = (n) => `$ ${fmt(Math.round(n))}`;
export function azar(seed) { // generador determinístico (mismo resultado en cada render)
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const C = { bg: 0x0a0f1e, plate: 0x17223c, teal: 0x2dd4bf, blue: 0x4f8cff, amber: 0xfbbf24, green: 0x34d399 };
export const MONO = '"JetBrains Mono", "DejaVu Sans Mono", ui-monospace, monospace';
export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
export const EMOJI = '"Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif';

// ---------- escena ----------
const canvas = document.getElementById('gl');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

export const scene = new THREE.Scene();
scene.background = new THREE.Color(C.bg);
scene.fog = VERT ? new THREE.Fog(C.bg, 42, 100) : new THREE.Fog(C.bg, 26, 70);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
export const camera = new THREE.PerspectiveCamera(VERT ? 40 : 28, W / H, 0.1, 300);

scene.add(new THREE.HemisphereLight(0x9db8ff, 0x0b1020, 0.55));
const key = new THREE.DirectionalLight(0xffffff, 2.4);
key.position.set(7, 14, 9);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
scene.add(key);
const rim = new THREE.DirectionalLight(0x5b8cff, 1.1);
rim.position.set(-7, 5, -9);
scene.add(rim);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0x0b1122, roughness: 0.95, metalness: 0 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.03; floor.receiveShadow = true;
scene.add(floor);
const grid = new THREE.GridHelper(120, 120, 0x22335a, 0x141e38);
grid.position.y = -0.02;
scene.add(grid);

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.1, ...o });
export const glow = (color, i = 1.2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: i, roughness: 0.4 });
export const mesh = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; };

// ---------- piezas que se ensamblan ----------
export const updaters = [];   // funciones (t) que se llaman en cada cuadro
export const alCargar = [];   // dibujos estáticos: se hacen cuando las fuentes ya cargaron
const parts = [];
export function addPart(obj, { t0, dur = 0.95, from = [0, 6, 0], spin = 0, ringR = 0, parent = scene }) {
  const mats = [];
  obj.traverse((o) => { if (o.material && !mats.includes(o.material)) mats.push(o.material); });
  let ring = null;
  if (ringR) {
    ring = new THREE.Mesh(new THREE.RingGeometry(ringR * 0.93, ringR, 64),
      new THREE.MeshBasicMaterial({ color: C.teal, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(obj.position.x, 0.425, obj.position.z);
    scene.add(ring);
  }
  parts.push({ obj, t0, dur, from: new THREE.Vector3(...from), final: obj.position.clone(), rotY: obj.rotation.y, spin, mats, ring });
  parent.add(obj);
  return obj;
}
function updateParts(t) {
  for (const p of parts) {
    const k = prog(t, p.t0, p.dur);
    p.obj.visible = k > 0;
    const e = easeOut(k);
    p.obj.position.copy(p.final).addScaledVector(p.from, 1 - e);
    p.obj.rotation.y = p.rotY + p.spin * (1 - e);
    const a = clamp01(k / 0.3);
    for (const m of p.mats) { m.transparent = a < 1; m.opacity = a; }
    if (p.ring) {
      const q = prog(t, p.t0 + p.dur * 0.8, 0.8);
      p.ring.visible = q > 0 && q < 1;
      p.ring.scale.setScalar(lerp(0.6, 1.9, easeOut(q)));
      p.ring.material.opacity = 0.75 * (1 - q);
    }
  }
}

// Recorrido por poses: claves [{t, dur, p:[x,y,z], ry, arc}]. La primera es la pose inicial.
export function trayecto(claves, t) {
  const c0 = claves[0];
  let x = c0.p[0], y = c0.p[1], z = c0.p[2], ry = c0.ry || 0;
  for (let i = 1; i < claves.length; i++) {
    const k = claves[i];
    if (t <= k.t) break;
    const e = easeInOut(prog(t, k.t, k.dur));
    x = lerp(x, k.p[0], e); z = lerp(z, k.p[2], e); ry = lerp(ry, k.ry ?? ry, e);
    y = lerp(y, k.p[1], e) + (k.arc || 0) * Math.sin(Math.PI * e);
  }
  return { x, y, z, ry };
}

export function canvasTex(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, ctx: cv.getContext('2d'), tex, key: null };
}
export function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function lineas(ctx, texto, maxW) {
  const out = []; let l = '';
  for (const w of texto.split(' ')) { const p = l ? `${l} ${w}` : w; if (ctx.measureText(p).width > maxW && l) { out.push(l); l = w; } else l = p; }
  if (l) out.push(l);
  return out;
}

// Base sobre la que se arma todo
export function base(t0 = 0, dur = 1.2) {
  const g = new THREE.Group();
  const plate = mesh(new RoundedBoxGeometry(11.6, 0.4, 7.4, 6, 0.12), std(C.plate, { roughness: 0.5, metalness: 0.35 }));
  plate.position.y = 0.2;
  const trim = mesh(new RoundedBoxGeometry(11.72, 0.05, 7.52, 4, 0.025), glow(C.teal, 0.9), false);
  trim.position.y = 0.07;
  g.add(plate, trim);
  addPart(g, { t0, dur, from: [0, -3.5, 0] });
}

// Línea de datos sobre la base, con dos puntos que viajan de a hacia b
export function lineaFlujo(a, b, t0, { y = 0.412 } = {}) {
  const A = new THREE.Vector2(...a), d = new THREE.Vector2(...b).sub(A), ang = Math.atan2(d.y, d.x);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(d.length(), 0.02, 0.07), glow(C.teal, 0.7));
  bar.rotation.y = -ang; scene.add(bar);
  const dots = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), glow(0x99f6e4, 2.2)); scene.add(m); return m; });
  updaters.push((t) => {
    const k = easeOut(prog(t, t0, 0.8));
    bar.visible = k > 0; bar.scale.x = Math.max(0.001, k);
    const mid = A.clone().addScaledVector(d, k / 2); bar.position.set(mid.x, y, mid.y);
    dots.forEach((m, j) => {
      const u = ((((t - t0) * 0.55 + j / 2) % 1) + 1) % 1, q = A.clone().addScaledVector(d, u);
      m.visible = k >= 1; m.position.set(q.x, y + 0.06, q.y);
    });
  });
}

// Pantalla sobre un mástil (tableros)
export function pantallaEnMastil({ x, z, y = 4.6, t0, dibujar }) {
  const mast = new THREE.Group();
  const pole = mesh(new THREE.CylinderGeometry(0.1, 0.1, y - 1.9, 24), std(0x8fa3c8, { metalness: 0.85, roughness: 0.3 })); pole.position.y = (y - 1.9) / 2;
  const foot = mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.1, 40), std(0x22335c, { metalness: 0.5, roughness: 0.4 })); foot.position.y = 0.05;
  mast.add(pole, foot); mast.position.set(x, 0.4, z);
  addPart(mast, { t0, from: [0, 7, 0], ringR: 0.8 });
  const s = canvasTex(1280, 720);
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(5.6, 3.25, 0.16, 4, 0.07), std(0x101830, { metalness: 0.7, roughness: 0.3 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.36, 3.015), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.082; g.add(scr);
  g.position.set(x, y, z);
  addPart(g, { t0: t0 + 0.7, dur: 1.2, from: [0, 5.5, 0] });
  updaters.push((t) => dibujar(s, t));
}
// Tarjeta de indicador para tableros (lienzo 1280×720)
export function kpi(ctx, x, y, w, h, etiqueta, valor, sub, color, a = 1) {
  ctx.fillStyle = '#121c36'; rrect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.fillStyle = color; rrect(ctx, x, y, 6, h, 3); ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#8fa2c6'; ctx.font = `500 21px ${SANS}`; ctx.fillText(etiqueta, x + 28, y + 38);
  ctx.fillStyle = '#f1f5ff'; ctx.font = `700 50px ${SANS}`; ctx.fillText(valor, x + 28, y + 96);
  ctx.globalAlpha = a; ctx.fillStyle = color; ctx.font = `500 19px ${SANS}`; ctx.fillText(sub, x + 28, y + 130); ctx.globalAlpha = 1;
}

// ---------- arranque: cámara, rótulos, gancho, cierre ----------
// CAM: [t, tx, ty, tz, radio, azimut°, elevación°]; tramos pares son traslados, impares deriva lenta.
export function iniciar({ DURATION, T, STEPS, CAM_H, CAM_V, gancho, cierre }) {
  const M = { ...MARCA, ...(cierre.marca || {}) }; // un corto puede cambiar nombre o rol del cierre (p. ej. la academia)
  const CAM = VERT ? CAM_V : CAM_H;
  function updateCamera(t) {
    let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
    const a = CAM[i], b = CAM[i + 1];
    let k = clamp01((t - a[0]) / (b[0] - a[0]));
    if (i % 2 === 0) k = easeInOut(k);
    const v = a.map((x, j) => lerp(x, b[j], k));
    const az = (v[5] * Math.PI) / 180, el = (v[6] * Math.PI) / 180;
    camera.position.set(v[1] + v[4] * Math.sin(az) * Math.cos(el), v[2] + v[4] * Math.sin(el), v[3] + v[4] * Math.cos(az) * Math.cos(el));
    camera.lookAt(v[1], v[2], v[3]);
    camera.updateMatrixWorld();
  }
  const project = (p) => { const v = p.clone().project(camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; };

  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg', N = STEPS.length, dos = (n) => String(n).padStart(2, '0');
  $('stage').classList.toggle('vertical', VERT);
  for (const el of [$('stage'), canvas]) { el.style.width = `${W}px`; el.style.height = `${H}px`; }
  $('leaders').setAttribute('width', W); $('leaders').setAttribute('height', H);
  STEPS.forEach((s, i) => {
    if (VERT) Object.assign(s, { x: 80, y: 270, w: 900, noLeader: true, tag: s.tagV || s.tag });
    const el = document.createElement('div'); el.className = 'callout';
    el.style.cssText = `left:${s.x}px;top:${s.y}px;width:${s.w}px`;
    el.innerHTML = `<div class="num">${dos(i + 1)} / ${dos(N)}</div><div class="title">${s.title}</div><div class="sub">${s.sub}</div>`;
    $('labels').appendChild(el); s.el = el;
    s.path = document.createElementNS(NS, 'path'); s.path.setAttribute('pathLength', '1'); s.path.setAttribute('stroke-dasharray', '1');
    s.dot = document.createElementNS(NS, 'circle'); s.dot.setAttribute('r', '6');
    $('leaders').append(s.path, s.dot);
    const tag = document.createElement('div'); tag.className = 'tag'; tag.innerHTML = `<b>${dos(i + 1)}</b>${s.tagText || s.title}`;
    $('labels').appendChild(tag); s.tagEl = tag;
    s.anchorV = new THREE.Vector3(...(s.anchor || [0, 0, 0])); s.tagV3 = new THREE.Vector3(...s.tag);
  });
  $('gancho').innerHTML = (gancho.num ? '<div class="num">0</div>' : '') + `<div class="l1">${gancho.l1}</div><div class="l2">${gancho.l2}</div>`
    + (gancho.nota ? `<div class="nota">${gancho.nota}</div>` : '');
  const gNum = document.querySelector('#gancho .num'), gL1 = document.querySelector('#gancho .l1'),
    gL2 = document.querySelector('#gancho .l2'), gNota = document.querySelector('#gancho .nota');
  $('brand').textContent = M.lineas.join(' · ');
  $('pips').innerHTML = '<span class="lbl"></span>' + STEPS.map(() => '<span class="pip"><i></i></span>').join('');
  $('end').innerHTML = `<div class="blk a"><div class="lema">${cierre.lema}</div><div class="rule"></div>
    <div class="serv">${cierre.servicios.map((x) => `<em>${x}</em>`).join('<span>·</span>')}</div></div>
    <div class="blk b"><div class="marca">${M.lineas.join('<span>·</span>')}</div>
    <div class="nombre">${M.nombre}</div><div class="rol">${M.rol}</div>
    <div class="web">${M.web}<i>→</i></div>${cierre.cta ? `<div class="cta">${cierre.cta}</div>` : ''}</div>`;
  const pipEls = [...document.querySelectorAll('#pips .pip i')], pipLbl = document.querySelector('#pips .lbl');
  const endA = document.querySelector('#end .a'), kidsA = [...endA.children], kidsB = [...document.querySelectorAll('#end .b > *')];

  const aparecer = (el, t, t0, t1, dy = 24) => {
    if (!el) return;
    const k = prog(t, t0, 0.6);
    el.style.opacity = Math.min(k, 1 - prog(t, t1, 0.5));
    el.style.transform = `translateY(${(1 - easeOut(k)) * dy}px)`;
  };
  function updateOverlay(t) {
    // gancho
    aparecer(gNum, t, gancho.t0, gancho.t1);
    aparecer(gL1, t, gancho.t0 + 0.35, gancho.t1);
    aparecer(gL2, t, gancho.t2, gancho.t1);
    aparecer(gNota, t, gancho.t0 + 0.9, gancho.t1);
    if (gNum) gNum.textContent = fmt(Math.round(gancho.num * easeOut(prog(t, gancho.t0, 1.3))));
    // HUD
    const hud = Math.min(prog(t, STEPS[0].start, 0.6), 1 - prog(t, T.end - 0.4, 0.6));
    $('pips').style.opacity = hud; $('brand').style.opacity = hud * 0.9;
    let cur = 0;
    STEPS.forEach((s, i) => {
      const next = i < N - 1 ? STEPS[i + 1].start : T.flow;
      pipEls[i].style.width = `${prog(t, s.start, next - s.start) * 100}%`;
      if (t >= s.start) cur = i + 1;
      const a = Math.min(prog(t, s.t0, 0.5), 1 - prog(t, s.t1, 0.4));
      s.el.style.opacity = a;
      s.el.style.transform = `translateY(${(1 - easeOut(prog(t, s.t0, 0.6))) * 18}px)`;
      const show = a > 0 && !s.noLeader;
      s.path.style.display = s.dot.style.display = show ? '' : 'none';
      if (show) {
        const [ax, ay] = project(s.anchorV), ly = s.y + 62, lx = s.side === 'L' ? s.x - 16 : s.x + s.w + 16, ex = s.side === 'L' ? lx - 50 : lx + 50;
        s.path.setAttribute('d', `M${ax.toFixed(1)},${ay.toFixed(1)} L${ex},${ly} L${lx},${ly}`);
        s.path.style.strokeDashoffset = 1 - easeOut(prog(t, s.t0, 0.6));
        s.path.style.opacity = s.dot.style.opacity = a;
        s.dot.setAttribute('cx', ax); s.dot.setAttribute('cy', ay);
      }
      const ta = Math.min(prog(t, T.tags + i * 0.12, 0.4), 1 - prog(t, T.end - 0.5, 0.5));
      s.tagEl.style.opacity = ta;
      if (ta > 0) {
        const [x, y] = project(s.tagV3);
        s.tagEl.style.left = `${x}px`; s.tagEl.style.top = `${y - 14 + (1 - easeOut(prog(t, T.tags + i * 0.12, 0.5))) * 14}px`;
      }
    });
    pipLbl.textContent = `${dos(Math.max(1, cur))} / ${dos(N)}`;
    // cierre
    $('end').style.opacity = prog(t, T.end, 1.0);
    const stagger = (els, t0) => els.forEach((el, i) => {
      const k = prog(t, t0 + i * 0.26, 0.8);
      el.style.opacity = k; el.style.transform = `translateY(${(1 - easeOut(k)) * 26}px)`;
    });
    stagger(kidsA, T.end + 0.4); stagger(kidsB, T.brand);
    endA.style.opacity = 1 - prog(t, T.brand - 0.5, 0.4);
  }

  function renderFrame(t) {
    updateCamera(t);
    updateParts(t);
    for (const u of updaters) u(t);
    updateOverlay(t);
    renderer.render(scene, camera);
  }
  window.renderFrame = renderFrame;
  window.DURATION = DURATION;

  if (!CAPTURE) {
    const fit = () => { const s = Math.min(innerWidth / W, innerHeight / H); $('stage').style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`; };
    addEventListener('resize', fit); fit();
  }
  const FUENTES = ['400', '500', '600', '700'].map((w) => `${w} 20px Inter`).concat(['400', '700'].map((w) => `${w} 20px "JetBrains Mono"`), ['20px "Noto Color Emoji"']);
  Promise.all(FUENTES.map((f) => document.fonts.load(f))).catch(() => {}).then(() => {
    alCargar.forEach((f) => f());
    renderFrame(0); window.READY = true;
    if (!CAPTURE) {
      const t0 = performance.now();
      const loop = (now) => { renderFrame(((now - t0) / 1000) % (DURATION + 1.5)); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  });
}
