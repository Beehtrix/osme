## ADDED Requirements

### Requirement: La entrada puede recordar el usuario en el navegador

El sistema SHALL ofrecer en la pantalla de entrada la opción de recordar el usuario en ese navegador, sin elegir la primera vez. Al entrar con éxito con la opción elegida, el sistema SHALL recordar el usuario tal como el sistema lo conoce, no como se tecleó; al entrar con éxito sin ella, SHALL olvidar el que tuviera recordado. Una entrada rechazada NO SHALL recordar ni olvidar nada.

Con un usuario recordado, la pantalla de entrada SHALL abrir con ese usuario escrito, la opción elegida y el cursor en la contraseña. Lo guardado que no tenga forma de usuario SHALL contar como que no hay ninguno recordado. Mientras la entrada viaja al servidor, la opción NO SHALL poder cambiarse. El sistema NO SHALL guardar la contraseña en el navegador en ningún caso.

#### Scenario: Primera vez en un navegador
- **WHEN** alguien abre la pantalla de entrada en un navegador que no recuerda ningún usuario
- **THEN** el usuario está vacío y la opción de recordarlo sin elegir

#### Scenario: Entrar eligiendo recordar el usuario
- **WHEN** una persona elige recordar su usuario y entra con usuario y contraseña correctos
- **THEN** la próxima vez que se abre la entrada en ese navegador su usuario ya está escrito, la opción elegida y el cursor en la contraseña
- **AND** la contraseña está vacía

#### Scenario: La contraseña no se guarda
- **WHEN** una persona elige recordar su usuario y entra
- **THEN** lo que el navegador guarda contiene su usuario y no contiene su contraseña

#### Scenario: Entrada rechazada
- **WHEN** una persona elige recordar su usuario y la entrada se rechaza
- **THEN** no se recuerda el usuario que escribió
- **AND** el que ya estuviera recordado sigue recordado

#### Scenario: Entrar sin elegir recordar
- **WHEN** una persona con un usuario recordado quita la opción y entra con éxito
- **THEN** ese navegador ya no recuerda ningún usuario

#### Scenario: Se recuerda el usuario como el sistema lo conoce
- **WHEN** una persona elige recordar su usuario, lo teclea con mayúsculas o con espacios alrededor y entra con éxito
- **THEN** el usuario recordado es el que el sistema tiene para esa cuenta

#### Scenario: Lo guardado no tiene forma de usuario
- **WHEN** alguien abre la pantalla de entrada en un navegador donde lo guardado como usuario recordado no tiene forma de usuario
- **THEN** el usuario está vacío, la opción sin elegir y el cursor en ningún campo

#### Scenario: La opción no cambia mientras la entrada viaja
- **WHEN** una persona envía la entrada y el servidor todavía no responde
- **THEN** la opción de recordar el usuario no se puede cambiar

#### Scenario: Navegador sin almacenamiento
- **WHEN** una persona elige recordar su usuario en un navegador que no deja guardar nada y entra con usuario y contraseña correctos
- **THEN** entra
- **AND** la próxima vez la entrada abre con el usuario vacío
