# 0024 — Lenguaje visual de la interfaz: "Institucional" con navegación lateral

Fecha: 2026-11-27 · Estado: decidido; la forma de las esquinas la reemplaza [0025](0025-esquinas-redondeadas.md), y el color, la forma del encabezado y la de las tablas, [0032](0032-sistema-de-componentes.md) · Decidió: DataDave-Dev · Relacionado: [0004 stack](0004-stack-dotnet-react.md), [0011 comunidad e idiomas](0011-comunidad-e-idiomas.md), [guía de interfaz](../arquitectura/interfaz.md), change `0-2-1`

## Decisión

Toda la interfaz de OSME, en el núcleo y en todos los módulos, sigue un mismo lenguaje visual. El detalle está en `documents/arquitectura/interfaz.md`; aquí queda lo que se decidió y por qué.

1. **La dirección visual es "Institucional"**: encabezado en azul petróleo con el logo, la empresa y la cuenta; migas de pan; contenido denso y serio en paneles de esquinas casi rectas; tablas con encabezado oscuro y grupos; formularios de etiqueta y campo.
2. **La navegación es una barra lateral**, no una barra superior. Los módulos van a traer muchas más opciones que hoy.
3. **La barra lateral agrupa las opciones por módulo, cada grupo se pliega, y arriba hay un buscador** que filtra las opciones por nombre. El grupo donde está la persona queda abierto.
4. **Solo los colores de la marca**: azul petróleo `#074D63` y turquesa `#1DA6A5`, sus derivados y neutros fríos. Un rojo sobrio solo para acciones de peligro.
5. **La tipografía es Public Sans, incluida en la aplicación**: los archivos van en el repositorio y los sirve el propio servidor. La interfaz no pide nada a servidores de terceros.
6. **Solo tema claro por ahora.** El tema oscuro que existía se retira hasta que se diseñe.
7. **La pantalla de registros y la de alta o edición nunca comparten pantalla.** Una lista lleva a otra pantalla para crear o editar.
8. **Las altas que piden varias decisiones se hacen por pasos**, con revisión antes de crear. Primer uso: el alta de una cuenta.
9. **Los logos de `brand/` forman parte de la interfaz.**

## Por qué

- Se exploraron treinta direcciones, cada una dibujada en las doce pantallas del módulo de TI interno y del acceso. DataDave-Dev eligió "Institucional" por sentirse profesional, robusta y de confianza sin estorbar.
- Una barra superior deja de servir en cuanto hay más módulos: no caben, y no hay dónde agrupar. La barra lateral con grupos plegables y buscador conserva su forma con decenas de módulos.
- Una instalación puede no tener internet. Si la tipografía se pidiera a un servidor externo, la interfaz se vería distinta según la red, y cada visita avisaría a un tercero.
- Mezclar la lista con el formulario de edición en una misma pantalla confunde qué se está viendo y qué se está cambiando.

## Consecuencias

- Reemplaza, de la decisión 17 del change `0-2-1`, la parte que ponía la navegación en la barra superior, y el alta de cuenta como formulario único.
- La interfaz deja de seguir el tema oscuro del sistema operativo.
- Public Sans se distribuye con OSME bajo su licencia, SIL Open Font License 1.1, que hay que conservar junto a los archivos.
- Hacen falta variantes de los logos para fondo oscuro (letras en blanco), que hoy no existen en `brand/`.
- Un módulo nuevo no diseña su navegación ni sus colores: declara sus documentos y aparece como un grupo más de la barra lateral.
- La adaptación a celular sigue en el change `0-4-1`, que tendrá que resolver cómo se muestra la barra lateral en pantalla angosta.

## Alternativas descartadas

- **Las otras veintinueve direcciones exploradas** (entre ellas barra lateral oscura clásica, tablero de tarjetas, tema oscuro, estilo editorial y estilo de hoja de cálculo).
- **Navegación en barra superior**: no escala con el número de módulos.
- **Riel angosto de módulos más panel de opciones**: muy escalable, pero pide un icono por módulo y dos clics para cambiar de módulo.
- **Grupos fijos sin plegar ni buscador**: lo más simple hoy, pero con muchos módulos se vuelve una lista larga que hay que recorrer.
- **Fuentes del sistema**: sin archivos que distribuir, pero el diseño se ve distinto en cada sistema operativo.
- **Derivar ahora un tema oscuro**: entraría a producción un tema que nadie ha visto dibujado.
