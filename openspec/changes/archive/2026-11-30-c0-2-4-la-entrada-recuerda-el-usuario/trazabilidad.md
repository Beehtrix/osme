# Trazabilidad escenario → prueba · la entrada recuerda el usuario

Fecha: 2026-11-30 · Hecha por el agente que construyó · Pide: [proceso de calidad](../../../../documents/proceso/calidad.md), criterio 4

De los 9 escenarios de la spec `sesion-y-cuentas` de este change, los 9 quedan cubiertos; ninguno parcial ni sin prueba. Las pruebas se corrieron el 2026-11-30: ver `tasks.md`, tarea 6.1.

Rutas: componentes en `src/web/src/`, navegador en `src/web/e2e/`. La prueba de navegador es una sola, `e2e/access.spec.ts › the entrance remembers the username only when asked, and never the password`; abajo se cita como "navegador".

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| La entrada puede recordar el usuario en el navegador | Primera vez en un navegador | `access.test.tsx › the first time nothing is remembered: the box is unticked, the username empty and no field takes the focus`; navegador (entrada recién abierta) | cubierto |
| La entrada puede recordar el usuario en el navegador | Entrar eligiendo recordar el usuario | `access.test.tsx › entering with the box ticked remembers the username, and only the username, for the next time`; navegador (entrar, salir: usuario puesto, casilla marcada, contraseña vacía y con el cursor) | cubierto |
| La entrada puede recordar el usuario en el navegador | La contraseña no se guarda | `access.test.tsx › entering with the box ticked remembers the username, and only the username, for the next time` (ni el almacenamiento local, ni el de la sesión, ni las galletas legibles contienen la contraseña); navegador (lo mismo, en el navegador real) | cubierto |
| La entrada puede recordar el usuario en el navegador | Entrada rechazada | `access.test.tsx › a refused sign-in remembers nothing, and does not forget what was remembered`; las tres partes: sin nada recordado, con uno recordado y la casilla marcada, y con la casilla desmarcada. Sin prueba de navegador: el servidor deja pasar diez entradas por minuto desde una dirección (`design.md`, decisión 13) | cubierto |
| La entrada puede recordar el usuario en el navegador | Entrar sin elegir recordar | `access.test.tsx › entering with the box unticked forgets the username that was remembered`; navegador (entrar sin la casilla, salir: entrada vacía) | cubierto |
| La entrada puede recordar el usuario en el navegador | Se recuerda el usuario como el sistema lo conoce | `access.test.tsx › what is remembered is the username the server knows, not what was typed`; navegador (entra en mayúsculas, queda en minúsculas) | cubierto |
| La entrada puede recordar el usuario en el navegador | Lo guardado no tiene forma de usuario | `access.test.tsx › something kept that is not a username (…) counts as nothing remembered` (seis valores) | cubierto |
| La entrada puede recordar el usuario en el navegador | La opción no cambia mientras la entrada viaja | `access.test.tsx › while the sign-in travels the box cannot be changed` | cubierto |
| La entrada puede recordar el usuario en el navegador | Navegador sin almacenamiento | `access.test.tsx › without storage in the browser the entrance works and remembers nothing` (entra; que la próxima vez abre vacía lo cubre la lectura, que también falla) | cubierto |
