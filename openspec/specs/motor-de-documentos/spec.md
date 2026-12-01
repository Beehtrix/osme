# motor-de-documentos Specification

## Purpose
TBD - created by archiving change c0-1-1-un-ticket-de-punta-a-punta. Update Purpose after archive.

## Requirements

### Requirement: Declarar un documento basta para poder guardarlo

El sistema SHALL, a partir de la declaración de un documento hecha por un paquete, dejar lista su tabla al cargar el paquete, sin que el paquete escriba instrucciones de base de datos.

Cuando la declaración gane un campo nuevo, el sistema SHALL agregarlo a la tabla existente en el siguiente arranque, conservando los registros ya guardados.

El sistema NO SHALL borrar ni alterar columnas existentes como resultado de un cambio en la declaración.

#### Scenario: Primer arranque con un documento declarado
- **WHEN** el servidor arranca por primera vez con un paquete que declara un documento
- **THEN** se puede guardar y leer un registro de ese documento

#### Scenario: La declaración gana un campo
- **WHEN** a un documento con registros guardados se le agrega un campo en su declaración y el servidor vuelve a arrancar
- **THEN** los registros anteriores siguen leyéndose, con el campo nuevo vacío
- **AND** los registros nuevos pueden guardar ese campo

### Requirement: El servidor publica la descripción de cada documento

El sistema SHALL ofrecer, para cada documento de cada paquete cargado, una descripción con su nombre, su etiqueta y la lista de sus campos; y para cada campo, su nombre, etiqueta, tipo, si es obligatorio, si es de solo lectura y, cuando aplique, sus opciones.

#### Scenario: Pedir la descripción de un documento existente
- **WHEN** se pide la descripción del ticket de TI interno
- **THEN** la respuesta lista sus campos con tipo, etiqueta y si son obligatorios

#### Scenario: Pedir la descripción de un documento que no existe
- **WHEN** se pide la descripción de un documento que ningún paquete cargado declara
- **THEN** la respuesta indica que no se encontró
- **AND** no revela qué documentos sí existen

### Requirement: Todo documento declarado se puede dar de alta y consultar por la misma API

El sistema SHALL ofrecer para cualquier documento declarado, con las mismas rutas y la misma forma de respuesta: alta de un registro, consulta de un registro por su identificador y consulta de la lista.

El identificador y la fecha de creación SHALL asignarlos el servidor. El sistema NO SHALL aceptar valores enviados por quien llama para esos dos datos, ni para ningún campo de solo lectura.

La lista SHALL devolver primero los registros más recientes.

#### Scenario: Alta válida
- **WHEN** se da de alta un registro con todos sus campos obligatorios
- **THEN** la respuesta trae el registro con su identificador y su fecha de creación
- **AND** el registro aparece al consultar la lista

#### Scenario: Quien llama intenta fijar el identificador
- **WHEN** se da de alta un registro enviando un identificador o una fecha de creación
- **THEN** el registro se guarda con los valores que asigna el servidor, no con los enviados

#### Scenario: Consulta de un identificador que no existe
- **WHEN** se consulta un registro con un identificador que no corresponde a ninguno
- **THEN** la respuesta indica que no se encontró

### Requirement: Lo que no cumple la declaración no se guarda

El sistema SHALL rechazar el alta de un registro al que le falte un campo obligatorio, que traiga un valor fuera de las opciones de un campo de opción, que exceda la longitud máxima de un campo o que traiga un campo que la declaración no tiene.

El rechazo SHALL decir qué campo falló y por qué, y NO SHALL guardar nada.

#### Scenario: Falta un campo obligatorio
- **WHEN** se da de alta un registro sin un campo obligatorio
- **THEN** la respuesta es un rechazo que nombra ese campo
- **AND** la lista no cambia

#### Scenario: Valor fuera de las opciones
- **WHEN** se da de alta un registro con un valor que no está entre las opciones de un campo de opción
- **THEN** la respuesta es un rechazo que nombra ese campo y sus opciones válidas

#### Scenario: Campo desconocido
- **WHEN** se da de alta un registro con un campo que la declaración no tiene
- **THEN** la respuesta es un rechazo que nombra ese campo
- **AND** no se guarda nada

### Requirement: La API de documentos exige sesión y permiso

El sistema NO SHALL atender ninguna operación de la API de documentos, ni entregar descripciones de documentos ni la lista de paquetes, a quien no tenga una sesión iniciada.

El sistema SHALL entregar la lista de documentos disponibles y la descripción de un documento solo para los documentos que la cuenta puede leer.

Ante una cuenta sin permiso de lectura sobre un documento, el sistema SHALL responder a toda operación sobre él igual que si el documento no existiera.

Ante una cuenta que puede leer un documento pero no darlo de alta, el sistema SHALL rechazar el alta indicando falta de permiso y NO SHALL guardar nada.

#### Scenario: Petición sin sesión
- **WHEN** se pide la lista de un documento sin sesión iniciada
- **THEN** la respuesta indica que falta iniciar sesión
- **AND** no devuelve ningún registro ni dice si el documento existe

#### Scenario: Lista de documentos disponibles
- **WHEN** una cuenta con permiso de lectura sobre un solo documento pide la lista de documentos disponibles
- **THEN** la respuesta trae ese documento y ningún otro

