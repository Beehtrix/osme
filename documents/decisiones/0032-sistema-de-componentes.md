# 0032 — Sistema de componentes: colores de estado, iconos y piezas reutilizables

Fecha: 2026-11-29 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Reemplaza en parte a: [0024 lenguaje visual](0024-lenguaje-visual.md) (puntos 1 y 4, y la forma del encabezado), [0025 esquinas redondeadas](0025-esquinas-redondeadas.md) (los radios y "sin sombras"), [0030 alta inicial por pasos](0030-alta-inicial-por-pasos.md) (punto 8, salvo el título y la proporción) · Relacionado: [0003 documentos declarados](0003-documentos-declarados.md), [0026 aprovechar el ancho](0026-aprovechar-el-ancho.md), [0031 mitad petróleo](0031-mitad-petroleo-de-las-pantallas-sin-sesion.md), [guía de interfaz](../arquitectura/interfaz.md), change `0-2-5`

## Decisión

DataDave-Dev vio cuatro propuestas para la estructura con sesión y las rechazó todas: "demasiado básicas, tristes, sin propósito". Pidió estándares: componentes reutilizables que con un solo vistazo indiquen lo importante, modernos pero robustos. Se dibujó una hoja de componentes y tres pantallas armadas solo con ellos, y la aprobó. Se decide, con opciones a la vista:

1. **La interfaz se arma con un sistema de componentes**, descrito en la guía de interfaz. Cada pieza dice lo importante de un vistazo: qué es, en qué estado está y qué hay que hacer. Las referencias de sensación son cuatro: ERP empresarial moderno, herramientas de producto actuales, paneles de administración y mesas de ayuda.
2. **Cuatro colores de estado con significado fijo en todo OSME**: verde (bien: resuelto, activo, guardado), ámbar (atención: en espera, por vencer, temporal), rojo (urgente: vencido, error, bloqueado, acción que quita acceso) y azul (información: nuevo, aviso, ayuda). Cada uno tiene su tinte de fondo y su línea. La marca sigue siendo petróleo y turquesa: la marca identifica, el estado informa.
3. **El color nunca va solo.** Todo estado lleva su palabra y una marca o un icono.
4. **OSME adopta un juego de iconos: Lucide** (licencia ISC), como dependencia de la interfaz (`lucide-react`), empaquetado con la aplicación. Nada se pide a otro servidor. Hay iconos en la navegación, los botones, los estados y los avisos.
5. **El módulo declara lo que hace reconocible a un documento.** La declaración gana cuatro datos opcionales: el nombre en plural (para la lista y la navegación), una línea que dice para qué sirve, el icono, y el tono de cada opción de un campo (neutro, información, bien, atención o urgente). Sin declararlos, el documento usa su nombre de siempre, no lleva línea, lleva el icono genérico y sus opciones son texto. El módulo sigue sin diseñar: dice qué significa cada cosa, no cómo se pinta.
6. **Estructura con sesión.** Barra superior petróleo oscuro con el botón de la barra lateral, el logo, el nombre del módulo actual, el buscador de opciones, la empresa y la cuenta. Barra lateral clara con un icono por opción; la opción actual va rellena en petróleo. Las migas van sobre el título, empiezan en el módulo y ya no repiten la empresa.
7. **El buscador de opciones vive en la barra superior** y filtra las opciones de la barra lateral.
8. **No hay botón para cambiar de módulo** mientras solo exista uno: el nombre del módulo es texto.
9. **La cuenta es un menú.** Su nombre, con sus iniciales, abre el nombre completo, el usuario, "Cambiar contraseña" y "Salir".
10. **Toda pantalla abre con el mismo encabezado**: icono, título, una línea de propósito cuando existe, y las acciones a la derecha con la principal al final. Desaparecen el rótulo sobre el título y la línea petróleo de 2 px bajo él.
11. **Forma.** Esquinas de 6 px en etiquetas, 8 px en controles y 12 px en tarjetas. Sombra mínima en tarjetas y botones, y una sombra mayor en lo que flota (menús, paneles de las pantallas sin sesión). Texto base de 14 px; título de pantalla de 24 px en peso 800.
12. **Las tablas** llevan encabezado claro con rótulos pequeños en mayúsculas (ya no petróleo), renglones de 52 px, y el primer dato como enlace al registro.
13. **Las pantallas sin sesión se alinean al sistema**: conservan su composición (mitad petróleo con hexágono, pasos, panel), pero toman los radios, la sombra, los campos, los botones, los avisos y los iconos del sistema.
14. **Se construye sobre lo que ya existe.** Estructura, lista, formulario y detalle de documentos, Usuarios, Roles y Ajustes. Las funciones que aparecían en los dibujos (estado, asignado, comentarios, actividad, tiempos de atención, indicadores, filtros, vistas, paginación, exportar, pantalla de inicio) no se construyen aquí; sus componentes quedan descritos en la guía para cuando lleguen.
15. **Con menos movimiento pedido al sistema, OSME se mueve suave, no se queda inmóvil.** Nada viaja, sube ni se desliza: lo que llega aparece con un fundido y la barra de carga late en su sitio. David De Leon lo decidió el 2026-11-29 al ver la pantalla de carga quieta en su equipo, que tiene apagados los efectos de animación de Windows. Reemplaza la propuesta sin autorizar del change `0-2-1` de dejar la barra quieta a media carrera. **Descartado:** animar siempre ignorando al sistema; que solo lata la carga; dejarlo inmóvil.

