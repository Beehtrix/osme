## Context

Tras el change 0-1-1 el servidor carga núcleo y TI interno, crea tablas desde la declaración y ofrece la API uniforme de documentos, pero no sabe quién llama: escucha solo en `127.0.0.1` y `[::1]`, y deja `company_id`, `created_by` y `updated_by` vacíos y sin llave foránea (`documents/arquitectura/base-de-datos.md`, sección 12).

Este change crea `core.company` y `core.user_account`, el inicio de sesión, los roles editables y los permisos, y abre el servidor a la red local. Lo respaldan `documents/decisiones/0014-usuarios-compartidos.md`, `documents/decisiones/0020-roles-editables.md`, `documents/arquitectura/arquitectura.md` 4.1 y `documents/fases/fase-00-base-ti-interno/diseno.md` 2.4.

Restricciones heredadas:

- El núcleo (`src/Core`) es una biblioteca que hoy solo depende de Npgsql; no referencia ASP.NET.
- El motor solo sabe dar de alta, consultar uno y listar. Editar registros llega en `c0-3-1`.
- Los rechazos viajan como código (`required`, `not_found`), nunca como frase; la interfaz los redacta.
- No hay bitácora de cambios todavía (`c0-3-1`).

**Todas las decisiones de abajo las tomó DataDave-Dev el 2026-11-27**, respondiendo preguntas con opciones. Donde eligió algo distinto de lo recomendado se dice. Lo que nadie ha decidido está en "Open Questions", sin valor.

**Verificado ejecutándolo:** que NSec.Cryptography calcula Argon2id en Linux con .NET 10 y da el mismo resultado que otras cuatro librerías (comparativa de la decisión 2). También las tareas 2.1 a 2.4, con pruebas contra PostgreSQL real: el núcleo crea sus siete tablas y el rol de administrador y un segundo arranque no cambia nada; reglas de contraseña y hash Argon2id en formato PHC; sesiones con sus dos vencimientos y el ajuste de varias sesiones; entrada con bloqueo por intentos fallidos. Y las tareas 3.1 a 3.4, con pruebas de integración contra el servidor real en memoria y PostgreSQL real: alta inicial con candado, código de instalación, rutas de estado, entrar, salir y cambiar la contraseña propia, y la puerta que exige `Origin`, JSON, empresa y sesión en todo `/api`. Y las tareas 4.1 a 4.5: catálogo de permisos, roles de fábrica declarados con atributos y sembrados una sola vez, resolución de permisos por cuenta y rutas de roles. Y las tareas 5.1 a 5.3, 7.1 y 7.2: la API de documentos aplica permiso y alcance en un solo punto, el motor llena autor y empresa y agrega las llaves foráneas hacia el núcleo, y TI interno trae sus dos roles de fábrica. Y las tareas 6.1 a 6.5: rutas de cuentas y del ajuste de varias sesiones, y los eventos de acceso en el registro del servidor. Y las tareas 8.1 y 8.2: certificado propio de la instalación y servidor abierto a la red solo por HTTPS. Y las tareas 9.1 a 9.13: la interfaz con el lenguaje visual nuevo, con pruebas de componente. Y la tarea 10.1 (2026-11-28): una prueba de navegador recorre, sobre una base vacía y contra el servidor y PostgreSQL reales por HTTPS, alta inicial, rol a la medida, cuenta con rol de solicitante, entrada con la contraseña temporal, cambio de contraseña y un ticket propio sin ver el del administrador. Del change anterior sigue en pie lo que su `design.md` lista como verificado.

**Sin verificar todavía:** el alta inicial desde otro equipo de la red con el código de instalación en un navegador real (tarea 10.2); por pruebas de integración sí está cubierta (tarea 3.2).

**Supuestos** con los que empezó el change, y en qué quedó cada uno:

- Que Kestrel acepte un certificado generado en el arranque y lo sirva sin más configuración en Windows y Linux. **Verificado en Windows** en la tarea 8.1 con el servidor real, y de nuevo en la 10.1 con un navegador. **En Linux sigue sin verificar:** la prueba de navegador de la 10.1 lo ejercita en la integración continua, que corre en Linux, pero hasta el 2026-11-28 no ha corrido ahí.
- Que la publicación autocontenida empaquete sola el binario nativo de libsodium en Windows. **Verificado a medias el 2026-11-28:** `dotnet publish -r win-x64 --self-contained` deja `libsodium.dll` junto al servidor. Falta arrancar esa publicación en una máquina sin .NET; lo comprueba el change del instalador (`c0-5-1`).
- Que agregar llaves foráneas a tablas ya creadas quepa en "crear lo que falta" sin romper los registros con esas columnas vacías. **Verificado en la tarea 5.3.**
- Que las pruebas de integración (servidor en memoria, sin Kestrel) puedan simular una petición que no viene de la propia máquina. **Verificado en la tarea 3.2:** el servidor en memoria no trae dirección de quien llama, y un filtro de arranque de las pruebas la fija; sin dirección, el servidor trata la petición como de otra máquina.

## Goals / Non-Goals

**Goals**

- Ninguna ruta de datos responde sin sesión.
- El control de acceso vive en un solo lugar del núcleo; ningún módulo escribe una comprobación.
- Los roles se crean y editan desde pantalla, eligiendo a qué vistas da acceso cada uno, igual para todos los módulos.
- Una instalación vacía no queda abierta ni con contraseña de fábrica.
- Desactivar una cuenta corta su acceso en la petición siguiente.

**Non-Goals**

- Verificación en dos pasos, varias empresas, sucursales, empleados (entrega 0.2).
- Portal y cuentas de portal, correo de la cuenta, recuperar contraseña por correo (entrega 0.3).
- Permisos por campo o por estado del documento (entrega 0.5).
- Llaves de API para integraciones (entrega 0.7).
- Nombre fijo de la instalación, quitar la advertencia del navegador, redirección desde `http://` y recuperación del administrador que olvida su contraseña (`c0-5-1`).
- Bitácora de quién cambió qué (`c0-3-1`).
- Borrar roles y restaurar roles de fábrica.

## Decisions

### 1. Empresa, cuentas, roles y sesiones son tablas propias del núcleo, no documentos declarados

Tablas escritas a mano en el esquema `core`, siguiendo `base-de-datos.md`, con rutas dedicadas y pantallas propias (alta inicial, entrada, usuarios, roles, ajustes de acceso).

| Tabla | Guarda |
|---|---|
| `core.company` | La empresa. Una sola fila en este change; solo su nombre |
| `core.user_account` | Cuenta: usuario, nombre en tres partes (decisión 20), hash de contraseña, `is_active`, intentos fallidos, bloqueo, si debe cambiar contraseña |
| `core.role` | Rol: nombre, `is_active`, si es del sistema, y de qué rol de fábrica nació |
| `core.role_permission` | Qué permisos concede cada rol y con qué alcance |
| `core.role_user_account` | Qué roles tiene cada cuenta |
| `core.session` | Sesiones abiertas |
| `core.setting` | Ajustes globales de la instalación: clave, valor y quién lo cambió. Sin empresa |

- **Columnas fijas completas solo en los catálogos** (`company`, `user_account`, `role`), sin `company_id` porque son de la instalación. Las tablas técnicas llevan solo lo que usan. **Descartado: las ocho columnas fijas en las siete tablas.**
- **El valor de un ajuste es `jsonb`.** **Descartado: `text`.**
- **Usuario y nombre de rol únicos por índice en la base** (`uq_user_account__username`, `uq_role__name` sobre el nombre en minúsculas). **Descartado: que solo lo compruebe el código.**
- **El rol de administrador se guarda con el nombre interno `core.administrator`; la interfaz lo traduce.** **Descartado: guardar "Administrador" en la base.**
- **El código vive en `src/Core/Access`** (`Osme.Core.Access`). **Descartado: `Identity`** y **dos carpetas, `Accounts` y `Permissions`.**
- **Descartado: declararlas como documentos del motor.** Obligaría a meter en este change edición de registros y campos secretos, planeados para `c0-3-1`.
- La cuenta tiene **usuario y nombre**, nada más. **Descartado: correo opcional desde ahora**; llega con el correo (0.3).
- El usuario tiene **de 3 a 50 caracteres: letras sin acento, números, punto, guion y guion bajo**, guardado en minúsculas. **Descartado: texto libre** y **entrar con correo**.
- **Longitudes máximas: nombre de la persona 100, nombre del rol 100, nombre de la empresa 200.** **Descartado: 200 para todos** y **50 / 50 / 100.**
- El alta inicial pide de la empresa **solo el nombre**. **Descartado: país, zona horaria y moneda desde ahora**; llegan con Organización (0.2).

### 2. Contraseñas con Argon2id, por NSec.Cryptography

DataDave-Dev eligió Argon2id en lugar del PBKDF2 de .NET que se recomendaba, y después la librería y los parámetros con esta comparativa a la vista.

Medido el 2026-11-27 en la máquina de desarrollo (i9-12900H, .NET 10), mejor de cinco, un hilo. Las cinco librerías dieron el mismo hash con los mismos parámetros.

