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

Los campos de solo lectura NO SHALL aparecer como capturables en el alta.

Cada control SHALL poder usarse solo con teclado y SHALL tener su etiqueta asociada.

#### Scenario: Formulario de un documento
- **WHEN** se abre el alta de un documento
- **THEN** aparece un control por cada campo capturable, del tipo que corresponde
- **AND** los campos obligatorios están señalados

#### Scenario: Un campo nuevo aparece sin tocar la interfaz
- **WHEN** a la declaración de un documento se le agrega un campo y se recarga la pantalla
- **THEN** el formulario y la lista muestran el campo nuevo
- **AND** no se modificó ningún archivo de la interfaz

### Requirement: Guardar muestra el resultado, sea éxito o rechazo

Al guardar, la interfaz SHALL llevar a la lista con el registro nuevo visible cuando el servidor acepte, y SHALL mostrar junto a cada campo el motivo del rechazo cuando el servidor rechace, conservando lo ya capturado.

La interfaz NO SHALL permitir un segundo envío mientras el primero no haya terminado.

#### Scenario: Alta aceptada
- **WHEN** se llena el formulario correctamente y se guarda
- **THEN** se muestra la lista y el registro nuevo aparece arriba

#### Scenario: Alta rechazada
- **WHEN** se guarda el formulario sin un campo obligatorio
- **THEN** el campo faltante queda señalado con el motivo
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

