<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/osme/osme-logo-dark.svg">
    <img src="brand/osme/osme-logo.svg" alt="OSME" width="360">
  </picture>
</p>

<p align="center">
  <strong>Open Source Modular Enterprise</strong> — ERP de código abierto, completo y modular.
</p>

<p align="center">
  <a href="https://github.com/DataDave-Dev/osme/actions/workflows/ci.yml"><img src="https://github.com/DataDave-Dev/osme/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-LGPL--3.0--or--later-blue" alt="Licencia: LGPL-3.0-or-later"></a>
  <a href="https://github.com/DataDave-Dev/osme/discussions"><img src="https://img.shields.io/github/discussions/DataDave-Dev/osme?label=discusiones" alt="Discusiones"></a>
  <a href="https://discord.gg/RMKhNJr2CF"><img src="https://img.shields.io/badge/discord-OSME-5865F2?logo=discord&logoColor=white" alt="Discord"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · Español
</p>

- **Módulos aparte.** Cada módulo se instala por separado y funciona solo, incluso junto a otro ERP que la empresa ya tenga.
- **El sistema se adapta a la empresa**, no al revés: configuración desde pantalla para lo común y extensiones instalables para lo demás.
- **Sin edición de pago.** Todos los módulos oficiales son libres y completos.

## Estado

En construcción. Corren las dos primeras rebanadas de punta a punta: el servidor carga el módulo de TI interno y se puede levantar un ticket desde el navegador (change `0-1-1`), y se entra con usuario y contraseña, con cuentas, roles y permisos por módulo (change `0-2-1`). El servidor atiende a toda la red local, solo por conexión cifrada (HTTPS).

Todavía no hay versión instalable.

## Módulos

Cada módulo tiene su propio logo. Esta lista crece conforme se construyen.

| | Módulo | Qué hace | Estado |
|---|---|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="brand/itdesk/osme-it-desk-logo-dark.svg"><img src="brand/itdesk/osme-it-desk-logo.svg" alt="OSME IT Desk" width="160"></picture> | **IT Desk** (TI interno) | Tickets de sistemas e inventario de equipos | En construcción |

## Cómo ayudar

OSME es un proyecto de comunidad abierta. Hay cuatro puertas, según lo que sepas hacer:

