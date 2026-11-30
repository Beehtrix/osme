# Trazabilidad escenario → prueba · cuenta de sistema

Fecha: 2026-11-30 · Hecha por quien construyó; la revisión de código independiente de esa fecha la contrasta con las pruebas (tarea 8.4) · Pide: [proceso de calidad](../../../documents/proceso/calidad.md), criterio 4

De los 41 escenarios de las 2 specs, los 41 quedan cubiertos y ninguno sin prueba.

## Criterio aplicado

- **Cubierto**: cada cláusula del THEN la afirma una prueba que ejerce el WHEN en la capa de esa cláusula (servidor o interfaz). Un escenario que mezcla capas puede cubrirse con dos pruebas, y se listan ambas.
- Las pruebas de navegador (`e2e/*.spec.ts`) se citan como apoyo; ningún "cubierto" depende solo de ellas.

Rutas: servidor en `tests/Osme.Tests/`, componentes en `src/web/src/`, navegador en `src/web/e2e/`.

## primer-arranque

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Una instalación vacía pide crear la empresa y su administrador | Primer arranque | `FirstStartTests.cs::A_new_installation_says_nobody_is_signed_in_and_nothing_else_from_any_machine`; `access.test.tsx › on an installation without company whoever has no session sees the sign-in, with no company to name` | cubierto |
| Una instalación vacía pide crear la empresa y su administrador | La cuenta de sistema llega al alta inicial | `FirstStartTests.cs::System_gets_in_with_the_password_of_the_log_changes_it_and_is_left_before_the_initial_setup`; `access.test.tsx › the system account with the temporary password changes it first, and then comes the initial setup`; `access.test.tsx › the system account, inside without a company, sees the initial setup and nothing else, and no code is asked`; apoyo: `e2e/access.spec.ts` | cubierto |
| Una instalación vacía pide crear la empresa y su administrador | Alta inicial completa | `FirstStartTests.cs::A_complete_setup_creates_company_and_administrator_and_system_stays_inside_with_its_session`; `access.test.tsx › a complete setup creates the company and leaves the system account inside, named as such` | cubierto |
| Una instalación vacía pide crear la empresa y su administrador | Contraseña que no cumple las reglas | `FirstStartTests.cs::A_password_outside_the_rules_is_refused_pointing_at_it_and_nothing_is_created`; `InitialSetupTests.cs::A_password_that_breaks_the_rules_is_refused_naming_each_rule_and_nothing_is_created` | cubierto |
| Una instalación vacía pide crear la empresa y su administrador | Usuario reservado para el administrador | `FirstStartTests.cs::The_reserved_username_is_refused_for_the_administrator_and_nothing_is_created`; `InitialSetupTests.cs::Names_and_username_outside_the_rules_are_refused_naming_the_field` (`system`, ` System `); `access.test.tsx › the reserved username is said under the field, back on its step` | cubierto |
| Nada más funciona hasta completar el alta inicial | Consultar documentos antes del alta inicial | `FirstStartTests.cs::Before_the_setup_nothing_else_answers_with_a_session_or_without_and_no_data_comes_back` (cuerpo exacto, con sesión de `system` y sin ella) | cubierto |
| Nada más funciona hasta completar el alta inicial | Entrar antes del alta inicial con la cuenta de sistema | `FirstStartTests.cs::System_gets_in_with_the_password_of_the_log_changes_it_and_is_left_before_the_initial_setup`; `FirstStartTests.cs::Before_the_setup_system_can_leave_and_come_back` | cubierto |
| Nada más funciona hasta completar el alta inicial | Entrar antes del alta inicial con otro usuario | `FirstStartTests.cs::Before_the_setup_any_other_username_is_refused_like_a_wrong_password` | cubierto |
| Nada más funciona hasta completar el alta inicial | Estado sin sesión antes del alta inicial | `FirstStartTests.cs::A_new_installation_says_nobody_is_signed_in_and_nothing_else_from_any_machine` (cuerpo exacto) | cubierto |
| El alta inicial ocurre una sola vez | Segundo intento de alta inicial | `FirstStartTests.cs::A_second_setup_by_system_is_refused_and_changes_nothing`; `FirstStartTests.cs::Once_set_up_the_setup_asks_for_a_session_first_and_then_for_the_system_account`; `InitialSetupTests.cs::A_second_setup_is_refused_and_changes_nothing` | cubierto |
| El alta inicial ocurre una sola vez | Dos altas iniciales al mismo tiempo | `FirstStartTests.cs::Two_setups_at_once_by_system_leave_one_company_and_one_person`; `InitialSetupTests.cs::Two_setups_at_the_same_time_leave_one_company_and_one_administrator` | cubierto |
| El alta inicial ocurre una sola vez | Alta inicial sin sesión | `FirstStartTests.cs::Without_a_session_the_setup_is_refused_from_any_machine_and_nothing_is_created` | cubierto |
| El alta inicial ocurre una sola vez | Alta inicial con la contraseña temporal sin cambiar | `FirstStartTests.cs::System_gets_in_with_the_password_of_the_log_changes_it_and_is_left_before_the_initial_setup` (`password_change_required`, nada creado) | cubierto |

