## ADDED Requirements

### Requirement: La instalación siempre tiene una cuenta de sistema

El sistema SHALL tener siempre una cuenta de sistema, con el usuario `system` y el rol de administrador. Si al arrancar no existe, el servidor SHALL crearla, tenga o no empresa la instalación. La cuenta de sistema NO SHALL guardar nombre de persona: donde se muestra una cuenta, la interfaz SHALL nombrarla con un texto propio, traducible.

#### Scenario: Instalación nueva
- **WHEN** el servidor arranca por primera vez sobre una base vacía
- **THEN** existe la cuenta `system` con el rol de administrador y ninguna otra

#### Scenario: Instalación que ya tenía empresa
- **WHEN** el servidor arranca sobre una instalación con empresa y cuentas, creada antes de existir la cuenta de sistema
- **THEN** la cuenta `system` queda creada con el rol de administrador
- **AND** la empresa y las demás cuentas no cambian

#### Scenario: Segundo arranque
- **WHEN** el servidor se reinicia y la cuenta de sistema ya existe
- **THEN** sigue habiendo una sola, con la misma contraseña

#### Scenario: Cómo se muestra
- **WHEN** la cuenta de sistema entra a la aplicación
- **THEN** donde iría su nombre se lee el texto de la cuenta de sistema, en el idioma de la interfaz

### Requirement: La contraseña de la cuenta de sistema nace generada y temporal

Al crear la cuenta de sistema, el servidor SHALL generar al azar su contraseña: veinte caracteres en grupos separados por guion, sin los que se confunden entre sí, que cumple las reglas de contraseña. SHALL escribirla una sola vez, en la consola y el registro del servidor, y NO SHALL entregarla por ninguna otra vía. La contraseña SHALL ser temporal: quien entra con ella solo puede cambiarla.

#### Scenario: Entrar con la contraseña del registro
- **WHEN** alguien entra con el usuario `system` y la contraseña que aparece en el registro del servidor
- **THEN** la única pantalla que ve es la de cambiar contraseña

#### Scenario: La contraseña no sale por la API
- **WHEN** alguien, con sesión o sin ella, consulta el estado, la lista de cuentas o cualquier otra ruta
- **THEN** ninguna respuesta trae la contraseña de la cuenta de sistema ni ningún dato derivado de ella

#### Scenario: No se vuelve a escribir
- **WHEN** el servidor se reinicia con la cuenta de sistema ya creada
- **THEN** el registro de ese arranque no trae ninguna contraseña

### Requirement: La contraseña de la cuenta de sistema se restablece desde el servidor

El servidor SHALL, cuando se arranca con el argumento de restablecimiento, generar una contraseña temporal nueva para la cuenta de sistema con la misma forma que la inicial, escribirla en la consola y el registro, terminar todas las sesiones de esa cuenta y seguir arrancando. Sin ese argumento, un arranque NO SHALL cambiar la contraseña de la cuenta de sistema.

#### Scenario: Restablecer
- **WHEN** quien tiene acceso al servidor lo arranca con el argumento de restablecimiento
- **THEN** el registro muestra una contraseña temporal nueva para `system`
- **AND** la contraseña anterior deja de servir
- **AND** una sesión de `system` que estaba abierta deja de valer

#### Scenario: Arranque normal
- **WHEN** el servidor se arranca sin el argumento
- **THEN** la contraseña de `system` sigue siendo la misma

#### Scenario: Entrar tras restablecer
- **WHEN** alguien entra con `system` y la contraseña temporal nueva
- **THEN** la única pantalla que ve es la de cambiar contraseña
- **AND** la empresa, las cuentas y los roles siguen como estaban

### Requirement: La cuenta de sistema no se modifica desde Usuarios

El sistema SHALL mostrar la cuenta de sistema en la lista de usuarios, señalada como cuenta de sistema. El sistema NO SHALL permitir a ninguna cuenta cambiarle los roles, desactivarla, ponerle contraseña temporal ni desbloquearla. El freno por intentos fallidos SHALL aplicarle igual que a las demás cuentas. La cuenta de sistema SHALL poder cambiar su propia contraseña presentando la actual.

#### Scenario: Renglón de la cuenta de sistema
- **WHEN** alguien con la vista Usuarios mira la lista de cuentas
- **THEN** ve la cuenta de sistema señalada como tal y sin ninguna acción

#### Scenario: Intentar desactivarla
- **WHEN** una cuenta administradora envía desactivar la cuenta de sistema
- **THEN** el cambio se rechaza
- **AND** la cuenta de sistema sigue activa y como administrador

#### Scenario: Intentar ponerle contraseña temporal o quitarle el rol
- **WHEN** una cuenta administradora envía una contraseña temporal o un cambio de roles para la cuenta de sistema
- **THEN** el cambio se rechaza
- **AND** su contraseña y sus roles quedan como estaban

