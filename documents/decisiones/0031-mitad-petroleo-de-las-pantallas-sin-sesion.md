# 0031 — Las pantallas sin sesión comparten la mitad petróleo del alta inicial

Fecha: 2026-11-28 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Reemplaza en parte a: [0030 alta inicial por pasos](0030-alta-inicial-por-pasos.md) (punto 9 y, del punto 8, que la mitad petróleo nueva fuera solo del alta inicial) y a [0027 pantallas sin sesión](0027-entrada-con-logo-de-modulo.md) (del punto 1, la franja turquesa de 4 px y las mitades de 45 % y 55 %) · Relacionado: [guía de interfaz](../arquitectura/interfaz.md), change `0-2-3`

## Decisión

DataDave-Dev vio la entrada junto al alta inicial ya construida y pidió que la mitad petróleo de la entrada tuviera el mismo diseño. Se decide, con opciones a la vista:

1. **La entrada y el cambio obligatorio de contraseña llevan la misma mitad petróleo que el alta inicial**: mitades de 42 % y 58 %, sin la franja turquesa de 4 px entre ellas, el hexágono del logo dibujado en líneas detrás, y el logo del módulo a 280 px.
2. **Lo que dice la mitad petróleo de cada pantalla no cambia.** En la entrada y en el cambio de contraseña sigue el rótulo "Empresa" y el nombre de la empresa a 32 px; en la entrada, además, la línea turquesa corta y la bienvenida. Abajo, la licencia.
3. **La mitad clara de la entrada y del cambio de contraseña no cambia.** Sigue la guía: sin sombras, esquinas de 6 y 10 px, controles de 44 px y título de 28 px. La sombra, las esquinas amplias y el título de 36 px siguen siendo solo del alta inicial (decisión 0030, punto 8).

## Por qué

- Con el alta inicial ya en su estilo nuevo, la entrada quedaba con otra proporción y otra mitad petróleo: dos pantallas seguidas de la misma instalación se veían de familias distintas.
- El nombre de la empresa se queda a 32 px porque un nombre largo a 40 px ocuparía tres o cuatro renglones.

## Consecuencias

- El hexágono de fondo deja de ser un adorno de una sola pantalla: aparece en las tres pantallas sin sesión. Sigue sin aparecer dentro de la aplicación.
- La mitad clara de la entrada pasa de 55 % a 58 % del ancho; su panel de 460 px sigue centrado en ella.
- En pantalla angosta (menos de 820 px) nada cambia: la franja con el logo y la empresa arriba, sin hexágono y, desde el 2026-11-30, sin el borde turquesa abajo (ver la última sección).
- La pantalla de carga no se toca: sigue toda en petróleo, sin hexágono.

## Alternativas descartadas

- **Pantallas**: solo la entrada, dejando el cambio obligatorio de contraseña con la mitad anterior.
- **Nombre de la empresa**: a 40 px, como el título del alta inicial; a 40 px y sin la línea turquesa corta.
- **Mitad clara**: llevar también el panel de la entrada al estilo del alta inicial (sombra, esquinas de 10 y 16 px, controles de 48 px).
- **Dónde va**: un change nuevo `0-2-4`.

## Propuestas del agente

- **Retirada** por David De Leon (DataDave-Dev), 2026-11-30: en pantalla angosta ya no se conserva el borde turquesa de 4 px bajo la franja del logo. Reemplaza, para la pantalla angosta, el punto 10 de la decisión 0027.
