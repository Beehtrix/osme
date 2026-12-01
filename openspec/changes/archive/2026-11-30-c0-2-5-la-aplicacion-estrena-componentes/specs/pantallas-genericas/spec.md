## ADDED Requirements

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
