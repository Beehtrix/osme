# Trazabilidad escenario → prueba · entrar al sistema

Fecha: 2026-11-28 · Hecha por un agente independiente, sin el contexto de quien construyó, leyendo las pruebas; no las ejecutó · Pide: [proceso de calidad](../../../documents/proceso/calidad.md), criterio 4

De los 122 escenarios de las 6 specs, 105 quedan cubiertos, 17 parciales y ninguno sin prueba. El veredicto dice que la prueba existe y afirma el THEN, no que pase. Se leyeron las pruebas del árbol de trabajo, que incluye cambios sin commit.

## Criterio aplicado

- **Cubierto**: cada cláusula del THEN la afirma una prueba que ejerce el WHEN en la capa de esa cláusula (servidor o interfaz). Un escenario que mezcla capas puede cubrirse con dos pruebas, y se listan ambas.
- **Parcial**: la prueba afirma los permisos que reporta la sesión cuando el THEN dice "ve", "se le ofrece" o "puede", o deja sin afirmar una parte del THEN.
- **Sin prueba**: no se encontró ninguna prueba que ejerza el WHEN.
- Las pruebas de navegador (`e2e/*.spec.ts`) se citan como apoyo. La tarea 10.1 sigue sin marcar en `tasks.md`, y ningún "cubierto" depende solo de ellas, salvo "Conexión sin cifrar", cuya única prueba es de navegador.

Rutas: servidor en `tests/Osme.Tests/`, componentes en `src/web/src/`, navegador en `src/web/e2e/`.

