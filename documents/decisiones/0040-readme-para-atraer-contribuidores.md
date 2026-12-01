# 0040 — README de portada: capturas, "Por qué OSME" y arranque corto

Fecha: 2026-12-01 · Estado: decidido · Decidió: David De Leon (DataDave-Dev) · Relacionado: [0035](0035-apertura-a-contribuidores.md), [0038](0038-ingles-primero-en-github.md)

## Decisión

Todo lo siguiente lo decidió David De Leon (DataDave-Dev) el 2026-12-01, respondiendo preguntas con opciones. Amplía el "README de portada" de la [0035](0035-apertura-a-contribuidores.md) y cierra su pendiente de la captura de pantalla.

**Capturas.** El README lleva cuatro capturas de la aplicación: pantalla de entrada, alta inicial por pasos, lista de tickets, y usuarios y roles. Se toman de `main`, sobre una base aparte y con datos de ejemplo inventados. Viven en `documents/imagenes/`.

**Sección "Por qué OSME".** Lleva cuatro argumentos, cada uno sacado de una decisión ya escrita: convive con el ERP que la empresa ya tiene ([0002](0002-modulos-sobre-nucleo-chico.md), [0015](0015-integracion-con-sistemas-externos.md)); se adapta sin tocar el módulo ([0003](0003-documentos-declarados.md), [0005](0005-adaptacion-configuracion-y-extensiones.md)); instalación propia con instalador de doble clic ([0007](0007-sin-nube-propia.md)); y localización a fondo para México y Latinoamérica ([0006](0006-global-con-localizaciones.md)). No se nombra ningún otro producto.

**Arranque corto.** "Entrar por primera vez" y "La cuenta de sistema" salen del README y pasan a [`documents/guias/primer-arranque.md`](../guias/primer-arranque.md), en español. El README deja los comandos, un resumen y el enlace. `documents/guias/` es la carpeta de las instrucciones de uso.

**Estado e issues concretos.** "Estado" dice lo que corre hoy y lo que sigue en la entrega. "Cómo ayudar" nombra issues abiertos marcados `good first issue` para empezar.

**Los dos idiomas.** `README.md` y `README.es.md` cambian a la vez.

## Por qué

- Objetivo declarado por David De Leon: atraer gente que contribuya.

## Alternativas descartadas

- **Nombrar otros productos** como ejemplo del ERP que la empresa ya tiene, y **tabla comparativa** frente a otros ERP libres.
- **La guía de primer arranque en `documents/proceso/`**, o como sección de `CONTRIBUTING`.
- **Capturas entregadas por el desarrollador**, o ninguna.
- **Cambiar solo el README en español**.

## Pendientes

- **La guía de primer arranque no está en inglés.** El README en inglés enlaza la versión en español y solo resume los pasos.
- **Los issues nombrados en "Cómo ayudar" caducan** cuando se cierran; hay que cambiarlos a mano.
