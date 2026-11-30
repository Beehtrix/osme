## Context

Verificado leyendo el código el 2026-11-30 (no ejecutándolo):

- Hay dos juegos de campos. `forms.tsx` (`TextField`, `PasswordField`, `RepeatField`) sirve a las pantallas escritas a mano y solo sabe rotular "(opcional)". `fields.tsx` (`FieldInput`) sirve al motor de documentos, toma `required` de la descripción que publica el servidor, rotula "(obligatorio)" y pone `aria-required`.
- Ninguno frena antes de enviar: lo vacío llega al servidor y vuelve con el código `required`, que la interfaz redacta como "Este dato es obligatorio." (`messages.ts`, `error.required`).
- El alta inicial y el alta de cuenta avanzan de paso sin mirar lo escrito (decisión 0030, punto 6).
- Un campo de opciones obligatorio no ofrece la opción vacía, así que nunca queda vacío.

Supuesto, sin verificar: qué datos exige el servidor en cada formulario escrito a mano. Se toma de las specs del `0-2-1` (nombre y apellido paterno obligatorios, apellido materno opcional) y se verifica contra el servidor en la tarea 1.2.

## Goals / Non-Goals

**Goals:**
- Que se vea qué es obligatorio antes de escribir, igual en todas las pantallas.
- Que lo obligatorio vacío se diga en el lugar y en el momento, sin viaje al servidor.
- Una sola pieza para la marca y una sola forma de comprobar.

**Non-Goals:**
- Pasar a la interfaz reglas de formato, longitud o contraseña.
- Cambiar el servidor o la API.
- Unir `forms.tsx` y `fields.tsx` en un solo juego de campos.

## Decisions

Las decisiones 1 a 4 las tomó David De Leon (DataDave-Dev) el 2026-11-30, respondiendo preguntas con opciones; eligió lo recomendado en las cuatro. Están en la decisión 0033.

### 1. Change propio

`c0-2-6-campos-obligatorios`. **Descartado:** dentro del `0-2-5`, que ya tiene dieciocho propuestas pendientes; dentro del `0-2-3`, que está por cerrarse.

### 2. Se frena con un aviso bajo el campo

El botón sigue activo; al pulsarlo con un obligatorio vacío no avanza ni envía, marca cada vacío con "Este dato es obligatorio." y pone el cursor en el primero. **Descartado:** botón desactivado (no dice qué falta y es peor con teclado y lector de pantalla); validación del navegador (su texto no sale de `messages.ts` y cambia con cada navegador).

### 3. Asterisco rojo en los obligatorios, "(opcional)" en los opcionales

Se retira "(obligatorio)". Sin leyenda. **Descartado:** leyenda "* Dato obligatorio" en cada formulario; solo asterisco, sin "(opcional)".

### 4. Vale también para el alta inicial

Reemplaza, de la decisión 0030, la frase del punto 6 "nada se juzga entre pasos": lo obligatorio vacío frena en su paso; lo demás lo sigue juzgando el servidor al confirmar. **Descartado:** dejar el alta inicial sin freno, que la haría la única pantalla distinta.

### 5. Las siete propuestas del agente, decididas

Las decidió David De Leon (DataDave-Dev), 2026-11-30, antes de escribir el código, respondiendo preguntas con opciones.

1. **Autorizada.** Pieza `FieldLabel` (etiqueta con asterisco u "(opcional)") para los dos juegos de campos, y una comprobación que devuelve los obligatorios vacíos como rechazos `required`. **Descartado:** unir `forms.tsx` y `fields.tsx` en un solo juego de campos.
2. **Autorizada.** Vacío es nada escrito o solo espacios. **Descartado:** que solo espacios pase el freno.
3. **Cambiada.** La entrada frena con usuario o contraseña vacíos, pero **no lleva asteriscos**. **Descartado:** asteriscos también en la entrada; dejar la entrada sin freno.
4. **Autorizada.** La marca "Este dato es obligatorio." se quita en cuanto el campo tiene algo. Vale para el código `required`, venga de la interfaz o del servidor; los demás rechazos siguen hasta el siguiente envío. **Descartado:** quitarla hasta volver a pulsar el botón.
5. **Autorizada.** El asterisco usa el rojo de peligro (`--danger`), va oculto al lector de pantalla y el control lleva `aria-required`. **Descartado:** un rojo propio.
6. **Autorizada.** El paso Roles sigue al servidor. Verificado leyendo `AccountAdministration.cs`: el servidor acepta una cuenta sin roles, así que el paso no frena.
7. **Autorizada.** Con varios vacíos en la misma pantalla se marcan todos a la vez. **Descartado:** de uno en uno.

### 6. Qué exige el servidor en cada formulario

Verificado leyendo el servidor el 2026-11-30 (no ejecutándolo); es la lista que la interfaz marca y exige.

| Formulario | Obligatorio | Respaldo |
|---|---|---|
| Alta inicial | nombre de la empresa, nombre, apellido paterno, usuario, contraseña, y el código cuando el servidor lo pide | `InitialSetup.cs`, `PersonName.cs`, `UsernameRules.cs`, `PasswordRules.cs`, `AccessApi.cs` |
| Alta de cuenta | nombre, apellido paterno, usuario, contraseña temporal; los roles no | `AccountAdministration.cs`, `PersonName.cs` |
| Contraseña temporal de una cuenta | la contraseña | `AccountAdministration.cs` |
| Rol | nombre | `Roles.cs` |
| Documento del motor | lo que la declaración marca `Required` | `DocumentValidator.cs` |
| Entrada | usuario y contraseña (vacíos, el servidor los rechaza como credenciales inválidas) | `SignIn.cs` |
| Cambio de contraseña | actual y nueva | `AccessApi.cs` |

Repetir contraseña la exige solo la interfaz: el servidor no la recibe.

## Risks / Trade-offs

- La interfaz y el servidor pueden no coincidir en qué es obligatorio en los formularios escritos a mano → la lista se verifica contra el servidor (tarea 1.2) y el servidor sigue rechazando; un desacuerdo se ve como rechazo, no como dato perdido.
- El asterisco solo, sin leyenda, puede no entenderse → es una convención extendida y el motivo aparece escrito al intentar avanzar; el lector de pantalla lo oye por `aria-required`.
- Rojo sobre blanco para un signo pequeño → se mide el contraste (tarea 5.3).
- La entrada con asteriscos se ve cargada → es la propuesta 3 de "Open Questions".

## Migration Plan

Solo interfaz: se despliega con la compilación de siempre. Volver atrás es revertir el change.

## Open Questions

Ninguna. Las siete propuestas quedaron decididas el 2026-11-30 (decisión 5).
