## Context

Motivo y alcance: ver `proposal.md`. Decisión de proyecto: `documents/decisiones/0029-cuenta-de-sistema.md`.

Estado de partida, leído del código y de los artefactos de `c0-2-1-entrar-al-sistema` el 2026-11-28:

- `core.user_account` exige `given_name` y `first_surname` y no distingue ninguna cuenta de otra (decisión 20 del 0-2-1).
- Sin empresa, toda ruta salvo el estado y `POST /api/setup` responde `setup_required`, y entrar se rechaza (decisiones 8 y 13 del 0-2-1).
- `POST /api/setup` no pide sesión: desde la máquina del servidor pasa sin código y desde otra con el código de instalación (decisión 4 del 0-2-1).
- La instalación conserva al menos una cuenta activa con el rol de administrador (decisión 10 del 0-2-1), y nadie recupera al administrador único que olvida su contraseña.
- El change 0-2-1 está en cierre de calidad, sin firmar ni archivar.

**Verificado ejecutándolo (2026-11-30):** la creación de `system` al arrancar sobre base vacía, sobre una base con empresa y sobre la estructura del 0-2-1; la entrada con la temporal, su cambio, el alta inicial y la permanencia de la sesión; los rechazos sobre `system`; el restablecimiento llamando a la función del núcleo; la prueba de navegador completa por HTTPS. Evidencia en `tasks.md`.

**Supuestos, cómo quedaron:**

- *Crear la cuenta en el mismo paso que el esquema `core`.* **Cambió:** se crea en un paso propio (`SystemAccount.EnsureAsync`) que corre justo después de `CoreSchema.EnsureAsync` y antes de cargar paquetes, con el mismo candado de arranque. Así las pruebas del núcleo que solo necesitan las tablas no calculan un hash cada una.
- *El servidor de pruebas captura la contraseña sin leer la consola.* **Verificado:** la recibe por `SystemPasswordIssued`, que solo las pruebas registran.

**Verificado después, en un arranque real (tarea 7.3):** que una base creada por el 0-2-1 gana la cuenta de sistema y que `--reset-system-password` restablece, aun seguido de otro argumento.

**Sin verificar:** el recorrido desde otro equipo o celular de la red (tarea 7.2, decisión 47).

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

### 13 a 23. Lo que quedaba por autorizar

Las tomó David De Leon (DataDave-Dev) el 2026-11-30, respondiendo preguntas con opciones. En todas eligió lo recomendado.

13. **Marca en `core.user_account`: `is_system`**, booleano, falso de fábrica. **Descartado:** `is_system_account` (redundante) y una columna `kind` de texto (hoy solo hay dos tipos).
14. **Argumento de restablecimiento: `--reset-system-password`.** **Descartado:** `--reset-system` y `--recover`, que no dicen qué se restablece.
15. **Forma de la contraseña generada:** cuatro grupos de cinco caracteres separados por guion (veinte caracteres más tres guiones), con mayúsculas, minúsculas y números sin `0`, `O`, `1`, `I`, `l`; al menos uno de cada clase; el guion hace de símbolo. **Descartado:** cinco grupos de cuatro, y cuatro de cinco sin minúsculas.
16. **Restablecer la contraseña quita también el bloqueo por intentos fallidos de `system`**, como hoy una temporal puesta desde Usuarios. **Descartado:** esperar a que venzan los quince minutos.
17. **Empresa y autoría.** (La parte de `company_id` la corrige la decisión 24.) `system` nace sin `company_id` y lo recibe al completarse el alta; la empresa y la cuenta personal llevan a `system` en `created_by` y `updated_by`, lo que reemplaza esa parte de la decisión 13 del 0-2-1; la propia `system` nace con esas dos columnas vacías. **Descartado:** que `system` nunca tenga empresa, y conservar la autoría del 0-2-1.
18. **Forma en la API.** `isSystem` en cada cuenta de `GET /api/users` y en `account` del estado; `name` nulo para `system`; el estado de `system` sin empresa es `signed_in` con `setupRequired` en verdadero; sin sesión y sin empresa, `signed_out` sin `company`. **Descartado:** un estado propio `setup_required` para `system` sin empresa.
19. **Códigos de rechazo.** Usuario reservado: 422 `validation` en `username` con `reserved`. Operación sobre la cuenta de sistema: 409 `system_account`. Alta inicial de una cuenta que no es `system`: 403 `forbidden`. **Descartado:** responder el reservado como usuario ya tomado, y 403 para las operaciones sobre `system`.
20. **Textos visibles.** Nombre mostrado de la cuenta: "Cuenta de sistema". Leyenda del renglón en Usuarios: "Cuenta de sistema". El alta inicial, que ya es de cuatro pasos por el `0-2-3`, no recibe textos nuevos: solo pierde, en el paso Acceso, el bloque del código de instalación. **Descartado:** "Sistema" y "Administrador del sistema" como nombre.
21. **Eventos nuevos en el registro:** creación de la cuenta de sistema, restablecimiento de su contraseña y arranque detenido por el usuario reservado, con el prefijo `Access:`; la línea de la contraseña es la única que la trae. **Descartado:** un cuarto evento al completarse el alta inicial.
22. **Cómo obtienen la contraseña las pruebas.** El servidor de pruebas la recibe por un punto de extensión interno del núcleo, y la prueba de navegador la lee de la salida del servidor. **Descartado:** que todas lean la salida, y escribir un hash conocido directo en la base.
23. **Rama.** `feat/c0-2-2-cuenta-de-sistema`, salida de `feat/c0-2-3-alta-inicial-por-pasos`, que trae el alta por pasos y el 0-2-1 archivado. **Descartado:** seguir en la rama del `0-2-3`, y salir de `main`.