| Librería | Licencia | Código | Último release | 19 MiB, 2 pasadas | 46 MiB, 1 pasada | 64 MiB, 3 pasadas |
|---|---|---|---|---|---|---|
| **NSec.Cryptography 26.4.0** | MIT + libsodium ISC | nativo (libsodium) | 2026-04-30 | 19 ms | 30 ms | 96 ms |
| Geralt 4.5.0 | MIT + libsodium ISC | nativo (libsodium) | 2026-10-31 | 19 ms | 31 ms | 99 ms |
| BouncyCastle.Cryptography 2.7.0 | MIT | C# puro, 5 MB | 2026-07-30 | 51 ms | 80 ms | 271 ms |
| Konscious Argon2 1.3.1 | MIT | C# puro, 36 KB | 2024-06-19 | 69 ms | 105 ms | 362 ms |
| Isopoh Argon2 2.0.0 | CC BY 4.0 | C# puro | 2023-08-17 | 73 ms | 97 ms | 371 ms |

- **Elegida: NSec.Cryptography**, que envuelve libsodium. Trae binario nativo para Windows x64, x86 y arm64, Linux (incluido musl y ARM) y Mac; 452 KB en Windows.
- **Descartado: BouncyCastle**, 2.7 veces más lenta y 5 MB de criptografía que no se usa. **Descartado: Konscious**, sin release desde 2024 y 21 incidencias abiertas. **Descartado: Geralt**, mismo libsodium con comunidad más chica. **Descartado: Isopoh**, cuya licencia no es de software.
- **Descartado: PBKDF2 de la biblioteca estándar.** No pide librería de terceros, pero resiste peor los ataques con tarjetas gráficas.
- **El hash se guarda en el formato estándar PHC** (`$argon2id$v=19$m=19456,t=2,p=1$<sal>$<hash>`), con sal aleatoria de 16 bytes por cuenta y hash de 32 bytes. **Descartado: un formato propio.**
- **Parámetros: 19 MiB de memoria, 2 pasadas, 1 hilo** (mínimo de OWASP). Se guardan con cada hash, así que se pueden subir después. **Descartado: 46 MiB con 1 pasada** y **64 MiB con 3 pasadas**, por el peso en equipos modestos.
- **La librería se referencia en el núcleo** (`src/Core`), fuera de `Osme.Core.Contracts`: los módulos no la ven. **Descartado: una interfaz en el núcleo con la implementación en el Host.**

### 3. Sesión: galleta con token y tabla de sesiones

El servidor entrega un token aleatorio de **32 bytes** en una galleta `HttpOnly; Secure; SameSite=Strict` y guarda en `core.session` **solo su SHA-256**. Cada petición consulta la sesión y la cuenta.

- **Descartado: guardar el token tal cual.** Quien leyera la base o un respaldo podría suplantar sesiones abiertas.

- **Descartado: JWT firmado.** No se puede revocar al instante, y quien fue desactivado seguiría entrando hasta que el token venza.
- **Duración: 12 horas sin uso y tope de 7 días.** **Descartado: 8 horas con tope de un día** y **30 días sin uso**.
- **Varias sesiones a la vez: configurable por instalación, de fábrica permitido.** Es un ajuste único de la instalación, que vale para todos los usuarios en todos los módulos y cambia quien tenga la vista Ajustes de acceso. Se guarda en la tabla `core.setting` y aplica al instante. **Descartado: columna en la empresa** y **archivo de configuración.** Cuando no se permite, entrar en un equipo cierra las demás sesiones de la cuenta. **Descartado: fijo en varias, fijo en una, por rol y por cuenta.**
- **El último uso se escribe como mucho una vez por minuto.** **Descartado: en cada petición.**
- **Las sesiones vencidas se borran solas:** al intentar usarlas, y las de la cuenta en cada entrada correcta. **Descartado: dejarlas hasta que exista una tarea de limpieza.**
- Salir cierra solo la sesión de ese equipo.
- **Falsificación de peticiones entre sitios: `SameSite=Strict`, cuerpo JSON obligatorio en toda escritura y encabezado `Origin` igual al servidor.** **Descartado: además un token anti-falsificación por sesión.**

### 4. Alta inicial: sin código en la máquina del servidor, con código desde otra

DataDave-Dev eligió el código de instalación en lugar de aceptar el alta inicial solo desde la propia máquina, que era lo recomendado. Así un servidor sin pantalla se puede dar de alta desde otro equipo.

- Desde la máquina del servidor **no se pide código** (camino del instalador de Windows). **Descartado: pedirlo siempre.**
- Desde otra máquina se pide un código de **8 caracteres fáciles de dictar** (`K7QM-2XPD`), que el servidor genera en cada arranque mientras no haya empresa y escribe en su consola y su registro. Usa **mayúsculas y números sin los que se confunden** (sin 0, O, 1, I ni L), se acepta sin distinguir mayúsculas y se muestra en dos grupos de cuatro. **Descartado: solo números.** **Tras 5 códigos equivocados** deja de aceptarlo hasta reiniciar, que genera otro. **Descartado: código de 32 caracteres sin límite de intentos.**
- **Descartado: aceptar el alta inicial desde cualquier máquina sin código.** El primero en abrir la dirección se quedaría con la instalación.
- El alta crea empresa y administrador en una transacción o nada, y ocurre una sola vez.
- Al terminar, **el administrador queda dentro**, con sesión iniciada. **Descartado: mandarlo a la pantalla de entrada.**

### 5. Conexión cifrada con un certificado propio de la instalación

El servidor escucha en todas las interfaces, solo por HTTPS, con un certificado autofirmado que genera en el primer arranque y conserva.

- **Descartado: abrir a la red por HTTP** y **seguir en la propia máquina hasta el instalador.**
- **Llave ECDSA P-256.** **Descartado: RSA 2048.**
- **Lleva el nombre de la máquina y `localhost`.** **Descartado: agregar las direcciones IP**, que obligarían a regenerarlo cuando la red las cambie.
- **Dura 2 años y se renueva solo** cuando falten menos de 30 días; al renovarse, cada navegador muestra la advertencia otra vez. **Descartado: 10 años**, que algunos dispositivos rechazan.
- **Un solo puerto: quien escriba `http://` no conecta.** La redirección llega con el instalador (`c0-5-1`). **Descartado: segundo puerto que redirige, en este change.**
- Se guarda en una **carpeta de datos configurable** (`Osme:DataPath`; de fábrica `data` junto al servidor). El instalador fija la definitiva. **Descartado: la carpeta estándar de cada sistema operativo desde ahora.**

### 6. Los roles son datos editables; el paquete solo trae roles de fábrica

Respaldo: `documents/decisiones/0020-roles-editables.md`.

**Qué se puede conceder (las vistas).** Cada documento declarado tiene, sin escribir nada, un permiso por acción: ver y dar de alta (las dos que existen hoy). El núcleo aporta tres vistas propias: **Usuarios, Roles y Ajustes de acceso**.

**Clave de un permiso: `paquete.documento.acción`** (`itdesk.ticket.read`, `itdesk.ticket.create`); las vistas del núcleo son `core.users`, `core.roles` y `core.access_settings`. El alcance va en columna aparte. **Descartado: paquete, documento y acción en tres columnas.**

**Quién lo concede (los roles).** Un rol es una fila con sus permisos. Quien tiene la vista Roles crea roles, les cambia el nombre, marca qué vistas ve cada uno y los desactiva.

- **Un rol puede mezclar vistas de varios módulos.** **Descartado: un rol por módulo.**
- **Usuarios y Roles son vistas concedibles** a cualquier rol. Se recomendaba dejarlas solo al administrador; DataDave-Dev eligió que se puedan conceder.
- Cada una se marca con **una sola casilla**, que da consultar y modificar. **Descartado: ver y modificar por separado.**
- **Dar de alta exige ver**, al menos los propios; la pantalla lo marca sola y el servidor rechaza lo contrario. **Descartado: alta sin ver.**
- **El nombre de un rol no se repite nunca**, ni contra roles desactivados, sin distinguir mayúsculas. **Descartado: único solo entre activos** y **sin restricción.**
- **Un rol se desactiva, no se borra.** **Descartado: borrar cuando nadie lo tiene** y **borrar siempre.**

**Roles de fábrica.** Un módulo los declara con **atributos de C#** junto a `[assembly: Package]`. **Descartado: un archivo JSON en el paquete.** La primera vez que el paquete se carga, el núcleo los copia a la tabla de roles; desde ahí se editan como cualquiera, y una actualización del módulo no los vuelve a escribir.

```
Técnico de sistemas   ve todos los tickets, levanta tickets
Solicitante           ve solo sus tickets, levanta tickets
```

- **No hay "restaurar valores de fábrica"** en este change. **Descartado: botón de restaurar.**
- **El rol de administrador es intocable:** concede todo, incluidos los módulos que se carguen después; no se edita, no se renombra ni se desactiva. **Descartado: editable con candado** y **editable como cualquiera.**
- Negar es el valor de fábrica: una vista que ningún rol concede solo la ve el administrador.
- Un permiso sobre un documento cuyo paquete ya no está cargado no concede nada y no se muestra al editar; se conserva.

### 7. Alcance: todos o propios, y vale el más amplio

Ver un documento se concede con alcance a todos los registros o solo a los que creó la propia cuenta.

