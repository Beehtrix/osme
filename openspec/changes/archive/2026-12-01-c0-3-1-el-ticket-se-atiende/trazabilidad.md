# Trazabilidad escenario → prueba · el ticket se atiende

Fecha: 2026-12-01 · Hecha por el agente que construyó · Pide: [proceso de calidad](../../../../documents/proceso/calidad.md), criterio 4

Los escenarios de las seis specs nombran todos su prueba; ninguno parcial ni sin prueba. La revisión de código independiente señaló cinco cubiertos a medias; se cerraron con pruebas el mismo día (`design.md`, decisión 16).

Rutas: servidor en `tests/Osme.Tests/` (todas contra Postgres real), componentes en `src/web/src/`, navegador en `src/web/e2e/`. Abreviaturas de archivo: **DU** `DocumentUpdateTests`, **DF** `DocumentFlowTests`, **CL** `ChangeLogTests`, **CLA** `ChangeLogApiTests`, **CS** `CoreSchemaTests`, **SD** `StateDeclarationTests`, **TA** `TicketAttentionTests`, **TT** `TicketTests`, **PC** `PermissionCatalogTests`, **RT** `RolesTests`, **RA** `RolesApiTests`; **rec** `record.test.tsx`, **log** `changelog.test.tsx`, **adm** `admin.test.tsx`; **e2e-t** `ticket.spec.ts`, **e2e-a** `access.spec.ts`.

