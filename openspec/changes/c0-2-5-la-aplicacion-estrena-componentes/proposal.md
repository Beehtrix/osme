> **Clave 0-2-5** · fase 0 · sprint 2 · change 5

## Why

David De Leon (DataDave-Dev) vio cuatro propuestas para la estructura con sesión y las rechazó: "demasiado básicas, tristes, sin propósito". Pidió estándares: componentes reutilizables que con un solo vistazo indiquen lo importante, modernos pero robustos. Aprobó el 2026-11-29 una hoja de componentes y tres pantallas dibujadas con ellos. La decisión completa está en `documents/decisiones/0032-sistema-de-componentes.md` y el sistema en `documents/arquitectura/interfaz.md`.

## What Changes

- **Cuatro colores de estado con significado fijo** (bien, atención, urgente, información), siempre con su palabra y una marca o un icono (decisión 0032, puntos 2 y 3).
- **Juego de iconos Lucide**, como dependencia de la interfaz y empaquetado con ella (punto 4).
- **BREAKING para quien lea la API de descripción a mano: nada.** La declaración de un documento gana cuatro datos opcionales (plural, línea de propósito, icono y tono de cada opción) y la API los publica; lo que ya existía no cambia (punto 5).
- **TI interno declara** el plural, la línea, el icono del ticket y el tono de cada prioridad.
- **Estructura nueva con sesión**: barra superior con buscador de opciones y menú de cuenta, barra lateral con iconos, migas sobre el título sin repetir la empresa (puntos 6 a 9).
- **Un mismo encabezado en toda pantalla**: icono, título, línea de propósito y acciones (punto 10).
- **Componentes**: tarjeta, tabla, etiqueta de estado, aviso, lista vacía, menú, formulario en tarjeta (puntos 11 y 12), aplicados a lista, formulario y detalle de documentos, Usuarios, Roles y Ajustes de acceso.
- **Las pantallas sin sesión toman la forma del sistema**, conservando su composición (punto 13).

## Historias

1. Como quien abre una lista, quiero ver de un vistazo qué es urgente y qué no, sin leer renglón por renglón.
2. Como quien usa varios módulos, quiero que cada pantalla empiece igual y que un color signifique siempre lo mismo, para no reaprender cada pantalla.
3. Como quien escribe un módulo, quiero declarar el icono de mi documento y qué significa cada opción, para que se vea como los demás sin diseñar nada.
4. Como quien entra todos los días, quiero mi cuenta y el buscador siempre arriba, para llegar a cualquier opción desde el teclado.

## Fuera de alcance

| Qué | A dónde va |
|---|---|
| Estado, asignado, comentarios y actividad del ticket | `c0-3-1-el-ticket-se-atiende` |
| Indicadores, tiempos de atención y pantalla de inicio | sin change; su forma queda en la guía, sección 6 |
| Filtros, vistas, paginación y exportar en las listas | el change propio de listas que anunció la guía, sección 9 |
| Botón para cambiar de módulo | cuando exista un segundo módulo |
| Barra superior, menú de cuenta y tablas en celular | `c0-4-1-dos-idiomas-y-celular` |
| Tema oscuro | sin fecha |
| Recorrer el menú de cuenta con las flechas del teclado | por decidir (propuesta 9 de la decisión 0032) |

## Orden con los otros changes

Se construye en la rama `feat/c0-2-3-alta-inicial-por-pasos`, encima del 0-2-3 y del 0-2-4: los tres tocan `access.tsx` y `styles.css`. Modifica `motor-de-documentos` y `pantallas-genericas`, que ya están en `openspec/specs/`. Las pantallas de acceso que redibuja nacen en `c0-2-1-entrar-al-sistema`, que se archiva primero.

## Preguntas abiertas

Las decisiones de dirección, alcance, color, iconos, declaración y estructura están tomadas (decisión 0032). Quedan dieciocho propuestas del agente sin autorizar (valores de color, nombres en la declaración, lo que declara TI interno y detalles de construcción), listadas en la decisión 0032 y resumidas en `design.md`, "Open Questions". Están construidas tal como se proponen.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `motor-de-documentos`: un documento puede declarar su plural, para qué sirve, su icono y el tono de cada opción, y la descripción los publica.
- `pantallas-genericas`: la estructura con sesión, el encabezado de pantalla, la lista, el detalle y el formulario usan el sistema de componentes.

## Impact

- Núcleo: `DocumentAttribute`, `FieldAttribute`, `DocumentDescription`, `FieldOption`, `DocumentModelBuilder`.
- API: `GET /api/meta` agrega `pluralLabel` e `icon`; `GET /api/meta/{key}` agrega además `description` y, en cada opción, `tone`.
- Módulo TI interno: declaración del ticket.
- Interfaz: `ui.tsx` (nuevo), `shell.tsx`, `screens.tsx`, `fields.tsx`, `forms.tsx`, `users.tsx`, `roles.tsx`, `settings.tsx`, `App.tsx`, `api.ts`, `messages.ts`, `styles.css`.
- Dependencias: `lucide-react` 1.82.0 (ISC) en `src/web`.
- Pruebas: `DocumentModelBuilderTests`, `ApiTests`, `shell.test.tsx`, `fields.test.tsx`.
- Documentación: decisión 0032, guía de interfaz (reescrita en sus secciones 1 a 6), backlog 0.1, y la marca de reemplazo en las decisiones 0024, 0025 y 0030.
- Base de datos: sin cambios.
- Seguridad: el icono que declara un módulo llega a la interfaz como texto y se usa solo para elegir un icono del juego empaquetado; no se inserta como marcado ni como dirección. Requiere revisión de seguridad independiente antes de cerrar (`documents/proceso/calidad.md`).