## sesion-y-cuentas

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Se entra con usuario y contraseña | Entrada correcta | `SessionApiTests.cs::The_right_username_and_password_get_in_and_the_answer_names_the_account_and_its_roles`; `access.test.tsx › the right username and password get into the application, from the keyboard`; `shell.test.tsx › an administrator gets every option, grouped by the module that brings it`; `shell.test.tsx › an account that only sees a document gets that option and is not offered to create` | parcial: ninguna prueba de interfaz que entre con usuario y contraseña afirma después el nombre de la cuenta en pantalla. El nombre y las opciones solo se afirman partiendo de una sesión ya abierta (`shell.test.tsx`) o en la respuesta del servidor. |
| Se entra con usuario y contraseña | Contraseña equivocada | `SessionApiTests.cs::A_wrong_password_an_unknown_user_and_a_deactivated_account_get_the_very_same_refusal`; `access.test.tsx › a refused sign-in says so without saying which was wrong, and can be tried again` | cubierto |
| Se entra con usuario y contraseña | Usuario que no existe | `SessionApiTests.cs::A_wrong_password_an_unknown_user_and_a_deactivated_account_get_the_very_same_refusal`; `SignInTests.cs::A_wrong_password_an_unknown_user_and_a_deactivated_account_get_the_same_refusal` | cubierto |
| Se entra con usuario y contraseña | Cuenta desactivada | `SessionApiTests.cs::A_wrong_password_an_unknown_user_and_a_deactivated_account_get_the_very_same_refusal`; `SignInTests.cs::A_wrong_password_an_unknown_user_and_a_deactivated_account_get_the_same_refusal` (cero sesiones) | cubierto |
| Los intentos fallidos repetidos frenan la cuenta | Quinto intento fallido | `SignInTests.cs::After_five_failures_in_a_row_even_the_right_password_is_refused`; `SessionApiTests.cs::Five_failures_in_a_row_stop_the_account_even_with_the_right_password` | cubierto |
| Los intentos fallidos repetidos frenan la cuenta | Pasado el tiempo de espera | `SignInTests.cs::Once_the_fifteen_minutes_pass_the_right_password_works`; `SessionApiTests.cs::Five_failures_in_a_row_stop_the_account_even_with_the_right_password` | cubierto |
| Los intentos fallidos repetidos frenan la cuenta | Desbloqueo desde la pantalla de usuarios | `UsersApiTests.cs::A_locked_account_shows_as_locked_and_unlocked_it_gets_in_at_once`; `admin.test.tsx › unlocking from the list takes one click and the row shows it` | cubierto |
| Los intentos fallidos repetidos frenan la cuenta | Intentos fallidos sin llegar a cinco | `SignInTests.cs::Four_failures_do_not_lock_and_a_success_starts_the_count_again` | cubierto |
| Se puede salir, y la sesión caduca sola | Salir | `shell.test.tsx › leaving goes to the sign-in screen`; `SessionApiTests.cs::Signing_out_ends_that_session_and_no_other`; `SessionApiTests.cs::The_old_token_does_not_work_after_signing_out_even_if_someone_kept_it` | cubierto (una prueba por capa) |
| Se puede salir, y la sesión caduca sola | Sesión sin uso | `SessionApiTests.cs::A_session_unused_for_twelve_hours_is_no_session`; `SessionsTests.cs::A_session_unused_for_twelve_hours_expires_and_its_row_goes_away`; `access.test.tsx › an answer of no session on any screen leads to the sign-in screen` | cubierto (una prueba por capa) |
| La instalación decide si una cuenta puede tener varias sesiones a la vez | De fábrica, dos equipos a la vez | `UsersApiTests.cs::Out_of_the_box_an_account_can_be_signed_in_on_two_devices`; `SessionsTests.cs::Out_of_the_box_an_account_can_be_signed_in_on_two_devices` | cubierto |
| La instalación decide si una cuenta puede tener varias sesiones a la vez | Una sola sesión | `UsersApiTests.cs::When_the_installation_allows_a_single_session_signing_in_elsewhere_ends_the_first_one_without_restarting`; `SessionsTests.cs::When_the_installation_allows_one_session_a_second_sign_in_closes_the_first` | cubierto |
| La instalación decide si una cuenta puede tener varias sesiones a la vez | Quien no tiene la vista intenta cambiar el ajuste | `UsersApiTests.cs::Without_the_Access_settings_view_the_setting_is_neither_read_nor_changed` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Desactivar desde la lista | `admin.test.tsx › deactivating from the list asks in the same row, and cancelling sends nothing` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Cancelar la confirmación | `admin.test.tsx › deactivating from the list asks in the same row, and cancelling sends nothing` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Contraseña temporal desde la lista | `admin.test.tsx › the temporary password of the menu leads to the account with its form open; the list asks for no password` | cubierto |
| La lista de usuarios ofrece las acciones de cada cuenta | Cuenta propia | `admin.test.tsx › each row offers to edit and a menu with what fits its state; the own account offers nothing` | parcial: afirma la leyenda "Tu cuenta" y que el renglón no tiene botones, pero "Editar" es un enlace y no se afirma que falte en el renglón propio. |
| La contraseña se evalúa mientras se escribe | Regla que se cumple al escribir | `access.test.tsx › the rules are marked as kept while the password is typed, before anything is sent` | cubierto |
| La contraseña se evalúa mientras se escribe | Regla rechazada que se corrige | `access.test.tsx › a rule the server rejected stays red until what is typed keeps it` | cubierto |
| La contraseña se evalúa mientras se escribe | Repetición que no coincide | `access.test.tsx › repeating the password says whether it matches as soon as something is typed` | cubierto |
| Las contraseñas cumplen reglas mínimas y no se pueden leer | Contraseña sin símbolo | `PasswordTests.cs::Each_broken_rule_is_named` (`"Abcdefgh1"`); `UsersApiTests.cs::What_breaks_the_rules_of_an_account_is_refused_naming_the_field_and_no_account_is_created` | cubierto |
| Las contraseñas cumplen reglas mínimas y no se pueden leer | Contraseña demasiado corta | `PasswordTests.cs::Each_broken_rule_is_named` (`"Abcde1!"`, 7 caracteres) | cubierto |
| Las contraseñas cumplen reglas mínimas y no se pueden leer | La contraseña no aparece en ninguna respuesta | `UsersApiTests.cs::The_list_brings_every_account_and_nothing_of_any_password`; `UsersApiTests.cs::Creating_or_changing_an_account_answers_nothing_of_the_password` | cubierto (no existe ruta de una sola cuenta; se revisan la lista y las respuestas de alta y cambio) |
| Quien tiene la vista Usuarios crea cuentas y les asigna roles | Crear una cuenta | `UsersApiTests.cs::An_account_is_created_with_its_roles_shows_up_in_the_list_and_gets_in_with_the_temporary_password` | cubierto |
| Quien tiene la vista Usuarios crea cuentas y les asigna roles | Usuario repetido | `UsersApiTests.cs::What_breaks_the_rules_of_an_account_is_refused_naming_the_field_and_no_account_is_created` (`"ADMIN"`, `" Admin "`) | cubierto |
| Quien tiene la vista Usuarios crea cuentas y les asigna roles | Usuario con caracteres no permitidos | `UsersApiTests.cs::What_breaks_the_rules_of_an_account_is_refused_naming_the_field_and_no_account_is_created` (`"m lopez"`, `"maría"`, `"ml"`) | cubierto |
| Quien tiene la vista Usuarios crea cuentas y les asigna roles | Cambiar roles | `UsersApiTests.cs::Changing_the_roles_of_an_account_holds_from_its_next_request` | cubierto |
| Quien tiene la vista Usuarios crea cuentas y les asigna roles | Cambiar los roles propios | `UsersApiTests.cs::Nobody_changes_their_own_account_from_the_users_screen_even_with_other_administrators` (`{"roles":[]}`) | cubierto (solo se ejerce quitarse los roles, no darse uno) |
| Quien tiene la vista Usuarios crea cuentas y les asigna roles | Cuenta sin roles | `shell.test.tsx › an account without roles gets in and is told it has nothing assigned`; `SessionApiTests.cs::An_account_without_roles_gets_in_and_is_told_it_has_none` | cubierto (el aviso se localiza por el fragmento "no tiene nada asignado" del mensaje único) |
| Quien tiene la vista Usuarios crea cuentas y les asigna roles | Quien no tiene la vista pide la lista de cuentas | `UsersApiTests.cs::Without_the_Users_view_nothing_of_accounts_answers_and_nothing_changes` (`GET`) | cubierto |
| Quien tiene la vista Usuarios crea cuentas y les asigna roles | Sin sesión | `UsersApiTests.cs::Without_a_session_nothing_of_accounts_nor_settings_answers` (`GET /api/users`) | parcial: afirma 401 y el código `unauthenticated`, no que el cuerpo venga sin datos. El cuerpo exacto solo se afirma para otras rutas, en `SessionApiTests.cs::Without_a_session_nothing_answers_and_no_data_comes_back`. |
| La cuenta se da de alta por pasos | Recorrer los pasos y crear | `admin.test.tsx › a new account is asked in four steps and created only when the review is confirmed`; `access.spec.ts › from an empty installation to a requester who only sees their own tickets` | cubierto (el recordatorio se afirma por el fragmento "Díctale a … su usuario, rsoto") |
| La cuenta se da de alta por pasos | Cuenta sin apellido materno | `UsersApiTests.cs::The_name_is_stored_in_its_parts_and_shown_whole_with_or_without_a_second_surname` | cubierto |
| La cuenta se da de alta por pasos | Cuenta sin apellido paterno | `UsersApiTests.cs::What_breaks_the_rules_of_an_account_is_refused_naming_the_field_and_no_account_is_created` (`"María| |"`); `admin.test.tsx › a rejected new account goes back to the step of what was rejected, with what was typed` | cubierto |
| La cuenta se da de alta por pasos | Volver a un paso anterior | `admin.test.tsx › a new account is asked in four steps and created only when the review is confirmed` | parcial: la prueba vuelve del paso de contraseña al de roles y comprueba el rol y la contraseña. Falta volver del paso de roles al de datos y afirmar que nombre y usuario siguen ahí. |
| La cuenta se da de alta por pasos | Abandonar a la mitad | `admin.test.tsx › leaving the new account halfway goes back to the list and creates nothing` | cubierto (se cancela en el paso de roles, con datos ya escritos; afirma la lista a la vista, el asistente fuera y ningún `POST /api/users`. Los demás pasos no se ejercen) |
| La cuenta se da de alta por pasos | El servidor rechaza al confirmar | `admin.test.tsx › a rejected new account goes back to the step of what was rejected, with what was typed` | cubierto |
| La contraseña que pone otra persona es temporal | Primera entrada con contraseña temporal | `access.test.tsx › with a temporary password the only screen is the one that changes it`; `SessionApiTests.cs::With_a_temporary_password_the_only_things_left_are_changing_it_and_leaving`; `UsersApiTests.cs::With_the_temporary_password_one_can_only_change_it_and_then_it_stops_working` | cubierto |
| La contraseña que pone otra persona es temporal | Cambio hecho | `UsersApiTests.cs::With_the_temporary_password_one_can_only_change_it_and_then_it_stops_working`; `SessionApiTests.cs::With_a_temporary_password_the_only_things_left_are_changing_it_and_leaving`; `access.test.tsx › changing a temporary password opens the application` | cubierto |
| La contraseña que pone otra persona es temporal | Restablecer una contraseña | `UsersApiTests.cs::A_new_temporary_password_ends_the_sessions_of_the_account_and_the_old_password_stops_working` | cubierto |
| La contraseña que pone otra persona es temporal | Cambiar la contraseña propia sin saber la actual | `SessionApiTests.cs::With_a_wrong_current_password_nothing_changes` | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Desactivar a quien tiene sesión abierta | `UsersApiTests.cs::Deactivating_an_account_ends_its_sessions_refuses_its_sign_in_and_keeps_what_it_created`; `SessionApiTests.cs::Deactivating_an_account_ends_what_its_open_session_can_do` (cuerpo exacto sin datos) | cubierto (entre las dos: la primera desactiva por la API, la segunda afirma el cuerpo completo) |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Lo creado por la cuenta se conserva | `UsersApiTests.cs::Deactivating_an_account_ends_its_sessions_refuses_its_sign_in_and_keeps_what_it_created` | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Reactivar | `UsersApiTests.cs::A_reactivated_account_gets_in_again_with_its_same_roles_and_password` | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Desactivarse a sí mismo | `UsersApiTests.cs::Nobody_changes_their_own_account_from_the_users_screen_even_with_other_administrators` (`{"is_active":false}`) | cubierto |
| Desactivar una cuenta le quita el acceso a todo de inmediato | Último administrador | `UsersApiTests.cs::The_last_active_administrator_can_neither_be_deactivated_nor_lose_the_role` | cubierto |
| El servidor atiende a la red local solo por conexión cifrada | Entrar desde otra máquina | `access.spec.ts › from an empty installation to a requester who only sees their own tickets`; `ticket.spec.ts` (entran por `https://localhost:5080`) | parcial: las pruebas de navegador entran por HTTPS real, pero desde la misma máquina. Nada prueba que el servidor atienda por la interfaz de red a otra máquina; la tarea 10.2 es manual y está sin marcar. |
| El servidor atiende a la red local solo por conexión cifrada | Conexión sin cifrar | `access.spec.ts › whoever asks without encryption gets no data` | cubierto (pide `/api/session` por `http://` al puerto del servidor real y afirma que la petición falla sin respuesta. Se hace desde la misma máquina y con una sola ruta, y es la única prueba: de navegador) |
| El servidor atiende a la red local solo por conexión cifrada | Reinicio del servidor | `InstallationCertificateTests.cs::A_second_start_keeps_the_same_certificate` | parcial: afirma, a nivel de clase, que un segundo arranque conserva la misma huella. No afirma que el servidor real sirva ese certificado tras reiniciar ni el comportamiento del navegador. |

