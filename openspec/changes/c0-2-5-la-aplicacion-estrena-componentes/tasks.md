# Tareas · la aplicación estrena componentes

Ordenadas por dependencia real: decisiones → declaración en el servidor → cimientos y piezas → estructura → pantallas → documentos → comprobaciones → cierre. Cada tarea se cierra con un comando o una comprobación visible, y la evidencia se anota aquí con fecha. Solo se marca lo que se comprobó.

## 1. Decisiones

- [x] 1.1 Decidir con un desarrollador la dirección, el alcance, el color, los iconos, la declaración, la estructura y la clave. Cierra: decisión 0032 escrita con cada alternativa descartada. **2026-11-29:** las tomó David De Leon (DataDave-Dev) en tres rondas de preguntas con opciones, tras rechazar cuatro propuestas y aprobar la hoja de componentes dibujada.
- [x] 1.2 Autorizar, cambiar o retirar las dieciocho propuestas del agente de la decisión 0032. Cierra: su última sección queda vacía, la guía de interfaz sin marcas **[P]** y cada respuesta anotada con quién y fecha. **2026-11-30:** David De Leon (DataDave-Dev) respondió las dieciocho en cinco rondas de preguntas con opciones: autorizó diecisiete como estaban y cambió la 5 (prioridad Normal a neutro). Anotado en la decisión 0032 y en `design.md`, decisión 10; `grep "\[P\]" documents/arquitectura/interfaz.md` no devuelve nada.

## 2. Declaración en el servidor

- [x] 2.1 Pruebas primero: `DocumentModelBuilderTests` (lo declarado llega a la descripción; sin declarar, nulo y neutro; icono y tonos mal declarados se rechazan) y `ApiTests` (la descripción y la lista de documentos los publican). Cierra: no compilan contra el código anterior y pasan contra el nuevo. **2026-11-29, a medias:** escritas antes que el código y sin compilar contra el anterior, que es lo esperado. **No se han corrido contra el nuevo** (tarea 2.3). **2026-11-30:** corridas contra el nuevo dentro del `dotnet test` completo de la tarea 2.3; pasan.
- [x] 2.2 `PluralLabel`, `Description` e `Icon` en `[Document]`, `OptionTones` en `[Field]`, sus datos en `DocumentDescription` y `FieldOption`, la validación en `DocumentModelBuilder`, `pluralLabel` e `icon` en `GET /api/meta`, y la declaración del ticket en TI interno. Cierra: el núcleo compila sin advertencias. **2026-11-29:** `dotnet build src/Core` → 0 advertencias, 0 errores. El Host y el módulo no se compilaron (tarea 2.3).
- [x] 2.3 Correr las pruebas del servidor. Cierra: `dotnet build` sin advertencias y `dotnet test` completo, con el número de casos anotado. **Bloqueada:** el servidor de desarrollo en marcha tiene bloqueada la DLL del módulo en `artifacts/packages/`; hay que detenerlo antes. Un primer intento con el servidor encendido borró parte de esa carpeta; se restauró (ver `design.md`). **2026-11-30:** con el servidor detenido, en la rama `feat/c0-2-5-la-aplicacion-estrena-componentes`: `dotnet build` → 0 advertencias, 0 errores; `dotnet test` → 504 de 504, 0 omitidas.

## 3. Cimientos y piezas

- [x] 3.1 `lucide-react` como dependencia de la interfaz. Cierra: `pnpm --dir src/web install` deja `lucide-react` en `package.json` y su licencia es ISC. **2026-11-29:** versión 1.82.0, licencia ISC leída de su `package.json`.
- [x] 3.2 Colores de estado, neutros, radios y sombras como variables de `styles.css`; tipografía base de 14 px. Cierra: la prueba de que nada apunta fuera de la instalación sigue pasando. **2026-11-29:** `self-contained.test.tsx` pasa dentro de las 115.
- [x] 3.3 `ui.tsx`: `Tag`, `Notice`, `EmptyState`, `Initials` y `DocumentIcon`, con el catálogo de iconos fuera del arranque. Cierra: prueba de la etiqueta con tono, y el arranque no crece por el catálogo. **2026-11-29:** `fields.test.tsx` pasa; `pnpm build` → `index` de 292 kB (453 kB con el catálogo dentro, medido antes de sacarlo; 277 kB antes del change).

