# Trazabilidad escenario → prueba · la aplicación estrena componentes

Fecha: 2026-11-30 · Hecha por el agente que construyó · Pide: [proceso de calidad](../../../../documents/proceso/calidad.md), criterio 4

De los 20 escenarios de las specs de este change (8 de `motor-de-documentos`, 12 de `pantallas-genericas`), los 20 quedan cubiertos; ninguno parcial ni sin prueba. Las pruebas se corrieron el 2026-11-30: ver `tasks.md`, tareas 2.3 y 8.1.

Rutas: servidor en `tests/Osme.Tests/`, componentes en `src/web/src/`, navegador en `src/web/e2e/`.

## motor-de-documentos

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Un documento puede declarar cómo se le reconoce | Documento que declara plural, línea, icono y tonos | `DocumentModelBuilderTests › Carries_what_a_document_declares_to_be_recognised_at_a_glance`; `ApiTests › Publishes_the_description_of_a_document` (el ticket real: plural, icono, línea y los tonos `info`, `neutral`, `danger`) | cubierto |
| Un documento puede declarar cómo se le reconoce | Documento que no declara nada de eso | `DocumentModelBuilderTests › Without_those_declarations_a_document_has_no_plural_no_description_and_no_icon` (los tres nulos y toda opción en `neutral`) | cubierto |
| Un documento puede declarar cómo se le reconoce | La lista de documentos trae lo necesario para la navegación | `ApiTests › Publishes_the_description_of_a_document` (su parte final: `GET /api/meta` trae `pluralLabel` e `icon` del ticket) | cubierto |
| Una declaración mal hecha no carga | Icono con formato inválido | `DocumentModelBuilderTests › Rejects_an_icon_a_tone_or_a_text_that_is_not_one` (`DeclaresABadIcon`: "Shopping Cart"; el mensaje nombra el icono) | cubierto |
| Una declaración mal hecha no carga | Tono que no existe | la misma, `DeclaresAnUnknownTone` ("purple"; el mensaje nombra el tono) | cubierto |
| Una declaración mal hecha no carga | Menos tonos que opciones | la misma, `DeclaresTooFewTones` (dos opciones, un tono) | cubierto |
| Una declaración mal hecha no carga | Tonos sin opciones | la misma, `DeclaresTonesWithoutOptions` | cubierto |
| Una declaración mal hecha no carga | Plural o línea en blanco | la misma, `DeclaresABlankPlural` (" ") y `DeclaresAnEmptyDescription` (""); el mensaje nombra cuál | cubierto |

## pantallas-genericas

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Un documento se reconoce por lo que declara | Documento con plural, línea e icono | `shell.test.tsx › a document goes by its plural and its icon where the module declares them, and says what it is for` (navegación, título, migas, línea, y cada icono con `aria-hidden`); `e2e/ticket.spec.ts` busca el título "Tickets" en el servidor real | cubierto |
| Un documento se reconoce por lo que declara | Documento que no declara nada de eso | `shell.test.tsx › a document that declares none of that keeps its name, without a line under the title`; `fields.test.tsx › a document without an icon, or with one the set does not have, carries the generic one; a declared one that exists replaces it` (agregada el 2026-11-30: el icono genérico es la hoja de texto, también con un nombre que el juego no tiene y con `constructor`, `toString`, `valueOf`, `__proto__` y el nombre vacío); `fields.test.tsx › a name every object answers to is never called as if it were an icon of the set`; `ui.test.tsx › an icon that arrives for one place reaches every place that names it, also one painted just before` | cubierto |
| Una opción con significado se muestra con su tono | Opción con tono | `fields.test.tsx › an option with a declared meaning is shown as a tag of its tone, with its word; one without stays plain text` (etiqueta `danger`, su palabra y la marca que no se anuncia) | cubierto |
| Una opción con significado se muestra con su tono | Opción sin tono | la misma (la opción `neutral` queda como texto); `fields.test.tsx › an option value is shown with its label, and a missing value as a dash` (opción sin tono) | cubierto |
| La cuenta se maneja desde un menú en la barra superior | Abrir el menú de cuenta | `shell.test.tsx › the name of the account opens its menu: who it is, changing the password and leaving` (cerrado al llegar; nombre, usuario, cambiar contraseña y salir) | cubierto |
| La cuenta se maneja desde un menú en la barra superior | Cerrar con Escape | la misma (se cierra y el botón recupera el cursor) | cubierto |
| La cuenta se maneja desde un menú en la barra superior | Cerrar al hacer clic fuera | la misma (clic en una celda de la lista) | cubierto |
| La cuenta se maneja desde un menú en la barra superior | Salir desde el menú | `shell.test.tsx › leaving goes to the sign-in screen`; `e2e/access.spec.ts` sale por el menú (`signOut` de `support.ts`) contra el servidor real | cubierto |
| El buscador de opciones está en la barra superior | Buscar una opción | `shell.test.tsx › the search leaves in sight only the options that match, whatever the case and the accents` (el buscador está en la barra superior) | cubierto |
| El buscador de opciones está en la barra superior | Buscar con la navegación oculta | `shell.test.tsx › the sidebar hides and comes back with its button, and the browser remembers it` (su segunda mitad: aparece con lo que coincide, lo recordado no cambia, y al borrar vuelve a ocultarse); `shell.test.tsx › while searching, the button of the sidebar does what it says: it empties the search and leaves the sidebar hidden` | cubierto |
| Las migas empiezan en el módulo | Migas de una lista | `shell.test.tsx › an administrator gets every option, grouped by the module that brings it` (la barra superior dice la empresa; las migas son módulo › documento, sin empresa) | cubierto |
| Las migas empiezan en el módulo | Migas dentro de un registro | `shell.test.tsx › inside a record the breadcrumbs lead back to its list, which is no longer the page in sight`; lo contrario, en una sección sin registros: `shell.test.tsx › … is no record: the option stays the page in sight, without a link to itself` | cubierto |

## Fuera de las specs

El icono de la pestaña (tarea 5.6) no tiene escenario en las specs de este change: viene de la decisión 27 del `0-2-1`. Lo cubren `self-contained.test.tsx › the tab of the browser carries the icon of OSME, served by the installation` y la comprobación de `e2e/access.spec.ts` (200 e `image/svg+xml`).