## permisos-por-modulo

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Las vistas que se pueden conceder salen de los paquetes cargados | Catálogo con un módulo cargado | `RolesApiTests.cs::The_catalog_offers_the_views_of_the_core_and_each_document_of_the_loaded_packages_with_its_actions`; `admin.test.tsx › the permissions are drawn from the catalog, and marking create marks seeing the own ones` | parcial: el servidor entrega el catálogo completo (ticket con ver y dar de alta, y las tres vistas). En el editor solo se afirman las casillas de Usuarios y Roles; falta la de Ajustes de acceso. |
| Las vistas que se pueden conceder salen de los paquetes cargados | Un documento nuevo aparece sin tocar la interfaz | `PermissionCatalogTests.cs::A_new_document_shows_up_in_the_catalog_just_by_loading_its_package`; `admin.test.tsx › a document added to the catalog shows up in the editor without touching the interface` | cubierto |
| Las vistas que se pueden conceder salen de los paquetes cargados | Quien no tiene la vista pide el catálogo | `RolesApiTests.cs::Without_the_Roles_view_nothing_of_roles_answers_and_nothing_changes` | cubierto |
| Quien tiene la vista Roles crea y edita roles y decide qué vistas ve cada uno | Crear un rol a la medida | `DocumentAccessTests.cs::A_role_made_to_measure_lets_see_without_creating`; `TicketTests.cs::A_role_made_to_measure_that_only_sees_lists_the_tickets_and_cannot_raise_one`; `shell.test.tsx › an account that only sees a document gets that option and is not offered to create` | cubierto |
| Quien tiene la vista Roles crea y edita roles y decide qué vistas ve cada uno | Rol que mezcla módulos | `RolesApiTests.cs::A_role_made_to_measure_mixes_packages_and_views_and_its_account_gets_exactly_that` | parcial: afirma que el rol se guarda y los permisos que reporta la sesión de la cuenta. No pide como esa cuenta los documentos de ambos paquetes ni `/api/users`. |
| Quien tiene la vista Roles crea y edita roles y decide qué vistas ve cada uno | Editar un rol en uso | `DocumentAccessTests.cs::Taking_the_read_permission_from_a_role_hides_the_document_from_the_next_request` | cubierto |
| Quien tiene la vista Roles crea y edita roles y decide qué vistas ve cada uno | Nombre repetido | `RolesApiTests.cs::What_breaks_the_rules_of_a_role_is_refused_naming_the_field_and_what_it_is_about`; `RolesTests.cs::The_name_of_a_deactivated_role_stays_taken` | cubierto |
| Quien tiene la vista Roles crea y edita roles y decide qué vistas ve cada uno | Dar de alta sin ver | `RolesApiTests.cs::What_breaks_the_rules_of_a_role_is_refused_naming_the_field_and_what_it_is_about`; `RolesTests.cs::Creating_without_reading_is_refused_naming_the_document`; `admin.test.tsx › the permissions are drawn from the catalog, and marking create marks seeing the own ones` | cubierto |
| Quien tiene la vista Roles crea y edita roles y decide qué vistas ve cada uno | Permiso que no existe | `RolesApiTests.cs::What_breaks_the_rules_of_a_role_is_refused_naming_the_field_and_what_it_is_about` (alta por la API); `RolesTests.cs::A_permission_outside_the_catalog_is_refused_naming_it_and_the_role_stays_as_it_was` (edición, el rol queda igual) | cubierto (entre las dos; la edición rechazada se prueba en el servicio, no por la API) |
| Quien tiene la vista Roles crea y edita roles y decide qué vistas ve cada uno | Quien no tiene la vista intenta editar un rol | `RolesApiTests.cs::Without_the_Roles_view_nothing_of_roles_answers_and_nothing_changes` | cubierto |
| Un rol se desactiva, no se borra | Desactivar un rol asignado | `RolesApiTests.cs::Editing_or_deactivating_a_role_in_use_holds_from_the_next_request_of_its_accounts`; `UsersApiTests.cs::The_users_screen_is_offered_the_active_roles_by_name_and_nothing_of_what_they_grant` | cubierto |
| Un rol se desactiva, no se borra | Reactivar | `RolesApiTests.cs::Editing_or_deactivating_a_role_in_use_holds_from_the_next_request_of_its_accounts`; `RolesTests.cs::A_deactivated_role_grants_nothing_and_reactivated_it_grants_again_to_the_same_accounts` | cubierto |
| Un paquete trae roles de fábrica, y el cliente los edita | Primera carga de un módulo | `TicketTests.cs::ItDesk_brings_the_technician_and_the_requester_ready_to_assign_with_their_permissions`; `RolesTests.cs::The_first_load_of_a_package_creates_its_factory_roles_ready_to_assign` | cubierto |
| Un paquete trae roles de fábrica, y el cliente los edita | Un rol de fábrica editado sobrevive al reinicio | `RolesTests.cs::An_edited_factory_role_survives_a_restart_and_no_second_one_appears` | cubierto |
| Un paquete trae roles de fábrica, y el cliente los edita | Un rol de fábrica desactivado no regresa | `RolesTests.cs::A_deactivated_factory_role_does_not_come_back` | cubierto |
| Un paquete trae roles de fábrica, y el cliente los edita | Rol de fábrica sobre un documento ajeno | `PermissionCatalogTests.cs::A_package_with_a_badly_declared_factory_role_does_not_load_and_the_log_says_why` (`foreign_role`, `snoop`, `ticket`) | cubierto |
| Lo que ningún rol concede está negado | Cuenta sin ningún rol | `DocumentAccessTests.cs::An_account_without_roles_is_offered_no_document_and_every_document_answers_as_if_it_did_not_exist` | cubierto |
| Lo que ningún rol concede está negado | Cuenta con dos roles | `RolesTests.cs::The_permissions_of_an_account_are_the_sum_of_its_roles` | parcial: afirma la suma de permisos resuelta para la cuenta. Ninguna prueba hace que una cuenta con dos roles consulte y dé de alta el documento por la API. |
| Lo que ningún rol concede está negado | Documento que ningún rol concede | `RolesTests.cs::The_administrator_is_allowed_everything_in_the_catalog_even_what_no_role_grants` | parcial: lo afirma para un permiso suelto (`gamma.report.create`) y a nivel de permisos resueltos. Falta un documento que ningún rol conceda, usado por el administrador por la API y no ofrecido en `/api/meta` a otra cuenta. |
| El núcleo aplica los permisos, no cada módulo | Un documento nuevo queda protegido sin escribir nada | `DocumentAccessTests.cs::A_document_one_cannot_read_is_not_found_even_when_another_of_the_same_package_can_be_read`; `DocumentAccessTests.cs::An_account_without_roles_is_offered_no_document_and_every_document_answers_as_if_it_did_not_exist` | cubierto |
| Un permiso de ver alcanza todos los registros o solo los propios | Lista con alcance a los propios | `DocumentAccessTests.cs::With_the_scope_of_ones_own_the_list_and_the_record_by_identifier_are_only_ones_own` | cubierto |
| Un permiso de ver alcanza todos los registros o solo los propios | Pedir por identificador un registro ajeno | `DocumentAccessTests.cs::With_the_scope_of_ones_own_the_list_and_the_record_by_identifier_are_only_ones_own` | cubierto |
| Un permiso de ver alcanza todos los registros o solo los propios | Dos roles con alcances distintos | `DocumentAccessTests.cs::Whoever_reads_all_sees_the_records_of_every_account_and_with_two_scopes_the_widest_wins`; `RolesTests.cs::With_two_scopes_on_the_same_document_the_widest_wins` | cubierto |
| El administrador puede todo y su rol no se toca | Administrador ante un módulo recién cargado | `RolesTests.cs::The_administrator_gets_the_documents_of_a_package_loaded_later_without_touching_any_role`; `DocumentAccessTests.cs::The_list_of_documents_brings_only_what_the_account_can_read` (al administrador se le ofrecen los tres documentos) | cubierto |
| El administrador puede todo y su rol no se toca | Intentar editar el rol de administrador | `RolesApiTests.cs::The_administrator_role_cannot_be_edited_renamed_nor_deactivated`; `RolesTests.cs::The_administrator_role_is_shown_with_the_whole_catalog_and_cannot_be_touched` | cubierto |
| Un permiso de un paquete que ya no está cargado no concede nada | El paquete deja de estar presente | `RolesApiTests.cs::Without_a_package_its_permissions_grant_nothing_and_they_come_back_with_it`; `RolesTests.cs::Permissions_of_a_package_that_is_not_loaded_grant_nothing_are_kept_and_come_back_with_it` | parcial: afirma que la cuenta entra y que su sesión no reporta permisos. No pide `/api/meta` ni el documento como esa cuenta para afirmar que no se le ofrece. |
| Un permiso de un paquete que ya no está cargado no concede nada | El paquete vuelve | `RolesApiTests.cs::Without_a_package_its_permissions_grant_nothing_and_they_come_back_with_it` | cubierto |

