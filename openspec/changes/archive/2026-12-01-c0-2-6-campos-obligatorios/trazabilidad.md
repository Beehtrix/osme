# Trazabilidad escenario → prueba · campos obligatorios

Fecha: 2026-12-01 · Hecha por el agente que construyó · Pide: [proceso de calidad](../../../../documents/proceso/calidad.md), criterio 4

De los 20 escenarios de las specs de este change (7 de `pantallas-genericas`, 8 de `primer-arranque`, 5 de `sesion-y-cuentas`), los 20 nombran su prueba; ninguno parcial ni sin prueba. Todas corrieron el 2026-12-01 sobre el código final: componentes 171 de 171, navegador 6 de 6, servidor 510 de 510 (`tasks.md`, tareas 5.1 y 6.1).

Rutas: servidor en `tests/Osme.Tests/`, componentes en `src/web/src/`, navegador en `src/web/e2e/`.

## pantallas-genericas

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| El formulario de alta se dibuja a partir de la descripción | Formulario de un documento | `screens.test.tsx › the form has one control per writable field, of the right kind, with the required ones marked` (un control por campo capturable y de su tipo; dos asteriscos, uno por obligatorio; ningún texto "obligatorio"; `aria-required`) | cubierto |
| El formulario de alta se dibuja a partir de la descripción | Campo que puede quedar vacío | la misma (Notes, que no es obligatorio, no lleva asterisco: son dos y no tres); `fields.test.tsx › a long text field is a labelled multi-line box, not marked when optional` | cubierto |
| El formulario de alta se dibuja a partir de la descripción | Un campo nuevo aparece sin tocar la interfaz | `screens.test.tsx › the form has one control per writable field…` y `› the list shows the records in the order received, with the columns of the description` (el documento `sample.request` solo existe en la descripción que la prueba sirve: la interfaz no tiene ningún archivo suyo); en el servidor, `DocumentStoreTests › A_second_start_with_one_more_field_keeps_the_records` | cubierto |
| Guardar muestra el resultado, sea éxito o rechazo | Alta aceptada | `screens.test.tsx › an accepted record leads to the list with the new record on top`; `e2e/ticket.spec.ts › a ticket raised in the browser shows up on top of the list` | cubierto |
| Guardar muestra el resultado, sea éxito o rechazo | Falta un campo obligatorio | `screens.test.tsx › a record without something required is not sent: the field says so, takes the cursor and clears once filled` (motivo, cursor, lo demás se conserva, botón activo, ningún POST); `e2e/ticket.spec.ts › a ticket without a title is not saved and the title is marked as required` (nada que no sea lectura sale hacia el servidor) | cubierto |
| Guardar muestra el resultado, sea éxito o rechazo | Alta rechazada (por el servidor, con todos los obligatorios llenos) | `screens.test.tsx › a rejected record marks the field with the reason and keeps what was typed` | cubierto |
| Guardar muestra el resultado, sea éxito o rechazo | Doble clic en guardar | `screens.test.tsx › saving twice in a row creates a single record` | cubierto |

## primer-arranque

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| El alta inicial se llena en cuatro pasos | Primer paso | `access.test.tsx › the setup is asked in four steps, one at a time, and says which one is being filled` | cubierto |
| El alta inicial se llena en cuatro pasos | Avanzar al paso siguiente | la misma (paso Tu cuenta, sin los campos de Empresa, y Empresa hecho con "Acme") | cubierto |
| El alta inicial se llena en cuatro pasos | Avanzar sin un dato obligatorio | `e2e/access.spec.ts › from an empty installation to a requester who only sees their own tickets` (con el nombre escrito y el apellido paterno vacío: sigue en el paso, el apellido marcado, el cursor en él y nada enviado); `access.test.tsx › a step is not left with something required empty: it says which, takes the cursor there and sends nothing` (el mismo caso exacto, y además los tres pasos con varios vacíos a la vez) | cubierto |
| El alta inicial se llena en cuatro pasos | El dato opcional no frena | `access.test.tsx › a step is not left with something required empty…` (apellido materno vacío, ni marcado ni obligatorio, y llega al paso 3) | cubierto |
| El alta inicial se llena en cuatro pasos | Avanzar no juzga el formato | `access.test.tsx › going on judges nothing but what is empty, and going back asks for nothing` (usuario "no válido!" y contraseña "x" llegan a la revisión) | cubierto |
| El alta inicial se llena en cuatro pasos | Retroceder conserva lo escrito | `access.test.tsx › going back keeps what was typed in every step` | cubierto |
| El alta inicial se llena en cuatro pasos | Retroceder con un obligatorio vacío | `access.test.tsx › going on judges nothing but what is empty, and going back asks for nothing` (desde Acceso, también después de un Siguiente con todo vacío, vuelve a Tu cuenta sin aviso y sin ningún campo marcado, y al regresar Acceso tampoco trae marcas) | cubierto |
| El alta inicial se llena en cuatro pasos | El cursor al cambiar de paso | `access.test.tsx › changing of step, forward or back, leaves the cursor in the first field of the step that arrives` | cubierto |

