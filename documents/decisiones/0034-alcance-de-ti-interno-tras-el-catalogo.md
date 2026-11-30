# 0034 — TI interno: lo que entra tras comparar contra el catálogo de un IT Desk

Fecha: 2026-11-30 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Complementa a: [0008 multi-empresa](0008-multi-empresa.md) (punto 4), [0022 catálogos configurables](0022-catalogos-configurables.md) (punto 2) · Relacionado: [fase 0](../fases/fase-00-base-ti-interno/diseno.md), [fase 16](../fases/fase-16-ti-interno-segunda-vuelta/diseno.md), [0020 roles editables](0020-roles-editables.md)

## Decisión

DataDave-Dev trajo un catálogo de lo que lleva un buen IT Desk (ITSM + ITAM) y pidió validar qué estaba contemplado. Lo que no aparecía en ningún documento se le preguntó, una por una y con opciones, el 2026-11-30. Respondió así:

### Afectan el modelo de datos

1. **Calendario de atención por empresa.** Horarios laborales y días festivos se configuran por empresa, con excepción opcional por sucursal. Entrega 0.5, junto con los tiempos de atención.
2. **Tipo base "en espera".** Los estados del ticket ganan un quinto tipo base, que detiene el reloj del plazo mientras se espera al usuario o al proveedor. Entrega 0.5. Complementa el punto 6 de la 0022, que nombraba cuatro tipos.
3. **El equipo tiene dos campos de estado.** Estado operativo, catálogo editable; y situación administrativa, que mueve el sistema con las entregas y las bajas. Entrega 0.4.
4. **Un rol puede limitarse a empresa y sucursal.** El límite lo aplica el motor de documentos. Entrega 0.2. Complementa la 0008, que solo hablaba de empresa.
5. **Permiso por acción de negocio.** Un documento declara acciones propias (aprobar, exportar, dar de baja) y el motor genera un permiso por cada una, igual que con las acciones de la API. Entra con la primera acción real, las aprobaciones de la entrega 0.5.
6. **Puesto y jefe directo** en el directorio de empleados. Entrega 0.2.

### Tickets

7. **Prioridad por impacto y urgencia:** opcional y apagada de fábrica. Fase 16.
8. **Escalamiento automático:** no es función aparte; se arma con las reglas automáticas de la entrega 0.5.
9. **Cierre automático de tickets resueltos:** no viene de fábrica; el cliente lo arma con las reglas automáticas si quiere. (Aquí no eligió lo recomendado, que era traerlo de fábrica en la 0.5.)
10. **Tickets duplicados:** aviso al levantar, por parecido de texto y sin IA, que no bloquea. Fase 16.

### Equipos y licencias

11. **Extraviado y robado** son valores de la situación administrativa, con motivo y fecha. Entrega 0.4.
12. **Transferir un equipo** entre empresas o sucursales es un movimiento propio: quién entrega, quién recibe, origen, destino y motivo. Entrega 0.4.
13. **Una licencia se asigna a un equipo o a una persona.** Entrega 0.4.
14. **Costo y renovación de la licencia** en la entrega 0.4. **La clave no se guarda en el módulo**: va a la bóveda de contraseñas, extensión de la fase 16.
15. **Firma de recibido:** se queda la carta impresa, firmada a mano y escaneada como adjunto. La firma en pantalla va a la fase 16.

### Para todos los módulos

16. **Búsqueda global** como pieza del núcleo: cada documento declara qué campos se buscan y el motor respeta los permisos. Entrega 0.6.
17. **Acciones masivas** en las listas genéricas (asignar, cambiar estado, cerrar varios). Entrega 0.5.
18. **PWA:** instalable y con avisos push, sin trabajo sin conexión. Fase 16.
19. **La bitácora de cambios solo admite inserciones** —ni la aplicación ni su usuario de base de datos editan o borran— y se exporta a Excel/CSV con permiso propio. Vale desde el change `0-3-1`, que la crea.

### Lo que no existía

20. **Incidentes de seguridad informática:** tickets con un tipo propio y visibilidad limitada a un rol. Sin módulo aparte. Fase 16.
21. **Respaldos de la empresa:** registro manual de respaldos y de pruebas de restauración, con aviso de vencimiento; el estado automático llega por la API pública. Fase 16.
22. **Servicios tecnológicos y proveedores de internet:** documento "servicio", ligado a contratos y a tickets; una caída es un ticket ligado al servicio. Fase 16.

