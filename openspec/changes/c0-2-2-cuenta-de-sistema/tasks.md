# Tareas · cuenta de sistema

Ordenadas por dependencia real: lo pendiente de autorizar → tabla y creación al arrancar → entrada y alta inicial → cuentas → restablecimiento → interfaz → punta a punta → cierre. Pruebas primero; todo lo que toca la base se prueba contra Postgres real. Cada tarea se cierra con un comando o una comprobación visible, y la evidencia se anota aquí con fecha.

## 1. Pendientes de autorizar

- [x] 1.1 Resolver con un desarrollador las diez preguntas de "Open Questions" de `design.md`. Cierra: la sección queda vacía y cada respuesta anotada como decisión, con quién y fecha.
  - 2026-11-30: David De Leon (DataDave-Dev) respondió las diez; quedaron como decisiones 13 a 22 de `design.md`, y la rama como decisión 23. "Open Questions" dice "Ninguna".
- [x] 1.2 Confirmar que `c0-2-1-entrar-al-sistema` está firmado y archivado, o que un desarrollador autoriza empezar el código antes. Cierra: `openspec list --specs` muestra `primer-arranque` y `sesion-y-cuentas`, o la autorización queda anotada aquí con nombre y fecha.
  - 2026-11-30: `c0-2-1-entrar-al-sistema` archivado (`archive/2026-11-30-c0-2-1-entrar-al-sistema`); `openspec list --specs` muestra `primer-arranque` (4 requisitos) y `sesion-y-cuentas` (14).

## 2. La cuenta de sistema existe al arrancar

- [x] 2.1 Estructura: marca de cuenta de sistema en `core.user_account`, y `given_name` y `first_surname` opcionales solo para ella, sobre una base nueva y sobre una ya creada por el 0-2-1. Actualizar `documents/arquitectura/base-de-datos.md`. Cierra: prueba contra Postgres real que arranca sobre una base vacía y sobre una del 0-2-1 con cuentas, encuentra la marca, conserva las cuentas y rechaza una cuenta de persona sin apellido paterno.
  - 2026-11-30: `SystemAccountTests.The_structure_gains_the_mark_keeps_the_accounts_and_still_asks_a_person_for_their_surname` (base vacía y base con la estructura del 0-2-1) y `CoreSchemaTests` pasan; `base-de-datos.md` tiene la sección "La cuenta de sistema en `core.user_account`". Además, por la decisión 33, `The_database_keeps_a_second_system_account_out`.
- [x] 2.2 Generador de la contraseña temporal con la forma autorizada en 1.1. Cierra: pruebas unitarias de forma, de que cumple las reglas de contraseña, de que no trae caracteres que se confunden y de que dos generadas difieren.
  - 2026-11-30: `SystemAccountTests.The_generated_password_is_four_groups_of_five_without_the_characters_that_look_alike` (200 generadas) y `Two_generated_passwords_differ` pasan.
- [x] 2.3 Creación al arrancar: si falta, crea `system` con el rol de administrador y contraseña temporal, y la escribe una vez en consola y registro; si existe, no hace nada. Cierra: pruebas contra Postgres real de "Instalación nueva", "Instalación que ya tenía empresa", "Segundo arranque" y "No se vuelve a escribir".
  - 2026-11-30: `SystemAccountTests`: `On_a_new_installation…`, `On_an_installation_that_already_had_a_company…`, `A_second_start…` y `The_password_is_written_once…` pasan. La creación corre en un paso propio tras el esquema (ver contexto de `design.md`).
- [x] 2.4 Usuario reservado al arrancar: con una cuenta de persona llamada `system`, el servidor se detiene y lo dice en el registro sin tocarla. Cierra: prueba contra Postgres real de "Instalación con una persona llamada system".
  - 2026-11-30: `SystemAccountTests.With_a_person_called_system_the_start_stops_says_so_and_touches_nothing` y `FirstStartTests.With_a_person_called_system_the_server_does_not_start` pasan.
- [x] 2.5 `TestSupport` aprende el camino nuevo: obtiene la contraseña temporal, entra como `system`, la cambia y hace el alta inicial. Cierra: `OsmeApp.AdministratorAsync` sigue entregando un administrador y las pruebas que no tocan el primer arranque vuelven a pasar.
  - 2026-11-30: `OsmeApp.SystemAsync` y `AdministratorAsync` recorren el camino nuevo; la suite completa pasa (496).

## 3. Entrada y alta inicial