## pantallas-genericas

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| La navegación es una barra lateral con las opciones agrupadas por módulo | Cuenta que ve documentos de un módulo y vistas del núcleo | `shell.test.tsx › an option of the core shows only to whoever has its view` | parcial: afirma que las opciones son exactamente Request y Usuarios (sin Roles ni Ajustes de acceso). No afirma los títulos de los dos grupos para esa cuenta; los títulos solo se afirman con el administrador. |
| La navegación es una barra lateral con las opciones agrupadas por módulo | Un módulo nuevo aparece sin tocar la interfaz | `shell.test.tsx › an administrator gets every option, grouped by the module that brings it` (módulo `sample`, del que la interfaz no tiene código) | cubierto |
| La navegación es una barra lateral con las opciones agrupadas por módulo | Grupo sin nada que mostrar | `shell.test.tsx › an account without roles gets in and is told it has nothing assigned`; `shell.test.tsx › an account that only sees a document gets that option and is not offered to create` | parcial: se afirma que no hay opciones y que el grupo Acceso desaparece al quedar vacío. No se afirma que el título del grupo de un módulo cargado sin documentos visibles no aparezca. |
| Los grupos de la barra se pliegan y un buscador filtra las opciones | Plegar un grupo | `shell.test.tsx › a group folds and unfolds, and the browser remembers it` | cubierto |
| Los grupos de la barra se pliegan y un buscador filtra las opciones | Entrar directo a una pantalla | `shell.test.tsx › the group of the screen in sight is open even if it was left folded`; `shell.test.tsx › an administrator gets every option, grouped by the module that brings it` (`aria-current`) | cubierto |
| Los grupos de la barra se pliegan y un buscador filtra las opciones | Buscar una opción | `shell.test.tsx › the search leaves in sight only the options that match, whatever the case and the accents` | cubierto |
| Los grupos de la barra se pliegan y un buscador filtra las opciones | Búsqueda sin resultados | `shell.test.tsx › the search leaves in sight only the options that match, whatever the case and the accents` | cubierto |
| Los registros y su alta o edición son pantallas distintas | Crear desde la lista | `ticket.spec.ts › a ticket raised in the browser shows up on top of the list`; `screens.test.tsx › an empty list says so and offers to create the first one`; `screens.test.tsx › the form has one control per writable field, of the right kind, with the required ones marked` | parcial: se llega al alta desde la lista y aparece el formulario. Falta afirmar que la lista no está en la pantalla de alta y que cancelar vuelve a la lista; ninguna prueba cancela el formulario de un documento. |
| Los registros y su alta o edición son pantallas distintas | Abrir un registro | `ticket.spec.ts › a ticket raised in the browser shows up on top of the list`; `screens.test.tsx › a record opens with all its fields, and one that does not exist says so` | parcial: se abre el registro y se ven sus campos. Falta afirmar que la lista no está en esa pantalla. |
| La interfaz no depende de servidores externos | Instalación sin internet | `self-contained.test.tsx › the typography is served by the installation, with its licence next to it`; `self-contained.test.tsx › the interface asks nothing of a server other than its own installation` | cubierto (comprobación estática: tipografía y logos están en el repositorio y se referencian en local) |
| La interfaz no depende de servidores externos | Ninguna petición sale del servidor | `self-contained.test.tsx › the interface asks nothing of a server other than its own installation` | parcial: busca direcciones externas en las fuentes propias. No revisa las dependencias ni lo compilado, y ninguna prueba de navegador observa las peticiones al cargar una pantalla. |
| La espera se muestra con la pantalla de carga | Arranque lento | `loading.test.tsx › a slow start shows the whole screen with the logo and the bar, and only after the wait` | cubierto |
| La espera se muestra con la pantalla de carga | Respuesta rápida | `loading.test.tsx › a start that answers before the wait never shows the loading screen`; `screens.test.tsx › the list shows the records in the order received, with the columns of the description` | cubierto |
| La espera se muestra con la pantalla de carga | Pantalla lenta dentro de la aplicación | `loading.test.tsx › a slow screen shows the same bar where its content will be, inside the frame` | cubierto (el marco se afirma por la barra lateral; el encabezado no se afirma aparte) |
| Las pantallas sin sesión dicen a qué se entra | Entrada con empresa | `access.test.tsx › the sign-in screen says which company is entered, with the logo of the module, a welcome and the licence` | cubierto |
| Las pantallas sin sesión dicen a qué se entra | Módulo sin logo | `access.test.tsx › when the module brings no logo the screens before a session show the one of OSME` | cubierto |
| Las pantallas sin sesión dicen a qué se entra | Mostrar la contraseña | `access.test.tsx › the password of the sign-in can be shown and hidden again, and only there` | cubierto |
| Las pantallas sin sesión dicen a qué se entra | Alta inicial | `access.test.tsx › the initial setup and the temporary password carry the same half, without the welcome of the sign-in`; `access.test.tsx › the password of the sign-in can be shown and hidden again, and only there` | cubierto |
| Las pantallas sin sesión dicen a qué se entra | Cambio obligatorio de contraseña | `access.test.tsx › the initial setup and the temporary password carry the same half, without the welcome of the sign-in` | parcial: afirma el logo, el nombre de la empresa y que no hay texto de bienvenida. Falta afirmar la licencia en esa pantalla. |
| Las pantallas sin sesión dicen a qué se entra | Logo pedido sin sesión | `PackageLogoTests.cs::A_logo_is_served_without_a_session_because_the_sign_in_screen_shows_it`; `PackageLogoTests.cs::A_logo_is_served_before_the_initial_setup_because_its_screen_shows_it` | cubierto |
| Las pantallas sin sesión dicen a qué se entra | Lista de paquetes sin sesión | `PackageLogoTests.cs::Without_a_session_nothing_else_of_the_packages_is_served`; `SessionApiTests.cs::Without_a_session_nothing_answers_and_no_data_comes_back` (`GET /api/packages`, cuerpo exacto) | cubierto |

