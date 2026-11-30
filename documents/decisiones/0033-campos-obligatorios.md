# 0033 — Campos obligatorios: asterisco y freno antes de avanzar

Fecha: 2026-11-30 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Reemplaza en parte a: [0030 alta inicial por pasos](0030-alta-inicial-por-pasos.md) (del punto 6, que nada se juzga entre pasos) · Relacionado: [guía de interfaz](../arquitectura/interfaz.md), change `0-2-6`

## Decisión

DataDave-Dev vio el alta de cuenta por pasos y pidió que el sistema marque los campos obligatorios con un asterisco rojo, que no deje avanzar sin llenarlos, que sea igual en todo el sistema y que haya una pieza reutilizable. Se decide, con opciones a la vista:

1. **Va en un change propio**, `c0-2-6-campos-obligatorios`.
2. **Un obligatorio vacío frena con un aviso bajo el campo.** El botón (Siguiente, Guardar, Entrar) sigue activo; al pulsarlo no se avanza ni se envía nada, cada obligatorio vacío queda marcado con "Este dato es obligatorio." y el cursor va al primero.
3. **Los obligatorios llevan asterisco rojo junto a la etiqueta; los opcionales conservan "(opcional)".** Se retira el texto "(obligatorio)" de los formularios del motor de documentos. Sin leyenda.
4. **Vale para todo el sistema, incluida el alta inicial.** En el alta inicial lo obligatorio vacío frena en su paso; el formato del usuario, las reglas de la contraseña y lo demás lo sigue juzgando el servidor al confirmar la revisión.

El servidor no cambia y sigue siendo quien decide: el freno de la interfaz es una ayuda.

## Consecuencias

- La frase "nada se juzga entre pasos" de la decisión 0030 deja de valer para lo obligatorio vacío.
- Todo formulario nuevo, de cualquier módulo, usa la pieza y frena igual.
- La prueba de navegador del ticket sin título cambia: el rechazo ya no viene del servidor.

## Alternativas descartadas

- **Dónde va**: dentro del `0-2-5` o del `0-2-3`.
- **Cómo frena**: botón desactivado hasta llenar todo; validación propia del navegador.
- **Cómo se marca**: asterisco con leyenda "* Dato obligatorio"; solo asterisco, sin "(opcional)".
- **Alcance**: todo menos el alta inicial.

## Propuestas del agente

Siete, decididas por David De Leon (DataDave-Dev), 2026-11-30; el detalle está en el `design.md` del change `0-2-6`, decisión 5. Se cambió una: la entrada frena pero no lleva asteriscos.
