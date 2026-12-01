## Context

Verificado leyendo el código el 2026-12-01 (no ejecutándolo):

- El motor solo da de alta y consulta. `DocumentStore` tiene `InsertAsync`, `GetAsync` y `ListAsync`; `DocumentsApi` publica `GET` y `POST` y nada que modifique. La columna `version` existe en toda tabla de documento, nace en 1 y nadie la sube.
- Todo campo declarado es texto: `FieldType` tiene `Text`, `LongText`, `Option` y `Datetime`. No hay campo que apunte a otro registro ni a una cuenta.
- Los permisos por documento son dos, `read` (con alcance todos o propios) y `create` (`PermissionCatalog`). Las vistas del núcleo son tres: Usuarios, Roles y Ajustes de acceso.
- No existe bitácora de cambios. Los eventos de acceso van al registro del servidor "hasta que exista la bitácora" (`AccessLog`; change `0-2-1`, decisión 11).
- El servidor se conecta a Postgres con un solo usuario, que crea esquemas y tablas y es su dueño (`.env.example`, `CoreSchema`, `DocumentStore.EnsureStructureAsync`).
- Un rol de fábrica ya creado no se vuelve a escribir (spec `permisos-por-modulo`), así que lo que este change agregue al rol Técnico de sistemas no llega solo a una instalación existente.
- La pantalla de un registro (`screens.tsx`) muestra sus datos y no ofrece ninguna acción.

Supuesto, sin verificar: que un disparador `BEFORE UPDATE OR DELETE` más uno `BEFORE TRUNCATE` bastan para que el usuario dueño no pueda alterar la bitácora sin quitarlos antes. Se verifica contra Postgres real en la tarea 4.1. **Verificado ejecutándolo el 2026-12-01:** con el usuario dueño de la tabla, `UPDATE`, `DELETE`, `TRUNCATE` y `TRUNCATE … CASCADE` fallan y la tabla queda igual (`CoreSchemaTests`).

## Goals / Non-Goals

**Goals:**
- Que cualquier documento declarado se pueda editar, con permiso propio y sin pisar la edición de otro.
- Que cada alta y cada edición quede en una bitácora que no se puede corregir.
- Que un documento declare estados y transiciones y el núcleo las haga cumplir, sin código de estados en el módulo.
- Que un ticket se tome, se asigne, se mueva y se cierre con su solución.

**Non-Goals:**
- Comentarios, notas internas y adjuntos (`0-3-3`).
- Campo de referencia a otro documento y catálogos (`0-3-2`). El campo de cuenta de aquí no es ese mecanismo.
- Estados configurables por pantalla y tipo "en espera" (entrega 0.5).
- Permiso por acción de negocio (entrega 0.5, [decisión 0034](../../../../documents/decisiones/0034-alcance-de-ti-interno-tras-el-catalogo.md), punto 5).
- Llevar a la bitácora los cambios de cuentas, roles y ajustes.
- Borrar, cancelar o desactivar un ticket.

## Decisions

Las decisiones 1 a 14 las tomó David De Leon (DataDave-Dev) el 2026-12-01, antes de escribir este documento, respondiendo preguntas con opciones. Eligió lo recomendado en todas.

### 1. El change se parte en dos

Este change conserva edición, ediciones simultáneas, bitácora, estados, asignación y detalle. Comentarios, notas internas y adjuntos van a `c0-3-3-el-ticket-se-conversa`. **Descartado:** un solo change (tres capacidades nuevas y tres modificadas con manejo de archivos, una revisión demasiado grande); partir en tres (más ceremonia de cierre).

### 2. El `0-3-3` se construye antes que el `0-3-2`

Primero se termina la atención del ticket y luego llegan los catálogos. La clave no marca el orden. **Descartado:** orden por clave.

### 3. Permiso "modificar" por documento; de fábrica solo lo trae el técnico

El motor genera un permiso `modificar` por documento, igual que `ver` y `dar de alta`. No lleva alcance propio: vale sobre los registros que la cuenta puede ver. El rol Técnico de sistemas lo trae; el Solicitante no. **Descartado:** alcance todos/propios en modificar, con el solicitante editando los suyos (podría mover estado y asignación salvo regla por campo); solicitante que edita mientras el ticket está abierto (pide una regla por estado en el motor).

### 4. Edición simultánea: rechazo y aviso, conservando lo escrito

