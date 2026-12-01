# pantallas-genericas Specification

## Purpose
TBD - created by archiving change c0-1-1-un-ticket-de-punta-a-punta. Update Purpose after archive.
## Requirements
### Requirement: La lista de un documento se dibuja a partir de su descripción

La interfaz SHALL mostrar, para cualquier documento, una lista de sus registros cuyas columnas salen de la descripción que publica el servidor, sin código de pantalla propio de ese documento.

Mientras los datos cargan, la interfaz SHALL indicarlo. Cuando no haya registros, SHALL decirlo y ofrecer crear el primero. Cuando el servidor no responda, SHALL decirlo y ofrecer reintentar.

#### Scenario: Lista con registros
- **WHEN** se abre la lista de un documento que tiene registros
- **THEN** se ven en filas, los más recientes primero, con las columnas de su descripción

#### Scenario: Lista vacía
- **WHEN** se abre la lista de un documento sin registros
- **THEN** la pantalla dice que no hay ninguno y ofrece crear el primero

#### Scenario: El servidor no responde
- **WHEN** se abre la lista y el servidor no contesta
- **THEN** la pantalla lo dice con un mensaje comprensible y ofrece reintentar
- **AND** no queda en blanco ni cargando sin fin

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

#### Scenario: Alta rechazada
- **WHEN** se guarda el formulario con todos los obligatorios y el servidor rechaza un campo
- **THEN** el campo rechazado queda señalado con el motivo
- **AND** lo capturado en los demás campos no se pierde

#### Scenario: Doble clic en guardar
- **WHEN** se oprime guardar dos veces seguidas
- **THEN** se crea un solo registro

### Requirement: La navegación es una barra lateral con las opciones agrupadas por módulo

La interfaz SHALL ofrecer, a quien tiene sesión iniciada, una barra lateral con las pantallas a las que su cuenta puede entrar, agrupadas por el módulo que las aporta y con el nombre visible de ese módulo como título del grupo.

La barra NO SHALL mostrar una pantalla que la cuenta no puede ver, ni un grupo que se quedó sin ninguna.

La interfaz SHALL formar esos grupos con lo que el servidor entrega, sin una lista de módulos escrita en la interfaz.

#### Scenario: Cuenta que ve documentos de un módulo y vistas del núcleo
- **WHEN** entra una cuenta que puede ver tickets y tiene la vista Usuarios
- **THEN** la barra muestra el grupo del módulo de TI interno con Tickets y el grupo de acceso con Usuarios
- **AND** no muestra Roles ni Ajustes de acceso

#### Scenario: Un módulo nuevo aparece sin tocar la interfaz
- **WHEN** el servidor carga un paquete nuevo con un documento que la cuenta puede ver
- **THEN** la barra muestra un grupo con el nombre de ese paquete y su documento
- **AND** no se modificó ningún archivo de la interfaz

#### Scenario: Grupo sin nada que mostrar
- **WHEN** una cuenta no puede ver ningún documento de un módulo cargado
- **THEN** la barra no muestra el grupo de ese módulo

### Requirement: Los grupos de la barra se pliegan y un buscador filtra las opciones

La interfaz SHALL permitir plegar y desplegar cada grupo de la barra lateral, con ratón y con teclado.

El grupo que contiene la pantalla que se está viendo SHALL estar desplegado, con su opción señalada como la actual.

La barra SHALL tener un buscador que, mientras se escribe, deje a la vista solo las opciones cuyo nombre contiene lo escrito, sin distinguir mayúsculas ni acentos, junto con el título de su grupo.

#### Scenario: Plegar un grupo
- **WHEN** alguien pliega un grupo
- **THEN** sus opciones dejan de verse y el título del grupo sigue ahí para desplegarlo

#### Scenario: Entrar directo a una pantalla
- **WHEN** alguien abre la dirección de una pantalla
- **THEN** el grupo de esa pantalla está desplegado y la opción señalada como la actual

#### Scenario: Buscar una opción
- **WHEN** alguien escribe "usu" en el buscador
- **THEN** la barra muestra Usuarios bajo el título de su grupo
- **AND** no muestra las demás opciones

#### Scenario: Búsqueda sin resultados
- **WHEN** lo escrito no coincide con ninguna opción
- **THEN** la barra lo dice
- **AND** al borrar el texto vuelven todas las opciones

### Requirement: Los registros y su alta o edición son pantallas distintas

La interfaz NO SHALL mostrar en una misma pantalla la lista de registros junto con el formulario para dar de alta o editar uno. Desde la lista, crear o abrir un registro SHALL llevar a otra pantalla, con una forma visible de volver a la lista.

#### Scenario: Crear desde la lista
- **WHEN** alguien elige crear desde la lista de un documento
- **THEN** ve la pantalla de alta, sin la lista
- **AND** al cancelar vuelve a la lista