## bitacora-de-cambios

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Cada alta y cada edición queda en la bitácora | Alta de un registro | CL › `A_creation_leaves_a_row_with_who_which_record_and_the_values_it_was_born_with` | cubierto |
| | Edición de dos campos | CL › `A_change_of_two_fields_leaves_one_row_with_before_and_after_of_those_two_only` (textos largos completos; no nombra el campo que no cambió) | cubierto |
| | Edición rechazada | CL › `What_is_refused_stale_or_changes_nothing_leaves_no_row` (rechazo y versión vieja); DU › `Seeing_without_the_permission_to_change_is_forbidden_and_stores_nothing` (por permiso: la bitácora queda solo con el alta); DF › `A_record_in_a_final_state_takes_no_change_at_all` (cuenta los renglones tras cinco rechazos) | cubierto |
| | Edición que no cambia nada | CL › la misma; DU › `A_change_with_the_same_values_stores_nothing_and_keeps_the_version` | cubierto |
| | Un documento nuevo queda en la bitácora sin escribir nada | CLA › `The_change_log_view_shows_the_changes_of_every_document_newest_first` (`gamma.job`, un paquete de prueba sin código de bitácora) | cubierto |
| | (juntos o ninguno) | CL › `A_record_and_its_row_in_the_log_are_stored_together_or_not_at_all` | cubierto |
| La bitácora solo admite inserciones | El servidor intenta corregir un renglón | CS › `The_database_refuses_to_change_delete_or_empty_the_change_log` (dos `UPDATE`) | cubierto |
| | El servidor intenta borrar o vaciar | CS › la misma (`DELETE`, `TRUNCATE`, `TRUNCATE … CASCADE`) | cubierto |
| | La API no ofrece modificar | CLA › `The_api_offers_nothing_that_changes_or_deletes_the_change_log` (seis métodos y rutas) | cubierto |
| El historial se consulta con permiso propio | Historial con permiso | CLA › `The_history_of_a_record_brings_each_movement_newest_first_with_who_when_and_what` | cubierto |
| | Puede ver el registro pero no su historial | CLA › `Seeing_a_record_without_the_permission_to_read_its_history_is_forbidden`; TA › `A_requester_sees_the_state_…_and_can_do_nothing_to_it` | cubierto |
| | Historial de un registro ajeno | CLA › `The_history_of_a_record_the_account_cannot_see_is_as_absent_as_one_that_does_not_exist` | cubierto |
| | Datos de la cuenta que cambió | CLA › `The_history_of_a_record_brings_each_movement_…` (solo `action`, `by`, `changes`, `id`, `occurredAt`; el usuario no viaja) | cubierto |
| | Registro con más de 200 movimientos | DF › `The_history_of_a_record_delivers_its_two_hundred_newest_movements` | cubierto |
| La vista Bitácora muestra los cambios de todos los documentos | Consultar la bitácora | CLA › `The_change_log_view_shows_the_changes_of_every_document_newest_first`; log › `whoever has the view finds the change log in the navigation…`; e2e-t | cubierto |
| | Filtrar por documento y fechas | CLA › `The_view_shows_the_hundred_newest_and_filters_by_document_and_dates_…`; log › `the filters ask the server for one document and for a range of whole days` | cubierto |
| | Cambios de un documento que la cuenta no puede leer | CLA › `Whoever_has_the_view_sees_the_changes_of_documents_they_cannot_read` | cubierto |
| | Cuenta sin la vista | CLA › `Without_the_view_neither_the_change_log_nor_its_export_are_delivered`; log › `without the view the change log is neither in the navigation nor at its address` | cubierto |
| La bitácora se exporta a CSV con permiso propio | Exportar con permiso | CLA › `The_export_is_a_csv_with_one_row_per_changed_field_that_keeps_the_accents`; log › `with the permission the export is a link…`; e2e-t | cubierto |
| | Exportar con filtros y más de 100 cambios | CLA › `The_view_shows_the_hundred_newest_…_and_the_export_brings_everything_that_matches` (151 filas de un documento, ninguna de otro) | cubierto |
| | Vista sin permiso de exportar | CLA › `The_view_without_the_permission_to_export_delivers_no_file`; log › `exporting is offered only to whoever has that permission` | cubierto |
| | Valor que parece fórmula | CLA › `A_value_that_looks_like_a_formula_is_written_as_text` (`=`, `+`, `-`, `@`) | cubierto |
| | Exportar a Excel | **CLX** `ChangeLogXlsxTests` › `The_export_is_a_workbook_a_spreadsheet_opens_with_its_parts_in_place`; `The_sheet_has_a_title_what_was_filtered_the_headers_and_one_row_per_changed_field_newest_first`; log › `with the permission the export is a link…`; e2e-t | cubierto |
| | Valor que parece fórmula en el libro de Excel | CLX › `A_value_that_looks_like_a_formula_is_a_text_cell_never_a_formula` | cubierto |
| | Excel con filtros y más de 100 cambios | CLX › `The_workbook_brings_everything_that_matches_the_filters_with_no_cap` | cubierto |
| | Excel sin permiso de exportar | CLX › `Without_the_permission_to_export_there_is_no_workbook`; log › `exporting is offered only to whoever has that permission` | cubierto |

