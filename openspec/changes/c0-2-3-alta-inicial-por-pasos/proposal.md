> **Clave 0-2-3** · fase 0 · sprint 2 · change 3

## Why

El alta inicial es la primera pantalla de toda instalación y se veía sin terminar: ocho campos sueltos en dos columnas junto a media pantalla petróleo vacía. David De Leon (DataDave-Dev) pidió el 2026-11-28 un diseño nuevo, vio dos propuestas dibujadas y eligió la de pasos. La decisión completa está en `documents/decisiones/0030-alta-inicial-por-pasos.md`.

## What Changes

- **El alta inicial se llena en cuatro pasos**: Empresa, Tu cuenta, Acceso y Revisar, con Anterior y Siguiente, igual que el alta de cuenta de Usuarios (`documents/arquitectura/interfaz.md`, sección 1).
- **Revisión antes de crear.** "Crear empresa y entrar" solo aparece en el último paso, que muestra empresa, nombre y usuario, y nunca la contraseña ni el código de instalación.
- **Un rechazo devuelve al paso donde se pidió el dato**, con el campo marcado y lo escrito intacto.
- **La mitad petróleo lleva los pasos**: el actual marcado y los ya hechos con lo que se escribió.
- **Estilo propio, solo en esta pantalla** (decisión 0030, punto 8): sombras suaves, esquinas más amplias, título mayor y el hexágono del logo de fondo.
- **La entrada y el cambio obligatorio de contraseña toman la misma mitad petróleo** (42 %, sin franja turquesa, hexágono de fondo, logo a 280 px); lo que dicen y su mitad clara no cambian (`documents/decisiones/0031-mitad-petroleo-de-las-pantallas-sin-sesion.md`, pedido por David De Leon el 2026-11-28 al ver las dos pantallas juntas).
- **Textos nuevos** en `messages.ts` (decisión 0030, puntos 5 y 7); se retiran el título y la línea anteriores.

No cambia nada del servidor: `POST /api/setup` recibe lo mismo, en un solo envío.

## Historias

1. Como quien instala OSME, quiero que el alta inicial me pregunte una cosa a la vez, para no enfrentarme a ocho campos de golpe.
2. Como quien instala OSME, quiero revisar lo que escribí antes de crear la empresa, para no quedarme con un nombre mal escrito.
3. Como quien instala OSME, quiero que un dato rechazado me lleve al paso donde lo escribí, para corregirlo sin buscarlo.

## Fuera de alcance

| Qué | A dónde va |
|---|---|
| Llevar el estilo de la mitad clara (sombras, esquinas amplias, título de 36 px) a la entrada, al cambio de contraseña o a la aplicación | sin change; pide una decisión que reemplace partes de 0025 y 0027 |
| Quitar el código de instalación y que el alta la llene la cuenta de sistema | `c0-2-2-cuenta-de-sistema` |
| Renombrar la empresa después del alta | Organización, entrega 0.2 |
| Evitar que un doble clic en Siguiente confirme la revisión (hallazgo bajo del cierre del 0-2-1 para el alta de cuenta, sin decidir) | lo decide el cierre del 0-2-1; lo que se decida vale para las dos altas |
| Lista de pasos y hexágono en pantalla angosta | `c0-4-1-dos-idiomas-y-celular` |

## Orden con el 0-2-1 y el 0-2-2

Este change agrega requisitos a `primer-arranque`, que nace en `c0-2-1-entrar-al-sistema` y todavía no está en `openspec/specs/`: el 0-2-1 se archiva primero. El `0-2-2` modifica la misma pantalla después; al construirlo, el paso Acceso pierde el código de instalación.

## Preguntas abiertas

Las decisiones de comportamiento, estilo y textos están tomadas (decisión 0030). Quedan seis propuestas del agente sin autorizar, listadas en `design.md`, sección "Open Questions", y en la decisión 0030. Están construidas tal como se proponen; cada una se autoriza, se cambia o se retira antes de cerrar.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `primer-arranque`: el alta inicial se llena por pasos, con revisión antes de crear, y un rechazo devuelve al paso del dato.

## Impact

- Interfaz: `src/web/src/access.tsx` (pantalla del alta y mitad petróleo), `styles.css`, `messages.ts`.
- Pruebas: `access.test.tsx` y `e2e/access.spec.ts` recorren los pasos.
- Documentación: decisiones 0030 y 0031, guía de interfaz (secciones 4 y 5), README (primer arranque), backlog 0.1.
- Servidor, API y base de datos: sin cambios.
- Seguridad: la pantalla deja de tener la contraseña a la vista de un formulario largo, y la revisión no la repite. No se abre ninguna ruta ni dato nuevo.