- [x] 3.1 Sin empresa responden entrar, salir, cambiar la contraseña propia y el estado; lo demás sigue respondiendo que falta el alta inicial. Cierra: pruebas de integración, una por escenario de "Nada más funciona hasta completar el alta inicial".
  - 2026-11-30: `FirstStartTests`: `Before_the_setup_nothing_else_answers…` (7 rutas, con sesión y sin ella), `Before_the_setup_any_other_username…`, `Before_the_setup_system_can_leave_and_come_back`, `A_new_installation_says_nobody_is_signed_in…` pasan.
- [x] 3.2 `POST /api/setup` exige sesión de `system` con contraseña propia; sigue creando empresa y cuenta personal juntas o ninguna; rechaza el usuario reservado; `system` conserva su sesión. Cierra: pruebas de integración, una por escenario de "Una instalación vacía pide crear la empresa y su administrador" y de "El alta inicial ocurre una sola vez".
  - 2026-11-30: `FirstStartTests`: `A_complete_setup…`, `A_password_outside_the_rules…`, `The_reserved_username…`, `Without_a_session…`, `A_second_setup_by_system…`, `Once_set_up…`, `Two_setups_at_once…` pasan; `InitialSetupTests` pasa con la autoría en `system`.
- [x] 3.3 Retirar el código de instalación: generación, comparación, bloqueo a los cinco intentos, distinción de la máquina del servidor, `codeRequired` y sus dos códigos de rechazo. Cierra: `FirstStartTests` reescrita pasa; una búsqueda del código de instalación en `src/` no encuentra nada.
  - 2026-11-30: `InstallationCode.cs` borrado; `grep -rni "installation code\|código de instalación\|codeRequired\|invalid_code\|code_attempts" src tests` (sin `node_modules` ni lo generado) no encuentra nada; `FirstStartTests` reescrita pasa.

## 4. Cuentas

- [x] 4.1 La cuenta de sistema en `GET /api/users`, señalada y sin nombre de persona; crear una cuenta con el usuario reservado se rechaza. Cierra: pruebas de integración de "Renglón de la cuenta de sistema", "Quien no tiene la vista Usuarios", "La contraseña no sale por la API" y "Crear una cuenta con el usuario reservado".
  - 2026-11-30: `UsersApiTests`: `The_system_account_is_listed_marked_as_such…`, `The_list_brings_every_account_and_nothing_of_any_password`, `Without_the_Users_view…`, `An_account_with_the_reserved_username…` pasan.
- [x] 4.2 El servidor rechaza sobre `system` cambiar roles, desactivar, poner contraseña temporal y desbloquear. Cierra: pruebas de integración, una por operación, que lo intentan y encuentran la cuenta igual.
  - 2026-11-30: `UsersApiTests.Nobody_changes_the_system_account_from_the_users_screen_not_even_itself` (cuatro operaciones, tres cuentas que lo intentan) pasa.
- [x] 4.3 El freno de cinco fallos aplica a `system`. Cierra: prueba contra Postgres real con reloj inyectado de "Cinco fallos sobre la cuenta de sistema".
  - 2026-11-30: `SystemAccountTests.Five_failures_lock_system_for_fifteen_minutes_like_any_other_account` pasa.
- [x] 4.4 Retirar la regla del último administrador y su rechazo `last_administrator`. Cierra: prueba de integración de "Única persona administradora"; las de cuenta propia siguen pasando.
  - 2026-11-30: `UsersApiTests.The_only_person_who_is_administrator_can_be_deactivated_or_lose_the_role_and_system_stays` pasa; `Nobody_changes_their_own_account…` sigue pasando; `last_administrator` ya no existe en `src/` ni `tests/`.

## 5. Restablecimiento desde el servidor

- [x] 5.1 Argumento de arranque que genera una temporal nueva para `system`, la escribe en consola y registro, cierra sus sesiones y sigue arrancando. Cierra: pruebas contra Postgres real de "Restablecer", "Arranque normal" y "Entrar tras restablecer".
  - 2026-11-30: `SystemAccountTests`: `A_reset_gives_a_new_temporary_password…`, `A_reset_on_the_first_start…`, `A_reset_leaves_the_company…`, `A_second_start…`; `UsersApiTests.After_a_reset_from_the_server…` pasan. El arranque real con el argumento lo comprueba la tarea 7.3.
- [x] 5.2 Eventos de acceso de la creación, del restablecimiento y del arranque detenido, sin contraseña salvo en la línea que la entrega. Cierra: prueba de integración que revisa el registro y encuentra la contraseña en una sola línea.
  - 2026-11-30: `SystemAccountTests.The_password_is_written_once_in_a_single_line_and_the_events_carry_the_access_prefix` y `UsersApiTests.Entries_locks_exits…` (la contraseña en una sola línea del registro del servidor real) pasan.
