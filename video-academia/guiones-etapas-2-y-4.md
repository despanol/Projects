# Guiones · Etapas 2 y 4 de la campaña de David Español Academia

> Sin Meta Business: ningún video usa palabras clave por privado. Los llamados van a «link en la bio» (campus o encuesta en davidespanol.com/campus/armar). Sin fechas.

Ideas 3, 4 y de la 8 a la 12. Todos los videos son verticales de 1080×1920 y llevan solo efectos de `audio/sfx` (whoosh, switch, ding, mouse-click, page-turn), sin música y sin voz generada.

**Reglas que se aplican a todos los videos**
- No hay precios ni fechas. «Gratis con tu cuenta» solo aparece para Inicios de Claude.
- El mensaje central es que en cada curso te llevás algo armado y listo para usar.
- Todos cierran igual: **Software · Data · Automation / David Español Academia / davidespanol.com**.
- Los nombres de clases y entregables son los que están cargados en el campus (tabla `lecciones`).
- Los documentos, montos, nombres y tiempos de cronómetro son **de ejemplo**. En pantalla llevan un chip chico: «Datos de ejemplo».
- En las grabaciones del campus hay que tapar el email, los saldos, las tarjetas y la opción «Admin». También hay que cortar las pantallas vacías y las de «Cargando...».

**Con qué se produce cada uno**

| Idea | Plantilla | Duración |
|---|---|---|
| 3 · Inicios de Claude | `video-academia/inicios.html` (pantalla del campus recreada + texto animado) · **producido**: `out/reel-inicios-de-claude.mp4` | 28 s |
| 4 · Así se cursa | `video-academia` (grabación del campus + texto animado) | 28 s |
| 8 a 11 · «1 tarea, 1 minuto» | `video-sistemas/src/tarea.js`, episodios 4 a 7 (mismos tiempos `T` de la serie) | 15 s |
| 12 · La fórmula para pedir | Variante de `tarea.js` con dos pantallas | 22 s |

---

## Idea 3 · Inicios de Claude: 4 clases, 4 entregables

**Gancho:** «¿Nunca usaste Claude? Empezá por acá.»
**Lema:** «4 clases. 4 cosas funcionando.»

| Tiempo | Escena | Texto en pantalla | Sonido |
|---|---|---|---|
| 0,0–2,5 | Fondo negro y el gancho en dos líneas, con la palabra *Claude* en verde | ¿Nunca usaste Claude? / Empezá por acá. | whoosh 0,1 |
| 2,5–4,5 | Grabación: catálogo del campus con la tarjeta de Inicios de Claude, zoom suave | INICIOS DE CLAUDE · 4 clases | switch 2,6 |
| 4,5–8,0 | Grabación: lista de lecciones. Se resalta la clase 1 y entra el chip «Te llevás» | 01 · Tu cuenta y tu primer pedido / **Te llevás:** tu cuenta lista y tu primer pedido | mouse-click 4,7 · ding 6,0 |
| 8,0–11,5 | Igual, con la clase 2 | 02 · Cómo pedirle bien / **Te llevás:** tu fórmula para pedir | page-turn 8,1 · ding 9,5 |
| 11,5–15,0 | Igual, con la clase 3 | 03 · Trabajá con tus archivos / **Te llevás:** un documento real resuelto | page-turn 11,6 · ding 13,0 |
| 15,0–18,5 | Igual, con la clase 4 | 04 · Tu primer proyecto / **Te llevás:** tu primer proyecto armado | page-turn 15,1 · ding 16,5 |
| 18,5–21,5 | Motion: los 4 entregables se apilan como fichas con un tilde verde cada una | De la cuenta creada / al primer proyecto armado. | switch 18,6 19,1 19,6 20,1 |
| 22,0–24,4 | Lema grande y llamado | 4 clases. 4 cosas funcionando. / Gratis con tu cuenta. Entrá desde el link en la bio. | whoosh 22,0 |
| 24,4–28,0 | Cierre de marca | Software · Data · Automation / David Español Academia / davidespanol.com | whoosh 24,4 · ding 25,85 |

