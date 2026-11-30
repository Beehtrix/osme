## Context

Motivo y alcance: ver `proposal.md`. Decisión de proyecto: `documents/decisiones/0032-sistema-de-componentes.md`. El sistema, pieza por pieza: `documents/arquitectura/interfaz.md`.

Estado de partida, leído del código el 2026-11-29:

- La interfaz seguía el lenguaje "Institucional" (decisiones 0024 a 0026): dos colores de marca y un rojo, sin iconos ni sombras, encabezado petróleo con la cuenta a la vista, buscador en la barra lateral, banda de migas y rótulo sobre cada título.
- Un módulo declaraba de un documento su nombre y sus campos; de un campo de opciones, sus valores y sus textos (`DocumentAttribute`, `FieldAttribute`). La interfaz no sabía nada más.
- El alta inicial acababa de estrenar un estilo propio (decisión 0030) y las tres pantallas sin sesión compartían mitad petróleo (decisión 0031).

**Verificado ejecutándolo (2026-11-29):**

- `pnpm --dir src/web test`: 115 de 115 en 8 archivos. Las cinco pruebas de la estructura que describían el encabezado anterior se reescribieron; las cuatro nuevas (menú de cuenta, plural e icono declarados, documento sin declarar nada, etiqueta con tono) pasan.
- `pnpm --dir src/web build` sin errores; el arranque pesa 292 kB (89 kB comprimido), frente a 277 kB antes del change. `pnpm --dir src/web lint` sin avisos nuevos.
- `dotnet build src/Core`: sin advertencias ni errores.
- A la vista, a 1440 px, en capturas de una vista previa con datos de ejemplo (sin servidor): lista de tickets con etiquetas de prioridad, detalle, formulario con un rechazo, Usuarios con los cuatro estados de cuenta, detalle de una cuenta bloqueada, Roles y el menú de cuenta abierto. Y la entrada, servida por el servidor real.

**Sin verificar:**

- **Las pruebas del servidor no se corrieron.** `dotnet test` necesita compilar el módulo a `artifacts/packages/`, y el servidor de desarrollo en marcha tiene esa DLL bloqueada. Las pruebas nuevas de `DocumentModelBuilderTests` y `ApiTests` están escritas y no se han visto pasar ni fallar.
- La lista vacía, el alta de cuenta por pasos, Ajustes de acceso, el formulario de rol, el alta inicial y el cambio obligatorio de contraseña con la forma nueva no se vieron en pantalla.
- Nada se vio con el servidor real por dentro (el agente no tiene sesión), ni en pantalla angosta, ni con lector de pantalla.

**Un tropiezo al construir, ya reparado.** Un intento de compilar las pruebas con el servidor en marcha borró de `artifacts/packages/Osme.Modules.ItDesk/` los logos y dos archivos de apoyo (no pudo borrar la DLL en uso), y el logo del módulo respondió 404 durante un rato. Se restauraron copiándolos de la salida de compilación del propio módulo; la DLL nunca cambió. No se volvió a compilar nada del servidor.

## Goals / Non-Goals

**Goals:**

- Que lo importante se vea de un vistazo, con piezas que valen para cualquier módulo.
- Que un módulo diga qué significa cada cosa sin diseñar nada.
- Un solo estilo en todo OSME, también antes de entrar.

**Non-Goals:**

- No construye funciones nuevas del ticket ni de las listas.
- No cambia la base de datos, las rutas ni los permisos.
- No adapta la estructura a celular.

## Decisions

Las catorce decisiones de dirección las tomó David De Leon (DataDave-Dev) entre el 2026-11-28 y el 2026-11-29, en tres rondas de preguntas con opciones; están en la decisión 0032 con sus alternativas descartadas. En todas eligió lo recomendado. Aquí quedan las de construcción.

### 1. El significado se declara; la interfaz lo pinta

`[Document]` gana `PluralLabel`, `Description` e `Icon`; `[Field]` gana `OptionTones`, uno por opción. El constructor del modelo rechaza un icono que no esté en minúsculas con guiones y un tono que no sea uno de los cinco, y exige un tono por opción. Lo no declarado vale nulo (o `neutral` en una opción).

