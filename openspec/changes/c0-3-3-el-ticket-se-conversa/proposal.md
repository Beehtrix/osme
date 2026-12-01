> **Clave 0-3-3** · fase 0 · sprint 3 · change 3

## Why

Atender un ticket es también conversar: el solicitante explica y muestra el problema, el técnico pregunta y los técnicos se coordinan entre sí. Sin eso la conversación se va al correo o al pasillo y el ticket deja de ser el registro.

Sale del change `0-3-1`, partido en dos el 2026-12-01 por David De Leon (DataDave-Dev). Se construye después del `0-3-1` y **antes** del `0-3-2`; la clave no marca el orden. Alcance en `documents/fases/fase-00-base-ti-interno/diseno.md`, sección 2.1.

## What Changes

- **Comentarios** en el ticket, en orden cronológico, dentro de la línea de tiempo que estrena el `0-3-1`.
- **Notas internas**: comentario que solo ven los técnicos, no el solicitante.
- **Adjuntos** en el ticket y en los comentarios.

## Historias

1. Como técnico o solicitante, quiero comentar en el ticket, para llevar la conversación en un solo lugar.
2. Como técnico, quiero dejar una nota interna en el ticket que el solicitante no vea, para coordinarme con mis compañeros.
3. Como solicitante, quiero adjuntar una foto o un archivo, para mostrar el problema.

## Decidido

Por David De Leon (DataDave-Dev) el 2026-12-01, respondiendo preguntas con opciones al detallar el `0-3-1`; en todas eligió lo recomendado. Pasan al `design.md` de este change cuando se detalle.

- **Un comentario publicado no se edita ni se borra.** Para corregir se escribe otro. **Descartado:** que el autor lo edite con rastro en la bitácora; que además lo borre.
- **Notas internas: las ve y las escribe quien ve todos los tickets.** Con alcance a los propios no existen, ni en pantalla ni en la API ni en el historial. Sin permiso nuevo. **Descartado:** atarlas al permiso "modificar"; adelantar el permiso por acción de negocio de la [decisión 0034](../../../documents/decisiones/0034-alcance-de-ti-interno-tras-el-catalogo.md), punto 5, que llega en la entrega 0.5.
- **Los adjuntos se guardan en disco**, en la carpeta de datos de la instalación, con nombre generado por el servidor; la base guarda nombre original, tipo, tamaño y huella. **Descartado:** en la base de datos.
- **Tope de 10 MB por archivo.** **Descartado:** 5 MB y 25 MB.
- **Tipos permitidos, lista corta fija:** imágenes (jpg, png, gif, webp), pdf, txt, csv, log, docx, xlsx y zip. Se valida extensión y contenido; todo se descarga, nada se abre dentro del sistema. **Descartado:** solo imágenes y PDF; cualquiera salvo ejecutables.
- **Conversación e historial van en una sola línea de tiempo.** Quien no puede ver el historial ve solo los comentarios. **Descartado:** dos secciones; dos pestañas.

## Fuera de alcance

| Qué | A dónde va |
|---|---|
| Avisos al comentar | entrega 0.3 |
| Tickets por correo, con sus adjuntos | entrega 0.3 |
| Que el respaldo incluya la carpeta de adjuntos | entrega 0.7 |

## Preguntas abiertas

Sin valor asumido; se preguntan al detallar este change:

- Longitud máxima de un comentario.
- Si se comenta o se adjunta en un ticket cerrado.
- Cuántos adjuntos caben por ticket y por comentario.
- Si un adjunto se puede quitar, y quién.
- Quién descarga un adjunto de una nota interna.
- Si el motor gana el concepto de documento hijo (`ticket_comment`) o el comentario es un documento con campo de referencia.

## Capabilities

### New Capabilities

- `adjuntos`: subir, descargar y limitar archivos ligados a un documento.

### Modified Capabilities

- `tickets-de-ti`: comentarios, notas internas y adjuntos.
- `pantallas-genericas`: comentarios y adjuntos en la línea de tiempo del detalle.
- `bitacora-de-cambios`: qué queda de un comentario y de un adjunto, y qué no ve quien no ve notas internas.

## Impact

- Manejo de archivos subidos por usuarios: requiere revisión de seguridad antes de archivar.
- La ruta de subida no cabe en el tope de 1 MB de la API (`motor-de-documentos`); hay que decidir cómo convive.