## primer-arranque

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Una instalación vacía pide crear la empresa y su administrador | Primer arranque | `access.test.tsx › an installation without company shows the initial setup, and asks for the code only when the server wants it`; `FirstStartTests.cs::A_new_installation_says_the_setup_is_missing_and_whether_this_machine_needs_the_code` | cubierto |
| Una instalación vacía pide crear la empresa y su administrador | Alta inicial completa | `FirstStartTests.cs::A_complete_setup_from_the_servers_machine_needs_no_code_and_leaves_the_administrator_inside`; `access.test.tsx › a complete setup creates the company and leaves the administrator inside` | cubierto |
| Una instalación vacía pide crear la empresa y su administrador | Contraseña que no cumple las reglas | `FirstStartTests.cs::A_password_outside_the_rules_is_refused_pointing_at_it_and_nothing_is_created`; `InitialSetupTests.cs::A_password_that_breaks_the_rules_is_refused_naming_each_rule_and_nothing_is_created` | cubierto |
| Nada más funciona hasta completar el alta inicial | Consultar documentos antes del alta inicial | `FirstStartTests.cs::Before_the_setup_nothing_else_answers_and_no_data_comes_back` (`GET /api/docs/itdesk.ticket`, `GET /api/meta`) | cubierto |
| Nada más funciona hasta completar el alta inicial | Intentar entrar antes del alta inicial | `FirstStartTests.cs::Before_the_setup_nothing_else_answers_and_no_data_comes_back` (`POST /api/session`) | cubierto |
| Desde otra máquina, el alta inicial pide el código de instalación | Alta inicial desde la máquina del servidor | `FirstStartTests.cs::A_complete_setup_from_the_servers_machine_needs_no_code_and_leaves_the_administrator_inside`; `access.test.tsx › an installation without company shows the initial setup, and asks for the code only when the server wants it` | cubierto |
| Desde otra máquina, el alta inicial pide el código de instalación | Alta inicial desde otra máquina con el código correcto | `FirstStartTests.cs::From_another_machine_the_setup_goes_through_with_the_code_however_it_is_typed`; `access.test.tsx › a complete setup creates the company and leaves the administrator inside` | cubierto |
| Desde otra máquina, el alta inicial pide el código de instalación | Otra máquina sin código o con código equivocado | `FirstStartTests.cs::From_another_machine_without_the_code_or_with_a_wrong_one_it_is_refused_with_no_hint` | cubierto |
| Desde otra máquina, el alta inicial pide el código de instalación | Quinto código equivocado | `FirstStartTests.cs::After_five_wrong_codes_not_even_the_right_one_works_but_the_servers_machine_still_can` | cubierto |
| Desde otra máquina, el alta inicial pide el código de instalación | El código cambia al reiniciar | `FirstStartTests.cs::A_restart_without_company_makes_a_new_code_and_the_old_one_stops_working` | cubierto |
| El alta inicial ocurre una sola vez | Segundo intento de alta inicial | `FirstStartTests.cs::A_second_setup_is_refused_wherever_it_comes_from_and_changes_nothing`; `InitialSetupTests.cs::A_second_setup_is_refused_and_changes_nothing` | cubierto |
| El alta inicial ocurre una sola vez | Dos altas iniciales al mismo tiempo | `InitialSetupTests.cs::Two_setups_at_the_same_time_leave_one_company_and_one_administrator` | cubierto (ocho altas simultáneas contra el servicio, no por HTTP) |

