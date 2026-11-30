# Tareas · la aplicación estrena componentes

Ordenadas por dependencia real: decisiones → declaración en el servidor → cimientos y piezas → estructura → pantallas → documentos → comprobaciones → cierre. Cada tarea se cierra con un comando o una comprobación visible, y la evidencia se anota aquí con fecha. Solo se marca lo que se comprobó.

## 1. Decisiones

- [x] 1.1 Decidir con un desarrollador la dirección, el alcance, el color, los iconos, la declaración, la estructura y la clave. Cierra: decisión 0032 escrita con cada alternativa descartada. **2026-11-29:** las tomó David De Leon (DataDave-Dev) en tres rondas de preguntas con opciones, tras rechazar cuatro propuestas y aprobar la hoja de componentes dibujada.
- [ ] 1.2 Autorizar, cambiar o retirar las dieciocho propuestas del agente de la decisión 0032. Cierra: su última sección queda vacía, la guía de interfaz sin marcas **[P]** y cada respuesta anotada con quién y fecha.

## 2. Declaración en el servidor

- [ ] 2.1 Pruebas primero: `DocumentModelBuilderTests` (lo declarado llega a la descripción; sin declarar, nulo y neutro; icono y tonos mal declarados se rechazan) y `ApiTests` (la descripción y la lista de documentos los publican). Cierra: no compilan contra el código anterior y pasan contra el nuevo. **2026-11-29, a medias:** escritas antes que el código y sin compilar contra el anterior, que es lo esperado. **No se han corrido contra el nuevo** (tarea 2.3).
- [x] 2.2 `PluralLabel`, `Description` e `Icon` en `[Document]`, `OptionTones` en `[Field]`, sus datos en `DocumentDescription` y `FieldOption`, la validación en `DocumentModelBuilder`, `pluralLabel` e `icon` en `GET /api/meta`, y la declaración del ticket en TI interno. Cierra: el núcleo compila sin advertencias. **2026-11-29:** `dotnet build src/Core` → 0 advertencias, 0 errores. El Host y el módulo no se compilaron (tarea 2.3).
- [ ] 2.3 Correr las pruebas del servidor. Cierra: `dotnet build` sin advertencias y `dotnet test` completo, con el número de casos anotado. **Bloqueada:** el servidor de desarrollo en marcha tiene bloqueada la DLL del módulo en `artifacts/packages/`; hay que detenerlo antes. Un primer intento con el servidor encendido borró parte de esa carpeta; se restauró (ver `design.md`).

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
- [ ] 5.6 Icono de la pestaña del navegador: de OSME, hecho del logo de `brand/osme/` y servido por la propia instalación (decisión 27 del change `0-2-1`, traída aquí por su decisión 33). El agente lo muestra antes de darlo por bueno. Cierra: la pestaña lleva el icono, el navegador no recibe un 404 al pedirlo, y un desarrollador lo dio por bueno con nombre y fecha.

## 6. Documentos

- [x] 6.1 Decisión 0032, índice de decisiones, guía de interfaz (secciones 1 a 6 reescritas), backlog 0.1 y marca de reemplazo en las decisiones 0024, 0025 y 0030. Cierra: los archivos nombran el sistema de componentes. **2026-11-29:** escritos.

## 7. Comprobaciones a la vista

- [ ] 7.1 Recorrido a mano en un navegador real, con sesión y con el servidor ya recompilado: lista de tickets (prioridades con color, plural, línea, icono), lista vacía, alta, detalle, Usuarios, alta de cuenta por pasos, detalle de una cuenta, Roles, formulario de rol, Ajustes, cambio de contraseña, menú de cuenta y buscador. Cierra: comprobación visible por una persona, anotada aquí con fecha. **2026-11-29, parcial:** el agente vio a 1440 px, en capturas de una vista previa con datos de ejemplo y sin servidor, la lista, el detalle, el formulario con un rechazo, Usuarios, el detalle de una cuenta bloqueada, Roles y el menú de cuenta; y la entrada servida por el servidor real.
- [ ] 7.2 Las tres pantallas sin sesión con la forma nueva: alta inicial (cuatro pasos), entrada y cambio obligatorio de contraseña. Cierra: comprobación visible por una persona, anotada aquí con fecha.
- [ ] 7.3 Contraste de los colores de estado y de los neutros nuevos (texto sobre tinte, borde de campo sobre blanco), medido. Cierra: tabla de contrastes anotada aquí, todos por encima del mínimo.
- [ ] 7.4 Teclado y lector de pantalla: menú de cuenta, buscador, navegación, etiquetas de estado. Cierra: comprobación visible por una persona, anotada aquí con fecha.
- [ ] 7.5 Pantalla angosta (menos de 820 px): que nada se rompa hasta que llegue el `0-4-1`. Cierra: comprobación visible por una persona, anotada aquí con fecha.

## 8. Cierre de calidad

Lo que pide `documents/proceso/calidad.md` (decisión 0028).

- [ ] 8.1 Criterios 1 a 3. **2026-11-29, parcial:** `pnpm --dir src/web build` sin errores; `pnpm --dir src/web test` 115 de 115; `pnpm --dir src/web lint` sin avisos nuevos (quedan los siete `only-export-components` que ya estaban). **Sin correr:** `dotnet build` completo, `dotnet test` (tarea 2.3) y `pnpm e2e` (vacía la base de `OSME_DB` y pide detener el servidor; su texto ya se actualizó, tarea 8.2).
- [ ] 8.2 Actualizar `e2e/` al menú de cuenta y al plural "Tickets". Cierra: `pnpm --dir src/web e2e` pasa contra el servidor y Postgres reales. **2026-11-29, a medias:** `access.spec.ts` ya sale por el menú de cuenta y `ticket.spec.ts` busca el título "Tickets"; **sin correr**.
- [ ] 8.3 Criterio 4: trazabilidad de cada escenario de `specs/` a su prueba. Cierra: `trazabilidad.md` del change sin escenarios sin prueba.
- [ ] 8.4 Criterios 5 y 7: ningún pendiente de autorizar (tarea 1.2) y reglas de arquitectura verificadas, incluida la licencia de la dependencia nueva.
- [ ] 8.5 Criterio 6: comprobación manual en equipo real (tareas 7.1 a 7.5).
- [ ] 8.6 Criterios 8 y 9: revisión de seguridad y de código por un agente distinto, sin el contexto de quien construyó. Cierra: informe sin críticos ni altos; cada medio y bajo decidido por un desarrollador.
- [ ] 8.7 Firma del cierre por un desarrollador, con nombre y fecha.

## Workflow follow-up

- Archivar `c0-2-1-entrar-al-sistema`, `c0-2-3` y `c0-2-4` antes que este change, o cerrarlos juntos.
- Al construir `c0-3-1-el-ticket-se-atiende`, usar los componentes descritos y no construidos de la guía, sección 6.
