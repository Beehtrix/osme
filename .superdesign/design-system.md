# OSME design system — "Institucional"

Source of truth in the repo: `documents/arquitectura/interfaz.md` (decisions 0024, 0025, 0026) and `src/web/src/styles.css`.

## Product
OSME (Open Source Modular Enterprise) is an open-source, modular ERP, self-hosted by each company (an installation may have no internet). Modules today: "TI interno" (IT Desk: internal IT tickets) plus the core (users, roles, access settings). Users are office staff and IT administrators. UI language: Spanish. Tone: serious, trustworthy, robust, never in the way. Medium density, clear hierarchy, ONE primary action per screen.

## Screens
- Without session: sign in ("Entrar"), initial setup, forced password change. No sidebar, no app header.
- With session: petrol header (module logo, company name + module name, account, "Salir"), 260px sidebar grouped by module with search, breadcrumb band, screen title with eyebrow + 2px petrol rule, content in panels (tables with petrol header, label-over-field forms, records).

## Color (ONLY these; no other hues)
| Token | Value | Use |
|---|---|---|
| --petrol | #074d63 | brand: header, primary button, table header, links |
| --petrol-deep | #04323f | titles, hover of primary |
| --teal | #1da6a5 | brand accent: active mark, focus outline. Never white text on teal |
| --teal-deep | #0b6463 | small uppercase labels on light |
| --teal-tint | #e3f4f4 | selection backgrounds |
| --ink | #10262e | text |
| --ink-soft | #33505a | secondary text |
| --ink-faint | #4a626b | support text, labels |
| --field-line | #5d7781 | field border |
| --panel-line | #9fb2b9 | panel border |
| --row-line | #d5dfe3 | line between rows |
| --band | #e4eef1 | panel title band, breadcrumb band |
| --page | #f1f4f5 | page background |
| --surface | #ffffff | panels, fields |
| --on-petrol-soft | #d3e6eb | secondary text on petrol |
| --on-petrol-line | #4d8496 | dividers on petrol |
| --danger | #9b1c14 | errors and access-removing actions only |

The module logo carries an orange accent; that orange belongs to the logo only and is never used in the UI.

## Typography
Public Sans only (self-hosted), fallback system-ui. Base 15px / 1.45. Weights 400, 500, 600, 700. Tables and hints 13-14px. Uppercase labels 11-12px, letter-spacing 0.08em, weight 700. Screen title 28px weight 700 in petrol-deep. No serif, no display fonts.

## Shape
- Radius 6px: fields, buttons, tags. Radius 10px: panels, tables, notices. No pills.
- Only what floats is rounded; edge-to-edge bars (header, bands) stay straight.
- Borders 1px; 2px only for the rule under a screen title, the danger button and an invalid field.
- NO shadows, NO gradients, NO glassmorphism, NO decorative illustrations or stock photos.
- Controls at least 44px tall. Focus: 3px teal outline with 2px offset.

## Components
- Primary button: petrol background and border, white text, weight 700. One per screen.
- Secondary button: white background, petrol border and text, weight 600.
- Field: label above in weight 600, input 44px, border #5d7781, white background, radius 6px; hint 13px ink-soft below; error below in danger weight 600 and the field gets a 2px danger border.
- Panel: white, 1px #9fb2b9 border, radius 10px, overflow hidden; optional title band (#e4eef1 background, 12px uppercase 0.08em weight 700 ink-faint text, bottom border).
- Eyebrow: 12px uppercase 0.08em weight 700 teal-deep, above a title.
- Form problem: white box, 2px danger border, radius 10px, danger text weight 600.

## Brand
Logos live in `brand/` and are never deformed or recoloured. On petrol the "dark" variant (white letters, accent colour kept) is used. Nothing is fetched from third parties: no icon fonts, no external images; icons are small inline SVG strokes (2px, currentColor).

## Motion
Minimal: 120ms transitions on small state changes; respects prefers-reduced-motion.

## Layout
Breakpoint 820px: below it, side-by-side regions stack and paddings go from 32px to 16px. Light theme only.
