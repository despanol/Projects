# Cortos de sistemas: CRM y tienda online

Dos animaciones 3D de montaje, pieza por pieza, para promocionar sistemas a medida. Cada una viene en horizontal (1920×1080) y vertical (1080×1920, para reels e historias), a 30 fps y con efectos de sonido.

| Corto | Duración | Pasos | Archivos |
|---|---|---|---|
| CRM | 35 s | Fichas de clientes · Embudo de ventas · Respuesta automática · Panel comercial | `out/corto-crm.mp4`, `out/corto-crm-vertical.mp4` |
| Tienda online | 37 s | Catálogo · Carrito · Pago con Mercado Pago · Stock automático · Panel de pedidos | `out/corto-tienda-online.mp4`, `out/corto-tienda-online-vertical.mp4` |
| Del Excel al sistema (vertical) | 34 s | Semana 1 a 4: cómo trabajás hoy · Un solo lugar · Adiós planillas · Andando | `out/corto-excel-a-sistema-vertical.mp4` |
| ¿Cuánto te cuesta no medir? (vertical) | 38 s | Juntamos tus datos · Los ordenamos · Las fugas · 3 decisiones | `out/corto-cuanto-cuesta-no-medir-vertical.mp4` |
| El vendedor que nunca duerme (vertical) | 34 s | 2:14 Responde · 2:15 Califica · 2:17 Agenda · 8:00 Todo en el CRM | `out/corto-vendedor-nocturno-vertical.mp4` |
| Dejá de guardar cursos · curso próximamente (vertical) | 36 s | Un solo camino · Proyecto real · Clases cortas · Te lo llevás armado | `out/corto-curso-proximamente-vertical.mp4` |
| Claude para contadores · curso próximamente (vertical) | 35 s | Conciliación · Resúmenes · Vencimientos · Tu asistente | `out/corto-claude-para-contadores-vertical.mp4` |
| Reels en piloto automático · curso próximamente (vertical) | 34 s | Idea · Guión · Video · Publicación | `out/corto-reels-piloto-automatico-vertical.mp4` |
| Serie «1 tarea, 1 minuto» (vertical, 3 episodios) | 15 s c/u | Presupuesto · Acta de reunión · Excel en limpio | `out/corto-1-tarea-*-vertical.mp4` (`--video tarea1/2/3`, código en `src/tarea.js`) |
| Se está armando · David Español Academia (vertical) | 39 s | Tu campus · Clases grabadas · Entregables · Encuentros en vivo · Certificado · ¿Qué te gustaría llevarte? | `out/corto-academia-se-esta-armando-vertical.mp4` (`--video academia1`) |

En estos cortos nuevos todos los datos son de ejemplo (el 147 del gancho del curso es ilustrativo).

Los dos cierran con la marca: Software · Data · Automation, David Español, davidespanol.com.

## De dónde sale cada dato

- **876 consultas dormidas** y **4,2 veces más conversión respondiendo en menos de 1 hora**: caso publicado en davidespanol.com/casos/concesionaria-interior (cliente no nombrado).
- Todo lo demás es de ejemplo y se marca como tal en los tableros: nombres, fichas, chat, productos, precios (en pesos), pedidos e indicadores. Las cuentas cierran entre sí:
  - CRM: 38 ventas = 14 + 11 + 8 + 5 por vendedor; 38/214 = 17,8 %.
  - Tienda: $ 89.900 + $ 18.900 = $ 108.800; $ 1.284.600 / 23 pedidos = $ 55.852; stock del mate 3 → 2.
- Mercado Pago aparece solo como texto en el botón de pago, sin su logo.

## Comandos

```bash
npm install
npm run preview                                  # http://127.0.0.1:5173/index.html?video=crm (o ?video=tienda)
node render.mjs --video crm                      # out/corto-crm.mp4 (videos: crm, tienda, excel, medir, curso, vendedor)
node render.mjs --video tienda --formato vertical
node render.mjs --video crm --stills 7,11.5      # cuadros sueltos en out/stills/
bash audio/mezcla.sh crm                         # rehace solo el sonido sobre out/sin-audio-crm.mp4
```

## Estructura

- `src/motor.js`: escena, piezas que se ensamblan, cámara, rótulos, gancho y cierre (compartido).
- `src/crm.js`, `src/tienda.js`: piezas, tiempos (`T`), textos y cámara de cada corto.
- `src/config.js`: marca del cierre.
- `audio/efectos-*.txt`: qué efecto suena, con qué volumen y en qué segundo. `audio/sfx/` son los mismos efectos del video de posicionamiento.
