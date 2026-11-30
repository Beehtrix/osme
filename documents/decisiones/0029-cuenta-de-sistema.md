# 0029 — Cuenta de sistema: la instalación siempre tiene una cuenta de administración

Fecha: 2026-11-28 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Reemplaza en parte a: [0021 acceso](0021-acceso.md) (solo el punto 9, alta inicial) · Relacionado: [0014 usuarios compartidos](0014-usuarios-compartidos.md), [0020 roles editables](0020-roles-editables.md), change `0-2-2`

## Decisión

DataDave-Dev pidió que el software tenga siempre un usuario de administración. Se decide, respondiendo preguntas con opciones:

1. **Existe siempre una cuenta de sistema**, aparte de las cuentas de personas, con el usuario `system` y el rol de administrador. El usuario queda reservado.
2. **El servidor la crea al arrancar si falta**, tenga o no empresa la instalación; también en las instalaciones que ya existen.
3. **Su contraseña nace generada y temporal:** veinte caracteres al azar en grupos separados por guion, sin los que se confunden, cumpliendo la regla de contraseña. Se escribe una sola vez, en la consola y el registro del servidor. Al entrar con ella hay que cambiarla.
4. **Primer arranque:** `system` entra, cambia su contraseña y llena el alta inicial, que sigue creando la empresa y la cuenta personal del administrador. Al terminar sigue `system` con la sesión.
5. **Desaparece el código de instalación**, con su bloqueo a los cinco intentos y la distinción entre la máquina del servidor y las demás.
6. **Recuperación:** un argumento de línea de comandos al arrancar el servidor genera una contraseña temporal nueva para `system`, la escribe en el registro y cierra sus sesiones.
7. **En Usuarios, `system` se ve y no se toca:** sin cambiar roles, desactivar, poner contraseña temporal ni desbloquear.
8. **Los intentos fallidos la frenan igual** que a cualquier cuenta: cinco seguidos, quince minutos.
9. **Se retira la regla del último administrador activo.** Se puede desactivar o quitar el rol a la única persona administradora.
10. **`system` no guarda nombre de persona.** Una marca en la tabla la distingue y la interfaz la nombra con un texto traducible.
11. **Si una instalación tiene una cuenta de persona con el usuario `system`, el servidor no arranca** y lo dice en el registro; no modifica esa cuenta.

## Por qué

- Una instalación cuyo único administrador pierde su contraseña no tenía recuperación; el change `0-2-1` lo había dejado para el instalador.
- La contraseña que solo aparece en el registro del servidor prueba lo mismo que probaba el código de instalación, y vale desde cualquier máquina.
- Con una cuenta que no se puede desactivar, la regla del último administrador ya no protege nada.

## Alternativas descartadas

El detalle está en `openspec/changes/c0-2-2-cuenta-de-sistema/design.md` (tras archivarse, en `openspec/changes/archive/`).

- **Un sembrado solo para desarrollo**, que era lo recomendado.
- **Contraseña fija de fábrica** o **tomada de una variable de entorno.**
- **Usuario `osme`**, que era lo recomendado, o `admin`.
- **Conservar el código de instalación** además de la contraseña.
- **Que `system` no aparezca en Usuarios**, o que otro administrador pueda ponerle contraseña temporal.
- **Que `system` no se bloquee nunca.**
- **Conservar la regla del último administrador** contando solo personas.
- **Renombrar o convertir** una cuenta de persona que ya se llame `system`.

## Consecuencias

- Reemplaza el punto 9 de la decisión 0021. Los demás puntos siguen en pie.
- Reemplaza, del `design.md` del change `0-2-1`: la decisión 4 (código de instalación y "el administrador queda dentro"), y de la decisión 10, la regla del último administrador y "administrador único que olvida su contraseña".
- Toda instalación existente recibe al actualizar una cuenta administradora cuya contraseña temporal aparece en el registro del servidor.
- Quien puede arrancar el servidor con argumentos puede tomar la cuenta de sistema.
