# Sign-in redesign brief (applies to every variation)

## Content (Spanish, exact strings)
- Company name: "Acme" (sample data: the company being entered)
- Eyebrow: "TI INTERNO"
- Title: "Entrar"
- Welcome line: "Mesa de ayuda de TI interno. Entra con tu usuario para ver y registrar tickets."
- Field "Usuario"
- Field "Contraseña" with a show/hide control INSIDE the field at its right edge: a 44px-tall plain button with a small inline SVG eye icon (2px stroke, currentColor petrol), aria-label "Mostrar contraseña"
- ONE primary button: "Entrar"
- Hint: "¿Olvidaste tu contraseña? Pide una temporal a quien administra los usuarios."
- Footer: "OSME 0.2.1 · LGPL-3.0-or-later" and "Conexión cifrada" with a small inline SVG padlock

## Logo (mandatory)
The logo is the OSME IT Desk MODULE logo, not the generic OSME logo.
- On petrol surfaces use exactly: <img src="https://vgbujcuwptvheqijyjbe.supabase.co/storage/v1/object/public/hmac-uploads/projects/33d73a82-a500-4db6-abd6-809b6f453561/brand-assets/brand-itdesk-osme-it-desk-logo-dark.svg/osme-it-desk-logo-dark.svg" alt="OSME IT Desk">
- On white or gray surfaces use exactly: <img src="https://vgbujcuwptvheqijyjbe.supabase.co/storage/v1/object/public/hmac-uploads/projects/33d73a82-a500-4db6-abd6-809b6f453561/brand-assets/brand-itdesk-osme-it-desk-logo.svg/osme-it-desk-logo.svg" alt="OSME IT Desk">
Never deform or recolour it. Never replace it with initials, emoji, a generic mark, an invented SVG or text alone. Do not show the generic OSME logo anywhere. The orange inside the logo is NOT a UI colour.

## Hard rules
NO shadows, NO gradients, NO illustrations, NO photos, no pills. Radius 6px on controls, 10px on panels. 1px borders. Controls 44px tall. Light theme. Font Public Sans. Stacks cleanly below 820px. Use ONLY the fonts, colors, spacing and component styles of the design system.

## Variation A — "Same frame as the application"
Replace the two halves with the structure the app has once inside.
- A straight full-width petrol (#074d63) header, 64px tall, like .app-header: at the left the IT Desk logo (dark variant, 40px tall); after a 1px #4d8496 vertical divider, "Acme" in white 15px weight 700 with "TI interno" under it in 12px #d3e6eb. Nothing at the right.
- Under it a straight band (#e4eef1, 40px, bottom border #c5d3d8, 13px) reading "Acme › TI interno › Entrar", like the breadcrumbs.
- The page (#f1f4f5) centers, vertically and horizontally, ONE panel about 440px wide (white, 1px #9fb2b9 border, radius 10px, overflow hidden): a title band on top (#e4eef1, uppercase 12px 0.08em weight 700 #4a626b: "ACCESO"); then a body with 28px padding: eyebrow, h1 "Entrar" 28px, welcome line 14px #33505a, a 2px petrol rule under that title block like .screen-header, the two fields full width, the primary button at FULL panel width, then the hint.
- The footer line sits at the bottom of the page, 13px #33505a, above it a 1px #d5dfe3 line, 32px side padding: version at the left, "Conexión cifrada" at the right.

## Variation B — "Two halves, refined"
Keep the two-halves frame but give each half a job and a clear hierarchy.
- LEFT half (about 45% width): solid petrol #074d63, left-aligned content, 64px padding, laid out top to bottom. Top: the IT Desk logo (dark variant, about 300px wide). Vertical middle: a small uppercase label "EMPRESA" (12px 0.08em weight 700 #d3e6eb), the company name "Acme" in white 32px weight 700, a 48px-wide 3px teal (#1da6a5) rule, and the welcome line in 16px #d3e6eb, max-width 420px. Bottom: above it a 1px #4d8496 line, "OSME 0.2.1 · LGPL-3.0-or-later" in 13px #d3e6eb.
- A 4px teal (#1da6a5) vertical rule separates the halves.
- RIGHT half: page #f1f4f5 with the form inside ONE centered panel about 460px wide (white, 1px #9fb2b9 border, radius 10px, 32px padding, no title band): eyebrow "TI INTERNO", h1 "Entrar" 28px with a 2px petrol rule below, the two fields full width, the primary button full width, the hint below a 1px #d5dfe3 line. "Conexión cifrada" with the padlock stays at the bottom right of the right half, 13px #33505a. The welcome line is NOT repeated on this half.