Quien guarda dice qué versión leyó. Si el registro ya tiene otra, el servidor rechaza y no guarda nada. La pantalla avisa que otra persona lo cambió, conserva lo capturado y ofrece recargar. **Descartado:** rechazo con recarga automática (pierde lo escrito); mostrar diferencias campo por campo (más interfaz de la que este change pide).

### 5. La bitácora se protege con un disparador

La tabla lleva un disparador que hace fallar todo `UPDATE`, `DELETE` y `TRUNCATE`. Funciona con el usuario único de hoy. **Límite conocido:** el dueño de la tabla puede quitar el disparador a propósito; la decisión 0034 pide que ni el usuario de base de datos pueda, y eso solo lo da un segundo usuario. Queda fuera de este change y sin fecha. **Descartado:** segundo usuario de base de datos ahora (cambia el arranque, la instalación y el `0-5-1`); disparador ahora y segundo usuario comprometido para el `0-5-1`.

### 6. "Ver historial" es un permiso propio por documento

El motor lo genera por documento. De fábrica lo trae el Técnico; el Solicitante no. Sin él, el detalle no muestra historial y la API no lo entrega. **Descartado:** que lo vea quien ve el registro (el solicitante vería quién cambió qué); atarlo a "modificar" (un rol de solo lectura no podría auditar).

### 7. Pantalla Bitácora en el núcleo, con exportación solo a CSV

Vista nueva del núcleo con los cambios de todos los documentos y un botón que exporta a CSV. Dos permisos: la vista Bitácora y Exportar bitácora. Sin librería nueva. **Descartado:** `.xlsx` ahora (pide elegir una librería; llega con importar/exportar en la entrega 0.7); exportar solo desde el historial de cada registro (no sirve para auditar).

### 8. Quien tiene la vista Bitácora ve todo

Es una vista de auditoría: muestra los cambios de todo documento, lo pueda leer la cuenta o no. Se concede con el cuidado de Usuarios o Roles. **Descartado:** filtrar por los documentos que la cuenta puede ver completos (más reglas que probar y una auditoría con huecos).

### 9. Los cambios de acceso no entran a la bitácora en este change

Altas y cambios de cuentas, roles y ajustes siguen en el registro del servidor. Queda como pendiente en el backlog de la entrega 0.1, sin change asignado. **Descartado:** traerlos ahora (toca Usuarios, Roles y Ajustes y pide su propia revisión).

### 10. Transiciones: lineal, con reapertura desde resuelto

abierto → en proceso → resuelto → cerrado, y resuelto → en proceso. Cerrado es final. Nada salta pasos. **Descartado:** atajos (abierto → resuelto, en proceso → abierto); reabrir un cerrado.

### 11. Solución: campo del ticket, obligatorio para pasar a resuelto

Texto largo. El motor permite declarar que un campo es obligatorio al entrar a un estado. Cerrar no pide nada más. **Descartado:** exigirla al cerrar; capturarla como comentario marcado (depende del `0-3-3`).

### 12. Se asigna a cuentas activas que pueden modificar el ticket

La lista sale de los permisos, no de un rol con nombre. El motor la entrega a quien puede modificar, solo con identificador y nombre, sin pedir la vista Usuarios. **Descartado:** cualquier cuenta activa; solo el rol Técnico (se rompe cuando el cliente crea sus roles, [decisión 0020](../../../../documents/decisiones/0020-roles-editables.md)).

### 13. Asignar no cambia el estado

Tomar o asignar solo cambia quién atiende. **Descartado:** que tomar pase a en proceso; que toda asignación lo haga. Las reglas automáticas llegan en la entrega 0.5.

### 14. Estado y asignación se cambian con acciones en el detalle; el historial es una línea de tiempo

El detalle ofrece una acción por transición permitida, tomar y asignar; editar lleva a otra pantalla, con los demás campos. Estado y asignado no son controles del formulario. El historial se muestra como línea de tiempo, con el componente "Actividad" de la guía de interfaz; los comentarios se suman a ella en el `0-3-3`. **Descartado:** estado y asignado como campos del formulario; ambos a la vez; historial en sección o pestaña aparte.

### 15. Las veinte propuestas del agente, decididas

Las decidió David De Leon (DataDave-Dev) el 2026-12-01, antes de escribir el código, respondiendo preguntas con opciones. Autorizó todas como se propusieron; donde había opciones, eligió lo recomendado.