## estados-de-documento

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Un documento declara sus estados y sus transiciones | Alta de un documento con estados | DF › `A_record_is_born_in_the_initial_state_whatever_the_caller_sends` | cubierto |
| | Quien da de alta intenta fijar el estado | DF › la misma | cubierto |
| | Descripción de un documento con estados | DF › `The_description_lists_the_states_the_transitions_and_what_each_state_requires`; SD › `A_document_carries_its_states_…` | cubierto |
| | Documento sin estados | DF › `A_document_without_states_publishes_none`; SD › `A_document_without_states_has_none_and_no_state_field` | cubierto |
| El núcleo solo permite las transiciones declaradas | Transición permitida | DF › `A_declared_transition_changes_the_state_and_the_log_keeps_the_one_before_and_the_new_one` | cubierto |
| | Transición no declarada | DF › `A_transition_that_is_not_declared_is_refused_naming_where_one_can_go` (cuatro casos) | cubierto |
| | Estado que no existe | DF › `A_state_the_document_does_not_declare_is_refused` | cubierto |
| | Cuenta sin permiso de modificar | DF › `Without_the_permission_to_change_a_declared_transition_is_forbidden` | cubierto |
| Un estado puede exigir campos | Entrar a un estado sin el campo que exige | DF › `A_state_that_requires_a_field_is_not_entered_without_it_and_is_entered_when_it_comes_in_the_same_request` | cubierto |
| | Entrar a un estado enviando el campo que exige | DF › la misma; `A_field_filled_before_lets_the_state_that_requires_it_be_entered` | cubierto |
| | Vaciar el campo estando en el estado que lo exige | DF › `While_a_record_is_in_a_state_the_field_it_requires_can_be_corrected_but_not_emptied_and_survives_leaving_it` | cubierto |
| | Quien da de alta envía un campo que solo exige un estado posterior | DF › `A_record_is_born_pointing_at_no_account_and_without_what_only_a_later_state_requires_whatever_is_sent`; `The_description_lists_the_states_…` (`inCreate`) | cubierto |
| Un estado final no admite cambios | Modificar un registro en estado final | DF › `A_record_in_a_final_state_takes_no_change_at_all` | cubierto |
| | Estado final con transición de salida | SD › `A_badly_declared_…` (`FinalWithAWayOut`) | cubierto |
| Una declaración de estados mal hecha no carga | Transición hacia un estado que no existe | SD › la misma (`TransitionToNowhere`, `TransitionFromNowhere`) | cubierto |
| | Sin estado inicial | SD › la misma (`NoInitial`, `TwoInitials`) | cubierto |
| | Campo exigido por un estado que no existe | SD › la misma (`RequiredInUnknownState`, `RequiredInWithoutStates`) | cubierto |

## motor-de-documentos

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Todo documento declarado se puede modificar por la misma API | Modificar un campo | DU › `Changing_a_field_answers_the_record_with_the_new_value_and_the_next_version`; `A_change_records_who_made_it_and_when_and_keeps_the_author` (el instante es el del reloj del servidor); DF › `Changing_one_field_leaves_the_others_as_they_were` | cubierto |
| | Dejar vacío un obligatorio | DU › `A_change_that_breaks_the_declaration_is_refused_naming_the_field_and_stores_nothing` | cubierto |
| | Dejar vacío un campo con valor por omisión | TA › `Editing_follows_the_rules_of_creating_an_option_that_does_not_exist_is_refused_and_an_empty_one_goes_back_to_its_default` | cubierto |
| | Valor fuera de las opciones al modificar | TA › la misma | cubierto |
| | Quien llama intenta cambiar al autor | DU › `What_the_server_assigns_cannot_be_changed_by_the_caller` | cubierto |
| | Modificar un registro que no existe | DU › `Changing_a_record_that_does_not_exist_is_not_found` | cubierto |
| Modificar exige su propio permiso | Ver sin modificar | DU › `Seeing_without_the_permission_to_change_is_forbidden_and_stores_nothing`; `The_description_says_whether_the_account_can_change_the_document_and_read_its_history` | cubierto |
| | Modificar un registro ajeno con alcance a los propios | DU › `With_the_scope_of_ones_own_somebody_elses_record_is_as_absent_as_one_that_does_not_exist` | cubierto |
| | Modificar sin sesión | DU › `Without_a_session_a_change_says_only_that_one_is_missing` | cubierto |
| Dos ediciones simultáneas no se pisan | El segundo guarda sobre una versión vieja | DU › `The_second_to_save_over_an_old_version_is_refused_and_the_first_change_stays` | cubierto |
| | Dos cambios al mismo tiempo | DU › `Of_two_changes_that_arrive_at_once_with_the_same_version_one_is_stored` (ocho a la vez) | cubierto |
| | Cambio sin versión | DU › `A_change_that_breaks_the_declaration_…` (sin versión y con versión en texto) | cubierto |
| Un campo puede apuntar a una cuenta | Apuntar a una cuenta que puede modificar | DF › `An_account_that_can_change_the_document_is_accepted_and_comes_back_with_its_name` | cubierto |
| | Apuntar a una cuenta que no puede modificar | DF › `An_account_that_cannot_change_the_document_is_refused_naming_the_field` (sin permiso, desactivada, inexistente, no es identificador; al editar y al dar de alta) | cubierto |
| | Vaciar el campo | DF › `A_record_that_points_at_an_account_can_be_left_pointing_at_none` | cubierto |
| | Quien da de alta intenta fijar la cuenta | DF › `A_record_is_born_pointing_at_no_account_…` (solicitante y quien puede modificar; cuenta válida e inválida) | cubierto |
| | Apuntar a la cuenta de sistema | DF › `An_account_that_cannot_change_the_document_is_refused_naming_the_field`; `Whoever_can_change_the_document_gets_the_accounts_…` (no está en la lista) | cubierto |
| | Muchas asignaciones a la vez | DF › `Many_assignments_at_once_all_go_through_with_few_connections` (cuarenta a la vez con diez conexiones) | cubierto |
| | La cuenta guardada se desactiva | DF › `An_account_that_is_deactivated_stays_in_the_records_and_leaves_the_list_of_those_the_field_accepts` | cubierto |
| | Lista de cuentas para quien puede modificar | DF › `Whoever_can_change_the_document_gets_the_accounts_the_field_accepts_with_identifier_and_name_only` | cubierto |
| | Lista de cuentas para quien no puede modificar | DF › `Whoever_cannot_change_the_document_does_not_get_that_list` | cubierto |

