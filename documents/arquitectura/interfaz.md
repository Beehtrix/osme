# OSME — guía de interfaz

Fecha: 2026-11-27 · Estado: **decidido** lo marcado **[D]**; lo marcado **[P]** es pregunta abierta, sin valor · Relacionado: [arquitectura](arquitectura.md), [decisión 0024](../decisiones/0024-lenguaje-visual.md), [decisión 0025](../decisiones/0025-esquinas-redondeadas.md), [decisión 0026](../decisiones/0026-aprovechar-el-ancho.md), [decisión 0027](../decisiones/0027-entrada-con-logo-de-modulo.md)

Esta guía vale para el núcleo, los módulos oficiales, las localizaciones y las extensiones. Casi ninguna pantalla se escribe a mano: las dibuja la interfaz a partir de la declaración de cada documento, y es la interfaz quien aplica esta guía. Una pantalla propia del núcleo (entrada, usuarios, roles) la sigue igual.

La dirección se llama "Institucional". Sale de una maqueta de doce pantallas aprobada por DataDave-Dev el 2026-11-27; los valores de abajo se tomaron de ella. Lo que la maqueta no fija, o fijó sin que nadie lo decidiera, está en la sección 9 como pregunta abierta.

## 1. Principios **[D]**

- **Seria y de confianza, sin estorbar.** Densidad media, jerarquía clara, una acción principal por pantalla.
- **Registros y edición no comparten pantalla.** La lista lleva a otra pantalla para crear o editar; nunca se edita junto a la lista.
- **Las altas con varias decisiones van por pasos**, con una revisión antes de crear.
- **El módulo no diseña.** Un módulo declara sus documentos; la navegación, los colores y los componentes son los mismos para todos.
- **Nada de terceros.** La interfaz no pide tipografías, iconos ni scripts a otro servidor.

## 2. Color **[D]**

Solo los dos colores de la marca, sus derivados y neutros fríos.

| Uso | Valor |
|---|---|
| Petróleo (marca): encabezado, botón principal, encabezado de tabla, enlaces | `#074D63` |
| Petróleo oscuro: títulos, texto sobre tintes | `#04323f` |
| Turquesa (marca): marca de la opción activa | `#1DA6A5` |
| Turquesa oscuro: rótulos pequeños sobre claro | `#0b6463` |
| Tinte turquesa: fondos de selección | `#e3f4f4` |
| Texto | `#10262e` |
| Texto secundario | `#33505a` |
| Texto de apoyo y rótulos | `#4a626b` |
| Borde de campo | `#5d7781` |
| Borde de panel | `#9fb2b9` |
| Línea entre renglones | `#d5dfe3` |
| Banda de grupo y de migas | `#e4eef1` |
| Fondo de página | `#f1f4f5` |
| Superficie | `#ffffff` |
| Texto secundario sobre petróleo | `#d3e6eb` |
| Peligro (solo acciones que quitan acceso) | `#9b1c14` |

- El texto blanco va sobre petróleo, nunca sobre turquesa: no alcanza el contraste mínimo. Sobre turquesa el texto es petróleo oscuro.
- Lo que deba distinguirse (prioridades, estados) cambia también en relleno o forma, no solo en tono.
- Solo tema claro. La interfaz no sigue el tema oscuro del sistema operativo.

## 3. Tipografía **[D]**

- **Public Sans**, pesos 400, 500, 600 y 700, incluida en el repositorio y servida por el propio servidor, con las fuentes del sistema como respaldo. Su licencia (SIL Open Font License 1.1) se conserva junto a los archivos.
- Tamaños: texto 15 px; tablas y ayudas 13 a 14 px; rótulos en mayúsculas 11 a 12 px con espaciado de 0.08 em y peso 700; título de pantalla 28 px en peso 700.
- Las cifras de fechas y cantidades usan números tabulares.

## 4. Forma **[D]**

