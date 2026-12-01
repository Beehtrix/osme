# 0038 — Edición, bitácora de cambios y estados en el motor de documentos

Fecha: 2026-12-01 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Complementa a: [0003 documentos declarados](0003-documentos-declarados.md), [0020 roles editables](0020-roles-editables.md), [0034 alcance de TI interno](0034-alcance-de-ti-interno-tras-el-catalogo.md) (punto 19) · Relacionado: [convenciones de base de datos](../arquitectura/base-de-datos.md), [guía de interfaz](../arquitectura/interfaz.md), change `0-3-1`

No reemplaza ninguna decisión anterior. Recoge, de lo decidido al detallar el change `0-3-1`, lo que vale para todos los módulos porque lo aplica el núcleo. Las respuestas las dio David De Leon el 2026-12-01, respondiendo preguntas con opciones; el detalle y lo que solo vale para el ticket están en el `design.md` de ese change.

## Decisión

1. **Modificar es un permiso propio por documento.** El motor lo genera como "ver" y "dar de alta". No lleva alcance: vale sobre los registros que la cuenta puede ver. Un rol no lo guarda sin "ver".
2. **Toda edición dice qué versión leyó.** Si el registro ya tiene otra, el servidor rechaza y no guarda nada; la pantalla avisa, conserva lo escrito y ofrece recargar. Se edita enviando solo lo que cambia.
3. **Cada alta y cada edición de un documento queda en la bitácora de cambios**, en la misma transacción: quién, cuándo, qué registro y, por cada campo que cambió, el valor anterior y el nuevo completos. Un renglón por alta o edición. Ningún paquete escribe nada para eso.
4. **La bitácora solo admite inserciones.** La base rechaza modificar, borrar o vaciar la tabla, también al propio servidor, con un disparador.
5. **Ver el historial de un registro es un permiso propio por documento.** Quien ve el registro sin ese permiso no recibe el historial. El historial entrega los 200 movimientos más recientes; lo anterior está en la Bitácora.
6. **La vista Bitácora del núcleo muestra los cambios de todos los documentos**, los pueda leer la cuenta o no. Exportarla es otro permiso, que no se guarda sin la vista. Se exporta todo lo que cumple los filtros, sin tope, como libro de Excel con formato (colores de la marca y el logo de donde se exporta: el de OSME en la Bitácora, el del módulo en lo que exporte un módulo) y como CSV.
7. **Un documento declara sus estados, sus transiciones y qué campos exige cada estado; el núcleo los hace cumplir.** Un registro nace en el estado inicial; solo pasa por transiciones declaradas; no entra ni se queda en un estado con vacío un campo que ese estado exige; y en un estado final no admite ningún cambio. Un campo que solo exige un estado posterior al inicial no se captura al dar de alta. El paquete no escribe código de estados.
8. **Un campo puede apuntar a una cuenta.** Acepta solo cuentas de persona, activas, que pueden modificar ese documento; nunca la cuenta de sistema. Todo registro nace con el campo vacío. La lista de esas cuentas, con identificador y nombre y nada más, se entrega a quien puede modificar, sin pedir la vista Usuarios. Si la cuenta se desactiva o pierde el permiso, el registro la sigue mostrando.
9. **Estado y cuenta se cambian con acciones en el detalle del registro**, no en el formulario de edición. El historial se ve como línea de tiempo, con lo más reciente arriba.

## Por qué

- Lo que necesita un módulo lo ofrece el núcleo para todos (anti-meta de la fase 0): edición, bitácora, estados y asignación llegan a cualquier documento declarado sin trabajo extra.
- Una bitácora que se puede corregir no sirve para auditar.
- El historial dice quién hizo qué: no todo el que ve un registro debe verlo.

## Consecuencias

- Tabla `core.change_log`, con sus disparadores, descrita en las convenciones de base de datos.
- Un documento con estados gana la columna `status`; un campo de cuenta es una columna `uuid` con llave foránea a `core.user_account`.
- El catálogo de permisos crece: cuatro por documento, y en el núcleo la vista Bitácora y Exportar bitácora.
- **Un rol de fábrica ya creado no recibe los permisos nuevos** (0020): en una instalación existente los concede el administrador. Va en las notas del release.
- Los cambios de cuentas, roles y ajustes de acceso todavía no van a la bitácora: siguen en el registro del servidor. Pendiente en el backlog de la entrega 0.1.
- Los estados configurables por pantalla y el tipo "en espera" (0022, 0034) se construyen sobre esto en la entrega 0.5.

## Límite conocido

El disparador detiene al servidor y a quien inyecte SQL sin llegar a cambiar la estructura; **el dueño de la tabla puede quitarlo a propósito**. La 0034 pide que ni el usuario de base de datos pueda editar la bitácora, y eso solo lo da un segundo usuario de base de datos, que queda sin fecha.

## Alternativas descartadas

Alcance todos/propios en modificar; recargar sola o mostrar diferencias campo por campo ante una edición simultánea; un renglón de bitácora por campo, o sin los textos largos; segundo usuario de base de datos ahora; historial para todo el que ve el registro, o atado a modificar; exportar solo a CSV y dejar el `.xlsx` para la entrega 0.7 (así se decidió primero y se cambió el mismo día, al ver el CSV); una librería para escribir el `.xlsx`; exportar solo desde el historial de cada registro; vista Bitácora filtrada por permisos; tope de filas al exportar; estado y cuenta como campos del formulario; lista de cuentas dentro de la descripción del documento; asignar a cualquier cuenta activa, o por nombre de rol; vaciar la asignación cuando la cuenta se desactiva.
