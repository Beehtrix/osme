## Context

Motivo y alcance: ver `proposal.md`. Decisión de proyecto: `documents/decisiones/0030-alta-inicial-por-pasos.md`.

Estado de partida, leído del código el 2026-11-28:

- El alta inicial es un formulario de un solo envío en `SetupScreen` (`src/web/src/access.tsx`), dentro de `Door`, la estructura de dos mitades que comparten las pantallas sin sesión (decisión 0027).
- El alta de cuenta de Usuarios (`NewUserSteps` en `users.tsx`) ya va por pasos: Siguiente no juzga, la revisión confirma y un rechazo devuelve al paso del primer campo rechazado.
- `useSubmit` (`forms.tsx`) enfoca el primer campo rechazado buscándolo en el formulario en el momento del rechazo.

**Verificado ejecutándolo (2026-11-28):** las 106 pruebas de componente pasan (`pnpm --dir src/web test`), 28 de ellas en `access.test.tsx`; `pnpm --dir src/web lint` no da avisos en los archivos tocados; `pnpm --dir src/web build` termina sin errores. Los cuatro pasos se recorrieron en Chrome a 1440 px contra el servidor real, con datos de prueba y sin crear la empresa: mitad petróleo con la lista de pasos y lo escrito, hexágono, panel, reglas de la contraseña y revisión.

**Supuesto, sin verificar:** que retroceder, los rechazos del servidor, el paso Acceso con código de instalación y la pantalla angosta se ven bien en un navegador real (no se pudo angostar la ventana desde la herramienta); y que la prueba de navegador `e2e/access.spec.ts` pasa con los pasos (no se corrió: vacía la base de `OSME_DB` y pide detener el servidor).

## Goals / Non-Goals

**Goals:**

- Que el alta inicial pida una cosa a la vez y se revise antes de crear.
- Que se comporte igual que la otra alta por pasos de la aplicación.
- Que el estilo nuevo quede encerrado en esta pantalla.

**Non-Goals:**

- No cambia el servidor, la API ni lo que se envía.
- No cambia la mitad clara de la entrada ni del cambio de contraseña, ni la aplicación.
- No corrige el hallazgo del doble clic en Siguiente, pendiente de decidir en el cierre del 0-2-1.

## Decisions

Todas las tomó David De Leon (DataDave-Dev) el 2026-11-28, respondiendo preguntas con opciones. En la 3 eligió "estilo nuevo", que no era lo recomendado; en las demás, lo recomendado.

### 1. Change propio, construido ahora

Clave `0-2-3`, en la rama `feat/c0-2-3-alta-inicial-por-pasos`, salida de `feat/c0-2-1-entrar-al-sistema`, sobre la pantalla de hoy (con código de instalación).

- **Descartado: dentro del 0-2-2**: no se habría construido nada hasta que arrancara.
- **Descartado: un 0-2-3 construido después del 0-2-2**: evitaba construir el campo de código para quitarlo luego, pero no dejaba ver la pantalla hoy.
- **Descartado: dentro del 0-2-1**: reabría un change en cierre.

### 2. Cuatro pasos con revisión, con la mecánica del alta de cuenta

Empresa, Tu cuenta, Acceso, Revisar. Anterior y Siguiente con los textos existentes. Siguiente no valida. La coincidencia de las dos contraseñas se comprueba al crear y devuelve al paso Acceso.

- **Descartado: tres pasos sin revisión y botón "Atrás"**, como en el dibujo: contradecía la guía de interfaz y dejaba dos nombres para la misma acción.
- **Descartado: tres pasos sin revisión con Anterior y Siguiente.**

### 3. Estilo nuevo, solo aquí, como excepción escrita

Los valores están en la decisión 0030, punto 8. En el código viven bajo `.door.setup`, que redefine los radios y la altura de control para lo que contiene; nada fuera de esa clase cambia.

- **Descartado: la estructura por pasos con el estilo actual**: no era lo que se pidió.
- **Descartado: el estilo nuevo en las tres pantallas sin sesión**: redibujaba la entrada recién hecha.

### 4. La revisión no muestra la contraseña ni el código

- **Descartado: contraseña oculta con puntos** y **contraseña a la vista**: en el alta de cuenta se muestra porque es temporal y hay que dictarla; aquí es la propia.

### 5. Textos

Los de la decisión 0030, puntos 5 y 7. "Revisar", "Pasos", "Paso {n} de {total}", "Anterior" y "Siguiente" son los que ya usa el alta de cuenta.