### 24 a 26. Lo que apareció al leer el código

Las tomó David De Leon (DataDave-Dev) el 2026-11-30, respondiendo preguntas con opciones, antes de escribir código. En las tres eligió lo recomendado.

24. **`core.user_account` sigue sin `company_id`.** La decisión 17 hablaba de una columna que no existe: el 0-2-1 (su decisión 1) dejó `company`, `user_account` y `role` sin ella por ser de la instalación, y eso manda. De la decisión 17 queda la autoría: la empresa y la cuenta personal llevan a `system` en `created_by` y `updated_by`, y `system` nace con esas dos columnas vacías. **Descartado:** agregar `company_id` a `core.user_account`.
25. **Orden de los rechazos de `POST /api/setup`: la sesión primero.** Sin sesión, 401 `unauthenticated`; con contraseña temporal, 403 `password_change_required`; cuenta que no es `system`, 403 `forbidden`; `system` con la empresa ya creada, 409 `setup_done`. **Descartado:** responder `setup_done` a cualquiera cuando ya hay empresa, como hacía el 0-2-1.
26. **Restricción que sigue exigiendo el nombre a las personas: `ck_user_account__person_name`**, `CHECK (is_system OR (given_name IS NOT NULL AND first_surname IS NOT NULL))`. **Descartado:** `ck_user_account__name_required`.

### 27. Texto del usuario reservado

David De Leon (DataDave-Dev), 2026-11-30, respondiendo una pregunta con opciones; eligió lo recomendado. Bajo el campo Usuario, el rechazo `reserved` dice **"Está reservado; elige otro."** **Descartado:** "Ese usuario es de la cuenta de sistema; elige otro." y reutilizar "Ya existe; elige otro.". La revisión de código lo marcó como texto sin decisión (su M1) porque no estaba anotado aquí.

### 28 a 39. Hallazgos de las revisiones independientes

Dos agentes distintos de quien construyó, sin su contexto, revisaron el 2026-11-30 los cambios sin confirmar: uno seguridad y otro código. Ninguno encontró críticos ni altos. Seguridad: cinco bajos. Código: tres medios y once bajos. Cada medio y bajo lo decidió David De Leon (DataDave-Dev) el 2026-11-30, respondiendo preguntas con opciones; en todos eligió lo recomendado.

