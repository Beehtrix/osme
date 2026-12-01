## ADDED Requirements

### Requirement: Todo documento declarado se puede modificar por la misma API

El sistema SHALL ofrecer para cualquier documento declarado, con la misma ruta y la misma forma de respuesta, la modificación de un registro: cambia los campos enviados y deja los demás como estaban.

El sistema SHALL aplicar a lo enviado las mismas reglas que al alta: rechazar, señalando el campo y sin guardar nada, un obligatorio que quede vacío, un valor fuera de las opciones, uno que exceda la longitud máxima y un campo que la declaración no tiene. Como en el alta, un campo con valor por omisión que llega vacío SHALL quedar con ese valor, no vacío.

El sistema NO SHALL aceptar valores enviados por quien llama para el identificador, la fecha y la cuenta de creación, la empresa ni ningún campo de solo lectura.

Cada modificación SHALL registrar la cuenta que la hizo y la fecha, asignadas por el servidor, y SHALL subir en uno la versión del registro.

#### Scenario: Modificar un campo
- **WHEN** una cuenta que puede modificar el documento cambia un campo de un registro
- **THEN** la respuesta trae el registro con el valor nuevo, los demás campos iguales y la versión siguiente
- **AND** el instante de la modificación es el del reloj del servidor al hacerla
- **AND** el registro queda con esa cuenta y esa fecha como última modificación

#### Scenario: Dejar vacío un obligatorio
- **WHEN** se modifica un registro dejando vacío un campo obligatorio
- **THEN** la respuesta es un rechazo que nombra ese campo
- **AND** el registro queda como estaba

#### Scenario: Dejar vacío un campo con valor por omisión
- **WHEN** se modifica un registro enviando vacío un campo de opción que tiene valor por omisión
- **THEN** el registro queda con el valor por omisión en ese campo

#### Scenario: Valor fuera de las opciones al modificar
- **WHEN** se modifica un registro con un valor que no está entre las opciones de un campo
- **THEN** la respuesta es un rechazo que nombra ese campo y sus opciones válidas

#### Scenario: Quien llama intenta cambiar al autor
- **WHEN** se modifica un registro enviando otra cuenta como creadora u otra fecha de creación
- **THEN** el registro conserva su autor y su fecha de creación

#### Scenario: Modificar un registro que no existe
- **WHEN** se modifica un identificador que no corresponde a ningún registro
- **THEN** la respuesta indica que no se encontró

### Requirement: Modificar exige su propio permiso

El sistema SHALL permitir modificar un registro solo a las cuentas con el permiso de modificar ese documento, y solo sobre los registros que la cuenta puede ver.

Ante una cuenta que puede ver el registro pero no modificar el documento, el sistema SHALL rechazar indicando falta de permiso. Ante una cuenta que no puede ver el registro, SHALL responder igual que si no existiera. En ningún caso SHALL guardar nada.

La descripción de un documento SHALL decir si la cuenta que la pide puede modificarlo.

#### Scenario: Ver sin modificar
- **WHEN** una cuenta que ve un documento y no tiene permiso de modificarlo envía un cambio a un registro
- **THEN** la respuesta indica falta de permiso
- **AND** el registro queda como estaba

#### Scenario: Modificar un registro ajeno con alcance a los propios
- **WHEN** una cuenta con permiso de modificar y alcance a los propios envía un cambio a un registro que creó otra cuenta
- **THEN** la respuesta indica que no se encontró, igual que para un registro que no existe
- **AND** el registro queda como estaba

#### Scenario: Modificar sin sesión
- **WHEN** se envía un cambio sin sesión iniciada
- **THEN** la respuesta indica que falta iniciar sesión
- **AND** no dice si el registro existe

### Requirement: Dos ediciones simultáneas no se pisan

Quien modifica un registro SHALL decir qué versión leyó. El sistema SHALL guardar el cambio solo si esa es la versión vigente del registro.

Cuando la versión enviada no es la vigente, el sistema SHALL rechazar el cambio diciendo que el registro cambió, y NO SHALL guardar nada. Un cambio sin versión SHALL rechazarse.