**Cómo quedó producido:** la pantalla del celular está recreada en HTML con la estética del campus y los textos reales de las 4 clases, porque la grabación no está en el repo. Los tiempos finales están en `inicios.html` y `audio/efectos-inicios.txt`.

**Tomas que hacen falta:** el catálogo y la lista de lecciones de Inicios. El tramo de 17,5 s a 19,2 s de la grabación (que `clips.sh` ya extrae) sirve para la lista. Si las 4 clases no entran en una sola pantalla, se graba un scroll lento.

**Caption**
```
¿Nunca usaste Claude? Empezá por acá. 👇

Inicios de Claude son 4 clases y cada una termina en algo concreto:

01 · Tu cuenta y tu primer pedido → tu cuenta lista y tu primer pedido
02 · Cómo pedirle bien → tu fórmula para pedir
03 · Trabajá con tus archivos → un documento real resuelto
04 · Tu primer proyecto → tu primer proyecto armado

No te llevás apuntes. Te llevás algo que funciona.

Es gratis con tu cuenta. Entrá desde el link en la bio.

David Español Academia · Software · Data · Automation
davidespanol.com

#claude #inteligenciaartificial #ia #cursogratis #productividad #trabajoconIA #argentina
```

---

## Idea 4 · Así se cursa

**Gancho:** «¿Cómo es cursar en la Academia? Así.»
**Lema:** «En cada curso te llevás algo armado y listo para usar.»

| Tiempo | Escena | Texto en pantalla | Sonido |
|---|---|---|---|
| 0,0–2,5 | Gancho sobre negro | ¿Cómo es cursar en la Academia? / Así. | whoosh 0,1 |
| 2,5–7,0 | Grabación: una lección con el reproductor (sin «Cargando...») | 01 · CLASE GRABADA / La mirás cuando puedas, las veces que quieras. | switch 2,6 · mouse-click 3,4 |
| 7,0–11,5 | Grabación: sección de encuentros en vivo | 02 · ENCUENTRO EN VIVO / Traés tus dudas y tu caso. | page-turn 7,1 · ding 8,4 |
| 11,5–16,0 | Grabación: sección de entregables o el «Te llevás» de una lección | 03 · ENTREGABLE / Cada clase termina en algo que usás en tu trabajo. | page-turn 11,6 · ding 12,9 |
| 16,0–20,5 | Grabación o motion: el certificado del curso con un nombre de ejemplo | 04 · CERTIFICADO / Cuando terminás el curso. | page-turn 16,1 · ding 17,4 |
| 20,5–23,0 | Motion: las 4 piezas encajan en una sola tarjeta de curso | Clase · Encuentro · Entregable · Certificado | switch 20,6 21,1 21,6 22,1 |
| 23,0–25,5 | Lema | En cada curso te llevás algo / armado y listo para usar. | whoosh 23,0 |
| 25,5–28,0 | Cierre de marca y llamado | Empezá con Inicios de Claude, gratis · Link en la bio / Software · Data · Automation / David Español Academia / davidespanol.com | ding 25,8 |

**Tomas que hacen falta:**
- Una lección con video.
- La sección de encuentros.
- Los entregables.
- Un certificado, generado con una cuenta de prueba y un nombre de ejemplo.

**Ojo:** el certificado no puede mostrar el texto del descuento, porque es un precio. Si en la grabación actual falta alguna de estas pantallas, hay que regrabar solo esa toma.

**Caption**
```
¿Cómo es cursar en la Academia? Así. 👇

01 · Clase grabada: la mirás cuando puedas, las veces que quieras.
02 · Encuentro en vivo: traés tus dudas y tu caso.
03 · Entregable: cada clase termina en algo que usás en tu trabajo.
04 · Certificado: cuando terminás el curso.

En cada curso te llevás algo armado y listo para usar. No apuntes.

Para probar, empezá con Inicios de Claude, gratis con tu cuenta. Link en la bio.

David Español Academia · Software · Data · Automation
davidespanol.com

#cursosonline #claude #ia #aprendeconIA #trabajoconIA #argentina
```