1. **Autorizada.** `PATCH /api/docs/{key}/{id}` con solo los campos que cambian más `version`; versión que no coincide responde 409 con el código `conflict`. **Descartado:** `PUT` con el registro completo.
2. **Autorizada.** Tabla `core.change_log`: `id`, `occurred_at`, `user_account_id`, `company_id`, `document_key`, `record_id`, `action` (`create`, `update`) y `changes` en `jsonb` con campo, valor anterior y valor nuevo. Un renglón por alta o edición. **Descartado:** un renglón por campo.
3. **Autorizada.** La bitácora guarda el valor anterior y el nuevo completos, también en textos largos. **Descartado:** en textos largos, solo que cambió.
4. **Autorizada.** Estados, inicial y transiciones se declaran con atributos en la clase del documento y se guardan en la columna `status`. Quien da de alta no fija el estado.
5. **Autorizada.** El campo lista los estados que lo exigen.
6. **Autorizada.** El campo de cuenta es un tipo de campo nuevo, con llave foránea real a `core.user_account`; la lista de asignables se pide por una ruta propia del documento. **Descartado:** llevar la lista dentro de la descripción del documento.
7. **Autorizada.** `<documento>.update` "Modificar" y `<documento>.history` "Ver historial"; vistas `core.change_log` "Bitácora" y `core.change_log_export` "Exportar bitácora". Un rol no guarda modificar ni ver historial sin ver, ni exportar sin la vista.
8. **Autorizada.** Estados "Abierto" (información), "En proceso" (atención), "Resuelto" (bien) y "Cerrado" (neutro). Acciones "Iniciar", "Resolver", "Cerrar", "Reabrir", "Tomar", "Asignar" y "Editar". Campos "Asignado a" y "Solución". **Descartado:** invertir los tonos de abierto y en proceso.
9. **Autorizada.** CSV en UTF-8 con marca de orden de bytes, una fila por campo cambiado, columnas fecha, cuenta, documento, registro, acción, campo, antes y después; todo valor que empiece con `=`, `+`, `-` o `@` lleva un apóstrofo delante. Exporta todo lo que cumple los filtros de la pantalla, sin tope, enviado por partes. **Descartado:** tope de 100 000 o de 10 000 filas.
10. **Decidida.** La pantalla Bitácora filtra por documento y por rango de fechas y muestra los 100 cambios más recientes que cumplen. **Descartado:** filtro por cuenta; sin filtros.
11. **Autorizada.** Los tickets ya guardados quedan abiertos y sin asignar.
12. **Decidida.** En una instalación existente no se hace nada con el rol Técnico: el administrador lo edita. Se dice en las notas del release 0.1. **Descartado:** que el arranque agregue permisos a un rol de fábrica intacto (pide registrar si un rol fue tocado y precisar la decisión 0020).
13. **Decidida.** Un ticket asignado puede volver a quedar sin asignar. **Descartado:** solo reasignar.
14. **Decidida.** Si la cuenta asignada se desactiva o pierde el permiso de modificar, sus tickets siguen asignados a su nombre; deja de ofrecerse para asignar. **Descartado:** vaciar la asignación (obliga al núcleo a avisar a los módulos de cambios de cuentas).
15. **Decidida.** Un ticket cerrado no admite ninguna modificación, tampoco asignar: el documento declara el estado como final y el motor rechaza todo cambio. **Descartado:** permitir reasignar; permitir todo menos el estado.
16. **Decidida.** La solución se corrige mientras el ticket no esté cerrado, no puede quedar vacía mientras esté resuelto, y se conserva al reabrir. **Descartado:** vaciarla al reabrir; fijarla una vez resuelto.
17. **Decidida.** La solución admite hasta 10 000 caracteres, como la descripción. **Descartado:** 2 000.
18. **Autorizada.** La lista de tickets muestra las columnas Estado y Asignado a.
19. **Decidida.** La línea de tiempo pone lo más reciente arriba. **Descartado:** lo más antiguo arriba.
20. **Autorizada.** El solicitante ve estado, asignado y solución de sus tickets, sin acciones ni historial.

### 16. Los hallazgos de las revisiones independientes, decididos

Dos agentes sin el contexto de quien construyó revisaron el 2026-12-01 el código y las specs: uno seguridad, otro código. **Ninguno encontró hallazgos críticos ni altos.** Los medios y bajos los decidió David De Leon (DataDave-Dev) el mismo día, uno por uno, respondiendo preguntas con opciones; eligió lo recomendado en todos. S = seguridad, C = código.