- **El solicitante ve solo sus tickets.** **Descartado: que no vea ninguno hasta el portal** y **que vea todos.**
- **Con dos roles de alcance distinto vale el más amplio:** un rol nunca quita lo que otro da. **Descartado: el más restringido.**
- El filtro lo escribe el motor en la consulta, con parámetro; nunca el módulo.

### 8. Sin permiso de ver, la respuesta es "no encontrado"

| Caso | Respuesta |
|---|---|
| Sin sesión | falta iniciar sesión |
| Instalación sin empresa | falta el alta inicial |
| Debe cambiar contraseña | debe cambiar contraseña |
| Sin permiso de ver el documento | no encontrado, igual que un documento que no existe |
| Registro ajeno con alcance propios | no encontrado |
| Puede ver pero no dar de alta | sin permiso |

- **Descartado: responder "sin permiso" también para lo que no se puede ver.** Más claro para el usuario, pero revela qué documentos y registros existen.
- En cada alta el motor llena autor y empresa; quien llama no puede fijarlos.
- **Los tickets del change anterior, sin autor, se conservan así:** los ve quien puede ver todos, no un solicitante. **Descartado: asignarlos al administrador al completar el alta inicial.**

### 9. Contraseñas e intentos fallidos

- **Regla clásica:** de 8 a 128 caracteres con mayúscula, minúscula, número y símbolo. Se recomendaba longitud mínima sin composición (pauta de NIST); DataDave-Dev eligió la clásica.
- **Tras 5 fallos seguidos, la cuenta espera 15 minutos; se desbloquea sola, o antes quien tenga la vista Usuarios.** **Descartado: solo sola** y **solo por un administrador**, que dejaría fuera a cualquiera con cinco intentos ajenos.
- **Las clases de carácter siguen Unicode:** Ñ y Á son mayúsculas; símbolo es todo lo que no es letra ni número, incluido el espacio. La contraseña se guarda tal cual, sin recortar. **Descartado: solo ASCII.**
- **El rechazo trae todas las reglas que fallan**, con los códigos `too_short`, `too_long`, `missing_uppercase`, `missing_lowercase`, `missing_digit` y `missing_symbol`. **Descartado: solo la primera.**
- **Pasada la espera, la cuenta de fallos empieza de cero;** los intentos hechos durante la espera se rechazan sin contar ni alargarla. **Descartado: que cada fallo vuelva a bloquear** y **espera creciente.**
- **Al entrar, el usuario escrito se pasa a minúsculas y se le quitan los espacios de los lados.** **Descartado: solo minúsculas.**
- Usuario inexistente, contraseña equivocada, cuenta desactivada y cuenta bloqueada responden igual, **y tardan lo mismo: se calcula un hash de relleno.** **Descartado: igualar solo la respuesta.**
- **Cambiar la contraseña propia pide la actual** y cierra las sesiones de esa cuenta en otros equipos. **Descartado: no pedirla.**

### 10. Cuentas: quién puede qué

- Quien tiene la vista Usuarios crea cuentas, asigna roles, desactiva, reactiva, desbloquea y pone contraseñas temporales.
- **La contraseña que pone otra persona es temporal:** al entrar con ella solo se puede cambiar. **Descartado: generada por el sistema** y **definitiva.**
- **Quien tiene la vista Usuarios puede dar y quitar cualquier rol, incluido el de administrador.** Se recomendaba que solo un administrador lo hiciera; DataDave-Dev eligió que baste la vista. Consecuencia aceptada: conceder la vista Usuarios equivale a conceder el poder de nombrar administradores.
- **Nadie cambia sus propios roles ni se desactiva a sí mismo;** lo hace otra cuenta. **Descartado: permitirlo salvo quitarse el de administrador**, y **permitir la autobaja si queda otro administrador.**
- La instalación conserva siempre al menos una cuenta activa con el rol de administrador.
- **Una cuenta sin roles entra y ve un aviso** de que no tiene nada asignado. **Descartado: exigir al menos un rol.**
- **Administrador único que olvida su contraseña: nada en este change.** Llega con el instalador (`c0-5-1`). **Descartado: un comando en el servidor desde ahora.**

### 11. Los eventos de acceso van al registro del servidor

Entradas, fallos, bloqueos, salidas y cambios de cuentas, roles y ajustes se escriben en el registro del servidor, sin contraseña ni token. Se mudan a la bitácora cuando nazca (`c0-3-1`).

- **Descartado: tabla de auditoría propia desde este change.**

### 12. Rutas planas por recurso

```
GET    /api/session              estado: falta el alta inicial | sin sesión | cuenta, roles y permisos
POST   /api/session              entrar
DELETE /api/session              salir
POST   /api/session/password     cambiar la contraseña propia
POST   /api/setup                alta inicial
GET    /api/users                cuentas
POST   /api/users                crear cuenta
PATCH  /api/users/{id}           roles, activar, desactivar, desbloquear, contraseña temporal
GET    /api/roles                roles con sus permisos
POST   /api/roles                crear rol
PATCH  /api/roles/{id}           nombre, permisos, activar, desactivar
GET    /api/permissions          vistas concedibles
GET    /api/settings/access      ajustes de acceso
PATCH  /api/settings/access      cambiar ajustes de acceso
```

- **Descartado: agruparlas bajo `/api/core`**, y **entrar, salir y alta inicial bajo `/api/auth`.**

### 13. Primer arranque y rutas de sesión: lo que faltaba decidir

Decidió DataDave-Dev el 2026-11-27, antes de empezar la sección 3 de tareas, respondiendo preguntas con opciones. En las ocho eligió lo recomendado.

**Códigos de rechazo y estado HTTP.**

| Caso | HTTP | Código |
|---|---|---|
| Falta el alta inicial | 409 | `setup_required` |
| Alta inicial con empresa ya creada | 409 | `setup_done` |
| Código de instalación equivocado o ausente | 403 | `invalid_code` |
| Código de instalación agotado | 403 | `code_attempts_exhausted` |
| Sin sesión, o sesión vencida | 401 | `unauthenticated` |
| Entrada rechazada (los cuatro casos) | 401 | `invalid_credentials` |
| Debe cambiar contraseña | 403 | `password_change_required` |
| Puede ver pero no dar de alta | 403 | `forbidden` |
| `Origin` ajeno o ausente | 403 | `invalid_origin` |
| Cuerpo que no es JSON | 400 | `invalid_body` (ya existía) |
| Datos inválidos | 422 | `validation` (ya existía), una entrada por regla rota |

Códigos por campo dentro de `validation`: `password` con los de la decisión 9; `username` con `invalid_format`, `too_short`, `too_long` y `taken`; `company_name` y `name` con `required` y `too_long`; `current_password` con `wrong_password`. **Descartado: responder 403 en lugar de 409 para `setup_required` y `setup_done`.**

- **La máquina del servidor** es una conexión que llega de la dirección de bucle local (`127.0.0.1` o `::1`) y cuya petición no trae `X-Forwarded-For` ni `Forwarded`. No cubre un proxy que no anuncie el reenvío. **Descartado: solo la dirección de bucle local.**
- **Una escritura sin `Origin` se rechaza**, igual que una con `Origin` distinto del servidor. **Descartado: aceptarla cuando falta.**
- **La galleta se llama `__Host-osme_session` y es persistente, con `Max-Age` de 7 días.** Cerrar el navegador no saca de la sesión; mandan los límites del servidor. **Descartado: galleta de sesión del navegador.**
- **Código de instalación: solo gasta intento un código equivocado;** una petición sin código se rechaza sin contar. Agotados los cinco, la respuesta lo dice con `code_attempts_exhausted`. **Descartado: responder igual que a un código equivocado** y **que la petición sin código también cuente.**
- **La empresa y la cuenta que crea el alta inicial llevan en `created_by` y `updated_by` a ese mismo administrador.** **Descartado: dejarlos vacíos.**
- **Los nombres de la empresa y de la persona se recortan por los lados** antes de validar y guardar; vacíos se rechazan con `required` y el máximo se mide ya recortado. **Descartado: guardarlos tal cual.**

**Forma del estado** (`GET /api/session`; entrar y el alta inicial responden la de sesión iniciada):

```
{ "state": "setup_required", "codeRequired": true }
{ "state": "signed_out" }
{ "state": "signed_in",
  "account": { "id", "username", "name", "mustChangePassword" },
  "isAdministrator": true,
  "roles": [ { "id", "name" } ],
  "permissions": [ { "key", "scope" } ] }
```

- Quien entró con contraseña temporal sigue en `signed_in`, con `mustChangePassword` en verdadero; solo le responden `GET /api/session`, `DELETE /api/session` y `POST /api/session/password`. **Descartado: un cuarto estado `password_change_required`.**
- `permissions` sale vacío hasta la tarea 4.4, que es la que resuelve permisos.

Cuatro más, decididas por DataDave-Dev el mismo 2026-11-27 al llegar a las rutas; también eligió lo recomendado:

- **La contraseña nueva tiene que ser distinta de la actual;** si es igual se rechaza en `password` con `same_as_current`. Así una temporal nunca queda como definitiva. **Descartado: aceptarla si cumple las reglas.**
- **Una contraseña actual equivocada al cambiar la propia cuenta como intento fallido**, en la misma cuenta de 5 fallos y 15 minutos de la decisión 9; con la cuenta en espera el cambio se rechaza con `wrong_password`. **Descartado: que no cuente.**
- **El código de instalación se compara sin guiones ni espacios:** `K7QM-2XPD`, `k7qm2xpd` y `K7QM 2XPD` valen lo mismo. **Descartado: exigir los ocho caracteres exactos.**
- **Al crear una cuenta, al usuario se le quitan los espacios de los lados**, igual que al entrar; un espacio en medio se rechaza con `invalid_format`. **Descartado: rechazar también los de los lados.**

