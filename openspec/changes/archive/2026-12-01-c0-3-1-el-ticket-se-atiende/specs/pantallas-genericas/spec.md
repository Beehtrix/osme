## ADDED Requirements

### Requirement: El detalle de un registro muestra sus datos, su estado y lo que se puede hacer con él

La interfaz SHALL mostrar, para cualquier documento, la pantalla de un registro con sus datos, y cuando el documento declara estados, su estado actual como etiqueta con su tono. Un estado SHALL mostrarse siempre como etiqueta, en el detalle y en la lista, también el de tono neutro.

A quien puede modificar el documento, el detalle SHALL ofrecer la acción de editar y, cuando el documento declara estados, una acción por cada transición permitida desde el estado actual. Cuando el documento declara un campo de cuenta, SHALL ofrecer además asignarlo a una de las cuentas que el campo acepta, y asignárselo a uno mismo con una sola acción cuando no lo tiene ya.

A quien no puede modificar el documento, el detalle NO SHALL ofrecer ninguna de esas acciones.

Las acciones SHALL salir de la descripción del documento, sin código de pantalla propio de ese documento, y SHALL poder usarse solo con teclado: cuando una acción pide un dato, el cursor SHALL ir a su primer control; al cancelarla o al aceptarse el cambio, el cursor SHALL volver al título del registro; y un cambio aceptado SHALL anunciarse a un lector de pantalla.

Cuando el servidor rechaza una acción que no pidió ningún dato, la interfaz SHALL decir el motivo del rechazo, no solo que no se pudo guardar.

La acción de asignar SHALL mostrar elegida la misma cuenta que enviaría: si la cuenta guardada ya no es una de las que el campo acepta, SHALL mostrar el campo sin elegir.

#### Scenario: Detalle para quien puede modificar
- **WHEN** una cuenta que puede modificar abre un registro de un documento con estados
- **THEN** ve sus datos, su estado como etiqueta, la acción de editar y una acción por cada transición permitida
- **AND** no ve acciones hacia estados a los que no hay transición

#### Scenario: Detalle para quien solo puede ver
- **WHEN** una cuenta que ve el registro y no puede modificarlo lo abre
- **THEN** ve sus datos y su estado
- **AND** no se le ofrece editar, cambiar el estado ni asignar

#### Scenario: Cambiar el estado desde el detalle
- **WHEN** alguien elige una transición en el detalle
- **THEN** el detalle muestra el estado nuevo y las acciones que ahora corresponden

#### Scenario: Transición que exige un campo
- **WHEN** alguien elige una transición a un estado que exige un campo vacío
- **THEN** la pantalla pide ese campo antes de enviar
- **AND** no cambia el estado mientras el campo esté vacío

#### Scenario: Asignárselo a uno mismo
- **WHEN** alguien que puede modificar elige asignarse un registro que no tiene asignado
- **THEN** el detalle lo muestra como asignado a su nombre

#### Scenario: Quitar la asignación
- **WHEN** alguien que puede modificar elige dejar sin asignar un registro asignado
- **THEN** el detalle lo muestra sin asignar

#### Scenario: Registro en estado final
- **WHEN** una cuenta que puede modificar abre un registro en un estado final
- **THEN** ve sus datos y su estado
- **AND** no se le ofrece editar, cambiar el estado ni asignar

#### Scenario: Un documento sin estados ni campo de cuenta
- **WHEN** se abre un registro de un documento que no declara estados ni campo de cuenta
- **THEN** el detalle muestra sus datos y, a quien puede modificar, solo la acción de editar

#### Scenario: El cursor sigue a la acción
- **WHEN** alguien elige con el teclado una acción que pide un dato y luego la cancela
- **THEN** el cursor va al primer control de lo que se pide
- **AND** al cancelar vuelve al título del registro

#### Scenario: Un cambio aceptado se anuncia
- **WHEN** alguien cambia el estado desde el detalle
- **THEN** un lector de pantalla oye el estado nuevo
- **AND** el cursor queda en el título del registro

#### Scenario: Acción rechazada por el servidor
- **WHEN** el servidor rechaza una transición elegida en el detalle
- **THEN** la pantalla dice el motivo del rechazo

#### Scenario: El asignado ya no es elegible
- **WHEN** alguien abre la acción de asignar en un registro cuya cuenta guardada ya no está entre las que el campo acepta
- **THEN** el control muestra el campo sin elegir
- **AND** al confirmar se envía eso mismo

### Requirement: La edición de un registro es un formulario en su propia pantalla

La interfaz SHALL mostrar, para cualquier documento y a quien puede modificarlo, un formulario de edición con los valores actuales del registro y un control por cada campo capturable, con las mismas reglas del alta: obligatorios señalados, freno ante un obligatorio vacío, motivo del rechazo junto al campo y un solo envío a la vez.