---

## Ideas 8 a 11 · «1 tarea, 1 minuto» (episodios 4 a 7)

Usan la misma estructura que los episodios 1 a 3, con los tiempos de `tarea.js`:

| Tiempo | Momento |
|---|---|
| 0,0–2,0 | Gancho con el título del episodio |
| 2,0–5,0 | El problema (cronómetro en marcha) |
| 5,0–10,0 | Se escribe el pedido y aparece el resultado |
| 10,0–12,8 | Listo: el cronómetro se pone verde y queda en el tiempo del episodio |
| 12,8–15,0 | Cierre |

Con respecto a los episodios 1 a 3 cambian dos cosas:
1. **Un chip «Datos de ejemplo»** en la pantalla del chat.
2. **Un cierre nuevo** que dice en qué curso te lo llevás armado: «En [curso] te lo llevás armado.» / Software · Data · Automation / David Español Academia / davidespanol.com. Propongo usarlo también en los episodios 1 a 3.

Los tiempos del cronómetro son ilustrativos, igual que en los primeros episodios.

### Idea 8 · Conciliación bancaria en 1 minuto

**Gancho:** 1 tarea, 1 minuto / Conciliación bancaria en 1 minuto.
**Lema:** «Te llevás la conciliación hecha con un extracto real.» (entregable de la clase 2 de Claude para Contadores)

| Tiempo | Pantalla del chat | Texto arriba |
|---|---|---|
| 2,0–5,0 | Entra el archivo `extracto-noviembre.pdf · 42 movimientos` junto a una planilla de registros | 42 movimientos del banco. Y tus registros, aparte. |
| 5,0–10,0 | Pedido: «Cruzá el extracto con mis registros y marcame lo que no coincide.» Aparece el resultado: **39 conciliados ✓ · 3 a revisar**. Comisión bancaria $ 4.850 (no registrada) · Transferencia $ 120.000 (registrada dos veces) · Depósito $ 35.000 (sin comprobante) | «Cruzá el extracto con mis registros y marcame lo que no coincide.» |
| 10,0–12,8 | Halo verde y el reloj en ⏱ 0:55 | Listo para revisar. |
| 12,8–15,0 | Cierre | En Claude para Contadores te lo llevás armado. |

Cuentas: 39 + 3 = 42.

**Caption**
```
Conciliación bancaria en 1 minuto. ⏱

42 movimientos del banco y tus registros aparte. Le pedís a Claude que los cruce y te marque lo que no coincide: 39 conciliados y 3 para revisar.

Vos revisás 3 líneas, no 42.

En Claude para Contadores te llevás la conciliación armada con un extracto real.

(Datos de ejemplo.)

Seguime para la próxima tarea · David Español Academia
Software · Data · Automation · davidespanol.com

#contadores #conciliacionbancaria #claude #ia #estudiocontable #productividad #argentina
```

### Idea 9 · 20 correos respondidos en 1 minuto

**Gancho:** 1 tarea, 1 minuto / 20 correos respondidos en 1 minuto.
**Lema:** «Te llevás tus respuestas tipo.» (entregable de la clase 3 de Claude para Administración)

| Tiempo | Pantalla del chat | Texto arriba |
|---|---|---|
| 2,0–5,0 | Bandeja con 20 sin leer: «¿Tienen stock?», «¿Me reenvían la factura?», «¿Hacen envíos?»… | 20 consultas sin responder. Casi todas, las mismas. |
| 5,0–10,0 | Pedido: «Respondé cada una con mis respuestas tipo y dejalas en borrador.» Aparece la lista: 8 stock · 7 facturas · 5 envíos, cada grupo con «Borrador listo ✓» | «Respondé cada una con mis respuestas tipo y dejalas en borrador.» |
| 10,0–12,8 | Halo verde y el reloj en ⏱ 0:46 | 20 borradores. Vos revisás y enviás. |
| 12,8–15,0 | Cierre | En Claude para Administración te lo llevás armado. |