## Por qué

- Con dos colores de marca y un rojo no había forma de distinguir de un vistazo lo urgente de lo normal o lo resuelto: todo pesaba igual, y por eso se veía triste.
- Un sistema de piezas con significado fijo se aprende una vez y vale para cualquier módulo: quien conoce la etiqueta roja en TI interno la reconoce en inventario.
- Si el icono y el tono los eligiera la interfaz por el nombre del documento, la interfaz tendría que conocer cada módulo, y una extensión quedaría sin ellos. Declararlos mantiene la regla de la decisión 0003.
- Lucide trae más de mil iconos de un solo trazo, con licencia libre, y se empaqueta: una instalación sin internet los tiene todos.

## Consecuencias

- La paleta deja de ser "solo los colores de la marca" (0024, punto 4). Los cuatro colores de estado no se usan como adorno ni para distinguir categorías: solo para lo que significan.
- Dejan de valer "sin sombras", los radios de 6 y 10 px (0025) y el encabezado de tabla petróleo (0024, punto 1). La regla "sin píldoras" se mantiene: las etiquetas son rectángulos.
- El alta inicial pierde sus radios de 10 y 16 px y sus controles de 48 px (0030, punto 8) y toma los del sistema; conserva su título de 36 px, su proporción y el hexágono.
- La interfaz gana una dependencia, `lucide-react`. El juego completo viaja con la aplicación (unos 2 000 archivos pequeños, 4 MB) para que un módulo pueda nombrar cualquier icono; el arranque solo carga los que se usan.
- El núcleo, la API de descripción y el módulo de TI interno cambian: es la primera vez que un change de interfaz toca la declaración de documentos.
- La barra superior y los renglones de la barra lateral miden menos de 44 px (36 y 40 px). La regla de "controles de al menos 44 px" sigue valiendo en formularios y botones de pantalla.
- La adaptación a celular sigue en el change `0-4-1`, que tendrá que resolver la barra superior con buscador y el menú de cuenta en pantalla angosta.

## Alternativas descartadas

- **Las cuatro propuestas de estructura anteriores**: encabezado con menú y barra lateral petróleo, cada una en el estilo "Institucional" y en el del alta inicial. Reordenaban la pantalla sin decir qué importa.
- **Color**: mantener solo la marca; una paleta más amplia con colores de categoría.
- **Iconos**: sin iconos; solo en navegación y estados; Lucide copiando al repositorio solo los usados; Tabler Icons; Phosphor.
- **De dónde salen icono y tono**: que la interfaz use un icono genérico y etiquetas neutras para todo, sin tocar el servidor.
- **Títulos**: declarar solo el plural; dejar el nombre de siempre sin línea.
- **Barra superior**: con botón para cambiar de módulo ya; con el buscador en la barra lateral, como estaba.
- **Cuenta**: nombre con enlace y botón Salir siempre a la vista, como estaba.
- **Alcance**: solo cimientos y estructura; construir también las funciones del ticket.
- **Pantallas sin sesión**: dejarlas con su estilo propio.
- **Clave del change**: `0-3-2`.

## Propuestas del agente, autorizadas

Valores, nombres y detalles que el agente eligió al construir. Las autorizó David De Leon (DataDave-Dev) el 2026-11-30, una por una, en cinco rondas de preguntas con opciones (autorizar, cambiar o retirar). Autorizó diecisiete como estaban y cambió la 5.