- [x] 5.3 README: primer arranque (dónde leer la contraseña temporal, entrar como `system`, alta inicial), qué pasa al actualizar una instalación existente y cómo restablecer. Cierra: los comandos del README corren tal como están escritos.
  - 2026-11-30: README escrito (entrar con `system`, alta inicial, actualizar una instalación existente, restablecer).
  - 2026-11-30: `dotnet run --project src/Host -- --reset-system-password` corrido tal como está escrito, sobre una base desechable: arrancó por HTTPS y escribió una contraseña temporal, sin errores. Los demás pasos del README son los que recorre la tarea 7.3.

## 6. Interfaz

- [x] 6.1 Alta inicial sin campo de código, mostrada a `system` tras cambiar su contraseña; en una instalación sin empresa quien no tiene sesión ve la entrada. Cierra: pruebas de componente por estado en `access.test.tsx`, y ninguna mención al código en `messages.ts`.
  - 2026-11-30: `access.test.tsx`: "the system account, inside without a company, sees the initial setup…", "on an installation without company whoever has no session sees the sign-in…", "the system account with the temporary password changes it first…" pasan; `messages.ts` no menciona el código.
- [x] 6.2 Nombre de la cuenta de sistema desde `messages.ts` donde se muestra una cuenta (encabezado, lista, pantalla de cuenta). Cierra: prueba de componente que entra como `system` y lee el texto.
  - 2026-11-30: `access.test.tsx › a complete setup creates the company and leaves the system account inside, named as such` pasa.
- [x] 6.3 Lista de Usuarios: renglón de la cuenta de sistema con su leyenda y sin acciones; se retira lo que la interfaz hacía por la regla del último administrador. Cierra: pruebas de componente en `admin.test.tsx` de "Cuenta de sistema" y de desactivar a la única persona administradora.
  - 2026-11-30: `admin.test.tsx`: "the row of the system account carries its name and its legend, and no action", "the screen of the system account shows it and offers nothing to do", "the only person who is administrator can be deactivated…" pasan.

## 7. De punta a punta

- [x] 7.1 Prueba de navegador sobre una base vacía: leer la contraseña temporal del servidor → entrar como `system` → cambiarla → alta inicial → salir → entrar con la cuenta personal → ver `system` en Usuarios sin acciones. Adaptar las pruebas de navegador existentes. Cierra: `pnpm e2e` pasa contra el servidor y Postgres reales, por HTTPS.
  - 2026-11-30: `PLAYWRIGHT_CHROMIUM=/usr/bin/chromium pnpm --dir src/web e2e` contra el servidor y Postgres reales, por HTTPS: 5 passed (28.6s), corrida después de los arreglos de la revisión.
- [ ] 7.2 Sobre una base vacía, desde otro equipo o celular de la red local: entrar como `system` con la contraseña del registro, cambiarla, completar el alta inicial y entrar con la cuenta personal. Cierra: comprobación visible por una persona, anotada aquí con fecha.
  - 2026-11-30: **Sin comprobar.** David De Leon (DataDave-Dev) no tiene hoy forma de hacerla (decisión 47). Lo más cercano que sí corrió: la prueba de navegador (7.1) hace ese mismo recorrido desde un navegador en la máquina del servidor, y `FirstStartTests` lo hace con peticiones que vienen de otra dirección de la red.
  - 2026-11-30: **Pendiente, por decisión de David De Leon (DataDave-Dev)** (decisión 48): el change se cierra sin ella y queda en los pendientes del backlog 0.1. No se marca hasta que una persona la haga.
- [x] 7.3 Sobre una base con empresa creada por el 0-2-1: arrancar, ver la contraseña en el registro, entrar como `system`; después restablecer con el argumento y volver a entrar. Cierra: comprobación visible por una persona, anotada aquí con fecha.
  - 2026-11-30: corrida por el agente con un script, sobre una base desechable creada por el servidor del 0-2-1 (commit `7dd2092`), con peticiones reales por HTTPS. Resultado: el alta del 0-2-1 respondió 201; el servidor del 0-2-2 arrancó sobre esa base y escribió la contraseña temporal en una sola línea, nivel `crit`; `system` entró con ella (200, `mustChangePassword` verdadero, empresa "Acme") y la cambió (200); la lista de usuarios trae `admin` y `system`; `admin` siguió entrando (200). Reinicio sin argumento: ninguna contraseña en la salida y `system` entra con la suya (200). Arranque con `--reset-system-password --Osme:Port=5098`: escuchó en 5098, una contraseña nueva y distinta, evento de restablecimiento, la sesión abierta respondió 401, la contraseña anterior 401, la nueva 200 con `mustChangePassword` verdadero, `admin` 200. **Aceptada como evidencia por David De Leon (DataDave-Dev) el 2026-11-30** (decisión 46), aunque no la miró una persona.