## 4. Estructura

- [x] 4.1 Barra superior con buscador y menú de cuenta, barra lateral con iconos, migas sobre el título y `ScreenHeader` con icono, línea y acciones. Cierra: `shell.test.tsx` pasa con las pruebas reescritas y las nuevas. **2026-11-29:** 5 pruebas fallaron contra la estructura nueva, se reescribieron y se agregaron 3; `pnpm --dir src/web test` → 115 de 115.

## 5. Pantallas

- [x] 5.1 Lista, formulario y detalle de documentos, Usuarios, Roles, Ajustes de acceso y cambio de contraseña con las piezas del sistema; estados de cuenta y de rol como etiquetas con tono; avisos con su significado. Cierra: todas las pruebas de componente pasan sin tocar lo que afirman de comportamiento. **2026-11-29:** 115 de 115; de `admin.test.tsx`, `screens.test.tsx` y `access.test.tsx` no se cambió ninguna afirmación.
- [x] 5.2 Pantallas sin sesión con la forma del sistema: se retiran los radios y la altura de control propios del alta inicial. Cierra: `access.test.tsx` pasa. **2026-11-29:** pasa. Solo la entrada se vio en pantalla.

- [x] 5.3 Pasos en forma de flechas que encajan (pedido el 2026-11-29). Cierra: las pruebas del alta de cuenta siguen pasando y las flechas se ven encajadas en sus tres estados. **2026-11-29:** `pnpm --dir src/web test` → 115 de 115; visto en una captura a 1280 px con el paso actual en la primera, la tercera y la última posición, y en 420 px de ancho, donde pasan a dos renglones. **No se vio** dentro del alta de cuenta con el servidor real.

- [x] 5.4 Movimiento (pedido el 2026-11-29): entrada de pantallas y de sus partes, menús, grupos, pasos, barra lateral que se desliza y cambios de color; nada para quien pidió menos movimiento. Cierra: la prueba de ocultar la barra comprueba que queda fuera de alcance, y en un navegador real la barra viaja y sin movimiento no se anima nada. **2026-11-29:** `pnpm --dir src/web test` → 115 de 115; medido en Chrome con Playwright: a 90 ms el margen de la barra iba en −153 px de −244 y al terminar quedó oculta; con "reducir movimiento" la animación es `none` y la transición 0 s. **No se vio** el conjunto con el servidor real ni a mano.

- [x] 5.5 Versión suave del movimiento para quien pidió menos al sistema (decisión 0032, punto 15): fundidos sin desplazamiento, barra lateral sin deslizar y barra de carga que late. Prueba primero. Cierra: la prueba de las pantallas de carga falla antes y pasa después, y en un navegador real con esa preferencia la barra late sin moverse. **2026-11-29:** la prueba falló (1 de 115) y ahora pasa; medido en Chrome con Playwright y "reducir movimiento": la barra ocupa los 240 px, no se desplaza y su opacidad va de 1,00 a 0,31 en 880 ms; lo que llega usa `fade`; la barra lateral llega a su sitio sin transición; los cambios de color conservan sus 140 ms. La causa del reporte: el equipo de David tiene apagados los efectos de animación de Windows (leído del sistema). **No se vio** a mano en ese equipo.
- [x] 5.6 Icono de la pestaña del navegador: de OSME, hecho del logo de `brand/osme/` y servido por la propia instalación (decisión 27 del change `0-2-1`, traída aquí por su decisión 33). El agente lo muestra antes de darlo por bueno. Cierra: la pestaña lleva el icono, el navegador no recibe un 404 al pedirlo, y un desarrollador lo dio por bueno con nombre y fecha. **2026-11-30:** el agente mostró el cubo del logo a 16, 32, 64 y 180 px en pestaña clara y oscura; David De Leon (DataDave-Dev) eligió el cubo con blanco en tema oscuro, solo SVG (`design.md`, decisión 11). La prueba de `self-contained.test.tsx` falló antes (1 de 150) y pasa (150 de 150 ese momento); en `pnpm e2e` el servidor real entrega `/favicon.svg` con 200 e `image/svg+xml`. **No se vio** todavía en una pestaña real (tarea 7.1).

## 6. Documentos