#### Scenario: Abrir un registro
- **WHEN** alguien abre un registro desde la lista
- **THEN** ve ese registro en su propia pantalla, sin la lista

### Requirement: La interfaz no depende de servidores externos

La interfaz SHALL funcionar completa, con su tipografía, sus logos y sus iconos, en una instalación sin acceso a internet, y NO SHALL pedir ningún recurso a un servidor distinto del propio.

#### Scenario: Instalación sin internet
- **WHEN** alguien abre el sistema desde una red sin salida a internet
- **THEN** la interfaz se ve con su tipografía y sus logos

#### Scenario: Ninguna petición sale del servidor
- **WHEN** se carga cualquier pantalla
- **THEN** todas las peticiones del navegador van al servidor de la instalación

### Requirement: La espera se muestra con la pantalla de carga

La interfaz SHALL mostrar, mientras arranca y la respuesta del servidor tarda más de 300 ms, una pantalla completa en el color del encabezado con, al centro, el logo del módulo TI interno (el de OSME si el módulo no trae logo), una barra de avance y el texto de carga, y al pie la licencia "OSME · LGPL-3.0-or-later". Dentro de la aplicación, una pantalla que espera sus datos más de 300 ms SHALL mostrar la misma barra en el área de contenido. Si la respuesta llega antes, la interfaz NO SHALL mostrar nada de carga.

#### Scenario: Arranque lento
- **WHEN** alguien abre el sistema y el servidor tarda más de 300 ms en responder
- **THEN** ve la pantalla de carga con el logo y la barra
- **AND** al llegar la respuesta ve la pantalla que le corresponde

#### Scenario: Respuesta rápida
- **WHEN** el servidor responde en menos de 300 ms
- **THEN** no aparece ninguna pantalla ni barra de carga

#### Scenario: Pantalla lenta dentro de la aplicación
- **WHEN** una lista tarda más de 300 ms en llegar
- **THEN** la barra de carga aparece en el área de contenido, con el encabezado y la barra lateral en su sitio

### Requirement: Las pantallas sin sesión dicen a qué se entra

Las pantallas sin sesión (entrada, alta inicial y cambio obligatorio de contraseña) SHALL mostrar, en la mitad de la marca, el logo del módulo TI interno y la licencia "OSME · LGPL-3.0-or-later"; cuando la instalación ya tiene empresa, SHALL mostrar además su nombre bajo el rótulo "Empresa". Si el módulo no está cargado o no trae logo, SHALL mostrar el logo de OSME.

La pantalla de entrada SHALL mostrar además el texto "Mesa de ayuda de TI interno. Entra con tu usuario para ver y registrar tickets.", su formulario dentro de un panel con el rótulo "TI interno", y un control que muestra y vuelve a ocultar la contraseña escrita. Ese control NO SHALL aparecer en los demás campos de contraseña.

El servidor SHALL entregar sin sesión el nombre de la empresa, en el estado de quien no ha entrado, y los logos de los paquetes cargados, también antes del alta inicial. NO SHALL entregar sin sesión la lista de paquetes ni ningún otro dato de la instalación.

En pantalla de menos de 820 px de ancho, la mitad de la marca SHALL pasar arriba y mostrar solo el logo y el nombre de la empresa.

#### Scenario: Entrada con empresa
- **WHEN** alguien sin sesión abre el sistema en una instalación con empresa
- **THEN** ve el logo de TI interno, el nombre de la empresa, el texto de bienvenida y la licencia
- **AND** ve el formulario de entrada dentro de un panel

#### Scenario: Módulo sin logo
- **WHEN** la imagen del logo del módulo no se puede cargar
- **THEN** la pantalla muestra el logo de OSME en su lugar

#### Scenario: Mostrar la contraseña
- **WHEN** alguien escribe su contraseña en la entrada y activa el control de mostrar
- **THEN** ve lo que escribió
- **AND** al activarlo de nuevo vuelve a quedar oculta

#### Scenario: Alta inicial
- **WHEN** alguien abre el sistema en una instalación sin empresa
- **THEN** ve el logo de TI interno y la licencia, sin nombre de empresa ni texto de bienvenida
- **AND** los campos de contraseña no ofrecen el control de mostrar

#### Scenario: Cambio obligatorio de contraseña
- **WHEN** alguien entra con una contraseña temporal
- **THEN** ve el logo de TI interno, el nombre de la empresa y la licencia, sin texto de bienvenida

#### Scenario: Logo pedido sin sesión
- **WHEN** se pide el logo de un paquete cargado sin haber entrado
- **THEN** el servidor lo entrega como imagen que no puede ejecutar scripts