| Si eres… | Por dónde entrar |
|---|---|
| **Dev .NET o React** | Issues con [`good first issue`](https://github.com/DataDave-Dev/osme/labels/good%20first%20issue) y [`help wanted`](https://github.com/DataDave-Dev/osme/labels/help%20wanted) |
| **Traductor o te gusta documentar** | La documentación está en español y falta en inglés: issues con [`documentation`](https://github.com/DataDave-Dev/osme/labels/documentation) |
| **Gente de ERP o de negocio** (contabilidad, almacén, compras, TI) | Cuenta cómo se hace en tu empresa, en [Discusiones](https://github.com/DataDave-Dev/osme/discussions). No hace falta programar |
| **Autor de módulos o de una localización de país** | Todavía no se puede construir un módulo externo: la interfaz pública para extensiones aún no existe. Apúntate en [Discusiones](https://github.com/DataDave-Dev/osme/discussions) y di qué necesitas |

Antes de mandar algo, lee la [guía para contribuir](CONTRIBUTING.es.md) y el [código de conducta](CODE_OF_CONDUCT.es.md).

## Hoja de ruta

Orden "operación primero": sigue el camino de la mercancía. Cada fase entrega algo que se instala y se usa.

| Fase | Qué funciona al terminar | Estado |
|---|---|---|
| 0 — Base + TI interno + instalador | Instalar en Windows con doble clic, crear empresa y usuarios, tickets de sistemas e inventario de equipos | En construcción |
| 1 — Productos + Inventario | Artículos, almacenes, entradas, salidas, existencias y costos | Pendiente |
| 16 — TI interno, segunda vuelta | Catálogo de servicios, tickets recurrentes, préstamos, contratos | Pendiente |
| 2 — Impuestos + Compras | Requisición → orden de compra → recepción → inventario | Pendiente |
| 3 — Paquete de IA | Asistente opcional que consulta y opera lo construido | Pendiente |
| 4 en adelante | Ventas y facturación, Contabilidad, Bancos, Soporte, CRM, Nómina, Punto de venta y más | Pendiente |

La tabla va en orden de construcción. Detalle y razones en la [hoja de ruta completa](documents/hoja-de-ruta/hoja-de-ruta.md).

## Levantar el entorno

Hace falta: SDK de .NET 10 (la versión exacta está en `global.json`), Node 24 con `pnpm`, y Docker.

```sh
cp .env.example .env                 # valores de desarrollo
docker compose up -d --wait          # PostgreSQL en localhost:5433
pnpm --dir src/web install
pnpm --dir src/web build             # deja la interfaz donde el servidor la sirve
dotnet build                         # compila todo y deja los paquetes en artifacts/packages
set -a; . ./.env; set +a             # exporta OSME_DB
dotnet run --project src/Host        # https://localhost:5080
```

Para trabajar en la interfaz con recarga: `pnpm --dir src/web dev` (redirige `/api` al servidor).

### Entrar por primera vez

El servidor solo atiende por `https://`; quien escribe `http://` no conecta.

1. **Abre `https://localhost:5080`** en la máquina del servidor. Desde otro equipo o celular de la misma red, usa el nombre o la dirección IP de esa máquina: `https://<nombre-o-ip>:5080`.
2. **El navegador muestra una advertencia.** La conexión va cifrada con un certificado propio de la instalación, que el servidor genera en su primer arranque (queda en `src/Host/data/`) y que ninguna autoridad firmó; por eso el navegador no lo reconoce. En Chrome y Edge: **Opciones avanzadas** y luego **Continuar a localhost (no seguro)**; las palabras exactas cambian con el idioma del navegador. En Firefox: **Avanzado** y luego **Aceptar el riesgo y continuar**.

   ![Advertencia del navegador ante el certificado propio de la instalación](documents/imagenes/advertencia-certificado.png)

3. **Entra con la cuenta de sistema.** Toda instalación tiene una cuenta de administración, `system`, que el servidor crea al arrancar. Su contraseña temporal aparece una sola vez, en la consola del servidor (y en su registro):

   ```
   crit: Osme.Host[0]
         Access: temporary password of the system account system, written this once; whoever signs in with it must change it: xxxxx-xxxxx-xxxxx-xxxxx
   ```

   Escribe `system` y esa contraseña, con sus guiones, en la pantalla de entrada. Lo único que se puede hacer con ella es cambiarla por una propia. Vale desde cualquier equipo de la red: quien la tiene leyó la consola del servidor.
4. **Alta inicial.** Mientras la instalación no tiene empresa, lo siguiente que ve `system` pide, en cuatro pasos con una revisión al final, el nombre de la empresa y los datos de la cuenta personal del administrador. Se hace una sola vez. Al terminar sigue dentro `system`; la persona entra después con el usuario y la contraseña que se escribieron ahí.

#### La cuenta de sistema

- **No se desactiva ni se le quitan roles**, y aparece en Usuarios sin acciones. Así la instalación nunca se queda sin quien la administre, aunque se desactive a todas las personas administradoras.
- **Al actualizar una instalación que ya tenía empresa**, el primer arranque crea `system` y escribe su contraseña temporal en la consola, igual que en una instalación nueva. La empresa y las demás cuentas no cambian. Conviene entrar con ella y cambiarle la contraseña en ese momento.
- **Si se pierde su contraseña**, o la temporal antes de usarla, se arranca el servidor una vez con `--reset-system-password`:

  ```sh
  dotnet run --project src/Host -- --reset-system-password
  ```

  El servidor escribe una contraseña temporal nueva en la consola, cierra las sesiones de `system`, le quita el bloqueo por intentos fallidos si lo tenía, y sigue arrancando. Los arranques siguientes van sin el argumento. Se escribe exacto y sin valor: con algo parecido (`--reset-system-password=true`) el servidor no arranca y dice cómo va.
- **Si una instalación anterior tiene una cuenta de persona con el usuario `system`**, el servidor no arranca y lo dice en la consola: ese usuario está reservado.

## Pruebas

```sh
dotnet test                          # servidor, contra PostgreSQL real; incluye la frontera entre paquetes
pnpm --dir src/web test              # componentes de la interfaz
pnpm --dir src/web e2e               # navegador contra el servidor real; VACÍA la base de OSME_DB; solo en Linux o macOS
```

**`e2e` borra todo lo que haya en la base que nombra `OSME_DB`**: las pruebas de navegador parten de una instalación sin empresa, así que antes de levantar el servidor borran esa base y la crean de nuevo (`tests/Osme.E2E.Reset`, que solo acepta un PostgreSQL de esta máquina y no borra nada sin la variable `OSME_E2E_RESET=1`; `pnpm e2e` la pone por su cuenta). Necesita `OSME_DB` exportada y el puerto 5080 libre: si ya hay un servidor corriendo, hay que detenerlo antes.

La primera vez, `pnpm --dir src/web exec playwright install chromium` descarga el navegador de las pruebas; para usar uno ya instalado, `PLAYWRIGHT_CHROMIUM=/usr/bin/chromium`.

## Documentación

- [Índice de la documentación](documents/README.md)
- [Arquitectura](documents/arquitectura/arquitectura.md)
- [Hoja de ruta](documents/hoja-de-ruta/hoja-de-ruta.md)
- [Decisiones](documents/decisiones/README.md)
- [Backlog de la entrega 0.1](documents/fases/fase-00-base-ti-interno/backlog-0.1.md)

El backlog vive en [`openspec/changes/`](openspec/changes/) y en el [tablero del proyecto](https://github.com/users/DataDave-Dev/projects/4).

## Stack

Servidor .NET (C#) · PostgreSQL · interfaz React + TypeScript.

## Seguridad

Las vulnerabilidades se reportan en privado. Ver [SECURITY.md](SECURITY.md).

## Licencia

GNU Lesser General Public License, versión 3 o posterior (`LGPL-3.0-or-later`). Ver [LICENSE](LICENSE) y [LICENSE.GPL](LICENSE.GPL).

Las extensiones de terceros pueden publicarse bajo su propia licencia.