- [x] 6.1 Decisión 0032, índice de decisiones, guía de interfaz (secciones 1 a 6 reescritas), backlog 0.1 y marca de reemplazo en las decisiones 0024, 0025 y 0030. Cierra: los archivos nombran el sistema de componentes. **2026-11-29:** escritos.

## 7. Comprobaciones a la vista

- [x] 7.1 Recorrido a mano en un navegador real, con sesión y con el servidor ya recompilado: lista de tickets (prioridades con color, plural, línea, icono), lista vacía, alta, detalle, Usuarios, alta de cuenta por pasos, detalle de una cuenta, Roles, formulario de rol, Ajustes, cambio de contraseña, menú de cuenta y buscador. Cierra: comprobación visible por una persona, anotada aquí con fecha. **2026-11-29, parcial:** el agente vio a 1440 px, en capturas de una vista previa con datos de ejemplo y sin servidor, la lista, el detalle, el formulario con un rechazo, Usuarios, el detalle de una cuenta bloqueada, Roles y el menú de cuenta; y la entrada servida por el servidor real. **2026-11-30, recorrido por el agente** (`design.md`, decisión 12), con Chromium y Playwright contra el servidor real (`dotnet run --project src/Host`) y Postgres, sobre una base vacía. A 1440 px, con capturas de cada una: lista de tickets vacía (icono del documento en cuadro turquesa, "Crear el primero"), alta, alta con un rechazo, lista con tres tickets (Alta en etiqueta roja, Normal como texto sin etiqueta, Baja en etiqueta azul; plural "Tickets", línea e icono), detalle, Usuarios (Activa en verde, Temporal en ámbar), alta de cuenta en sus cuatro pasos con las flechas, cuenta creada, detalle de una cuenta, Roles, formulario de rol, Ajustes de acceso, cambio de contraseña, menú de cuenta abierto, buscador con y sin resultados. La pestaña pide `/favicon.svg` y recibe 200 `image/svg+xml`. Ninguna respuesta 4xx o 5xx ni error de consola en todo el recorrido. **Hallado y corregido:** el cambio de contraseña dentro de la aplicación no iba en tarjeta, contra la propuesta 12; prueba primero (`access.test.tsx`, falló 1 de 150) y ahora va en tarjeta con sus botones al pie, visto en captura. **No se vio:** una cuenta bloqueada ni una inactiva con el servidor real (sí en la vista previa del 2026-11-29), ni el icono dentro de una pestaña a la vista de una persona. **Segundo recorrido, con el código final tras las revisiones:** mismas pantallas y mismo resultado, sin respuestas 4xx o 5xx ni errores de consola; además, en el detalle de un ticket la miga "Tickets" es enlace a la lista y nada se marca como página actual, y una cuenta o un rol que no existen dicen "No se encontró lo que buscas." centrado, con su icono de atención. **Aceptado por David De Leon (DataDave-Dev) el 2026-11-30**, con los límites dichos: sin oír un lector de pantalla, sin ver el icono en una pestaña real y sin ver una cuenta bloqueada o inactiva con el servidor real.
- [x] 7.2 Las tres pantallas sin sesión con la forma nueva: alta inicial (cuatro pasos), entrada y cambio obligatorio de contraseña. Cierra: comprobación visible por una persona, anotada aquí con fecha. **2026-11-30, recorrido por el agente** (`design.md`, decisión 12), con Chromium y Playwright contra el servidor real (`dotnet run --project src/Host`) y Postgres, sobre una base vacía. Entrada, cambio obligatorio de contraseña (entrando como `system` con la contraseña temporal del registro) y los cuatro pasos del alta inicial, a 1440 px y a 760 px, con capturas. La entrada y el alta van en tarjeta; **el cambio obligatorio no va en tarjeta**: sus campos van sueltos sobre la mitad clara. Queda a decisión de un desarrollador si la propuesta 12 lo alcanza. **Decidido y corregido el mismo día** (`design.md`, decisión 14): el cambio obligatorio va en la misma tarjeta que la entrada; visto en captura a 1440 px y a 760 px en un segundo recorrido con el código final. **Aceptado por David De Leon (DataDave-Dev) el 2026-11-30**, con los límites dichos: sin oír un lector de pantalla, sin ver el icono en una pestaña real y sin ver una cuenta bloqueada o inactiva con el servidor real.
- [x] 7.3 Contraste de los colores de estado y de los neutros nuevos (texto sobre tinte, borde de campo sobre blanco), medido. Cierra: tabla de contrastes anotada aquí, todos por encima del mínimo. **2026-11-30, medido por el agente** en el navegador real durante el recorrido: de cada texto visible de 26 pantallas se tomó su color y el del fondo pintado detrás, y se calculó el contraste de WCAG 2. Salieron 26 pares distintos y ninguno queda por debajo de su mínimo (4,5 para texto; 3 para títulos de 24 px o más). El más justo es el texto de apoyo sobre el fondo de página, 4,67. **Segundo recorrido, con el cambio obligatorio ya en tarjeta:** los mismos 26 pares, ninguno por debajo del mínimo; el borde de campo de esa pantalla queda sobre blanco (3,22).

  | texto sobre fondo | contraste | mínimo | pasa | ejemplo |
  |---|---|---|---|---|
  | #5b727b #f3f6f7 | 4.67 | 4.5 | sí | SPAN |
  | #17794a #e5f5ec | 4.81 | 4.5 | sí | tag success |
  | #5b727b #ffffff | 5.08 | 4.5 | sí | DT |
  | #8a5a00 #fff3d1 | 5.36 | 4.5 | sí | tag warning |
  | #b42318 #fde9e7 | 5.63 | 4.5 | sí | tag danger |
  | #1b5aa8 #e6f0fb | 5.93 | 4.5 | sí | tag info |
  | #0b6463 #f3f6f7 | 6.41 | 4.5 | sí | eyebrow |
  | #b42318 #ffffff | 6.57 | 4.5 | sí | field-error |
  | #33505a #e1e8eb | 6.96 | 4.5 | sí | LI |
  | #0b6463 #ffffff | 6.96 | 4.5 | sí | eyebrow |
  | #ffffff #0b6463 | 6.96 | 4.5 | sí | number |
  | #d3e6eb #074d63 | 7.24 | 4.5 | sí | door-licence |
  | #33505a #f3f6f7 | 7.94 | 4.5 | sí | door-note |
  | #074d63 #f3f6f7 | 8.59 | 4.5 | sí | plain |
  | #33505a #ffffff | 8.62 | 4.5 | sí | hint |
  | #ffffff #074d63 | 9.33 | 4.5 | sí | primary |
  | #074d63 #ffffff | 9.33 | 4.5 | sí | BUTTON |
  | #ffffff #1d4752 | 10.18 | 4.5 | sí | where |
  | #d3e6eb #04323f | 10.62 | 4.5 | sí | company |
  | #04323f #e3f4f4 | 12.07 | 4.5 | sí | done |
  | #04323f #f3f6f7 | 12.61 | 3 | sí | H1 |
  | #10262e #fde9e7 | 13.44 | 4.5 | sí | P |
  | #04323f #ffffff | 13.70 | 3 | sí | H1 |
  | #ffffff #04323f | 13.70 | 4.5 | sí | account-name |
  | #10262e #f3f6f7 | 14.44 | 4.5 | sí | LABEL |
  | #10262e #ffffff | 15.69 | 4.5 | sí | LABEL |

  Calculado aparte, lo que no es texto: borde de campo `#7d939c` sobre blanco 3,22 (mínimo 3); **contra el fondo de página `#f3f6f7` da 2,96, por debajo de 3**: pasa en los campos del cambio obligatorio de contraseña, que no van en tarjeta (tarea 7.2); su interior es blanco, así que el borde cumple contra el interior y no contra lo que lo rodea. El texto de apoyo `#5b727b` daría 4,47 sobre tinte turquesa y 4,09 sobre el gris de los pasos pendientes; en el recorrido no apareció sobre ninguno de los dos (los pasos pendientes usan `#33505a`, 6,96). **Aceptado por David De Leon (DataDave-Dev) el 2026-11-30**, con los límites dichos: sin oír un lector de pantalla, sin ver el icono en una pestaña real y sin ver una cuenta bloqueada o inactiva con el servidor real.