- **Descartado: una tabla en la interfaz de documento a icono y de valor a color**: la interfaz tendría que conocer cada módulo, contra la decisión 0003, y una extensión quedaría fuera.
- **Descartado: declarar un color**: el módulo diseñaría. Declara un significado.

### 2. El icono declarado se busca por nombre en el juego completo, aparte del arranque

`DocumentIcon` pide el catálogo de Lucide y el icono nombrado solo cuando un documento declara uno; mientras llega, o si el nombre no existe, muestra el icono genérico.

- **Descartado: `DynamicIcon` de Lucide tal cual**: mete el catálogo en el arranque (de 277 a 453 kB, medido).
- **Descartado: una lista corta de iconos permitidos en la interfaz**: un módulo o una extensión no podría nombrar uno fuera de ella sin tocar la interfaz.
- **Costo aceptado**: el juego completo viaja con la aplicación, unos 2 000 archivos pequeños y 4 MB en `wwwroot`.

### 3. Las piezas viven en un archivo, `ui.tsx`

`Tag`, `Notice`, `EmptyState`, `Initials` y `DocumentIcon`. `ScreenHeader` se queda en `shell.tsx`, con la estructura.

- **Descartado: una carpeta por componente**: son cinco piezas de pocas líneas.

### 4. Una opción solo es etiqueta cuando tiene tono

`FieldValue` muestra una opción con tono declarado como etiqueta de su color, con un punto delante; sin tono, como texto.

- **Descartado: toda opción como etiqueta neutra**: un catálogo cualquiera (un tipo, un área) se llenaría de recuadros sin significado.

### 5. Los estilos se reemplazan desde los cimientos, con los mismos nombres

Las variables de color y forma conservan su nombre con valor nuevo, y se agregan las de estado y sombra; así lo que no se tocó (reglas de contraseña, pasos, detalle) toma la forma nueva sin editarse. Las reglas propias del alta inicial que fijaban radios y altura de control se retiraron.

- **Descartado: una hoja de estilos nueva junto a la anterior**: dos fuentes de verdad durante la transición.

### 6. El buscador en la barra superior trae la barra lateral a la vista

Con algo escrito, la barra lateral se muestra aunque esté oculta, sin cambiar lo que el navegador recuerda.

- **Descartado: no mostrarla**: se escribiría en un buscador sin ver resultados.

### 7. El menú de cuenta es un menú propio, no el de "Más" de las tablas

El de las tablas se coloca contra la ventana para no cortarse dentro de una tabla que se desplaza; el de la cuenta cuelga de su botón.

- **Descartado: generalizar el de las tablas**: mezclaba dos formas de colocarse por ahorrar veinte líneas.

### 8. Lo que dice una pantalla sin nada más que mostrar va centrado

Decidió David De Leon (DataDave-Dev), 2026-11-30, sobre una captura del aviso "No se pudo hablar con el servidor" como banda a todo lo ancho.

- Cuando una pantalla no tiene nada más que mostrar (no cargó, no existe, no hay permiso, el servidor no responde al arrancar, la cuenta no tiene roles o no hay documentos), el mensaje va centrado en el área de contenido, en vertical y horizontal: icono con el color de su significado, el mensaje y, si hay, el botón debajo. Sin banda de color. Pieza nueva `ScreenMessage` en `ui.tsx`, con la forma del estado vacío.
- Los avisos sobre un formulario ("No se pudo guardar", "Hay datos por corregir") siguen como banda arriba del formulario.
- **Descartado:** centrar solo el aviso del servidor; centrar todos los avisos; una tarjeta blanca centrada; conservar la banda rosa, angosta y centrada.
- La cuenta sin roles y la instalación sin documentos no se nombraron en la pregunta; el agente las incluyó por ser pantallas del mismo tipo y David De Leon lo confirmó el mismo día.
- Prueba primero: cuatro pruebas existentes (`screens.test.tsx`, `shell.test.tsx`, `access.test.tsx`) pasaron a exigir la pieza centrada; fallaron 4 de 116 antes y pasan 116 de 116 después. **No se vio en pantalla.**

