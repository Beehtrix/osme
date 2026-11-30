## Context

Motivo y alcance: ver `proposal.md`.

Estado de partida, leído del código el 2026-11-28:

- La entrada (`SignInScreen` en `src/web/src/access.tsx`) abre con los dos campos vacíos y sin el cursor en ninguno. Sus campos ya llevan `autocomplete` de usuario y de contraseña actual.
- La interfaz ya recuerda cosas en el navegador: qué grupos de la barra lateral quedaron plegados y si está oculta (`shell.tsx`, guía de interfaz, sección 9), tolerando que no haya almacenamiento.
- La sesión va en una galleta que la interfaz no puede leer y vence a las 12 horas sin uso (decisión 0021, punto 4).

**Verificado ejecutándolo (2026-11-28):** las 111 pruebas de componente pasan (`pnpm --dir src/web test`), 33 de ellas en `access.test.tsx`; lint sin avisos nuevos; `build` sin errores. La casilla se vio en Chrome a 1440 px contra el servidor real, desmarcada, entre Contraseña y Entrar.

**Supuesto, sin verificar:** que en un navegador real el usuario se recuerda tras entrar, el cursor cae en Contraseña y la casilla desmarcada lo olvida (el agente no entró: no tiene ni debe tener la contraseña de la instalación).

## Goals / Non-Goals

**Goals:**

- Teclear solo la contraseña en el equipo propio.
- No dejar nada guardado en un equipo donde no se pidió.

**Non-Goals:**

- No guarda la contraseña ni alarga la sesión.
- No cambia el servidor.

## Decisions

Todas las tomó David De Leon (DataDave-Dev) el 2026-11-28, respondiendo preguntas con opciones; en la 2 a la 5 eligió lo recomendado.

### 1. Solo recordar el usuario

- **Descartado: que lo guarde el navegador**, que era lo recomendado: pedía poner el certificado de la instalación como de confianza en cada equipo.
- **Descartado: "Mantener la sesión iniciada"**: cambia el servidor y los plazos de la decisión 0021.
- **No ofrecido: guardar la contraseña en la interfaz**: quedaría legible para quien abra ese perfil del navegador y para cualquier script de la página.

### 2. Change propio

Clave `0-2-4`.

- **Descartado: dentro del 0-2-3**, que trata del alta inicial y del estilo de las pantallas sin sesión.

### 3. La casilla empieza desmarcada

- **Descartado: marcada de fábrica**: en un equipo compartido el siguiente vería el usuario del anterior sin que nadie lo pidiera.

### 4. Se guarda y se olvida al entrar con éxito

Con la casilla marcada se guarda; con la casilla desmarcada se olvida el que hubiera. Una entrada rechazada no cambia nada. Salir no lo borra.

- **Descartado: que Salir también lo borre**: solo se recordaría cuando la sesión caduca sola.
- **Descartado: guardar al marcar la casilla**: podía quedar guardado un usuario mal escrito.

### 5. Con usuario recordado, el cursor va a Contraseña

Sin usuario recordado la entrada sigue sin poner el cursor en ningún campo.

- **Descartado: dejarlo como hoy**: obligaba a un clic o a tabular.

## Risks / Trade-offs

- **El usuario queda a la vista de quien abra ese navegador.** → Casilla desmarcada de fábrica; entrar con ella desmarcada lo borra.
- **Saber un usuario válido facilita adivinar su contraseña.** → Sigue el freno de 5 intentos y 15 minutos (decisión 0021, punto 3).
- **Sin almacenamiento en el navegador** (modo privado, bloqueado): la casilla no tiene efecto y no avisa. → Igual que la barra lateral.

## Migration Plan

Solo interfaz. Volver atrás es revertir el change; el dato guardado queda en los navegadores sin que nadie lo lea.

## Open Questions

Propuestas del agente, construidas como se describen y sin autorizar:

1. El texto de la casilla es "Recordar mi usuario".
2. La casilla va entre Contraseña y el botón Entrar.
3. El usuario se guarda sin espacios al principio ni al final, en el almacenamiento local del navegador bajo la clave `osme.username`.
4. La casilla aparece marcada cuando hay un usuario recordado, y desmarcada cuando no.
