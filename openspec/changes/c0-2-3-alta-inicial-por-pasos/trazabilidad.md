# Trazabilidad escenario → prueba · alta inicial por pasos

Fecha: 2026-11-30 · Hecha por el agente que construyó, apoyada en el mapa de la revisión de código independiente del mismo día · Pide: [proceso de calidad](../../../documents/proceso/calidad.md), criterio 4

De los 13 escenarios de la spec `primer-arranque`, 10 quedan cubiertos, 3 parciales y ninguno sin prueba. Las pruebas se corrieron el 2026-11-30: `pnpm --dir src/web test` 116 de 116 y `pnpm --dir src/web e2e` 4 de 4.

Qué pasa con los parciales lo decide un desarrollador (la misma duda está abierta en el `0-2-1`, tarea 11.4).

Rutas: componentes en `src/web/src/`, navegador en `src/web/e2e/`.

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| El alta inicial se llena en cuatro pasos | Primer paso | `access.test.tsx › the setup is asked in four steps, one at a time, and says which one is being filled` | cubierto |
| El alta inicial se llena en cuatro pasos | Avanzar al paso siguiente | `access.test.tsx › the setup is asked in four steps, one at a time, and says which one is being filled`; `e2e/access.spec.ts › from an empty installation to a requester who only sees their own tickets` | cubierto |
| El alta inicial se llena en cuatro pasos | Retroceder conserva lo escrito | `access.test.tsx › going back keeps what was typed in every step` | cubierto |
| El alta inicial se llena en cuatro pasos | El cursor al cambiar de paso | `access.test.tsx › changing of step, forward or back, leaves the cursor in the first field of the step that arrives` | parcial: recorre 1→2→3→2→1; no afirma el regreso de la revisión al paso Acceso (hallazgo L1 de la revisión de código) |
| El alta inicial se llena en cuatro pasos | Código de instalación cuando el servidor lo exige | `access.test.tsx › an installation without company shows the initial setup, and asks for the code only when the server wants it` | cubierto |
| El alta inicial se llena en cuatro pasos | Sin código de instalación cuando el servidor no lo exige | `access.test.tsx › an installation without company shows the initial setup, and asks for the code only when the server wants it` | cubierto |
| Nada se crea antes de confirmar la revisión | Revisión de lo escrito | `access.test.tsx › the review shows the company, the person and the username, and never the password or the code`; `e2e/access.spec.ts › from an empty installation to a requester who only sees their own tickets` (contraseña) | cubierto; ambas pruebas miran solo la mitad del formulario, no la lista de pasos (hallazgo L3 de seguridad) |
| Nada se crea antes de confirmar la revisión | Nada se envía antes de confirmar | `access.test.tsx › the review shows the company, the person and the username, and never the password or the code` (ninguna petición de escritura al llegar a la revisión) | cubierto |
| Nada se crea antes de confirmar la revisión | Confirmar la revisión | `access.test.tsx › a complete setup creates the company and leaves the administrator inside`; `e2e/access.spec.ts › from an empty installation to a requester who only sees their own tickets` | cubierto |
| Un dato rechazado devuelve al paso donde se pidió | Rechazo de un dato del paso Acceso | `access.test.tsx › a rejected setup goes back to the step of the first rejected field, marks each broken rule and keeps what was typed` | parcial: el dato rechazado es también el primer campo del paso, así que no distingue el cursor "en el rechazado" del cursor "en el primero" (hallazgo L2 de código) |
| Un dato rechazado devuelve al paso donde se pidió | Rechazo de un dato de un paso anterior | `access.test.tsx › a rejection of the company name goes back to the first step` | cubierto |
| Un dato rechazado devuelve al paso donde se pidió | Contraseñas que no coinciden | `access.test.tsx › passwords that do not match stop the setup before it is sent and take back to their step` | cubierto |
| Un dato rechazado devuelve al paso donde se pidió | Código de instalación equivocado | `access.test.tsx › a wrong installation code and an exhausted one are told apart` | parcial: afirma el aviso; que nada se crea y que sigue en la revisión solo se deduce (hallazgo L3 de código) |
