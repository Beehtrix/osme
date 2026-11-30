# Trazabilidad escenario → prueba · alta inicial por pasos

Fecha: 2026-11-30 · Hecha por el agente que construyó · Pide: [proceso de calidad](../../../documents/proceso/calidad.md), criterio 4

De los 10 escenarios de la spec `primer-arranque` de este change, los 10 quedan cubiertos; ninguno parcial ni sin prueba. Los tres escenarios del código de instalación salieron de la spec (`design.md`, decisión 10). Las pruebas se corrieron el 2026-11-30: ver `tasks.md`, tarea 6.1.

Rutas: componentes en `src/web/src/`, navegador en `src/web/e2e/`.

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| El alta inicial se llena en cuatro pasos | Primer paso | `access.test.tsx › the setup is asked in four steps, one at a time, and says which one is being filled` | cubierto |
| El alta inicial se llena en cuatro pasos | Avanzar al paso siguiente | `access.test.tsx › the setup is asked in four steps, one at a time, and says which one is being filled`; `e2e/access.spec.ts` (alta inicial) | cubierto |
| El alta inicial se llena en cuatro pasos | Retroceder conserva lo escrito | `access.test.tsx › going back keeps what was typed in every step` | cubierto |
| El alta inicial se llena en cuatro pasos | El cursor al cambiar de paso | `access.test.tsx › changing of step, forward or back, leaves the cursor in the first field of the step that arrives` (1→2→3→revisión→3→2→1) | cubierto |
| Nada se crea antes de confirmar la revisión | Revisión de lo escrito | `access.test.tsx › the review shows the company, the person and the username, and never the password` (mira toda la pantalla); `e2e/access.spec.ts` (alta inicial, toda la página) | cubierto |
| Nada se crea antes de confirmar la revisión | Nada se envía antes de confirmar | `access.test.tsx › the review shows the company, the person and the username, and never the password` (ninguna petición de escritura al llegar a la revisión) | cubierto |
| Nada se crea antes de confirmar la revisión | Confirmar la revisión | `access.test.tsx › a complete setup creates the company and leaves the system account inside, named as such`; `e2e/access.spec.ts` (alta inicial) | cubierto |
| Un dato rechazado devuelve al paso donde se pidió | Rechazo de un dato del paso Acceso | `access.test.tsx › a rejected setup goes back to the step of the first rejected field, marks each broken rule and keeps what was typed`; `access.test.tsx › the cursor goes to the rejected field of the step, not to its first one` | cubierto |
| Un dato rechazado devuelve al paso donde se pidió | Rechazo de un dato de un paso anterior | `access.test.tsx › a rejection of the company name goes back to the first step` | cubierto |
| Un dato rechazado devuelve al paso donde se pidió | Contraseñas que no coinciden | `access.test.tsx › passwords that do not match stop the setup before it is sent and take back to their step` | cubierto |