#### Scenario: Lista de paquetes sin sesión
- **WHEN** se pide la lista de paquetes sin haber entrado
- **THEN** el servidor responde que falta la sesión y no entrega ningún dato

### Requirement: Un documento se reconoce por lo que declara

El sistema SHALL mostrar, en la navegación y en la lista de un documento, su nombre en plural cuando lo declara, y su nombre de siempre cuando no. El sistema SHALL mostrar bajo el título de la lista la línea que dice para qué sirve el documento, cuando la declara, y NO SHALL mostrar ninguna línea cuando no.

Cada opción de la navegación SHALL llevar un icono: el que declara el documento, o el icono genérico cuando no declara ninguno o declara uno que no existe. Los iconos NO SHALL anunciarse a un lector de pantalla.

#### Scenario: Documento con plural, línea e icono
- **WHEN** una cuenta abre la lista de un documento que declara plural, línea e icono
- **THEN** la navegación, el título y las migas dicen el plural
- **AND** bajo el título está la línea que dice para qué sirve
- **AND** cada opción de la navegación lleva un icono que no se anuncia

#### Scenario: Documento que no declara nada de eso
- **WHEN** una cuenta abre la lista de un documento que solo declara su nombre
- **THEN** el título y la navegación dicen ese nombre
- **AND** no hay línea bajo el título
- **AND** su opción lleva el icono genérico

### Requirement: Una opción con significado se muestra con su tono

El sistema SHALL mostrar el valor de un campo de opciones como una etiqueta del tono que su opción declara, con el texto de la opción y una marca delante. Una opción de tono neutro, o sin tono, SHALL mostrarse como texto. El tono NO SHALL ser lo único que distingue un valor de otro: el texto siempre está.

#### Scenario: Opción con tono
- **WHEN** se muestra un valor cuya opción declara tono urgente
- **THEN** se ve una etiqueta de ese tono con el texto de la opción y una marca que no se anuncia

#### Scenario: Opción sin tono
- **WHEN** se muestra un valor cuya opción es neutra o no declara tono
- **THEN** se ve el texto de la opción, sin etiqueta

### Requirement: La cuenta se maneja desde un menú en la barra superior

El sistema SHALL mostrar en la barra superior el nombre de la cuenta como un botón que abre un menú con el nombre completo, el usuario, la opción de cambiar la contraseña y la de salir. El menú SHALL estar cerrado al llegar, SHALL cerrarse con Escape devolviendo el cursor al botón, y SHALL cerrarse al hacer clic fuera de él.

#### Scenario: Abrir el menú de cuenta
- **WHEN** una persona pulsa su nombre en la barra superior
- **THEN** ve su nombre completo, su usuario, cambiar contraseña y salir

#### Scenario: Cerrar con Escape
- **WHEN** el menú está abierto y la persona pulsa Escape
- **THEN** el menú se cierra y el cursor vuelve al botón de la cuenta

#### Scenario: Cerrar al hacer clic fuera
- **WHEN** el menú está abierto y la persona hace clic en otra parte de la pantalla
- **THEN** el menú se cierra

#### Scenario: Salir desde el menú
- **WHEN** la persona elige salir en el menú de cuenta
- **THEN** la sesión termina y ve la pantalla de entrada

### Requirement: El buscador de opciones está en la barra superior

El sistema SHALL ofrecer en la barra superior un buscador que filtra las opciones de la navegación por nombre, sin distinguir mayúsculas ni acentos. Mientras haya algo escrito, el sistema SHALL mostrar la navegación aunque la persona la tuviera oculta, sin cambiar lo que el navegador recuerda de ella.

#### Scenario: Buscar una opción
- **WHEN** una persona escribe parte del nombre de una opción en el buscador de la barra superior
- **THEN** la navegación muestra solo las opciones que coinciden

#### Scenario: Buscar con la navegación oculta
- **WHEN** una persona con la navegación oculta escribe en el buscador
- **THEN** la navegación aparece con las opciones que coinciden
- **AND** al borrar lo escrito vuelve a estar oculta

### Requirement: Las migas empiezan en el módulo

El sistema SHALL mostrar las migas de pan sobre el título de la pantalla, empezando por el módulo y siguiendo por la opción. Las migas NO SHALL repetir el nombre de la empresa, que está en la barra superior. Dentro de un registro de la opción, la opción SHALL ser un enlace a su lista y NO SHALL marcarse como la página actual.

#### Scenario: Migas de una lista
- **WHEN** una cuenta abre la lista de un documento
- **THEN** las migas dicen el módulo y el documento, y no la empresa
- **AND** la barra superior dice el nombre de la empresa

#### Scenario: Migas dentro de un registro
- **WHEN** una cuenta abre un registro de un documento
- **THEN** la miga del documento es un enlace a su lista
- **AND** ninguna miga se marca como la página actual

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