El estado y los campos de cuenta NO SHALL aparecer como controles de ese formulario.

Al guardar, la interfaz SHALL volver al detalle con los valores nuevos. Al cancelar SHALL volver al detalle sin enviar nada.

#### Scenario: Editar y guardar
- **WHEN** alguien abre la edición de un registro, cambia un campo y guarda
- **THEN** ve el detalle con el valor nuevo

#### Scenario: El formulario abre con lo guardado
- **WHEN** alguien abre la edición de un registro
- **THEN** cada control trae el valor actual del registro
- **AND** no hay control para el estado ni para la cuenta asignada

#### Scenario: Cancelar la edición
- **WHEN** alguien cambia un campo y cancela
- **THEN** vuelve al detalle con los valores de antes
- **AND** no se envió nada al servidor

#### Scenario: Abrir la edición sin permiso
- **WHEN** una cuenta que no puede modificar el documento abre la dirección de edición de un registro
- **THEN** la pantalla dice que no tiene permiso
- **AND** no muestra el formulario

### Requirement: La pantalla avisa cuando otra persona cambió el registro

Cuando el servidor rechaza un cambio porque el registro ya tiene otra versión, la interfaz SHALL decir que otra persona lo cambió, SHALL conservar lo capturado y SHALL ofrecer recargar el registro. La interfaz NO SHALL guardar ni descartar nada hasta que la persona decida.

Vale igual para el formulario de edición y para las acciones del detalle.

#### Scenario: Guardar sobre una versión vieja
- **WHEN** alguien edita un registro que otra persona modificó mientras tanto, y guarda
- **THEN** ve un aviso de que otra persona lo cambió, con la opción de recargar
- **AND** lo que escribió sigue en el formulario

#### Scenario: Recargar tras el aviso
- **WHEN** alguien elige recargar después de ese aviso
- **THEN** ve el registro como quedó tras el cambio de la otra persona

#### Scenario: Acción del detalle sobre una versión vieja
- **WHEN** alguien elige una transición en un detalle que quedó atrás
- **THEN** ve el mismo aviso
- **AND** el estado del registro no cambia

### Requirement: El historial de un registro se ve como línea de tiempo

La interfaz SHALL mostrar en el detalle, a quien tiene permiso de ver el historial del documento, una línea de tiempo, con lo más reciente arriba y hasta los 200 movimientos más recientes, diciendo cuando hay más que los anteriores están en la Bitácora, con un movimiento por cada alta y edición: quién, cuándo y qué cambió, con la etiqueta de cada campo y el texto de cada opción o estado, no sus valores internos.

A quien no tiene ese permiso, el detalle NO SHALL mostrar la línea de tiempo ni pedir el historial al servidor.

Los iconos de la línea de tiempo NO SHALL anunciarse a un lector de pantalla; cada movimiento SHALL decir en texto lo mismo.

#### Scenario: Línea de tiempo con permiso
- **WHEN** una cuenta con permiso de ver historial abre un registro que fue dado de alta y cambió de estado
- **THEN** ve dos movimientos con quién y cuándo, el cambio de estado arriba del alta
- **AND** el del cambio de estado nombra el estado anterior y el nuevo por su etiqueta

#### Scenario: Detalle sin permiso de ver historial
- **WHEN** una cuenta que ve el registro, sin permiso de ver historial, lo abre
- **THEN** no ve la línea de tiempo
- **AND** el navegador no pide el historial al servidor

#### Scenario: La línea de tiempo se actualiza tras una acción
- **WHEN** alguien con permiso de ver historial cambia el estado desde el detalle
- **THEN** la línea de tiempo muestra el movimiento nuevo sin recargar la página

#### Scenario: Historial en su tope
- **WHEN** se abre un registro cuyo historial trae 200 movimientos
- **THEN** la línea de tiempo dice que se muestran los 200 más recientes y que los anteriores están en la Bitácora

## MODIFIED Requirements

### Requirement: El formulario de alta se dibuja a partir de la descripción

La interfaz SHALL mostrar, para cualquier documento, un formulario de alta con un control por cada campo que se puede capturar, elegido según el tipo del campo, con su etiqueta y con los obligatorios señalados.

La interfaz SHALL señalar cada campo obligatorio con un asterisco rojo junto a su etiqueta, y SHALL decir a los lectores de pantalla que el campo es obligatorio. La interfaz NO SHALL rotular un campo obligatorio con la palabra "obligatorio".

Los campos de solo lectura NO SHALL aparecer como capturables en el alta, ni los que la descripción dice que no se capturan al dar de alta; estos últimos tampoco SHALL enviarse.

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

#### Scenario: Campo que no se captura al dar de alta
- **WHEN** se abre el alta de un documento que tiene un campo que solo exige un estado posterior y un campo de cuenta
- **THEN** el formulario no muestra ninguno de los dos
- **AND** al guardar no se envían
