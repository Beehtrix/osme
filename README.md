# OSME

**Open Source Modular Enterprise** — ERP de código abierto, completo y modular.

- **Módulos aparte.** Cada módulo se instala por separado y funciona solo, incluso junto a otro ERP que la empresa ya tenga.
- **El sistema se adapta a la empresa**, no al revés: configuración desde pantalla para lo común y extensiones instalables para lo demás.
- **Sin edición de pago.** Todos los módulos oficiales son libres y completos.

## Estado

En construcción. Corren las dos primeras rebanadas de punta a punta: el servidor carga el módulo de TI interno y se puede levantar un ticket desde el navegador (change `0-1-1`), y se entra con usuario y contraseña, con cuentas, roles y permisos por módulo (change `0-2-1`). El servidor atiende a toda la red local, solo por conexión cifrada (HTTPS).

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

3. **Alta inicial.** Mientras la instalación no tiene empresa, la primera pantalla pide, en cuatro pasos con una revisión al final, el nombre de la empresa y los datos de la cuenta de administrador. Se hace una sola vez; después esa misma dirección lleva a la pantalla de entrada.
4. **Código de instalación.** Desde la máquina del servidor el alta inicial no pide nada más. Desde otro equipo pide además un código de 8 caracteres, que el servidor escribe en su consola (y en su registro) cada vez que arranca sin empresa:

   ```
   warn: Osme.Host[0]
         This installation has no company yet. Installation code for the initial setup from another machine: XXXX-XXXX
   ```

   El código cambia en cada arranque y se agota tras 5 intentos equivocados; para obtener uno nuevo se reinicia el servidor.

## Pruebas

```sh
dotnet test                          # servidor, contra PostgreSQL real; incluye la frontera entre paquetes
pnpm --dir src/web test              # componentes de la interfaz
pnpm --dir src/web e2e               # navegador contra el servidor real; VACÍA la base de OSME_DB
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

## Licencia

GNU Lesser General Public License, versión 3 o posterior (`LGPL-3.0-or-later`). Ver [LICENSE](LICENSE) y [LICENSE.GPL](LICENSE.GPL).

Las extensiones de terceros pueden publicarse bajo su propia licencia.
