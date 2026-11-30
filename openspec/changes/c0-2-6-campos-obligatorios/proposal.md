> **Clave 0-2-6** · fase 0 · sprint 2 · change 6

## Why

David De Leon (DataDave-Dev) pidió el 2026-11-30, viendo el alta de cuenta por pasos, que el sistema diga cuáles campos son obligatorios y que no deje avanzar sin llenarlos, igual en todas las pantallas, con una pieza reutilizable. Hoy los formularios escritos a mano solo rotulan "(opcional)", los del motor de documentos rotulan "(obligatorio)" con texto, y ninguno frena: el dato vacío viaja al servidor y vuelve rechazado. En el alta inicial eso pasa hasta el cuarto paso (`documents/decisiones/0030-alta-inicial-por-pasos.md`, punto 6).

## What Changes

Las cuatro decisiones están en `documents/decisiones/0033-campos-obligatorios.md`.

- **Asterisco rojo junto a la etiqueta de cada campo obligatorio.** Los opcionales conservan "(opcional)". Se retira el texto "(obligatorio)" del motor de documentos.
- **Un obligatorio vacío frena el avance.** Al pulsar Siguiente (pasos) o el botón que guarda, si falta un obligatorio de lo que está en pantalla, no se avanza ni se envía nada: cada campo vacío queda marcado con "Este dato es obligatorio." y el cursor va al primero. El botón sigue activo.
- **Vale para todo el sistema**: formularios del motor de documentos, entrada, alta inicial, cambio de contraseña, alta y detalle de cuenta, y formulario de rol.
- **BREAKING para la decisión 0030**: en el alta inicial avanzar ya juzga una cosa, que lo obligatorio no esté vacío. Formato de usuario, reglas de contraseña y lo demás lo sigue juzgando el servidor al confirmar.
- **Una pieza reutilizable** para la etiqueta con su marca y para la comprobación, usada por los dos juegos de campos que hoy existen.

El servidor no cambia: sigue rechazando lo obligatorio vacío, y la interfaz no lo sustituye.

## Historias

1. Como quien llena un formulario, quiero ver cuáles datos son obligatorios antes de escribir, para no enterarme al guardar.
2. Como quien llena un alta por pasos, quiero que no me deje pasar si falta un dato del paso, para corregirlo donde estoy y no al final.
3. Como quien usa lector de pantalla, quiero oír que un campo es obligatorio y por qué no avancé.

## Fuera de alcance

| Qué | A dónde va |
|---|---|
| Juzgar en la interfaz formato, longitud o reglas de contraseña antes de enviar | sin change; lo decide el servidor (decisión 0030, punto 6) |
| Borrar la marca de un rechazo del servidor en cuanto se corrige el campo | hallazgo L5 de la revisión del `0-2-3`; lo decide un desarrollador |
| Leyenda "* Dato obligatorio" en los formularios | descartado (decisión 0033, punto 3) |
| Desactivar el botón mientras falten datos | descartado (decisión 0033, punto 2) |
| Campos obligatorios según otro campo (condicionales) | sin change; no hay ninguno todavía |

## Orden con los otros changes

Se construye encima del `0-2-5` (usa sus piezas de `ui.tsx`). Modifica `primer-arranque` (nace en el `0-2-1` y la cambia el `0-2-3`) y `sesion-y-cuentas` (nace en el `0-2-1`): esos changes se archivan primero. `pantallas-genericas` ya está en `openspec/specs/`.

## Preguntas abiertas

Ninguna: las cuatro decisiones de comportamiento y las siete propuestas del agente quedaron decididas el 2026-11-30 (`design.md`).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `pantallas-genericas`: los obligatorios se señalan con asterisco y un obligatorio vacío no se envía.
- `primer-arranque`: avanzar de paso exige lo obligatorio del paso.
- `sesion-y-cuentas`: los formularios de acceso (entrada, cambio de contraseña, cuentas, roles) señalan y exigen lo obligatorio.

## Impact

- Interfaz: `src/web/src/forms.tsx`, `fields.tsx`, `ui.tsx`, `access.tsx`, `users.tsx`, `roles.tsx`, `screens.tsx`, `messages.ts`, `styles.css`.
- Pruebas: `access.test.tsx`, `admin.test.tsx`, `screens.test.tsx`, `e2e/`.
- Documentación: decisión 0033, guía de interfaz (tabla de piezas, renglón Campo), decisión 0030 (nota de reemplazo), backlog 0.1.
- Servidor, API y base de datos: sin cambios.
- Seguridad: ninguna regla pasa del servidor a la interfaz; el freno es una ayuda, no una defensa.
