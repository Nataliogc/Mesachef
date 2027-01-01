# 📋 Registro de Versiones del Sistema MesaChef

Este documento mantiene el registro y control de versiones **único y global** para todo el sistema MesaChef.

> **Regla del Sistema:** Existe **una única versión global** para todo el sistema.
> Cada vez que se realice cualquier modificación en cualquier módulo, pantalla, lógica o estilo:
> 1. Se incrementa el número de versión global del sistema.
> 2. Se actualiza la fecha a la fecha en curso.
> 3. Se registra en este documento la nueva versión, la fecha, los módulos afectados y el detalle de los cambios.
> 4. Se refleja la nueva versión en `package.json` y en las etiquetas de versión visibles de la interfaz (`Matrix vX.Y.Z`).

---

## 📌 Versión Actual del Sistema

- **Versión:** `v10.17.3`
- **Última Actualización:** 01/01/2027
- **Estado General:** Operativo en Producción (Matrix)

---

## 📝 Historial de Versiones

### [v10.17.3] - 01/01/2027
- **Módulos:** restaurante
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Al elegir el turno, la hora escrita a mano se respeta si es de ese turno (antes volvía a las 13:00 o 20:30)

### [v10.17.2] - 30/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: en las mesas cuadradas, los adultos y niños van en el centro del rombo y ya no pisan los bordes

### [v10.17.1] - 30/12/2026
- **Módulos:** grandes eventos (plano de mesas, listados, manual)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Avisos importantes: en la mesa, en los listados y en el plano impreso solo sale en rojo el aviso escrito en la mesa, no las observaciones enteras. Si las observaciones hablan de una alergia, se propone el aviso con un botón y se recuerda qué mesas faltan

### [v10.17.0] - 30/12/2026
- **Módulos:** grandes eventos (plano de mesas, manual)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Plano de mesas: avisa, con el nombre, si otra persona tiene abierto el mismo plano (al abrirlo y en directo), si está abierto en otra pestaña y si alguien guarda cambios mientras lo tienes en pantalla

### [v10.16.0] - 30/12/2026
- **Módulos:** grandes eventos (plano de mesas, manual)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Protección del plano de mesas: Auto y Cargar plano piden escribir BORRAR; aviso al guardar si algún cliente se queda sin mesa o si otra persona ha cambiado el plano; botón Deshacer (Ctrl+Z) y botón Recuperar con las 10 últimas distribuciones guardadas. Fecha del evento en español: «Jueves, 31 de Diciembre de 2026»

### [v10.15.0] - 30/12/2026
- **Módulos:** grandes eventos (plano de mesas, listados, manual)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Avisos importantes por mesa: un ⚠ rojo sale solo si las observaciones hablan de alergias, dietas o movilidad, y se puede escribir otro aviso en la ficha de la mesa. Van en rojo en los listados internos y en una segunda hoja del Plano del Salón; nunca en lo que ven los clientes

### [v10.14.3] - 30/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: en pantalla y en el Plano del Salón impreso, las mesas con niños muestran cuántos adultos y cuántos niños hay

### [v10.14.2] - 30/12/2026
- **Módulos:** grandes eventos (listados, plano de mesas, manual)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Los listados de participantes, mesas, reporte completo y cartel de entrada cogen siempre del plano guardado los números de mesa, y llevan las tronas (el cartel no). El plano avisa de quién pide trona en las observaciones y no la tiene, y de si se cierra sin guardar

### [v10.14.1] - 30/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: la ficha de cualquier mesa muestra sus ocupantes, que se pueden cambiar, junto a las plazas (máximo), las plazas libres y el aviso si no coinciden con la reserva

### [v10.14.0] - 30/12/2026
- **Módulos:** grandes eventos (plano de mesas, manual)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Plano de mesas: al pulsar una mesa se abre su ficha (cliente, teléfono, observaciones, plazas) para cambiar el número, poner tronas, girarla, cambiar el tipo o dejarla libre. Se puede girar, mover con las flechas y mover juntas las mesas de un grupo. Mesas con las medidas reales: redonda 1,80 m, cuadrada 1 x 1 m, tablero 1,97 x 0,91 m (dos juntos a partir de 9 personas)

### [v10.13.2] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas, Salón Puerta de Alarcos: los grupos grandes (buses) van en un bloque de cinco mesas redondas de 10 juntas, cuatro en las esquinas y una en el centro

### [v10.13.1] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas, Salón Puerta de Alarcos: los grupos grandes (buses) van en un bloque de cuatro mesas redondas juntas, de hasta 12 personas, en vez de cinco en fila

### [v10.13.0] - 29/12/2026
- **Módulos:** grandes eventos (informes, plano de mesas, manual)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Imprimir: «Plano del Salón» (con nombres, para el personal) y «Plano para Clientes» (solo números de mesa, para colgar junto al Cartel de Entrada); manual actualizado

### [v10.12.0] - 29/12/2026
- **Módulos:** grandes eventos (manual)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Manual del evento puesto al día: participantes, cobros con enlace Redsys y forma de pago, plano de mesas, impresos con el Cartel de Entrada y lista del día del evento; el enlace manual de Eurocaja pasa a un anexo

### [v10.11.2] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas, Salón Puerta de Alarcos: Auto coloca las mesas largas a lo largo, de la fachada hacia el escenario, las cuadradas en rombo a continuación y los buses en columnas, como en el plano en papel; deja libres las dos puertas