- [x] 7.4 Anotar en `design.md` qué supuestos quedaron verificados y cuáles cambiaron. Cierra: la sección de contexto ya no dice que nada está verificado.
  - 2026-11-30: contexto de `design.md` reescrito: qué quedó verificado, qué supuesto cambió y qué falta.

## 8. Cierre de calidad

Lo que pide `documents/proceso/calidad.md` (decisión 0028).

- [x] 8.1 Criterios 1 a 3: compila sin advertencias, todas las pruebas pasan, lint limpio. Cierra: salida de `dotnet build`, `dotnet test`, `pnpm build`, `pnpm test`, `pnpm lint` y `pnpm e2e` anotada con fecha.
  - 2026-11-30: `dotnet build`: 0 advertencias, 0 errores. `dotnet test`: 496 de 496. `pnpm build`: correcto. `pnpm test`: 135 de 135 en 8 archivos. `pnpm lint`: sin hallazgos. `pnpm e2e`: 5 de 5. Todo corrido después de los arreglos de la revisión.
  - 2026-11-30: repetido tras la segunda ronda de arreglos (decisiones 40, 41 y 44): `dotnet build` 0 advertencias y 0 errores; `dotnet test` 504 de 504; `pnpm build` correcto; `pnpm test` 135 de 135; `pnpm lint` sin hallazgos; `pnpm e2e` 5 de 5 (28.9s).
- [x] 8.2 Criterio 4: trazabilidad de cada escenario de `specs/` a su prueba. Cierra: `trazabilidad.md` del change sin escenarios sin prueba.
  - 2026-11-30: `trazabilidad.md`: 41 escenarios, 41 cubiertos. La revisión de código independiente la contrastó: ninguno sin prueba; "Restablecer" depende además de la tarea 7.3.
- [x] 8.3 Criterios 5 y 7: ningún pendiente de autorizar y reglas de arquitectura verificadas. Cierra: "Open Questions" vacía y revisión anotada.
  - 2026-11-30: "Open Questions" dice "Ninguna". Reglas de arquitectura: ninguna tabla ni código de otro paquete tocados; SQL con parámetros; textos visibles solo en `messages.ts` y decididos (decisiones 20 y 27); nada de un país.
  - 2026-11-30: criterios 5 y 7 cumplidos: "Open Questions" dice "Ninguna" y cada punto escrito por un agente tiene decisión (1 a 48); reglas de arquitectura revisadas. La tarea 7.2 no es de estos criterios sino del 6 (comprobación manual), que queda **sin comprobar en esa parte** (decisión 48).
- [x] 8.4 Criterios 8 y 9: revisión de seguridad y de código por un agente distinto, sin el contexto de quien construyó. Cierra: informe sin críticos ni altos; cada medio y bajo decidido por un desarrollador.
  - 2026-11-30: revisión de seguridad y revisión de código, cada una por un agente distinto y sin el contexto de quien construyó: ningún crítico ni alto. Cinco bajos de seguridad, tres medios y once bajos de código, cada uno decidido por David De Leon (DataDave-Dev): decisiones 27 a 39 de `design.md`.
  - 2026-11-30: un tercer agente independiente releyó los arreglos: correctos, sin críticos, altos ni medios; siete bajos, decididos por David De Leon (decisiones 40 a 45). Los arreglos de esa segunda ronda (decisiones 40, 41 y 44) son chicos y los cubren pruebas; no los releyó otro agente.
- [x] 8.5 Firma del cierre por un desarrollador, con nombre y fecha.
  - 2026-11-30: **Pendiente:** firma de un desarrollador.
  - 2026-11-30: **Firmado por David De Leon (DataDave-Dev), 2026-11-30.** Lo que se firma: criterios 1 a 5 y 7 a 9 cumplidos con evidencia; criterio 6 cumplido para la tarea 7.3 (corrida por el agente, aceptada por decisión 46) y **sin comprobar** para la 7.2 (decisión 48).

## Workflow follow-up

- Archivar `c0-2-1-entrar-al-sistema` antes que este change. Hecho el 2026-11-30.
- Archivar este change cuando el cierre esté firmado. Archivado el 2026-11-30 con la tarea 7.2 sin marcar (decisión 48).
