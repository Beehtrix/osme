# Loading screen brief (applies to every variation)

The application shows this screen while it starts and the server takes more than 300 ms to answer. Right after it, the person sees the sign-in screen (two halves: a 45% petrol half at the left with the logo at top-left with 64px padding, company in the middle, licence at the bottom, a 4px teal rule; form panel at the right).

## Content (Spanish, exact strings)
- Logo: the OSME IT Desk MODULE logo, exactly <img src="https://vgbujcuwptvheqijyjbe.supabase.co/storage/v1/object/public/hmac-uploads/projects/33d73a82-a500-4db6-abd6-809b6f453561/brand-assets/brand-itdesk-osme-it-desk-logo-dark.svg/osme-it-desk-logo-dark.svg" alt="OSME IT Desk">. Never deform or recolour it; never replace it with initials, emoji, a generic mark, an invented SVG or text alone; do not show the generic OSME logo.
- Text: "Cargando…"
- An indeterminate progress bar: a thin straight track with a teal (#1da6a5) segment that travels from left to right in a loop (CSS keyframes, about 1.4s, linear or ease-in-out). With prefers-reduced-motion the segment stays still, half way.
- Optional small line: "OSME · LGPL-3.0-or-later"

## Hard rules
Whole viewport in petrol #074d63. NO shadows, NO gradients, NO glow, NO spinners, NO illustrations, NO percentages, no pills. Text on petrol is white or #d3e6eb; lines on petrol are #4d8496. Font Public Sans. role="status" on the container. Use ONLY the fonts, colors, spacing and component styles of the design system.

## Second state to draw in the same page, below the full-screen one
Under the full-screen loading screen, add a clearly separated section titled "Dentro de la aplicación" showing the in-app loading state: on the page background #f1f4f5, inside the content area of a screen (below a screen title "Tickets" with eyebrow "TI INTERNO" and the 2px petrol rule), the SAME bar adapted to a light surface (track #d5dfe3, segment petrol #074d63 or teal-deep #0b6463) with "Cargando…" in 14px #33505a. No panel around it, no skeleton rows.

## Variation A — "Centered"
Everything centered in the viewport, vertically and horizontally, as one compact column: the logo about 320px wide; 40px below it the bar (240px wide, 3px tall, track #4d8496, straight ends); 16px below it "Cargando…" in 14px #d3e6eb. At the very bottom, centered, "OSME · LGPL-3.0-or-later" in 13px #d3e6eb with 24px bottom padding.

## Variation B — "Continuity with the sign-in"
The loading screen keeps the logo exactly where the sign-in will show it, so nothing jumps when the sign-in appears: full petrol viewport with 64px padding, content left-aligned and laid out top to bottom like the petrol half of the sign-in. Top-left: the logo, about 300px wide. Vertical middle, left-aligned: "Cargando…" in white 32px weight 700, and 20px below it the bar (min(420px, 100%) wide, 3px tall, track #4d8496). Bottom: above it a 1px #4d8496 line across the full width, "OSME · LGPL-3.0-or-later" in 13px #d3e6eb. Additionally a straight 4px teal bar pinned along the whole top edge of the viewport is NOT wanted: keep only the one bar under the text.