| N.º | Hallazgo | Decisión |
|---|---|---|
| 28 | Medio (código M2, seguridad L5): `--reset-system-password` seguido de otro argumento hacía que la configuración se tragara ese otro. | **Corregido:** `Program.cs` aparta el argumento antes de configurar. Descartado: solo avisarlo en el README; dejarlo. |
| 29 | Medio (código M3): ninguna prueba automática arranca el servidor con el argumento. | **Se cubre con la tarea 7.3**, a mano; el change no cierra sin ella. Descartado: una prueba que lance el proceso real. |
| 30 | Bajo (seguridad L1): la línea de la contraseña salía en nivel Warning y se perdía con el registro en Error. | **Corregido:** sale en Critical. Descartado: escribirla además directo en la consola; dejarla en Warning. |
| 31 | Bajo (seguridad L2, código L10): la prueba de navegador guardaba la salida del servidor en `/tmp`, ruta fija y legible por otros. | **Corregido:** archivo dentro del repositorio, ignorado por git, creado solo para el dueño y borrado al leerlo. |
| 32 | Bajo (seguridad L3): la contraseña temporal no caduca. | **Límite conocido**, llevado a los pendientes del backlog 0.1. Descartado por ahora: aviso en cada arranque; caducidad. |
| 33 | Bajo (seguridad L4, código L2): la base no impedía dos cuentas con `is_system`. | **Corregido:** índice único parcial `uq_user_account__is_system`. Descartado: atar además el usuario con un `CHECK`; dejarlo. |
| 34 | Bajo (código L3): el rechazo `system_account` no tiene texto propio. | **El texto genérico es lo decidido:** la interfaz no ofrece acciones sobre `system`. Descartado: un texto propio. |
| 35 | Bajo (código L4): el alta inicial no ofrece salir, y ahora hay sesión. | **Queda sin Salir**, como dice la spec. Descartado: agregar el botón. |
| 36 | Bajo (código L5, L6, L7): prueba de componente que no probaba lo que decía, afirmación débil del arranque detenido y soporte de pruebas frágil. | **Corregidos los tres.** |
| 37 | Bajo (código L9): SQL de cierre de sesiones duplicado. | **Corregido:** usa `Sessions.CloseAllAsync`. |
| 38 | Bajo (código L11): los `ALTER ... DROP NOT NULL` corren en cada arranque. | **Queda como está.** Descartado: correrlos solo si hace falta. |
| 39 | Bajo (código L1, L8): artefactos del proceso atrasados y sangría sobrante. | **Corregidos** al anotar la evidencia; no pedían decisión. |

Dentro de lo ya aceptado, sin ser hallazgo, la revisión de seguridad recuerda: cualquiera en la red puede mantener bloqueada a `system` (decisión 9), y sin sesión se sabe que la instalación no tiene empresa (decisión 18).

### 40 a 47. Relectura independiente de los arreglos, y las comprobaciones a mano

Un tercer agente, distinto y sin contexto, leyó el 2026-11-30 solo los arreglos de las decisiones 28, 30, 31, 33, 36 y 37: los dio por correctos, sin críticos, altos ni medios, y dejó siete bajos. Los decidió David De Leon (DataDave-Dev) el 2026-11-30, respondiendo preguntas con opciones.

| N.º | Asunto | Decisión |
|---|---|---|
| 40 | Bajo: el argumento solo se reconoce exacto; `--reset-system-password=true` no restablecía y el servidor arrancaba sin avisar. | **Corregido:** un argumento que empieza igual y no es exacto detiene el arranque y dice cómo se escribe (`SystemAccount.IsResetAsked`). Descartado: dejarlo. |
| 41 | Bajos (tres) sobre el archivo de salida de la prueba de navegador: ruta sin comillas, permisos viejos si ya existía, y no se borraba si la primera prueba no corría. | **Corregidos los tres:** ruta relativa entre comillas, se borra antes de escribirlo y un cierre global de Playwright lo borra siempre. |
| 42 | Bajo: la orden de la prueba de navegador usa `umask` y `tee`; deja de correr en Windows. | **Aceptado y documentado** en el README: corre en Linux o macOS. Descartado: que Playwright capture la salida con un arranque propio. |
| 43 | Bajo, sin confirmar y anterior a los arreglos: en Windows la línea de la contraseña temporal podría quedar en el Visor de eventos. | **Al backlog 0.1, para el `0-5-1`.** |
| 44 | Bajo: el soporte de pruebas no revisaba la respuesta del alta inicial. | **Corregido.** |
| 45 | Nota: `new Sessions(...)` se construye solo para cerrar las sesiones al restablecer. | Sin hallazgo que decidir; es la forma que tomó la decisión 37. |
| 46 | Tarea 7.3, que pide una comprobación visible por una persona. | **Aceptada como evidencia la corrida por script del agente** (detalle en `tasks.md`). Cubre también el hallazgo medio de la decisión 29. Descartado: repetirla a mano. |
| 47 | Tarea 7.2, desde otro equipo o celular. | **Sin comprobar:** David De Leon no tiene hoy forma de hacerla. Queda pendiente y dicho así. |