## pantallas-genericas

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| El detalle muestra datos, estado y lo que se puede hacer | Detalle para quien puede modificar | rec › `whoever can change a record sees its data, its state as a tag and what can be done from that state` | cubierto |
| | Detalle para quien solo puede ver | rec › `whoever can only see a record is offered nothing to do with it`; e2e-a (el solicitante) | cubierto |
| | Cambiar el estado desde el detalle | rec › `choosing a transition sends it with the version read and the detail shows the new state and its actions`; e2e-t | cubierto |
| | Transición que exige un campo | rec › `a transition to a state that requires an empty field asks for it before anything is sent`; e2e-t | cubierto |
| | Asignárselo a uno mismo | rec › `taking a record assigns it to oneself with one action, which is not offered again`; e2e-t | cubierto |
| | Quitar la asignación | rec › `assigning offers the accounts the field accepts and leaving it unassigned` | cubierto |
| | Registro en estado final | rec › `a record in a final state offers nothing either` (y el estado neutro va como etiqueta); e2e-t (ticket cerrado) | cubierto |
| | Un documento sin estados ni campo de cuenta | rec › `a document without states nor account fields offers only to edit` | cubierto |
| | El cursor sigue a la acción | rec › `what an action asks for takes the cursor, and cancelling gives it back to the title of the record` (con teclado: Tab y Enter) | cubierto |
| | Un cambio aceptado se anuncia | rec › `a change that went through is said to a screen reader and leaves the cursor on the title of the record` | cubierto |
| | Acción rechazada por el servidor | rec › `a transition the server rejects says why, not only that it could not be saved`; `a state with no way out says so instead of an empty list` | cubierto |
| | El asignado ya no es elegible | rec › `assigning shows and sends the same thing when whoever had the record is no longer one of the accounts` | cubierto |
| La edición es un formulario en su propia pantalla | Editar y guardar | rec › `saving sends only what changed with the version read and goes back to the detail`; e2e-t | cubierto |
| | El formulario abre con lo guardado | rec › `the edit form opens with what is stored, without a control for the state nor for the account` | cubierto |
| | Cancelar la edición | rec › `cancelling the edit goes back to the detail and sends nothing` | cubierto |
| | Abrir la edición sin permiso | rec › `opening the edit screen without the permission says so and shows no form` | cubierto |
| La pantalla avisa cuando otra persona cambió el registro | Guardar sobre una versión vieja | rec › `saving over a record somebody else changed says so, keeps what was typed and reloads on request` | cubierto |
| | Recargar tras el aviso | rec › la misma; `an action over a record somebody else changed says so, changes nothing and offers to reload`; e2e-t (dos pestañas) | cubierto |
| | Acción del detalle sobre una versión vieja | rec › `an action over a record somebody else changed…`; e2e-t | cubierto |
| El historial se ve como línea de tiempo | Línea de tiempo con permiso | rec › `with the permission the history is a timeline, newest first, with who, when and what changed`; e2e-t | cubierto |
| | Detalle sin permiso de ver historial | rec › `without the permission there is no timeline and the history is never asked for`; e2e-a | cubierto |
| | La línea de tiempo se actualiza tras una acción | rec › `the timeline shows the new movement after an action, without reloading the page` | cubierto |
| | Historial en su tope | rec › `a history that reached its limit says where the rest is`; `a short history says nothing of a limit` | cubierto |
| El formulario de alta se dibuja a partir de la descripción (modificado) | Campo que no se captura al dar de alta | rec › `the form to create does not ask for what a record is not born with`; e2e-t (el alta de ticket no pide Solución) | cubierto |
| | Formulario de un documento · Campo que puede quedar vacío · Un campo nuevo aparece sin tocar la interfaz | `screens.test.tsx`, las que ya existían del `0-2-6` (sin cambios) | cubierto |