### 14. Roles y permisos: lo que faltaba decidir

Decidió DataDave-Dev el 2026-11-27, antes de empezar la sección 4 de tareas, respondiendo preguntas con opciones. En las seis eligió lo recomendado.

- **El paquete declara su nombre visible en el manifiesto:** `[assembly: Package("itdesk", "0.1.0", Label = "TI interno")]`. Sin etiqueta se muestra el nombre interno. **Descartado: mostrar siempre el nombre interno** y **que lo traduzca la interfaz.**
- **Un atributo por rol de fábrica, con una lista de documentos por permiso**, nombrados por su nombre dentro del paquete. El origen guardado es `paquete.rol` (`itdesk.technician`). **Descartado: permisos como texto** (`"ticket.read:all"`) y **rol y concesiones en atributos separados con `typeof`.**

  ```csharp
  [assembly: FactoryRole("technician", "Técnico de sistemas", ReadAll = ["ticket"], Create = ["ticket"])]
  [assembly: FactoryRole("requester", "Solicitante", ReadOwn = ["ticket"], Create = ["ticket"])]
  ```

- **Si el nombre de un rol de fábrica ya está tomado, se crea con el paquete entre paréntesis** (`Solicitante (itdesk)`) y queda en el registro. **Descartado: no crearlo y avisar** y **no cargar el paquete.**
- **Toda declaración de roles mal hecha impide cargar el paquete**, no solo el documento ajeno o inexistente: también dos roles con el mismo nombre en el paquete y un rol que da de alta sin ver. El registro nombra paquete, rol y motivo. **Descartado: cargar el paquete sin ese rol.**
- **Sin la vista (Usuarios, Roles o Ajustes de acceso), sus rutas responden 403 `forbidden`**, sin ningún dato. **Descartado: 404 `not_found`, como los documentos.**

**Forma del catálogo y de los roles.**

```
GET /api/permissions
{ "core": ["core.users", "core.roles", "core.access_settings"],
  "packages": [ { "name": "itdesk", "label": "TI interno",
    "documents": [ { "key": "itdesk.ticket", "label": "Ticket",
        "read": "itdesk.ticket.read", "create": "itdesk.ticket.create" } ] } ] }

GET /api/roles
[ { "id", "name", "isActive", "isSystem", "origin",
    "permissions": [ { "key": "itdesk.ticket.read", "scope": "all" } ] } ]

POST  /api/roles       { "name", "permissions": [ { "key", "scope" } ] }
PATCH /api/roles/{id}  { "name"?, "permissions"?, "is_active"? }
```

- El alcance es `all` u `own` en los permisos de ver; siempre `all` en los demás.
- El administrador sale con todo el catálogo, en la lista de roles y en `permissions` del estado de sesión.
- `permissions` en un cambio reemplaza el conjunto completo; lo que no viene en el cambio no se toca. Los permisos de paquetes no cargados no se muestran y se conservan al guardar.
- El nombre del rol se recorta por los lados, como los demás nombres.
- Rechazos por campo (422 `validation`): `name` con `required`, `too_long` y `taken`; `permissions` con `unknown_permission`, `create_without_read` e `invalid_scope`. El rechazo trae en `values` las claves o los documentos que lo causan.
- Cambiar el rol de administrador: 409 `system_role`. Rol que no existe: 404 `not_found`.

### 15. Cuentas, ajuste de sesiones y registro: lo que faltaba decidir

Decidió DataDave-Dev el 2026-11-27, antes de empezar la sección 6 de tareas, respondiendo preguntas con opciones. En las cuatro eligió lo recomendado.

**Forma de las rutas.**

```
GET   /api/users
[ { "id", "username", "name", "isActive", "mustChangePassword", "isLocked",
    "roles": [ { "id", "name" } ] } ]

POST  /api/users        { "username", "name", "password", "roles": [ids] }
PATCH /api/users/{id}   { "roles"?: [ids], "is_active"?: bool, "unlock"?: true, "password"?: "temporal nueva" }

GET   /api/settings/access   { "allowMultipleSessions": true }
PATCH /api/settings/access   { "allow_multiple_sessions": false }
```

- La lista y cada cuenta traen solo sus roles activos. En un cambio, `roles` reemplaza los roles activos de la cuenta; la asignación a un rol desactivado no se muestra y se conserva, para que vuelva al reactivarlo.
- Lo que no viene en un cambio no se toca.
- Poner una contraseña temporal también quita el bloqueo por intentos fallidos.
- Rechazos por campo (422 `validation`): `username` y `name` como en el alta inicial, más `taken`; `password` con las reglas de contraseña; `roles` con `unknown_role` y en `values` los identificadores que no existen o están desactivados.
- Cambiar la cuenta propia: 409 `own_account`. Desactivar o quitar el rol al último administrador activo: 409 `last_administrator`. Cuenta que no existe: 404 `not_found`.

**Lo demás.**

- **La contraseña temporal cumple las mismas reglas que cualquier otra.** **Descartado: que baste con no estar vacía.**
- **Nada sobre la cuenta propia desde la ruta de usuarios:** ni roles ni baja (decisión 10), ni contraseña temporal ni desbloqueo. La contraseña propia se cambia solo por su ruta, que pide la actual. **Descartado: prohibir solo roles y baja.**
- **De una entrada fallida se registra el usuario solo si es una cuenta**, y siempre la dirección de quien llama; si no existe se escribe `unknown user`, sin el texto tecleado, que puede ser una contraseña puesta en el campo equivocado. **Descartado: registrar siempre lo tecleado** y **no registrar la dirección.**
- Los eventos llevan el prefijo `Access:` y dicen quién hizo qué y sobre quién; las entradas fallidas, los bloqueos y cada asignación del rol de administrador van como advertencia, lo demás como información.

### 16. Certificado y puerto: lo que faltaba decidir

Decidió DataDave-Dev el 2026-11-27, antes de empezar la sección 8 de tareas, respondiendo preguntas con opciones. En las cuatro eligió lo recomendado.

- **El certificado y su llave se guardan en un solo archivo PFX sin contraseña**, `osme-certificate.pfx`, en la carpeta de datos. Lo protegen los permisos del archivo. **Descartado: dos archivos PEM** y **PFX con una contraseña guardada junto a él.**
- **Permisos del archivo:** en Linux y Mac, lectura y escritura solo para el dueño (600); **en Windows, sin herencia y con acceso solo para la cuenta que ejecuta el servidor, SYSTEM y Administradores.** **Descartado: dejar en Windows lo que herede de la carpeta.**
- **El puerto de fábrica sigue siendo 5080**, ahora por HTTPS; sigue configurable con `Osme:Port`. **Descartado: 5443** y **443.**
- **La vigencia se revisa al arrancar y una vez al día**, y el certificado se cambia en caliente, sin reiniciar. **Descartado: revisarla solo al arrancar.**

### 17. Pantallas: lo que faltaba decidir

Decidió DataDave-Dev el 2026-11-27, antes de empezar la sección 9 de tareas, respondiendo preguntas con opciones. En las cuatro eligió lo recomendado.

- **La barra tiene dos grupos:** a la izquierda los documentos, como hasta ahora; a la derecha Usuarios, Roles y Ajustes de acceso (cada uno solo para quien tiene la vista), el nombre de la cuenta y Salir. **Descartado: un menú desplegable "Administración".**
- **Las reglas de contraseña son una lista fija bajo el campo; al guardar, las que el servidor rechaza quedan marcadas.** Las reglas se escriben una sola vez, en el servidor. **Descartado: una lista que se va marcando al escribir**, que las duplicaría en la interfaz.
- **La contraseña se escribe dos veces en las pantallas propias** (alta inicial y cambio de contraseña), y la interfaz avisa si no coinciden antes de enviar. **La temporal que se pone a otra cuenta se escribe una vez, en un campo visible.** **Descartado: nunca repetirla** y **repetirla siempre.**
- **Usuarios y roles son lista y pantalla de detalle**, como los documentos: `#/users`, `#/users/new`, `#/users/<id>`, `#/roles`, `#/roles/new`, `#/roles/<id>`. Desactivar pide confirmar en la misma pantalla. **Descartado: todo en la lista.**

### 18. La interfaz sigue el lenguaje visual "Institucional", con navegación lateral

Decidió DataDave-Dev el 2026-11-27, tras ver treinta direcciones dibujadas en las doce pantallas del módulo. Vale para todo el proyecto, así que la decisión vive en `documents/decisiones/0024-lenguaje-visual.md` y el detalle en `documents/arquitectura/interfaz.md`; aquí solo queda lo que cambia en este change.

