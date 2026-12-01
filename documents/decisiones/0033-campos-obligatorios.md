# 0033 — Campos obligatorios: asterisco y freno antes de avanzar

Fecha: 2026-11-30 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Reemplaza en parte a: [0030 alta inicial por pasos](0030-alta-inicial-por-pasos.md) (del punto 3, "Siguiente no juzga nada") · Relacionado: [guía de interfaz](../arquitectura/interfaz.md), change `0-2-6`

## Decisión

DataDave-Dev vio el alta de cuenta por pasos y pidió que el sistema marque los campos obligatorios con un asterisco rojo, que no deje avanzar sin llenarlos, que sea igual en todo el sistema y que haya una pieza reutilizable. Se decide, con opciones a la vista:

1. **Va en un change propio**, `c0-2-6-campos-obligatorios`.
2. **Un obligatorio vacío frena con un aviso bajo el campo.** El botón (Siguiente, Guardar, Entrar) sigue activo; al pulsarlo no se avanza ni se envía nada, cada obligatorio vacío queda marcado con "Este dato es obligatorio." y el cursor va al primero.
3. **Los obligatorios llevan asterisco rojo junto a la etiqueta; los opcionales conservan "(opcional)".** Se retira el texto "(obligatorio)" de los formularios del motor de documentos. Sin leyenda.
4. **Vale para todo el sistema, incluida el alta inicial.** En el alta inicial lo obligatorio vacío frena en su paso; el formato del usuario, las reglas de la contraseña y lo demás lo sigue juzgando el servidor al confirmar la revisión.

El servidor no cambia y sigue siendo quien decide: el freno de la interfaz es una ayuda.

## Consecuencias

- La frase "Siguiente no juzga nada" del punto 3 de la decisión 0030 deja de valer para lo obligatorio vacío. La cita decía "punto 6" y "nada se juzga entre pasos"; la corrigió David De Leon (DataDave-Dev) el 2026-12-01 para que coincida con el texto de la 0030.
- Todo formulario nuevo, de cualquier módulo, usa la pieza y frena igual.
- La prueba de navegador del ticket sin título cambia: el rechazo ya no viene del servidor.

## Alternativas descartadas

- **Dónde va**: dentro del `0-2-5` o del `0-2-3`.
- **Cómo frena**: botón desactivado hasta llenar todo; validación propia del navegador.
- **Cómo se marca**: asterisco con leyenda "* Dato obligatorio"; solo asterisco, sin "(opcional)".
- **Alcance**: todo menos el alta inicial.

## Precisiones del 2026-12-01

Las decidió David De Leon (DataDave-Dev) el 2026-12-01, al decidir los hallazgos de las revisiones independientes del change `0-2-6` (su `design.md`, decisión 8). No reabren lo de arriba: lo completan, y valen para todo formulario de cualquier módulo.

1. **El aviso del formulario se quita junto con la última marca de un dato vacío.** Lo que el servidor rechaza por otro motivo sigue hasta el siguiente envío.
2. **Una lista de opciones obligatoria y sin valor por omisión arranca con su primera opción**, que es la que la lista muestra. El servidor no cambia.
3. **Solo se exige lo que tiene control en el formulario.** Lo que el servidor rechace de un campo sin control se dice en el aviso del formulario, con el nombre del campo.
4. **La entrada dice al lector de pantalla que usuario y contraseña son obligatorios**, sin asterisco a la vista.
5. **Vacío es lo que el servidor recorta hasta dejar nada**: sin escribir, solo espacios, o solo los caracteres de control que el servidor trata como espacio.

## Propuestas del agente

Siete, decididas por David De Leon (DataDave-Dev), 2026-11-30; el detalle está en el `design.md` del change `0-2-6`, decisión 5. Se cambió una: la entrada frena pero no lleva asteriscos.
