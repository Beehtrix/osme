# Contributing to OSME

[Español](CONTRIBUTING.es.md)

Thanks for wanting to help. OSME is maintained today by one person, [@DataDave-Dev](https://github.com/DataDave-Dev), who reviews every contribution. No response time is promised.

By taking part you accept the [code of conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Code** (.NET, React): issues labeled [`good first issue`](https://github.com/DataDave-Dev/osme/labels/good%20first%20issue) and [`help wanted`](https://github.com/DataDave-Dev/osme/labels/help%20wanted).
- **Translation and documentation**: the documentation is in Spanish and the English version is missing. Issues labeled [`documentation`](https://github.com/DataDave-Dev/osme/labels/documentation).
- **Business knowledge**: tell us in [Discussions](https://github.com/DataDave-Dev/osme/discussions) how your company handles accounting, warehousing, purchasing or IT. No programming needed.
- **Modules and country localizations**: external modules cannot be built yet, because the public interface for extensions does not exist. Sign up in [Discussions](https://github.com/DataDave-Dev/osme/discussions) to say what you need.
- **Bugs**: open an issue with the bug template. Vulnerabilities do not go in issues: see [SECURITY.md](SECURITY.md).

## Two lanes

### Lane 1: small contributions

A bug fix, documentation, translation, or an issue labeled `good first issue`.

1. Comment on the issue that you are taking it, so nobody duplicates the work. If there is no issue, open one first.
2. Fork and create a branch.
3. Send the pull request with the template filled in.

### Lane 2: new functionality

Every new behavior of the system goes through an OpenSpec *change*: a slice that works end to end, with its stories, acceptance criteria and tasks. The process is described in [documents/proceso/openspec.md](documents/proceso/openspec.md) (Spanish).

1. Open an issue with the proposal template, or a discussion, **before writing code**.
2. If the proposal is accepted, the maintainer assigns the change key and guides you through its artifacts.
3. The work is built against that change.

A pull request with new functionality that arrives without going through this is not reviewed until it has its change.

## Before writing code

- Run the environment and the tests: steps in the [README](README.md#running-it-locally).
- Read the [architecture](documents/arquitectura/arquitectura.md) and the [decisions](documents/decisiones/README.md) (Spanish). A decision already made is not reopened in a pull request; if you think it should change, open a discussion.
- The project rules are in [AGENTS.md](AGENTS.md), section "Reglas del proyecto". The main ones:
  - Code in English. No user-visible text is hardcoded.
  - No module uses tables or internal code from another package: only public services and events.
  - Tables follow [the database conventions](documents/arquitectura/base-de-datos.md).
  - Nothing specific to one country in the core or in generic modules.
  - Tests first, and against real PostgreSQL for anything that touches the database.
  - SQL always parameterized; no secrets in code; everything entering through the API is validated.
  - In the UI, `pnpm` only.

## Pull requests

- One pull request, one subject.
- The build and all tests must pass (`dotnet test`, `pnpm --dir src/web test`, `pnpm --dir src/web e2e`). Continuous integration runs them again.
- Commit messages: `<type>: <description>`, with type `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf` or `ci`.
- Documentation is written in Spanish first and translated to English. When a document is translated, the English version takes the plain name (`arquitectura.md`) and the Spanish original moves to `.es.md` in the same pull request ([decision 0038](documents/decisiones/0038-ingles-primero-en-github.md), Spanish).

## AI-assisted contributions

They are accepted. Whoever sends the pull request answers for it: they understood it, tested it and can explain it in review. If you work with AI agents, [AGENTS.md](AGENTS.md) has the instructions they must follow in this repository.

## License of contributions

OSME is published under `LGPL-3.0-or-later`. By sending a contribution you agree that it is published under that same license. No additional agreement needs to be signed.