1. **S medio — al dar de alta se podían fijar la cuenta asignada y la solución.** Un solicitante creaba un ticket ya asignado y resuelto en apariencia; y el formulario de alta mostraba Solución. **Corregido:** regla del motor: al alta no se capturan los campos de cuenta ni los que solo exige un estado posterior al inicial; se ignoran si llegan, la descripción lo dice (`inCreate`) y el formulario no los muestra. **Descartado:** ignorar solo el campo de cuenta; exigir "modificar" para fijarlos; aceptar el riesgo.
2. **S medio — la comprobación de la cuenta abría una segunda conexión con el renglón bloqueado.** Muchas asignaciones a la vez podían agotar las conexiones. **Corregido:** la comprobación va en la misma conexión y transacción, bloqueando la cuenta para lectura; de paso cierra la carrera "la cuenta se desactivó justo antes de guardar". **Descartado:** backlog; aceptar el riesgo.
3. **S medio — el historial se entregaba entero.** **Corregido:** entrega los 200 movimientos más recientes y la pantalla dice que los anteriores están en la Bitácora. **Descartado:** 100; backlog; aceptar el riesgo.
4. **S bajo y C medio — la cuenta `system` era asignable y su usuario salía en historial, Bitácora y CSV.** **Corregido:** la cuenta de sistema no se ofrece ni se acepta en un campo de cuenta. Precisa la decisión 12. **Descartado:** asignable y nombrada "Cuenta de sistema"; dejarlo.
5. **S bajo — la exportación abría otra conexión durante la descarga.** **Corregido:** los nombres de las cuentas se piden una vez, antes de empezar a leer la bitácora. **Al backlog:** limitar cuántas exportaciones simultáneas hay por cuenta, que pide un valor. **Descartado:** todo al backlog; aceptar el riesgo.
6. **S bajo — un obligatorio se cumple con un carácter invisible.** Anterior a este change (ya pasaba con el título). **Al backlog**, sin change asignado. **Descartado:** corregir ahora; aceptar el riesgo.
7. **S bajo — quien solo ve el ticket recibe el identificador de quien lo atiende.** **Aceptado:** corregido el punto 1 ya no sirve para nada a quien no puede modificar, y la interfaz lo usa para saber si el ticket es de quien mira. **Descartado:** entregar solo el nombre.
8. **C medio — las acciones del detalle perdían el cursor y no anunciaban el cambio.** **Corregido:** lo que una acción pide toma el cursor en su primer control; al cancelar o aceptarse el cambio el cursor vuelve al título del registro; y el cambio aceptado se anuncia en una región viva. **Descartado:** solo el cursor; backlog.
9. **C medio — textos visibles fijos en el servidor.** Encabezados del CSV, "Alta" / "Edición", el nombre `bitacora-AAAA-MM-DD.csv` y la etiqueta "Estado". **Autorizado como deuda hacia el `0-4-1`**, igual que las etiquetas de los documentos; anotado en su propuesta. **Descartado:** que la interfaz mande los encabezados.
10. **C bajo — al editar, un campo con valor por omisión enviado vacío vuelve a ese valor.** **Se queda**, igual que el alta; escrito en la spec y con prueba. **Descartado:** rechazarlo al editar.
11. **C bajo — un estado de tono neutro se veía como texto.** **Corregido:** todo estado es etiqueta, también el neutro; las opciones comunes siguen como estaban. **Descartado:** dejarlo; dar otro tono a Cerrado.
12. **C bajo — cuatro defectos de la interfaz. Corregidos los cuatro:** el rechazo de una acción directa dice su motivo; Asignar muestra lo mismo que envía cuando el asignado ya no es elegible; el enlace al registro en la Bitácora dice a un lector de pantalla el documento y el identificador completo; y un estado sin salida tiene su propia frase. **Descartado:** corregir solo dos; backlog.
13. **C bajo — el motor tomaba la hora del reloj real.** **Corregido:** usa el reloj del servidor, y cada instante es posterior al anterior, para que "lo más reciente primero" no dependa de que dos caigan en el mismo. **Descartado:** solo limpiar la prueba; backlog.
14. **C bajo — índices de la bitácora sin `company_id` al frente.** **No aplica:** la bitácora es de la instalación, no de una empresa. Escrito en `base-de-datos.md`; se revisa en la entrega 0.2. **Descartado:** rehacer los índices.
15. **C bajo — limpieza.** **Corregido lo barato:** un solo formato de fecha, una sola respuesta de "inválido", las claves de vista tomadas de un lugar, lo que no se usaba y un comentario descolocado. **Al backlog:** partir las funciones largas (`DocumentsApi.MapRoutes`, `Detail`, `ChangeLogScreen`, `DocumentForm`) y unificar el montaje copiado en cuatro archivos de pruebas. **Descartado:** todo ahora; todo al backlog.
16. **Lo que el agente escribió sin autorización, autorizado:** el prefijo `tg_` para disparadores, que pasa a **[D]** en `base-de-datos.md`, y los textos nuevos de la interfaz en `messages.ts`. **Descartado:** revisar los textos uno por uno antes; dejarlos como propuesta.

