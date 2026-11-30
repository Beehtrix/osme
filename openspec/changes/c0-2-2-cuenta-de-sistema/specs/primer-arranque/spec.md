## MODIFIED Requirements

### Requirement: Una instalación vacía pide crear la empresa y su administrador

El sistema SHALL, mientras no exista ninguna empresa, ofrecer a la cuenta de sistema con sesión iniciada y contraseña propia, como única pantalla, el alta inicial, que pide el nombre de la empresa y el nombre, apellido paterno, apellido materno (opcional), usuario y contraseña de la cuenta de administrador. De la empresa NO SHALL pedir ningún otro dato. El nombre de la empresa SHALL tener como máximo 200 caracteres y cada parte del nombre de la persona 100.

Al completarla, el sistema SHALL crear la empresa y la cuenta de administrador juntas o ninguna. La cuenta de sistema SHALL seguir con su sesión, y la cuenta de administrador SHALL poder entrar con el usuario y la contraseña escritos en el alta.

La contraseña del administrador SHALL cumplir las mismas reglas que cualquier otra.

#### Scenario: Primer arranque
- **WHEN** alguien abre el sistema recién instalado
- **THEN** ve la pantalla de entrada y ninguna otra

#### Scenario: La cuenta de sistema llega al alta inicial
- **WHEN** la cuenta de sistema entra con la contraseña temporal del registro y la cambia por una propia, en una instalación sin empresa
- **THEN** ve la pantalla de alta inicial y ninguna otra

#### Scenario: Alta inicial completa
- **WHEN** la cuenta de sistema llena el nombre de la empresa y los datos del administrador con una contraseña válida y guarda
- **THEN** la empresa y la cuenta quedan creadas
- **AND** la cuenta de sistema queda dentro de la aplicación con la misma sesión
- **AND** la persona administradora puede entrar con el usuario y la contraseña escritos en el alta

#### Scenario: Contraseña que no cumple las reglas
- **WHEN** intenta completar el alta inicial con una contraseña que no cumple las reglas
- **THEN** el alta se rechaza señalando la contraseña
- **AND** no se crea ni la empresa ni la cuenta

#### Scenario: Usuario reservado para el administrador
- **WHEN** intenta completar el alta inicial dando a la cuenta de administrador el usuario de la cuenta de sistema
- **THEN** el alta se rechaza señalando el usuario
- **AND** no se crea ni la empresa ni la cuenta

### Requirement: Nada más funciona hasta completar el alta inicial

El sistema NO SHALL atender, mientras no exista empresa, ninguna operación distinta de consultar el estado de la instalación, entrar, salir, cambiar la contraseña propia y completar el alta inicial.

El sistema NO SHALL tener ninguna contraseña de fábrica. Mientras no exista empresa, la única cuenta SHALL ser la de sistema.

#### Scenario: Consultar documentos antes del alta inicial
- **WHEN** la cuenta de sistema, con sesión, pide la lista de cualquier documento en una instalación sin empresa
- **THEN** la respuesta indica que falta el alta inicial
- **AND** no devuelve ningún dato ni la lista de documentos disponibles

#### Scenario: Entrar antes del alta inicial con la cuenta de sistema
- **WHEN** se inicia sesión con la cuenta de sistema y su contraseña en una instalación sin empresa
- **THEN** la entrada se acepta

#### Scenario: Entrar antes del alta inicial con otro usuario
- **WHEN** se intenta iniciar sesión con cualquier otro usuario en una instalación sin empresa
- **THEN** la entrada se rechaza igual que una contraseña equivocada

#### Scenario: Estado sin sesión antes del alta inicial
- **WHEN** alguien sin sesión consulta el estado de una instalación sin empresa
- **THEN** la respuesta dice que no hay sesión
- **AND** no trae ninguna contraseña ni dato de la cuenta de sistema

### Requirement: El alta inicial ocurre una sola vez

El sistema SHALL aceptar el alta inicial solo de la cuenta de sistema, con sesión iniciada y contraseña propia, venga de la máquina que venga. El sistema SHALL rechazarla cuando ya exista una empresa, y NO SHALL modificar la empresa ni las cuentas existentes.

#### Scenario: Segundo intento de alta inicial
- **WHEN** se envía el alta inicial a una instalación que ya tiene empresa
- **THEN** la petición se rechaza
- **AND** la empresa y las cuentas existentes no cambian

#### Scenario: Dos altas iniciales al mismo tiempo
- **WHEN** llegan dos altas iniciales simultáneas de la cuenta de sistema a una instalación sin empresa
- **THEN** una se acepta y la otra se rechaza
- **AND** queda una sola empresa y una sola cuenta de administrador personal

#### Scenario: Alta inicial sin sesión
- **WHEN** alguien sin sesión envía el alta inicial a una instalación sin empresa, desde la máquina del servidor o desde otra
- **THEN** la petición se rechaza por falta de sesión
- **AND** no se crea ni la empresa ni la cuenta

#### Scenario: Alta inicial con la contraseña temporal sin cambiar
- **WHEN** la cuenta de sistema entra con la contraseña temporal y envía el alta inicial sin haberla cambiado
- **THEN** la petición se rechaza indicando que debe cambiar la contraseña
- **AND** no se crea ni la empresa ni la cuenta

## REMOVED Requirements

### Requirement: Desde otra máquina, el alta inicial pide el código de instalación

**Reason**: La contraseña temporal de la cuenta de sistema, que solo aparece en la consola y el registro del servidor, ya prueba que quien da de alta la instalación tiene acceso al servidor, desde cualquier máquina (`documents/decisiones/0029-cuenta-de-sistema.md`, que reemplaza el punto 9 de la 0021).

**Migration**: Quien instala lee en el registro del servidor la contraseña temporal de la cuenta de sistema en lugar del código de instalación, entra con ella, la cambia y completa el alta inicial. Una instalación que ya tiene empresa no hace nada.
