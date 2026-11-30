# tickets-de-ti Specification

## Purpose
TBD - created by archiving change c0-1-1-un-ticket-de-punta-a-punta. Update Purpose after archive.
## Requirements
### Requirement: Se puede levantar un ticket de sistemas

El módulo de TI interno SHALL ofrecer el documento ticket con título, descripción y prioridad.

El título SHALL ser obligatorio y de una longitud máxima definida. La descripción SHALL ser opcional. La prioridad SHALL ser una de baja, normal o alta, y SHALL quedar en normal cuando no se indique.

Todo ticket SHALL registrar la fecha y hora en que se levantó, asignada por el servidor.

#### Scenario: Levantar un ticket desde el navegador
- **WHEN** alguien abre el alta de tickets, escribe un título y una descripción y guarda
- **THEN** el ticket queda guardado con prioridad normal y su fecha de alta
- **AND** aparece en la lista de tickets

#### Scenario: Ticket sin título
- **WHEN** alguien intenta guardar un ticket sin título
- **THEN** el ticket no se guarda
- **AND** la pantalla señala que el título es obligatorio

#### Scenario: Prioridad que no existe
- **WHEN** se da de alta un ticket por la API con una prioridad distinta de baja, normal o alta
- **THEN** el alta se rechaza nombrando las prioridades válidas

### Requirement: Los tickets levantados se pueden consultar

El módulo SHALL mostrar la lista de tickets con su título, prioridad y fecha de alta, los más recientes primero, y SHALL permitir abrir un ticket para ver todos sus datos.

#### Scenario: Consultar la lista
- **WHEN** hay tickets levantados y se abre la lista
- **THEN** se ven con título, prioridad y fecha, los más recientes primero

#### Scenario: Los tickets sobreviven a un reinicio
- **WHEN** se levanta un ticket y el servidor se reinicia
- **THEN** el ticket sigue en la lista con los mismos datos

### Requirement: TI interno trae de fábrica los roles técnico de sistemas y solicitante

El módulo de TI interno SHALL traer dos roles de fábrica:

- **Técnico de sistemas**: levanta tickets y ve todos los tickets.
- **Solicitante**: levanta tickets y ve solo los que levantó.

Ambos SHALL quedar disponibles para asignar al cargar el módulo por primera vez, y SHALL poder editarse como cualquier otro rol.

Quien no tenga un rol que conceda ver tickets ni sea administrador NO SHALL ver tickets ni que el documento existe.

#### Scenario: Un técnico ve los tickets de todos
- **WHEN** un solicitante levanta un ticket y un técnico de sistemas abre la lista de tickets
- **THEN** el técnico ve ese ticket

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

### Requirement: Cada ticket registra quién lo levantó

Todo ticket SHALL registrar la cuenta que lo levantó, asignada por el servidor a partir de la sesión.

#### Scenario: Levantar un ticket con sesión iniciada
- **WHEN** un solicitante levanta un ticket
- **THEN** el ticket queda con ese solicitante como quien lo levantó
- **AND** aparece en su lista de tickets

#### Scenario: Levantar un ticket a nombre de otro
- **WHEN** se da de alta un ticket por la API enviando a otra cuenta como quien lo levanta
- **THEN** el ticket queda a nombre de la cuenta de la sesión

### Requirement: La descripción de un ticket tiene un máximo

La descripción de un ticket SHALL admitir hasta 10 000 caracteres.

#### Scenario: Descripción en el máximo
- **WHEN** alguien levanta un ticket con una descripción de 10 000 caracteres
- **THEN** el ticket se guarda

#### Scenario: Descripción sobre el máximo
- **WHEN** alguien levanta un ticket con una descripción de 10 001 caracteres
- **THEN** se rechaza señalando la descripción y su máximo
- **AND** no se guarda nada