## motor-de-documentos

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| La API de documentos exige sesión y permiso | Petición sin sesión | `SessionApiTests.cs::Without_a_session_nothing_answers_and_no_data_comes_back` | cubierto |
| La API de documentos exige sesión y permiso | Lista de documentos disponibles | `DocumentAccessTests.cs::The_list_of_documents_brings_only_what_the_account_can_read` | cubierto |
| La API de documentos exige sesión y permiso | Documento sin permiso de lectura | `DocumentAccessTests.cs::A_document_one_cannot_read_is_not_found_even_when_another_of_the_same_package_can_be_read`; `DocumentAccessTests.cs::An_account_without_roles_is_offered_no_document_and_every_document_answers_as_if_it_did_not_exist` | cubierto |
| La API de documentos exige sesión y permiso | Alta sin permiso de alta | `DocumentAccessTests.cs::Who_can_read_but_not_create_is_told_so_and_nothing_is_stored` | cubierto |
| Todo registro guarda quién lo creó y de qué empresa es | Alta con sesión iniciada | `DocumentAccessTests.cs::Every_record_keeps_who_created_it_and_the_company_whatever_the_caller_sends`; `DocumentStoreTests.cs::A_record_is_stored_with_its_author_and_company_and_can_be_listed_and_read_only_by_its_author` | cubierto |
| Todo registro guarda quién lo creó y de qué empresa es | Quien llama intenta fijar al autor | `DocumentAccessTests.cs::Every_record_keeps_who_created_it_and_the_company_whatever_the_caller_sends` | cubierto |