### 9. El icono de la pestaña se construye en este change

Decidió David De Leon (DataDave-Dev), 2026-11-30, al cerrar el change `0-2-1`. La decisión 27 de ese change dice que la pestaña del navegador lleva un icono de OSME, hecho del logo de `brand/osme/` y servido por la propia instalación, y que el agente lo muestra antes de darlo por bueno. No se construyó allí; se construye aquí (tarea 5.6). **Descartado:** construirlo en el `0-2-1` antes de cerrarlo; dejarlo en el backlog 0.1 sin change asignado.

### 10. Las dieciocho propuestas del agente, autorizadas

Decidió David De Leon (DataDave-Dev), 2026-11-30, una por una, en cinco rondas de preguntas con opciones. Autorizó diecisiete como estaban construidas y cambió una. El detalle está en la decisión 0032, "Propuestas del agente, autorizadas".

- **Cambiada, la 5:** la prioridad Normal del ticket declara tono neutro (texto, sin color) en vez de atención. Baja sigue en información y Alta en urgente. **Descartado:** Normal en ámbar como en el dibujo; Baja en neutro y Normal en información. Prueba primero: `ApiTests.Publishes_the_description_of_a_document` pasó a esperar `neutral`, falló (1 de 151) y pasa con el cambio en `Ticket.cs`.
- **La 9, con pendiente:** el menú de cuenta queda con Tab, Enter y Escape; recorrerlo con flechas va al backlog 0.1, sin change asignado. **Descartado:** agregarlas en este change; no anotarlo.
- **La 15:** 244 px. **Descartado:** volver a los 260 px de la guía anterior.
- **La 18:** los componentes no construidos se quedan descritos en la guía. **Descartado:** quitarlos de la guía; construirlos ahora.

### 11. Forma del icono de la pestaña

Decidió David De Leon (DataDave-Dev), 2026-11-30, sobre una vista previa a 16, 32, 64 y 180 px en pestaña clara y oscura.

- **El icono es el cubo del logo, sin las letras**, recortado de `brand/osme/osme-logo.svg` a un cuadro. Las piezas petróleo pasan a blanco cuando el navegador está en tema oscuro, como en `osme-logo-dark.svg`; la pieza naranja no cambia. **Descartado:** siempre petróleo (casi no se ve en una pestaña oscura).
- **Se sirve solo como SVG**: `src/web/public/favicon.svg`, enlazado desde `index.html`. **Descartado:** agregar un `.ico` de respaldo para navegadores sin SVG.
- Prueba primero: `self-contained.test.tsx` exige el enlace y el archivo (falló 1 de 150, pasa 150 de 150); `e2e/access.spec.ts` comprueba que el servidor real lo entrega con 200 y `image/svg+xml`.

### 12. Quién hace la comprobación manual

Decidió David De Leon (DataDave-Dev), 2026-11-30: el agente recorre las tareas 7.1 a 7.5 con el servidor real y Chromium, deja capturas y lo anotado, y un desarrollador lo acepta o no. El lector de pantalla no se oye: se revisan roles y nombres accesibles y se dice así. **Descartado:** que lo recorra el desarrollador; mitad y mitad.

### 13. Hallazgos de las revisiones independientes

El 2026-11-30 un agente sin el contexto de quien construyó hizo la revisión de seguridad y otro la de código. Ninguna dejó hallazgos críticos ni altos. David De Leon (DataDave-Dev) decidió cada medio y cada bajo, uno por uno, el mismo día, con opciones (corregir, llevar a pendientes o descartar). El resumen de cada hallazgo está en `tasks.md`, tarea 8.6.

Corregidos en este change, cada uno con su prueba primero:

