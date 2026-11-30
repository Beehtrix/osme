## Context

Motivo y alcance: ver `proposal.md`.

Estado de partida, leído del código el 2026-11-28:

- La entrada (`SignInScreen` en `src/web/src/access.tsx`) abre con los dos campos vacíos y sin el cursor en ninguno. Sus campos ya llevan `autocomplete` de usuario y de contraseña actual.
- La interfaz ya recuerda cosas en el navegador: qué grupos de la barra lateral quedaron plegados y si está oculta (`shell.tsx`, guía de interfaz, sección 9), tolerando que no haya almacenamiento.
- La sesión va en una galleta que la interfaz no puede leer y vence a las 12 horas sin uso (decisión 0021, punto 4).

**Verificado ejecutándolo (2026-11-28):** las 111 pruebas de componente pasan (`pnpm --dir src/web test`), 33 de ellas en `access.test.tsx`; lint sin avisos nuevos; `build` sin errores. La casilla se vio en Chrome a 1440 px contra el servidor real, desmarcada, entre Contraseña y Entrar.

**Verificado en navegador (2026-11-30):** lo que el 2026-11-28 quedó como supuesto (el usuario se recuerda tras entrar, el cursor cae en Contraseña y la casilla desmarcada lo olvida) se comprobó contra el servidor real con los datos de las pruebas de navegador: ver `tasks.md`, tareas 5.1 y 5.2.

## Goals / Non-Goals

**Goals:**

- Teclear solo la contraseña en el equipo propio.
- No dejar nada guardado en un equipo donde no se pidió.

**Non-Goals:**

- No guarda la contraseña ni alarga la sesión.
- No cambia el servidor.

## Decisions

De la 1 a la 5 las tomó David De Leon (DataDave-Dev) el 2026-11-28, respondiendo preguntas con opciones; en la 2 a la 5 eligió lo recomendado. De la 6 a la 10, el 2026-11-30.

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

### 6. El texto de la casilla es "Recordar mi usuario"

David De Leon (DataDave-Dev), 2026-11-30, eligiendo lo recomendado.

- **Descartado: "Recordar mi usuario en este equipo"**: más largo, y pedía cambiar textos, pruebas y guía.
- **Descartado: "Recordarme"**: puede leerse como mantener la sesión iniciada, que no es lo que hace.

### 7. La casilla va entre Contraseña y el botón Entrar

David De Leon (DataDave-Dev), 2026-11-30, eligiendo lo recomendado.

- **Descartado: debajo del botón Entrar**: se ve después de enviar y es fácil pasarla por alto.
- **Descartado: entre Usuario y Contraseña**: separa los dos campos que se teclean seguidos.

### 8. El usuario se guarda en el almacenamiento local del navegador, bajo `osme.username`, sin espacios al principio ni al final

David De Leon (DataDave-Dev), 2026-11-30, eligiendo lo recomendado.

- **Descartado: almacenamiento de la sesión del navegador**: se borra al cerrar la pestaña y al día siguiente no habría usuario recordado.
- **Descartado: otra clave**: no se propuso ninguna.

**Ajustada el 2026-11-30 por David De Leon (DataDave-Dev)**, al decidir un hallazgo bajo de las dos revisiones independientes: lo que se guarda es el usuario que devuelve el servidor al entrar (`account.username`), no lo tecleado. El servidor compara sin mayúsculas ni espacios alrededor, así que entrar como "ADMIN" guardaba "ADMIN". Con esto el recorte sobra y se retiró. La clave y el almacenamiento no cambian.

- **Descartado: seguir guardando lo tecleado y probar el recorte.**
- **Descartado: dejarlo como estaba.**

### 9. La casilla abre marcada cuando hay un usuario recordado, y desmarcada cuando no

David De Leon (DataDave-Dev), 2026-11-30, eligiendo lo recomendado.

- **Descartado: siempre desmarcada**: por la decisión 4, cada entrada sin marcarla olvidaría el usuario.

### 10. El cierre se hace en rama propia, con una prueba de navegador y la comprobación manual a cargo del agente

David De Leon (DataDave-Dev), 2026-11-30, eligiendo lo recomendado en las tres:

- El código entró a `main` con el change 0-2-3; lo que faltaba del cierre va en la rama `feat/c0-2-4-la-entrada-recuerda-el-usuario`. **Descartado: directo en `main`.**
- Se agrega una prueba de navegador (`e2e/access.spec.ts`) de recordar y olvidar el usuario. **Descartado: solo pruebas de componente**, que dejaban el navegador real cubierto solo a mano.
- La comprobación manual la hace el agente con el chromium del equipo manejado por Playwright y la acepta el desarrollador. **Descartado: que la haga el desarrollador a mano.** No es Chrome manejado por una persona: queda dicho en `tasks.md`, tareas 5.1 y 5.2.

### 11. Lo que se lee del almacenamiento se valida

David De Leon (DataDave-Dev), 2026-11-30, al decidir un hallazgo bajo de la revisión de seguridad, eligiendo lo recomendado. Si lo guardado no tiene de 3 a 50 caracteres entre letras minúsculas sin acento, números, punto, guion y guion bajo, cuenta como que no hay usuario recordado. Es la regla de `UsernameRules` del servidor repetida en la interfaz: si cambia allá, se cambia aquí.

