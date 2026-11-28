# 0024 — La interfaz aprovecha el ancho de la pantalla

Fecha: 2026-11-28 · Estado: decidido · Decidió: DataDave-Dev · Relacionado: [0022 lenguaje visual](0022-lenguaje-visual.md), [0023 esquinas redondeadas](0023-esquinas-redondeadas.md), [guía de interfaz](../arquitectura/interfaz.md), change `0-2-1`

## Decisión

Varias vistas dejaban vacía buena parte de la pantalla. Se decide, con opciones a la vista:

1. **El contenido usa todo el ancho.** Se quita el ancho máximo de 1240 px que fijaba la guía de interfaz: tablas y paneles llegan hasta el borde derecho.
2. **Formularios en dos columnas.** Los campos cortos van lado a lado; los textos largos, las listas de opciones y permisos, los avisos, los pasos y los botones ocupan el ancho completo. Se quita el tope de 720 px del formulario.
3. **Detalle de un registro en dos columnas.** Dos datos por renglón; un texto largo ocupa el renglón completo.
4. **El corte es de 720 px de área de contenido.** Por debajo, formularios y detalle quedan en una columna. Nunca hay más de dos.
5. **Las pantallas sin sesión van en dos mitades**: a la izquierda una franja petróleo con el logo de OSME, a la derecha el formulario centrado en vertical y, abajo, la nota de conexión cifrada (o Salir, en el cambio obligatorio de contraseña). Ya no llevan barra superior. En pantalla angosta la franja pasa arriba. El alta inicial usa dos columnas de campos; entrar y el cambio de contraseña, una.
6. **Las alturas no cambian**: controles de al menos 44 px y renglones de tabla de 52 px.

## Por qué

- DataDave-Dev señaló que algunas vistas desperdiciaban mucho espacio, y marcó las cuatro: formularios, detalle, listas y pantallas sin sesión.
- Un formulario de una columna con tope de 720 px deja vacía más de la mitad de un monitor ancho; un detalle con un dato por renglón deja vacío casi todo el renglón.
- 44 px es el mínimo cómodo para tocar con el dedo; el espacio se gana a lo ancho, no apretando lo alto.

## Consecuencias

- Reemplaza, de la sección 5 de la guía de interfaz, "Ancho máximo de 1240 px" y la descripción de las pantallas sin sesión.
- En monitores muy anchos los renglones de una tabla quedan largos.
- La adaptación a celular sigue en el change `0-4-1`.

## Alternativas descartadas

- **Ancho**: subir el tope a 1600 px; mantener 1240 px pero centrado; dejarlo como estaba.
- **Columnas**: dos columnas solo en formularios; una columna más ancha; dejarlo como estaba.
- **Corte**: 900 px y 600 px.
- **Pantallas sin sesión**: panel centrado conservando la barra superior; ensanchar solo el alta inicial.
- **Densidad**: renglones de tabla de 44 px; modo compacto con renglones de 40 px y controles de 36 px.