### [v10.11.1] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: el escenario forma parte del fondo del Salón Puerta de Alarcos y sale siempre, sin cargar ningún archivo

### [v10.11.0] - 29/12/2026
- **Módulos:** grandes eventos (informes)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Nuevo informe «Cartel de Entrada» en Imprimir: nombre y mesa de cada cliente por orden alfabético, sin observaciones ni otros datos

### [v10.10.1] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: el Salón Puerta de Alarcos lleva dibujadas la barra, la entrada y las salidas de emergencia; «Ver todo» enseña lo que rodea al salón (cocina, pasillos, aseos); Auto pone las mesas largas junto a la fachada y los buses del lado de la cocina

### [v10.10.0] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Plano de mesas: con el salón de fondo, las mesas se dibujan a su tamaño real (redonda 1,80 m, cuadrada 0,80 m, rectangulares de 1,60 m de ancho), también con Auto y al añadir mesas; las cuadradas se pueden poner en rombo; impresión en A3 o A4; el buffet figura en Puerta de Calatrava

### [v10.9.0] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Plano de mesas: cada salón del Guadiana tiene su propio fondo a escala, que sale solo según el salón del evento, con paredes, puertas y columnas (sacados del plano del hotel); Auto respeta el salón y esquiva las columnas; botones para ver todo e imprimir en A4

### [v10.8.1] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: el plano cargado puede mostrar referencias de la sala (escenario, puerta, ventanas), que también se pueden mover o quitar

### [v10.8.0] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Plano de mesas: botón «Cargar plano» para colocar a cada cliente en su sitio a partir de un archivo; avisa de quién falta o sobra, y las mesas se pueden mover antes de guardar

### [v10.7.46] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: la lista de clientes muestra su referencia (GE-…) en vez de "undefined" y se puede buscar por ella

