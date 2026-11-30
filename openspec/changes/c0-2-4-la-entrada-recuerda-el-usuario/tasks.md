# Tareas · la entrada recuerda el usuario

Ordenadas por dependencia real: decisiones → pruebas → entrada → documentos → comprobación a mano → cierre. Pruebas primero. Cada tarea se cierra con un comando o una comprobación visible, y la evidencia se anota aquí con fecha. Solo se marca lo que se comprobó.

## 1. Decisiones

- [x] 1.1 Decidir con un desarrollador qué se recuerda, el change, el estado de fábrica de la casilla, cuándo se guarda y se olvida, y el cursor. Cierra: `design.md` con cada decisión y su alternativa descartada. **2026-11-28:** las tomó David De Leon (DataDave-Dev) en dos rondas de preguntas con opciones.
- [ ] 1.2 Autorizar, cambiar o retirar las cuatro propuestas del agente de `design.md`, "Open Questions". Cierra: la sección queda vacía y cada respuesta anotada con quién y fecha.

## 2. Pruebas de componente, antes de la entrada

- [x] 2.1 Cuatro pruebas en `access.test.tsx`: primera vez, entrar recordando (y que la contraseña no se guarda), entrada rechazada, entrar sin recordar. Cierra: fallan contra la entrada anterior. **2026-11-28:** `pnpm vitest run src/access.test.tsx` → 4 fallan, 29 pasan.

## 3. Entrada

- [x] 3.1 Casilla "Recordar mi usuario" en `SignInScreen`, texto en `messages.ts`, usuario guardado y olvidado al entrar con éxito, cursor en Contraseña cuando hay usuario recordado. Cierra: `access.test.tsx` pasa completo. **2026-11-28:** `pnpm --dir src/web test` → 111 de 111 en 8 archivos.

## 4. Documentos

- [x] 4.1 Guía de interfaz (sección 5) y backlog 0.1 nombran la casilla. Cierra: los dos archivos la mencionan. **2026-11-28:** escritos.

## 5. Comprobación a mano

- [ ] 5.1 En un navegador real: entrar con la casilla marcada, salir y ver el usuario puesto con el cursor en Contraseña; entrar con la casilla desmarcada, salir y ver la entrada vacía; una entrada rechazada no guarda nada. Cierra: comprobación visible por una persona, anotada aquí con fecha. **2026-11-28, parcial:** el agente vio en Chrome a 1440 px la casilla desmarcada entre Contraseña y Entrar; no entró.
- [ ] 5.2 Lo mismo en una ventana privada o con el almacenamiento bloqueado: la entrada funciona y no recuerda nada. Cierra: comprobación visible por una persona, anotada aquí con fecha.

## 6. Cierre de calidad

Lo que pide `documents/proceso/calidad.md` (decisión 0028).

- [ ] 6.1 Criterios 1 a 3. **2026-11-28, parcial:** `pnpm --dir src/web build` sin errores; `pnpm --dir src/web test` 111 de 111; `pnpm --dir src/web lint` sin avisos nuevos (quedan los siete `only-export-components` que ya estaban). **Sin correr:** `dotnet build`, `dotnet test` (el change no toca el servidor) y `pnpm e2e` (vacía la base de `OSME_DB`; lo autoriza un desarrollador).
- [ ] 6.2 Criterio 4: trazabilidad de cada escenario de `specs/` a su prueba. Cierra: `trazabilidad.md` del change sin escenarios sin prueba.
- [ ] 6.3 Criterios 5 y 7: ningún pendiente de autorizar (tarea 1.2) y reglas de arquitectura verificadas.
- [ ] 6.4 Criterio 6: comprobación manual en equipo real (tareas 5.1 y 5.2).
- [ ] 6.5 Criterios 8 y 9: revisión de seguridad y de código por un agente distinto, sin el contexto de quien construyó. Cierra: informe sin críticos ni altos; cada medio y bajo decidido por un desarrollador.
- [ ] 6.6 Firma del cierre por un desarrollador, con nombre y fecha.

## Workflow follow-up

- Archivar `c0-2-1-entrar-al-sistema` antes que este change.
