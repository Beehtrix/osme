# Tareas · la entrada recuerda el usuario

Ordenadas por dependencia real: decisiones → pruebas → entrada → documentos → comprobación a mano → cierre. Pruebas primero. Cada tarea se cierra con un comando o una comprobación visible, y la evidencia se anota aquí con fecha. Solo se marca lo que se comprobó.

## 1. Decisiones

- [x] 1.1 Decidir con un desarrollador qué se recuerda, el change, el estado de fábrica de la casilla, cuándo se guarda y se olvida, y el cursor. Cierra: `design.md` con cada decisión y su alternativa descartada. **2026-11-28:** las tomó David De Leon (DataDave-Dev) en dos rondas de preguntas con opciones.
- [x] 1.2 Autorizar, cambiar o retirar las cuatro propuestas del agente de `design.md`, "Open Questions". Cierra: la sección queda vacía y cada respuesta anotada con quién y fecha. **2026-11-30:** las cuatro autorizadas por David De Leon (DataDave-Dev) tal como estaban construidas (`design.md`, decisiones 6 a 9). La 8 la ajustó él mismo ese día al decidir un hallazgo de las revisiones: se guarda el usuario que devuelve el servidor.

## 2. Pruebas de componente, antes de la entrada

- [x] 2.1 Cuatro pruebas en `access.test.tsx`: primera vez, entrar recordando (y que la contraseña no se guarda), entrada rechazada, entrar sin recordar. Cierra: fallan contra la entrada anterior. **2026-11-28:** `pnpm vitest run src/access.test.tsx` → 4 fallan, 29 pasan.

- [x] 2.2 Prueba de navegador de recordar y olvidar el usuario (`design.md`, decisión 10). Cierra: `pnpm e2e` la corre y pasa. **2026-11-30:** `e2e/access.spec.ts › the entrance remembers the username only when asked, and never the password`; pasa (tarea 6.1).
- [x] 2.3 Pruebas de lo decidido tras las revisiones (decisiones 8 ajustada, 11, 12 y 13), antes del código. Cierra: fallan contra la entrada anterior. **2026-11-30:** `pnpm vitest run src/access.test.tsx` → 8 fallan (usuario como lo conoce el servidor, seis valores sin forma de usuario, casilla mientras viaja) y 46 pasan; la del navegador sin almacenamiento pasa desde antes, porque guarda un comportamiento que ya existía.

## 3. Entrada

- [x] 3.1 Casilla "Recordar mi usuario" en `SignInScreen`, texto en `messages.ts`, usuario guardado y olvidado al entrar con éxito, cursor en Contraseña cuando hay usuario recordado. Cierra: `access.test.tsx` pasa completo. **2026-11-28:** `pnpm --dir src/web test` → 111 de 111 en 8 archivos.
- [x] 3.2 Lo decidido tras las revisiones: se guarda el usuario que devuelve el servidor, lo leído se valida, el almacenamiento se lee una vez y la casilla se desactiva mientras la entrada viaja. Cierra: `access.test.tsx` pasa completo. **2026-11-30:** `pnpm --dir src/web test` → 146 de 146 en 8 archivos.

## 4. Documentos

- [x] 4.1 Guía de interfaz (sección 5) y backlog 0.1 nombran la casilla. Cierra: los dos archivos la mencionan. **2026-11-28:** escritos.

## 5. Comprobación a mano

- [x] 5.1 En un navegador real: entrar con la casilla marcada, salir y ver el usuario puesto con el cursor en Contraseña; entrar con la casilla desmarcada, salir y ver la entrada vacía; una entrada rechazada no guarda nada. Cierra: comprobación visible por una persona, anotada aquí con fecha. **2026-11-28, parcial:** el agente vio en Chrome a 1440 px la casilla desmarcada entre Contraseña y Entrar; no entró.
  - **2026-11-30:** recorrida por el agente, no por una persona a mano (`design.md`, decisión 10): Chromium 155 del equipo manejado por Playwright, contra el servidor real con los datos que dejan las pruebas de navegador, a 1440 y a 390 px, leyendo en cada paso los campos, la casilla, el cursor y lo guardado, con captura. Repetida después de los cambios de la tarea 3.2. Visto en los dos anchos: primera vez, entrada vacía, casilla desmarcada y cursor en ningún campo; entrada rechazada con la casilla marcada, nada guardado; entrar como " ADMIN " con la casilla marcada y salir, usuario `admin` puesto, casilla marcada, contraseña vacía y con el cursor, y lo guardado es solo `osme.username = admin`; igual tras recargar; entrada rechazada con la casilla desmarcada, el usuario sigue guardado; entrar con la casilla desmarcada y salir, entrada vacía y nada guardado. Un texto que no es usuario puesto a mano bajo la clave: entrada vacía y casilla desmarcada. **Sin celular físico.**
- [x] 5.2 Lo mismo en una ventana privada o con el almacenamiento bloqueado: la entrada funciona y no recuerda nada. Cierra: comprobación visible por una persona, anotada aquí con fecha.
  - **2026-11-30:** por el agente, mismo medio que la 5.1. Ventana privada: se hizo con una ventana nueva sin datos de la anterior (dentro de la suya recuerda el usuario; otra ventana nueva abre vacía); no se usó el modo incógnito del navegador a mano. Almacenamiento bloqueado: simulado haciendo que leer `localStorage` falle con `SecurityError`; la entrada abre vacía, se entra, se sale y no recuerda nada, sin errores de página.