El requisito retirado ("Mientras no haya inicio de sesión, el servidor solo atiende a su propia máquina") no tiene escenarios.

## tickets-de-ti

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| TI interno trae de fábrica los roles técnico de sistemas y solicitante | Un técnico ve los tickets de todos | `TicketTests.cs::A_technician_sees_the_tickets_of_everyone` | cubierto |
| TI interno trae de fábrica los roles técnico de sistemas y solicitante | Un solicitante ve solo los suyos | `TicketTests.cs::A_requester_sees_only_the_tickets_they_raised_and_another_ones_ticket_is_not_found`; `access.spec.ts › from an empty installation to a requester who only sees their own tickets` | cubierto |
| TI interno trae de fábrica los roles técnico de sistemas y solicitante | Un solicitante abre el ticket de otro por su dirección | `TicketTests.cs::A_requester_sees_only_the_tickets_they_raised_and_another_ones_ticket_is_not_found`; `screens.test.tsx › a record opens with all its fields, and one that does not exist says so` | cubierto (una prueba por capa) |
| TI interno trae de fábrica los roles técnico de sistemas y solicitante | Cuenta sin rol de TI interno | `TicketTests.cs::An_account_with_no_role_over_tickets_is_not_offered_them_and_the_document_answers_as_if_it_did_not_exist`; `shell.test.tsx › an account without roles gets in and is told it has nothing assigned` | cubierto |
| TI interno trae de fábrica los roles técnico de sistemas y solicitante | Un rol a la medida da acceso a tickets | `TicketTests.cs::A_role_made_to_measure_that_only_sees_lists_the_tickets_and_cannot_raise_one`; `shell.test.tsx › an account that only sees a document gets that option and is not offered to create` | cubierto |
| Cada ticket registra quién lo levantó | Levantar un ticket con sesión iniciada | `TicketTests.cs::A_ticket_is_raised_in_the_name_of_the_session_whatever_the_caller_sends` | cubierto |
| Cada ticket registra quién lo levantó | Levantar un ticket a nombre de otro | `TicketTests.cs::A_ticket_is_raised_in_the_name_of_the_session_whatever_the_caller_sends` | cubierto |

