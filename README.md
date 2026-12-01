<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/osme/osme-logo-dark.svg">
    <img src="brand/osme/osme-logo.svg" alt="OSME" width="360">
  </picture>
</p>

<p align="center">
  <strong>Open Source Modular Enterprise</strong> — a complete, modular, open source ERP.
</p>

<p align="center">
  <a href="https://github.com/DataDave-Dev/osme/actions/workflows/ci.yml"><img src="https://github.com/DataDave-Dev/osme/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-LGPL--3.0--or--later-blue" alt="License: LGPL-3.0-or-later"></a>
  <a href="https://github.com/DataDave-Dev/osme/discussions"><img src="https://img.shields.io/github/discussions/DataDave-Dev/osme" alt="Discussions"></a>
  <a href="https://discord.gg/RMKhNJr2CF"><img src="https://img.shields.io/badge/discord-OSME-5865F2?logo=discord&logoColor=white" alt="Discord"></a>
</p>

<p align="center">
  English · <a href="README.es.md">Español</a>
</p>

- **Separate modules.** Each module installs on its own and works alone, even next to another ERP the company already runs.
- **The system adapts to the company**, not the other way around: on-screen configuration for the common cases and installable extensions for the rest.
- **No paid edition.** Every official module is free and complete.

## Status

Under construction. The first two end-to-end slices run: the server loads the internal IT module and a ticket can be filed from the browser (change `0-1-1`), and people sign in with a username and password, with accounts, roles and per-module permissions (change `0-2-1`). The server answers the whole local network, over an encrypted connection (HTTPS) only.

There is no installable release yet.

## Modules

Each module has its own logo. This list grows as modules are built.

| | Module | What it does | Status |
|---|---|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="brand/itdesk/osme-it-desk-logo-dark.svg"><img src="brand/itdesk/osme-it-desk-logo.svg" alt="OSME IT Desk" width="160"></picture> | **IT Desk** (internal IT) | IT tickets and equipment inventory | Under construction |

## How to help

OSME is an open community project. There are four doors, depending on what you know:

