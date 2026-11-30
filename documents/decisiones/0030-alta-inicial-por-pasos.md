# 0030 — El alta inicial va por pasos y con un estilo propio

Fecha: 2026-11-28 · Estado: decidido; el punto 9 y el alcance de la mitad petróleo los reemplaza [0031](0031-mitad-petroleo-de-las-pantallas-sin-sesion.md); los radios, las sombras y la altura de control del punto 8 los reemplaza [0032](0032-sistema-de-componentes.md) · Decidió: David De Leon (DataDave-Dev) · Reemplaza en parte a: [0027 pantallas sin sesión](0027-entrada-con-logo-de-modulo.md) (punto 9, solo para el alta inicial) y a [0026 aprovechar el ancho](0026-aprovechar-el-ancho.md) (punto 5, "el alta inicial usa dos columnas de campos") · Excepción a: [0025 esquinas redondeadas](0025-esquinas-redondeadas.md) y a la sección 4 de la [guía de interfaz](../arquitectura/interfaz.md), solo en esta pantalla · Relacionado: [0024 lenguaje visual](0024-lenguaje-visual.md), change `0-2-3`

## Decisión

DataDave-Dev vio el alta inicial en el navegador y pidió un diseño nuevo. Se dibujaron dos propuestas (un panel con secciones y un alta por pasos) y eligió la de pasos. Se decide, con opciones a la vista:

1. **El alta inicial se llena en cuatro pasos**: Empresa, Tu cuenta, Acceso y Revisar. Sigue el principio de la guía: las altas con varias decisiones van por pasos, con una revisión antes de crear.
2. **Qué pide cada paso.** Empresa: el nombre de la empresa. Tu cuenta: nombre, apellido paterno y apellido materno (opcional). Acceso: usuario, contraseña, repetir contraseña y, cuando el servidor lo exige, el código de instalación. Revisar: no pide nada.
3. **Funciona como el alta de cuenta de Usuarios.** Botones Anterior y Siguiente; Siguiente no juzga nada; "Crear empresa y entrar" solo aparece en la revisión; lo que el servidor rechaza devuelve a la persona al primer paso que tenga un campo rechazado. Que las dos contraseñas coincidan lo sigue comprobando la interfaz al crear, y devuelve al paso Acceso.
4. **La revisión muestra el nombre de la empresa, el nombre completo y el usuario.** La contraseña y el código de instalación no aparecen.
5. **La mitad petróleo lleva los pasos en lugar de la empresa**, que todavía no existe: el rótulo "Primer arranque", el título "Pon en marcha tu instalación", la línea "Se hace una sola vez en esta instalación." y la lista de los cuatro pasos, con el actual marcado y los ya hechos con una palomita.
6. **La mitad clara dice "Paso n de 4" con una barra de avance**, el título y la línea del paso, y el formulario dentro de un panel con los botones al pie.
7. **Textos de cada paso.** Empresa: "¿Cómo se llama tu empresa?" / "Es el nombre que verán todos al entrar." Tu cuenta: "¿Quién administra?" / "Tus datos: serás la primera persona con acceso." Acceso: "Elige cómo vas a entrar" / "Tu usuario y tu contraseña de administrador." Revisar: "Revisa antes de crear" / "Nada se crea hasta que confirmes." Desaparecen "Crea tu empresa y tu cuenta de administrador" y "Es el primer arranque de esta instalación. Se hace una sola vez."
8. **Estilo propio, solo en esta pantalla** ("evolución de la marca"): los mismos colores y Public Sans, con sombra suave en el panel y en el botón principal, esquinas de 10 px en controles y 16 px en el panel, controles de 48 px, título de 36 px, mitades de 42 % y 58 % sin la franja turquesa, y el hexágono del logo dibujado en líneas detrás de la mitad petróleo.
9. **La entrada, el cambio obligatorio de contraseña y la aplicación no cambian.** Siguen las decisiones 0024 a 0027.

## Por qué

- El alta inicial es lo primero que ve quien instala OSME. Ocho campos sueltos en dos columnas junto a media pantalla vacía se leían como algo sin terminar.
- Un paso a la vez deja a la vista solo lo que se está contestando, y la revisión evita crear la empresa con un nombre mal escrito, que hoy no se puede corregir después (renombrar la empresa llega con Organización, entrega 0.2).
- Usar la misma mecánica que el alta de cuenta evita tener dos formas de llenar algo por pasos.
- El estilo nuevo se prueba en una pantalla que se usa una sola vez por instalación, sin tocar las que se ven todos los días.

## Consecuencias

- El alta inicial se ve distinta de la entrada y del cambio obligatorio de contraseña: otra proporción, sin franja turquesa, con sombras y esquinas más amplias.
- En esta pantalla no valen "sin sombras ni degradados decorativos", los radios de 6 y 10 px ni el título de 28 px. El hexágono de fondo es el único adorno de toda la interfaz.
- En pantalla angosta (menos de 820 px) la mitad petróleo sigue siendo la franja con el logo; la lista de pasos y el hexágono no se muestran, y el paso se lee en "Paso n de 4" y su barra.
- El change `0-2-2` quita el código de instalación: el paso Acceso se queda sin ese campo. Si además cambia qué se pide, los pasos se ajustan ahí.
- Si el estilo nuevo se quiere llevar a otras pantallas, hace falta una decisión propia que reemplace lo que toque de 0025 y 0027.

## Alternativas descartadas

- **Composición**: un solo panel con cuatro secciones (Empresa, Administrador, Acceso, Verificación) y un solo envío, la otra propuesta dibujada; una columna angosta en un panel de 460 px como la entrada; quitar la mitad petróleo y centrar un panel ancho.
- **Estilo**: quedarse en "Institucional" sin excepciones, que era lo recomendado; un estilo claro y aireado; un estilo oscuro; llevar el estilo nuevo a las tres pantallas sin sesión; la estructura por pasos con el estilo actual.
- **Pasos**: tres pasos sin revisión, creando desde el paso Acceso con un botón "Atrás", como en el dibujo; tres pasos sin revisión con Anterior y Siguiente.
- **Título de la mitad petróleo**: "Tres pasos y entras" (el del dibujo, que con cuatro pasos ya no cuadra) y "Cuatro pasos y entras".
- **Textos**: conservar el título de siempre en los cuatro pasos; añadir "Podrás cambiarlos después." en el paso Acceso, que promete cambiar el usuario y la aplicación no lo permite.
- **Revisión**: mostrar la contraseña oculta con puntos; mostrarla a la vista, como en el alta de cuenta.
- **Dónde va**: dentro del change `0-2-2`, dentro del `0-2-1`, o en un change nuevo construido después del `0-2-2`.

## Propuestas del agente, pendientes de autorizar

- Bajo el nombre de cada paso ya hecho, la mitad petróleo muestra lo escrito: el nombre de la empresa, el nombre completo y el usuario. El dibujo añadía "· administradora" tras el nombre; se quitó.
- Un paso sin hacer muestra solo su nombre, sin línea de apoyo. El dibujo traía "Usuario y contraseña para entrar." bajo Acceso; no entró porque no se autorizó.
- Los pasos de la lista no son enlaces: solo se avanza y retrocede con los botones.
- Un código de instalación equivocado deja a la persona en la revisión, con el aviso arriba; para corregirlo hay que volver con Anterior.
- Los botones Anterior, Siguiente y "Crear empresa y entrar" llevan una flecha dibujada.
- En el paso Tu cuenta, el nombre ocupa el renglón y los dos apellidos van lado a lado; en Acceso, el usuario ocupa el renglón, las dos contraseñas van lado a lado y las reglas debajo de ambas.
