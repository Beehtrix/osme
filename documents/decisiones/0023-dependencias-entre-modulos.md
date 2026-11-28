# 0023 — Dependencias entre módulos: obligatoria, condicional y opcional

Fecha: 2026-11-28 · Estado: decidido · Decidió: DataDave-Dev · Relacionado: [0002 núcleo chico + módulos](0002-modulos-sobre-nucleo-chico.md), [0017 comunicación entre módulos](0017-comunicacion-entre-modulos.md), [arquitectura](../arquitectura/arquitectura.md) secciones 4.2 y 4.6, [hoja de ruta](../hoja-de-ruta/hoja-de-ruta.md)

Concreta cómo se integran los módulos entre sí; no reemplaza ninguna decisión anterior. Precisa la regla 2 de la sección 4.2 de la arquitectura ("opcionales siempre que se pueda") y cierra la parte de instalación del pendiente Ventas–Inventario. Todas las respuestas las dio DataDave-Dev el 2026-11-28, respondiendo preguntas con opciones.

## Decisión

1. **Toda relación entre dos módulos se clasifica en uno de tres tipos:**

   | Tipo | Qué pasa si el otro módulo no está |
   |---|---|
   | **Obligatoria** | El módulo no puede instalarse ni cargarse sin el otro. |
   | **Condicional** | El módulo funciona, pero una función concreta queda apagada hasta que el otro esté instalado. |
   | **Opcional** | El módulo funciona completo; si el otro está, se integran por eventos y servicios públicos. |

2. **Instalar con una dependencia obligatoria faltante: avisa y la instala.** El sistema dice qué módulo falta y por qué ("Punto de venta necesita Ventas, se instalará también") y, con una confirmación, instala ambos.
3. **Desinstalar un módulo del que otros dependen de forma obligatoria: bloquea y lista.** No desinstala; muestra qué módulos dependen de él y el usuario quita primero esos. No hay desinstalación en cascada.
4. **Una función condicional apagada se ve, deshabilitada y con aviso** ("requiere el módulo Inventario"). No se oculta.
5. **Productos sigue siendo paquete base aparte** (0017 intacta). No vive dentro de Inventario.
6. **Requisiciones va dentro de Compras**, como un documento más: requisición → orden de compra → recepción. No es un módulo aparte.
7. **Impuestos se adelanta a la fase 2**, junto con Compras: el motor de cálculo neutro. La localización México y el timbrado siguen en la fase 4.
8. **Los módulos que hoy no están en el mapa se clasifican al diseñar su fase**, con esta regla, y se agregan al mapa de abajo.
9. **Una dependencia obligatoria solo puede apuntar a un módulo construido antes en la hoja de ruta.** Evita ciclos y permite entregar cada fase.
10. **Los módulos que llegan después se integran por eventos y bitácora**, nunca como dependencia obligatoria de uno anterior.

## Mapa de dependencias

| Módulo | Obligatoria | Condicional | Opcional |
|---|---|---|---|
| Inventario | Productos | — | Contabilidad |
| Compras (incluye requisiciones) | Productos, Impuestos | Inventario: comprar y recibir artículos que controlan existencia | Contabilidad |
| Ventas | Productos, Impuestos | Inventario: vender artículos que controlan existencia | Contabilidad |
| Contabilidad | — | — | lee los eventos de los demás desde la bitácora (0017) |
| CRM | — | — | Ventas: una oportunidad ganada se convierte en pedido |
| Punto de venta | Ventas | hereda la de Ventas con Inventario | — |
| Producción | Inventario | — | — |

Sin Inventario, Ventas vende y Compras compra solo servicios y artículos que no controlan existencia.

Por clasificar al diseñar su fase: Bancos/Tesorería, Soporte a clientes, Nómina/RH, Activos fijos, Proyectos/Obra, Mantenimiento.

## Por qué

- Respeta el módulo suelto de la 0002: quien solo necesita Ventas de servicios o CRM no carga módulos que no usa.
- Atiende lo que DataDave-Dev marcó como delicado: no se puede vender ni comprar mercancía con existencia sin control de inventario.
- El aviso con confirmación sirve al usuario no técnico del instalador sin dejarle módulos que no sabe por qué tiene.
- Bloquear la desinstalación evita borrar varios módulos con sus datos en un clic.
- La función apagada visible le dice al usuario qué existe y qué instalar para tenerla.

## Alternativas descartadas

- **Cadenas obligatorias** (Compras y Ventas siempre traen Inventario): más simple, pero se pierde el módulo suelto.
- **Todo opcional**: permite vender mercancía sin control de inventario.
- **Productos dentro de Inventario**: volvería obligatorio Inventario para Compras, Ventas, Producción y Punto de venta.
- **Requisiciones como módulo aparte**: otro paquete que mantener sin ganancia clara.
- **Compras sin impuestos al inicio** o **mover Compras después de Impuestos**: retocar Compras después, o romper el orden "operación primero".
- **Instalar dependencias en silencio**, **bloquear la instalación**, **desinstalar en cascada**, **ocultar la función apagada**.

## Consecuencias

- El manifiesto y el registro de paquetes deben distinguir los tres tipos; hoy la spec `carga-de-paquetes` solo conoce la obligatoria. Cómo declara un paquete una dependencia condicional y cómo pregunta si el otro está instalado se define en el change que lo construya.
- Productos necesita la marca "controla existencia" en el artículo.
- La hoja de ruta cambia: Impuestos pasa a la fase 2 y requisiciones entra en Compras.

## Sigue pendiente

- Ventas–Inventario, comportamiento con Inventario instalado (fase 4): apartar al pedir o descontar al facturar, y si se permite vender sin existencia.