El requisito retirado, "Desde otra máquina, el alta inicial pide el código de instalación", no deja pruebas: las suyas se quitaron con el código (tarea 3.3).

## sesion-y-cuentas

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| La instalación siempre tiene una cuenta de sistema | Instalación nueva | `SystemAccountTests.cs::On_a_new_installation_the_start_creates_system_as_administrator_and_no_other_account` | cubierto |
| La instalación siempre tiene una cuenta de sistema | Instalación que ya tenía empresa | `SystemAccountTests.cs::On_an_installation_that_already_had_a_company_the_start_adds_system_and_changes_nothing_else`; `SystemAccountTests.cs::The_structure_gains_the_mark_keeps_the_accounts_and_still_asks_a_person_for_their_surname` (base del 0-2-1) | cubierto |
| La instalación siempre tiene una cuenta de sistema | Segundo arranque | `SystemAccountTests.cs::A_second_start_leaves_one_system_account_with_the_same_password_and_writes_none`; `FirstStartTests.cs::The_start_writes_the_temporary_password_once_and_a_restart_writes_none` | cubierto |
| La instalación siempre tiene una cuenta de sistema | Cómo se muestra | `access.test.tsx › a complete setup creates the company and leaves the system account inside, named as such`; `admin.test.tsx › the screen of the system account shows it and offers nothing to do`; apoyo: `e2e/access.spec.ts` | cubierto |
| La contraseña de la cuenta de sistema nace generada y temporal | Entrar con la contraseña del registro | `FirstStartTests.cs::System_gets_in_with_the_password_of_the_log_changes_it_and_is_left_before_the_initial_setup`; `access.test.tsx › the system account with the temporary password changes it first, and then comes the initial setup`; forma de la contraseña: `SystemAccountTests.cs::The_generated_password_is_four_groups_of_five_without_the_characters_that_look_alike`, `::Two_generated_passwords_differ` | cubierto |
| La contraseña de la cuenta de sistema nace generada y temporal | La contraseña no sale por la API | `FirstStartTests.cs::A_new_installation_says_nobody_is_signed_in_and_nothing_else_from_any_machine`; `FirstStartTests.cs::System_gets_in_with_the_password_of_the_log_changes_it_and_is_left_before_the_initial_setup`; `UsersApiTests.cs::The_list_brings_every_account_and_nothing_of_any_password` | cubierto |
| La contraseña de la cuenta de sistema nace generada y temporal | No se vuelve a escribir | `FirstStartTests.cs::The_start_writes_the_temporary_password_once_and_a_restart_writes_none`; `SystemAccountTests.cs::The_password_is_written_once_in_a_single_line_and_the_events_carry_the_access_prefix`; `UsersApiTests.cs::Entries_locks_exits_and_changes_to_accounts_roles_and_settings_are_logged_without_secrets` | cubierto |
| La contraseña de la cuenta de sistema se restablece desde el servidor | Restablecer | `SystemAccountTests.cs::A_reset_gives_a_new_temporary_password_ends_the_sessions_and_lifts_the_lock`; `SystemAccountTests.cs::A_reset_on_the_first_start_writes_one_password_only` | cubierto en el núcleo. Que el argumento `--reset-system-password` llegue a esa función es una línea de `Program.cs` que el servidor en memoria de las pruebas no puede ejercer: la comprueba una persona en la tarea 7.3 |
| La contraseña de la cuenta de sistema se restablece desde el servidor | Arranque normal | `SystemAccountTests.cs::A_second_start_leaves_one_system_account_with_the_same_password_and_writes_none`; `FirstStartTests.cs::The_start_writes_the_temporary_password_once_and_a_restart_writes_none` | cubierto |
| La contraseña de la cuenta de sistema se restablece desde el servidor | Entrar tras restablecer | `UsersApiTests.cs::After_a_reset_from_the_server_system_gets_in_only_to_change_its_password_and_the_rest_is_as_it_was`; `SystemAccountTests.cs::A_reset_leaves_the_company_the_other_accounts_and_the_roles_as_they_were` | cubierto |
| La cuenta de sistema no se modifica desde Usuarios | Renglón de la cuenta de sistema | `UsersApiTests.cs::The_system_account_is_listed_marked_as_such_and_without_a_name_of_a_person`; `admin.test.tsx › the row of the system account carries its name and its legend, and no action` | cubierto |
| La cuenta de sistema no se modifica desde Usuarios | Intentar desactivarla | `UsersApiTests.cs::Nobody_changes_the_system_account_from_the_users_screen_not_even_itself` (`{"is_active":false}`) | cubierto |
| La cuenta de sistema no se modifica desde Usuarios | Intentar ponerle contraseña temporal o quitarle el rol | `UsersApiTests.cs::Nobody_changes_the_system_account_from_the_users_screen_not_even_itself` (`{"password":…}`, `{"roles":[]}`) | cubierto |
| La cuenta de sistema no se modifica desde Usuarios | Cinco fallos sobre la cuenta de sistema | `SystemAccountTests.cs::Five_failures_lock_system_for_fifteen_minutes_like_any_other_account` (reloj inyectado) | cubierto |
| La cuenta de sistema no se modifica desde Usuarios | Intentar desbloquearla | `UsersApiTests.cs::Nobody_changes_the_system_account_from_the_users_screen_not_even_itself` (`{"unlock":true}`, con la cuenta bloqueada) | cubierto |
| La cuenta de sistema no se modifica desde Usuarios | Quien no tiene la vista Usuarios | `UsersApiTests.cs::Without_the_Users_view_nothing_of_accounts_answers_and_nothing_changes` (cuerpo exacto, sin datos) | cubierto |
| El usuario de la cuenta de sistema está reservado | Crear una cuenta con el usuario reservado | `UsersApiTests.cs::An_account_with_the_reserved_username_is_refused_pointing_at_it_and_none_is_created` | cubierto |
| El usuario de la cuenta de sistema está reservado | Instalación con una persona llamada system | `SystemAccountTests.cs::With_a_person_called_system_the_start_stops_says_so_and_touches_nothing`; `FirstStartTests.cs::With_a_person_called_system_the_server_does_not_start` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Desactivar desde la lista | `admin.test.tsx › deactivating from the list asks in the same row, and cancelling sends nothing` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Cancelar la confirmación | `admin.test.tsx › deactivating from the list asks in the same row, and cancelling sends nothing` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Contraseña temporal desde la lista | `admin.test.tsx › the temporary password of the menu leads to the account with its form open; the list asks for no password` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Cuenta propia | `admin.test.tsx › each row offers to edit and a menu with what fits its state; the own account offers nothing` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Cuenta de sistema | `admin.test.tsx › the row of the system account carries its name and its legend, and no action`; apoyo: `e2e/access.spec.ts` | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Desactivar a quien tiene sesión abierta | `UsersApiTests.cs::Deactivating_an_account_ends_its_sessions_refuses_its_sign_in_and_keeps_what_it_created`; `SessionApiTests.cs::Deactivating_an_account_ends_what_its_open_session_can_do` | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Lo creado por la cuenta se conserva | `UsersApiTests.cs::Deactivating_an_account_ends_its_sessions_refuses_its_sign_in_and_keeps_what_it_created` | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Reactivar | `UsersApiTests.cs::A_reactivated_account_gets_in_again_with_its_same_roles_and_password` | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Desactivarse a sí mismo | `UsersApiTests.cs::Nobody_changes_their_own_account_from_the_users_screen_even_with_other_administrators` (`{"is_active":false}`) | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Única persona administradora | `UsersApiTests.cs::The_only_person_who_is_administrator_can_be_deactivated_or_lose_the_role_and_system_stays`; `admin.test.tsx › the only person who is administrator can be deactivated: the system account stays` | cubierto |

Además, sin escenario propio pero dicho en el requisito: "la cuenta de sistema SHALL poder cambiar su propia contraseña presentando la actual" → `UsersApiTests.cs::System_changes_its_own_password_presenting_the_current_one`.
