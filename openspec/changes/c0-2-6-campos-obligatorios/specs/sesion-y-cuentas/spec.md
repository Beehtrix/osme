## ADDED Requirements

### Requirement: Los formularios de acceso señalan y exigen lo obligatorio

El sistema SHALL señalar con un asterisco rojo junto a la etiqueta cada dato obligatorio del cambio de contraseña, del alta de cuenta, de la contraseña temporal de una cuenta y del formulario de rol, y SHALL rotular "(opcional)" el dato que puede quedar vacío.

El sistema NO SHALL avanzar de paso ni enviar ninguno de esos formularios mientras falte un dato obligatorio de lo que está en pantalla: SHALL marcar cada obligatorio vacío con el motivo, SHALL poner el cursor en el primero y SHALL conservar lo escrito. El botón SHALL seguir activo.

La entrada SHALL frenar igual con el usuario o la contraseña vacíos, y NO SHALL llevar asteriscos.

#### Scenario: Alta de cuenta sin un dato obligatorio
- **WHEN** en el paso Datos del alta de cuenta deja vacío el usuario y avanza
- **THEN** sigue en el paso Datos, con el usuario marcado con "Este dato es obligatorio." y el cursor en él
- **AND** no se envía nada al servidor

#### Scenario: Alta de cuenta con lo obligatorio lleno
- **WHEN** en el paso Datos llena nombre, apellido paterno y usuario, deja vacío el apellido materno y avanza
- **THEN** ve el paso Roles

#### Scenario: Entrada sin contraseña
- **WHEN** en la entrada escribe el usuario, deja vacía la contraseña y pulsa Entrar
- **THEN** la contraseña queda marcada con "Este dato es obligatorio."
- **AND** no se envía nada al servidor ni cuenta como intento fallido
- **AND** la entrada no muestra ningún asterisco

#### Scenario: Rol sin nombre
- **WHEN** guarda un rol con el nombre vacío
- **THEN** el nombre queda marcado con "Este dato es obligatorio."
- **AND** no se envía nada al servidor

#### Scenario: El servidor sigue decidiendo
- **WHEN** alguien envía al servidor, sin pasar por la interfaz, un alta de cuenta sin apellido paterno
- **THEN** el servidor la rechaza y no crea la cuenta