#### Scenario: Documento sin permiso de lectura
- **WHEN** una cuenta pide la descripción, la lista o un registro de un documento que no puede leer
- **THEN** la respuesta indica que no se encontró, igual que para un documento que ningún paquete declara
- **AND** no devuelve campos ni registros

#### Scenario: Alta sin permiso de alta
- **WHEN** una cuenta que puede leer un documento pero no darlo de alta envía un registro
- **THEN** la respuesta indica falta de permiso
- **AND** la lista no cambia

### Requirement: Todo registro guarda quién lo creó y de qué empresa es

El sistema SHALL registrar en cada alta la cuenta que la hizo y la empresa de la instalación, asignadas por el servidor.

El sistema NO SHALL aceptar valores enviados por quien llama para esos datos.

#### Scenario: Alta con sesión iniciada
- **WHEN** una cuenta da de alta un registro
- **THEN** el registro queda con esa cuenta como autora y con la empresa de la instalación

#### Scenario: Quien llama intenta fijar al autor
- **WHEN** una cuenta da de alta un registro enviando como autora a otra cuenta
- **THEN** el registro se guarda con la cuenta de la sesión como autora, no con la enviada

### Requirement: La API rechaza lo que no puede leer ni guardar antes de procesarlo

El sistema SHALL rechazar toda petición de la API cuyo cuerpo pase de 1 MB, diga su tamaño o no.

El sistema SHALL rechazar, señalando el campo, todo texto que traiga el carácter nulo o la mitad de un par sustituto, en cualquier ruta de la API que reciba un cuerpo, y NO SHALL responder con un error interno por ello.

#### Scenario: Cuerpo de más de 1 MB
- **WHEN** llega a la API un cuerpo de más de 1 MB, declare su tamaño o no
- **THEN** se rechaza por cuerpo demasiado grande

#### Scenario: Cuerpo de exactamente 1 MB
- **WHEN** llega un cuerpo de exactamente 1 MB
- **THEN** se lee y se juzga por su contenido

#### Scenario: Texto que la base no puede guardar
- **WHEN** un campo de texto trae el carácter nulo o la mitad de un par sustituto, en un documento, un rol, una cuenta, la entrada o el alta inicial
- **THEN** se rechaza como formato inválido señalando ese campo
- **AND** no se guarda nada

#### Scenario: Marca de orden de bytes antes del cuerpo
- **WHEN** el mismo cuerpo llega precedido de una marca de orden de bytes
- **THEN** se rechaza igual

#### Scenario: Nombre de campo que no se puede escribir
- **WHEN** el nombre de un campo es uno de esos textos
- **THEN** el cuerpo entero se rechaza como inválido

### Requirement: Un documento puede declarar cómo se le reconoce

El sistema SHALL permitir que la declaración de un documento diga, de forma opcional, su nombre en plural, una línea que diga para qué sirve y el nombre de su icono, y que la declaración de un campo de opciones diga el tono de cada opción: neutro, información, bien, atención o urgente.

El sistema SHALL publicar esos datos en la descripción del documento, y el plural y el icono también en la lista de documentos. Un documento que no los declara SHALL publicarse sin plural, sin línea y sin icono, y sus opciones SHALL tener tono neutro.

#### Scenario: Documento que declara plural, línea, icono y tonos
- **WHEN** un módulo declara un documento con su plural, su línea, su icono y un tono por opción
- **THEN** la descripción del documento trae el plural, la línea y el icono
- **AND** cada opción trae el tono que se le declaró

#### Scenario: Documento que no declara nada de eso
- **WHEN** un módulo declara un documento solo con su nombre y sus campos
- **THEN** la descripción no trae plural, línea ni icono
- **AND** todas sus opciones tienen tono neutro

#### Scenario: La lista de documentos trae lo necesario para la navegación
- **WHEN** una cuenta pide la lista de documentos que puede ver
- **THEN** cada documento trae su plural y su icono, cuando los declara

### Requirement: Una declaración mal hecha no carga

El sistema SHALL rechazar la declaración de un documento cuyo plural o cuya línea estén en blanco, la de un documento cuyo icono no sea un nombre en minúsculas con guiones, y la de un campo cuyos tonos no sean uno por opción, tomados de los cinco que existen. El sistema NO SHALL aceptar tonos en un campo que no tiene opciones.

#### Scenario: Icono con formato inválido
- **WHEN** un documento declara un icono con mayúsculas o espacios
- **THEN** la declaración se rechaza diciendo que el icono no es válido

#### Scenario: Tono que no existe
- **WHEN** un campo declara para una opción un tono que no es uno de los cinco
- **THEN** la declaración se rechaza diciendo que el tono no es válido

#### Scenario: Menos tonos que opciones
- **WHEN** un campo con dos opciones declara un solo tono
- **THEN** la declaración se rechaza

#### Scenario: Tonos sin opciones
- **WHEN** un campo que no es de opciones declara tonos
- **THEN** la declaración se rechaza

#### Scenario: Plural o línea en blanco
- **WHEN** un documento declara un plural o una línea vacíos o solo con espacios
- **THEN** la declaración se rechaza diciendo cuál está en blanco