## Resumen

| Spec | Escenarios | Cubiertos | Parciales | Sin prueba |
|---|---|---|---|---|
| sesion-y-cuentas | 49 | 43 | 6 | 0 |
| permisos-por-modulo | 27 | 22 | 5 | 0 |
| pantallas-genericas | 21 | 15 | 6 | 0 |
| primer-arranque | 12 | 12 | 0 | 0 |
| motor-de-documentos | 6 | 6 | 0 | 0 |
| tickets-de-ti | 7 | 7 | 0 | 0 |
| **Total** | **122** | **105** | **17** | **0** |

### Sin prueba (0)

No queda ninguno. Los dos que había ("Abandonar a la mitad" y "Conexión sin cifrar") tienen ya prueba y pasaron a cubierto.

### Parciales con hueco de comportamiento (10)

1. **sesion-y-cuentas · Entrar desde otra máquina.** Las pruebas de navegador entran por HTTPS desde `localhost`. Falta comprobar la entrada desde otra dirección de la red (tarea 10.2, manual y sin marcar).
2. **sesion-y-cuentas · Reinicio del servidor.** Solo se afirma la misma huella del certificado a nivel de clase. Falta comprobarlo con el servidor real reiniciado.
3. **sesion-y-cuentas · Volver a un paso anterior.** Falta volver del paso de roles al de datos y afirmar que nombre y usuario siguen ahí.
4. **permisos-por-modulo · Rol que mezcla módulos.** Falta que la cuenta consulte los documentos de ambos paquetes y `/api/users`; hoy solo se afirman los permisos de su sesión.
5. **permisos-por-modulo · Cuenta con dos roles.** Falta una prueba por la API en que la cuenta vea y dé de alta el documento; hoy solo se afirma la suma de permisos.
6. **permisos-por-modulo · Documento que ningún rol concede.** Falta un documento sin ningún rol que lo conceda, usado por el administrador y no ofrecido a otra cuenta; hoy se afirma un solo permiso.
7. **permisos-por-modulo · El paquete deja de estar presente.** Falta pedir `/api/meta` o el documento como esa cuenta; hoy se afirma que la sesión no reporta permisos.
8. **pantallas-genericas · Crear desde la lista.** Falta afirmar que la pantalla de alta no muestra la lista y que cancelar vuelve a ella.
9. **pantallas-genericas · Grupo sin nada que mostrar.** Falta afirmar que el título del grupo de un módulo cargado sin documentos visibles no aparece.
10. **pantallas-genericas · Ninguna petición sale del servidor.** La comprobación es estática y solo sobre fuentes propias. Falta revisar lo compilado o las dependencias, u observar las peticiones en el navegador.

### Parciales por una afirmación que falta (7)

1. **sesion-y-cuentas · Entrada correcta.** Falta afirmar el nombre de la cuenta en pantalla después de entrar con usuario y contraseña.
2. **sesion-y-cuentas · Cuenta propia (lista de usuarios).** Falta afirmar que el renglón propio no tiene el enlace "Editar"; hoy solo se afirma que no hay botones.
3. **sesion-y-cuentas · Sin sesión (lista de cuentas).** Falta afirmar que el cuerpo no trae datos; hoy solo se afirman el 401 y el código.
4. **permisos-por-modulo · Catálogo con un módulo cargado.** Falta afirmar la casilla de Ajustes de acceso en el editor de roles.
5. **pantallas-genericas · Cuenta que ve documentos de un módulo y vistas del núcleo.** Falta afirmar los títulos de los dos grupos para esa cuenta.
6. **pantallas-genericas · Abrir un registro.** Falta afirmar que la lista no está en la pantalla del registro.
7. **pantallas-genericas · Cambio obligatorio de contraseña.** Falta afirmar la licencia "OSME · LGPL-3.0-or-later" en esa pantalla.

## Observaciones

- Seis escenarios marcados "cubierto" tienen una salvedad anotada en su fila: "Cambiar los roles propios", "Cuenta sin roles", "Recorrer los pasos y crear", "Abandonar a la mitad", "Conexión sin cifrar" y "Pantalla lenta dentro de la aplicación".
- "Conexión sin cifrar" es el único "cubierto" que depende solo de una prueba de navegador, y la tarea 10.1 (pruebas de navegador contra el servidor real) sigue sin marcar. La prueba pide desde la misma máquina, no desde otra, y solo afirma que la petición falla, sea cual sea el motivo.
- En "Ninguna petición sale del servidor", `tasks.md` 9.1 dice que la prueba revisa "la interfaz compilada", pero `self-contained.test.tsx` revisa las fuentes.
- El requisito de pantalla angosta (menos de 820 px, en "Las pantallas sin sesión dicen a qué se entra") no tiene escenario en la spec ni prueba.
