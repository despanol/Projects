// Corto 2 · Tienda online: catálogo, carrito, pago con Mercado Pago, stock y pedidos.
// Productos, precios, pedidos y totales: ejemplos (pesos argentinos). Las cuentas cierran entre sí.
import {
  THREE, RoundedBoxGeometry, scene, camera, std, glow, mesh, addPart, updaters, alCargar, canvasTex, rrect, lineas, base, lineaFlujo,
  pantallaEnMastil, kpi, prog, easeOut, easeInOut, easeOutBack, clamp01, lerp, fmt, pesos, azar, C, SANS, MONO, EMOJI, iniciar, VERT,
} from './motor.js';

const DURATION = 35;
const T = { catalogo: 4.6, carrito: 9.0, pago: 12.8, stock: 17.0, panel: 20.6, flow: 24.6, tags: 25.6, end: 27.8, brand: 30.3 };
base(0, 1.0);

const PRODUCTOS = [ // [emoji, nombre, precio, stock, color de fondo]
  ['👟', 'Zapatillas urbanas', 89900, 12, '#dbeafe'], ['🎒', 'Mochila 25 L', 54500, 8, '#dcfce7'], ['🎧', 'Auriculares inalámbricos', 39900, 15, '#ede9fe'],
  ['🧉', 'Mate de calabaza', 18900, 3, '#fef3c7'], ['🧥', 'Campera rompeviento', 74300, 6, '#fee2e2'], ['🧢', 'Gorra', 15900, 20, '#cffafe'],
];
const COMPRA = [0, 3];                                            // zapatillas + mate
const TOTAL = COMPRA.reduce((a, i) => a + PRODUCTOS[i][2], 0);  // $ 108.800
const MP = '#009ee3';