- Esquinas redondeadas ([decisión 0025](../decisiones/0025-esquinas-redondeadas.md), DataDave-Dev, 2026-11-28): 6 px en campos, botones, etiquetas y el número de cada paso; 10 px en paneles, tablas, avisos y el indicador de pasos. Sin píldoras.
- Solo se redondea lo que flota. El encabezado, la barra lateral (con su buscador y sus opciones) y la banda de migas siguen rectos; la banda de título y el encabezado de tabla se recortan a la esquina de su panel.
- Bordes de 1 px; 2 px solo en la línea bajo el título de pantalla y en el botón de peligro.
- Sin sombras ni degradados decorativos.
- Controles de al menos 44 px de alto.

## 5. Estructura de una pantalla con sesión **[D]**

```
+--------------------------------------------------------------------+
| ENCABEZADO petróleo: logo · empresa            cuenta · Salir      |
+----------------------+---------------------------------------------+
| BARRA LATERAL        | MIGAS: Acme › TI interno › Tickets          |
|  [ Buscar opción ]   +---------------------------------------------+
|  v TI INTERNO        | Rótulo de sección                           |
|    > Tickets         | Título de pantalla        [ Acción principal]|
|  v ACCESO            | ------------------------------------------- |
|      Usuarios        |                                             |
|      Roles           | Contenido: panel con tabla, formulario      |
|      Ajustes         | o detalle                                   |
|  > INVENTARIO        |                                             |
+----------------------+---------------------------------------------+
```

- **Encabezado.** Fondo petróleo, a todo lo ancho. A la izquierda el logo y el nombre de la empresa; a la derecha el nombre de la cuenta, que lleva a cambiar la contraseña, y Salir.
- **Barra lateral.** Las opciones se agrupan por módulo. Cada grupo lleva el nombre del módulo como rótulo y se pliega y despliega. Arriba hay un buscador que filtra las opciones por nombre mientras se escribe. El grupo que contiene la pantalla actual está abierto y su opción marcada con turquesa y peso 700. Solo aparecen las opciones que la cuenta puede ver; un grupo sin opciones visibles no aparece.
- **Migas de pan.** Empresa, módulo y pantalla; en detalle y edición, también el registro.
- **Título de pantalla.** Rótulo pequeño de sección, título de 28 px y, a la derecha, la acción principal; debajo, una línea petróleo de 2 px.
- **Contenido.** Usa todo el ancho disponible, sin ancho máximo ([decisión 0026](../decisiones/0026-aprovechar-el-ancho.md), DataDave-Dev, 2026-11-28).
- **Formularios y detalle.** En dos columnas a partir de 720 px de área de contenido, nunca más de dos. En un formulario comparten renglón los campos cortos; textos largos, listas de opciones, avisos, pasos y botones ocupan el ancho completo. En el detalle van dos datos por renglón y un texto largo ocupa el renglón completo.

Las pantallas sin sesión (entrada, alta inicial, cambio de contraseña obligatorio) no llevan barra lateral ni encabezado: van en dos mitades de 45 % y 55 %, separadas por una franja turquesa de 4 px ([decisión 0027](../decisiones/0027-entrada-con-logo-de-modulo.md), DataDave-Dev, 2026-11-28).

- **Mitad petróleo, a la izquierda.** Arriba el logo del módulo (TI interno, fijo por ahora; el de OSME si el módulo no trae logo). Al centro el rótulo "Empresa" y el nombre de la empresa en 32 px, cuando ya existe. Abajo, sobre una línea, "OSME · LGPL-3.0-or-later". Solo la entrada agrega, bajo la empresa, una línea turquesa corta y el texto de bienvenida.
- **Mitad clara, a la derecha.** El formulario centrado en vertical y, abajo, la nota de conexión cifrada (o Salir, en el cambio obligatorio de contraseña). En la entrada el formulario va dentro de un panel de 460 px con el rótulo del módulo, el título, la línea petróleo de 2 px, el botón a todo el ancho del panel y un control para mostrar la contraseña dentro de su campo. El alta inicial usa dos columnas de campos y, como el cambio de contraseña, no lleva panel.
- **En pantalla angosta** la mitad petróleo pasa arriba como una franja con el logo y el nombre de la empresa, y nada más.

## 6. Componentes **[D]**

