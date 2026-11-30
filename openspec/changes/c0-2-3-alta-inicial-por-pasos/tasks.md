# Tareas · alta inicial por pasos

Ordenadas por dependencia real: decisiones → pruebas → pantalla → estilo → documentos → punta a punta → cierre. Pruebas primero. Cada tarea se cierra con un comando o una comprobación visible, y la evidencia se anota aquí con fecha. Solo se marca lo que se comprobó.

## 1. Decisiones

- [x] 1.1 Decidir con un desarrollador el change, el estilo, los pasos, los textos, la revisión y la rama. Cierra: decisión 0030 escrita y `design.md` con cada decisión y su alternativa descartada. **2026-11-28:** las tomó David De Leon (DataDave-Dev) en tres rondas de preguntas con opciones.
- [ ] 1.2 Autorizar, cambiar o retirar las seis propuestas del agente de `design.md`, "Open Questions". Cierra: la sección queda vacía y cada respuesta anotada con quién y fecha.

## 2. Pruebas de componente, antes de la pantalla

- [x] 2.1 Reescribir en `access.test.tsx` las pruebas del alta inicial para que recorran los pasos, y agregar las de los pasos, la revisión, retroceder y el rechazo que devuelve al paso. Cierra: fallan contra la pantalla anterior. **2026-11-28:** `pnpm vitest run src/access.test.tsx` → 15 fallan, 13 pasan.

## 3. Pantalla

- [x] 3.1 Textos nuevos en `messages.ts` (decisión 0030, puntos 5 y 7) y retiro de `setupTitle` y `setupLead`. Cierra: ninguna búsqueda de esas dos claves encuentra algo en `src/web/`. **2026-11-28:** `grep -rn "setupTitle'\|setupLead'" src/web/src src/web/e2e` no encuentra nada.
- [x] 3.2 `SetupScreen` por pasos: cuatro pasos, Anterior y Siguiente, revisión, vuelta al paso del primer rechazo con el cursor en su campo, y la mitad petróleo con la lista de pasos (`Door` recibe ese contenido). Cierra: `access.test.tsx` pasa completo. **2026-11-28:** `pnpm vitest run src/access.test.tsx` → 28 pasan.
- [x] 3.3 Estilo de la decisión 0030, punto 8, encerrado en `.door.setup`; se retira `.door.wide`, que ya nadie usa. Cierra: la prueba que revisa que nada apunta fuera de la instalación sigue pasando y la entrada no cambia. **2026-11-28:** `pnpm --dir src/web test` → 106 pasan en 8 archivos (incluye `self-contained.test.tsx`). Que la entrada no cambió **no se comprobó a la vista**.

- [x] 3.4 Mitad petróleo compartida (decisión 0031): proporción 42/58, sin franja turquesa, hexágono y logo a 280 px en las tres pantallas sin sesión. Prueba primero. Cierra: la prueba "the three screens before a session share one brand half…" falla antes y pasa después. **2026-11-28:** falló (1 de 29) antes del cambio; después `pnpm --dir src/web test` → 107 de 107, lint sin avisos nuevos y `build` sin errores. La entrada se vio en Chrome a 1440 px contra el servidor real: hexágono, sin franja, empresa a 32 px y panel sin cambios.

## 4. Documentos

- [x] 4.1 Decisión 0030, su renglón en el índice de decisiones, guía de interfaz (secciones 4 y 5), README (primer arranque) y backlog 0.1. Cierra: los cinco archivos nombran el alta por pasos. **2026-11-28:** escritos. El mismo día se agregó la decisión 0031 y se ajustaron el índice, la guía (secciones 4 y 5) y la decisión 0030.

## 5. De punta a punta

- [ ] 5.1 Prueba de navegador: `e2e/access.spec.ts` recorre los cuatro pasos y comprueba que la revisión no muestra la contraseña. La prueba está escrita. Cierra: `pnpm --dir src/web e2e` pasa contra el servidor y Postgres reales. **Sin correr:** vacía la base de `OSME_DB` y pide detener el servidor que está en el puerto 5080; lo autoriza un desarrollador.
- [ ] 5.2 Recorrido a mano en un navegador real, a 1440 px o más: los cuatro pasos, retroceder, un rechazo que devuelva a un paso, el paso Acceso con código de instalación (desde otro equipo) y crear la empresa. Cierra: comprobación visible por una persona, anotada aquí con fecha. **2026-11-28, parcial:** el agente recorrió en Chrome a 1440 px, contra el servidor real y sin crear la empresa, los cuatro pasos con datos de prueba: lista de pasos con lo escrito, reglas de la contraseña marcadas al cumplirse, "Coincide con la contraseña." y la revisión sin contraseña. **Falta, y lo hace una persona:** retroceder, un rechazo del servidor, el paso Acceso con código de instalación y crear la empresa.
- [ ] 5.5 Decidir qué pasa con el cursor al cambiar de paso. Hoy se queda en el botón Siguiente, igual que en el alta de cuenta: con teclado hay que volver atrás con Mayús+Tab para llegar al primer campo del paso nuevo (visto en Chrome el 2026-11-28). Cierra: decisión de un desarrollador anotada, y prueba si cambia.
- [ ] 5.3 Pantalla angosta (menos de 820 px) y celular: la franja con el logo arriba, "Paso n de 4" con su barra, los campos en una columna. Cierra: comprobación visible por una persona, anotada aquí con fecha.
- [ ] 5.4 El cambio obligatorio de contraseña con la mitad petróleo nueva, y la entrada y el cambio de contraseña en pantalla angosta. Cierra: comprobación visible por una persona, anotada aquí con fecha.

## 6. Cierre de calidad

Lo que pide `documents/proceso/calidad.md` (decisión 0028).

- [ ] 6.1 Criterios 1 a 3. **2026-11-28, parcial:** `pnpm --dir src/web build` sin errores ni advertencias; `pnpm --dir src/web test` 106 de 106; `pnpm --dir src/web lint` sin avisos en `access.tsx`, `messages.ts` ni `styles.css` (quedan los siete `only-export-components` que ya estaban en `forms.tsx`, `shell.tsx` y `session.tsx`). **Sin correr:** `dotnet build` y `dotnet test` (el change no toca el servidor) y `pnpm e2e` (tarea 5.1).
- [ ] 6.2 Criterio 4: trazabilidad de cada escenario de `specs/` a su prueba. Cierra: `trazabilidad.md` del change sin escenarios sin prueba.
- [ ] 6.3 Criterios 5 y 7: ningún pendiente de autorizar (tarea 1.2) y reglas de arquitectura verificadas.
- [ ] 6.4 Criterio 6: comprobación manual en equipo real (tareas 5.2 a 5.4).
- [ ] 6.5 Criterios 8 y 9: revisión de seguridad y de código por un agente distinto, sin el contexto de quien construyó. Cierra: informe sin críticos ni altos; cada medio y bajo decidido por un desarrollador.
- [ ] 6.6 Firma del cierre por un desarrollador, con nombre y fecha.

## Workflow follow-up

- Archivar `c0-2-1-entrar-al-sistema` antes que este change.
- Al construir `c0-2-2-cuenta-de-sistema`, retirar del paso Acceso el bloque del código de instalación.
