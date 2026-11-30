## Context

Motivo y alcance: ver `proposal.md`. Decisión de proyecto: `documents/decisiones/0029-cuenta-de-sistema.md`.

Estado de partida, leído del código y de los artefactos de `c0-2-1-entrar-al-sistema` el 2026-11-28:

- `core.user_account` exige `given_name` y `first_surname` y no distingue ninguna cuenta de otra (decisión 20 del 0-2-1).
- Sin empresa, toda ruta salvo el estado y `POST /api/setup` responde `setup_required`, y entrar se rechaza (decisiones 8 y 13 del 0-2-1).
- `POST /api/setup` no pide sesión: desde la máquina del servidor pasa sin código y desde otra con el código de instalación (decisión 4 del 0-2-1).
- La instalación conserva al menos una cuenta activa con el rol de administrador (decisión 10 del 0-2-1), y nadie recupera al administrador único que olvida su contraseña.
- El change 0-2-1 está en cierre de calidad, sin firmar ni archivar.

**Verificado ejecutándolo:** nada de este change; no hay código escrito.

**Supuesto, sin verificar:** que el arranque puede crear la cuenta de sistema dentro del mismo paso que crea el esquema `core`, antes de cargar paquetes; y que el servidor de pruebas puede capturar la contraseña generada sin leer la consola.

## Goals / Non-Goals

**Goals:**

- Que toda instalación, nueva o existente, tenga la cuenta `system` tras arrancar.
- Que dar de alta una instalación exija haber leído el registro del servidor, desde cualquier máquina.
- Que la instalación se pueda recuperar con acceso al servidor y nada más.

**Non-Goals:**

- No cambia el hash, las reglas de contraseña, las sesiones ni el certificado (decisión 0021, puntos 1 a 8 y 10).
- No agrega pantallas: reutiliza entrada, cambio de contraseña, alta inicial y Usuarios.
- No toca los hallazgos pendientes del cierre del 0-2-1.

## Decisions

Todas las tomó David De Leon (DataDave-Dev) el 2026-11-28, respondiendo preguntas con opciones. Salvo en la 1 y en el nombre de usuario de la 2, eligió lo recomendado.

### 1. Cuenta de sistema fija, además del administrador personal

Existe siempre una cuenta de administración aparte de las de personas, que no se puede desactivar.

- **Descartado: un sembrado solo para desarrollo**, que era lo recomendado: no resolvía el administrador único que pierde su contraseña.
- **Descartado: crearla en lugar del alta inicial**, sin cuenta personal.
- **Descartado: no construir nada**, porque el alta inicial ya dejaba un administrador.

### 2. Usuario `system`, reservado

- **Descartado: `osme`**, que era lo recomendado, y **`admin`**, que ya usan el alta inicial y las pruebas de navegador para la cuenta personal.
- Nadie más puede usarlo, sin distinguir mayúsculas.

### 3. El servidor la crea al arrancar si falta, también en instalaciones con empresa

- **Descartado: solo en instalaciones nuevas**: convivirían dos formas de instalación.
- Nace con el rol de administrador, que no se le puede quitar.

### 4. Contraseña temporal generada, escrita una vez en consola y registro

Veinte caracteres al azar en grupos separados por guion, sin los que se confunden, cumpliendo las reglas de contraseña. Es temporal: al entrar con ella solo se puede cambiar.

- **Descartado: tomarla de una variable de entorno.**
- **Descartado: fija y conocida con cambio obligatorio**: quien llegue primero a una instalación nueva entra, que es lo que la decisión 4 del 0-2-1 quiso evitar.
- **Descartado: 12 caracteres** (menos margen) y **32** (incómoda de teclear desde otro equipo).
- Consecuencia: en la base solo queda el hash, así que no se puede volver a escribir. Si se pierde antes de usarla, se restablece (decisión 7).

### 5. Primer arranque: `system` entra, cambia su contraseña y llena el alta de hoy