Cuentas: 8 + 7 + 5 = 20. Quedan en borrador a propósito, para que nadie piense que se mandan solos sin revisar.

**Caption**
```
20 correos respondidos en 1 minuto. ⏱

20 consultas en la bandeja y casi todas son las mismas: stock, facturas, envíos.

Claude las responde con tus respuestas tipo y las deja en borrador. Vos revisás y enviás.

En Claude para Administración te llevás tus respuestas tipo armadas.

(Datos de ejemplo.)

Seguime para la próxima tarea · David Español Academia
Software · Data · Automation · davidespanol.com

#administracion #correo #gmail #claude #ia #productividad #pymes #argentina
```

### Idea 10 · Informe con tus archivos en 1 minuto

**Gancho:** 1 tarea, 1 minuto / Informe con tus archivos en 1 minuto.
**Lema:** «Te llevás un informe real con tus archivos.» (entregable de la clase 2 de Claude para Profesionales)

| Tiempo | Pantalla del chat | Texto arriba |
|---|---|---|
| 2,0–5,0 | Entran tres archivos: `ventas-noviembre.xlsx` · `gastos.pdf` · `notas-reunion.docx` | 3 archivos y un informe para mañana. |
| 5,0–10,0 | Pedido: «Con estos archivos, armame el informe del mes en una página.» Aparece «Informe · Noviembre»: Ventas $ 4.820.000 (+10,0 % contra octubre) · Gastos $ 3.110.000 · Resultado $ 1.710.000 · 3 puntos para la reunión | «Con estos archivos, armame el informe del mes en una página.» |
| 10,0–12,8 | Halo verde y el reloj en ⏱ 0:58 | Listo para presentar. |
| 12,8–15,0 | Cierre | En Claude para Profesionales te lo llevás armado. |

Cuentas: 4.820.000 − 3.110.000 = 1.710.000. Octubre: $ 4.380.000, y 4.820 / 4.380 = 1,100, o sea +10,0 %.

**Caption**
```
Informe con tus archivos en 1 minuto. ⏱

Un Excel de ventas, un PDF de gastos y las notas de la reunión. Le pedís a Claude el informe del mes en una página y lo tenés con ventas, gastos, resultado y los puntos para hablar.

En Claude para Profesionales te llevás un informe real hecho con tus archivos.

(Datos de ejemplo.)

Seguime para la próxima tarea · David Español Academia
Software · Data · Automation · davidespanol.com

#informes #excel #claude #ia #productividad #profesionales #argentina
```

### Idea 11 · De factura a planilla en 1 minuto

**Gancho:** 1 tarea, 1 minuto / De factura a planilla en 1 minuto.
**Lema:** «Te llevás una carga de comprobantes resuelta.» (entregable de la clase 2 de Claude para Administración)

| Tiempo | Pantalla del chat | Texto arriba |
|---|---|---|
| 2,0–5,0 | Entran tres fotos de facturas, una torcida y otra con sello | 3 facturas en papel. Y la planilla, vacía. |
| 5,0–10,0 | Pedido: «Pasá estas facturas a la planilla: fecha, proveedor, CUIT, neto, IVA y total.» Se llena la tabla, fila por fila: Distribuidora Norte · neto 100.000 · IVA 21.000 · total 121.000 / Papelera Sur · 48.500 · 10.185 · 58.685 / Fletes Andes · 230.000 · 48.300 · 278.300 / **Total $ 457.985**. El CUIT aparece tapado: 30-7••••••-• | «Pasá estas facturas a la planilla: fecha, proveedor, CUIT, neto, IVA y total.» |
| 10,0–12,8 | Halo verde y el reloj en ⏱ 0:39 | Cargada y sumada. |
| 12,8–15,0 | Cierre | En Claude para Administración te lo llevás armado. |

