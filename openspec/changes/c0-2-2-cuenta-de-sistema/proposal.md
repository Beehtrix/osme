> **Clave 0-2-2** · fase 0 · sprint 2 · change 2

## Why

Tras `c0-2-1-entrar-al-sistema` una instalación solo tiene las cuentas de personas que alguien dio de alta, y si el único administrador olvida su contraseña no hay forma de recuperarla: el 0-2-1 lo dejó sin resolver (`design.md` del 0-2-1, decisión 10). DataDave-Dev pidió el 2026-11-28 que el software tenga siempre una cuenta de administración. La decisión completa está en `documents/decisiones/0029-cuenta-de-sistema.md`, que reemplaza el punto 9 de `documents/decisiones/0021-acceso.md`.

## What Changes

- **Cuenta de sistema `system`, siempre.** El servidor la crea al arrancar si falta, tenga o no empresa la instalación, con el rol de administrador. El usuario `system` queda reservado.
- **Contraseña temporal generada por el servidor** y escrita una sola vez en la consola y el registro; al entrar con ella hay que cambiarla.
- **BREAKING · Primer arranque.** Ya no se abre el alta inicial a quien llegue: `system` entra, cambia su contraseña y llena el alta de hoy (empresa y cuenta personal del administrador). Al terminar sigue `system` con la sesión.
- **BREAKING · Desaparece el código de instalación**, con su bloqueo a los cinco intentos y la distinción entre la máquina del servidor y las demás.
- **Recuperación desde el servidor.** Un argumento al arrancar genera una contraseña temporal nueva para `system`.
- **`system` se ve en Usuarios y no se toca**: sin roles, desactivar, contraseña temporal ni desbloquear. El freno de cinco fallos y quince minutos le aplica igual.
- **BREAKING · Se retira la regla del último administrador activo**: `system` siempre existe y no se desactiva.
- **`system` no guarda nombre de persona**; la interfaz la nombra con un texto traducible.
- **Un servidor con una cuenta de persona llamada `system` no arranca** y lo dice en el registro.

## Historias

1. Como quien instala OSME, quiero entrar con una cuenta que el servidor ya creó y una contraseña que solo aparece en su registro, para dar de alta mi empresa desde cualquier equipo sin que otro se adelante.
2. Como dueño de la instalación, quiero que siempre exista una cuenta de administración que nadie pueda desactivar, para no quedarme sin quien administre.
3. Como quien tiene acceso al servidor, quiero poder generar una contraseña nueva para esa cuenta, para recuperar la instalación si se pierden las contraseñas.
4. Como administrador, quiero ver la cuenta de sistema en la lista de usuarios, para saber que existe una cuenta con todo el poder.

## Fuera de alcance

| Qué | A dónde va |
|---|---|
| Recuperar contraseña por correo | entrega 0.3, como ya decía el 0-2-1 |
| Verificación en dos pasos para `system` | entrega 0.2, con la del resto |
| Que el instalador de Windows muestre la contraseña temporal | `c0-5-1-se-instala-con-doble-clic` |
| Renombrar la empresa después del alta | Organización, entrega 0.2 |
| Límite de intentos por dirección (hallazgo medio del cierre del 0-2-1) | lo decide el cierre del 0-2-1 |

## Orden con el 0-2-1

Este change modifica requisitos de `primer-arranque` y `sesion-y-cuentas`, que nacen en `c0-2-1-entrar-al-sistema` y todavía no están en `openspec/specs/`. El 0-2-1 se archiva primero; hasta entonces este change no se puede archivar.

## Preguntas abiertas

Las decisiones de comportamiento están tomadas y anotadas en `design.md`. Lo que sigue pendiente de autorizar (nombres de columna, de argumento y de campos, forma exacta de la contraseña generada) está en `design.md`, sección "Open Questions", sin valor asumido.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `primer-arranque`: el alta inicial la completa la cuenta de sistema con sesión; se retira el código de instalación; antes del alta se puede entrar, salir y cambiar la contraseña.
- `sesion-y-cuentas`: existe siempre una cuenta de sistema con contraseña temporal generada, recuperable desde el servidor e intocable desde Usuarios; se retira la regla del último administrador.

## Impact

- Núcleo: tabla `core.user_account` (marca de cuenta de sistema, nombre opcional para ella), arranque del servidor, alta inicial, entrada, administración de cuentas.
- API: `POST /api/setup` pasa a exigir sesión de `system`; desaparecen `codeRequired`, `invalid_code` y `code_attempts_exhausted`; `GET /api/users` distingue la cuenta de sistema.
- Interfaz: alta inicial sin campo de código, lista de Usuarios, textos nuevos en `messages.ts`.
- Pruebas: `TestSupport`, `FirstStartTests`, `InitialSetupTests`, `UsersApiTests` y las pruebas de navegador cambian de camino.
- Documentación: README (primer arranque), `documents/arquitectura/base-de-datos.md`.
- Seguridad: nace una cuenta con todo el poder y una vía de recuperación. Requiere revisión de seguridad independiente antes de cerrar (`documents/proceso/calidad.md`).
