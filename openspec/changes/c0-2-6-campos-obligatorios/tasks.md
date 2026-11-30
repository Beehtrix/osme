# Tareas · campos obligatorios

Ordenadas por dependencia real: decisiones → pieza → pantallas → documentos → punta a punta → cierre. Pruebas primero. Cada tarea se cierra con un comando o una comprobación visible, y la evidencia se anota aquí con fecha. Solo se marca lo que se comprobó.

## 1. Decisiones

- [x] 1.0 Decidir con un desarrollador el change, cómo se frena, cómo se marca y si vale para el alta inicial. Cierra: decisión 0033 escrita y `design.md` con cada decisión y su alternativa descartada. **2026-11-30:** las tomó David De Leon (DataDave-Dev) en una ronda de cuatro preguntas con opciones.
- [x] 1.1 Autorizar, cambiar o retirar las siete propuestas del agente de `design.md`, "Open Questions". Cierra: la sección queda vacía y cada respuesta anotada con quién y fecha. **2026-11-30:** David De Leon (DataDave-Dev) autorizó seis y cambió una (la entrada frena sin asteriscos); `design.md`, decisión 5.
- [x] 1.2 Listar, formulario por formulario, qué datos exige el servidor (entrada, alta inicial, cambio de contraseña, alta de cuenta con su paso Roles, contraseña temporal, rol). Cierra: tabla en `design.md` con el archivo del servidor que respalda cada renglón. **2026-11-30:** tabla en `design.md`, decisión 6, leída del servidor.

## 2. La pieza

- [x] 2.1 Pruebas primero de la pieza de etiqueta y de la comprobación: asterisco en el obligatorio, "(opcional)" en el opcional, `aria-required`, vacío y solo espacios. Cierra: fallan contra el código anterior. **2026-11-30:** escritas antes que el código junto con las de las pantallas; `pnpm --dir src/web test` → 9 fallan, 114 pasan.
- [x] 2.2 Construir la pieza y la comprobación, con su estilo. Cierra: las pruebas de 2.1 pasan. **2026-11-30:** `FieldLabel` en `forms.tsx` y la comprobación en `required.ts`; pasan.

## 3. Pantallas

- [x] 3.1 Motor de documentos: `FieldInput` usa la pieza, se retira "(obligatorio)" y guardar no envía con un obligatorio vacío. Prueba primero en `screens.test.tsx`. Cierra: escenarios de `pantallas-genericas` pasan; ninguna búsqueda de la clave `required` de `messages.ts` encuentra un uso. **2026-11-30:** `pnpm --dir src/web test` → 123 de 123; se retiró la clave `required` de `messages.ts` y `tsc --noEmit` no encuentra usos.
- [x] 3.2 Alta inicial: asteriscos y freno por paso; retroceder no exige. Prueba primero en `access.test.tsx`. Cierra: escenarios de `primer-arranque` pasan. **2026-11-30:** 123 de 123. Captura del paso Empresa servida por el servidor real, a 1440 px: el asterisco rojo se ve junto a la etiqueta.
- [x] 3.3 Alta de cuenta por pasos, contraseña temporal y formulario de rol. Prueba primero en `admin.test.tsx`. Cierra: escenarios de `sesion-y-cuentas` pasan. **2026-11-30:** 123 de 123. No se vio en pantalla.
- [x] 3.4 Entrada y cambio de contraseña, según lo que se autorice en 1.1 (propuesta 3). Prueba primero. Cierra: `access.test.tsx` pasa completo. **2026-11-30:** la entrada frena sin asteriscos; el cambio de contraseña marca y exige sus tres cajas. 123 de 123. No se vio en pantalla.

## 4. Documentos

- [ ] 4.1 Guía de interfaz (renglón Campo y la pieza nueva), nota de reemplazo en la decisión 0030 y backlog 0.1. Cierra: los tres archivos nombran los campos obligatorios.

## 5. De punta a punta

- [ ] 5.1 Pruebas de navegador: `e2e/ticket.spec.ts` (el ticket sin título ya no llega al servidor) y `e2e/access.spec.ts`. Cierra: `pnpm --dir src/web e2e` pasa contra el servidor y Postgres reales. Vacía la base de `OSME_DB`; lo autoriza un desarrollador.
- [ ] 5.2 Recorrido a mano en un navegador real: cada formulario con un obligatorio vacío, con teclado, y uno con lector de pantalla. Cierra: comprobación visible por una persona, anotada aquí con fecha.
- [ ] 5.3 Contraste del asterisco sobre el fondo del formulario, medido. Cierra: valor anotado aquí, por encima del mínimo.

## 6. Cierre de calidad

Lo que pide `documents/proceso/calidad.md` (decisión 0028).

- [ ] 6.1 Criterios 1 a 3: compila sin advertencias, todas las pruebas pasan, lint limpio. **2026-11-30:** `pnpm --dir src/web build` sin errores; `pnpm --dir src/web test` 123 de 123; `pnpm --dir src/web lint` sin errores y con las mismas siete advertencias. **Sin correr:** `pnpm e2e` (tarea 5.1) ni `dotnet test` después de este change (no toca el servidor; 384 de 384 el mismo día, antes).
- [ ] 6.2 Criterio 4: `trazabilidad.md` del change sin escenarios sin prueba.
- [ ] 6.3 Criterios 5 y 7: ningún pendiente de autorizar y reglas de arquitectura verificadas.
- [ ] 6.4 Criterio 6: comprobación manual en equipo real (tareas 5.2 y 5.3).
- [ ] 6.5 Criterios 8 y 9: revisión de seguridad y de código por un agente distinto, sin el contexto de quien construyó.
- [ ] 6.6 Firma del cierre por un desarrollador, con nombre y fecha.

## Workflow follow-up

- Archivar `c0-2-1`, `c0-2-3` y `c0-2-5` antes que este change.
