# 0027 — Las pantallas sin sesión llevan el logo del módulo, la empresa y la licencia

Fecha: 2026-11-28 · Estado: decidido · Decidió: DataDave-Dev · Relacionado: [0024 lenguaje visual](0024-lenguaje-visual.md), [0026 aprovechar el ancho](0026-aprovechar-el-ancho.md), [0021 acceso](0021-acceso.md), [guía de interfaz](../arquitectura/interfaz.md), change `0-2-1`

## Decisión

DataDave-Dev vio la entrada en el navegador y la encontró pobre y anticuada: media pantalla petróleo con solo el logo y un formulario suelto. Se dibujaron dos variantes dentro del lenguaje "Institucional" y eligió la de dos mitades refinadas. Se decide, con opciones a la vista:

1. **La mitad petróleo tiene contenido.** De arriba abajo: el logo del módulo; el rótulo "Empresa" con el nombre de la empresa y, solo en la entrada, una línea turquesa corta y un texto de bienvenida; abajo, sobre una línea, la licencia. Una franja turquesa de 4 px separa las dos mitades, que miden 45 % y 55 %.
2. **El logo es el del módulo, no el de OSME: TI interno, fijo por ahora.** Si el módulo no está cargado o no trae logo, va el de OSME. Qué logo va cuando haya varios módulos se decide después, en una decisión propia.
3. **Los logos de paquete se sirven sin sesión.** `GET /api/packages/{nombre}/logo` y `/logo-dark` responden a cualquiera, también antes del alta inicial. Lo demás de `/api/packages` sigue pidiendo sesión.
4. **El nombre de la empresa se entrega sin sesión**, en el estado `signed_out` de `GET /api/session`, con la misma forma que en `signed_in`: `company: { name }`.
5. **El pie dice solo la licencia**: "OSME · LGPL-3.0-or-later". Sin número de versión, porque hoy no hay una versión de OSME decidida ni servida.
6. **El formulario de la entrada va dentro de un panel**, con el rótulo "TI interno", el título "Entrar" y la línea petróleo de 2 px debajo; el botón ocupa el ancho del panel.
7. **La contraseña de la entrada se puede mostrar y ocultar** con un control dentro del campo. Solo en la entrada.
8. **El texto de bienvenida es** "Mesa de ayuda de TI interno. Entra con tu usuario para ver y registrar tickets."
9. **El alta inicial y el cambio obligatorio de contraseña heredan la mitad petróleo nueva** (logo de TI interno arriba, licencia abajo). Sus formularios siguen sin panel.
10. **En pantalla angosta (menos de 820 px) la franja pasa arriba con el logo y el nombre de la empresa.** El rótulo, la bienvenida y la licencia no se muestran.

## Por qué

- La entrada es lo primero que ve cada persona, todos los días. Una mitad de la pantalla sin nada que decir se lee como algo sin terminar.
- Quien entra reconoce el módulo que usa, no el proyecto con que está hecho; por eso el encabezado ya lleva el logo del módulo (guía de interfaz, sección 9).
- Decir a qué empresa se entra confirma que se abrió la instalación correcta antes de escribir una contraseña.
- Un logo es una imagen pública del producto: servirlo sin sesión no entrega ningún dato de la instalación más allá de qué módulos trae.

## Consecuencias

- Reemplaza, del punto 5 de la [decisión 0026](0026-aprovechar-el-ancho.md) y de la sección 5 de la guía de interfaz, "una franja petróleo con el logo de OSME"; y de la sección 9 de la guía, "solo con sesión" en las rutas de logo.
- Cualquiera que alcance el servidor en la red ve el nombre de la empresa y los logos de los módulos cargados, sin entrar.
- La interfaz nombra un módulo (`itdesk`) y lleva textos que hablan de tickets en una pantalla del núcleo. Es deuda aceptada mientras TI interno sea el único módulo; se salda con la decisión del punto 2.
- La entrada y las otras dos pantallas sin sesión comparten la mitad petróleo, pero solo la entrada lleva panel: se ven distintas hasta que se diseñen las otras dos.
- La pantalla de carga lleva el mismo logo y la misma licencia que la entrada (decisión 25 del `design.md` del change `0-2-1`, DataDave-Dev, 2026-11-28): al pasar de una a otra no cambia la marca.

## Alternativas descartadas

- **Composición**: encabezado petróleo, banda de migas y panel centrado, como la aplicación por dentro (la otra variante dibujada); dejar la entrada como estaba.
- **Logo**: el módulo principal elegido en ajustes por cada instalación; los logos de todos los módulos cargados.
- **Cómo llega el logo**: compilarlo en la interfaz; que el estado `signed_out` diga qué logo va, con una ruta pública solo para ese.
- **Empresa**: no mostrarla, para no revelar nada sin sesión.
- **Pie**: la versión del servidor junto a la licencia; sin pie.
- **Bienvenida**: "Entra con tu usuario para ver y registrar tickets.", sin nombrar el módulo.
- **Pantalla angosta**: apilar todo el contenido de la mitad petróleo arriba; solo el logo, como antes.
- **Las otras dos pantallas**: dejarlas exactamente como estaban.
- **Mostrar la contraseña**: en todos los campos de contraseña.

## Propuestas del agente, pendientes de autorizar

- En el cambio obligatorio de contraseña la mitad petróleo también muestra el nombre de la empresa (ahí ya hay sesión); en el alta inicial no hay empresa que mostrar.
- El control de la contraseña se llama siempre "Mostrar contraseña" y se anuncia como activado o desactivado, sin un segundo texto "Ocultar contraseña".
- El texto alternativo del logo del módulo es "OSME IT Desk".
- "Conexión cifrada" lleva un candado dibujado delante.
