## ADDED Requirements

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