1. **Valores de los colores de estado.** Verde `#17794a` (tinte `#e5f5ec`, línea `#a9dcc0`), ámbar `#8a5a00` (`#fff3d1`, `#f1cf78`), rojo `#b42318` (`#fde9e7`, `#f3b4ad`), azul `#1b5aa8` (`#e6f0fb`, `#a9c8ee`). El rojo de peligro pasa de `#9b1c14` a `#b42318`.
2. **Neutros nuevos.** Texto de apoyo `#5b727b`, borde de campo `#7d939c`, línea de tarjeta `#dfe6e9`, línea entre renglones `#e6ecee`, página `#f3f6f7`.
3. **Nombres en la declaración**: `PluralLabel`, `Description` e `Icon` en `[Document]`; `OptionTones` en `[Field]`; tonos `neutral`, `info`, `success`, `warning`, `danger`. En la API: `pluralLabel`, `description`, `icon` y `tone`.
4. **El icono se declara por su nombre en Lucide**, en minúsculas con guiones (máximo 63 caracteres). Un nombre que el juego no tiene muestra el icono genérico, sin error.
5. **TI interno declara**: plural "Tickets", línea "Lo que se le ha pedido a TI.", icono `ticket`, y prioridad Baja = información, Normal = neutro, Alta = urgente. **Cambiada al autorizar:** la propuesta, como en el dibujo, ponía Normal = atención; casi todos los tickets son normales y la lista habría pedido atención de casi todos. **Descartado:** Normal en ámbar como en el dibujo; Baja en neutro y Normal en información.
6. **Una opción con tono se muestra como etiqueta con un punto delante**; una opción sin tono, como texto.
7. **Estados de cuenta y de rol**: Activa/Activo en verde con palomita, Temporal en ámbar con llave, Bloqueada en rojo con candado, Inactiva/Inactivo en neutro.
8. **Iconos de las pantallas del núcleo**: Usuarios, Roles (escudo), Ajustes de acceso (controles), contraseña (llave); documento sin icono declarado: hoja de texto.
9. **El menú de cuenta** se llama "Cuenta" para lectores de pantalla, se cierra con Escape (devolviendo el cursor) y al hacer clic fuera. No se recorre con las flechas: se recorre con Tab. Recorrerlo con flechas queda como pendiente en el [backlog 0.1](../fases/fase-00-base-ti-interno/backlog-0.1.md), sin change asignado. **Descartado:** agregar las flechas en el change `0-2-5`; no anotarlo como pendiente.
10. **Mientras se busca, la barra lateral se muestra aunque esté oculta**, sin cambiar lo que el navegador recuerda.
11. **El botón "Más" de un renglón** muestra tres puntos, con su texto para lectores de pantalla.
12. **Los formularios van en una tarjeta con sus botones en una franja al pie**, salvo el de un rol, que ya se compone de tarjetas.
13. **Avisos**: lo guardado sale en verde, lo que falla en rojo, lo que no se encuentra o no se puede en ámbar, lo informativo en azul.
14. **La lista vacía** lleva el icono del documento en un cuadro turquesa claro sobre los textos de siempre.
15. **Ancho de la barra lateral**: 244 px (la guía decía 260 px). **Descartado:** volver a 260 px.
16. **Pasos en flecha** (pedidos por David De Leon el 2026-11-29): punta de 16 px, una línea de 4 px de la página entre flecha y flecha, 48 px de alto; pendientes en gris `#e1e8eb`, hechos en tinte turquesa, actual en petróleo. En pantalla angosta las flechas pasan a otro renglón. La lista de pasos del alta inicial, en la mitad petróleo, no cambia.
17. **Movimiento** (pedido por David De Leon el 2026-11-29): entrada de 200 ms subiendo 6 px, menús de 140 ms, barra lateral de 220 ms, cambios de color de 140 ms. La barra lateral oculta sigue en la página, fuera del alcance del teclado y del lector de pantalla, para poder deslizarse. La salida de una pantalla y el cierre de un menú no se animan; las migas tampoco. En la versión suave: fundido de la misma duración, y la barra de carga late entre opacidad 1 y 0,3 cada 900 ms.
18. **Componentes descritos y no construidos**: indicador, actividad, medidor de tiempo, pestañas de vistas, barra de filtros y paginación. Su forma es la del dibujo aprobado; se construyen con la función que los necesite. **Descartado:** quitarlos de la guía; construirlos ahora.

## Propuestas del agente, pendientes de autorizar

Ninguna.