## sesion-y-cuentas

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Los formularios de acceso señalan y exigen lo obligatorio | Alta de cuenta sin un dato obligatorio | `e2e/access.spec.ts › from an empty installation…` (nombre y apellido escritos, usuario vacío: sigue en Datos, el usuario marcado, el cursor en él y nada enviado); `admin.test.tsx › a new account does not leave a step with something required empty, and the roles step asks for nothing` (el mismo caso exacto: solo el usuario vacío, marcado y con el cursor) | cubierto |
| Los formularios de acceso señalan y exigen lo obligatorio | Alta de cuenta con lo obligatorio lleno | `admin.test.tsx › a new account does not leave a step with something required empty…` (apellido materno vacío y llega al paso Roles) | cubierto |
| Los formularios de acceso señalan y exigen lo obligatorio | Entrada sin contraseña | `access.test.tsx › the sign-in is not sent with something empty, and carries no asterisks`; `e2e/access.spec.ts › from an empty installation…` (su inicio: contraseña marcada, ningún asterisco, nada enviado) | cubierto |
| Los formularios de acceso señalan y exigen lo obligatorio | Rol sin nombre | `admin.test.tsx › a role without a name is not sent` | cubierto |
| Los formularios de acceso señalan y exigen lo obligatorio | El servidor sigue decidiendo | `UsersApiTests › What_breaks_the_rules_of_an_account_is_refused_naming_the_field_and_no_account_is_created` (su caso `first_surname`, `required`: 422 `validation` que nombra el campo, y ninguna cuenta creada) | cubierto |

## Lo que el requisito pide y ningún escenario nombra

No cuenta para el criterio 4, que va por escenario; se anota para que se vea qué lo prueba.

| Qué | Prueba |
|---|---|
| El cambio de contraseña marca y exige sus tres cajas | `access.test.tsx › changing the password asks for its three boxes before sending anything` |
| La contraseña temporal de una cuenta no se envía vacía | `admin.test.tsx › a temporary password left empty is not sent` (escrita el 2026-12-01; el freno ya estaba construido y la prueba que lo nombraba no lo ejercía) |
| Un campo de opciones obligatorio sin valor por omisión envía la opción que muestra | `screens.test.tsx › a required list without a default value sends the option it shows` |
| Solo se exige lo que tiene control | `screens.test.tsx › a required field the form has no control for does not hold it back, and what the server says of it is shown` |
| El aviso del formulario se quita con la última marca; Anterior y Cancelar no lo dejan atrás | `access.test.tsx › the sign-in is not sent…` y `› changing the password asks for its three boxes…`; `admin.test.tsx › a new account does not leave a step…`, `› a role without a name is not sent` y `› a temporary password left empty is not sent` |
| Lo que lleva asterisco a la vista es lo mismo que frena, en cada formulario escrito a mano | las mismas, con `markedAndAsked` (`test-helpers.ts`), que toma lo marcado del asterisco y no de `aria-required` |
| Vacío es lo que el servidor recorta hasta dejar nada | `required.test.tsx › blank is what the server trims to nothing…` |
| El aviso nombra el campo sin control que el servidor rechazó; un fallo de red no se borra con Anterior | `screens.test.tsx › a required field the form has no control for…`; `admin.test.tsx › a new account that could not be saved keeps saying so when going back a step` |
| La marca se quita en cuanto el campo tiene algo; vacío es también solo espacios | `screens.test.tsx › a record without something required is not sent…`; `access.test.tsx › a step is not left with something required empty…` |
