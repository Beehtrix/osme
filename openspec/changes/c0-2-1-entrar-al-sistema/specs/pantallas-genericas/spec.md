## ADDED Requirements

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

La interfaz SHALL mostrar, mientras arranca y la respuesta del servidor tarda más de 300 ms, una pantalla completa en el color del encabezado con el logo de OSME, una barra de avance y el texto de carga. Dentro de la aplicación, una pantalla que espera sus datos más de 300 ms SHALL mostrar la misma barra en el área de contenido. Si la respuesta llega antes, la interfaz NO SHALL mostrar nada de carga.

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