## Por qué

- Los seis primeros puntos tocan el modelo de datos de entregas que aún no se construyen; decidirlos después obligaba a rehacer consultas y migrar datos.
- Lo que sirve a cualquier módulo (búsqueda, acciones masivas, permisos, bitácora) va al núcleo, por la anti-meta de la fase 0 de no dar a TI un atajo que otro módulo no pueda usar.
- Lo demás va a la fase 16 para no agrandar más la fase 0.

## Consecuencias

- **La fase 0 crece.** Su alcance era fijo; estos puntos lo amplían por decisión de DataDave-Dev: entregas 0.2 (puntos 4 y 6), 0.4 (3, 11, 12, 13, 14), 0.5 (1, 2, 5, 17), 0.6 (16) y el change `0-3-1` (19).
- La tabla de catálogos de la fase 0 cambia: "Estado del equipo" pasa a ser el estado operativo.
- Las transiciones entre tipos base, fijas hasta la 0.5 según la 0022, tendrán que incluir "en espera".

## Detalle decidido el mismo día

Las preguntas que quedaban abiertas se hicieron enseguida, con opciones. DataDave-Dev respondió el 2026-11-30:

- **Punto 2, "en espera".** Solo se entra desde el tipo "en proceso" y se regresa a "en proceso". Desde "en espera" también se pasa directo a "resuelto", que sigue exigiendo el tipo de falla. Un ticket "abierto" no se pone en espera.
- **Punto 3, situación administrativa.** Lista fija de seis valores: en almacén, asignado, en préstamo, extraviado, robado, dado de baja. El cliente no agrega valores. "En préstamo" existe desde la 0.4 y se usa cuando lleguen los préstamos (fase 16).
- **Punto 3, quién la cambia.** En almacén, asignado, en préstamo y dado de baja solo cambian como efecto de una entrega, devolución, préstamo o baja. Extraviado y robado los marca una persona, con motivo y fecha obligatorios.
- **Punto 4, dónde va el límite.** En la asignación del rol a la cuenta ("Técnico en sucursal Monterrey"), no en el rol. Varias asignaciones de una cuenta se suman.
- **Punto 4, con el alcance del rol.** Se cruzan: "todos" es todos los de mis sucursales; "solo los propios" es los que yo creé y además dentro de mis sucursales.
- **Punto 4, registro con la sucursal vacía.** Una cuenta limitada a una sucursal no lo ve; solo las cuentas sin límite de sucursal en esa empresa. Los catálogos no llevan sucursal y no se afectan.
- **Punto 1, forma del calendario.** Cada día de la semana admite varias franjas de horario, o es inhábil; así la comida no cuenta para el plazo. Los festivos son una lista de fechas con nombre, cada una marcada como "se repite cada año" o no. (Aquí no eligió lo recomendado, que era una sola franja por día.)

## Sin decidir

Quedan fuera, sin fase asignada: conector con ERP VIA y entrada con Active Directory o Entra ID. Reportes financieros y costo total de propiedad dependen de Compras (fase 2) y Activos fijos (fase 11).

El resto del detalle (campos, textos, valores) se pregunta al detallar cada change.

## No se reabrió

El catálogo también pedía cosas que chocan con decisiones tomadas; siguen como estaban: TI sin órdenes de trabajo ni depreciación (fase 16), base PostgreSQL (0001), conectores como extensiones (0015), lo fiscal en localización (0006).

## Alternativas descartadas

Calendario único por instalación o plazos 24/7; casilla "pausa el plazo" por estado, o sin pausa; un solo catálogo de estado del equipo; límite solo por empresa, o sucursal hasta la fase 16; acciones de negocio cubiertas por "modificar"; puesto y jefe directo hasta Nómina; prioridad calculada en la 0.2; escalamiento como función propia; cierre automático de fábrica; esperar a la IA para duplicados; robo y extravío como baja; transferir editando el campo; licencias solo por equipo; clave de licencia en el módulo; firma en celular en la 0.4; búsqueda solo en TI; acciones masivas en la fase 16; PWA sin conexión; bitácora solo exportable; incidentes de seguridad y respaldos como documento o extensión aparte; servicios solo como contratos.