#### Scenario: Cinco fallos sobre la cuenta de sistema
- **WHEN** se falla cinco veces seguidas la contraseña de `system` y enseguida se escribe la correcta
- **THEN** la entrada se rechaza
- **AND** pasados quince minutos la contraseña correcta entra

#### Scenario: Intentar desbloquearla
- **WHEN** la cuenta de sistema está bloqueada y una cuenta administradora envía desbloquearla
- **THEN** el cambio se rechaza y sigue bloqueada

#### Scenario: Quien no tiene la vista Usuarios
- **WHEN** una cuenta sin la vista Usuarios pide la lista de cuentas
- **THEN** la petición se rechaza
- **AND** no recibe ningún dato de la cuenta de sistema

### Requirement: El usuario de la cuenta de sistema está reservado

El sistema NO SHALL permitir crear una cuenta de persona con el usuario `system`, sin distinguir mayúsculas. Si al arrancar existe una cuenta de persona con ese usuario, el servidor NO SHALL arrancar, SHALL decir el motivo en la consola y el registro, y NO SHALL modificar esa cuenta.

#### Scenario: Crear una cuenta con el usuario reservado
- **WHEN** alguien con la vista Usuarios crea una cuenta con el usuario `System`
- **THEN** el alta se rechaza señalando el usuario
- **AND** no se crea ninguna cuenta

#### Scenario: Instalación con una persona llamada system
- **WHEN** el servidor arranca sobre una instalación anterior que tiene una cuenta de persona con el usuario `system`
- **THEN** el servidor se detiene y el registro nombra el choque
- **AND** esa cuenta queda igual y no se crea ninguna otra

## MODIFIED Requirements

### Requirement: La lista de usuarios ofrece las acciones de cada cuenta
La interfaz SHALL ofrecer en cada renglón de la lista de usuarios, salvo en el de la cuenta propia y en el de la cuenta de sistema, editar la cuenta y un menú con poner contraseña temporal, desbloquear cuando la cuenta está bloqueada, y desactivar o reactivar según su estado. Desbloquear y reactivar SHALL actuar desde la lista; desactivar SHALL pedir confirmación en el mismo renglón; editar y poner contraseña temporal SHALL llevar a la pantalla de la cuenta. La lista NO SHALL mostrar ningún formulario.

#### Scenario: Desactivar desde la lista
- **WHEN** elige desactivar una cuenta en el menú de su renglón y confirma
- **THEN** la cuenta queda inactiva y el renglón lo muestra, sin salir de la lista

#### Scenario: Cancelar la confirmación
- **WHEN** elige desactivar y cancela
- **THEN** la cuenta no cambia

#### Scenario: Contraseña temporal desde la lista
- **WHEN** elige poner contraseña temporal en el menú de un renglón
- **THEN** ve la pantalla de esa cuenta con el campo de contraseña temporal abierto

#### Scenario: Cuenta propia
- **WHEN** mira el renglón de su propia cuenta
- **THEN** no hay acciones, solo la leyenda de que es su cuenta

#### Scenario: Cuenta de sistema
- **WHEN** una persona administradora mira el renglón de la cuenta de sistema
- **THEN** no hay acciones, solo la leyenda de que es la cuenta de sistema

### Requirement: Desactivar una cuenta le quita el acceso a todo de inmediato

El sistema SHALL permitir, a quien tiene la vista Usuarios, desactivar y reactivar otra cuenta que no sea la de sistema. Al desactivarla, el sistema SHALL terminar todas sus sesiones y NO SHALL aceptar entradas a esa cuenta.

La cuenta desactivada SHALL conservarse, con sus roles y con lo que haya creado.

El sistema NO SHALL permitir a nadie desactivar su propia cuenta.

El sistema SHALL permitir desactivar o quitar el rol de administrador a cualquier cuenta de persona, aunque sea la única persona administradora activa: la cuenta de sistema sigue como administrador.

#### Scenario: Desactivar a quien tiene sesión abierta
- **WHEN** alguien con la vista Usuarios desactiva una cuenta que tiene una sesión abierta
- **THEN** la siguiente petición de esa sesión se rechaza por falta de sesión
- **AND** no recibe ningún dato

#### Scenario: Lo creado por la cuenta se conserva
- **WHEN** se desactiva una cuenta que había levantado tickets
- **THEN** esos tickets siguen en la lista de quien puede verlos

#### Scenario: Reactivar
- **WHEN** alguien con la vista Usuarios reactiva una cuenta
- **THEN** esa persona puede entrar otra vez con sus mismos roles

#### Scenario: Desactivarse a sí mismo
- **WHEN** alguien con la vista Usuarios intenta desactivar su propia cuenta, aunque haya otros administradores
- **THEN** el cambio se rechaza
- **AND** su cuenta sigue activa

#### Scenario: Única persona administradora
- **WHEN** alguien con la vista Usuarios desactiva o le quita el rol de administrador a la única cuenta de persona que es administradora
- **THEN** el cambio se acepta
- **AND** la cuenta de sistema sigue activa y como administrador
