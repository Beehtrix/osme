# 0038 — Inglés primero en la cara pública de GitHub

Fecha: 2026-12-01 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Reemplaza en parte a: [0035 apertura a contribuidores](0035-apertura-a-contribuidores.md) ("Idioma de la cara pública") y a [0037 releases](0037-releases.md) ("Notas", solo el idioma de cada archivo y el orden) · Relacionado: [0011](0011-comunidad-e-idiomas.md), [0036](0036-servidor-de-discord.md)

## Decisión

Todo lo siguiente lo decidió David De Leon (DataDave-Dev) el 2026-12-01, respondiendo preguntas con opciones. Siguen los dos idiomas de la [0011](0011-comunidad-e-idiomas.md); cambia cuál va primero.

**Archivo sin sufijo en inglés.** En la cara pública, el archivo sin sufijo va en inglés y su par en español lleva `.es.md`: `README.md` y `README.es.md`, igual `CONTRIBUTING` y `CODE_OF_CONDUCT`. El sufijo `.en.md` deja de usarse.

**Archivos con los dos idiomas.** `SECURITY.md` y las plantillas de issue y de pull request llevan el inglés primero y el español después.

**Notas de release.** `CHANGELOG.md` va en inglés y `CHANGELOG.es.md` en español. El Release de GitHub lleva los dos idiomas, inglés primero.

**`documents/`, archivo por archivo.** Hoy no se renombra nada. Cuando un documento se traduce, en ese mismo pull request el inglés toma el nombre sin sufijo (`arquitectura.md`) y el español pasa a `arquitectura.es.md`.

**Enlaces dentro de `documents/`.** Decidido el 2026-12-01, después de integrar lo anterior. Cada idioma enlaza al suyo: el documento en inglés deja los enlaces como están (`otro.md`); el `.es.md` apunta a `otro.es.md` si ya existe y a `otro.md` si no. El pull request que traduce un documento corrige también los enlaces de los demás `.es.md` que apuntaban a él.

**Enlace para cambiar de idioma.** Decidido el 2026-12-01. Bajo el título, cada archivo de un par lleva un enlace al otro idioma: `[Español](arquitectura.es.md)` en el inglés y `[English](arquitectura.md)` en el español. Es lo único que la traducción agrega al original.

**El original sigue en español.** Lo nuevo en `documents/` y en OpenSpec (proposal, design, specs, tasks) se escribe primero en español, que es la fuente de verdad; el inglés es traducción aunque lleve el nombre sin sufijo. La regla de idioma de `AGENTS.md` no cambia.

**Descripción del repositorio.** El "About" de GitHub va solo en inglés.

**Issues y pull requests del mantenedor.** Los nuevos se escriben en inglés. Los que ya existen no se traducen. Quien contribuye escribe en cualquiera de los dos idiomas.

## Por qué

- La mayoría de quien llega por GitHub lee inglés, y GitHub muestra en la portada el `README.md`.
- El original en español deja a quien decide y firma hacerlo en su idioma.
- Archivo por archivo en `documents/`: los issues de traducción siguen sirviendo a la gente nueva y no hay un cambio enorme que revisar de un golpe.

## Alternativas descartadas

- **Un solo README bilingüe**, y **español principal con un resumen en inglés arriba**.
- **Descripción en los dos idiomas**, o dejarla en español.
- **Traducir los issues existentes**, **título en inglés con cuerpo bilingüe**, y seguir en español.
- **Traducir todo `documents/` ahora**, y **renombrar ahora y traducir después**.
- **`documents/` nuevo en inglés con OpenSpec en español**, y **todo lo nuevo en inglés**.
- **Todos los enlaces al nombre sin sufijo**: quien lee un `.es.md` caería en inglés al seguir un enlace.
- **Sin enlace para cambiar de idioma** en los documentos traducidos.

## Consecuencias

- La insignia de Discord de la [0036](0036-servidor-de-discord.md) va en `README.md` y `README.es.md`.
- Los issues "Traducir al inglés: …" cambian su instrucción: el inglés queda en el archivo sin sufijo y el español pasa a `.es.md`.
- `documents/proceso/releases.md` nombra `CHANGELOG.md` y `CHANGELOG.es.md`.

## Pendientes

Sin decidir:

- **Nombres de carpetas y archivos de `documents/`** (`arquitectura/`, `decisiones/`), que están en español.
- **Servidor de Discord.** La [0036](0036-servidor-de-discord.md) pone el español primero en los textos fijos y como idioma principal del servidor.