- **Reemplaza de la decisión 17 la barra de dos grupos:** la navegación es una barra lateral con las opciones agrupadas por módulo, cada grupo plegable, y un buscador arriba que las filtra por nombre. El encabezado conserva el logo, la empresa, el nombre de la cuenta y Salir. **Descartado: riel angosto de módulos con panel de opciones** y **grupos fijos sin plegar ni buscador.**
- **Reemplaza de la decisión 17 el alta de cuenta como formulario:** el alta de una cuenta es un asistente de cuatro pasos (datos, roles, contraseña temporal, revisión). El servidor no cambia: la cuenta se crea con una sola llamada al terminar.
- Se mantienen de la decisión 17: lista y detalle en pantallas separadas, las reglas de contraseña como lista fija que el servidor marca, la contraseña escrita dos veces en las pantallas propias y una vez, visible, la temporal, y la confirmación antes de desactivar.
- **Public Sans va incluida en la aplicación**, servida por el propio servidor. **Descartado: fuentes del sistema.**
- **Solo tema claro;** el tema oscuro que traía la interfaz del change 0-1-1 se retira. **Descartado: derivar un tema oscuro ahora.**
- **Los logos de `brand/` pasan a la interfaz.**

### 19. Lo que la maqueta dejó sin decidir

Decidió DataDave-Dev el 2026-11-27, antes de empezar la sección 9 de tareas. El detalle y lo descartado están en `documents/arquitectura/interfaz.md`, sección 9; en dos eligió algo distinto de lo recomendado (logo y subtítulo del encabezado).

- El encabezado lleva el logo y el nombre del módulo donde se está; en pantallas del núcleo, el logo de OSME y ningún subtítulo.
- La barra lateral mide 260 px, se oculta con un botón, y el navegador recuerda grupos plegados y barra oculta.
- Las listas van planas; agrupar y filtrar queda para un change propio.
- Solo entran textos que vienen de las specs.
- Las variantes de logo para fondo oscuro se generan de los SVG de `brand/`.

**Logos de paquete.** Cada paquete puede traer `logo.svg` y `logo-dark.svg` junto a su ensamblado. El servidor:

```
GET /api/packages                       [ { name, version, label, hasLogo } ]
GET /api/packages/{nombre}/logo         logo.svg
GET /api/packages/{nombre}/logo-dark    logo-dark.svg
GET /api/meta                           [ { key, label, package } ]
```

- Las dos rutas de logo exigen sesión, responden `image/svg+xml` con una política de contenido que impide scripts, y 404 `not_found` cuando el paquete no está cargado o no trae el archivo.
- `GET /api/meta` gana el paquete de cada documento, que la interfaz necesita para agrupar la barra lateral.

### 20. El nombre de la persona va en tres partes

Decidió DataDave-Dev el 2026-11-27, con la interfaz ya construida y al ver el alta en el navegador. Reemplaza el campo único de nombre de las decisiones anteriores.

- **Tres columnas con nombres neutros:** `given_name`, `first_surname`, `second_surname` en `core.user_account`, en lugar de `display_name`. En pantalla dicen "Nombre", "Apellido paterno" y "Apellido materno"; ese texto vive en `messages.ts`. **Descartado: `paternal_surname` y `maternal_surname`**, que meten la convención de un país en el núcleo.
- **Nombre y apellido paterno obligatorios; apellido materno opcional**, guardado como `NULL` cuando no hay. Cada parte, hasta 100 caracteres (el límite que tenía el nombre completo). **Descartado: las tres obligatorias** y **solo el nombre obligatorio**.
- **El nombre completo se muestra como "Nombre Paterno Materno"** en el encabezado, la lista de usuarios (una sola columna) y los avisos. **Descartado: "Paterno Materno, Nombre"** y **tres columnas en la lista**.
- **Entra en este change:** la tabla nace aquí y no hay instalaciones; se cambia la definición sin migrar datos. Una base de desarrollo creada antes se vuelve a crear. **Descartado: un change nuevo con migración.**

Consecuencias en la API: `POST /api/setup` y `POST /api/users` reciben `given_name`, `first_surname` y `second_surname` en lugar de `name`, y rechazan cada parte por su nombre. Las respuestas siguen trayendo `name` con el nombre completo ya armado; las partes no se devuelven porque ninguna pantalla las edita (propuesta del agente, pendiente de autorizar: Open Questions 10).

### 21. La contraseña se evalúa mientras se escribe

Decidió DataDave-Dev el 2026-11-27, al probar el alta en el navegador. **Reemplaza de la decisión 17** el punto "las reglas de contraseña son una lista fija que el servidor marca al guardar", que había descartado justo esto, y lo que la decisión 18 mantenía de él.

- **Las reglas se evalúan en el navegador**, con una copia de las cinco reglas en la interfaz (`password-rules.ts`). El servidor sigue decidiendo al guardar. Las dos copias corren los mismos ejemplos (`src/web/src/password-rules.examples.json`, que leen `PasswordTests` y `password-rules.test.tsx`), así una no cambia sin la otra. **Descartado: una ruta del servidor que evalúe mientras se escribe**, que hace viajar la contraseña a medio escribir y se nota lenta.
- **Una regla se marca como cumplida en cuanto se cumple; las pendientes quedan neutras.** Solo se ponen rojas las que el servidor rechazó al guardar, y dejan de estarlo cuando lo escrito las cumple. **Descartado: cumplida o roja desde la primera tecla.**
- **Aplica a los cuatro campos de contraseña:** alta inicial, cambio de contraseña, temporal del asistente de cuenta nueva y temporal al editar una cuenta. **Descartado: solo las contraseñas propias.**
- **"Repetir contraseña" dice si coincide en cuanto tiene algo escrito;** vacío no dice nada hasta intentar guardar. **Descartado: señalarlo solo al guardar.**

### 22. La pantalla de carga

Decidió DataDave-Dev el 2026-11-28, al ver el arranque en el navegador: el texto "Cargando…" solo, sobre el fondo, no iba con el diseño.

- **Al arrancar, toda la pantalla va en petróleo** con el logo de OSME al centro, una barra delgada teal que avanza y "Cargando…" debajo. **Descartado: el encabezado de la entrada con la barra al centro** (lo recomendado por el agente) y **una silueta de la aplicación**.
- **Se muestra solo si la respuesta tarda más de 300 ms**, para que no parpadee. **Descartado: mostrarla siempre.**
- **Dentro de la aplicación, cada pantalla que espera sus datos usa la misma barra** con "Cargando…", en el área de contenido y con la misma espera. **Descartado: cambiar solo el arranque.**

Propuesta del agente, pendiente de autorizar: con la preferencia de movimiento reducido del sistema, la barra queda quieta.

### 23. La lista de Usuarios lleva una columna de acciones

Decidió DataDave-Dev el 2026-11-28, al ver la lista en el navegador.

- **Cada renglón ofrece cuatro acciones:** editar, contraseña temporal, desbloquear (solo en cuentas bloqueadas) y desactivar o reactivar según el estado.
- **Se ven como un botón "Editar" y un menú "Más"** con el resto. **Descartado: un botón con texto por acción** (lo recomendado por el agente) y **solo iconos**.
- **Lo que no necesita escribir nada actúa en la lista:** desbloquear y reactivar con un clic; desactivar pide confirmación en el mismo renglón. **Lo que necesita un formulario lleva a la pantalla de la cuenta:** editar, y contraseña temporal, que abre la cuenta con ese formulario ya abierto (`#/users/<id>/password`). Así se mantiene que la lista no mezcla registros con formularios (decisión 17). **Descartado: que todos los botones solo lleven a la cuenta.**
- **El renglón de la cuenta propia no ofrece botones:** dice "Tu cuenta". **Descartado: dejarle solo "Editar"** (lo recomendado por el agente).

Propuestas del agente, autorizadas el 2026-11-30 (decisión 29): el menú se cierra con Escape, al hacer clic fuera y al desplazar la página; un rechazo del servidor (por ejemplo, última cuenta de administrador) se dice sobre la lista; la confirmación en el renglón dice "¿Desactivar?".

### 24. Las pantallas sin sesión llevan el logo del módulo, la empresa y la licencia

Decidió DataDave-Dev el 2026-11-28, al ver la entrada en el navegador y elegir entre dos variantes dibujadas. El detalle y lo descartado están en la [decisión 0027](../../../documents/decisiones/0027-entrada-con-logo-de-modulo.md).

- **La mitad petróleo lleva el logo de TI interno, el nombre de la empresa y la licencia;** la entrada agrega un texto de bienvenida. **Descartado: encabezado petróleo con panel centrado.**
- **El formulario de la entrada va en un panel** y su contraseña se puede mostrar. El alta inicial y el cambio obligatorio de contraseña heredan la mitad petróleo, sin panel.
- **Reemplaza de la decisión 19** que las rutas de logo exijan sesión: `GET /api/packages/{nombre}/logo` y `/logo-dark` pasan la puerta sin sesión y antes del alta inicial. La puerta las reconoce por su forma exacta (cinco partes y un nombre de archivo de la lista fija); `GET /api/packages` sigue pidiendo sesión.
- **Reemplaza de la decisión 13** la forma del estado sin sesión: `{ "state": "signed_out", "company": { "name": "Acme" } }`, también en la respuesta de salir.
- **La interfaz pide el logo de `itdesk` por nombre** y, si la imagen no carga, muestra el de OSME, que va compilado.

