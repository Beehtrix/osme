# OSME — fase 16: TI interno, segunda vuelta (alcance)

Fecha: 2026-11-28 · Estado: **alcance decidido por DataDave-Dev el 2026-11-28**; sin cortar en entregas · Relacionado: [hoja de ruta](../../hoja-de-ruta/hoja-de-ruta.md), [fase 0](../fase-00-base-ti-interno/diseno.md), [decisión 0022](../../decisiones/0022-catalogos-configurables.md)

Todo lo aquí escrito lo decidió DataDave-Dev el 2026-11-28, respondiendo preguntas con opciones. Lo que nadie ha decidido está en "Preguntas abiertas", sin valor.

## 1. Intención

Completar TI interno con lo que la fase 0 no trae. La fase 0 no se mueve: conserva su alcance fijo y sus 7 entregas.

- **Lugar en el orden:** después de la fase 1 (Productos + Inventario) y antes de la fase 2 (Compras), para que los consumibles se apoyen en Inventario.
- **Número:** 16. El número es un identificador, no la posición; ninguna fase se renumera.

## 2. Alcance

### 2.1 Tickets

- **Incidente / solicitud**: tipo de ticket, "algo falla" frente a "necesito algo".
- **Catálogo de servicios**: solicitudes con formulario propio (alta de usuario, pedir equipo, acceso a carpeta).
- **Respuestas guardadas**: plantillas de texto para contestar lo repetido.
- **Conversación en vivo**: no hay un chat aparte. La conversación del ticket se ve como chat y los mensajes llegan al instante, sin recargar. Al resolver o cerrar, el solicitante recibe un correo con toda la conversación.
- **Tickets recurrentes**: se levantan solos cada cierto tiempo.
- **Tickets ligados**: duplicado, padre e hijo, fusionar; una falla general agrupa muchos tickets.
- **Encuesta al cerrar**: el solicitante califica la atención.
- **Tiempo trabajado**: horas invertidas por ticket.
- **Problemas y cambios**: causa raíz de fallas repetidas y cambios planeados con aprobación. Parte del módulo, **apagado de fábrica**; la empresa lo activa.

Las notas internas no están aquí: entran a la fase 0, en el change `0-3-1`.

### 2.2 Equipos

- **Alta y baja de empleado**: lista de pasos al entrar o salir alguien (entregar o recoger equipo, crear o cerrar cuentas). El alta produce la carta responsiva de lo entregado (una carta por entrega, ver fase 0, sección 2.2).
- **Préstamos**: equipo prestado con fecha de devolución y aviso.
- **Accesos por empleado**: qué sistemas y cuentas tiene cada persona, sin guardar contraseñas.
- **Contratos y renovaciones**: soporte, pólizas, internet, dominios y certificados, con vencimiento y aviso.
- **Ubicación física**: sitio, sala, rack.
- **Componentes**: un equipo contiene otros.
- **Conteo físico con QR**: recorrer escaneando etiquetas y ver qué falta o sobra.
- **Baja de equipo**: motivo, destino y constancia de borrado de datos.
- **Red**: direcciones IP, VLAN y puertos por equipo.
- **Costo**: el equipo guarda costo y fecha de compra, factura y proveedor. **La depreciación no va en TI**: la calcula Activos fijos (fase 11), ligando su activo al equipo. Sin Activos fijos no hay valor en libros.
- **Mantenimiento preventivo**: un plan por equipo o por tipo de equipo genera tickets programados (sobre los tickets recurrentes); el resultado queda en el historial del equipo. Sin órdenes de trabajo. La fase 14 (Mantenimiento) queda para maquinaria y no depende de esto.

### 2.3 Consumibles

Caso guía: tóner con su ubicación física, ligado a las impresoras que lo usan (un tóner genérico sirve a dos o más), que se descuenta al instalarlo, con reportes de resurtido.

- **Inventario lleva las existencias; TI lo usa.** El consumible es un artículo de Inventario (almacén, ubicación, mínimos, resurtido).
- TI agrega la **compatibilidad** consumible ↔ modelos de equipo y la acción **"instalar en este equipo"**, que descuenta por el servicio público de Inventario.
- Sin Inventario instalado, la función no aparece.

### 2.4 Entradas y salidas

- **Alertas de monitoreo**: un sistema externo levanta tickets por la API pública, sin duplicar la misma alerta.
- **Avisos generales**: "el servidor está caído" visible en el portal del empleado.
- **Sugerir artículo al levantar**: mientras se escribe el título se muestran soluciones de la base de conocimiento, por búsqueda de texto y sin IA.

### 2.5 Extensiones oficiales aparte

No son parte del módulo; se instalan como paquete.

- **Bóveda de contraseñas**: cifrado, llave maestra fuera de la base, registro de quién vio qué y revisión de seguridad propia. Quien no la instala no carga el riesgo.
- **Descubrimiento automático**: recibe el inventario de un agente de código abierto ya existente y lo vuelca a los equipos de TI por el servicio público. No se escribe un agente propio.

### 2.6 Ampliación del 2026-11-30

Decidido por DataDave-Dev el 2026-11-30, en la [decisión 0034](../../decisiones/0034-alcance-de-ti-interno-tras-el-catalogo.md).

- **Prioridad por impacto y urgencia**: opcional, apagada de fábrica.
- **Aviso de tickets duplicados** al levantar, por parecido de texto y sin IA; no bloquea.
- **Incidentes de seguridad informática**: tickets con tipo propio y visibilidad limitada a un rol.
- **Firma de recibido en pantalla** para las entregas de equipo.
- **PWA**: instalable y con avisos push, sin trabajo sin conexión.
- **Respaldos de la empresa**: registro manual de respaldos y de pruebas de restauración, con aviso de vencimiento; el estado automático llega por la API pública.
- **Servicios tecnológicos y proveedores de internet**: documento "servicio", ligado a contratos y a tickets.
- **Clave de licencia**: va en la bóveda de contraseñas (sección 2.5), no en el módulo.

## 3. Descartado

- Chat aparte dentro del ticket y chat previo al ticket.
- Inventario propio de consumibles dentro de TI, y la variante que cede a Inventario si está instalado.
- Depreciación simple calculada en TI.
- Calendario y órdenes de mantenimiento propios en TI; esperar a la fase 14 para los preventivos.
- Bóveda dentro del módulo; solo enlace a un gestor externo.
- Agente de descubrimiento propio; descubrimiento dentro del módulo.
- Problemas y cambios siempre visible, o como extensión.
- Meter todo esto en la fase 0, o repartirlo entre varias fases.

## 4. Preguntas abiertas

- Corte en entregas y su orden.
- Qué agente de código abierto usa el descubrimiento automático.
- Reportes de resurtido: si los da Inventario tal cual o TI agrega los suyos, y si generan órdenes de compra cuando exista Compras (fase 2).
- Conversación en vivo: qué momento dispara el correo (resolver, cerrar o ambos) y quién más lo recibe.
- Encuesta al cerrar: escala y preguntas.
- Si las extensiones de la sección 2.5 se construyen dentro de esta fase o después.
- Detalle de cada función: campos, reglas y valores. Se pregunta al detallar su change.
