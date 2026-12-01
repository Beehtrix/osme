## Context

Verificado leyendo el código el 2026-11-30 (no ejecutándolo):

- Hay dos juegos de campos. `forms.tsx` (`TextField`, `PasswordField`, `RepeatField`) sirve a las pantallas escritas a mano y solo sabe rotular "(opcional)". `fields.tsx` (`FieldInput`) sirve al motor de documentos, toma `required` de la descripción que publica el servidor, rotula "(obligatorio)" y pone `aria-required`.
- Ninguno frena antes de enviar: lo vacío llega al servidor y vuelve con el código `required`, que la interfaz redacta como "Este dato es obligatorio." (`messages.ts`, `error.required`).
- El alta inicial y el alta de cuenta avanzan de paso sin mirar lo escrito (decisión 0030, punto 3).
- Un campo de opciones obligatorio no ofrece la opción vacía, así que nunca queda vacío. *(Corregido el 2026-12-01: sin valor por omisión su valor sí arrancaba vacío aunque la lista mostrara una opción; decisión 8.2.)*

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

Reemplaza, de la decisión 0030, la frase del punto 3 "Siguiente no juzga nada": lo obligatorio vacío frena en su paso; lo demás lo sigue juzgando el servidor al confirmar. **Descartado:** dejar el alta inicial sin freno, que la haría la única pantalla distinta.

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
| Alta inicial | nombre de la empresa, nombre, apellido paterno, usuario y contraseña | `InitialSetup.cs`, `PersonName.cs`, `UsernameRules.cs`, `PasswordRules.cs`, `AccessApi.cs` |
| Alta de cuenta | nombre, apellido paterno, usuario, contraseña temporal; los roles no | `AccountAdministration.cs`, `PersonName.cs` |
| Contraseña temporal de una cuenta | la contraseña | `AccountAdministration.cs` |
| Rol | nombre | `Roles.cs` |
| Documento del motor | lo que la declaración marca `Required` | `DocumentValidator.cs` |
| Entrada | usuario y contraseña (vacíos, el servidor los rechaza como credenciales inválidas) | `SignIn.cs` |
| Cambio de contraseña | actual y nueva | `AccessApi.cs` |

Repetir contraseña la exige solo la interfaz: el servidor no la recibe.

### 7. Lo decidido al retomar el change

Lo decidió David De Leon (DataDave-Dev), 2026-12-01, respondiendo cuatro preguntas con opciones; eligió lo recomendado en las cuatro.

1. **La cita a la decisión 0030 se corrige al punto 3.** La idea que se reemplaza está en su punto 3 ("Siguiente no juzga nada"), no en el 6; se corrige en la 0033 y en este change, y la nota de reemplazo de la 0030 apunta al punto 3. **Descartado:** corregir solo la nota de la 0030; dejar "punto 6" en ambas.
2. **`e2e/access.spec.ts` prueba tres frenos**, dentro del recorrido que ya existe: el alta inicial sin apellido paterno no avanza, la entrada sin contraseña no envía nada ni muestra asteriscos, y el alta de cuenta sin usuario no avanza. **Descartado:** solo las dos pantallas sin sesión; todos los formularios.
3. **La prueba de navegador corre contra la base `osme` de `localhost:5433`** (la del README), que se vacía con su permiso. **Descartado:** el Postgres de 5432; dejarla sin correr.
4. **El recorrido a mano lo hace el agente** con Chromium y Playwright contra el servidor real, con teclado y revisando lo que recibe un lector de pantalla sin oírlo, y un desarrollador lo acepta o no con ese límite dicho. **Descartado:** que lo recorra el desarrollador; ambos.

### 8. Los hallazgos de las revisiones independientes, decididos

Los decidió David De Leon (DataDave-Dev), 2026-12-01, respondiendo preguntas con opciones, uno por uno. Todos se corrigen en este change; ninguno fue al backlog ni se aceptó como riesgo.

