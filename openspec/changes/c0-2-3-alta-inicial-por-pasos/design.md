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

## Risks / Trade-offs

- **Dos altas por pasos, dos implementaciones.** `NewUserSteps` y `SetupScreen` comparten mecánica y textos pero no código, y se ven distintas (una con la guía, otra con la excepción). → Si aparece una tercera, se extrae lo común.
- **Un doble clic en Siguiente desde el paso Acceso puede caer sobre "Crear empresa y entrar"**, que ocupa el mismo lugar. Es el mismo hallazgo bajo, sin decidir, del alta de cuenta. → Se resuelve con lo que decida el cierre del 0-2-1.
- **El 0-2-2 quita el código de instalación.** → El campo está aislado en un bloque propio del paso Acceso; se retira sin tocar lo demás.
- **Un código de instalación equivocado se avisa en la revisión**, a un paso del campo. → Propuesta 4 de abajo, por autorizar.

## Migration Plan

Solo interfaz: se despliega con la compilación de siempre. Volver atrás es revertir el change. Una instalación que ya tiene empresa nunca ve esta pantalla.

## Open Questions

Ninguna. Las ocho propuestas del agente quedaron decididas el 2026-11-30 (decisión 9 de este documento).
