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
  <a href="README.md">Español</a> · English
</p>

- **Separate modules.** Each module installs on its own and works alone, even next to another ERP the company already runs.
- **The system adapts to the company**, not the other way around: on-screen configuration for the common cases and installable extensions for the rest.
- **No paid edition.** Every official module is free and complete.

## Status

Under construction, phase 0. The first end-to-end slice runs (change `0-1-1`): the server loads the internal IT module and a ticket can be filed from the browser. There is no sign-in yet, so the server only answers the local machine.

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

Before sending anything, read the [contributing guide](CONTRIBUTING.en.md) and the [code of conduct](CODE_OF_CONDUCT.en.md).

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
dotnet run --project src/Host        # http://localhost:5080
```

To work on the UI with hot reload: `pnpm --dir src/web dev` (proxies `/api` to the server).

## Tests

```sh
dotnet test                          # server, against real PostgreSQL; includes the boundary between packages
pnpm --dir src/web test              # UI components
pnpm --dir src/web e2e               # browser against the real server
```

The first time, `pnpm --dir src/web exec playwright install chromium` downloads the test browser; to use one already installed, set `PLAYWRIGHT_CHROMIUM=/usr/bin/chromium`.

## Documentation

The documentation is in Spanish for now; the English version is pending.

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