1. **M1, corregir.** En el alta de cuenta, Anterior olvida lo que el paso pidió llenar y su aviso, igual que el alta inicial. **Descartado:** backlog; aceptar el riesgo.
2. **M2, la interfaz toma la primera opción.** Un campo de opciones obligatorio sin valor por omisión arranca con su primera opción, que es la que la lista muestra. El servidor no cambia. **Descartado:** que el servidor exija valor por omisión; backlog; aceptar el riesgo.
3. **B1, corregir.** El aviso "Hay datos por corregir." se quita junto con la última marca de un dato vacío, en todos los formularios. Precisa la decisión 5.4, que hablaba de la marca: vale también para el aviso. Lo que el servidor rechaza por otro motivo sigue hasta el siguiente envío.
4. **B2, corregir.** Solo se exige lo que tiene control en el formulario; lo que el servidor rechace de un campo sin control se dice en el aviso.
5. **B3, B4 y B5, corregir.** La prueba de retroceder pulsa Siguiente antes; el comentario de `access.tsx` dice lo que hace el código; la clase de "(opcional)" pasa a `.field-optional`.
6. **B6, corregir.** El freno queda en una sola función (`holdBack` en `required.ts`) que usan todos los formularios, y una prueba por formulario escrito a mano compara lo que lleva asterisco con lo que frena.
7. **B7 y O1, corregir.** Cancelar la contraseña temporal en el detalle de una cuenta borra lo escrito y quita su aviso.

8. **P1, la entrada lleva `aria-required` sin asterisco.** El lector de pantalla oye que usuario y contraseña son obligatorios; a la vista sigue sin asteriscos (decisión 5.3). **Descartado:** dejarla como está; backlog.
9. **P2, se acepta: la interfaz frena.** Un campo de texto obligatorio con valor por omisión, si se borra, se pide llenar aunque el servidor lo aceptaría poniendo su valor por omisión. Hoy no existe ninguno. **Descartado:** no frenar cuando hay valor por omisión; backlog.
10. **O3, corregir.** Los mapas de paso solo atienden los campos que un paso pidió; un nombre que no tienen no lleva a ningún paso.
11. **O2, se actúa:** la contraseña temporal deja de verse en la revisión del alta de cuenta. Se quita su renglón: la revisión muestra nombre, usuario y roles, como la del alta inicial; quien crea la cuenta la vio al escribirla en el paso 3 y puede volver con Anterior. **Descartado:** puntos con botón para verla; solo puntos; dejarla a la vista.
12. **Se confirma el retiro del código de instalación** de la spec de `primer-arranque` de este change y de la tabla de la decisión 6: lo quitó la decisión 0029 y ya no existe en el servidor ni en la interfaz. **Descartado:** revertirlo.
13. **Segunda revisión independiente, sobre las correcciones** (2026-12-01). Su único alto, una comprobación mal escrita en la prueba de navegador, se corrigió. De los bajos: **B2** (Anterior ya no borra un aviso que no es de datos vacíos), **B3** (vacío es también lo que solo tiene los caracteres de control que el servidor recorta), **B4** (los tipos con control se dicen una vez), **B5** (la prueba compara el asterisco visible con lo que frena), **B6** (comentario duplicado), **B7** (se anota el cambio a `location.assign`) y **B8** (el aviso nombra el campo sin control) se corrigen. **B1 va al backlog de la entrega 0.1:** pulsar Desactivar con el formulario de contraseña temporal abierto lo oculta sin borrar lo escrito ni su aviso.
14. **Las reglas que valen para todo formulario quedan en la decisión 0033**, como precisiones fechadas. **Descartado:** una decisión nueva; dejarlas solo en este `design.md`.
15. **El recorrido hecho por el agente se acepta** con sus límites: sin oír un lector de pantalla, sin celular físico y solo en Chromium. Lo visto en él y ajeno a este change, que al llegar al paso Empresa del alta inicial el cursor no está en ningún campo, **va al backlog de la entrega 0.1**. **Descartado:** corregirlo en este change; dejarlo así.

## Risks / Trade-offs

- La interfaz y el servidor pueden no coincidir en qué es obligatorio en los formularios escritos a mano → la lista se verifica contra el servidor (tarea 1.2) y el servidor sigue rechazando; un desacuerdo se ve como rechazo, no como dato perdido.
- El asterisco solo, sin leyenda, puede no entenderse → es una convención extendida y el motivo aparece escrito al intentar avanzar; el lector de pantalla lo oye por `aria-required`.
- Rojo sobre blanco para un signo pequeño → se mide el contraste (tarea 5.3).
- La entrada con asteriscos se ve cargada → decidido: frena sin asteriscos (decisión 5.3) y lo dice al lector de pantalla (decisión 8.8).

## Migration Plan

Solo interfaz: se despliega con la compilación de siempre. Volver atrás es revertir el change.

## Open Questions

Ninguna. Las siete propuestas quedaron decididas el 2026-11-30 (decisión 5).
