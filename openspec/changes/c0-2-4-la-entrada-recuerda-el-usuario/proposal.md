> **Clave 0-2-4** · fase 0 · sprint 2 · change 4

## Why

David De Leon (DataDave-Dev) pidió el 2026-11-28 no tener que teclear usuario y contraseña cada vez que entra. La sesión vence a las 12 horas sin uso (`documents/decisiones/0021-acceso.md`, punto 4), así que la entrada se ve al menos una vez al día. De las tres formas que se le presentaron eligió una: que la entrada recuerde el usuario. Que la interfaz guarde la contraseña no se ofreció: quedaría legible en el navegador.

## What Changes

- **Casilla "Recordar mi usuario" en la entrada**, desmarcada la primera vez.
- **El usuario se recuerda en ese navegador al entrar con éxito con la casilla marcada**, y se olvida al entrar con éxito con la casilla desmarcada. Una entrada rechazada no guarda ni borra nada. Salir no lo borra.
- **Con un usuario recordado**, la entrada abre con el usuario puesto, la casilla marcada y el cursor en Contraseña.
- **La contraseña nunca se guarda** en la interfaz.

No cambia nada del servidor ni de la sesión.

## Historias

1. Como quien usa OSME a diario en su equipo, quiero que la entrada recuerde mi usuario, para teclear solo la contraseña.
2. Como quien usa un equipo compartido, quiero que mi usuario no quede guardado si no lo pido, para que el siguiente no lo vea.

## Fuera de alcance

| Qué | A dónde va |
|---|---|
| Que el navegador guarde y rellene la contraseña (poner el certificado de la instalación como de confianza en el equipo) | sin change; se presentó como opción y no se eligió |
| "Mantener la sesión iniciada" con una sesión más larga | sin change; pide una decisión que reemplace el punto 4 de la 0021 |
| Guardar la contraseña en la interfaz | descartado: quedaría legible en el navegador |
| Recordar el usuario en el servidor o entre equipos | no se pidió |

## Orden con los otros changes

Se construyó en la rama `feat/c0-2-3-alta-inicial-por-pasos`, encima del 0-2-3, y entró a `main` con él; el cierre va en `feat/c0-2-4-la-entrada-recuerda-el-usuario` (`design.md`, decisión 10). Agrega un requisito a `sesion-y-cuentas`, que nació en `c0-2-1-entrar-al-sistema` y ya está en `openspec/specs/`.

## Preguntas abiertas

Ninguna. Las cuatro propuestas del agente se autorizaron el 2026-11-30 (`design.md`, decisiones 6 a 9).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `sesion-y-cuentas`: la entrada puede recordar el usuario en el navegador.

## Impact

- Interfaz: `src/web/src/access.tsx` (entrada), `messages.ts` (un texto).
- Pruebas: `access.test.tsx` y `e2e/access.spec.ts`.
- Documentación: guía de interfaz (sección 5), backlog 0.1.
- Servidor, API y base de datos: sin cambios.
- Seguridad: el nombre de usuario queda guardado, sin cifrar, en el almacenamiento del navegador de quien marcó la casilla; quien abra ese navegador lo ve en la entrada. La contraseña no se guarda. Requiere revisión de seguridad independiente antes de cerrar (`documents/proceso/calidad.md`).