- **Descartado: "Tres pasos y entras" y "Cuatro pasos y entras"** en la mitad petróleo: cuentan pasos y el 0-2-2 va a tocar esta pantalla.
- **Descartado: "Podrás cambiarlos después."**: la aplicación permite cambiar la contraseña, no el usuario.
- **Descartado: el título de siempre en los cuatro pasos.**

### 6. Cómo se vuelve al paso de un rechazo (decisión de construcción)

`useSubmit` no se toca. La pantalla observa los rechazos: al cambiar, pasa al menor paso que tenga uno y, ya con ese paso en pantalla, enfoca su primer campo rechazado. Vale igual para lo que rechaza el servidor y para lo que detiene la interfaz.

- **Descartado: enseñarle pasos a `useSubmit`**: lo usan seis formularios que no tienen pasos.
- **Descartado: copiar el envío de `NewUserSteps`**, que no usa `useSubmit`: duplicaba el manejo de rechazos y de las frases del código de instalación.

### 7. Las reglas de la contraseña van bajo las dos cajas (decisión de construcción)

En el paso Acceso la lista de reglas ocupa el renglón bajo Contraseña y Repetir contraseña. Por eso la pantalla compone `TextField` y `PasswordRules` por separado en lugar de usar `PasswordField`, que mete la lista dentro de su campo. La lista conserva su identificador y sigue describiendo al campo.

- **Descartado: `PasswordField` tal cual**: la lista quedaba solo bajo la primera caja y descuadraba el renglón.

### 8. La mitad petróleo nueva vale para las tres pantallas sin sesión

Decisión 0031, tomada por David De Leon (DataDave-Dev) el 2026-11-28; eligió lo recomendado en las cuatro preguntas. La proporción, el hexágono, el logo a 280 px y la falta de franja pasan de `.door.setup` a `.door`, que comparten las tres pantallas. El nombre de la empresa sigue a 32 px y la mitad clara de la entrada no cambia.

- **Descartado: solo la entrada**: dejaba el cambio de contraseña distinto a las otras dos.
- **Descartado: nombre de la empresa a 40 px**: un nombre largo ocuparía tres o cuatro renglones.
- **Descartado: llevar también el panel de la entrada al estilo nuevo.**
- **Descartado: un change nuevo 0-2-4.**

### 9. Las ocho propuestas del agente, decididas

Las decidió David De Leon (DataDave-Dev), 2026-11-30, respondiendo preguntas con opciones. Eligió lo recomendado en las ocho.

1. **Autorizada.** Bajo cada paso ya hecho se muestra lo escrito (empresa, nombre completo, usuario). **Descartado:** paso hecho solo con palomita y nombre.
2. **Autorizada.** Un paso sin hacer muestra solo su nombre. **Descartado:** una línea de apoyo en cada paso pendiente.
3. **Autorizada.** Los pasos de la lista no son enlaces. **Descartado:** enlaces a los pasos ya hechos.
4. **Autorizada.** Un código de instalación equivocado deja en la revisión, con el aviso arriba. **Descartado:** devolver al paso Acceso; el `0-2-2` retira el código.
5. **Autorizada.** Anterior, Siguiente y "Crear empresa y entrar" llevan una flecha dibujada. **Descartado:** sin flechas, o solo en Anterior y Siguiente.
6. **Autorizada.** Reparto de los campos: nombre solo y apellidos lado a lado; usuario solo, contraseñas lado a lado y reglas debajo. **Descartado:** todo en una columna.
7. **Cambiada.** Al cambiar de paso, hacia adelante o hacia atrás, el cursor pasa al primer campo del paso que llega. En la revisión no hay campo y el cursor se queda donde estaba. Un rechazo sigue llevando el cursor al dato rechazado. El alta de cuenta no se toca en este change. **Descartado:** dejarlo en el botón, y llevarlo al título del paso. Cierra la tarea 5.5.
8. **Cambiada.** En pantalla angosta se retira el borde turquesa de 4 px bajo la franja del logo, igual que la decisión 0031 retiró la franja en pantalla ancha. **Descartado:** conservarlo.

### 10. Decisiones de cierre

Las tomó David De Leon (DataDave-Dev) el 2026-11-30, respondiendo preguntas con opciones, con el `0-2-1` y el `0-2-2` ya archivados. Eligió lo recomendado en todas.