#### Scenario: El segundo guarda sobre una versión vieja
- **WHEN** dos cuentas leen el mismo registro, la primera lo modifica y la segunda envía su cambio con la versión que leyó
- **THEN** el cambio de la segunda se rechaza diciendo que el registro cambió
- **AND** el registro conserva lo que guardó la primera

#### Scenario: Dos cambios al mismo tiempo
- **WHEN** llegan a la vez dos cambios con la misma versión
- **THEN** uno se guarda y el otro se rechaza

#### Scenario: Cambio sin versión
- **WHEN** se envía un cambio que no dice qué versión leyó
- **THEN** se rechaza señalando que falta la versión
- **AND** el registro queda como estaba

### Requirement: Un campo puede apuntar a una cuenta

El sistema SHALL permitir que un documento declare un campo cuyo valor es una cuenta de la instalación.

El sistema SHALL aceptar en ese campo solo una cuenta de persona, activa, que puede modificar ese documento, y SHALL rechazar cualquier otro valor señalando el campo. La cuenta de sistema NO SHALL aceptarse ni ofrecerse, aunque sea administradora.

Todo registro SHALL nacer con el campo vacío: el sistema NO SHALL aceptar un valor enviado para él por quien da de alta, y la descripción del documento SHALL decir que el campo no se captura al dar de alta.

La comprobación de la cuenta SHALL hacerse dentro de la misma operación que guarda el cambio, de modo que muchas asignaciones a la vez no se estorben entre sí. Un campo de cuenta que no es obligatorio SHALL poder volver a quedar vacío.

El sistema NO SHALL cambiar el valor ya guardado cuando esa cuenta se desactiva o deja de poder modificar el documento: el registro la sigue mostrando y la cuenta deja de estar en la lista de las que el campo acepta.

El sistema SHALL entregar, a quien puede modificar el documento, la lista de cuentas que el campo acepta, cada una solo con su identificador y su nombre. NO SHALL entregar esa lista a quien no puede modificar el documento, ni incluir en ella el usuario, los roles ni ningún otro dato de las cuentas.

Al entregar un registro, el sistema SHALL acompañar el campo con el nombre de la cuenta, para quien puede ver el registro.

#### Scenario: Apuntar a una cuenta que puede modificar
- **WHEN** se guarda en el campo una cuenta activa que puede modificar el documento
- **THEN** el registro queda con esa cuenta
- **AND** al consultarlo trae su nombre

#### Scenario: Apuntar a una cuenta que no puede modificar
- **WHEN** se guarda en el campo una cuenta que no puede modificar el documento, una desactivada o un identificador que no es de ninguna cuenta
- **THEN** el cambio se rechaza señalando el campo
- **AND** el registro queda como estaba

#### Scenario: Vaciar el campo
- **WHEN** se modifica un registro dejando vacío un campo de cuenta que no es obligatorio
- **THEN** el registro queda sin cuenta en ese campo

#### Scenario: Quien da de alta intenta fijar la cuenta
- **WHEN** una cuenta da de alta un registro enviando una cuenta en el campo, sea válida o no
- **THEN** el registro se guarda con el campo vacío

#### Scenario: Apuntar a la cuenta de sistema
- **WHEN** se guarda en el campo la cuenta de sistema
- **THEN** el cambio se rechaza señalando el campo
- **AND** la cuenta de sistema no está en la lista de las que el campo acepta

#### Scenario: Muchas asignaciones a la vez
- **WHEN** llegan a la vez más asignaciones que conexiones tiene el servidor con la base
- **THEN** todas se guardan

#### Scenario: La cuenta guardada se desactiva
- **WHEN** se desactiva una cuenta que está guardada en el campo de un registro
- **THEN** el registro sigue mostrando esa cuenta por su nombre
- **AND** la cuenta ya no está en la lista de las que el campo acepta

#### Scenario: Lista de cuentas para quien puede modificar
- **WHEN** una cuenta que puede modificar el documento, sin la vista Usuarios, pide las cuentas que el campo acepta
- **THEN** recibe las cuentas activas que pueden modificar el documento, con identificador y nombre
- **AND** no recibe usuarios ni roles

#### Scenario: Lista de cuentas para quien no puede modificar
- **WHEN** una cuenta que ve el documento y no puede modificarlo pide esa lista
- **THEN** la petición se rechaza
- **AND** no recibe ninguna cuenta