// ---------- gancho: las mismas preguntas de siempre ----------
{
  const PREG = ['¿Precio?', '¿Tenés stock?', '¿Cómo pago?', '¿Hacen envíos?', '¿Sigue disponible?', '¿Precio?', '¿Aceptan tarjeta?', '¿Tenés talle 42?'];
  const rnd = azar(3);
  PREG.forEach((q, i) => {
    const s = canvasTex(520, 170);
    alCargar.push(() => {
      const { ctx } = s; ctx.clearRect(0, 0, 520, 170);
      ctx.fillStyle = '#ffffff'; rrect(ctx, 6, 6, 508, 130, 34); ctx.fill();
      ctx.beginPath(); ctx.moveTo(60, 130); ctx.lineTo(40, 166); ctx.lineTo(100, 130); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = `600 50px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q, 260, 74);
      s.tex.needsUpdate = true;
    });
    const mat = new THREE.MeshBasicMaterial({ map: s.tex, transparent: true, depthWrite: false, toneMapped: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.57), mat); scene.add(m);
    const p0 = VERT
      ? new THREE.Vector3((i % 2 - 0.5) * 2.4 + (rnd() - 0.5) * 0.6, 1.0 + Math.floor(i / 2) * 0.95 + rnd() * 0.3, -0.6 + (rnd() - 0.5) * 1.6)
      : new THREE.Vector3((i % 4 - 1.5) * 2.3 + (rnd() - 0.5) * 0.8, 1.2 + Math.floor(i / 4) * 1.15 + rnd() * 0.5, -0.6 + (rnd() - 0.5) * 2.2);
    const tIn = 0.45 + i * 0.22, tOut = T.catalogo - 0.35 + i * 0.04;
    updaters.push((t) => {
      const kin = prog(t, tIn, 0.45), kout = easeInOut(prog(t, tOut, 0.7));
      m.visible = kin > 0 && kout < 1;
      m.quaternion.copy(camera.quaternion);
      m.position.copy(p0); m.position.y += 0.08 * Math.sin(t * 2 + i) + kout * 3;
      m.scale.setScalar(Math.max(0.001, easeOutBack(kin)));
      mat.opacity = 1 - kout;
    });
  });
}

// ---------- 01 catálogo ----------
const RACK = { x: -3.45, z: -1.4, tilt: -0.5 };
const rack = new THREE.Group(); rack.position.set(RACK.x, 0.4, RACK.z); scene.add(rack);
const rackIn = new THREE.Group(); rackIn.rotation.x = RACK.tilt; rack.add(rackIn);
{
  const tabla = mesh(new RoundedBoxGeometry(4.1, 3.2, 0.1, 3, 0.04), std(0x1b2747, { metalness: 0.4, roughness: 0.45 }));
  tabla.position.y = 1.65;
  addPart(tabla, { t0: T.catalogo, from: [0, 5, 0], parent: rackIn });
  const pata = mesh(new RoundedBoxGeometry(0.12, 1.5, 0.12, 2, 0.04), std(0x8fa3c8, { metalness: 0.8, roughness: 0.3 }));
  pata.position.set(0, 0.72, -1.15); pata.rotation.x = 0.4;
  addPart(pata, { t0: T.catalogo, from: [0, 5, 0], parent: rack });
}
const tarjetas = PRODUCTOS.map(([emo, nombre, precio, stock, fondo], i) => {
  const s = canvasTex(460, 560);
  alCargar.push(() => {
    const { ctx } = s;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 460, 560);
    ctx.fillStyle = fondo; rrect(ctx, 18, 18, 424, 280, 22); ctx.fill();
    ctx.font = `180px ${EMOJI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(emo, 230, 166);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f172a'; ctx.font = `600 32px ${SANS}`;
    lineas(ctx, nombre, 410).forEach((l, j) => ctx.fillText(l, 26, 350 + j * 38));
    ctx.font = `700 44px ${SANS}`; ctx.fillText(pesos(precio), 26, 470);
    const bajo = stock <= 3, txt = bajo ? `¡Últimas ${stock}!` : `Stock: ${stock}`;
    ctx.font = `600 24px ${SANS}`; const w = ctx.measureText(txt).width + 30;
    ctx.fillStyle = bajo ? '#fef3c7' : '#dcfce7'; rrect(ctx, 26, 494, w, 42, 21); ctx.fill();
    ctx.fillStyle = bajo ? '#b45309' : '#15803d'; ctx.fillText(txt, 41, 523);
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(1.15, 1.4, 0.05, 2, 0.03), std(0xffffff, { roughness: 0.8 })));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.11, 1.36), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.85 }));
  face.position.z = 0.027; g.add(face);
  g.position.set((i % 3 - 1) * 1.3, 2.4 - Math.floor(i / 3) * 1.52, 0.08);
  addPart(g, { t0: T.catalogo + 0.6 + i * 0.16, from: [0, 0, 4], parent: rackIn });
  return g;
});

