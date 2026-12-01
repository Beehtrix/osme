## MODIFIED Requirements

### Requirement: Las vistas que se pueden conceder salen de los paquetes cargados

Cada documento declarado por un paquete SHALL tener, sin que el paquete lo escriba, un permiso por cada acción que la API de documentos ofrece: ver, dar de alta, modificar y ver historial.

El núcleo SHALL aportar además cuatro vistas propias, cada una concedible con una sola casilla que da a la vez consultar y modificar: Usuarios, Roles, Ajustes de acceso y Bitácora; y el permiso Exportar bitácora, concedible con su propia casilla.

El sistema SHALL ofrecer, a quien tiene la vista Roles, el catálogo de permisos concedibles, agrupado por paquete y documento, con las etiquetas de cada uno, formado solo por las vistas y permisos del núcleo y los documentos de los paquetes cargados.

#### Scenario: Catálogo con un módulo cargado
- **WHEN** el servidor carga el paquete de TI interno y alguien con la vista Roles abre la edición de un rol
- **THEN** se ofrece el ticket con las acciones ver, dar de alta, modificar y ver historial
- **AND** se ofrecen Usuarios, Roles, Ajustes de acceso, Bitácora y Exportar bitácora, con una casilla cada una

#### Scenario: Un documento nuevo aparece sin tocar la interfaz
- **WHEN** un paquete declara un documento nuevo y el servidor vuelve a arrancar
- **THEN** ese documento aparece en la edición de roles con sus acciones
- **AND** no se modificó ningún archivo de la interfaz

#### Scenario: Quien no tiene la vista pide el catálogo
- **WHEN** una cuenta sin la vista Roles pide el catálogo de permisos
- **THEN** la petición se rechaza
- **AND** no recibe ningún documento ni permiso

### Requirement: El administrador puede todo y su rol no se toca

El núcleo SHALL traer el rol de administrador, que concede todas las acciones sobre todos los documentos de todos los paquetes cargados, las vistas Usuarios, Roles, Ajustes de acceso y Bitácora, y el permiso Exportar bitácora.

El sistema NO SHALL permitir editar ni desactivar el rol de administrador.

#### Scenario: Administrador ante un módulo recién cargado
- **WHEN** el servidor carga un paquete nuevo y el administrador entra
- **THEN** se le ofrecen todos los documentos de ese paquete sin tocar ningún rol

#### Scenario: Administrador ante los permisos nuevos
- **WHEN** el administrador entra a una instalación que ya existía antes de este change
- **THEN** puede modificar registros, ver su historial, abrir la Bitácora y exportarla, sin que nadie edite su rol

#### Scenario: Intentar editar el rol de administrador
- **WHEN** alguien con la vista Roles intenta quitarle un permiso al rol de administrador, renombrarlo o desactivarlo
- **THEN** el cambio se rechaza
- **AND** el rol sigue concediendo todo

## ADDED Requirements

### Requirement: Un permiso que depende de otro no se guarda solo

El sistema NO SHALL guardar en un rol el permiso de modificar un documento, ni el de ver su historial, sin el de verlo, al menos los propios.

El sistema NO SHALL guardar en un rol el permiso Exportar bitácora sin la vista Bitácora.

Los permisos de modificar, ver historial, Bitácora y Exportar bitácora NO SHALL llevar alcance a los propios.

#### Scenario: Modificar sin ver
- **WHEN** se guarda un rol por la API con el permiso de modificar un documento y sin el de verlo
- **THEN** el cambio se rechaza nombrando ese documento
- **AND** en pantalla, marcar modificar o ver historial marca también ver los propios

#### Scenario: Exportar sin la vista
- **WHEN** se guarda un rol por la API con Exportar bitácora y sin la vista Bitácora
- **THEN** el cambio se rechaza
- **AND** el rol queda como estaba

#### Scenario: Modificar con alcance a los propios
- **WHEN** se guarda un rol por la API con el permiso de modificar y alcance a los propios
- **THEN** el cambio se rechaza nombrando ese permiso