| If you are… | Where to start |
|---|---|
| **A .NET or React developer** | Issues labeled [`good first issue`](https://github.com/DataDave-Dev/osme/labels/good%20first%20issue) and [`help wanted`](https://github.com/DataDave-Dev/osme/labels/help%20wanted) |
| **A translator or documentation writer** | The documentation is in Spanish and the English version is missing: issues labeled [`documentation`](https://github.com/DataDave-Dev/osme/labels/documentation) |
| **An ERP or business person** (accounting, warehouse, purchasing, IT) | Tell us how your company does it, in [Discussions](https://github.com/DataDave-Dev/osme/discussions). No programming needed |
| **A module or country localization author** | External modules cannot be built yet: the public interface for extensions does not exist. Sign up in [Discussions](https://github.com/DataDave-Dev/osme/discussions) and say what you need |

Before sending anything, read the [contributing guide](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).

## Roadmap

"Operations first" order: it follows the path of the goods. Each phase delivers something that can be installed and used.

| Phase | What works when it is done | Status |
|---|---|---|
| 0 — Base + internal IT + installer | Install on Windows with a double click, create company and users, IT tickets and equipment inventory | Under construction |
| 1 — Products + Inventory | Items, warehouses, receipts, issues, stock and costs | Pending |
| 16 — Internal IT, second round | Service catalog, recurring tickets, loans, contracts | Pending |
| 2 — Taxes + Purchasing | Requisition → purchase order → receipt → inventory | Pending |
| 3 — AI package | Optional assistant that queries and operates what is built | Pending |
| 4 onward | Sales and invoicing, Accounting, Banking, Support, CRM, Payroll, Point of sale and more | Pending |

The table is in build order. Details and reasons in the [full roadmap](documents/hoja-de-ruta/hoja-de-ruta.md) (Spanish).

## Running it locally

You need: the .NET 10 SDK (exact version in `global.json`), Node 24 with `pnpm`, and Docker.

```sh
cp .env.example .env                 # development values
docker compose up -d --wait          # PostgreSQL on localhost:5433
pnpm --dir src/web install
pnpm --dir src/web build             # puts the UI where the server serves it
dotnet build                         # builds everything and leaves packages in artifacts/packages
set -a; . ./.env; set +a             # exports OSME_DB
dotnet run --project src/Host        # https://localhost:5080
```

To work on the UI with hot reload: `pnpm --dir src/web dev` (proxies `/api` to the server).

### Signing in for the first time

The server only answers over `https://`; typing `http://` does not connect.

1. **Open `https://localhost:5080`** on the server machine. From another computer or phone on the same network, use that machine's name or IP address: `https://<name-or-ip>:5080`.
2. **The browser shows a warning.** The connection is encrypted with a certificate of the installation's own, which the server generates on its first start (it is kept in `src/Host/data/`) and which no authority signed; that is why the browser does not recognize it. In Chrome and Edge: **Advanced** and then **Proceed to localhost (unsafe)**; the exact words change with the browser's language. In Firefox: **Advanced** and then **Accept the Risk and Continue**.

   ![Browser warning for the installation's own certificate](documents/imagenes/advertencia-certificado.png)

3. **Sign in with the system account.** Every installation has an administration account, `system`, which the server creates on startup. Its temporary password appears only once, in the server console (and in its log):

   ```
   crit: Osme.Host[0]
         Access: temporary password of the system account system, written this once; whoever signs in with it must change it: xxxxx-xxxxx-xxxxx-xxxxx
   ```

   Type `system` and that password, with its hyphens, on the sign-in screen. The only thing it allows is changing it for one of your own. It works from any computer on the network: whoever has it read the server console.
4. **Initial setup.** While the installation has no company, the next thing `system` sees asks, in four steps with a review at the end, for the company name and the details of the administrator's personal account. It is done only once. When it finishes, `system` is still the one signed in; the person signs in afterwards with the username and password entered there.

#### The system account

- **It cannot be deactivated or stripped of its roles**, and it shows up in Users with no actions. That way the installation is never left without someone to administer it, even if every administrator is deactivated.
- **When updating an installation that already had a company**, the first start creates `system` and writes its temporary password to the console, just like on a new installation. The company and the other accounts do not change. It is a good idea to sign in with it and change its password right then.
- **If its password is lost**, or the temporary one before it was used, start the server once with `--reset-system-password`:

  ```sh
  dotnet run --project src/Host -- --reset-system-password
  ```

  The server writes a new temporary password to the console, closes the sessions of `system`, lifts its lockout for failed attempts if it had one, and keeps starting. Later starts go without the argument. It is written exactly and with no value: with something similar (`--reset-system-password=true`) the server does not start and says how it goes.
- **If an earlier installation has a person's account with the username `system`**, the server does not start and says so in the console: that username is reserved.

## Tests

```sh
dotnet test                          # server, against real PostgreSQL; includes the boundary between packages
pnpm --dir src/web test              # UI components
pnpm --dir src/web e2e               # browser against the real server; WIPES the OSME_DB database; Linux or macOS only
```

**`e2e` deletes everything in the database named by `OSME_DB`**: the browser tests start from an installation with no company, so before starting the server they drop that database and create it again (`tests/Osme.E2E.Reset`, which only accepts a PostgreSQL on this machine and deletes nothing without the `OSME_E2E_RESET=1` variable; `pnpm e2e` sets it by itself). It needs `OSME_DB` exported and port 5080 free: if a server is already running, stop it first.

The first time, `pnpm --dir src/web exec playwright install chromium` downloads the test browser; to use one already installed, set `PLAYWRIGHT_CHROMIUM=/usr/bin/chromium`.

## Documentation

The documentation is written in Spanish first. A document that has been translated has its English version under the plain name and its Spanish original next to it as `.es.md`; none is translated yet, so the links below are in Spanish.

- [Documentation index](documents/README.md)
- [Architecture](documents/arquitectura/arquitectura.md)
- [Roadmap](documents/hoja-de-ruta/hoja-de-ruta.md)
- [Decisions](documents/decisiones/README.md)
- [Backlog for release 0.1](documents/fases/fase-00-base-ti-interno/backlog-0.1.md)

The backlog lives in [`openspec/changes/`](openspec/changes/) and on the [project board](https://github.com/users/DataDave-Dev/projects/4).

## Stack

.NET server (C#) · PostgreSQL · React + TypeScript UI.

## Security

Vulnerabilities are reported privately. See [SECURITY.md](SECURITY.md).

## License

GNU Lesser General Public License, version 3 or later (`LGPL-3.0-or-later`). See [LICENSE](LICENSE) and [LICENSE.GPL](LICENSE.GPL).

Third-party extensions may be published under their own license.