Propuestas del agente, autorizadas el 2026-11-30 (decisión 29): las cuatro que lista la decisión 0027 (empresa en el cambio de contraseña, un solo texto para el control de la contraseña, texto alternativo del logo y candado junto a "Conexión cifrada").

### 25. La pantalla de carga, redibujada

Decidió DataDave-Dev el 2026-11-28, al ver en el navegador la pantalla de carga sin estilos (fondo gris, logo a tamaño completo y el texto suelto: las reglas de `.splash`, `.progress` y `.loading` nunca llegaron al repositorio) y elegir entre dos variantes dibujadas.

- **Variante "centrada":** toda la pantalla en petróleo y, al centro, el logo a 320 px, 40 px abajo una barra de 240 px por 3 px con un tramo turquesa que la recorre, y "Cargando…" en 14 px; al pie, centrada, la licencia. **Descartado: la composición de la mitad petróleo de la entrada** (logo arriba a la izquierda y "Cargando…" grande), que era lo recomendado por el agente, y **reparar sin redibujar.**
- **Reemplaza de la decisión 22 el logo:** va el de TI interno, igual que en la entrada, y el de OSME si el módulo no trae logo. **Descartado: dejar el de OSME.**
- **Dentro de la aplicación, la misma barra** centrada en el área de contenido, con el riel en la línea de renglón y el tramo en petróleo, y "Cargando…" debajo.
- La espera de 300 ms de la decisión 22 no cambia.

Propuestas del agente, autorizadas el 2026-11-30 (decisión 29): el tramo mide el 40 % de la barra y da una vuelta cada 1.4 s; con movimiento reducido queda quieto a media barra (lo que la decisión 22 ya dejaba propuesto); una prueba comprueba que la hoja de estilos trae las reglas de la carga, para que no vuelvan a faltar.

### 26. La prueba de navegador vacía la base de desarrollo

Decidió DataDave-Dev el 2026-11-28, al llegar a la tarea 10.1, respondiendo preguntas con opciones.

- **La prueba de navegador corre contra la base que nombra `OSME_DB` y la deja vacía antes de empezar.** Se pierde lo que haya en ella cada vez que corre `pnpm e2e`. **Descartado: una base y un servidor desechables en otro puerto**, que era lo recomendado por el agente.
- **La vacía un proyecto .NET pequeño con Npgsql** (`tests/Osme.E2E.Reset`), que borra la base y la crea de nuevo; Playwright lo corre y luego levanta el servidor. **Descartado: el paquete `pg` de npm** y **`docker compose exec`, solo en local.**
- **La prueba de navegador del change 0-1-1 (`ticket.spec.ts`) se adapta a entrar primero** como administrador. **Descartado: borrarla** y **dejarla como estaba.**
- **La captura de la advertencia del certificado la toma el agente con Chromium**, en español, y va en `documents/imagenes/advertencia-certificado.png`. **Descartado: que la tome el desarrollador** y **el README sin captura.**

Consecuencias, escritas por el agente: `pnpm e2e` ya no reutiliza un servidor que esté corriendo, porque su base no estaría vacía, así que exige el puerto 5080 libre; las pruebas de navegador corren una tras otra y en orden, porque la primera hace el alta inicial y las demás entran con el administrador que deja.

Propuestas del agente, autorizadas el 2026-11-30 (decisión 29): la herramienta se niega si el host de `OSME_DB` no es `localhost`, `127.0.0.1` o `::1`, o si la base se llama `postgres`; y lee `OSME_DB` solo del entorno, igual que el servidor. La revisión de código señaló que el nombre del host frena pero no prueba que la base sea de esta máquina (un puerto reenviado también responde como `localhost`); falta decidir si se exige además una señal explícita, y cuál.

### 27. Icono de la pestaña y maqueta

Decidió DataDave-Dev el 2026-11-28, respondiendo preguntas con opciones.

- **La pestaña del navegador lleva un icono de OSME**, hecho del logo de `brand/osme/` y servido por la propia instalación. **Descartado: sin icono por ahora** y **un icono que cambie con el módulo en pantalla.** Todavía no está construido: el agente lo muestra antes de darlo por bueno.
- **Las doce pantallas de la maqueta no se exportan al repositorio.** La guía de interfaz y las pantallas construidas son la referencia. **Descartado: exportarlas a `documents/imagenes/`.**

### 28. Correcciones tras las revisiones independientes

El 2026-11-28 un agente sin el contexto de quien construyó hizo la revisión de seguridad y otro la de código ([proceso de calidad](../../../documents/proceso/calidad.md)). Ninguna dejó hallazgos críticos ni altos. Los informes y lo que falta decidir están en `tasks.md`, sección 11.

DataDave-Dev no decidió hallazgo por hallazgo: dijo que se siguiera, y el agente aplicó lo que había recomendado. **Firmadas una por una por David De Leon (DataDave-Dev) el 2026-11-30 (decisión 29):**

- **Las sesiones se cierran en la misma transacción que quita el acceso** (desactivar, contraseña temporal, cambio de contraseña propia), y **la sesión de una entrada nace con la fila de la cuenta todavía bloqueada**. Antes iban después del `COMMIT`: un corte en ese hueco dejaba la cuenta cambiada con sus sesiones vivas, contra "Al desactivarla, el sistema SHALL terminar todas sus sesiones". De paso, con el ajuste de una sola sesión, dos entradas a la vez ya no dejan dos sesiones.
- **Los intentos de entrada sobre un mismo usuario van uno tras otro, exista la cuenta o no**, con un candado asesor por nombre de usuario. Antes solo hacían fila los de una cuenta real, y esa diferencia se podía medir: incumplía la decisión 9 ("responden igual, y tardan lo mismo").
- **Dos pruebas que faltaban**: abandonar a la mitad el alta de una cuenta, y que quien pide por `http://` no recibe datos.

### 29. Decisiones de cierre

Las tomó David De Leon (DataDave-Dev) el 2026-11-30, respondiendo preguntas con opciones, para cerrar el change en orden antes que los siguientes.

**Criterios de calidad (valen para todos los changes; se llevan a `documents/proceso/calidad.md`):**

- **Lint limpio es cero errores y cero advertencias.** Las siete `only-export-components` se corrigen moviendo funciones y constantes a archivos propios. **Descartado:** admitirlas como conocidas; apagar la regla.
- **Un escenario parcial también impide cerrar.** Se completan los 17 de este change (y los 3 del `0-2-3`). **Descartado:** dejarlos listados y aceptados; completar solo los de seguridad.

**Decisión 28:** firmadas, una por una, las tres correcciones: sesiones cerradas en la misma transacción, intentos de entrada en fila exista o no la cuenta, y las dos pruebas que faltaban.

**Propuestas del agente, autorizadas como están construidas** (marcadas una por una): los puntos 2 a 8 y 10 de "Open Questions"; las tres del pie de la decisión 23; las cuatro de la decisión 24 (las de la 0027); las tres de la decisión 25.

**Decisión 26:** autorizado lo construido y, además, la herramienta que vacía la base exige la variable `OSME_E2E_RESET=1`, que pone `pnpm e2e`; sin ella no borra nada. **Descartado:** dejarla solo con el freno por nombre de host; una base aparte para e2e; que el valor fuera el nombre de la base.

**Hallazgos de las revisiones: se corrigen todos antes de cerrar.** Ninguno queda aceptado como deuda.

| Hallazgo | Qué se hace | Valor decidido |
|---|---|---|
| Entrada sin límite (medio) | Tope por dirección de red y tope de hashes a la vez | 10 intentos por minuto por dirección (el siguiente recibe 429); 4 hashes a la vez. **Descartado:** solo el tope de 4; 5 por minuto y 2 a la vez |
| Cuerpos de 30 MB y descripción sin máximo (medio) | Tope al cuerpo de toda petición de la API y máximo a la descripción del ticket | 1 MB (responde 413) y 10 000 caracteres. **Descartado:** 256 KB y 5 000; 5 MB y 50 000 |
| Cabeceras de seguridad (bajo) | `Content-Security-Policy`, `nosniff` y `Referrer-Policy` en la interfaz; `no-store` en la API | **Autorizado por David De Leon (DataDave-Dev) el 2026-11-30, como está construido:** `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`; `X-Content-Type-Options: nosniff`; `Referrer-Policy: no-referrer`; `Cache-Control: no-store` en `/api`. **Descartado:** permitir imágenes `data:`; `Referrer-Policy: same-origin` |
| Saltos de línea en el nombre de un rol (bajo) | Se rechaza con `invalid_format` | — |
| Carácter nulo responde 500 (bajo) | Se rechaza con `invalid_format` | — |
| Contraseña sin tope al entrar y al dar la actual (bajo) | Más de 128 caracteres se rechaza sin calcular el hash, con la misma respuesta que una entrada equivocada y contando como intento fallido | 128, el mismo de `PasswordRules`. **Descartado:** no contar el fallo; tope de 1 024 |
| Doble clic que salta la revisión, alta de cuenta y alta inicial (bajo; medio M3 del `0-2-3`) | Al llegar a la revisión el cursor va al título y el botón que crea no responde durante medio segundo | 500 ms. **Descartado:** casilla "Revisé los datos"; solo el foco al título |
| Dirección con `%` mal codificado (bajo) | La interfaz no se queda en blanco | — |
| Contraseña sigue marcada inválida tras corregirla (bajo) | Se corrige en `forms.tsx` | — |
| Prueba del temporizador del certificado (bajo) | La prueba ejercita el temporizador | — |
| La prueba de navegador no asigna el rol a la medida (bajo) | Lo asigna | — |
| Prueba que solo comprueba Cancelar (bajo) | Comprueba el cambio de contraseña | — |