- **Descartado: no validar**: cualquier texto dejado ahí llegaba al campo, marcaba la casilla y mandaba el cursor a Contraseña.

### 12. La casilla no se puede cambiar mientras la entrada viaja

David De Leon (DataDave-Dev), 2026-11-30, al decidir un hallazgo bajo de la revisión de código, eligiendo lo recomendado. Un cambio hecho con la entrada en camino no contaba y la casilla podía verse desmarcada con el usuario guardado.

- **Descartado: dejarlo**, por ser una ventana de menos de un segundo.

### 13. Hallazgos de las revisiones independientes sobre las pruebas

David De Leon (DataDave-Dev), 2026-11-30, uno por uno y eligiendo lo recomendado:

- **Medio, código: la prueba de la entrada rechazada con un usuario ya recordado desmarcaba la casilla.** Corregida: afirma la casilla marcada, y una tercera parte conserva el caso de la casilla desmarcada. **Descartado: solo corregir; dejarlo.**
- **Medio, código: la suite de navegador llegaba a las diez entradas por minuto que el servidor deja pasar desde una dirección.** La prueba nueva ya no hace el intento rechazado (lo cubren las pruebas de componente y la comprobación manual): la suite queda en nueve. El margen es de una entrada; anotado en el backlog 0.1. **Descartado: dejar las diez; compartir la sesión entre pruebas**, que toca archivos fuera de este change.
- **Bajo, ambas: ninguna prueba cubría el navegador sin almacenamiento.** Prueba de componente nueva, con leer y escribir fallando. **Descartado: dejar solo la comprobación manual.**
- **Informativo, ambas: las pruebas de "la contraseña no se guarda" miraban solo el almacenamiento local y buscaban el usuario como parte de todo lo guardado.** Ahora la contraseña se busca también en el almacenamiento de la sesión y en las galletas legibles, y el usuario se comprueba por su clave. **Descartado: dejarlas.**
- **Informativo, seguridad: un usuario recordado solo se olvida entrando otra vez sin la casilla.** Se mantiene la decisión 4 y el riesgo queda anotado abajo. **Descartado: que desmarcar la casilla lo olvide al momento; llevarlo al backlog.**

Sin decisión, por informativos: el almacenamiento se leía tres veces al abrir la entrada (resuelto de paso: se lee una); si el navegador deja leer pero no borrar, el usuario sigue recordado sin aviso (anotado abajo).

### 14. Segunda revisión independiente, sobre lo corregido

Sin críticos, altos ni medios; cuatro bajos y tres informativos. David De Leon (DataDave-Dev), 2026-11-30, uno por uno y eligiendo lo recomendado:

- **Bajo: la suite de navegador queda a una entrada del freno.** Ya decidido en la 13 y anotado en el backlog 0.1.
- **Bajo: la regla de forma de usuario es una copia de la del servidor.** Comentarios cruzados: `access.tsx` cita `UsernameRules.cs` y `UsernameRules.cs` avisa de la copia. **Descartado: comentar solo en la interfaz; dejarlo.**
- **Bajo: la validación solo se probaba con valores que se rechazan.** Prueba nueva con tres valores aceptados (con punto, guion y guion bajo; de 3 y de 50 caracteres). **Descartado: no probarlo.**
- **Bajo: al desactivarse la casilla, quien envió con Enter desde ella pierde el cursor.** Al backlog 0.1: pasa con cualquier control que se desactiva al enviar. **Descartado: mandar el cursor a Contraseña tras un rechazo; dejarlo sin anotar.**
- **La comprobación manual corrida por el agente, aceptada** como tal: Chromium manejado por Playwright, sin celular físico.

Informativos, sin decisión: un usuario guardado con mayúsculas por el código anterior deja de recordarse una vez (ese código no llegó a ninguna instalación); la prueba del navegador sin almacenamiento no afirma "la próxima vez abre vacía"; `access.test.tsx` pasa de 800 líneas, y ya pasaba antes de este change.

## Risks / Trade-offs

- **El usuario queda a la vista de quien abra ese navegador.** → Casilla desmarcada de fábrica; entrar con ella desmarcada lo borra.
- **Saber un usuario válido facilita adivinar su contraseña.** → Sigue el freno de 5 intentos y 15 minutos (decisión 0021, punto 3).
- **Quien vea un usuario recordado sabe que es válido y puede frenar esa cuenta 15 minutos con 5 intentos fallidos** (decisión 0021, punto 3). → Aceptado el 2026-11-30 (decisión 13); la casilla sigue desmarcada de fábrica.
- **Con varias cuentas en un navegador manda la última entrada**: una sola clave por instalación. Entrar sin la casilla borra el usuario recordado de otra persona; entrar con ella lo reemplaza. También se guarda al entrar con contraseña temporal, antes del cambio obligatorio.
- **Si el navegador deja leer pero no borrar**, entrar sin la casilla no olvida el usuario y no avisa.
- **Sin almacenamiento en el navegador** (modo privado, bloqueado): la casilla no tiene efecto y no avisa. → Igual que la barra lateral.

## Migration Plan

Solo interfaz. Volver atrás es revertir el change; el dato guardado queda en los navegadores sin que nadie lo lea.

## Open Questions

Ninguna. Las cuatro propuestas del agente que estaban aquí las autorizó David De Leon (DataDave-Dev) el 2026-11-30 y pasaron a "Decisions", 6 a 9.