## 6. Cierre de calidad

Lo que pide `documents/proceso/calidad.md` (decisión 0028).

- [x] 6.1 Criterios 1 a 3. **2026-11-28, parcial:** `pnpm --dir src/web build` sin errores; `pnpm --dir src/web test` 111 de 111; `pnpm --dir src/web lint` sin avisos nuevos (quedan los siete `only-export-components` que ya estaban). **Sin correr:** `dotnet build`, `dotnet test` (el change no toca el servidor) y `pnpm e2e` (vacía la base de `OSME_DB`; lo autoriza un desarrollador).
  - **2026-11-30**, corrida final con todo lo de este change, vaciar la base autorizado ese día por David De Leon: `dotnet build` 0 advertencias y 0 errores; `dotnet test` 504 de 504; `pnpm --dir src/web build` sin errores; `pnpm --dir src/web test` 146 de 146; `pnpm --dir src/web lint` sin avisos; `PLAYWRIGHT_CHROMIUM=/usr/bin/chromium pnpm --dir src/web e2e` 6 de 6.
  - **2026-11-30**, tras la decisión 14 (dos comentarios y una prueba de componente): `dotnet build` 0 advertencias y 0 errores; `pnpm --dir src/web test` 149 de 149; `pnpm --dir src/web lint` sin avisos; `pnpm --dir src/web build` sin errores. **Sin volver a correr:** `dotnet test` (el servidor solo cambió en un comentario) y `pnpm e2e` (ni la interfaz ni la prueba de navegador cambiaron desde la corrida anterior).
- [x] 6.2 Criterio 4: trazabilidad de cada escenario de `specs/` a su prueba. Cierra: `trazabilidad.md` del change sin escenarios sin prueba. **2026-11-30:** 9 de 9 cubiertos. La spec ganó cuatro escenarios por lo decidido tras las revisiones (usuario como lo conoce el sistema, lo guardado sin forma de usuario, la opción mientras viaja, navegador sin almacenamiento). `openspec validate` válido.
- [x] 6.3 Criterios 5 y 7: ningún pendiente de autorizar (tarea 1.2) y reglas de arquitectura verificadas. **2026-11-30:** "Open Questions" vacía. Reglas: el único texto visible está en `messages.ts`; ningún archivo de código nuevo; el change no toca servidor ni base; la revisión de código independiente no encontró faltas a las reglas del proyecto.
- [x] 6.4 Criterio 6: comprobación manual en equipo real (tareas 5.1 y 5.2). **2026-11-30:** corrida por el agente en Chromium, sin celular físico. **Aceptada por David De Leon (DataDave-Dev), 2026-11-30**, como comprobación corrida por el agente (`design.md`, decisión 14).
- [x] 6.5 Criterios 8 y 9: revisión de seguridad y de código por un agente distinto, sin el contexto de quien construyó. Cierra: informe sin críticos ni altos; cada medio y bajo decidido por un desarrollador.
  - **2026-11-30, primera ronda:** revisión de seguridad y revisión de código por dos agentes distintos, sin el contexto de quien construyó. **Sin críticos ni altos.** Seguridad: 2 bajos, 4 informativos. Código: 2 medios, 5 bajos, 4 informativos. Decididos uno por uno por David De Leon (`design.md`, decisiones 8 ajustada y 11 a 13): la prueba de la entrada rechazada, corregida; la prueba de navegador sin el intento rechazado, por el freno de diez entradas por minuto; se guarda el usuario que devuelve el servidor (cierra también el recorte sin prueba); lo leído se valida; la casilla se desactiva mientras viaja; prueba del navegador sin almacenamiento; pruebas de la contraseña afinadas; el olvido solo al entrar se mantiene, con el riesgo anotado.
  - Sin decisión de un desarrollador: un espacio borrado por accidente en una prueba vecina (restaurado); documentos del change desfasados (puestos al día); el almacenamiento leído tres veces (ahora una); leer sí y borrar no (anotado en riesgos).
  - **2026-11-30, segunda ronda, sobre lo corregido:** revisión de seguridad y de código por un tercer agente, sin el contexto de quien construyó; leyó la prueba de navegador sin ejecutarla. **Sin críticos, altos ni medios**; 4 bajos, 3 informativos. Decididos uno por uno por David De Leon (`design.md`, decisión 14): comentarios cruzados entre `access.tsx` y `UsernameRules.cs`; prueba de los valores aceptados; el cursor perdido al desactivarse un control, al backlog 0.1; el margen del freno ya estaba decidido.
  - **Sin revisar por un tercero:** los dos comentarios y la prueba de los valores aceptados de la decisión 14. Los cubre la corrida de abajo.
- [x] 6.6 Firma del cierre por un desarrollador, con nombre y fecha.
  - **Firmado por David De Leon (DataDave-Dev), 2026-11-30.** Lo que se firma: criterios 1 a 5 y 7 a 9 cumplidos con evidencia; criterio 6 cumplido con el recorrido que corrió el agente en Chromium y aceptó el desarrollador, sin celular físico. Quedan sin revisión de un tercero los dos comentarios y la prueba de la decisión 14, y tras ellos no se repitieron `dotnet test` ni `pnpm e2e`.

## Workflow follow-up

- Archivar `c0-2-1-entrar-al-sistema` antes que este change. Hecho el 2026-11-30.