### 48. El change se cierra con la tarea 7.2 pendiente

David De Leon (DataDave-Dev), 2026-11-30. El change se firma y pasa a pull request sin la comprobación desde otro equipo o celular (tarea 7.2): hoy no hay con qué hacerla. No se da por cumplida: el criterio 6 de `documents/proceso/calidad.md` queda **sin comprobar en esa parte**, la tarea queda sin marcar y se lleva a los pendientes del backlog 0.1 para hacerla en cuanto haya un segundo equipo. Lo que sí respalda ese recorrido: la prueba de navegador lo hace completo en la máquina del servidor, y `FirstStartTests` lo hace con peticiones que vienen de otra dirección de la red.

### 49. Dos escenarios conservan el título que tenían en el 0-2-1

David De Leon (DataDave-Dev), 2026-11-30, respondiendo una pregunta con opciones; eligió lo recomendado. `openspec archive` no deja que un requisito modificado pierda escenarios por nombre. Por eso "Entrar antes del alta inicial con otro usuario" vuelve a llamarse **"Intentar entrar antes del alta inicial"** y "Única persona administradora" pasa a **"Último administrador"**; su contenido es el de este change. **Descartado:** archivar sin tocar specs y editarlas a mano; no archivar.

Además, al preparar la 7.3 se vio algo que no es de este change: una base creada por el estado de `main` (un 0-2-1 a medias, sin `given_name`) hace fallar el arranque en la estructura. Es el límite ya conocido de que no hay migraciones entre ramas; el estado final del 0-2-1 (commit `7dd2092`) sí se actualiza bien, que es lo que comprueba la 7.3.

## Risks / Trade-offs

- **La contraseña temporal queda escrita en el registro.** → Es temporal y deja de servir al primer cambio; el registro ya exigía acceso al servidor para el código de instalación.
- **Una instalación existente recibe al actualizar una cuenta administradora con contraseña en el registro, sin que nadie la pida.** → Queda dicho en el README y en las notas del change; quien tenga acceso al registro ya tenía acceso al servidor.
- **Quien puede reiniciar el servidor con argumentos toma la instalación.** → Ya podía: tiene la base de datos. Se registra cada restablecimiento.
- **`system` bloqueada quince minutos a propósito, sin desbloqueo desde Usuarios.** → Aceptado en la decisión 9. El restablecimiento desde el servidor también quita el bloqueo (decisión 16).
- **Cambian pruebas ya escritas del 0-2-1** (alta inicial, primer arranque, usuarios, navegador). → Primera sección de tareas después de las decisiones: `TestSupport` aprende el camino nuevo antes de tocar nada más.
- **Este change no se puede archivar antes que el 0-2-1.** → Dicho en `proposal.md`.

## Migration Plan

1. Al arrancar, el generador de estructura agrega la marca de cuenta de sistema y vuelve opcionales las dos columnas de nombre, con una restricción que las sigue exigiendo a las cuentas de persona.
2. Si hay una cuenta de persona con el usuario `system`, el servidor se detiene (decisión 12).
3. Si falta la cuenta de sistema, se crea y su contraseña temporal se escribe en consola y registro.
4. Una instalación con empresa sigue igual para sus cuentas; una sin empresa muestra la entrada en lugar del alta inicial.

Vuelta atrás: una versión anterior del servidor sobre una base ya migrada vería una cuenta más con nombre vacío; no está previsto volver atrás sin restaurar la base. **Supuesto, sin verificar.**

## Open Questions

Ninguna. Las diez que había se respondieron el 2026-11-30 y quedaron como decisiones 13 a 22; lo que apareció después, como 24 a 49.