### [v10.7.45] - 29/12/2026
- **Módulos:** grandes eventos (informes, historial de pagos, plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Informe económico: columna Forma de pago y totales por forma de pago; al registrar un pago hay que elegir la forma (tarjeta, efectivo, transferencia, Bizum, otra) y en los ya registrados se puede completar. Informes impresos: los números de tarjeta escritos en observaciones salen ocultos salvo los 4 últimos

### [v10.7.44] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas, botón Auto rehecho: toda la sala a la vista, buses en columnas a la izquierda, rectangulares arriba y cuadradas abajo, nombres completos y personas reales por mesa; al arrastrar, las mesas se alinean solas y ya no saltan si el plano está desplazado

### [v10.7.43] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas, listado de participantes)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: al guardar, el número de mesa aparece en el listado de participantes sin recargar; los grupos con varias mesas (buses) muestran todas, p. ej. "1.1 a 1.5", y no solo la última

### [v10.7.42] - 29/12/2026
- **Módulos:** grandes eventos (plano de mesas)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Plano de mesas: se inicia sesión antes de leer el evento (corrige "Missing or insufficient permissions"); no deja guardar si el plano no se ha cargado, para no borrar el existente; Firebase 9.23.0 en esta pantalla, igual que Restaurante, para recuperar la caché sin conexión
  - Plano de mesas, botón Auto: hasta 4 personas mesa cuadrada, de 5 a 16 una rectangular (antes se partían a partir de 13) y más de 16 redondas de 10; cada tipo empieza en su propia fila

### [v10.7.41] - 28/12/2026
- **Módulos:** restaurante, salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Restaurante y Salones: guardar una ficha que se abrió antes de un cobro de Redsys ya no pisa el estado PayGold, el enlace, la tarjeta ni la confirmación de la reserva

### [v10.7.40] - 28/12/2026
- **Módulos:** grandes eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Grandes Eventos: un cobro que entra con la ficha abierta ya no se borra al guardar ni al anular; la ficha se abre siempre con los datos actuales; se muestra el pago parcial y el denegado en Estado PayGold; los intentos denegados salen como "Intento denegado" y no como 0,00 €; la fecha de Actualización sale también después de un cobro

### [v10.7.39] - 16/12/2026
- **Módulos:** panel de pagos PayGold
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Caducidad de los enlaces: se muestra la hora real de caducidad en Redsys (p. ej. 19/12 23:59) en vez de una hora más (20/12 00:59)

### [v10.7.38] - 16/12/2026
- **Módulos:** restaurante, salones, grandes eventos (panel de pagos PayGold)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Panel de pagos: si la reserva se amplía después de cobrar, el estado pasa a "Pago parcial recibido" en vez de "Pagado"
  - Panel de pagos: columna de enlaces más ancha y filas sin saltos de línea

### [v10.7.37] - 16/12/2026
- **Módulos:** restaurante, salones (generar enlace PayGold)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Generar enlace PayGold: se descuenta lo ya cobrado; si la reserva se amplía (p. ej. de 10 € a 20 € con 10 € pagados) propone solo lo pendiente (10 €) y muestra Total · Cobrado · Pendiente
  - Restaurante: casillas de adultos y niños más estrechas y de precio más anchas

### [v10.7.36] - 16/12/2026
- **Módulos:** restaurante, salones, grandes eventos (panel de pagos PayGold)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Pagos PayGold: enlaces enviados y cobros recibidos ordenados del más reciente al más antiguo
  - Enlaces enviados: se muestra la fecha de caducidad de cada enlace; en el restaurante, los enlaces caducados sin cobrar salen como "Caducado"
  - Cobros recibidos: la tarjeta ya no muestra "•••• ()" cuando Redsys no envía los dígitos

### [v10.7.35] - 11/12/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: cada salón se distingue por fondo alterno (blanco / azul grisáceo #e8eef7) en toda la fila, incluida la columna del nombre; líneas casi invisibles
  - Salones: días pasados en gris, con dos tonos para mantener la alternancia de filas

### [v10.7.34] - 11/12/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: líneas de la cuadrícula suavizadas (1px gris claro entre salones; líneas entre días casi invisibles)
  - Salones: días pasados en gris neutro uniforme (celdas y cabecera), sin el tono azulado de filas alternas

### [v10.7.33] - 11/12/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: líneas de separación más visibles en la cuadrícula (2px gris entre salones, bajo la cabecera y junto a la columna de nombres; líneas entre días más marcadas)
  - Service worker: caché renovada a `mesachef-matrix-v10.7.33` para que los equipos carguen el cambio

### [v10.7.31] - 04/12/2026
- **Módulos:** grandes-eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Grandes Eventos: en Guadiana vuelve el enlace manual de Eurocaja hasta que su PayGold pase a real

### [v10.7.30] - 01/12/2026
- **Módulos:** functions (webhook PayGold)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - PayGold: la clave Redsys de Cumbria deja de estar en el código del webhook y se lee de un secreto de Firebase

### [v10.7.29] - 01/12/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: panel de pagos (enlaces enviados y cobros)

### [v10.7.28] - 01/12/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: tarjeta del planning más limpia (sin cargo / pago)

### [v10.7.27] - 01/12/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: aviso al guardar con alquiler a 0 € sin marcar sin cargo

### [v10.7.26] - 01/12/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: 'Salón sin cargo' lo marca el comercial

### [v10.7.25] - 01/12/2026
- **Módulos:** salones restaurante
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Señal/Fianza Cobrada solo manual en modo Eurocaja; con Redsys la marca el pago real

### [v10.7.24] - 01/12/2026
- **Módulos:** paygold
- **Tipo de cambio:** PATCH
- **Descripción:**
  - PayGold: modal con el mismo aspecto en Salones

### [v10.7.23] - 01/12/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: búsqueda por teléfono con o sin espacios y por nº de reserva

### [v10.7.22] - 01/12/2026
- **Módulos:** restaurante
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Restaurante: lista de enlaces enviados desde el servidor (incluye anteriores)

### [v10.7.21] - 01/12/2026
- **Módulos:** restaurante
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Restaurante: sin panel de pagos en reservas incluidas

### [v10.7.20] - 01/12/2026
- **Módulos:** sw
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Service worker: no borra cachés de Nexus/CapaSuite y no intercepta Firebase

### [v10.7.19] - 01/12/2026
- **Módulos:** restaurante
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Restaurante: panel de pagos (enlaces enviados y cobros) en la ficha

### [v10.7.18] - 01/12/2026
- **Módulos:** sw
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Fuerza renovación de la app instalada (service worker)

### [v10.7.17] - 30/11/2026
- **Módulos:** salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Salones: arreglo Generar Enlace Redsys, salón sin cargo y pax salón/servicios

### [v10.7.16] - 30/11/2026
- **Módulos:** restaurante
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Restaurante: estado visible del cobro PayGold en la ficha

### [v10.7.15] - 30/11/2026
- **Módulos:** PayGold (js/paygold-service.js), Restaurante, Salones, Grandes Eventos (js/ge-paygold.js)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - PayGold: cada enlace va ligado a la ficha exacta (reserva, evento o participante); en Grandes Eventos el pago va al participante y no se confunde con el código del evento

### [v10.7.14] - 30/11/2026
- **Módulos:** Grandes Eventos (grandes-eventos.html, js/grandes-eventos-bundled.js, js/ge-event-docs.js)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Grandes Eventos: cada evento tiene sus propios documentos (manual, menú PDF, texto WhatsApp); los botones solo salen si el evento los tiene

### [v10.7.13] - 30/11/2026
- **Módulos:** Grandes Eventos (js/grandes-eventos-bundled.js, grandes-eventos.html)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Grandes Eventos: sección de pago PayGold también en Cumbria

### [v10.7.12] - 30/11/2026
- **Módulos:** Grandes Eventos (grandes-eventos.html, js/ge-paygold.js)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Grandes Eventos: participantes nuevos con el sistema PayGold nuevo (botón Generar enlace Redsys, Cumbria y Guadiana); los ya creados con enlace antiguo no cambian

### [v10.7.11] - 30/11/2026
- **Módulos:** Restaurante (js/restaurante.js)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Restaurante: el buscador encuentra por teléfono todas las reservas (futuras, pasadas y anuladas), con o sin espacios

### [v10.7.10] - 30/11/2026
- **Módulos:** Restaurante (js/restaurante.js), Salones (js/salones.js), PayGold (js/paygold-service.js), HTML
- **Tipo de cambio:** PATCH
- **Descripción:**
  - PayGold: botón Redsys también en Guadiana (sin abrir TPV manual); el enlace usa el REF de la reserva y el total; hay que guardar antes de generar

### [v10.7.9] - 30/11/2026
- **Módulos:** PayGold (js/paygold-service.js), Salones (js/salones.js), Restaurante (js/restaurante.js), HTML
- **Tipo de cambio:** PATCH
- **Descripción:**
  - PayGold Guadiana: TPV nuevo 168381036 (en pruebas: enlace manual para el personal; ?paygoldTest=1 para probar)

### [v10.7.8] - 30/11/2026
- **Módulos:** PayGold (js/paygold-service.js), restaurante.html, salones.html
- **Tipo de cambio:** PATCH
- **Descripción:**
  - PayGold: aviso si la reserva ya tiene un enlace pendiente (se puede generar otro tras confirmar)

### [v10.7.7] - 30/11/2026
- **Módulos:** PayGold (js/paygold-session.js, js/paygold-service.js), restaurante.html, salones.html
- **Tipo de cambio:** PATCH
- **Descripción:**
  - PayGold: usuarios de cobro creados desde Control Total (confirmación de email al registrarse) y recarga de caché de los scripts de pago

### [v10.7.6] - 30/11/2026
- **Módulos:** Salones (js/salones.js, salones.html), Restaurante (restaurante.html), PayGold (js/paygold-service.js, js/paygold-session.js)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - PayGold Cumbria: Nº de reserva fijo en salones (EVT-xxxxxx → pedido xxxxxxMESA01) y sesión autorizada para enviar enlaces de pago

### [v10.7.5] - 25/11/2026
- **Salones:** los picnics de Nexus Groups (recogida en recepción, `recogidaRecepcion: true`) no ocupan salón en el cuadrante ni disparan el aviso CRÍTICO; salen en los informes diario y semanal como "🧺 Recepción".

### [v10.7.4] - 24/11/2026
- **Módulos:** Salones (`js/salones.js`, `salones.html`), Restaurante (`js/restaurante.js`, `restaurante.html`), Utilidad de Impresión (`js/printNotes.js`), Tests (`tests/printNotes.test.js`), Service Worker (`sw.js`), HTMLs
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Creación de `js/printNotes.js` (`stripNexusGroupsMetadata`) e integración en `printReport` de Salones y Restaurante para omitir al imprimir la etiqueta automática `[Nexus Groups] Ref: ... | ... | Pax: ...` conservando las observaciones reales del evento (y ocultando la fila de observaciones si queda vacía).
  - Añadidas pruebas unitarias en `tests/printNotes.test.js`.
  - Actualización de parámetros de caché a `?v=10.7.4` en `salones.html` y `restaurante.html`, y `CACHE_NAME` a `mesachef-matrix-v10.7.4` en `sw.js`.

### [v10.7.3] - 24/11/2026
- **Módulos:** Grandes Eventos (`js/grandes-eventos-bundled.js`, `grandes-eventos.html`), Service Worker (`sw.js`), HTMLs
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Añadido el helper `hasSentPaygold(p, pending)` y la insignia visual azul `📤 PayGold enviado` en la tabla de participantes de Grandes Eventos (`renderParticipantsTable`) cuando el enlace PayGold ha sido enviado (`paygoldStatus === 'enlace_enviado'`), existe importe pendiente y no es un *Servicio Incluido*.
  - Adaptada la insignia de fecha límite (`p.chargeDate`) junto a `📤 PayGold enviado` para mostrar `📅 Límite: DD/MM/AAAA`, `🔔 Límite HOY` o `⚠️ Vencido: DD/MM/AAAA`, con alineación uniforme (`inline-flex items-center gap-1`) entre las insignias.
  - Actualizado el botón `📱 WhatsApp PayGold` (`#btnSendWhatsAppPaygold`) para cambiar `#pPaygoldStatus` a `'enlace_enviado'` cuando no sea `'garantizado'` (incluyendo reenvíos desde `'denegado'`) y refrescar el estilo visual mediante `updatePaygoldStatusStyle()`.
  - Actualizado el parámetro de caché a `?v=10.7.3` en `grandes-eventos.html` y `CACHE_NAME` a `mesachef-matrix-v10.7.3` en `sw.js`.

### [v10.7.2] - 24/11/2026
- **Módulos:** Grandes Eventos (`js/grandes-eventos-bundled.js`, `grandes-eventos.html`), Service Worker (`sw.js`), HTMLs
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Restringida la insignia `🛡️ PayGold` en la tabla de participantes de Grandes Eventos (`renderParticipantsTable` mediante `hasPaidWithPaygold` e `isPaygoldPaymentEntry`) para mostrarla únicamente cuando existe un pago real realizado a través del sistema PayGold, excluyendo reservas con *Servicio Incluido*, pagos manuales registrados con `+ Añadir` o `⚡ Todo` y registros sin pago efectivo.
  - Corregido `handleParticipantSubmit()` y `openParticipantModal()` para no asignar ni mantener el estado `garantizado` en reservas con *Servicio Incluido* o sin evidencia real de pago PayGold.
  - Desacoplado el botón genérico `⚡ Todo` (`payFullPendingToModal`) del método `PayGold Eurocaja` y del cambio automático de `#pPaygoldStatus`, conservando la etiqueta PayGold exclusivamente para confirmaciones de PayGold y mostrándola de forma transparente en las filas del historial de pagos de la modal (`renderModalPayments`).
  - Aclarados los textos de etiqueta y opción en `grandes-eventos.html` (`Estado PayGold`, `✅ Pagado por PayGold`), actualizado el parámetro de caché a `?v=10.7.2` y `CACHE_NAME` a `mesachef-matrix-v10.7.2` en `sw.js`.

### [v10.7.1] - 23/11/2026
- **Módulos:** Restaurante (`js/restaurante.js`, `css/restaurante.css`, `restaurante.html`), Service Worker (`sw.js`), HTMLs
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Cambio del placeholder y tooltip por defecto del campo de notas diarias (`.day-note-input`) en Restaurante de `"Ej: Hoy menú 25 €"` a `"Observaciones"`.
  - Actualización de parámetros de caché a `?v=10.7.1` en `restaurante.html` y `CACHE_NAME` a `mesachef-matrix-v10.7.1` en `sw.js`.

### [v10.7.0] - 23/11/2026
- **Módulos:** Restaurante (`js/restaurante.js`, `css/restaurante.css`, `restaurante.html`), Service Worker (`sw.js`), HTMLs
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Añadido un campo de texto editable (`.day-note-input`, placeholder `"Ej: Hoy menú 25 €"`) directamente debajo de cada cabecera de fecha en el cuadrante semanal de Restaurante (`renderGridStructure`).
  - Persistencia y sincronización en tiempo real en Firestore mediante la colección `restaurante_notas_dia` (documento `${hotel}_${dateStr}`), guardando al salir del campo (`focusout`) o pulsar `Enter` (con confirmación visual `.is-saved`), cancelando cambios con `Escape` y manteniendo el borrador/foco si llegan actualizaciones concurrentes.
  - Nuevos estilos en `css/restaurante.css` (`.grid-header-cell.grid-header-day`, `.grid-header-date`, `.day-note-input`, `.has-note`, `.is-saved`) destacando en ámbar los días con nota configurada y respetando el texto exacto introducido.
  - Inclusión de la nota diaria como insignia en la cabecera de cada día dentro de los informes impresos (`printReport`).
  - Actualización de parámetros de caché a `?v=10.7.0` en `restaurante.html` y `CACHE_NAME` a `mesachef-matrix-v10.7.0` en `sw.js`.

### [v10.6.0] - 23/11/2026
- **Módulos:** Restaurante (`restaurante.html`, `js/restaurante.js`, `css/restaurante.css`), Service Worker (`sw.js`), HTMLs
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Sustituida la confirmación nativa (`confirm`) de bloqueo en Restaurante por el nuevo modal `#modalBloqueo` con campo de texto opcional para indicar el **motivo del cierre/bloqueo** (`motivo` guardado en Firestore en `reservas_restaurante` con `type: 'lock'`) y botones de motivos rápidos (`Completo`, `Evento privado`, `Cierre por descanso`, `Mantenimiento`, `Festivo`).
  - Soporte para **editar el motivo** o **desbloquear** turnos ya bloqueados haciendo clic en el icono de candado, en la etiqueta `Cerrado`/`Completo` o directamente sobre la caja del motivo en el cuadrante.
  - Oscurecimiento visual de alto contraste en `css/restaurante.css` y `js/restaurante.js` para fechas y turnos cerrados o bloqueados (`.turn-cell.turn-cell-locked`, `.turn-cell.turn-cell-closed` con trama diagonal y `.day-column.day-column-closed` cuando ambos turnos están cerrados/bloqueados), con texto legible y visibilidad de tarjetas existentes sin desenfoque.
  - Inclusión del motivo del bloqueo en las alertas al intentar crear reservas sobre un turno cerrado (`openBooking` y `saveReservation`) y exclusión de los documentos `type: 'lock'` en los resultados del buscador (`doSearch`).
  - Actualización de parámetros de caché a `?v=10.6.0` en `restaurante.html` y `CACHE_NAME` a `mesachef-matrix-v10.6.0` en `sw.js`.

### [v10.5.0] - 11/11/2026
- **Módulos:** Salones (`js/salones.js`, `js/eventLocation.js`), HTMLs, Integración Nexus Groups
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Desbloqueo y soporte de edición interactiva de **Fecha**, **Hora**, **Salón** y **Jornada** en eventos vinculados a Nexus Groups directamente desde MesaChef sin necesidad de desvincularlos.
  - Sincronización bidireccional entre la cabecera del evento (`evt-fecha`, `evt-hora`) y las líneas de la tabla de servicios (`.row-date`, `.row-time`), permitiendo cambiar la fecha u hora desde cualquier campo indistintamente.
  - Actualizada la función transaccional `changeLinkedSalon` en `eventLocation.js` para registrar `fechaOverride` y `horaOverride` junto a los servicios sincronizados, manteniendo el vínculo intacto con Nexus Groups.
  - Actualizado el servicio de sincronización de Nexus Groups (`mesachefService.js`) para respetar y conservar automáticamente los overrides de salón, fecha, jornada y hora realizados desde MesaChef al sincronizar.
  - Sincronización de scripts a `?v=10.5.0` en plantillas HTML.

### [v10.4.4] - 11/11/2026
- **Módulos:** Salones (`js/salones.js`), HTMLs
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Sincronización automática en tiempo real de fecha entre la cabecera de la modal (`evt-fecha`) y todas las líneas de la tabla de servicios (`.row-date`).
  - Corrección en `saveBooking` para actualizar automáticamente las fechas de las líneas de servicio al cambiar la fecha general del evento, garantizando que el evento se posicione y renderice en el día seleccionado (ej. mover de viernes al domingo).
  - Mecanismo de autorreparación en `renderBookings` y `openBooking`: si una reserva en Firestore tiene actualizada su fecha principal pero sus servicios conservaban la fecha previa desfasada, el cuadrante la posiciona de forma correcta en la nueva fecha y normaliza los servicios al abrir o guardar.
  - Actualizado el parámetro de versión de scripts (`?v=10.4.4`) en `salones.html`.

### [v10.4.3] - 10/11/2026
- **Módulos:** Salones (`js/salones.js`), HTMLs
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Corrección de `ReferenceError: existing is not defined` al guardar eventos desvinculados o existentes en la modal de Salones.
  - Se elevó la variable `existing` al ámbito inicial de la función `saveBooking`, garantizando su disponibilidad en la verificación de salones de eventos Nexus y al guardar en Firestore.
  - Actualizado el parámetro de versión de scripts (`?v=10.4.3`) en las plantillas HTML para forzar la recarga del script corregido sin problemas de caché.

### [v10.4.2] - 09/11/2026
- **Módulos:** Restaurante / Salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Simplificacion visual de PayGold en modales de Restaurante y Salones dejando unicamente la barra de acciones rapida

### [v10.4.1] - 09/11/2026
- **Módulos:** Restaurante / Salones / PayGold Service
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Integración directa de pasarela PayGold Redsys con 1 clic para Cumbria Spa & Hotel (FUC 168271567) con modal y reenvio de webhooks

### [v10.4.0] - 09/11/2026
- **Módulos:** Restaurante / Salones / Webhook / Service Worker
- **Tipo de cambio:** MINOR
- **Descripción:**
  - **Restaurante (`restaurante.html` y `js/restaurante.js`)**:
    - Añadida sección completa de *Garantía y Pago PayGold (Eurocaja Rural / Cumbria)* en la ventana modal de edición y creación de reservas.
    - Soporte multi-hotel respetando la configuración activa (`Sercotel Guadiana: 168355840-001` vs `Cumbria Spa&Hotel: TPV Cumbria`).
    - Campos integrados: Cód. Pedido (`RES-XXXXXX`), Fianza/Cobro (€), Estado Garantía (`pendiente`, `enlace_enviado`, `garantizado`), Enlace PayGold Redsys y Datos de Tarjeta de Referencia (últimos 4 dígitos `•••• •••• •••• [XXXX]`, caducidad y marca).
    - Botones de acción: Copiar Cód. Pedido, Copiar Importe, Regenerar Cód., Fianza Cobrada rápida (`⚡`) y WhatsApp PayGold oficial con enlace bancario seguro.
    - Indicador visual verde con tarjeta `💳 •••• XXXX` / `💳 PAGADO` en las tarjetas del planning cuando la fianza está pagada o garantizada.
    - Ocultación automática del panel PayGold si el servicio está marcado como *Incluido*.
  - **Salones (`salones.html` y `js/salones.js`)**:
    - Añadida sección completa de *Garantía y Señal PayGold* en la modal de eventos.
    - Soporte multi-hotel dinámico según el hotel seleccionado.
    - Campos integrados: Cód. Pedido (`EVT-XXXXXX`), Señal Acordada (€), Estado Garantía/Señal, Enlace PayGold Redsys y Datos de Tarjeta de Referencia.
    - Botones de acción: Copiar Cód. Pedido, Copiar Importe, Regenerar Cód., Señal Cobrada rápida (`⚡`) y WhatsApp Señal PayGold con enlace oficial.
    - Indicador visual verde `💳 •••• XXXX` / `💳 PAGADO` en el planning de salones para eventos con señal garantizada o cobrada.
    - Ocultación automática del panel PayGold si el evento está marcado como *Servicios Incluidos*.
  - **Webhook Central Redsys / Eurocaja (`functions/index.js`)**:
    - Enrutador multi-módulo inteligente: procesa notificaciones online para Restaurante (`RES-`), Salones (`EVT-` / `GRP-`), Spa (`SPA-`) y Grandes Eventos (`GE-`).
    - **Registro y confirmación 100% automática del cobro**: al recibir la confirmación bancaria (código `0000-0099`), el webhook actualiza el estado de la reserva/evento a `confirmada`, el estado PayGold a `garantizado`, suma el importe a la fianza/señal pagada, almacena la referencia de tarjeta (`cardLast4`, marca y caducidad) y anota el pago en el historial de cobros.
    - Sincronización cruzada automática entre reservas de restaurante y salones vinculados.
    - Registro de auditoría transversal en la colección Firestore `auditoria_paygold`.
  - **Cache y Service Worker (`sw.js`)**:
    - Actualizado `CACHE_NAME` a `mesachef-matrix-v10.4.0` con purga forzada de cachés antiguas.
    - Sincronizados query params de versión de scripts en `restaurante.html` y `salones.html` a `?v=10.4.0`.

### [v10.3.15] - 09/11/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Insignias visuales de estado y punto verde de pagado en tabla de participantes de Grandes Eventos

### [v10.3.14] - 09/11/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Desbloqueo del campo Cód. Pedido PayGold (`#pPaygoldRef`), retirando el bloqueo `readonly` para permitir edición libre y conciliación manual en caso de discrepancias con el TPV de Eurocaja Rural.
  - Implementación de auto-formateo a mayúsculas y prefijo `GE-` al teclear o pegar códigos de pedido.
  - Nuevo botón de cobro rápido `⚡ Todo` en el Historial de Pagos para abonar de 1 solo clic la totalidad del importe pendiente.
  - Asistente de abono automático al cambiar el Estado de Garantía a `Garantizado / Pagado`, ofreciendo registrar directamente el pago pendiente sin pasos manuales.
  - Alerta de seguridad al pulsar `🔄 Nuevo Cód.` si ya existía un enlace de Eurocaja pegado, evitando la desincronización entre el enlace de pago de Redsys y el pedido de la ficha.
  - Cache buster actualizado en `grandes-eventos.html` a `?v=10.3.14`.

### [v10.3.13] - 03/11/2026
- **Módulos:** Salones / Restaurante
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Jornada editable en eventos vinculados a Grupos y ajuste persistente tras sincronizar. Conserva personas, servicios y vínculo; comprueba disponibilidad al guardar.
  - Los eventos de Sala sin hora se muestran en el cuadrante como ocupación de día completo hasta elegir jornada.

### [v10.3.12] - 03/11/2026
- **Módulos:** Salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Soporte de servicios de sala y salones por hotel

### [v10.3.11] - 03/11/2026
- **Módulos:** Salones
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Soporte para meriendas y desayunos en cuadrante y sincronizacion bidireccional de salones con Nexus

### [v10.3.10] - 28/10/2026
- **Módulos:** Grandes Eventos / Menú Fin de Año en PDF & WhatsApp
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Conversión directa y nativa del documento Word oficial *"Menu Fin de Año Guadiana 2026.docx"* a PDF de alta resolución (`Menu_Fin_de_Ano_Guadiana_2026.pdf`).
  - Actualización de los botones de la barra de configuración del evento para enlazar y descargar directamente el PDF oficial (`📄 Menú Fin de Año (PDF)`).
  - Configuración del envío por WhatsApp para adjuntar y enlazar directamente el documento PDF oficial a los clientes.

### [v10.3.9] - 28/10/2026
- **Módulos:** Grandes Eventos / Informes de Impresión (Listado de Participantes)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Optimización del aprovechamiento de espacio en folio A4 en el Listado de Participantes: reducción de márgenes de página a `10mm 12mm`, ampliación del ancho de la columna de Titular al 34% para evitar saltos de línea antiestéticos en nombres y compactación del encabezado y pie.
  - Sustitución de las etiquetas de texto en la columna de Estado por iconos discretos y elegantes (`✔` en verde para confirmado y `⏳` en ámbar para pendiente), evitando que las celdas se desborden verticalmente.

### [v10.3.8] - 28/10/2026
- **Módulos:** Grandes Eventos / Menú Fin de Año 2026 & WhatsApp
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Creación de la página web oficial responsive e interactiva del menú de gala: `menu-fin-de-ano-2026.html`, basada en el documento oficial *"Menu Fin de Año Guadiana 2026.docx"* con imágenes, alérgenos, bodega, cotillón con DJ, menú infantil y descarga en PDF.
  - Inclusión en la barra de configuración del evento en `grandes-eventos.html` de los botones:
    - `🍽️ Menú Fin de Año`: Acceso directo para visualizar la carta digital.
    - `📱 Menú WhatsApp`: Modal integrado para enviar el enlace y ficha del menú directamente por WhatsApp a cualquier cliente o grupo.

### [v10.3.7] - 28/10/2026
- **Módulos:** Grandes Eventos / Modal de Participante & PayGold
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Ocultación automática del bloque completo de Garantía y Pago PayGold (Eurocaja Rural) cuando la casilla *"✓ Servicio Incluido (sin cargo)"* está activada.
  - Inclusión de aviso informativo amigable (*"Servicio Incluido (Sin Cargo) - No requiere cobro ni garantía PayGold"*) en sustitución de la sección bancaria.
  - Asignación automática de estado `garantizado` para reservas con servicio incluido al guardar.

### [v10.3.6] - 28/10/2026
- **Módulos:** Grandes Eventos / Informes de Impresión (Listado de Participantes)
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Ajuste en el resumen de cabecera y pie de página del Listado de Participantes impreso: el cómputo de "Confirmados" y "Pendientes" ahora contabiliza estrictamente el número de **personas/comensales** (pax) y no el número de reservas.
  - Eliminación absoluta de cualquier término monetario o de pago en el Listado de Participantes; las reservas con servicio incluido o saldo cubierto se presentan limpiamente como `✅ Confirmado`.
  - Presentación clara en cabecera: `Total Personas: X (Ad / Ni) | Personas Confirmadas: Y | Personas Pendientes: Z`.

### [v10.3.5] - 28/10/2026
- **Módulos:** Grandes Eventos / Informes de Impresión
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Corrección en los informes impresos (Lista de Participantes e Informe Financiero): los participantes marcados con "Servicio Incluido" se computan y reflejan automáticamente como `✅ Confirmado (Incluido)` y pagados al 100%, sumando correctamente a los comensales confirmados y a la recaudación sin computar como saldo pendiente.

### [v10.3.4] - 28/10/2026
- **Módulos:** Grandes Eventos / Informes de Impresión
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Rediseño de los informes de impresión según su propósito operativo y confidencialidad:
    - **Lista de Participantes:** Eliminadas las columnas y cifras económicas (`Pagado` / `Pendiente` en €) para el personal de sala y puerta; sustituidas por columna de estado operativo (`✅ Confirmado` / `⏳ Pendiente`), total de comensales por reserva, mesa y observaciones/alérgenos, con bloque de resumen de asistencia al inicio y pie de tabla.
    - **Distribución de Mesas:** Incorporación de desglose de adultos/niños y observaciones de sala por comensal.
    - **Informe Económico y Financiero:** Reporte exclusivo con el desglose de facturación prevista, recaudación cobrada, saldo pendiente por reserva y sumatorios totales al pie de tabla.

### [v10.3.3] - 28/10/2026
- **Módulos:** Grandes Eventos / Manuales de Usuario
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Incorporación en todos los manuales (Word, HTML interactivo y Markdown) del Paso 5 específico con la captura oficial de Eurocaja Rural (Redsys Canales) donde se activa la casilla "Notificar resultado a la siguiente URL" y se introduce la URL destino del Webhook.
  - Documentación del procedimiento ante modificaciones de comensales e importes mediante el botón `🔄 Nuevo Cód.` para evitar el error de pedido repetido en Redsys.

### [v10.3.2] - 28/10/2026
- **Módulos:** Grandes Eventos / Backend Webhook
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Inclusión en el modal de reserva de la URL de Notificación Online oficial del Webhook Redsys con botón de copiado rápido (`btnCopyWebhookUrl`) para configurar el TPV de Eurocaja Rural.
  - Implementación del botón `🔄 Nuevo Cód.` (`btnRegenPaygoldRef`) para generar automáticamente nuevos códigos o versiones correlativas (`GE-XXXXXX-2`) ante ampliaciones de comensales o reenvíos de enlaces sin colisionar con pedidos anteriores en Redsys.
  - Mejora en la Cloud Function del Webhook para resolver pedidos con sufijo de versión de forma flexible sin perder la trazabilidad de la reserva.

### [v10.3.1] - 28/10/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Corrección en el modal de reserva: eliminación del atributo HTML `required` en el campo del enlace PayGold para permitir guardar y dar de alta la reserva antes de entrar al TPV de Eurocaja Rural. La validación obligatoria se mantiene activa exclusivamente al pulsar el botón de envío de WhatsApp PayGold.

### [v10.3.0] - 28/10/2026
- **Módulos:** Backend (Cloud Functions) / Grandes Eventos / PayGold Eurocaja
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Implementación de Cloud Function 2nd Gen para Webhook de notificación online asíncrona de Redsys (`redsysWebhook` en `europe-west1`).
  - Decodificación y validación automática de parámetros `Ds_MerchantParameters` (Base64/JSON) y verificación de códigos de autorización (0000-0099).
  - Sincronización en tiempo real con Firestore (`participantes_eventos`): cambio de estado a `garantizado`, registro contable en `pagos`, extracción segura de últimos 4 dígitos y caducidad, y guardado en colección de auditoría `auditoria_paygold`.
  - Configuración del proyecto Firebase `mesa-chef-prod` en plan Blaze con activación de APIs Cloud Build, Cloud Functions y Artifact Registry.

### [v10.2.2] - 28/10/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Enlace directo al manual de recepción en cabecera de evento, política estricta de caducidad exacta y sección de seguridad anti-filtraciones RGPD/PCI-DSS

### [v10.2.1] - 28/10/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Ampliación del modal de participante a 1260px y corrección de visibilidad y estilos con colores dinámicos en el selector de Estado Garantía

### [v10.2.0] - 28/10/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Rediseño panorámico adaptable de 2 columnas (1040px) en modal de participante y enlace PayGold obligatorio para confirmación WhatsApp

### [v10.1.3] - 28/10/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Incorporación de política de límite de pago y cancelación no reembolsable en plantilla WhatsApp e invalidación de caché de scripts

### [v10.1.2] - 28/10/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Detección dinámica del nombre del evento en plantilla WhatsApp y botones de copiado rápido de importe y descripción para Eurocaja Rural PayGold

### [v10.1.1] - 28/10/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Corrección de enlace al Portal de Administración TPV Virtual Redsys Canales (Eurocaja Rural)

### [v10.1.0] - 28/10/2026
- **Módulos:** Grandes Eventos
- **Tipo de cambio:** MINOR
- **Descripción:**
  - Integración de Garantía y Pago PayGold (Eurocaja Rural) con fecha de cargo, avisos en tiempo real, protección PCI-DSS y confirmación por WhatsApp para Sercotel Guadiana

### [v10.0.1] - 27/10/2026
- **Módulos:** Varios módulos
- **Tipo de cambio:** PATCH
- **Descripción:**
  - Prueba de bump automático

### [v10.0.0] - 27/10/2026
- **Módulos:** Sistema Completo
- **Tipo de cambio:** Unificación de versión
- **Descripción:** 
  - Establecimiento de versión única global para todos los módulos de MesaChef (`v10.0.0`).
  - Creación del registro centralizado de versiones y control de cambios.
  - Definición de política de incremento de versión global ante cualquier cambio en cualquier módulo.
