// Serie «1 tarea, 1 minuto»: cortos de 15 s con una tarea resuelta con Claude y un cronómetro que se frena al terminar.
// Contenidos y tiempos del cronómetro: ilustrativos.
import {
  THREE, RoundedBoxGeometry, scene, std, glow, mesh, addPart, updaters, canvasTex, rrect, lineas, base,
  prog, easeOut, clamp01, lerp, fmt, C, SANS, MONO, VERT, iniciar,
} from './motor.js';

const T = { antes: 2.0, pedido: 5.0, listo: 10.0, end: 12.8, brand: 99, flow: 99, tags: 99 };
const DURATION = 15;

const EPISODIOS = {
  1: {
    titulo: 'Presupuesto en 1 minuto.', antes: 'El cliente te mandó un audio de 2 minutos.', pedido: 'Armame un presupuesto con esto.', listo: 'Listo para mandar.', tiempo: 48,
    entrada(ctx, y) { // audio de WhatsApp + transcripción
      ctx.fillStyle = '#dcfce7'; rrect(ctx, 30, y, 560, 96, 22); ctx.fill();
      ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(80, y + 48, 26, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(72, y + 34); ctx.lineTo(72, y + 62); ctx.lineTo(94, y + 48); ctx.fill();
      for (let i = 0; i < 34; i++) { const h = 10 + Math.abs(Math.sin(i * 1.7)) * 34; ctx.fillStyle = '#15803d'; ctx.fillRect(124 + i * 11, y + 48 - h / 2, 6, h); }
      ctx.fillStyle = '#166534'; ctx.font = `600 22px ${MONO}`; ctx.fillText('2:04', 510, y + 56);
      ctx.fillStyle = '#64748b'; ctx.font = `italic 500 24px ${SANS}`;
      lineas(ctx, '"…sí, la cocina entera, eh, unos 4 metros de mesada, el bajo mesada y si se puede la alacena también, ah y sacar la vieja…"', 560).forEach((l, j) => ctx.fillText(l, 34, y + 140 + j * 32));
      return y + 140 + 3 * 32;
    },
    salida(ctx, y, p) {
      const ITEMS = [['Mesada de granito', '4 m', 680000], ['Bajo mesada', '1', 420000], ['Alacena', '1', 310000], ['Retiro de la cocina vieja', '1', 60000]];
      ctx.fillStyle = '#f8fafc'; rrect(ctx, 30, y, 760, 120 + ITEMS.length * 62 + 90, 18); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = `700 32px ${SANS}`; ctx.fillText('Presupuesto · Cocina', 60, y + 56);
      ITEMS.forEach(([d, c, v], j) => {
        if (p <= j / ITEMS.length) return;
        const yy = y + 120 + j * 62;
        ctx.fillStyle = '#334155'; ctx.font = `500 26px ${SANS}`; ctx.fillText(d, 60, yy);
        ctx.fillStyle = '#64748b'; ctx.fillText(c, 480, yy);
        ctx.fillStyle = '#0f172a'; ctx.font = `600 26px ${MONO}`; ctx.textAlign = 'right'; ctx.fillText(`$ ${fmt(v)}`, 760, yy); ctx.textAlign = 'left';
      });
      if (p >= 1) {
        const yy = y + 120 + ITEMS.length * 62 + 30;
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(60, yy - 40, 700, 2);
        ctx.fillStyle = '#0f172a'; ctx.font = `700 30px ${SANS}`; ctx.fillText('Total', 60, yy);
        ctx.font = `700 30px ${MONO}`; ctx.textAlign = 'right'; ctx.fillText(`$ ${fmt(1470000)}`, 760, yy); ctx.textAlign = 'left';
      }
    },
  },
  2: {
    titulo: 'Acta de reunión en 1 minuto.', antes: '1 hora de reunión. 14 páginas de notas.', pedido: 'Resumime decisiones y tareas, con responsable.', listo: 'Listo para compartir.', tiempo: 52,
    entrada(ctx, y) {
      ctx.fillStyle = '#f1f5f9'; rrect(ctx, 30, y, 560, 230, 18); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.font = `600 20px ${MONO}`; ctx.fillText('reunion-lunes.txt · 14 páginas', 54, y + 40);
      ctx.fillStyle = '#cbd5e1'; for (let i = 0; i < 6; i++) ctx.fillRect(54, y + 70 + i * 26, 300 + ((i * 97) % 200), 10);
      return y + 230;
    },
    salida(ctx, y, p) {
      const L = [['DECISIONES', null], ['Lanzar la promo el 15/12', null], ['Subir 5 % la lista mayorista', null], ['TAREAS', null], ['Armar la pieza de la promo', 'Sofía · jue'], ['Avisar a los mayoristas', 'Andrés · vie'], ['Revisar stock de verano', 'Lucía · lun']];
      ctx.fillStyle = '#f8fafc'; rrect(ctx, 30, y, 760, 70 + L.length * 58, 18); ctx.fill();
      L.forEach(([a, b], j) => {
        if (p <= j / L.length) return;
        const yy = y + 60 + j * 58, tit = b === null && a === a.toUpperCase();
        ctx.fillStyle = tit ? '#0f766e' : '#0f172a'; ctx.font = tit ? `700 24px ${MONO}` : `600 27px ${SANS}`;
        ctx.fillText(tit ? a : `• ${a}`, 60, yy);
        if (b) { ctx.fillStyle = '#64748b'; ctx.font = `500 24px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText(b, 760, yy); ctx.textAlign = 'left'; }
      });
    },
  },
  3: {
    titulo: 'Excel en limpio en 1 minuto.', antes: 'Nombres repetidos, fechas mezcladas, montos como texto.', pedido: 'Ordená esta tabla y sumame por cliente.', listo: 'Lista para usar.', tiempo: 41,
    entrada(ctx, y) {
      const F = [['paz srl', '3/11/26', '$12.400,-'], ['Paz SRL ', '2026-11-05', '8400'], ['RUIZ', 'nov 9', '15.000'], ['Ruiz, J.', '11/9', '$ 6200'], ['luna', '28-11', '9.900']];
      ctx.fillStyle = '#ffffff'; rrect(ctx, 30, y, 560, 60 + F.length * 46, 14); ctx.fill();
      ctx.fillStyle = '#15803d'; ctx.fillRect(30, y, 560, 40);
      F.forEach((r, j) => r.forEach((c, k) => {
        const x = 50 + k * 180, yy = y + 76 + j * 46;
        if ((j + k) % 3 === 0) { ctx.fillStyle = '#fee2e2'; ctx.fillRect(x - 12, yy - 30, 172, 40); }
        ctx.fillStyle = '#334155'; ctx.font = `500 22px ${MONO}`; ctx.fillText(c, x, yy);
      }));
      return y + 60 + F.length * 46;
    },
    salida(ctx, y, p) {
      const F = [['Paz SRL', 2, 20800], ['Ruiz J.', 2, 21200], ['Luna', 1, 9900]];
      ctx.fillStyle = '#f8fafc'; rrect(ctx, 30, y, 760, 120 + F.length * 62 + 80, 18); ctx.fill();
      ctx.fillStyle = '#64748b'; ctx.font = `600 22px ${SANS}`; ctx.fillText('Cliente', 60, y + 50); ctx.fillText('Compras', 400, y + 50);
      ctx.textAlign = 'right'; ctx.fillText('Total', 760, y + 50); ctx.textAlign = 'left';
      F.forEach(([c, n, v], j) => {
        if (p <= j / F.length) return;
        const yy = y + 110 + j * 62;
        ctx.fillStyle = '#0f172a'; ctx.font = `600 27px ${SANS}`; ctx.fillText(c, 60, yy);
        ctx.fillStyle = '#334155'; ctx.font = `500 27px ${MONO}`; ctx.fillText(String(n), 430, yy);
        ctx.fillStyle = '#0f172a'; ctx.font = `600 27px ${MONO}`; ctx.textAlign = 'right'; ctx.fillText(`$ ${fmt(v)}`, 760, yy); ctx.textAlign = 'left';
      });
      if (p >= 1) {
        const yy = y + 110 + F.length * 62 + 20;
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(60, yy - 40, 700, 2);
        ctx.fillStyle = '#0f172a'; ctx.font = `700 29px ${SANS}`; ctx.fillText('Total', 60, yy);
        ctx.font = `700 29px ${MONO}`; ctx.textAlign = 'right'; ctx.fillText(`$ ${fmt(51900)}`, 760, yy); ctx.textAlign = 'left';
      }
    },
  },
};

export function serie(n) {
  const E = EPISODIOS[n];
  base(0, 0.8);

  // textos de cada momento + cronómetro (DOM)
  const stage = document.getElementById('stage');
  const reloj = document.createElement('div');
  reloj.style.cssText = `position:absolute;left:0;right:0;top:${VERT ? 64 : 40}px;text-align:center;font:700 ${VERT ? 64 : 48}px "JetBrains Mono",monospace;color:#fbbf24;letter-spacing:.02em;opacity:0`;
  stage.appendChild(reloj);
  const box = document.createElement('div');
  box.style.cssText = `position:absolute;left:70px;right:70px;top:${VERT ? 200 : 120}px;text-align:center;pointer-events:none`;
  const LIN = [[E.antes, T.antes, T.pedido, '#f1f5ff'], [`"${E.pedido}"`, T.pedido, T.listo, '#5eead4'], [E.listo, T.listo, T.end, '#34d399']];
  const els = LIN.map(([txt, , , col]) => {
    const el = document.createElement('div'); el.textContent = txt;
    el.style.cssText = `position:absolute;left:0;right:0;top:0;opacity:0;font-weight:700;letter-spacing:-.02em;line-height:1.12;font-size:${VERT ? 66 : 50}px;color:${col}`;
    box.appendChild(el); return el;
  });
  stage.appendChild(box);
  document.getElementById('pips').style.display = 'none';
  updaters.push((t) => {
    const seg = Math.min(E.tiempo, Math.max(0, (t - 0.3) * (E.tiempo / (T.listo - 0.3))));
    reloj.textContent = `⏱ 0:${String(Math.floor(seg)).padStart(2, '0')}`;
    reloj.style.opacity = Math.min(prog(t, 0.1, 0.4), 1 - prog(t, T.end - 0.3, 0.4));
    reloj.style.color = t >= T.listo ? '#34d399' : '#fbbf24';
    els.forEach((el, i) => {
      const [, a, b] = LIN[i], k = prog(t, a, 0.4);
      el.style.opacity = Math.min(k, 1 - prog(t, b - 0.3, 0.3));
      el.style.transform = `translateY(${(1 - easeOut(k)) * 20}px)`;
    });
  });

  // pantalla grande con el chat
  const s = canvasTex(820, 1013);
  updaters.push((t) => {
    const fase = t < T.antes ? 0 : t < T.pedido ? 1 : 2, escrito = Math.floor(E.pedido.length * clamp01((t - T.pedido - 0.2) / 1.4));
    const p = clamp01((t - (T.pedido + 2.0)) / 2.6), k = `${fase}|${escrito}|${p.toFixed(2)}`;
    if (s.key === k) return; s.key = k;
    const { ctx } = s;
    ctx.fillStyle = '#e9edf3'; ctx.fillRect(0, 0, 820, 1013);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 820, 100);
    ctx.fillStyle = '#2dd4bf'; ctx.beginPath(); ctx.arc(60, 50, 22, 0, 7); ctx.fill();
    ctx.fillStyle = '#f1f5ff'; ctx.font = `700 34px ${SANS}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Claude', 100, 62);
    let y = 140;
    if (fase >= 1) y = E.entrada(ctx, y) + 30;
    if (fase >= 2) {
      const txt = E.pedido.slice(0, escrito);
      ctx.font = `600 30px ${SANS}`;
      const ls = lineas(ctx, txt || ' ', 560), w = Math.max(200, ...ls.map((l) => ctx.measureText(l).width)) + 50;
      ctx.fillStyle = '#1e293b'; rrect(ctx, 790 - w, y, w, 30 + ls.length * 40, 22); ctx.fill();
      ctx.fillStyle = '#f1f5ff'; ls.forEach((l, j) => ctx.fillText(l, 790 - w + 25, y + 46 + j * 40));
      y += 60 + ls.length * 40;
      if (p > 0) E.salida(ctx, y, p);
    }
    s.tex.needsUpdate = true;
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(3.4, 4.2, 0.12, 4, 0.1), std(0x0d1426, { metalness: 0.7, roughness: 0.3 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.24, 4.0), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); scr.position.z = 0.062; g.add(scr);
  const tilt = new THREE.Group(); tilt.add(g); g.position.y = 2.3; tilt.rotation.x = -0.04;
  const pie = mesh(new RoundedBoxGeometry(2.4, 0.08, 0.9, 2, 0.03), std(0x22335c, { metalness: 0.5 })); pie.position.y = 0.04;
  const pan = new THREE.Group(); pan.add(tilt, pie); pan.position.set(0, 0.4, -0.4);
  addPart(pan, { t0: 0.2, from: [0, 6, 0], ringR: 1.8 });
  // halo verde cuando la tarea queda lista
  const halo = mesh(new RoundedBoxGeometry(3.62, 4.42, 0.04, 4, 0.12), glow(C.green, 1.4), false);
  halo.position.set(0, 2.3, -0.08); tilt.add(halo);
  updaters.push((t) => { const k = prog(t, T.listo, 0.4); halo.visible = k > 0; halo.scale.setScalar(lerp(0.96, 1, easeOut(k))); });

  iniciar({
    DURATION, T,
    gancho: { l1: '1 tarea, 1 minuto', l2: E.titulo, t0: 0.15, t2: 0.3, t1: 1.9 },
    cierre: { lema: '1 tarea, 1 minuto.', servicios: ['Cursos de Claude · próximamente', 'Seguime para la próxima', 'David Español · Software · Data · Automation'] },
    STEPS: [{ start: T.antes, t0: 99, t1: 99, title: '', sub: '', x: 0, y: 0, w: 10, noLeader: true, tag: [0, 0, 0] }],
    CAM_H: [[0, 0, 2.9, -0.4, 9.5, 0, 6], [DURATION, 0, 2.9, -0.4, 8.0, 0, 6]],
    CAM_V: [[0, 0, 3.5, -0.4, 10.6, 6, 5], [T.end, 0, 3.45, -0.4, 9.6, 0, 5], [DURATION, 0, 3.45, -0.4, 9.4, -2, 5]],
  });
}
