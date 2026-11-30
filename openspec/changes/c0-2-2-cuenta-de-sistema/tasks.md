# Tareas · cuenta de sistema

Ordenadas por dependencia real: lo pendiente de autorizar → tabla y creación al arrancar → entrada y alta inicial → cuentas → restablecimiento → interfaz → punta a punta → cierre. Pruebas primero; todo lo que toca la base se prueba contra Postgres real. Cada tarea se cierra con un comando o una comprobación visible, y la evidencia se anota aquí con fecha.

## 1. Pendientes de autorizar

- [ ] 1.1 Resolver con un desarrollador las diez preguntas de "Open Questions" de `design.md`. Cierra: la sección queda vacía y cada respuesta anotada como decisión, con quién y fecha.
- [ ] 1.2 Confirmar que `c0-2-1-entrar-al-sistema` está firmado y archivado, o que un desarrollador autoriza empezar el código antes. Cierra: `openspec list --specs` muestra `primer-arranque` y `sesion-y-cuentas`, o la autorización queda anotada aquí con nombre y fecha.

## 2. La cuenta de sistema existe al arrancar

- [ ] 2.1 Estructura: marca de cuenta de sistema en `core.user_account`, y `given_name` y `first_surname` opcionales solo para ella, sobre una base nueva y sobre una ya creada por el 0-2-1. Actualizar `documents/arquitectura/base-de-datos.md`. Cierra: prueba contra Postgres real que arranca sobre una base vacía y sobre una del 0-2-1 con cuentas, encuentra la marca, conserva las cuentas y rechaza una cuenta de persona sin apellido paterno.
- [ ] 2.2 Generador de la contraseña temporal con la forma autorizada en 1.1. Cierra: pruebas unitarias de forma, de que cumple las reglas de contraseña, de que no trae caracteres que se confunden y de que dos generadas difieren.
- [ ] 2.3 Creación al arrancar: si falta, crea `system` con el rol de administrador y contraseña temporal, y la escribe una vez en consola y registro; si existe, no hace nada. Cierra: pruebas contra Postgres real de "Instalación nueva", "Instalación que ya tenía empresa", "Segundo arranque" y "No se vuelve a escribir".
- [ ] 2.4 Usuario reservado al arrancar: con una cuenta de persona llamada `system`, el servidor se detiene y lo dice en el registro sin tocarla. Cierra: prueba contra Postgres real de "Instalación con una persona llamada system".
- [ ] 2.5 `TestSupport` aprende el camino nuevo: obtiene la contraseña temporal, entra como `system`, la cambia y hace el alta inicial. Cierra: `OsmeApp.AdministratorAsync` sigue entregando un administrador y las pruebas que no tocan el primer arranque vuelven a pasar.

## 3. Entrada y alta inicial

- [ ] 3.1 Sin empresa responden entrar, salir, cambiar la contraseña propia y el estado; lo demás sigue respondiendo que falta el alta inicial. Cierra: pruebas de integración, una por escenario de "Nada más funciona hasta completar el alta inicial".
- [ ] 3.2 `POST /api/setup` exige sesión de `system` con contraseña propia; sigue creando empresa y cuenta personal juntas o ninguna; rechaza el usuario reservado; `system` conserva su sesión. Cierra: pruebas de integración, una por escenario de "Una instalación vacía pide crear la empresa y su administrador" y de "El alta inicial ocurre una sola vez".
- [ ] 3.3 Retirar el código de instalación: generación, comparación, bloqueo a los cinco intentos, distinción de la máquina del servidor, `codeRequired` y sus dos códigos de rechazo. Cierra: `FirstStartTests` reescrita pasa; una búsqueda del código de instalación en `src/` no encuentra nada.

## 4. Cuentas

- [ ] 4.1 La cuenta de sistema en `GET /api/users`, señalada y sin nombre de persona; crear una cuenta con el usuario reservado se rechaza. Cierra: pruebas de integración de "Renglón de la cuenta de sistema", "Quien no tiene la vista Usuarios", "La contraseña no sale por la API" y "Crear una cuenta con el usuario reservado".
- [ ] 4.2 El servidor rechaza sobre `system` cambiar roles, desactivar, poner contraseña temporal y desbloquear. Cierra: pruebas de integración, una por operación, que lo intentan y encuentran la cuenta igual.
- [ ] 4.3 El freno de cinco fallos aplica a `system`. Cierra: prueba contra Postgres real con reloj inyectado de "Cinco fallos sobre la cuenta de sistema".
- [ ] 4.4 Retirar la regla del último administrador y su rechazo `last_administrator`. Cierra: prueba de integración de "Única persona administradora"; las de cuenta propia siguen pasando.

