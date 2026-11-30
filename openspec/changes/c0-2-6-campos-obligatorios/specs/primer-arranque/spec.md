## MODIFIED Requirements

### Requirement: El alta inicial se llena en cuatro pasos

El sistema SHALL pedir los datos del alta inicial en cuatro pasos, uno a la vez y en este orden: Empresa (nombre de la empresa), Tu cuenta (nombre, apellido paterno y apellido materno opcional), Acceso (usuario, contraseña y repetir contraseña) y Revisar. Cuando el servidor exige el código de instalación, el sistema SHALL pedirlo en el paso Acceso, y NO SHALL pedirlo cuando no lo exige.

El sistema SHALL decir en todo momento qué paso se está llenando y cuántos son, SHALL marcar los pasos ya hechos, y SHALL permitir avanzar y retroceder entre pasos conservando lo escrito, y SHALL dejar el cursor en el primer campo del paso que llega.

El sistema SHALL señalar con un asterisco cada dato obligatorio del paso, y NO SHALL avanzar mientras falte alguno: SHALL marcar cada obligatorio vacío con el motivo y poner el cursor en el primero. Avanzar NO SHALL juzgar nada más de lo escrito. Retroceder NO SHALL exigir nada.

#### Scenario: Primer paso
- **WHEN** alguien abre el sistema recién instalado
- **THEN** ve el paso Empresa, que pide solo el nombre de la empresa, y la indicación "Paso 1 de 4"
- **AND** no se le ofrece crear la empresa ni volver a un paso anterior

#### Scenario: Avanzar al paso siguiente
- **WHEN** escribe el nombre de la empresa y avanza
- **THEN** ve el paso Tu cuenta y ya no los campos del paso Empresa
- **AND** el paso Empresa queda marcado como hecho, con el nombre que escribió

#### Scenario: Avanzar sin un dato obligatorio
- **WHEN** en el paso Tu cuenta deja vacío el apellido paterno y avanza
- **THEN** sigue en el paso Tu cuenta, con el apellido paterno marcado con "Este dato es obligatorio." y el cursor en él
- **AND** no se envía nada al servidor

#### Scenario: El dato opcional no frena
- **WHEN** en el paso Tu cuenta deja vacío el apellido materno y avanza
- **THEN** ve el paso Acceso

#### Scenario: Avanzar no juzga el formato
- **WHEN** en el paso Acceso escribe un usuario de formato inválido, con todo lo obligatorio lleno, y avanza
- **THEN** ve la revisión

#### Scenario: Retroceder conserva lo escrito
- **WHEN** llega a la revisión y retrocede paso por paso hasta el primero
- **THEN** cada paso muestra lo que se había escrito en él

#### Scenario: Retroceder con un obligatorio vacío
- **WHEN** en el paso Acceso, sin haber escrito nada, retrocede
- **THEN** ve el paso Tu cuenta, sin ningún dato marcado

#### Scenario: El cursor al cambiar de paso
- **WHEN** la persona avanza o retrocede a un paso que pide datos
- **THEN** el cursor queda en el primer campo de ese paso

#### Scenario: Código de instalación cuando el servidor lo exige
- **WHEN** el servidor exige el código de instalación y la persona llega al paso Acceso
- **THEN** el paso pide también el código de instalación

#### Scenario: Sin código de instalación cuando el servidor no lo exige
- **WHEN** el servidor no exige el código de instalación y la persona llega al paso Acceso
- **THEN** el paso no pide ningún código