Los huecos de cobertura que señaló la revisión de código se cerraron con pruebas, sin decisión de por medio: que modificar un campo deja los demás iguales; opción inválida y vacío con valor por omisión al editar; que un rechazo por permiso no deja nada en la bitácora; que quitarle la vista a un rol que exporta lo deja como estaba; y el asignado en la lista de tickets en pantalla.

Las correcciones de este punto no las revisó un agente independiente: se hicieron después de las dos revisiones.

### 17. Excel con formato además del CSV, y lo que quedó sin cubrir

Lo pidió David De Leon (DataDave-Dev) el 2026-12-01, tras abrir el CSV exportado ("le hace falta mejor formato… con los colores del módulo… el logo del módulo"), y lo decidió respondiendo preguntas con opciones. **Cambia la decisión 7** en un punto: el `.xlsx` de la Bitácora no espera a la entrega 0.7.

1. **Se agrega la exportación a Excel (`.xlsx`) con formato; el CSV se queda.** Dos acciones en la pantalla, "Exportar Excel" (la principal) y "Exportar CSV", con el mismo permiso y los mismos filtros. Un CSV es texto y no admite colores ni imágenes. **Descartado:** reemplazar el CSV; dejar solo el CSV hasta la 0.7.
2. **El `.xlsx` se escribe con lo que .NET ya trae, sin librería nueva.** Un `.xlsx` es un zip de XML; `Xlsx.cs` lo arma por partes, sin tener el archivo entero en memoria. Los textos van como cadenas en línea: nada escrito por una persona puede volverse fórmula. Si la entrega 0.7 necesita importar o más formato, ahí se elige librería. **Descartado:** ClosedXML (una dependencia más, y arma el libro entero en memoria).
3. **"El logo de los excels va a cambiar según el módulo desde donde se exporten"** (respuesta textual de David De Leon). La Bitácora es una pantalla del núcleo, así que su libro lleva el logo de OSME, por la regla que ya tenía la guía de interfaz para las pantallas del núcleo; lo que exporte un módulo llevará el logo de ese módulo. Que para la Bitácora es el de OSME y no el de TI interno lo confirmó David De Leon el 2026-12-01. **Descartado:** un solo logo para todo; sin logo.
4. **El logo va como imagen PNG**, porque Excel no toma SVG de forma universal: `brand/osme/osme-logo-dark.png`, generado del SVG con `rsvg-convert -h 144`, sin deformar ni recolorear, guardado junto al original e incluido en el servidor. Cuando un módulo exporte, su paquete traerá su PNG.
5. **Colores:** los de la marca de la guía de interfaz (petróleo oscuro en la franja, petróleo en los encabezados, el gris de página en filas alternas), que son los mismos para todos los módulos.
6. **La fecha va en UTC**, como en el CSV, y la columna se llama "Fecha (UTC)": el servidor no sabe la zona de quien abre el archivo. Propuesta del agente, autorizada por David De Leon el 2026-12-01. **Descartado:** la hora local de quien exporta.
7. **Los textos del libro** (título, "Todos los documentos", "Documento: …", "Generado: …") viven en el servidor, con los del CSV, como deuda hacia el `0-4-1` (decisión 16, punto 9). Redactados por el agente y autorizados por David De Leon el 2026-12-01.

Lo que quedó sin cubrir en el recorrido, y lo que se hizo con ello (David De Leon eligió las cuatro cosas):

