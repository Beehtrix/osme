## MODIFIED Requirements

### Requirement: TI interno trae de fábrica los roles técnico de sistemas y solicitante

El módulo de TI interno SHALL traer dos roles de fábrica:

- **Técnico de sistemas**: levanta tickets, ve todos los tickets, los modifica y ve su historial.
- **Solicitante**: levanta tickets y ve solo los que levantó. No los modifica ni ve su historial.

Ambos SHALL quedar disponibles para asignar al cargar el módulo por primera vez, y SHALL poder editarse como cualquier otro rol.

Quien no tenga un rol que conceda ver tickets ni sea administrador NO SHALL ver tickets ni que el documento existe.

#### Scenario: Un técnico ve los tickets de todos
- **WHEN** un solicitante levanta un ticket y un técnico de sistemas abre la lista de tickets
- **THEN** el técnico ve ese ticket

#### Scenario: Un técnico modifica y ve el historial
- **WHEN** un técnico de sistemas, en una instalación nueva, abre un ticket que levantó un solicitante
- **THEN** se le ofrece editarlo, cambiar su estado y asignarlo
- **AND** ve su historial

#### Scenario: Un solicitante no modifica su ticket
- **WHEN** un solicitante abre un ticket que levantó
- **THEN** ve sus datos y su estado
- **AND** no se le ofrece editarlo, cambiar su estado ni asignarlo, ni ve su historial
- **AND** enviar un cambio por la API se rechaza por falta de permiso

#### Scenario: Un solicitante ve solo los suyos
- **WHEN** dos solicitantes levantan un ticket cada uno y el primero abre la lista de tickets
- **THEN** ve su ticket
- **AND** no ve el del otro solicitante

#### Scenario: Un solicitante abre el ticket de otro por su dirección
- **WHEN** un solicitante abre la dirección del ticket que levantó otra persona
- **THEN** la pantalla dice que no se encontró
- **AND** no muestra ningún dato de ese ticket

#### Scenario: Cuenta sin rol de TI interno
- **WHEN** una cuenta sin ningún rol que conceda ver tickets entra al sistema
- **THEN** no se le ofrece la lista de tickets
- **AND** pedirla por la API responde como si el documento no existiera

#### Scenario: Un rol a la medida da acceso a tickets
- **WHEN** un administrador crea un rol que concede ver todos los tickets pero no levantarlos, y lo asigna a una cuenta
- **THEN** esa cuenta ve la lista de tickets
- **AND** no se le ofrece levantar uno

## ADDED Requirements

### Requirement: Un ticket pasa por abierto, en proceso, resuelto y cerrado

Todo ticket SHALL tener uno de cuatro estados: abierto, en proceso, resuelto o cerrado, y SHALL nacer abierto.

El módulo SHALL permitir solo estas transiciones: de abierto a en proceso, de en proceso a resuelto, de resuelto a cerrado y de resuelto a en proceso. Cerrado SHALL ser un estado final: un ticket cerrado NO SHALL cambiar de estado ni admitir ninguna otra modificación, tampoco de a quién está asignado.

Los tickets levantados antes de que existieran los estados SHALL quedar abiertos.

#### Scenario: Recorrido completo
- **WHEN** un técnico pasa un ticket abierto a en proceso, lo resuelve con su solución y lo cierra
- **THEN** el ticket queda cerrado
- **AND** su historial muestra los tres cambios de estado, con quién y cuándo

#### Scenario: Reabrir un ticket resuelto
- **WHEN** un técnico pasa un ticket resuelto a en proceso
- **THEN** el ticket queda en proceso

#### Scenario: Saltar pasos
- **WHEN** se pide por la API pasar un ticket abierto a resuelto o a cerrado
- **THEN** el cambio se rechaza diciendo que desde abierto solo se pasa a en proceso
- **AND** el ticket sigue abierto

#### Scenario: Reabrir un ticket cerrado
- **WHEN** se pide por la API pasar un ticket cerrado a cualquier otro estado
- **THEN** el cambio se rechaza
- **AND** el ticket sigue cerrado

#### Scenario: Editar o reasignar un ticket cerrado
- **WHEN** se pide por la API cambiar el título o la cuenta asignada de un ticket cerrado
- **THEN** el cambio se rechaza
- **AND** el detalle de un ticket cerrado no ofrece ninguna acción