El alta sigue pidiendo el nombre de la empresa y la cuenta personal del administrador, y sigue creando las dos juntas o ninguna. Quedan dos cuentas. Al terminar, **sigue `system` con la sesión**.

- **Descartado: que `system` solo nombre la empresa** y se use como administrador del día a día.
- **Descartado: cerrar la sesión de `system` y dejar dentro a la persona**, y **cerrarla y mandar a la entrada.**
- Reemplaza, de la decisión 4 del 0-2-1, "el administrador queda dentro".
- Consecuencia: `POST /api/setup` exige sesión de `system` con contraseña ya cambiada. Sin empresa responden además entrar, salir y cambiar la contraseña propia; lo demás sigue respondiendo que falta el alta inicial.

### 6. Desaparece el código de instalación

Con él, su bloqueo a los cinco intentos y la distinción entre la máquina del servidor y las demás. La contraseña del registro ya prueba el acceso al servidor.

- **Descartado: conservar los dos**: dos secretos del mismo registro para el mismo paso.
- Reemplaza el punto 9 de la decisión 0021 y la decisión 4 del 0-2-1. Se retiran `codeRequired`, `invalid_code` y `code_attempts_exhausted`.

### 7. Recuperación: argumento de línea de comandos al arrancar

Genera una temporal nueva, la escribe en consola y registro, cierra las sesiones de `system` y sigue arrancando.

- **Descartado: variable de entorno**: si se queda puesta, cada arranque cambia la contraseña.
- **Descartado: un comando aparte que no arranca el servidor**: una pieza más que instalar.
- **Descartado: que otro administrador le ponga una temporal desde Usuarios**, sola o además: ver decisión 8.
- Resuelve lo que la decisión 10 del 0-2-1 dejó para `c0-5-1`.

### 8. En Usuarios, `system` se ve y no se toca

Aparece señalada como cuenta de sistema, sin acciones: ni roles, ni desactivar, ni contraseña temporal, ni desbloquear. El servidor rechaza esas operaciones aunque lleguen por la API.

- **Descartado: que no aparezca**: una cuenta con todo el poder que nadie ve.
- **Descartado: permitir solo temporal y desbloqueo.**

### 9. El freno de cinco fallos y quince minutos aplica a `system`

- **Descartado: que nunca se bloquee**: la cuenta con más poder quedaría expuesta a intentos sin límite.
- Consecuencia aceptada: cualquiera en la red puede dejarla fuera quince minutos a propósito.

### 10. Se retira la regla del último administrador activo

`system` siempre existe y no se desactiva, así que la instalación nunca queda sin quien la administre. Se puede desactivar o quitar el rol a la única persona administradora.

- **Descartado: conservarla contando solo personas.**
- Reemplaza, de la decisión 10 del 0-2-1, "la instalación conserva siempre al menos una cuenta activa con el rol de administrador". Se retira el rechazo `last_administrator`.
- Sigue en pie que nadie cambia sus propios roles ni se desactiva a sí mismo.

### 11. `system` no guarda nombre de persona

`given_name` y `first_surname` pasan a ser opcionales solo para la cuenta de sistema; una marca en `core.user_account` la distingue; la interfaz la nombra con un texto de `messages.ts`.

- **Descartado: guardar un nombre fijo en la base**: sería un texto visible fijo y en un solo idioma.
- Para las cuentas de persona siguen obligatorios (decisión 20 del 0-2-1).

### 12. Una cuenta de persona llamada `system` impide arrancar

El servidor se detiene y lo dice en consola y registro; no toca esa cuenta.

- **Descartado: renombrarla** y **convertirla en la de sistema**: el servidor cambiaría por su cuenta la cuenta de una persona.
- Solo puede pasar en instalaciones anteriores a este change.

## Risks / Trade-offs

