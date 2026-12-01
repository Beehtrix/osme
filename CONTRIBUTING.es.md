# Guía para contribuir a OSME

[English](CONTRIBUTING.md)

Gracias por querer ayudar. OSME lo mantiene hoy una sola persona, [@DataDave-Dev](https://github.com/DataDave-Dev), que revisa todos los aportes. No se promete plazo de respuesta.

Al participar aceptas el [código de conducta](CODE_OF_CONDUCT.es.md).

## Formas de ayudar

- **Código** (.NET, React): issues con [`good first issue`](https://github.com/DataDave-Dev/osme/labels/good%20first%20issue) y [`help wanted`](https://github.com/DataDave-Dev/osme/labels/help%20wanted).
- **Traducción y documentación**: la documentación está en español y falta en inglés. Issues con [`documentation`](https://github.com/DataDave-Dev/osme/labels/documentation).
- **Conocimiento de negocio**: cuenta en [Discusiones](https://github.com/DataDave-Dev/osme/discussions) cómo se lleva en tu empresa la contabilidad, el almacén, las compras o el área de sistemas. No hace falta programar.
- **Módulos y localizaciones de país**: todavía no se puede construir un módulo externo, porque la interfaz pública para extensiones aún no existe. Apúntate en [Discusiones](https://github.com/DataDave-Dev/osme/discussions) para decir qué necesitas.
- **Errores**: abre un issue con la plantilla de error. Las vulnerabilidades no van en issues: ver [SECURITY.md](SECURITY.md).

## Dos carriles

### Carril 1: aportes chicos

Corrección de un error, documentación, traducción, o un issue marcado `good first issue`.

1. Comenta en el issue que lo tomas, para que nadie lo duplique. Si no hay issue, ábrelo primero.
2. Haz un fork y una rama.
3. Manda el pull request con la plantilla llena.

### Carril 2: funcionalidad nueva

Todo comportamiento nuevo del sistema pasa por un *change* de OpenSpec: una rebanada que funciona de punta a punta, con sus historias, criterios de aceptación y tareas. El proceso está en [documents/proceso/openspec.md](documents/proceso/openspec.md).

1. Abre un issue con la plantilla de propuesta, o una discusión, **antes de escribir código**.
2. Si la propuesta entra, el mantenedor asigna la clave del change y te guía con sus artefactos.
3. El trabajo se construye contra ese change.

Un pull request de funcionalidad nueva que llega sin haber pasado por aquí no se revisa hasta que tenga su change.

## Antes de escribir código

- Levanta el entorno y corre las pruebas: pasos en el [README](README.es.md#levantar-el-entorno).
- Lee la [arquitectura](documents/arquitectura/arquitectura.md) y las [decisiones](documents/decisiones/README.md). Una decisión tomada no se reabre en un pull request; si crees que hay que cambiarla, abre una discusión.
- Las reglas del proyecto están en [AGENTS.md](AGENTS.md), sección "Reglas del proyecto". Las principales:
  - Código en inglés. Ningún texto visible al usuario va fijo en el código.
  - Ningún módulo usa tablas ni código interno de otro paquete: solo servicios públicos y eventos.
  - Las tablas siguen [las convenciones de base de datos](documents/arquitectura/base-de-datos.md).
  - Nada específico de un país en el núcleo ni en módulos genéricos.
  - Pruebas primero, y contra PostgreSQL real para todo lo que toque la base.
  - SQL siempre con parámetros; sin secretos en el código; todo lo que entra por la API se valida.
  - En la interfaz, solo `pnpm`.

## Pull requests

- Un pull request, un asunto.
- Deben pasar la compilación y todas las pruebas (`dotnet test`, `pnpm --dir src/web test`, `pnpm --dir src/web e2e`). La integración continua las corre de nuevo.
- Mensajes de commit: `<tipo>: <descripción>`, con tipo `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf` o `ci`.
- La documentación se escribe primero en español y se traduce al inglés. Cuando un documento se traduce, el inglés toma el nombre sin sufijo (`arquitectura.md`) y el español pasa a `.es.md` en el mismo pull request ([decisión 0038](documents/decisiones/0038-ingles-primero-en-github.md)).

## Aportes hechos con IA

Se aceptan. Quien manda el pull request responde por él: lo entendió, lo probó y puede explicarlo en la revisión. Si trabajas con agentes de IA, [AGENTS.md](AGENTS.md) tiene las instrucciones que deben seguir en este repositorio.

## Licencia de los aportes

OSME se publica bajo `LGPL-3.0-or-later`. Al mandar un aporte aceptas que se publique bajo esa misma licencia. No se pide firmar ningún acuerdo adicional.
