## MODIFIED Requirements

### Requirement: El formulario de alta se dibuja a partir de la descripción

La interfaz SHALL mostrar, para cualquier documento, un formulario de alta con un control por cada campo que se puede capturar, elegido según el tipo del campo, con su etiqueta y con los obligatorios señalados.

La interfaz SHALL señalar cada campo obligatorio con un asterisco rojo junto a su etiqueta, y SHALL decir a los lectores de pantalla que el campo es obligatorio. La interfaz NO SHALL rotular un campo obligatorio con la palabra "obligatorio".

Los campos de solo lectura NO SHALL aparecer como capturables en el alta.

Cada control SHALL poder usarse solo con teclado y SHALL tener su etiqueta asociada.

#### Scenario: Formulario de un documento
- **WHEN** se abre el alta de un documento
- **THEN** aparece un control por cada campo capturable, del tipo que corresponde
- **AND** cada campo obligatorio lleva un asterisco junto a su etiqueta y ninguno el texto "(obligatorio)"

#### Scenario: Campo que puede quedar vacío
- **WHEN** se abre el alta de un documento que tiene un campo no obligatorio
- **THEN** ese campo no lleva asterisco

#### Scenario: Un campo nuevo aparece sin tocar la interfaz
- **WHEN** a la declaración de un documento se le agrega un campo y se recarga la pantalla
- **THEN** el formulario y la lista muestran el campo nuevo
- **AND** no se modificó ningún archivo de la interfaz

### Requirement: Guardar muestra el resultado, sea éxito o rechazo

Al guardar, la interfaz SHALL llevar a la lista con el registro nuevo visible cuando el servidor acepte, y SHALL mostrar junto a cada campo el motivo del rechazo cuando el servidor rechace, conservando lo ya capturado.

La interfaz NO SHALL enviar un formulario al que le falte un campo obligatorio: SHALL marcar cada obligatorio vacío con el motivo, SHALL poner el cursor en el primero y SHALL conservar lo capturado. El botón de guardar SHALL seguir activo.

La interfaz NO SHALL permitir un segundo envío mientras el primero no haya terminado.

#### Scenario: Alta aceptada
- **WHEN** se llena el formulario correctamente y se guarda
- **THEN** se muestra la lista y el registro nuevo aparece arriba

#### Scenario: Falta un campo obligatorio
- **WHEN** se guarda el formulario sin un campo obligatorio
- **THEN** el campo faltante queda señalado con "Este dato es obligatorio." y el cursor queda en él
- **AND** no se envía nada al servidor
- **AND** lo capturado en los demás campos no se pierde

#### Scenario: Alta rechazada por el servidor
- **WHEN** se guarda el formulario con todos los obligatorios y el servidor rechaza un campo
- **THEN** el campo rechazado queda señalado con el motivo
- **AND** lo capturado en los demás campos no se pierde

#### Scenario: Doble clic en guardar
- **WHEN** se oprime guardar dos veces seguidas
- **THEN** se crea un solo registro