- **La contraseña temporal queda escrita en el registro.** → Es temporal y deja de servir al primer cambio; el registro ya exigía acceso al servidor para el código de instalación.
- **Una instalación existente recibe al actualizar una cuenta administradora con contraseña en el registro, sin que nadie la pida.** → Queda dicho en el README y en las notas del change; quien tenga acceso al registro ya tenía acceso al servidor.
- **Quien puede reiniciar el servidor con argumentos toma la instalación.** → Ya podía: tiene la base de datos. Se registra cada restablecimiento.
- **`system` bloqueada quince minutos a propósito, sin desbloqueo desde Usuarios.** → Aceptado en la decisión 9. Si el restablecimiento también quita el bloqueo está en "Open Questions".
- **Cambian pruebas ya escritas del 0-2-1** (alta inicial, primer arranque, usuarios, navegador). → Primera sección de tareas después de las decisiones: `TestSupport` aprende el camino nuevo antes de tocar nada más.
- **Este change no se puede archivar antes que el 0-2-1.** → Dicho en `proposal.md`.

## Migration Plan

1. Al arrancar, el generador de estructura agrega la marca de cuenta de sistema y vuelve opcionales las dos columnas de nombre, con una restricción que las sigue exigiendo a las cuentas de persona.
2. Si hay una cuenta de persona con el usuario `system`, el servidor se detiene (decisión 12).
3. Si falta la cuenta de sistema, se crea y su contraseña temporal se escribe en consola y registro.
4. Una instalación con empresa sigue igual para sus cuentas; una sin empresa muestra la entrada en lugar del alta inicial.

Vuelta atrás: una versión anterior del servidor sobre una base ya migrada vería una cuenta más con nombre vacío; no está previsto volver atrás sin restaurar la base. **Supuesto, sin verificar.**

## Open Questions

Ninguna cambia las specs ni el orden de las tareas. Cada una trae la propuesta del agente, **sin autorizar**; hasta que un desarrollador responda no tienen valor y la tarea que la necesita no empieza (tarea 1.1).

1. **Nombre de la marca en `core.user_account`.** Propuesta: `is_system`, booleano, falso de fábrica.
2. **Nombre exacto del argumento de restablecimiento.** Propuesta: `--reset-system-password`.
3. **Forma exacta de la contraseña generada.** Propuesta: cuatro grupos de cinco caracteres separados por guion (veinte caracteres más tres guiones), con mayúsculas, minúsculas y números sin `0`, `O`, `1`, `I`, `l`; al menos uno de cada clase; el guion hace de símbolo.
4. **Si restablecer la contraseña también quita el bloqueo por intentos fallidos de `system`.** Propuesta: sí, como hoy lo hace una temporal puesta desde Usuarios.
5. **Empresa y autoría.** Propuesta: `system` nace sin `company_id` y lo recibe al completarse el alta; la empresa y la cuenta personal llevan a `system` en `created_by` y `updated_by`, lo que reemplaza esa parte de la decisión 13 del 0-2-1; la propia `system` nace con esas dos columnas vacías.
6. **Forma en la API.** Propuesta: `isSystem` en cada cuenta de `GET /api/users` y en `account` del estado; `name` nulo para `system`; el estado de `system` sin empresa es `signed_in` con `setupRequired` en verdadero; sin sesión y sin empresa, `signed_out` sin `company`.
7. **Códigos de rechazo.** Propuesta: usuario reservado, 422 `validation` en `username` con `reserved`; operación sobre la cuenta de sistema, 409 `system_account`; alta inicial de una cuenta que no es `system`, 403 `forbidden`.
8. **Textos visibles** (decisión 19 del 0-2-1: solo entran textos decididos). Propuesta: nombre "Cuenta de sistema"; leyenda del renglón "Cuenta de sistema"; en el alta inicial, sin cambios salvo quitar el campo de código.
9. **Eventos nuevos en el registro.** Propuesta: creación de la cuenta de sistema, restablecimiento de su contraseña y arranque detenido por el usuario reservado, con el prefijo `Access:`; la línea de la contraseña es la única que la trae.
10. **Cómo obtienen la contraseña las pruebas.** Propuesta: el servidor de pruebas la recibe por un punto de extensión interno del núcleo, y la prueba de navegador la lee de la salida del servidor.