| Componente | Cómo es |
|---|---|
| Botón principal | Fondo y borde petróleo, texto blanco, peso 700. Uno por pantalla |
| Botón secundario | Fondo blanco, borde y texto petróleo, peso 600 |
| Botón de peligro | Fondo blanco, borde de 2 px y texto en rojo `#9b1c14`, peso 700 |
| Campo | Borde `#5d7781`, fondo blanco, 44 px de alto, etiqueta encima en peso 600; el error va debajo y marca el campo |
| Panel | Fondo blanco, borde `#9fb2b9`, esquina de 10 px |
| Tabla | Encabezado petróleo con rótulos en mayúsculas blancas; renglones de 52 px separados por una línea; el primer dato es el enlace al registro; una flecha al final del renglón |
| Grupo de tabla | Banda `#e4eef1` con título, una nota y el conteo |
| Etiqueta de estado | Rectángulo de 6 px de esquina; el estado más fuerte va relleno, el más débil solo con borde |
| Reglas de un campo | Lista fija bajo el campo; al guardar, las que el servidor rechaza quedan marcadas |
| Acción con efecto | Renglón con el nombre y una línea que explica qué pasa, y el botón al lado |
| Pasos | Indicador con el paso actual y los ya hechos; Anterior y Siguiente; revisión antes de crear |

## 7. Marca **[D]**

- Los logos viven en `brand/` y forman parte de la interfaz. No se deforman ni se recolorean.
- Sobre fondo petróleo se usa una variante con las letras en blanco, que conserva el color de acento.

## 8. Lo que queda para después **[D]**

| Qué | Dónde |
|---|---|
| Barra lateral y tablas en pantalla de celular | change `0-4-1` |
| Tema oscuro | sin fecha; se diseña antes de construirlo |
| Textos en dos idiomas | change `0-4-1` |

## 9. Lo que se decidió después de la maqueta **[D]**

La maqueta dejó ocho puntos sin decidir. DataDave-Dev respondió siete el 2026-11-27, con opciones a la vista.

- **Logo del encabezado: el del módulo donde se está.** En las pantallas del núcleo (usuarios, roles, ajustes) y cuando el módulo no trae logo, va el de OSME. **Descartado: siempre el de OSME**, que era lo recomendado.
- **Bajo el nombre de la empresa va el nombre visible del módulo actual;** en pantallas del núcleo, nada. **Descartado: dejar solo la empresa**, que era lo recomendado.
- **La barra lateral mide 260 px y un botón del encabezado la oculta y la muestra.** **Descartado: siempre visible** y **240 px.**
- **La interfaz recuerda en ese navegador qué grupos quedaron plegados y si la barra está oculta.** No se guarda en el servidor ni viaja a otros equipos. **Descartado: no recordarlo** y **guardarlo con la cuenta.**
- **Cada paquete trae su logo y el servidor lo sirve.** Dos SVG con nombre fijo en la carpeta del paquete, `logo.svg` (fondo claro) y `logo-dark.svg` (fondo oscuro), entregados por `GET /api/packages/{nombre}/logo` y `/logo-dark`, sin pedir sesión desde la [decisión 0027](../decisiones/0027-entrada-con-logo-de-modulo.md) (antes, solo con sesión), como imagen y con una política de contenido que impide scripts. Sin archivo responde no encontrado y la interfaz usa el logo de OSME. Los logos de OSME van compilados con la interfaz. **Descartado: logos de módulos compilados en la interfaz por nombre**, que dejaría sin logo a las extensiones.
- **Las listas van planas en el change `0-2-1`.** Agrupar y filtrar se diseña para todos los documentos en un change propio. **Descartado: agrupar solo usuarios y roles** y **todo como en la maqueta.**
- **Solo entran los textos que vienen de las specs;** las frases de ayuda que redactó quien dibujó la maqueta no. **Descartado: elegirlas una por una** y **usarlas todas.**
- **Las variantes de los logos para fondo oscuro se generan de los SVG de `brand/`**, cambiando el petróleo por blanco y conservando el color de acento, y se guardan junto a los originales. **Descartado: esperar archivos de quien hizo los logos.**

## 10. Referencia visual **[D]**

La maqueta vive en un lienzo privado y sus doce pantallas **no se exportan al repositorio** (DataDave-Dev, 2026-11-28; decisión 27 del `design.md` del change `0-2-1`). La referencia son esta guía y las pantallas construidas. No queda ninguna pregunta abierta en este documento.