Los informativos y las notas de las dos revisiones no piden decisión (`calidad.md` la pide para medios y bajos) y siguen listados en `tasks.md`, 11.8 y 11.9.

### 30. Decisiones sobre la segunda ronda de revisiones

El 2026-11-30 dos agentes sin el contexto de quien construyó revisaron lo corregido por la decisión 29, uno la seguridad y otro el código. Ninguno dejó hallazgos críticos ni altos. Los informes están resumidos en `tasks.md`, tarea 12.13. Cada medio y bajo lo decidió David De Leon (DataDave-Dev) ese mismo día, respondiendo preguntas con opciones.

**Autorizado el contenido de las cabeceras** (pendiente de la decisión 29): la política de contenido, `nosniff`, `Referrer-Policy: no-referrer` y `no-store`, como están en la tabla de la decisión 29.

| Hallazgo | Qué se decidió | Descartado |
|---|---|---|
| El tope por dirección se evade con muchas direcciones IPv6, y la espera de turno de hash no tiene máximo (medio, seguridad) | Las direcciones IPv6 cuentan por su prefijo /64. Con 20 en espera de turno, la entrada y el cambio de contraseña propia responden 429 sin abrir conexión | /64 y máximo 50; solo /64; llevarlo al backlog |
| El 429 de la entrada no tiene texto propio (medio, código) | "Demasiados intentos. Espera un minuto y vuelve a intentarlo.", en la entrada y en el cambio de contraseña | Un texto que no diga cuánto esperar; dejar el texto genérico |
| Una contraseña de más de 128 caracteres deja medir qué usuarios existen (bajo, seguridad) | Los rechazos que no cambian nada (usuario inexistente, cuenta desactivada o en espera) terminan con un commit equivalente al de un intento que sí escribió. Se mantiene "sin calcular el hash" | Calcular el hash de relleno sobre los primeros 128 caracteres; aceptar el riesgo |
| Detrás de un proxy o un NAT uno solo deja a todos en 429 (bajo, seguridad) | Límite conocido, sin cambio de código; se decide en el `0-5-1`. Anotado en el backlog 0.1 | Aceptar el riesgo sin backlog |
| Quien espera turno de hash retiene conexión, transacción y candado (bajo, código) | Prueba de cancelación ahora; sacar el hash de la transacción va al backlog 0.1 | Sacarlo ya; solo la prueba, aceptando lo demás |
| Los comportamientos de la decisión 29 no tenían escenario (bajo, código) | Se agregan a las specs del change (17 escenarios) con su fila en `trazabilidad.md` | No agregarlos |
| La prueba que entra por la dirección de red revienta sin red (parte de un medio, código) | Falla diciendo por qué: necesita una interfaz de red activa | Saltarse con una dependencia nueva; usar la dirección local |
| Grupo que completa lo ya ordenado en la 29, sin valores nuevos | Se corrigen todos: el rechazo del carácter nulo ya no se salta con una marca de orden de bytes; el nombre de rol rechaza todo carácter de control y U+2028/U+2029; la pausa de la revisión usa un reloj que solo avanza y, mientras no se sabe que la revisión llegó, cuenta como demasiado pronto; en el alta de cuenta el foco va a un título de la revisión; la limpieza del contador por dirección corre como mucho una vez por minuto; tres pruebas frágiles; la prueba de navegador falla si la política bloquea algo | Corregir solo los dos de seguridad; decidir uno por uno |

Lo que escribió el agente al corregir, y lo que David De Leon (DataDave-Dev) respondió el 2026-11-30:

- **El alta de cuenta muestra en el paso de revisión el título "Revisa antes de crear"**, el mismo texto del alta inicial, para que el foco tenga un título al que ir. **Autorizado como está.** **Descartado:** otro texto; sin título visible, con el párrafo "Paso 4 de 4: Revisar".
- **La corrección que iguala los tiempos del rechazo no lleva prueba que mida tiempos**: las pruebas confirman que la respuesta y el conteo de fallos no cambiaron. **Se deja anotado así.** **Descartado:** una prueba que cronometre; una que compruebe el commit por las estadísticas de PostgreSQL. *Reemplazado por la decisión 31: la corrección no funcionaba y ahora lleva prueba.*
- **La redacción de los 20 escenarios agregados a las specs** (17, y 3 más tras la decisión 31). Los valores salen de las decisiones 29 a 31; las frases son del agente. **Autorizados por David De Leon (DataDave-Dev) el 2026-11-30, después de leerlos**, con un ajuste: la regla del rechazo dice lo que se comprueba, "una entrada rechazada SHALL esperar a quedar guardada exista la cuenta o no", y no promete tiempos idénticos. La política de contenido se describe con palabras y su texto literal queda en la decisión 29. El nombre de un rol rechaza todo carácter de control, tabulador incluido. **Descartado:** dejar la frase sobre el tiempo de respuesta; poner la política literal en la spec; quitar el escenario de la marca de orden de bytes; permitir el tabulador.

Los informativos y las notas de las dos revisiones no piden decisión y siguen listados en `tasks.md`, tarea 12.13.

### 31. Decisiones sobre la revisión de lo corregido en la 30

El 2026-11-30 un tercer agente, sin el contexto de quien construyó, revisó lo corregido por la decisión 30. Sin hallazgos críticos ni altos. Encontró que una corrección no funcionaba y que dos quedaban a medias. Cada punto lo decidió David De Leon (DataDave-Dev) ese mismo día, respondiendo preguntas con opciones. Donde chocan, **esta decisión reemplaza a la 30**.

| Hallazgo | Qué se decidió | Descartado |
|---|---|---|
| La igualación de tiempos del rechazo no funcionaba: el commit que escribió el agente no esperaba al disco, medido contra PostgreSQL (medio) | El rechazo sin cuenta, y el de cuenta desactivada o en espera, toma un bloqueo compartido de la fila de la empresa (`FOR KEY SHARE`), que sí hace esperar al commit sin modificar nada. Con una prueba que comprueba, sin cronometrar, que nada del rechazo queda sin volcar al disco. **Reemplaza** "se deja anotado sin prueba" de la 30 | La función `pg_logical_emit_message`, sin comprobar que un usuario sin privilegios pueda llamarla; quitar la corrección y aceptar el riesgo |
| El máximo de 20 en espera solo contaba a quien esperaba el turno de hash, no a quien ya tenía conexión y esperaba en otro lado (medio) | Se cuenta en la puerta: la entrada y el cambio de contraseña propia admiten 24 en curso a la vez (4 calculando y 20 en espera); la siguiente recibe 429 antes de abrir conexión. **Reemplaza** la cuenta dentro del hasher de la 30 | Dejarlo como estaba y llevarlo al backlog |
| Contar IPv6 por /64 deja a una máquina bloquear la entrada de toda su red local (medio) | Por /64 solo las direcciones públicas. Las de red local (de enlace local y privadas) cuentan una por una, como las IPv4. En la red local se puede rotar direcciones para evadir el tope de 10; el tope de 24 en curso acota ese daño. **Reemplaza** "/64 para toda IPv6" de la 30 | /64 en todas, documentado; dirección completa siempre |
| Cinco bajos sin valores | Se corrigen los cinco: quien recibe 429 por la espera llena no gasta un intento; la prueba de la limpieza del contador ahora distingue limpiar de no limpiar; todas las pruebas de navegador fallan si la política de contenido bloquea algo; prueba del texto de "demasiados intentos" en el cambio de contraseña; el caso de la prueba de la marca de orden de bytes que no probaba nada se cambió por uno que sí | Corregir solo el primero; llevarlos al backlog |

Por esta decisión las specs ganaron tres escenarios más (20 agregados en total el 2026-11-30) y cambió la redacción de dos.

### 32. El hallazgo alto de la tercera revisión, y lo que vino con él

El 2026-11-30 un cuarto agente, sin el contexto de quien construyó, revisó lo corregido por la decisión 31. Encontró **un hallazgo alto**, reproducido: el lugar en la fila de 24 se tomaba antes de leer el cuerpo, así que una sola máquina sin sesión, con 24 entradas de cuerpo a cuentagotas, dejaba a todos sin poder entrar ni cambiar su contraseña. Un alto impide cerrar ([calidad](../../../documents/proceso/calidad.md)): se corrigió. **El lugar, y el intento de la dirección, se toman cuando el cuerpo ya llegó completo.** Antes de leer nada solo se rechaza a la dirección que ya no tiene intentos.

Lo demás lo decidió David De Leon (DataDave-Dev) ese mismo día, respondiendo preguntas con opciones:

