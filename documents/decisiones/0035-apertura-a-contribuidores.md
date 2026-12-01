# 0035 — Apertura a contribuidores: cara pública del repositorio y reglas para aportar

Fecha: 2026-11-30 · Estado: decidido; "Idioma de la cara pública" lo reemplaza [0038](0038-ingles-primero-en-github.md), que pone el inglés primero · Decidió: DataDave-Dev · Relacionado: [0011](0011-comunidad-e-idiomas.md), [0010](0010-licencia-lgpl.md), [0036](0036-servidor-de-discord.md), [guía para contribuir](../../CONTRIBUTING.es.md)

## Decisión

El repositorio se prepara para recibir contribuidores externos. Todo lo siguiente lo decidió DataDave-Dev el 2026-11-30.

**A quién se busca.** Cuatro perfiles a la vez: desarrolladores .NET y React, traductores y gente de documentación, gente de ERP y de negocio, y autores de módulos y de localizaciones de país.

**Idioma de la cara pública.** Español e inglés. El archivo sin sufijo va en español y su par en inglés lleva `.en.md` (`README.md` y `README.en.md`, igual `CONTRIBUTING` y `CODE_OF_CONDUCT`). `SECURITY.md` y las plantillas de issue y de pull request llevan los dos idiomas en el mismo archivo. La traducción al inglés de `documents/` sigue el mismo patrón: el archivo en inglés vive junto al original con `.en.md` (`arquitectura.md` y `arquitectura.en.md`).

**Dos carriles para aportar.**
- Aportes chicos (corrección de un error, documentación, traducción, issue marcado `good first issue`): pull request normal con revisión.
- Funcionalidad nueva: pasa por un change de OpenSpec, guiado por el mantenedor, que asigna la clave.

**Código de conducta.** Contributor Covenant 2.1, en español e inglés. Los reportes de conducta llegan por mensaje privado a DataDave-Dev, por los medios de contacto de su perfil de GitHub.

**Seguridad.** Las vulnerabilidades se reportan por el reporte privado de vulnerabilidades de GitHub. No se publica ningún correo.

**Derechos sobre los aportes.** Nada extra: el aporte entra bajo `LGPL-3.0-or-later` por el hecho de mandarlo. Sin DCO y sin CLA.

**Aportes hechos con IA.** Permitidos; quien manda el pull request responde por él. No se exige declararlo. Quien use agentes los apunta a `AGENTS.md`.

**Revisión.** Revisa solo DataDave-Dev. No se promete plazo de respuesta.

**Módulos y localizaciones.** Se dice con claridad que todavía no se puede construir un módulo externo. Los interesados se juntan en discusiones fijas, no en issues por país.

**README de portada.** Lleva el logo de OSME, insignias (integración continua, licencia, discusiones), estado, sección "Cómo ayudar" con una puerta por perfil, y la hoja de ruta resumida. Lleva además una sección de módulos con el logo de cada módulo, que se actualiza conforme se implementa cada uno; empieza con IT Desk.

**Ajustes del repositorio en GitHub.** Discussions encendido. Wiki apagada. Reporte privado de vulnerabilidades encendido. Topics: `erp`, `open-source`, `modular`, `dotnet`, `csharp`, `react`, `typescript`, `postgresql`.

**Issues para gente nueva.** Salen de tres fuentes: traducción al inglés de `documents/` (un issue por documento), tareas chicas de código que el mantenedor aprueba antes de abrirse, y peticiones de opinión de negocio.

## Por qué

- La [0011](0011-comunidad-e-idiomas.md) ya pide comunidad abierta con guías de contribución y reglas claras desde el día 1; faltaba escribirlas.
- Dos carriles: exigir el proceso completo a quien corrige una errata deja fuera a casi todos; soltar la funcionalidad nueva sin change rompe la forma de trabajo.
- Sin acuerdo que firmar: menos fricción, y coherente con que no hay edición de pago.
- Decir "todavía no" a los autores de módulos evita prometer lo que la fase 0 aún no entrega.

## Alternativas descartadas

- **Solo español** o **solo inglés** en la cara pública: lo primero limita el alcance; lo segundo choca con `documents/`, que está en español.
- **Proceso completo para todos** y **externos solo con issues y discusión**: barrera muy alta o ningún contribuidor de código.
- **DCO** y **CLA**: fricción que hoy no compra nada.
- **Exigir que se declare el uso de IA** y **no decir nada del tema**.
- **Correo del proyecto** como canal de reportes.
- **Issues "se busca" por país**: quedarían abiertos meses sin poder trabajarse.
- **Carpeta espejo `documents/en/`** para la documentación en inglés: el espejo se queda atrás sin que se note.
- **Texto propio** de código de conducta, o ninguno.
- **Plazo orientativo de respuesta**.

## Pendientes

- **Wiki.** Queda apagada. Evaluar más adelante si se usa para documentar, además de `documents/`.
- **Captura de pantalla en el README.** Decidida, pero se agrega cuando se integren los changes 0-2-x, que cambian la interfaz.