## permisos-por-modulo

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Las vistas que se pueden conceder salen de los paquetes cargados | Catálogo con un módulo cargado | RA › `The_catalog_offers_the_views_of_the_core_and_each_document_of_the_loaded_packages_with_its_actions`; PC › `The_core_brings_its_four_views_…`, `Every_document_…_gets_one_permission_per_action_…` | cubierto |
| | Un documento nuevo aparece sin tocar la interfaz | PC › `A_new_document_shows_up_in_the_catalog_just_by_loading_its_package`; adm › `a document added to the catalog shows up in the editor without touching the interface` | cubierto |
| | Quien no tiene la vista pide el catálogo | RA › la que ya existía del `0-2-1` (sin cambios en este change) | cubierto |
| El administrador puede todo y su rol no se toca | Administrador ante un módulo recién cargado | las que ya existían del `0-2-1` | cubierto |
| | Administrador ante los permisos nuevos | RT › `The_administrator_is_allowed_everything_in_the_catalog_even_what_no_role_grants` (los trece permisos, sin editar su rol); TA › `Tickets_raised_before_there_were_states_…` (el administrador atiende un ticket de una base anterior) | cubierto |
| | Intentar editar el rol de administrador | RA › `The_administrator_role_cannot_be_edited_renamed_nor_deactivated` (17 permisos tras el intento) | cubierto |
| Un permiso que depende de otro no se guarda solo | Modificar sin ver | RT › `Changing_or_reading_the_history_without_reading_is_refused_naming_the_document`; RA › `Changing_without_reading_and_exporting_without_the_view_are_refused_through_the_api`; adm › `marking change or history marks seeing the own ones, and not seeing takes both away`; PC › `A_package_with_a_badly_declared_factory_role_…` (`blind_editor`) | cubierto |
| | Exportar sin la vista | RT › `Exporting_the_change_log_without_its_view_is_refused` (al crear y al quitarle la vista a un rol que exporta: el rol queda como estaba); RA › la misma de arriba; adm › `marking the export of the change log marks its view…` | cubierto |
| | Modificar con alcance a los propios | RT › `Changing_reading_the_history_and_the_change_log_do_not_take_the_scope_of_ones_own` | cubierto |

## tickets-de-ti

