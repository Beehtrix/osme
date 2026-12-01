# estados-de-documento Specification

## Purpose
TBD - created by archiving change c0-3-1-el-ticket-se-atiende. Update Purpose after archive.
## Requirements
### Requirement: Un documento declara sus estados y sus transiciones

El sistema SHALL permitir que la declaración de un documento diga sus estados, cada uno con su etiqueta y su tono, cuál es el inicial y qué transiciones se permiten de un estado a otro.

El sistema SHALL publicar en la descripción del documento sus estados, el inicial y las transiciones permitidas. Un documento que no declara estados SHALL publicarse sin ellos y comportarse como hasta ahora.

Todo registro de un documento con estados SHALL nacer en el estado inicial. El sistema NO SHALL aceptar un estado enviado por quien da de alta.

#### Scenario: Alta de un documento con estados
- **WHEN** se da de alta un registro de un documento que declara estados
- **THEN** el registro queda en el estado inicial

#### Scenario: Quien da de alta intenta fijar el estado
- **WHEN** se da de alta un registro enviando un estado distinto del inicial
- **THEN** el registro se guarda en el estado inicial, no en el enviado

#### Scenario: Descripción de un documento con estados
- **WHEN** se pide la descripción de un documento que declara estados
- **THEN** la respuesta lista sus estados con etiqueta y tono, dice cuál es el inicial y qué transiciones se permiten

#### Scenario: Documento sin estados
- **WHEN** se pide la descripción de un documento que no declara estados
- **THEN** la respuesta no trae estados ni transiciones

### Requirement: El núcleo solo permite las transiciones declaradas

El sistema SHALL cambiar el estado de un registro solo cuando la transición del estado actual al pedido está declarada, y solo a una cuenta que puede modificar ese documento.

Ante una transición no declarada, el sistema SHALL rechazar el cambio diciendo a qué estados se puede pasar desde el actual, y NO SHALL guardar nada.

La comprobación SHALL hacerla el núcleo, igual para todo documento, sin que el paquete escriba código de estados.

El cambio de estado SHALL quedar en la bitácora de cambios como cualquier otra edición.

#### Scenario: Transición permitida
- **WHEN** una cuenta que puede modificar el documento pide una transición declarada
- **THEN** el registro queda en el estado nuevo
- **AND** la bitácora registra el estado anterior y el nuevo

#### Scenario: Transición no declarada
- **WHEN** se pide pasar un registro a un estado al que no hay transición desde el actual
- **THEN** el cambio se rechaza nombrando los estados a los que sí se puede pasar
- **AND** el registro sigue en su estado

#### Scenario: Estado que no existe
- **WHEN** se pide pasar un registro a un estado que el documento no declara
- **THEN** el cambio se rechaza
- **AND** el registro sigue en su estado

#### Scenario: Cuenta sin permiso de modificar
- **WHEN** una cuenta que ve el registro y no puede modificarlo pide una transición declarada
- **THEN** la respuesta indica falta de permiso
- **AND** el registro sigue en su estado

### Requirement: Un estado puede exigir campos

El sistema SHALL permitir que la declaración diga que un campo es obligatorio para entrar a un estado.

El sistema SHALL rechazar la transición a ese estado cuando el campo está vacío y no llega en la misma petición, señalando el campo, y NO SHALL guardar nada. Mientras el registro esté en ese estado, el sistema SHALL rechazar igual una modificación que deje vacío ese campo.

La descripción del documento SHALL decir qué campos exige cada estado.

Un campo que solo exigen estados posteriores al inicial NO SHALL capturarse al dar de alta: el sistema NO SHALL aceptar un valor enviado para él por quien da de alta, y la descripción SHALL decirlo.

#### Scenario: Entrar a un estado sin el campo que exige
- **WHEN** se pide pasar un registro a un estado que exige un campo, con ese campo vacío
- **THEN** el cambio se rechaza señalando ese campo como obligatorio
- **AND** el registro sigue en su estado

#### Scenario: Entrar a un estado enviando el campo que exige
- **WHEN** se pide la misma transición enviando el campo en la misma petición
- **THEN** el registro queda en el estado nuevo con ese campo guardado

#### Scenario: Vaciar el campo estando en el estado que lo exige
- **WHEN** se modifica un registro que está en un estado que exige un campo, dejando ese campo vacío
- **THEN** el cambio se rechaza señalando ese campo como obligatorio
- **AND** el registro queda como estaba

#### Scenario: Quien da de alta envía un campo que solo exige un estado posterior
- **WHEN** se da de alta un registro enviando un valor para un campo que solo exige un estado posterior al inicial
- **THEN** el registro se guarda con ese campo vacío
- **AND** la descripción del documento dice que ese campo no se captura al dar de alta

### Requirement: Un estado final no admite cambios

El sistema SHALL permitir que la declaración marque un estado como final. El sistema SHALL rechazar toda modificación de un registro que está en un estado final, sea de estado o de cualquier otro campo, y NO SHALL guardar nada.

La descripción del documento SHALL decir qué estados son finales. El sistema SHALL rechazar la declaración que marque como final un estado del que sale alguna transición.

#### Scenario: Modificar un registro en estado final
- **WHEN** una cuenta que puede modificar el documento envía un cambio a un registro en un estado final
- **THEN** el cambio se rechaza diciendo que el registro ya no admite cambios
- **AND** el registro queda como estaba

#### Scenario: Estado final con transición de salida
- **WHEN** un documento declara como final un estado del que sale una transición
- **THEN** la declaración se rechaza nombrando ese estado

### Requirement: Una declaración de estados mal hecha no carga

El sistema SHALL rechazar la declaración de un documento con estados que no diga cuál es el inicial, que declare una transición desde o hacia un estado que no existe, que repita un estado, o que exija un campo para un estado que no existe.

#### Scenario: Transición hacia un estado que no existe
- **WHEN** un documento declara una transición hacia un estado que no está entre los suyos
- **THEN** la declaración se rechaza nombrando ese estado

#### Scenario: Sin estado inicial
- **WHEN** un documento declara estados y ninguno como inicial
- **THEN** la declaración se rechaza

#### Scenario: Campo exigido por un estado que no existe
- **WHEN** un campo se declara obligatorio para un estado que el documento no tiene
- **THEN** la declaración se rechaza nombrando el campo y el estado

