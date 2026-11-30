## ADDED Requirements

### Requirement: El alta inicial se llena en cuatro pasos

El sistema SHALL pedir los datos del alta inicial en cuatro pasos, uno a la vez y en este orden: Empresa (nombre de la empresa), Tu cuenta (nombre, apellido paterno y apellido materno opcional), Acceso (usuario, contraseña y repetir contraseña) y Revisar. Cuando el servidor exige el código de instalación, el sistema SHALL pedirlo en el paso Acceso, y NO SHALL pedirlo cuando no lo exige.

El sistema SHALL decir en todo momento qué paso se está llenando y cuántos son, SHALL marcar los pasos ya hechos, y SHALL permitir avanzar y retroceder entre pasos conservando lo escrito, y SHALL dejar el cursor en el primer campo del paso que llega. Avanzar NO SHALL juzgar lo escrito.

#### Scenario: Primer paso
- **WHEN** alguien abre el sistema recién instalado
- **THEN** ve el paso Empresa, que pide solo el nombre de la empresa, y la indicación "Paso 1 de 4"
- **AND** no se le ofrece crear la empresa ni volver a un paso anterior

#### Scenario: Avanzar al paso siguiente
- **WHEN** escribe el nombre de la empresa y avanza
- **THEN** ve el paso Tu cuenta y ya no los campos del paso Empresa
- **AND** el paso Empresa queda marcado como hecho, con el nombre que escribió

#### Scenario: Retroceder conserva lo escrito
- **WHEN** llega a la revisión y retrocede paso por paso hasta el primero
- **THEN** cada paso muestra lo que se había escrito en él

#### Scenario: El cursor al cambiar de paso
- **WHEN** la persona avanza o retrocede a un paso que pide datos
- **THEN** el cursor queda en el primer campo de ese paso

#### Scenario: Código de instalación cuando el servidor lo exige
- **WHEN** el servidor exige el código de instalación y la persona llega al paso Acceso
- **THEN** el paso pide también el código de instalación

#### Scenario: Sin código de instalación cuando el servidor no lo exige
- **WHEN** el servidor no exige el código de instalación y la persona llega al paso Acceso
- **THEN** el paso no pide ningún código

### Requirement: Nada se crea antes de confirmar la revisión

El sistema SHALL mostrar en el paso Revisar el nombre de la empresa, el nombre completo de la persona y su usuario, y SHALL crear la empresa y la cuenta de administrador solo cuando la persona lo confirma en ese paso. La revisión NO SHALL mostrar la contraseña ni el código de instalación.

#### Scenario: Revisión de lo escrito
- **WHEN** la persona llena los tres primeros pasos y avanza
- **THEN** ve el nombre de la empresa, su nombre completo y su usuario
- **AND** la revisión no muestra la contraseña ni el código de instalación

#### Scenario: Nada se envía antes de confirmar
- **WHEN** la persona recorre los pasos hasta la revisión sin confirmar
- **THEN** no se ha creado ninguna empresa ni cuenta

#### Scenario: Confirmar la revisión
- **WHEN** la persona confirma la revisión con datos válidos
- **THEN** la empresa y la cuenta quedan creadas con lo escrito en los pasos
- **AND** queda dentro de la aplicación

### Requirement: Un dato rechazado devuelve al paso donde se pidió

El sistema SHALL, cuando el alta inicial se rechaza por uno o más datos, llevar a la persona al primer paso que tenga un dato rechazado, marcar cada dato rechazado con su motivo, poner el cursor en el primero de ese paso y conservar todo lo escrito.

El sistema SHALL, cuando las dos contraseñas escritas no coinciden, detener el alta antes de enviarla y llevar a la persona al paso Acceso.

#### Scenario: Rechazo de un dato del paso Acceso
- **WHEN** la persona confirma la revisión con un usuario de formato inválido y una contraseña que no cumple las reglas
- **THEN** vuelve al paso Acceso, con el usuario marcado, las reglas incumplidas marcadas y el cursor en el usuario
- **AND** lo escrito sigue ahí

#### Scenario: Rechazo de un dato de un paso anterior
- **WHEN** la persona confirma la revisión y el servidor rechaza el nombre de la empresa y la contraseña
- **THEN** vuelve al paso Empresa, con el nombre de la empresa marcado y el cursor en él

#### Scenario: Contraseñas que no coinciden
- **WHEN** la persona confirma la revisión habiendo escrito dos contraseñas distintas
- **THEN** vuelve al paso Acceso, con la repetición marcada como distinta
- **AND** no se envía nada al servidor

#### Scenario: Código de instalación equivocado
- **WHEN** la persona confirma la revisión con un código de instalación equivocado
- **THEN** ve el aviso de que el código no es correcto
- **AND** no se crea ninguna empresa ni cuenta
