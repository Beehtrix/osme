# 0022 — Catálogos configurables como documentos declarados

Fecha: 2026-11-28 · Estado: decidido · Decidió: DataDave-Dev · Relacionado: [0003 documentos declarados](0003-documentos-declarados.md), [0005 adaptación](0005-adaptacion-configuracion-y-extensiones.md), [0008 multi-empresa](0008-multi-empresa.md), [0020 roles editables](0020-roles-editables.md), [convenciones de base de datos](../arquitectura/base-de-datos.md)

Concreta el "catálogos" de la capa 1 de la 0005; no reemplaza ninguna decisión anterior. Todas las respuestas las dio DataDave-Dev el 2026-11-28, respondiendo preguntas con opciones; en todas eligió lo recomendado.

## Decisión

Las listas de valores que una empresa necesita ajustar (estados, prioridades, categorías, marcas, tipos) son **catálogos que el cliente configura desde pantalla**, y vale para todos los módulos porque lo aplica el motor de documentos.

1. **Cada catálogo es un documento declarado** del paquete que lo usa (`itdesk.brand`), con su tabla, API, pantallas, permisos y bitácora. El motor gana un **campo de referencia** a otro documento, con buscador en pantalla.
2. **Valores de fábrica editables.** El paquete trae valores iniciales; el cliente los edita, los desactiva y agrega los suyos. Una actualización del paquete no reescribe un valor que el cliente ya editó o desactivó (misma regla que los roles, 0020).
3. **Un valor no se borra: se desactiva.** Deja de ofrecerse y los registros que lo usan lo siguen mostrando.
4. **El nombre de un valor no se repite nunca** dentro de su catálogo, ni contra valores desactivados. Para volver a usar un nombre se reactiva el valor viejo. La comparación ignora mayúsculas y espacios sobrantes.
5. **Protección por regla, no por valor.** Ningún valor concreto está protegido. El sistema impide desactivar el valor marcado como predeterminado de un catálogo y, en catálogos con tipo base, el último valor activo de cada tipo.
6. **Catálogos con comportamiento: tipo base fijo.** Cuando el código depende del significado de un valor, el catálogo declara tipos base fijos y cada valor del cliente pertenece a uno. El código depende del tipo, nunca del nombre. Primer caso: los estados del ticket, con los tipos abierto, en proceso, resuelto y cerrado.
7. **Orden: lo declara cada catálogo.** Manual, con campo de posición, donde el orden significa algo (estado, prioridad); alfabético en los demás (marca, modelo).
8. **Alcance entre empresas** (0008): compartidos de fábrica; cada catálogo puede marcarse como exclusivo de una empresa.
9. **Permisos por catálogo.** Cada catálogo se concede a un rol como cualquier otro documento (0020); no hay un permiso único de "administrar catálogos".
10. **Idioma.** Un valor de fábrica intacto se muestra en el idioma de cada usuario, con las traducciones del paquete. Si el cliente lo renombra, queda con ese texto único para todos. Los valores creados por el cliente tienen un solo texto.

## Por qué

- Un solo mecanismo: sigue la 0003 y la regla de no escribir a mano lo que el motor ya genera. Lo que se agrega al motor lo heredan todos los módulos.
- Llave foránea real dentro del paquete, campos propios por catálogo (plazos en la prioridad, regla de asignación en la categoría) y campos personalizados, sin trabajo extra.
- Como los valores son datos del cliente, actualizar un módulo no los pisa.
- El tipo base permite estados a la medida sin romper el cierre, los tiempos de atención ni los tableros.

## Consecuencias

- El motor necesita: campo de referencia, `is_active` con la regla "desactivar", unicidad de nombre, datos de fábrica por documento y campo de posición. Se construye en el change `0-3-2`, después de que el `0-3-1` entregue la edición de registros.
- **Primer uso real: la prioridad del ticket.** Deja de ser una lista fija con `CHECK` en la base y pasa a catálogo, migrando los tickets existentes. Se adelanta de la entrega 0.2 solo el catálogo; la asignación automática sigue en la 0.2.
- Cada catálogo llega en la entrega que ya tenía asignada; esta decisión no reordena entregas.
- El **campo dependiente** (al elegir marca solo se ofrecen sus modelos) se construye en la entrega 0.4, con el primer caso real.
- La opción de **exclusivo por empresa** se construye en la entrega 0.2, con varias empresas. Hasta entonces los catálogos son compartidos.
- Las **transiciones** entre estados se definen entre tipos base y son fijas hasta la entrega 0.5; un estado nuevo hereda las de su tipo.
- Renombrar un valor cambia cómo se ve en los registros históricos, porque estos guardan la referencia y no el texto.

## Alternativas descartadas

- **Tabla genérica de listas en el núcleo**, de la que leen los campos de opción: rápida para listas simples, pero no sirve para catálogos con campos propios, no tiene llave foránea y guarda datos del módulo en el núcleo.
- **Híbrido** (tabla genérica para listas simples, documento para las ricas): dos mecanismos que mantener.
- **Estados totalmente libres**, sin tipo base: más flexible y fácil de dejar inconsistente.
- **Estados fijos, solo renombrables**: no deja agregar estados.
- **Valores de fábrica que no se pueden desactivar** y **sin protección alguna**.
- **Nombre único solo entre activos**: dos valores distintos con el mismo nombre en los históricos.
- **Texto por idioma en cada valor**: es traducir contenido capturado, fuera de la fase 0.
- **Un permiso único para todos los catálogos de un módulo.**

## Preguntas abiertas

- Cómo se migran los tickets existentes de prioridad en texto a referencia. Se decide en el `design.md` del change `0-3-2`.
- Qué pasa con un valor de fábrica nuevo que llega en una actualización cuando el cliente ya tiene uno con ese nombre.