| Requisito | Escenario | Prueba | Veredicto |
|---|---|---|---|
| Roles de fábrica técnico y solicitante | Un técnico ve los tickets de todos | TT › `A_technician_sees_the_tickets_of_everyone` | cubierto |
| | Un técnico modifica y ve el historial | TT › `ItDesk_brings_the_technician_and_the_requester_ready_to_assign_with_their_permissions`; TA › `A_ticket_goes_from_open_to_closed_…` | cubierto |
| | Un solicitante no modifica su ticket | TA › `A_requester_sees_the_state_who_attends_and_the_solution_of_their_ticket_and_can_do_nothing_to_it`; e2e-a | cubierto |
| | Un solicitante ve solo los suyos · abre el ticket de otro · Cuenta sin rol · Un rol a la medida | TT › las que ya existían del `0-2-1` (sin cambios) | cubierto |
| Un ticket pasa por abierto, en proceso, resuelto y cerrado | Recorrido completo | TA › `A_ticket_goes_from_open_to_closed_and_its_history_shows_each_change_of_state_with_who_made_it`; e2e-t | cubierto |
| | Reabrir un ticket resuelto | TA › `A_resolved_ticket_goes_back_to_in_progress_keeping_its_solution_which_can_be_corrected` | cubierto |
| | Saltar pasos | TA › `From_open_one_only_goes_to_in_progress` | cubierto |
| | Reabrir un ticket cerrado | TA › `A_closed_ticket_takes_no_change_of_state_data_nor_assignment` | cubierto |
| | Editar o reasignar un ticket cerrado | TA › la misma; e2e-t (el detalle cerrado no ofrece nada) | cubierto |
| | Tickets anteriores | TA › `Tickets_raised_before_there_were_states_show_up_open_and_unassigned_with_their_data_as_it_was` | cubierto |
| Un ticket no se resuelve sin decir la solución | Resolver sin solución | TA › `A_ticket_is_not_resolved_without_its_solution_nor_left_resolved_without_one`; e2e-t (la pantalla la señala) | cubierto |
| | Resolver con solución | TA › `A_ticket_goes_from_open_to_closed_…`; e2e-t | cubierto |
| | Borrar la solución de un ticket resuelto | TA › `A_ticket_is_not_resolved_without_its_solution_nor_left_resolved_without_one` | cubierto |
| | La solución al reabrir | TA › `A_resolved_ticket_goes_back_to_in_progress_…` | cubierto |
| | Solución sobre el máximo | TA › `The_solution_takes_up_to_ten_thousand_characters` | cubierto |
| | El solicitante ve la solución | TA › `A_requester_sees_the_state_who_attends_and_the_solution_…` | cubierto |
| Un ticket se asigna a quien lo atiende | Tomar un ticket | TA › `A_technician_takes_a_ticket_assigns_it_to_a_colleague_and_leaves_it_unassigned_without_moving_its_state`; e2e-t | cubierto |
| | Asignar a un compañero | TA › la misma (con el historial) | cubierto |
| | Quitar la asignación | TA › la misma | cubierto |
| | La lista muestra estado y asignado | TA › `The_ticket_declares_…` (los dos campos van en la lista) y `A_requester_sees_…` (la lista los trae); rec › `the list shows the state as a tag and the name of the account a field points at`; e2e-t (Abierto al levantar; Cerrado y quien lo atendió al final) | cubierto |
| | Asignar a un solicitante | TA › `A_ticket_is_assigned_only_to_an_active_account_that_can_change_tickets` | cubierto |
| | Levantar un ticket ya asignado y resuelto | TA › `A_ticket_is_born_unassigned_and_without_solution_whatever_whoever_raises_it_sends` | cubierto |
| | El solicitante ve quién atiende su ticket | TA › `A_requester_sees_…` (solo `id` y `name`) | cubierto |
| | Lista de asignables para un solicitante | TA › `A_requester_sees_…`; `A_technician_gets_the_accounts_a_ticket_can_be_assigned_to` | cubierto |