| Punto | Qué se decidió | Descartado |
|---|---|---|
| Tope de cuerpo propio para entrar y cambiar contraseña | Sin tope aparte: siguen con el general de 1 MB | 4 KB en esas dos rutas |
| Con unas 1 100 direcciones o prefijos IPv6 públicos se pueden mantener llenos los 24 lugares (medio; cálculo, sin ejecutar) | Límite conocido, sin cambio de código; al backlog 0.1, para cuando el servidor se exponga fuera de la red local | Contar también por bloque /48; aceptar el riesgo sin backlog |
| Cuatro bajos sin valores | Se corrigen: el comentario dice que sin empresa el rechazo no espera (por la API no ocurre); la prueba de la espera al disco cubre también cuenta desactivada y en espera, y dice que depende de que nada más escriba en el servidor de base; el lugar se devuelve antes de escribir un rechazo; el comentario del tope dice qué cubre y qué no | Corregir solo dos; llevarlos al backlog |
| Los rechazos 429 no dejan nada en el registro | Al backlog 0.1: hacerlo bien pide decidir cada cuánto se escribe | Una línea por minuto; no registrar |

Las specs ganaron un escenario ("Peticiones que no terminan de llegar") y la regla "una petición SHALL ocupar su lugar solo cuando ha llegado completa"; la redacción es del agente. **Autorizados como están por David De Leon (DataDave-Dev) el 2026-11-30.** **Descartado:** quitar el escenario; otra frase.

**Verificación.** Un quinto agente, sin el contexto de quien construyó, verificó esta corrección ese mismo día: reprodujo el hallazgo con el código anterior y ya no ocurre con el corregido, en memoria y con el servidor real; **el alto queda cerrado, sin críticos ni altos nuevos.** Lo que dejó, decidido por David De Leon (DataDave-Dev) respondiendo preguntas con opciones:

| Punto | Qué se decidió | Descartado |
|---|---|---|
| 300 conexiones sin sesión con casi 1 MB de cuerpo a medias suben la memoria del servidor de 89 MB a unos 570 MB (medio; no lo introduce este change, pero la fila ya no lo acota) | Límite conocido, sin cambio de código; al backlog 0.1 | Tope de 16 KB para peticiones sin sesión; máximo de conexiones en el servidor |
| Si contar el intento lanzara un error, el lugar no se devolvería (bajo; no se pudo provocar) | Se corrige: el conteo va dentro del bloque que devuelve el lugar. Sin otra ronda de revisión | Llevarlo al backlog |
| Un cuerpo cortado o lento se registra como error no controlado, con traza (bajo; ya pasaba) | Al backlog 0.1 | Corregirlo ahora |
| La prueba del hallazgo alto depende de una espera fija de medio segundo: nunca falla en falso, pero podría pasar sin probar en una máquina muy lenta (bajo) | Al backlog 0.1 | Corregirla ahora |

Las notas de esa verificación no piden decisión: una petición rechazada cuenta un instante en la fila; el 429 no dice cuánto esperar con `Retry-After`; y quien conoce un usuario puede dejarlo fuera con cinco fallos cada quince minutos, que sale de la decisión 9.

### 33. La comprobación en navegador y lo que salió de ella

El 2026-11-30 David De Leon (DataDave-Dev) encargó al agente la comprobación manual (criterio 6) con el navegador Chrome de su máquina, y decidió, respondiendo preguntas con opciones, cómo se cubre cada tarea:

| Punto | Qué se decidió | Descartado |
|---|---|---|
| Tarea 10.2, alta inicial desde otro equipo o celular | Se acepta la prueba automática: `ListeningServerTests` arranca el servidor de verdad y entra por la dirección de red de la máquina, más lo que el agente vio en Chrome por esa dirección (la pantalla de alta inicial). **Ningún segundo aparato lo comprobó**, y el agente no escribió la contraseña ni el código por esa dirección | Que el desarrollador lo hiciera desde su celular |
| Tarea 10.3, seguir el README en limpio | La hace el agente en una copia limpia de la rama | Que la hiciera el desarrollador; aceptar que los comandos ya habían funcionado sobre el árbol de trabajo |
| Defecto encontrado en el recorrido: al salir, la dirección de la pantalla anterior se quedaba, y la siguiente cuenta que entraba caía en "No se encontró lo que buscas" | Se corrige ahora: al salir la dirección vuelve al inicio | Llevarlo al backlog |
| El icono de la pestaña (decisión 27) nunca se construyó ni tenía tarea; el navegador recibe un 404 al pedirlo | Se mueve al change `0-2-5` (su tarea 5.6 y su decisión 9): el `0-2-1` cierra sin icono | Construirlo ahora |

La corrección del defecto (`App.tsx`, una prueba de componente nueva) no pasó por una revisión independiente.

**Cierre.** David De Leon (DataDave-Dev) firmó el cierre del change el 2026-11-30, con las salvedades escritas en `tasks.md`, tarea 11.10. **Descartado:** esperar a hacer él una comprobación más; pedir antes otra revisión independiente de los dos cambios chicos sin revisar.

## Risks / Trade-offs

- **Sin sesión se sabe el nombre de la empresa y qué módulos tienen logo** (decisión 24). → Decisión de DataDave-Dev. No se entrega ningún otro dato; la lista de paquetes y todo lo demás siguen detrás de la sesión.

- **La vista Usuarios permite nombrar administradores** (decisión 10). → Decisión de DataDave-Dev. La pantalla de roles lo dice junto a esa casilla, y cada asignación del rol de administrador va al registro.
- **La vista Roles permite ampliar un rol que uno mismo tiene.** → Misma naturaleza que el anterior; queda en el registro.
- **El código de instalación viaja a quien lo lee en el registro.** → Solo sirve mientras no hay empresa, cambia en cada arranque y se agota a los 5 fallos.
- **La advertencia del certificado enseña a "continuar de todas formas".** → README con captura; se quita en `c0-5-1`.
- **Argon2id trae una dependencia nueva al núcleo, con binario nativo** por sistema operativo. → La publicación autocontenida lo empaqueta; lo comprueba el change del instalador (`c0-5-1`) en Windows.
- **Las pruebas existentes de la API dejan de pasar** porque toda ruta exige sesión. → `TestSupport` gana un cliente que hace el alta inicial y entra.
- **El permiso se resuelve en un solo punto:** si falla, falla para todo. → Una prueba de integración por cada fila de la tabla de la decisión 8, y revisión de seguridad antes de archivar.
- **La interfaz existente se rehace** con el lenguaje visual nuevo, pruebas de componente incluidas. → La sección 9 de tareas empieza por la base visual y el marco, antes de las pantallas.
- **El change pasa de un sprint.** → Decidido llevarlo completo en `0-2-1`; conserva su clave. **Descartado: partir la edición de roles a un `0-2-2`.**

## Migration Plan

1. Al arrancar, el núcleo crea sus tablas en `core` si no existen, antes de cargar paquetes.
2. El generador de estructura agrega las llaves foráneas que falten en las tablas de los paquetes.
3. Una base del change anterior arranca sin empresa: pide el alta inicial y sus tickets quedan sin autor.
4. Actualizar `base-de-datos.md` sección 12 para quitar la nota de "quedan sin llave foránea hasta el change 0-2-1".

Vuelta atrás: el código anterior ignora el esquema `core` y las llaves foráneas nuevas no le estorban.

## Open Questions

Las ocho que había al empezar se resolvieron el 2026-11-27 (decisiones 1, 2, 3, 4, 5, 6 y 12), y siete de las ocho que nacieron con el lenguaje visual también (decisión 19). La que quedaba se resolvió el 2026-11-28 (decisión 27): las doce pantallas de la maqueta no se exportan al repositorio. No queda ninguna pregunta abierta de las del principio.

Al construir la interfaz (sección 9, 2026-11-27) el agente escribió lo siguiente sin que un desarrollador lo decidiera. Está hecho y probado. **Los puntos 2 a 8 y 10 los autorizó David De Leon (DataDave-Dev) el 2026-11-30, como están (decisión 29):**

2. **Ruta `GET /api/users/roles`.** Entrega id y nombre de los roles activos a quien tiene la vista Usuarios, para poder asignarlos sin tener la vista Roles. No entrega permisos. Alternativa: exigir también la vista Roles para asignar.
3. **`company.name` en el estado de sesión**, para el encabezado y las migas de pan.
4. **El nombre de la cuenta en el encabezado lleva a `#/password`**, como entrada al cambio voluntario de contraseña.
5. **Logos de OSME copiados a `src/web/src/brand/`** (duplican `brand/osme/`), porque la interfaz los empaqueta.
6. **Redacción de los textos de apoyo** en `messages.ts`: lo que hace cada acción (desactivar, contraseña temporal, desbloquear, reactivar), los avisos del asistente de alta, la ayuda del código de instalación y la de la entrada, el nombre del grupo "Acceso" y las etiquetas sobre el título. Describen comportamiento de las specs, pero la redacción es del agente y no se cotejó frase por frase contra ellas.
7. **Dos eventos más en el registro** (alta inicial; contraseña actual incorrecta al cambiarla) y **`unlock: false` aceptado sin efecto** en `PATCH /api/users/{id}`.
8. **En pantallas angostas (menos de 820 px) la barra lateral pasa arriba a todo el ancho.**
9. ~~La pestaña del navegador no tiene icono.~~ **Decidido el 2026-11-28 (decisión 27):** lleva un icono de OSME. Falta construirlo.
10. **Las respuestas de la API traen el nombre completo armado (`name`) y no sus tres partes.** Y el campo opcional lleva "(opcional)" junto a su etiqueta, texto que no viene de las specs.