#### Scenario: Tickets anteriores
- **WHEN** el servidor arranca con tickets levantados antes de este change
- **THEN** esos tickets aparecen abiertos y sin asignar, con sus demás datos iguales

### Requirement: Un ticket no se resuelve sin decir la solución

El ticket SHALL tener un campo de solución, de texto largo y hasta 10 000 caracteres, que puede quedar vacío mientras el ticket no esté resuelto.

El módulo NO SHALL permitir pasar un ticket a resuelto con la solución vacía, ni dejarla vacía mientras esté resuelto. La solución SHALL poder corregirse mientras el ticket no esté cerrado, y SHALL conservarse cuando un ticket resuelto vuelve a en proceso.

La solución SHALL verla todo el que puede ver el ticket.

#### Scenario: Resolver sin solución
- **WHEN** un técnico intenta pasar a resuelto un ticket en proceso sin escribir la solución
- **THEN** el ticket no cambia de estado
- **AND** la pantalla señala la solución como obligatoria

#### Scenario: Resolver con solución
- **WHEN** un técnico escribe la solución y pasa el ticket a resuelto
- **THEN** el ticket queda resuelto con esa solución a la vista en su detalle

#### Scenario: Borrar la solución de un ticket resuelto
- **WHEN** un técnico edita un ticket resuelto y deja la solución vacía
- **THEN** el cambio se rechaza señalando la solución
- **AND** el ticket conserva su solución

#### Scenario: La solución al reabrir
- **WHEN** un técnico pasa un ticket resuelto a en proceso
- **THEN** el ticket conserva la solución que tenía y se puede corregir

#### Scenario: Solución sobre el máximo
- **WHEN** se envía una solución de 10 001 caracteres
- **THEN** se rechaza señalando la solución y su máximo

#### Scenario: El solicitante ve la solución
- **WHEN** un solicitante abre un ticket suyo ya resuelto
- **THEN** ve la solución

### Requirement: Un ticket se asigna a quien lo atiende

El ticket SHALL poder asignarse a una cuenta de persona, activa, que puede modificar tickets, y SHALL nacer sin asignar y sin solución, aunque quien lo levanta envíe otra cosa. La cuenta de sistema NO SHALL ser asignable.

Quien puede modificar tickets SHALL poder asignar un ticket a cualquiera de esas cuentas, y tomarlo para sí con una sola acción.

Asignar o tomar un ticket NO SHALL cambiar su estado. Un ticket asignado SHALL poder volver a quedar sin asignar.

La lista de tickets SHALL mostrar el estado y a quién está asignado cada uno.

El detalle del ticket SHALL mostrar a quién está asignado, por su nombre, a todo el que puede ver el ticket.

#### Scenario: Tomar un ticket
- **WHEN** un técnico toma un ticket abierto sin asignar
- **THEN** el ticket queda asignado a ese técnico
- **AND** sigue abierto

#### Scenario: Asignar a un compañero
- **WHEN** un técnico asigna un ticket a otro técnico
- **THEN** el ticket queda asignado a ese otro técnico
- **AND** el historial muestra quién lo asignó, cuándo y a quién

#### Scenario: Quitar la asignación
- **WHEN** un técnico deja sin asignar un ticket asignado
- **THEN** el ticket queda sin asignar y en el mismo estado

#### Scenario: La lista muestra estado y asignado
- **WHEN** alguien abre la lista de tickets
- **THEN** cada ticket muestra su estado como etiqueta y el nombre de quien lo atiende, o nada si no está asignado

#### Scenario: Asignar a un solicitante
- **WHEN** se pide por la API asignar un ticket a una cuenta que solo tiene el rol Solicitante
- **THEN** el cambio se rechaza señalando la cuenta asignada
- **AND** el ticket sigue como estaba

#### Scenario: Levantar un ticket ya asignado y resuelto
- **WHEN** un solicitante levanta un ticket por la API enviando una cuenta asignada, una solución y el estado resuelto
- **THEN** el ticket queda abierto, sin asignar y sin solución

#### Scenario: El solicitante ve quién atiende su ticket
- **WHEN** un solicitante abre un ticket suyo que un técnico tomó
- **THEN** ve el nombre del técnico asignado
- **AND** no ve su usuario ni ningún otro dato de esa cuenta

#### Scenario: Lista de asignables para un solicitante
- **WHEN** un solicitante pide por la API la lista de cuentas a las que se puede asignar un ticket
- **THEN** la petición se rechaza
- **AND** no recibe ninguna cuenta