- **Un icono llamado `constructor` dejaba la interfaz en blanco** (medio, las dos revisiones). El nombre se busca solo entre los propios del juego y un icono sin contenido no se acepta. El servidor no cambia.
- **Plural o línea en blanco** (medio). La declaración se rechaza al cargar, como un icono mal escrito. Sin límite de longitud: nadie lo ha decidido. **Descartado:** tratar el blanco como no declarado.
- **Migas dentro de un registro** (medio). La opción pasa a ser enlace a su lista y deja de marcarse como página actual; no hay tercera miga. **Descartado:** una tercera miga con el título del registro.
- **"No encontrado" de una cuenta y de un rol** (medio). Usan la pieza centrada de la decisión 8.
- **El tono como clase** (bajo). La interfaz solo pinta etiqueta con un tono que conoce; otro queda como texto.
- **Color del icono de la pestaña** (bajo, sin confirmar en un navegador). Las piezas llevan el petróleo también como atributo, por si un navegador no aplica el estilo de dentro del SVG; la política de contenido no se toca.
- **Salto de línea al final del nombre del icono** (bajo). Confirmado con una prueba que falló; la expresión del icono termina en `\z`. La de identificadores, anterior a este change, va al backlog 0.1. **Descartado:** corregir las dos aquí.
- **El botón de la barra lateral mientras se busca** (bajo). Dice lo que se ve; lo que hace el clic no cambia.
- **El nombre y el usuario dentro de `role="menu"`** (bajo). Quedan en el mismo recuadro, fuera del menú. Que el menú se cierre al salir con Tab va al backlog 0.1 junto con las flechas. **Descartado:** cerrarlo con Tab en este change.
- **Parpadeo del icono declarado** (bajo, inferido). Los iconos ya traídos se recuerdan y se pintan desde el primer momento.
- **Dos pruebas flojas** (bajo). La del icono inexistente ya no espera un tiempo fijo; la de la barra lateral afirma que el icono es la hoja de texto.
- **Iniciales con un carácter fuera del plano básico** (bajo). Se toma el carácter completo.
- **Tres pruebas de servidor que faltaban** (bajo). Agregadas; las tres pasaron sin tocar el código.

Llevado al backlog 0.1, sin change asignado: los dibujos a mano de `access.tsx` que Lucide ya trae y el cierre de menú escrito dos veces (bajo). **Descartado:** corregirlos ahora.

### 14. El cambio obligatorio de contraseña va en tarjeta

Decidió David De Leon (DataDave-Dev), 2026-11-30, sobre la captura del recorrido: el cambio obligatorio de contraseña (sin sesión) va en la misma tarjeta que la entrada. Sin tarjeta, el borde de campo quedaba contra el fondo de página con contraste 2,96 (mínimo 3). **Descartado:** dejarlo sin tarjeta con el contraste como límite conocido; oscurecer el borde de campo en todo el sistema. Prueba primero (`access.test.tsx`); visto en captura a 1440 px y a 760 px.

## Risks / Trade-offs

- **El change toca casi todos los archivos de la interfaz** encima de dos changes sin cerrar. → Los tres van en la misma rama; conviene cerrarlos juntos o en orden.
- **Controles de 36 y 40 px en las barras.** → Solo en las barras; se revisa con la adaptación a celular (`0-4-1`).
- **El menú de cuenta no se recorre con flechas.** → Se recorre con Tab; propuesta 9 de la decisión 0032.
- **Las pruebas de componente no ven el color.** Comprueban clases, textos y roles; que un tono se vea como debe solo lo dice la vista. → Comprobación manual en las tareas.
- **La guía describe componentes que no existen** (indicador, actividad, medidor, vistas, paginación). → Marcados como no construidos, para que nadie los dé por hechos.

## Migration Plan

Interfaz y núcleo se despliegan juntos con la compilación de siempre. La interfaz tolera un servidor anterior (trata como ausentes los datos nuevos), así que el orden no importa. Volver atrás es revertir el change; no hay datos que migrar.

## Open Questions

Ninguna. Las dieciocho propuestas del agente de la decisión 0032 se autorizaron el 2026-11-30 (decisión 10 de este documento).