- **El código de instalación sale de la spec de este change.** El `0-2-2` lo retiró del sistema: se quitan los escenarios "Código de instalación cuando el servidor lo exige", "Sin código de instalación cuando el servidor no lo exige" y "Código de instalación equivocado", y sus menciones en los requisitos. Quedan 10 escenarios. La decisión 4 y el punto 4 de la decisión 9 ya no tienen código al que aplicarse. **Descartado:** archivar el delta como estaba.
- **Rama.** El cierre va en `feat/c0-2-3-alta-inicial-por-pasos`, adelantada hasta `main` (que ya trae el `0-2-1` y el `0-2-2`). **Descartado:** una rama nueva `chore/cerrar-c0-2-3`.
- **Comprobación manual (tareas 5.2 a 5.4): la corre el agente y la acepta un desarrollador**, como la decisión 46 del `0-2-2`. **Descartado:** que la recorra el desarrollador; cerrar sin comprobar.
- **Ya resueltos por la decisión 29 del `0-2-1`**, sin decisión nueva: lint sin advertencias; los parciales se completan (código L1 y L2); la revisión anunciada y a prueba de doble clic (código M3, seguridad L2). El `0-2-2` retiró el campo del código (seguridad L1, código L3).
- **Código L4, corregido.** Un paso hecho dice "Hecho" al lector de pantalla, con texto oculto a la vista junto a la palomita. **Descartado:** dejarlo como límite conocido.
- **Código L5, límite conocido.** Lo que rechazó el servidor sigue marcado hasta el siguiente envío, como en los demás formularios. Anotado en el backlog 0.1. **Descartado:** quitar la marca al editar el campo, que toca `useSubmit`.
- **Código L6, corregido.** Anterior queda desactivado mientras se envía. **Descartado:** dejarlo como límite conocido.
- **Código L7, corregido.** En la revisión, el nombre completo va rotulado "Nombre completo". **Descartado:** dejar "Nombre".
- **Código L8, corregido.** Se borra el `border-right: 0` sobrante.
- **Seguridad L3, corregido.** Las pruebas de que la contraseña no aparece en la revisión miran toda la pantalla, en la de componente y en la de navegador.

### 11. Decisiones sobre la revisión de lo corregido

El 2026-11-30 dos agentes distintos, sin el contexto de quien construyó, revisaron el código y la seguridad de lo corregido por la decisión 10. Sin críticos ni altos. Cada punto lo decidió David De Leon (DataDave-Dev) ese día, respondiendo preguntas con opciones; eligió lo recomendado en todos.

- **Las pruebas de que la contraseña no aparece en la revisión solo miraban texto visible** (seguridad, medio; código, bajo). **Corregido:** afirman además que el HTML de la página no la contiene y que no hay ningún campo de contraseña, en la de componente y en la de navegador.
- **Dos afirmaciones de la lista de pasos comparaban por subcadena** (código, bajo). **Corregido:** comparan el texto exacto.
- **Una petición que nunca responde deja el alta sin salida**: Anterior y "Crear empresa y entrar" quedan desactivados y solo recargar saca de ahí (seguridad, bajo). Las peticiones de la interfaz no tienen tiempo límite. **Al backlog 0.1**, sin change asignado. **Descartado:** un tiempo límite ahora, que toca todos los formularios y pide decidir el valor; aceptar el riesgo sin anotarlo.
- **En pantalla angosta nadie oye qué pasos están hechos**: la lista se oculta y la barra está oculta al lector de pantalla (código, bajo; ya era así). **Al `0-4-1`**, anotado en el backlog 0.1. **Descartado:** corregir ahora; aceptarlo.
- **La clave de "Hecho" estaba en la familia del alta de cuenta** (código, bajo). **Corregido:** `setupStep.done`. El alta de cuenta sigue marcando sus pasos hechos solo con estilo: anotado en el backlog 0.1. **Descartado:** decir "Hecho" también en Usuarios dentro de este change; dejar la clave.
- **Vaciar la base de `OSME_DB`** para la prueba de navegador y el recorrido: autorizado por David De Leon el 2026-11-30.

## Risks / Trade-offs

- **Dos altas por pasos, dos implementaciones.** `NewUserSteps` y `SetupScreen` comparten mecánica y textos pero no código, y se ven distintas (una con la guía, otra con la excepción). → Si aparece una tercera, se extrae lo común.
- **Un doble clic en Siguiente desde el paso Acceso podía caer sobre "Crear empresa y entrar"**, que ocupa el mismo lugar. → Resuelto por la decisión 29 del `0-2-1`: el botón que crea no responde durante medio segundo al llegar a la revisión.
- **El 0-2-2 quitó el código de instalación** del paso Acceso (2026-11-30).

## Migration Plan

Solo interfaz: se despliega con la compilación de siempre. Volver atrás es revertir el change. Una instalación que ya tiene empresa nunca ve esta pantalla.

## Open Questions

Ninguna. Las ocho propuestas del agente quedaron decididas el 2026-11-30 (decisión 9 de este documento), y los hallazgos de las revisiones, en la decisión 10.