// ---------- 02 carrito ----------
const CART = { x: 0.3, z: 1.75 };
const metal = () => std(0x9fb4dc, { metalness: 0.85, roughness: 0.28 });
{
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, rx = 0, rz = 0) => { const m = mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); return m; };
  const rej = canvasTex(256, 256);
  { const c = rej.ctx; c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff';
    for (let k = 0; k <= 8; k++) { c.fillRect(k * 32 - 3, 0, 6, 256); c.fillRect(0, k * 32 - 3, 256, 6); }
    c.fillRect(0, 0, 256, 14); c.fillRect(0, 242, 256, 14); c.fillRect(0, 0, 14, 256); c.fillRect(242, 0, 14, 256); }
  rej.tex.colorSpace = THREE.NoColorSpace; rej.tex.wrapS = rej.tex.wrapT = THREE.RepeatWrapping; rej.tex.repeat.set(2, 1);
  const malla = std(0x6f9bff, { metalness: 0.7, roughness: 0.3, alphaMap: rej.tex, alphaTest: 0.5, side: THREE.DoubleSide });
  add(new THREE.BoxGeometry(1.3, 0.04, 0.8), malla, 0, 0.75, 0);                      // fondo
  add(new THREE.BoxGeometry(1.42, 0.62, 0.04), malla, 0.04, 1.06, 0.42);              // laterales
  add(new THREE.BoxGeometry(1.42, 0.62, 0.04), malla, 0.04, 1.06, -0.42);
  add(new THREE.BoxGeometry(0.04, 0.62, 0.84), malla, 0.72, 1.06, 0);                 // frente
  add(new THREE.BoxGeometry(0.04, 0.5, 0.84), malla, -0.66, 1.0, 0, 0, -0.12);        // atrás
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 12), glow(C.teal, 1.2), -0.72, 1.36, 0, Math.PI / 2);  // manija
  add(new THREE.BoxGeometry(0.22, 0.04, 0.04), metal(), -0.74, 1.4, 0.4, 0, 0.3);
  add(new THREE.BoxGeometry(0.22, 0.04, 0.04), metal(), -0.74, 1.4, -0.4, 0, 0.3);
  add(new THREE.BoxGeometry(1.2, 0.04, 0.04), metal(), 0, 0.42, 0.36);                // chasis
  add(new THREE.BoxGeometry(1.2, 0.04, 0.04), metal(), 0, 0.42, -0.36);
  for (const [x, z] of [[-0.5, 0.36], [0.5, 0.36], [-0.5, -0.36], [0.5, -0.36]]) {
    add(new THREE.BoxGeometry(0.04, 0.34, 0.04), metal(), x, 0.58, z);
    add(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 20), std(0x1f2937, { roughness: 0.6 }), x, 0.11, z, Math.PI / 2);
  }
  g.position.set(CART.x, 0.4, CART.z); g.rotation.y = -0.45;
  addPart(g, { t0: T.carrito, from: [-5, 0, 0], ringR: 1.2 });
  // los productos viajan de la vidriera al carrito
  COMPRA.forEach((pi, j) => {
    const s = canvasTex(160, 160);
    alCargar.push(() => {
      s.ctx.fillStyle = PRODUCTOS[pi][4]; s.ctx.fillRect(0, 0, 160, 160);
      s.ctx.font = `110px ${EMOJI}`; s.ctx.textAlign = 'center'; s.ctx.textBaseline = 'middle'; s.ctx.fillText(PRODUCTOS[pi][0], 80, 86);
      s.tex.needsUpdate = true;
    });
    const caja = mesh(new RoundedBoxGeometry(0.42, 0.42, 0.42, 3, 0.05), new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.7 }));
    scene.add(caja);
    const t0 = T.carrito + 1.1 + j * 0.7, A = new THREE.Vector3(), B = new THREE.Vector3(CART.x - 0.1 + j * 0.35, 1.05 + 0.25, CART.z - 0.05 * j);
    updaters.push((t) => {
      const k = prog(t, t0, 0.85); caja.visible = k > 0;
      if (!caja.visible) return;
      tarjetas[pi].getWorldPosition(A);
      const e = easeInOut(k); caja.position.lerpVectors(A, B, e); caja.position.y += Math.sin(Math.PI * e) * 1.6;
      caja.rotation.set(e * 2.2, e * 3.1, 0); if (k >= 1) caja.rotation.set(0, 0.4 * j, 0);
    });
  });
  // contador del carrito
  const s = canvasTex(256, 128);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: s.tex, toneMapped: false, depthTest: false }));
  spr.position.set(CART.x + 0.2, 2.25, CART.z); scene.add(spr);
  updaters.push((t) => {
    const n = (t > T.carrito + 1.95) + (t > T.carrito + 2.65), k = prog(t, T.carrito + 1.95, 0.4);
    spr.visible = k > 0 && (t < T.stock || (t > T.flow && t < T.end)); spr.scale.set(0.8 * easeOutBack(k) + 0.001, 0.4 * easeOutBack(k) + 0.001, 1);
    const key = String(n); if (s.key === key) return; s.key = key;
    const { ctx } = s; ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = '#fbbf24'; rrect(ctx, 4, 14, 248, 100, 50); ctx.fill();
    ctx.fillStyle = '#1c1206'; ctx.font = `700 46px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(n), 176, 68);
    ctx.font = `52px ${EMOJI}`; ctx.fillText('🛒', 84, 66);
    s.tex.needsUpdate = true;
  });
}

// ---------- 03 pago con Mercado Pago ----------
const PAGO = { x: 1.7, z: -1.3 };
{
  const s = canvasTex(600, 800);
  const tToque = T.pago + 1.65, tOk = T.pago + 2.3;
  updaters.push((t) => {
    const st = (t > tToque) + (t > tOk), key = String(st);
    if (s.key === key) return; s.key = key;
    const { ctx } = s;
    ctx.fillStyle = '#f6f8fc'; ctx.fillRect(0, 0, 600, 800);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f172a'; ctx.font = `700 40px ${SANS}`; ctx.fillText('Finalizar compra', 36, 78);
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(36, 104, 528, 2);
    COMPRA.forEach((pi, j) => {
      const [emo, nombre, precio, , fondo] = PRODUCTOS[pi], y = 136 + j * 104;
      ctx.fillStyle = fondo; rrect(ctx, 36, y, 80, 80, 16); ctx.fill();
      ctx.font = `50px ${EMOJI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(emo, 76, y + 43);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#0f172a'; ctx.font = `600 26px ${SANS}`; ctx.fillText(nombre, 136, y + 34);
      ctx.fillStyle = '#64748b'; ctx.font = `500 21px ${SANS}`; ctx.fillText('1 unidad', 136, y + 66);
      ctx.fillStyle = '#0f172a'; ctx.font = `600 26px ${MONO}`; ctx.textAlign = 'right'; ctx.fillText(pesos(precio), 564, y + 50); ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(36, 352, 528, 2);
    ctx.fillStyle = '#64748b'; ctx.font = `500 24px ${SANS}`; ctx.fillText('Envío', 36, 396);
    ctx.fillStyle = '#15803d'; ctx.textAlign = 'right'; ctx.fillText('Gratis', 564, 396); ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a'; ctx.font = `700 32px ${SANS}`; ctx.fillText('Total', 36, 452);
    ctx.font = `700 34px ${MONO}`; ctx.textAlign = 'right'; ctx.fillText(pesos(TOTAL), 564, 452); ctx.textAlign = 'left';
    if (st < 2) {
      ctx.fillStyle = st === 1 ? '#0077b6' : MP; rrect(ctx, 36, 496, 528, 92, 18); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 31px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText('Pagar con Mercado Pago', 300, 553);
      ctx.fillStyle = '#64748b'; ctx.font = `500 21px ${SANS}`;
      ctx.fillText('Tarjeta de crédito · Débito · Dinero en cuenta', 300, 634); ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#dcfce7'; rrect(ctx, 36, 496, 528, 160, 18); ctx.fill();
      ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(100, 576, 34, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(84, 578); ctx.lineTo(96, 590); ctx.lineTo(118, 564); ctx.stroke();
      ctx.fillStyle = '#14532d'; ctx.font = `700 32px ${SANS}`; ctx.fillText('Pago aprobado', 156, 566);
      ctx.fillStyle = '#166534'; ctx.font = `500 22px ${SANS}`; ctx.fillText('Pedido #1043 · Mercado Pago', 156, 602);
      ctx.fillStyle = '#64748b'; ctx.font = `500 21px ${SANS}`; ctx.textAlign = 'center';
      ctx.fillText('Te enviamos el comprobante por mail', 300, 700); ctx.textAlign = 'left';
    }
    s.tex.needsUpdate = true;
  });
  const body = mesh(new RoundedBoxGeometry(2.1, 2.76, 0.1, 4, 0.08), std(0x0d1426, { metalness: 0.7, roughness: 0.3 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 2.64), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }));
  scr.position.z = 0.052;
  const tilt = new THREE.Group(); tilt.add(body, scr); tilt.position.y = 1.46; tilt.rotation.x = -0.1;
  const pie = mesh(new RoundedBoxGeometry(1.6, 0.06, 0.6, 2, 0.02), std(0x22335c, { metalness: 0.5 })); pie.position.set(0, 0.03, -0.14);
  const g = new THREE.Group(); g.add(tilt, pie); g.position.set(PAGO.x, 0.4, PAGO.z); g.rotation.y = -0.12;
  addPart(g, { t0: T.pago, from: [0, 6, 0], ringR: 1.3 });
  // tarjeta que toca el botón de pago
  const tc = canvasTex(344, 216);
  alCargar.push(() => {
    const { ctx } = tc; const gr = ctx.createLinearGradient(0, 0, 344, 216); gr.addColorStop(0, '#4338ca'); gr.addColorStop(1, '#0ea5e9');
    ctx.fillStyle = gr; rrect(ctx, 0, 0, 344, 216, 22); ctx.fill();
    ctx.fillStyle = '#fcd34d'; rrect(ctx, 30, 70, 54, 42, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `600 26px ${MONO}`; ctx.fillText('•••• •••• •••• 4521', 30, 166);
    tc.tex.needsUpdate = true;
  });
  const card = mesh(new RoundedBoxGeometry(0.86, 0.54, 0.025, 2, 0.04), new THREE.MeshStandardMaterial({ map: tc.tex, roughness: 0.4, metalness: 0.2 }));
  scene.add(card);
  const A = new THREE.Vector3(PAGO.x + 2.5, 3.2, PAGO.z + 2.0), B = new THREE.Vector3(PAGO.x - 0.05, 1.55, PAGO.z + 0.45);
  updaters.push((t) => {
    const kin = prog(t, T.pago + 0.9, 0.75), kout = prog(t, tToque + 0.15, 0.6);
    card.visible = kin > 0 && kout < 1;
    card.position.lerpVectors(A, B, easeInOut(kin)).lerp(A, easeInOut(kout) * 0.8);
    card.rotation.set(-0.15, -0.12 + (1 - kin) * 0.8, (1 - kin) * 0.5);
  });
}

// ---------- 04 stock ----------
const SHELF = { x: 4.45, z: -1.35 };
{
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z) => { const m = mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  for (const x of [-0.95, 0.95]) for (const z of [-0.32, 0.32]) add(new THREE.BoxGeometry(0.06, 2.0, 0.06), metal(), x, 1.0, z);
  for (const y of [0.55, 1.35]) add(new RoundedBoxGeometry(2.0, 0.05, 0.72, 2, 0.02), std(0x22335c, { metalness: 0.5 }), 0, y, 0);
  const carton = std(0xc89b62, { roughness: 0.85 });
  const cajas = [];
  for (let j = 0; j < 4; j++) cajas.push(add(new RoundedBoxGeometry(0.42, 0.26, 0.6, 2, 0.02), carton, -0.66 + j * 0.44, 0.71, 0));   // zapatillas
  for (let j = 0; j < 4; j++) cajas.push(add(new RoundedBoxGeometry(0.42, 0.26, 0.6, 2, 0.02), carton, -0.66 + j * 0.44, 0.97, 0));
  for (let j = 0; j < 3; j++) cajas.push(add(new RoundedBoxGeometry(0.3, 0.3, 0.3, 2, 0.02), carton, -0.5 + j * 0.42, 1.53, 0));      // mates
  g.position.set(SHELF.x, 0.4, SHELF.z); g.rotation.y = -0.35;
  addPart(g, { t0: T.stock, from: [6, 0, 0], ringR: 1.3 });
  // salen una caja de zapatillas y un mate
  [[cajas[7], T.stock + 1.0], [cajas[10], T.stock + 1.45]].forEach(([caja, t0]) => {
    const A = new THREE.Vector3(), B = new THREE.Vector3(CART.x, 1.4, CART.z);
    let guardada = false;
    updaters.push((t) => {
      if (!guardada) { caja.getWorldPosition(A); guardada = t > 0; }
      const k = prog(t, t0, 0.9);
      if (k <= 0) { caja.visible = true; caja.scale.setScalar(1); return; }
      const e = easeInOut(k); const p = new THREE.Vector3().lerpVectors(A, B, e); p.y += Math.sin(Math.PI * e) * 1.4;
      g.worldToLocal(p); caja.position.copy(p); caja.scale.setScalar(Math.max(0.001, 1 - 0.7 * e)); caja.visible = k < 1;
    });
  });
  // cartel de stock
  const s = canvasTex(720, 340);
  updaters.push((t) => {
    const a = t > T.stock + 1.6, b = t > T.stock + 2.05, key = `${a}${b}`;
    if (s.key === key) return; s.key = key;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 720, 340);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#2dd4bf'; ctx.beginPath(); ctx.arc(44, 54, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 32px ${SANS}`; ctx.fillText('Stock en tiempo real', 66, 66);
    const fila = (y, emo, nombre, antes, despues, ok, alerta) => {
      ctx.fillStyle = '#121c36'; rrect(ctx, 24, y, 672, 104, 16); ctx.fill();
      ctx.font = `50px ${EMOJI}`; ctx.fillText(emo, 44, y + 70);
      ctx.fillStyle = '#e8eefb'; ctx.font = `600 27px ${SANS}`; ctx.fillText(nombre, 116, y + 44);
      if (alerta && ok) { ctx.fillStyle = '#fbbf24'; ctx.font = `600 20px ${SANS}`; ctx.fillText('⚠ Stock bajo: avisar para reponer', 116, y + 80); }
      ctx.font = `700 40px ${MONO}`; ctx.textAlign = 'right';
      ctx.fillStyle = ok ? (alerta ? '#fbbf24' : '#34d399') : '#e8eefb'; ctx.fillText(String(ok ? despues : antes), 672, y + 66);
      if (ok) { ctx.fillStyle = '#5d6f96'; ctx.font = `500 26px ${MONO}`; ctx.fillText(`${antes} →`, 616, y + 64); }
      ctx.textAlign = 'left';
    };
    fila(98, '👟', 'Zapatillas urbanas', 12, 11, a, false);
    fila(218, '🧉', 'Mate de calabaza', 3, 2, b, true);
    s.tex.needsUpdate = true;
  });
  const cartel = new THREE.Group();
  cartel.add(mesh(new RoundedBoxGeometry(2.3, 1.1, 0.06, 2, 0.03), std(0x101830, { metalness: 0.6 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.04), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); scr.position.z = 0.032; cartel.add(scr);
  cartel.position.set(SHELF.x, 3.05, SHELF.z); cartel.rotation.y = -0.35;
  addPart(cartel, { t0: T.stock + 0.6, from: [0, 3, 0] });
}

// ---------- 05 panel de pedidos ----------
pantallaEnMastil({
  x: 0.4, z: -3.05, t0: T.panel,
  dibujar(s, t) {
    const td = t - (T.panel + 1.7), a = easeOut(clamp01(td / 1.6)), k = a.toFixed(3);
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, 1280, 720);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eefb'; ctx.font = `700 34px ${SANS}`; ctx.fillText('Pedidos', 40, 62);
    const tw = ctx.measureText('Pedidos').width;
    ctx.fillStyle = '#7f92b8'; ctx.font = `500 22px ${SANS}`; ctx.fillText('Hoy', 40 + tw + 22, 61);
    ctx.fillStyle = '#2dd4bf'; ctx.beginPath(); ctx.arc(1064, 52, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fb0d0'; ctx.font = `500 20px ${SANS}`; ctx.fillText('Actualizado hoy', 1082, 59);
    kpi(ctx, 40, 92, 384, 150, 'Ventas del día', pesos(1284600 * a), '23 pedidos', '#34d399', a);
    kpi(ctx, 448, 92, 384, 150, 'Ticket promedio', pesos(55852 * a), 'Ventas del día ÷ pedidos', '#4f8cff', a);
    kpi(ctx, 856, 92, 384, 150, 'Pagos aprobados', `${Math.round(23 * a)} de 23`, 'Mercado Pago', MP, a);
    // últimos pedidos
    ctx.fillStyle = '#121c36'; rrect(ctx, 40, 266, 800, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Últimos pedidos', 68, 308);
    [['#1043', 'Laura G.', TOTAL, 'Pagado', '#34d399'], ['#1042', 'Martín R.', 54500, 'Preparando', '#fbbf24'],
      ['#1041', 'Carla V.', 39900, 'Enviado', '#4f8cff'], ['#1040', 'Diego L.', 74300, 'Entregado', '#94a3b8']].forEach(([n, cli, imp, est, col], j) => {
      const y = 330 + j * 84;
      ctx.globalAlpha = clamp01((td - j * 0.18) / 0.5);
      if (j === 0) { ctx.fillStyle = 'rgba(45,212,191,.1)'; rrect(ctx, 56, y, 768, 70, 12); ctx.fill(); }
      ctx.fillStyle = '#8fa2c6'; ctx.font = `600 22px ${MONO}`; ctx.fillText(n, 76, y + 44);
      ctx.fillStyle = '#e8eefb'; ctx.font = `500 23px ${SANS}`; ctx.fillText(cli, 190, y + 44);
      ctx.font = `600 23px ${MONO}`; ctx.textAlign = 'right'; ctx.fillText(pesos(imp), 560, y + 44); ctx.textAlign = 'left';
      ctx.font = `600 20px ${SANS}`; const w = ctx.measureText(est).width + 30;
      ctx.fillStyle = col + '2a'; rrect(ctx, 600, y + 16, w, 38, 19); ctx.fill();
      ctx.fillStyle = col; ctx.fillText(est, 615, y + 42);
      ctx.globalAlpha = 1;
    });
    // alerta de stock
    ctx.fillStyle = '#121c36'; rrect(ctx, 864, 266, 376, 414, 16); ctx.fill();
    ctx.fillStyle = '#c9d5ee'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Alertas', 892, 308);
    ctx.globalAlpha = clamp01((td - 0.6) / 0.5);
    ctx.fillStyle = '#fbbf24'; rrect(ctx, 892, 340, 8, 120, 4); ctx.fill();
    ctx.font = `44px ${EMOJI}`; ctx.fillText('🧉', 920, 396);
    ctx.fillStyle = '#f1f5ff'; ctx.font = `600 23px ${SANS}`; ctx.fillText('Mate de calabaza', 980, 384);
    ctx.fillStyle = '#fbbf24'; ctx.font = `600 21px ${SANS}`; ctx.fillText('Quedan 2 unidades', 920, 440);
    ctx.globalAlpha = clamp01((td - 0.9) / 0.5);
    ctx.fillStyle = '#2dd4bf'; rrect(ctx, 892, 490, 8, 120, 4); ctx.fill();
    ctx.fillStyle = '#f1f5ff'; ctx.font = `600 23px ${SANS}`; ctx.fillText('4 pedidos para', 920, 534);
    ctx.fillText('despachar hoy', 920, 566);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#5d6f96'; ctx.font = `500 16px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Datos de ejemplo', 1240, 706); ctx.textAlign = 'left';
    s.tex.needsUpdate = true;
  },
});

// ---------- todo conectado ----------
lineaFlujo([-2.0, -0.4], [-0.5, 1.3], T.flow);
lineaFlujo([0.9, 1.2], [1.4, -0.5], T.flow + 0.1);
lineaFlujo([2.75, -1.2], [3.45, -1.25], T.flow + 0.2);
lineaFlujo([3.9, -2.2], [1.6, -2.95], T.flow + 0.3);

iniciar({
  DURATION, T,
  gancho: { l1: 'Las mismas preguntas, todos los días.', l2: 'Tu tienda online puede responderlas sola.', t0: 0.6, t2: 2.2, t1: 4.3 },
  cierre: { lema: 'Tu tienda, abierta las 24 horas.', servicios: ['Catálogo', 'Carrito', 'Pago con Mercado Pago', 'Stock', 'Pedidos'] },
  STEPS: [
    { start: T.catalogo, t0: 5.6, t1: 8.7, title: 'Catálogo', sub: 'Tus productos con foto, precio y stock, siempre al día.',
      anchor: [RACK.x + 2.1, 2.0, RACK.z - 0.4], x: 1280, y: 300, w: 520, side: 'L', tag: [RACK.x, 3.6, RACK.z - 1.4] },
    { start: T.carrito, t0: 9.8, t1: 12.6, title: 'Carrito de compras', sub: 'El cliente elige, suma productos y compra solo, a cualquier hora.',
      anchor: [CART.x + 0.7, 1.5, CART.z], x: 1240, y: 300, w: 540, side: 'L', tag: [CART.x, 2.0, CART.z] },
    { start: T.pago, t0: 13.6, t1: 16.8, title: 'Pago con Mercado Pago', sub: 'Cobrás con tarjeta, débito o dinero en cuenta, y la venta queda registrada.',
      anchor: [PAGO.x + 1.05, 2.2, PAGO.z], x: 1240, y: 300, w: 560, side: 'L', tag: [PAGO.x, 3.1, PAGO.z] },
    { start: T.stock, t0: 17.8, t1: 20.4, title: 'Stock automático', sub: 'Cada venta descuenta el stock sola y avisa cuando queda poco.',
      anchor: [SHELF.x + 1.1, 3.05, SHELF.z - 0.35], x: 1290, y: 300, w: 520, side: 'L', tag: [SHELF.x, 3.8, SHELF.z] },
    { start: T.panel, t0: 21.4, t1: 24.4, title: 'Panel de pedidos', sub: 'Pedidos, cobros y envíos en un solo lugar.',
      anchor: [3.2, 4.6, -2.95], x: 1380, y: 330, w: 430, side: 'L', tag: [0.4, 6.4, -3.05] },
  ],
  CAM_H: [
    [0.0, 0, 2.6, 0, 15.5, 20, 26], [4.4, 0, 2.4, 0, 14.0, 16, 26],
    [5.6, RACK.x + 2.3, 2.0, RACK.z, 9.4, 16, 18], [8.6, RACK.x + 2.3, 2.0, RACK.z, 9.0, 22, 18],
    [9.8, CART.x + 0.8, 1.1, CART.z - 0.4, 7.2, -8, 24], [12.4, CART.x + 0.8, 1.1, CART.z - 0.4, 6.9, -2, 24],
    [13.6, PAGO.x + 0.9, 1.8, PAGO.z, 7.4, 12, 10], [16.6, PAGO.x + 0.9, 1.8, PAGO.z, 7.1, 18, 10],
    [17.8, SHELF.x + 1.3, 1.9, SHELF.z, 8.4, -20, 14], [20.2, SHELF.x + 1.3, 1.9, SHELF.z, 8.1, -14, 14],
    [21.4, 2.0, 4.6, -3.0, 12.4, 6, 8], [24.2, 2.0, 4.6, -3.0, 12.0, 2, 8],
    [25.8, 0.2, 2.3, -0.5, 19.5, 26, 22], [DURATION, 0.2, 2.3, -0.5, 18.6, 44, 22],
  ],
  CAM_V: [
    [0.0, 0, 3.4, 0, 22, 16, 22], [4.4, 0, 3.2, 0, 20.5, 12, 22],
    [5.6, RACK.x, 2.4, RACK.z, 12.5, 18, 16], [8.6, RACK.x, 2.4, RACK.z, 12.0, 24, 16],
    [9.8, CART.x, 1.7, CART.z - 0.3, 8.0, -8, 22], [12.4, CART.x, 1.7, CART.z - 0.3, 7.7, -2, 22],
    [13.6, PAGO.x, 2.4, PAGO.z, 10.4, 10, 10], [16.6, PAGO.x, 2.4, PAGO.z, 10.0, 16, 10],
    [17.8, SHELF.x - 0.3, 2.6, SHELF.z, 11.0, -24, 12], [20.2, SHELF.x - 0.3, 2.6, SHELF.z, 10.6, -18, 12],
    [21.4, 0.4, 4.9, -3.0, 16.0, 5, 8], [24.2, 0.4, 4.9, -3.0, 15.5, 1, 8],
    [25.8, 0, 3.2, -0.4, 34, 12, 22], [DURATION, 0, 3.2, -0.4, 33, 28, 22],
  ],
});
