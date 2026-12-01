> **Clave 0-3-1** · fase 0 · sprint 3 · change 1

## Why

Un ticket que solo se levanta no sirve a un área de sistemas: hay que tomarlo, moverlo y cerrarlo. Además es la primera vez que el motor de documentos tiene que **modificar** un registro y guardar quién cambió qué, piezas que todo módulo posterior necesita.

Tercer change de la entrega 0.1 (`documents/fases/fase-00-base-ti-interno/diseno.md`, secciones 2.1 y 6).

**Partido en dos el 2026-12-01** por David De Leon (DataDave-Dev): este change se queda con edición, bitácora, estados, asignación y detalle; comentarios, notas internas y adjuntos pasan a `c0-3-3-el-ticket-se-conversa`, que se construye enseguida y antes del `0-3-2`. Las decisiones están en `design.md`.

## What Changes

- **El motor de documentos permite editar** un registro, con un permiso nuevo "modificar" por documento y control de ediciones simultáneas: quien guarda sobre una versión vieja recibe un rechazo y un aviso, sin perder lo escrito.
- **Bitácora de cambios**: cada alta y cada edición de un documento queda registrada con quién, cuándo y qué cambió. Solo admite inserciones y se exporta a CSV con permiso propio ([decisión 0034](../../../../documents/decisiones/0034-alcance-de-ti-interno-tras-el-catalogo.md), punto 19).
- **Historial por registro**, con un permiso nuevo "ver historial" por documento.
- **Pantalla Bitácora** del núcleo: los cambios de todos los documentos, con exportación a CSV.
- **Estados declarados**: un documento declara sus estados, sus transiciones y qué campos exige cada estado; el núcleo las hace cumplir.
- **Estados del ticket**: abierto, en proceso, resuelto, cerrado. Abierto → en proceso → resuelto → cerrado, y de resuelto se puede volver a en proceso. Cerrado es final.
- **Solución**: campo del ticket, obligatorio para pasar a resuelto.
- **Asignar** un ticket a una cuenta que puede modificar tickets, o tomarlo. Primer campo del motor que apunta a una cuenta.
- **Pantalla de detalle**: datos, estado, acciones (una por transición permitida, tomar, asignar, editar) y una línea de tiempo con el historial. Estrena el componente "Actividad" de la [guía de interfaz](../../../../documents/arquitectura/interfaz.md), sección 6.

## Historias

1. Como técnico, quiero tomar un ticket o asignarlo a un compañero, para que se sepa quién lo atiende.
2. Como técnico, quiero cambiar el estado del ticket conforme avanza, para que el solicitante y el equipo sepan en qué va.
3. Como técnico, quiero cerrar el ticket indicando la solución, para que quede registro.
4. Como responsable del área, quiero ver el historial de un ticket, para saber quién hizo qué y cuándo.
5. Como dos técnicos que abren el mismo ticket, queremos que el sistema nos avise si el otro lo cambió, para no pisarnos.
6. Como responsable de la instalación, quiero consultar y exportar la bitácora de cambios, para auditar.

Las historias de comentar, dejar notas internas y adjuntar (3, 3b y 4 de la propuesta original) pasan al `0-3-3`.

## Fuera de alcance

| Qué | A dónde va |
|---|---|
| Comentarios, notas internas y adjuntos | change `0-3-3` |
| Cambios de cuentas, roles y ajustes de acceso en la bitácora | pendiente del backlog 0.1, sin change asignado |
| Exportar la bitácora a `.xlsx` | entrega 0.7, con importar/exportar |
| Categorías, prioridades con asignación automática | entrega 0.2 |
| Avisos al asignar | entrega 0.3 |
| Estados y transiciones configurables por pantalla; tipo "en espera" | entrega 0.5 |
| Permiso por acción de negocio | entrega 0.5 |
| Tiempos de atención | entrega 0.5 |
| Segundo usuario de base de datos para la bitácora | sin fecha; hoy la protege un disparador |

Los estados de este change son fijos, declarados por el módulo. Volverlos configurables es trabajo de la entrega 0.5 y no debe exigir rehacer lo de aquí.

## Preguntas abiertas

Las tres de la propuesta original quedaron resueltas el 2026-12-01 por David De Leon (DataDave-Dev):

- **Reabrir.** Un ticket resuelto vuelve a en proceso; uno cerrado no se reabre.
- **Dónde se guardan los adjuntos, tamaño y tipos.** Decididos y llevados al `0-3-3`.

Lo que queda por autorizar son propuestas del agente, sin valor asumido, en `design.md`, "Open Questions". Ninguna se construye antes de autorizarse.

## Capabilities

### New Capabilities

- `bitacora-de-cambios`: qué se registra en cada alta y edición, quién lo consulta, que no se edita ni se borra, y su exportación.
- `estados-de-documento`: cómo un documento declara sus estados y transiciones y cómo el núcleo las hace cumplir.

### Modified Capabilities

- `motor-de-documentos`: edición de registros, control de ediciones simultáneas y campo que apunta a una cuenta.
- `permisos-por-modulo`: permisos "modificar" y "ver historial" por documento; vistas Bitácora y Exportar bitácora.
- `pantallas-genericas`: pantalla de detalle con acciones y línea de tiempo, y pantalla de edición.
- `tickets-de-ti`: estados, asignación, solución y roles de fábrica.

## Impact

- Amplía el motor de documentos y la interfaz genérica; todo módulo futuro hereda edición, bitácora, estados y campo de cuenta.
- Tabla nueva del núcleo para la bitácora, con disparador que impide editarla o borrarla.
- Los tickets ya guardados ganan estado y quedan abiertos y sin asignar.
- El rol de fábrica Técnico de sistemas gana permisos solo en instalaciones nuevas: un rol de fábrica ya creado no se reescribe ([decisión 0020](../../../../documents/decisiones/0020-roles-editables.md)).
