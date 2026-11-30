# 0025 — Esquinas redondeadas en la interfaz

Fecha: 2026-11-28 · Estado: decidido; los radios y "sin sombras" los reemplaza [0032](0032-sistema-de-componentes.md) · Decidió: DataDave-Dev · Reemplaza en parte a: [0024 lenguaje visual](0024-lenguaje-visual.md) (solo la forma de las esquinas) · Relacionado: [guía de interfaz](../arquitectura/interfaz.md), change `0-2-1`

## Decisión

La interfaz deja las esquinas casi rectas y pasa a esquinas redondeadas, para un aspecto más suave. Lo demás de la decisión 0024 sigue igual.

1. **Dos radios.** 6 px en campos, botones, etiquetas de estado y el número de cada paso; 10 px en paneles, tablas, avisos y el indicador de pasos.
2. **Las etiquetas de estado siguen siendo rectángulos**, con el mismo radio que los controles. No hay píldoras.
3. **Solo se redondea lo que flota.** El encabezado, la barra lateral (con su buscador y sus opciones) y la banda de migas siguen rectos, porque van de borde a borde.
4. **Lo que va dentro de un panel sigue su esquina**: la banda de título y el encabezado oscuro de la tabla se recortan a la esquina del panel.

## Por qué

- DataDave-Dev pidió suavizar los bordes de toda la aplicación: no quiere cuadros perfectos.
- Dos radios y no uno: con un solo valor chico, el redondeo casi no se nota en un panel grande; con uno grande, los controles de 44 px se ven demasiado blandos.
- Lo que toca el borde de la ventana no tiene esquina que redondear sin separarlo del borde, y separarlo cambiaría la estructura de la pantalla que fijó la decisión 0024.

## Consecuencias

- Reemplaza, del punto 1 de la decisión 0024, "paneles de esquinas casi rectas", y de la guía de interfaz, la regla de 2 px y "sin tarjetas redondeadas".
- La regla "sin píldoras" se mantiene.
- Sigue sin haber sombras ni degradados decorativos.

## Alternativas descartadas

- **6 px en todo**: lo más simple, pero en paneles grandes casi no se nota.
- **8 px en todo**: los controles quedan muy blandos.
- **Escala 8 px / 14 px**: aspecto de tarjeta, el que más se aleja de "Institucional".
- **Etiquetas de estado en píldora.**
- **Redondear también las opciones y el buscador de la barra lateral.**