8. **Edición simultánea con dos cuentas reales:** hecha, con la administradora y un técnico en sesiones separadas, en el detalle y en la edición; pasa en Chromium y en Firefox.
9. **Otros navegadores:** las pruebas de navegador y el recorrido corren también en **Firefox** (7 de 7). **WebKit no arranca en este equipo:** le faltan librerías del sistema (`libicu74`, `libxml2`) y instalarlas pide permisos de administrador. Safari sigue sin probarse.
10. **Accesibilidad sin oír:** el árbol que recibe un lector de pantalla en las pantallas nuevas tiene su título, sus regiones con nombre, la región viva y cada control con nombre; ningún icono se anuncia; el campo que pide una acción llega con etiqueta, `aria-required`, y al frenar `aria-invalid` y su motivo; y el contraste de lo nuevo va de 4,67 a 15,69 a 1 (mínimo 4,5). **No sustituye oír un lector de pantalla.**
11. **El desborde a 390 px (issue #41), corregido aquí** en vez de esperar al `0-4-1`. Tenía dos causas, las dos anteriores a este change: la barra superior no cabía (ahora, bajo 560 px, se pliega: el buscador pasa a su propio renglón y la empresa y el nombre de la cuenta ceden, sin quitar nada), y en la lista de Usuarios un texto solo para lector de pantalla se salía de la caja de la tabla y ensanchaba toda la página. Además, bajo 560 px el detalle de un registro pone la etiqueta sobre su valor, porque a 320 px la etiqueta de estado quedaba cortada. Medido en diez pantallas a 320, 390, 760 y 1440 px: ninguna desborda ni corta contenido. **El resto del diseño para celular sigue en el `0-4-1`.** **Celular físico: sin probar**; se usó el navegador emulando tamaño y toque.

Nada de este punto pasó por un agente independiente.

### 18. Cierre

La decisión que recoge lo que vale para todo el proyecto se escribió como 0038. Al abrir el pull request, `main` ya tenía otra con ese número ("Inglés primero en la cara pública de GitHub"), registrada el mismo día; como los números no se reutilizan, la de este change quedó como **0039**.

David De Leon (DataDave-Dev) aceptó el 2026-12-01 el recorrido hecho por el agente, con sus límites (Chromium y Firefox; sin WebKit ni Safari, sin celular físico, sin oír un lector de pantalla, y el libro de Excel sin abrir en una hoja de cálculo real), y firmó el cierre del change.

## Risks / Trade-offs

- [El dueño de la tabla puede quitar el disparador] → límite conocido y escrito (decisión 5); el disparador sí detiene un error del propio servidor y una inyección de SQL que no llegue a DDL.
- [Una instalación existente no recibe los permisos nuevos del Técnico] → hasta que un administrador edite el rol, solo el administrador modifica tickets y ve historial. Decidido así (decisión 15, punto 12); va en las notas del release 0.1.
- [La bitácora guarda los valores completos y crece sin tope] → sin retención en este change; la tabla solo crece. Se mide en la entrega 0.5.
- [El formulario de alta de un documento ya no muestra los campos que un estado posterior exige] → es lo decidido (decisión 16, punto 1); un módulo que quiera capturarlos al alta los declara exigidos también por el estado inicial.
- [La vista Bitácora muestra datos de documentos que la cuenta no puede leer] → decidido así (decisión 8); de fábrica solo la tiene el administrador.
- [El motor gana tres conceptos a la vez: edición, estados y campo de cuenta] → cada uno con sus pruebas contra Postgres real antes de tocar el ticket.
- [Un CSV abierto en Excel puede ejecutar fórmulas] → los valores de la bitácora vienen de lo que escribió cualquier cuenta; el archivo los escribe como texto (decisión 15, punto 9).

## Migration Plan

- La tabla de la bitácora y su disparador se crean al arrancar, como el resto del esquema `core`.
- `itdesk.ticket` gana sus columnas nuevas en el arranque siguiente, por el mecanismo de "la declaración gana un campo". Los tickets ya guardados quedan abiertos y sin asignar (decisión 15, punto 11).
- Los registros anteriores a este change no tienen renglón de alta en la bitácora; su historial empieza con su primera edición.
- Regreso: una versión anterior del servidor ignora las columnas y la tabla nuevas. No se borra nada.

## Open Questions

Ninguna. Las veinte propuestas del agente quedaron decididas el 2026-12-01 (decisión 15).