- [x] 7.4 Teclado y lector de pantalla: menú de cuenta, buscador, navegación, etiquetas de estado. Cierra: comprobación visible por una persona, anotada aquí con fecha. **2026-11-30, recorrido por el agente** (`design.md`, decisión 12), con Chromium y Playwright contra el servidor real (`dotnet run --project src/Host`) y Postgres, sobre una base vacía. **Teclado:** el menú de cuenta abre con Enter, Tab recorre "Cambiar contraseña" → "Salir" y sigue a la barra lateral, Enter sobre una opción la abre, Escape cierra y devuelve el cursor al botón, clic fuera cierra. El orden de Tab es barra superior → barra lateral → contenido, y los once controles recorridos con Tab en la lista de tickets tienen foco visible. Con la barra lateral oculta, escribir "rol" en el buscador la trae con solo "Roles", y al borrar vuelve a ocultarse. **Lector de pantalla: no se oyó.** Se revisó lo que un lector recibe: el menú se llama "Cuenta", su botón lleva `aria-expanded` y `aria-haspopup="menu"`; el buscador se llama "Buscar opción"; la opción actual lleva `aria-current`; las etiquetas de estado dicen su palabra ("Alta", "Baja", "Activa", "Temporal") y su icono va oculto al lector; la barra lateral oculta queda `inert` y `aria-hidden`. **Segundo recorrido:** dentro de `role="menu"` solo quedan las dos opciones; con la barra traída por la búsqueda, su botón dice "Ocultar el menú" y `aria-expanded="true"`. **Aceptado por David De Leon (DataDave-Dev) el 2026-11-30**, con los límites dichos: sin oír un lector de pantalla, sin ver el icono en una pestaña real y sin ver una cuenta bloqueada o inactiva con el servidor real.
- [x] 7.5 Pantalla angosta (menos de 820 px): que nada se rompa hasta que llegue el `0-4-1`. Cierra: comprobación visible por una persona, anotada aquí con fecha. **2026-11-30, recorrido por el agente** (`design.md`, decisión 12), con Chromium y Playwright contra el servidor real (`dotnet run --project src/Host`) y Postgres, sobre una base vacía. A 760 px, con capturas: lista de tickets, alta de ticket, Usuarios, entrada, cambio obligatorio y alta inicial. La barra lateral pasa arriba del contenido a todo lo ancho, las tablas caben y nada desborda ni se encima. A 390 px la pantalla desborda a lo ancho (157 px en tickets, 198 px en Usuarios) y la cuenta de la barra superior queda cortada: es el pendiente ya anotado en el backlog 0.1 para el `0-4-1`.
 **Aceptado por David De Leon (DataDave-Dev) el 2026-11-30**, con los límites dichos: sin oír un lector de pantalla, sin ver el icono en una pestaña real y sin ver una cuenta bloqueada o inactiva con el servidor real.