Cuentas: IVA del 21 % en las tres filas, y 121.000 + 58.685 + 278.300 = 457.985. Los proveedores son de ejemplo y los CUIT van tapados.

**Caption**
```
De factura a planilla en 1 minuto. ⏱

Sacás foto a las facturas y Claude las pasa a la planilla: fecha, proveedor, CUIT, neto, IVA y total. Sumadas y listas para controlar.

En Claude para Administración te llevás una carga de comprobantes resuelta.

(Datos de ejemplo.)

Seguime para la próxima tarea · David Español Academia
Software · Data · Automation · davidespanol.com

#facturas #administracion #planillas #claude #ia #pymes #productividad #argentina
```

---

## Idea 12 · La fórmula para pedir

**Gancho:** «El problema no es la IA. Es cómo le pedís.»
**Lema:** «Contexto + Tarea + Formato + Ejemplo.» (entregable de la clase 2 de Inicios de Claude: «Tu fórmula para pedir»)

Hay dos pantallas de chat, una arriba de la otra. La de arriba tiene borde gris y la de abajo, borde verde.

| Tiempo | Escena | Texto en pantalla | Sonido |
|---|---|---|---|
| 0,0–2,5 | Gancho sobre negro | El problema no es la IA. / Es cómo le pedís. | whoosh 0,1 |
| 2,5–7,0 | Pantalla de arriba con el pedido genérico «Escribime un mail para un cliente.» Responde algo vago: «Estimado cliente: le escribimos para…» y queda en gris | PEDIDO GENÉRICO / Respuesta genérica. | mouse-click 2,8 · switch 5,0 |
| 7,0–15,0 | Pantalla de abajo: el pedido se arma con 4 chips de color, uno por vez | **Contexto:** Tengo una ferretería y el cliente pidió presupuesto hace 10 días. / **Tarea:** Escribile para retomar la conversación. / **Formato:** Mail corto, 4 líneas, tono cercano. / **Ejemplo:** «Hola Marta, ¿pudiste ver el presupuesto?» | switch 7,2 9,0 10,8 12,6 |
| 15,0–18,0 | Respuesta concreta y con el tono pedido. Halo verde | PEDIDO CON FÓRMULA / Respuesta lista para mandar. | ding 15,3 |
| 18,0–20,0 | Los 4 chips se juntan en una línea | Contexto + Tarea + Formato + Ejemplo | whoosh 18,0 |
| 20,0–22,0 | Cierre | Te la llevás en Inicios de Claude, gratis · Link en la bio / Software · Data · Automation / David Español Academia / davidespanol.com | ding 20,3 |

La ferretería, Marta y los textos son de ejemplo, y llevan el chip «Datos de ejemplo».

**Caption**
```
El problema no es la IA. Es cómo le pedís. 👇

❌ «Escribime un mail para un cliente.» → una respuesta genérica.

✅ Con la fórmula:
· Contexto: quién sos y qué pasó.
· Tarea: qué querés que haga.
· Formato: largo, tono, estructura.
· Ejemplo: cómo te gustaría que suene.

Resultado: un mail listo para mandar.

Te llevás tu fórmula para pedir en la clase 2 de Inicios de Claude, gratis con tu cuenta. Link en la bio.

Guardalo para tu próximo pedido. 📌

David Español Academia · Software · Data · Automation
davidespanol.com

#claude #prompts #ia #inteligenciaartificial #productividad #trabajoconIA #argentina
```

---

## Orden sugerido para publicar

1. **Idea 12 (la fórmula):** es la más fácil de guardar y compartir, y lleva a Inicios.
2. **Idea 3 (Inicios):** convierte a quien vio la fórmula.
3. **Idea 4 (así se cursa).**
4. **Ideas 8 a 11**, de a una, intercaladas con lo demás. La de facturas y la de correos son las de público más amplio.
