# 0036 — Servidor de Discord de la comunidad

Fecha: 2026-11-30 · Estado: decidido · Decidió: DataDave-Dev · Relacionado: [0035](0035-apertura-a-contribuidores.md), [0011](0011-comunidad-e-idiomas.md)

## Decisión

OSME tiene un servidor de Discord para la comunidad. Todo lo siguiente lo decidió DataDave-Dev el 2026-11-30. Amplía la [0035](0035-apertura-a-contribuidores.md): no cambia nada de lo que esa decisión fija.

**Para qué sirve.** Conversación, dudas y avisos. No sustituye a GitHub: los errores y las propuestas van en un issue o en una discusión, y las vulnerabilidades se reportan por el reporte privado de GitHub, nunca en Discord.

**Entrada.** Invitación permanente, sin límite de usos y sin rol asignado: `https://discord.gg/RMKhNJr2CF`. Quien entra queda solo con `@everyone`. El servidor está en modo Comunidad de Discord, que exige correo verificado para escribir.

**Insignia en el README.** `README.md` y `README.en.md` llevan una insignia de Discord junto a las que fija la 0035. Es estática: no consulta el servidor.

**Idioma.** Los textos fijos (reglas, bienvenida, temas de canal, guía del foro) van en español y en inglés, español primero. En el chat se escribe en cualquiera de los dos. El idioma principal del servidor en Discord es español.

**Canales.**

| Categoría | Canal | Quién escribe |
|---|---|---|
| INFORMACIÓN | `anuncios`, `reglas` | Rol Mantenedor |
| COMUNIDAD | `soporte` (foro), `general`, `presentaciones`, `ideas`, voz `General` | Todos |
| DESARROLLO | `desarrollo` | Todos |
| DESARROLLO | `github` | Rol Mantenedor y el webhook de GitHub |
| STAFF (privada) | `moderación` | Rol Mantenedor |

Los nombres de canal llevan un emoji delante. `reglas` es el canal oficial de normas de Discord, y `moderación` recibe los avisos de seguridad de Discord.

**Reglas.** Un resumen de siete reglas propio del servidor, con el [código de conducta](../../CODE_OF_CONDUCT.es.md) del repositorio como norma que manda. Los reportes de conducta llegan por mensaje privado a DataDave-Dev, igual que en la 0035.

**Foro de soporte.** Cinco etiquetas: Pregunta, Error, Instalación, Sugerencia y Resuelto. Cualquiera puede aplicar cualquiera. Un error confirmado se pasa a un issue en GitHub.

**Roles.** Mantenedor y Contribuidor. Mantenedor puede escribir en `anuncios`, `reglas` y `github`, y ve `moderación`; no tiene permisos de moderación ni de administración. Contribuidor se asigna a mano cuando a alguien le fusionan su primer pull request, sea de código, de documentación o de traducción. No hay rol para el resto de los miembros: les basta `@everyone`.

**Avisos de GitHub.** Un webhook publica en `github` los pushes, pull requests, issues y releases de `DataDave-Dev/osme`. No publica comentarios, resultados de integración continua ni estrellas. La dirección del webhook es un secreto y no se escribe en el repositorio.

**Moderación automática.** AutoMod de Discord bloquea el spam sospechoso y las menciones masivas. Las notificaciones por defecto son solo menciones.

**Imagen.** El icono del servidor y los banners de canal salen del logo oficial, sobre el petróleo de la marca y con la tipografía de la interfaz. Viven en `brand/discord/`.

## Por qué

- La [0011](0011-comunidad-e-idiomas.md) pide comunidad abierta desde el día 1; faltaba un sitio para conversar en vivo, que GitHub no da.
- Español e inglés, por lo mismo que en la 0035: es la cara pública del proyecto.
- Sin rol al entrar: un rol que tiene todo el mundo no distingue a nadie, y en Discord los miembros con rol quedan exentos del correo verificado.
- Soporte como foro: cada duda queda en su hilo, con título y etiqueta, y se puede buscar.
- Insignia estática: no depende de que el servidor exponga su widget.

## Alternativas descartadas

- **Solo español** o **solo inglés** en los textos fijos.
- **Código de conducta pegado entero** en `reglas`, o solo el enlace.
- **Soporte como canal de texto.**
- **Un rol Comunidad** para todos los miembros, asignado con la invitación o a quien se presente.
- **Dar Contribuidor por cualquier aporte aceptado**, sin pull request: el criterio quedaría caso por caso.
- **Dar a Mantenedor permisos de moderación** o de administrador.
- **Publicar en `github` también comentarios, integración continua y estrellas.**
- **Avisos de seguridad de Discord en un canal público.**

## Pendientes

- **Moderación.** Hoy modera solo DataDave-Dev. Decidir qué permisos se dan cuando haya un segundo mantenedor.