## 8. Cierre de calidad

Lo que pide `documents/proceso/calidad.md` (decisión 0028).

- [x] 8.1 Criterios 1 a 3. **2026-11-29, parcial:** `pnpm --dir src/web build` sin errores; `pnpm --dir src/web test` 115 de 115; `pnpm --dir src/web lint` sin avisos nuevos (quedan los siete `only-export-components` que ya estaban). **Sin correr:** `dotnet build` completo, `dotnet test` (tarea 2.3) y `pnpm e2e` (vacía la base de `OSME_DB` y pide detener el servidor; su texto ya se actualizó, tarea 8.2). **2026-11-30, completo, con el código final:** `dotnet build` → 0 advertencias, 0 errores; `dotnet test` → 510 de 510; `pnpm --dir src/web test` → 156 de 156 en 8 archivos; `pnpm --dir src/web lint` → sin avisos; `pnpm --dir src/web build` sin errores; `pnpm --dir src/web e2e` → 6 de 6 contra el servidor y Postgres reales. La prueba de navegador se corrió antes de la última compilación de la interfaz, que solo cambió el atributo de color de `favicon.svg`.
- [x] 8.2 Actualizar `e2e/` al menú de cuenta y al plural "Tickets". Cierra: `pnpm --dir src/web e2e` pasa contra el servidor y Postgres reales. **2026-11-29, a medias:** `access.spec.ts` ya sale por el menú de cuenta y `ticket.spec.ts` busca el título "Tickets"; **sin correr**. **2026-11-30:** `OSME_DB=… PLAYWRIGHT_CHROMIUM=/usr/bin/chromium pnpm --dir src/web e2e` → 6 de 6 contra el servidor y Postgres reales, con la base vaciada con permiso de David De Leon. Corrida antes del cambio de la prioridad Normal a neutro; se vuelve a correr al cierre (tarea 8.1).
- [x] 8.3 Criterio 4: trazabilidad de cada escenario de `specs/` a su prueba. Cierra: `trazabilidad.md` del change sin escenarios sin prueba. **2026-11-30:** `trazabilidad.md` escrita: 18 de 18 escenarios cubiertos; con los dos escenarios que agregaron las decisiones de la tarea 8.6 son 20 de 20. Al hacerla faltaba prueba de que un icono que el juego no tiene deja el genérico; se agregó a `fields.test.tsx` (151 de 151).
- [x] 8.4 Criterios 5 y 7: ningún pendiente de autorizar (tarea 1.2) y reglas de arquitectura verificadas, incluida la licencia de la dependencia nueva. **2026-11-30:** ningún pendiente de autorizar (tarea 1.2; `grep "\[P\]" documents/arquitectura/interfaz.md` vacío). Reglas de arquitectura: todo archivo de código de `src/`, `tests/` y `src/web/e2e/` lleva `LGPL-3.0-or-later` (recorridos con un script, ninguno sin aviso); `lucide-react` 1.82.0 es ISC (leído de su `package.json`) y el `pnpm-lock.yaml` fija la versión; el núcleo y el Host no nombran a TI interno salvo en un comentario; sin tablas nuevas; la revisión de código no halló texto visible fijo en el código ni un módulo usando internos de otro. `openspec validate` → válido.
- [x] 8.5 Criterio 6: comprobación manual en equipo real (tareas 7.1 a 7.5). **2026-11-30:** la corrió el agente contra el servidor real con Chromium (`design.md`, decisión 12) y la aceptó David De Leon (DataDave-Dev), sin celular físico ni segundo equipo.
- [x] 8.6 Criterios 8 y 9: revisión de seguridad y de código por un agente distinto, sin el contexto de quien construyó. Cierra: informe sin críticos ni altos; cada medio y bajo decidido por un desarrollador. **2026-11-30:** dos agentes sin el contexto de quien construyó, uno de seguridad y uno de código, solo lectura. **Ningún hallazgo crítico ni alto.** David De Leon (DataDave-Dev) decidió cada medio y cada bajo, uno por uno (`design.md`, decisiones 13 y 14).

  | # | Revisión | Nivel | Hallazgo | Decisión |
  |---|---|---|---|---|
  | 1 | seguridad y código | medio | `Icon = "constructor"` pasa la validación y deja la interfaz en blanco | corregido |
  | 2 | código | medio | plural o línea en blanco dejan enlace y título vacíos | corregido: se rechaza al cargar |
  | 3 | código | medio | en un registro, la miga marca la lista como página actual y no enlaza | corregido: enlace a la lista |
  | 4 | código | medio | "no encontrado" de cuenta y de rol sin la pieza centrada | corregido |
  | 5 | seguridad | bajo | el tono llega a la clase sin comprobarse en la interfaz | corregido |
  | 6 | seguridad | bajo | el color del icono de la pestaña depende de un estilo dentro del SVG; sin confirmar | corregido: color también como atributo |
  | 7 | seguridad y código | bajo | el nombre del icono acepta un salto de línea final | corregido en el icono; identificadores al backlog 0.1 |
  | 8 | código | bajo | el botón de la barra lateral dice lo contrario mientras se busca | corregido |
  | 9 | código | bajo | nombre y usuario dentro de `role="menu"`; no cierra al salir con Tab | corregido lo primero; lo segundo al backlog 0.1 |
  | 10 | código | bajo | el icono declarado parpadea en cada pantalla (inferido) | corregido |
  | 11 | código | bajo | dos pruebas flojas del icono genérico | corregido |
  | 12 | código | bajo | lógica repetida: dibujos a mano y cierre de menú | al backlog 0.1 |
  | 13 | código | bajo | iniciales parten un carácter fuera del plano básico | corregido |
  | 14 | código | bajo | faltaban tres pruebas de servidor | agregadas; pasaron sin tocar el código |

  Lo que las revisiones dijeron no haber podido comprobar: el icono de la pestaña en Chrome, Firefox y Safari reales; que la integración continua instale con el archivo de versiones congelado; avisos publicados de `lucide-react` 1.82.0; lectura línea por línea de `users.tsx`, `roles.tsx`, `settings.tsx`, `access.tsx`, `forms.tsx` y `styles.css`. Las correcciones posteriores a las revisiones pasaron por una segunda revisión independiente (abajo).

  **Segunda revisión, 2026-11-30**, pedida por David De Leon antes de firmar: otro agente sin contexto, solo lectura, sobre lo corregido tras las primeras. Corrió `pnpm --dir src/web test` (156 de 156). **Ningún hallazgo crítico ni alto.** Un medio y ocho bajos, **todos pendientes de que un desarrollador los decida, uno por uno**; hasta entonces la tarea 8.7 no se firma.

  | # | Nivel | Dónde | Hallazgo | Decisión |
  |---|---|---|---|---|
  | S1 | medio | `shell.tsx:149-152` | Con la barra oculta y algo escrito en el buscador, el botón dice "Ocultar el menú" pero el clic invierte lo recordado (de oculta a mostrada) sin efecto a la vista; al borrar la búsqueda la barra queda mostrada, lo contrario de lo pulsado. Sale de la corrección 8 de la primera ronda. Salidas vistas: que el clic vacíe la búsqueda y deje la barra oculta; desactivar el botón mientras se busca; volver a que etiqueta y `aria-expanded` sigan lo recordado | pendiente |
  | S2 | bajo | `DocumentModelBuilder.cs:96` | `Identifier()` sigue con `$` y acepta un salto de línea final; valida paquete, documento, campo, opciones y el nombre del manifiesto, y es la guarda de los nombres en el SQL de tablas. No es inyección. Ya está en el backlog 0.1 por la decisión 13 | pendiente |
  | S3 | bajo | `ui.tsx:19-22,42` | Lo ya traído solo se consulta al montar: si el nombre del icono cambia en la misma instancia, se ve la hoja genérica un instante. Hoy las pantallas se montan de nuevo al cambiar de sección | pendiente |
  | S4 | bajo | `fields.test.tsx:122-130` | La prueba de `constructor`, `toString` y `valueOf` no fija por sí sola el `Object.hasOwn` (la otra guarda basta para que pase); no cubre `__proto__` ni la cadena vacía. Inferido | pendiente |
  | S5 | bajo | `App.tsx:143` | `nested` vale para cualquier sección: en `#/access-settings/loquesea` la miga "Ajustes de acceso" es un enlace a sí misma, sin página actual | pendiente |
  | S6 | bajo | `shell.tsx:199` | Dentro de un registro la barra lateral sigue marcando la opción con `aria-current="page"` mientras la miga ya no; existía antes | pendiente |
  | S7 | bajo | `shell.tsx:90-104` | Las dos opciones del menú quedaron con la sangría anterior dentro del `div` nuevo; solo formato | pendiente |
  | S8 | bajo | `ui.tsx:115` | Las iniciales toman el primer punto de código, no el primer grafema: una bandera o una letra con acento combinante salen partidas | pendiente |
  | S9 | bajo | `favicon.svg` | Sin comprobar en un navegador: si la política de contenido bloquea el estilo de dentro del SVG, en tema oscuro el icono queda petróleo sobre oscuro. Falta verlo en Chrome y Firefox en oscuro | pendiente |

  No pudo comprobar: las pruebas de C# (leídas, no corridas por ese agente; el constructor las corrió: 510 de 510), el icono de la pestaña en un navegador real y el aspecto de las tarjetas y del menú (solo leyó los estilos).
- [ ] 8.7 Firma del cierre por un desarrollador, con nombre y fecha. **2026-11-30:** David De Leon pidió una segunda revisión antes de firmar; llegó sin críticos ni altos y con nueve hallazgos por decidir (tarea 8.6, S1 a S9). **Para retomar:** decidir S1 a S9, aplicar lo que se decida corregir con prueba primero, volver a correr `dotnet test`, `pnpm test`, `pnpm lint` y `pnpm e2e`, y entonces preguntar la firma. Después: archivar el change y seguir con el `0-2-6`.

## Workflow follow-up

- Archivar `c0-2-1-entrar-al-sistema`, `c0-2-3` y `c0-2-4` antes que este change, o cerrarlos juntos.
- Al construir `c0-3-1-el-ticket-se-atiende`, usar los componentes descritos y no construidos de la guía, sección 6.