## 5. Restablecimiento desde el servidor

- [ ] 5.1 Argumento de arranque que genera una temporal nueva para `system`, la escribe en consola y registro, cierra sus sesiones y sigue arrancando. Cierra: pruebas contra Postgres real de "Restablecer", "Arranque normal" y "Entrar tras restablecer".
- [ ] 5.2 Eventos de acceso de la creación, del restablecimiento y del arranque detenido, sin contraseña salvo en la línea que la entrega. Cierra: prueba de integración que revisa el registro y encuentra la contraseña en una sola línea.
- [ ] 5.3 README: primer arranque (dónde leer la contraseña temporal, entrar como `system`, alta inicial), qué pasa al actualizar una instalación existente y cómo restablecer. Cierra: los comandos del README corren tal como están escritos.

## 6. Interfaz

- [ ] 6.1 Alta inicial sin campo de código, mostrada a `system` tras cambiar su contraseña; en una instalación sin empresa quien no tiene sesión ve la entrada. Cierra: pruebas de componente por estado en `access.test.tsx`, y ninguna mención al código en `messages.ts`.
- [ ] 6.2 Nombre de la cuenta de sistema desde `messages.ts` donde se muestra una cuenta (encabezado, lista, pantalla de cuenta). Cierra: prueba de componente que entra como `system` y lee el texto.
- [ ] 6.3 Lista de Usuarios: renglón de la cuenta de sistema con su leyenda y sin acciones; se retira lo que la interfaz hacía por la regla del último administrador. Cierra: pruebas de componente en `admin.test.tsx` de "Cuenta de sistema" y de desactivar a la única persona administradora.

## 7. De punta a punta

- [ ] 7.1 Prueba de navegador sobre una base vacía: leer la contraseña temporal del servidor → entrar como `system` → cambiarla → alta inicial → salir → entrar con la cuenta personal → ver `system` en Usuarios sin acciones. Adaptar las pruebas de navegador existentes. Cierra: `pnpm e2e` pasa contra el servidor y Postgres reales, por HTTPS.
- [ ] 7.2 Sobre una base vacía, desde otro equipo o celular de la red local: entrar como `system` con la contraseña del registro, cambiarla, completar el alta inicial y entrar con la cuenta personal. Cierra: comprobación visible por una persona, anotada aquí con fecha.
- [ ] 7.3 Sobre una base con empresa creada por el 0-2-1: arrancar, ver la contraseña en el registro, entrar como `system`; después restablecer con el argumento y volver a entrar. Cierra: comprobación visible por una persona, anotada aquí con fecha.
- [ ] 7.4 Anotar en `design.md` qué supuestos quedaron verificados y cuáles cambiaron. Cierra: la sección de contexto ya no dice que nada está verificado.

## 8. Cierre de calidad

Lo que pide `documents/proceso/calidad.md` (decisión 0028).

- [ ] 8.1 Criterios 1 a 3: compila sin advertencias, todas las pruebas pasan, lint limpio. Cierra: salida de `dotnet build`, `dotnet test`, `pnpm build`, `pnpm test`, `pnpm lint` y `pnpm e2e` anotada con fecha.
- [ ] 8.2 Criterio 4: trazabilidad de cada escenario de `specs/` a su prueba. Cierra: `trazabilidad.md` del change sin escenarios sin prueba.
- [ ] 8.3 Criterios 5 y 7: ningún pendiente de autorizar y reglas de arquitectura verificadas. Cierra: "Open Questions" vacía y revisión anotada.
- [ ] 8.4 Criterios 8 y 9: revisión de seguridad y de código por un agente distinto, sin el contexto de quien construyó. Cierra: informe sin críticos ni altos; cada medio y bajo decidido por un desarrollador.
- [ ] 8.5 Firma del cierre por un desarrollador, con nombre y fecha.

## Workflow follow-up

- Archivar `c0-2-1-entrar-al-sistema` antes que este change.
- Archivar este change cuando el cierre esté firmado.
