# Theme

## Token summary

Direction "Institucional". Light theme only. Font: Public Sans (self-hosted variable woff2), 15px base, line-height 1.45; weights 400/500/600/700. Uppercase labels 11-12px, letter-spacing .08em, weight 700. Screen title 28px/700.

```css
:root {
  --petrol: #074d63;
  --petrol-deep: #04323f;
  --teal: #1da6a5;
  --teal-deep: #0b6463;
  --teal-tint: #e3f4f4;
  --ink: #10262e;
  --ink-soft: #33505a;
  --ink-faint: #4a626b;
  --field-line: #5d7781;
  --panel-line: #9fb2b9;
  --row-line: #d5dfe3;
  --band: #e4eef1;
  --page: #f1f4f5;
  --surface: #ffffff;
  --on-petrol-soft: #d3e6eb;
  --on-petrol-line: #4d8496;
  --danger: #9b1c14;

  /* Decision 0025: controls and tags, then panels and tables; what runs edge to edge stays straight. */
  --radius: 6px;
  --radius-panel: 10px;
  --radius-flush: 2px;
  --control: 44px;
  --sidebar: 260px;
  /* Decision 0026: forms and records split in two columns from 720px of content on. */
  --column: 350px;
  --column-gap: 20px;

  color-scheme: light;
  font-family: 'Public Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  font-size: 15px;
  line-height: 1.45;
  color: var(--ink);
  background: var(--page);
}
```

Rules: radius 6px controls/tags, 10px panels/tables; edge-to-edge bars stay straight. 1px borders (2px only under screen title, danger button, invalid field). NO shadows or decorative gradients. Controls min 44px tall. White text only on petrol, never on teal. Focus: 3px teal outline, 2px offset. Breakpoint: 820px.

## Raw source

### `src/web/src/styles.css`

```css
/* SPDX-License-Identifier: LGPL-3.0-or-later */

/* The visual language of OSME: documents/arquitectura/interfaz.md (decisions 0024, 0025 and 0026).
   Everything is served by the installation itself: an installation may have no internet. */

@font-face {
  font-family: 'Public Sans';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('./fonts/public-sans-latin-ext-wght-normal.woff2') format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF,
    U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}

@font-face {
  font-family: 'Public Sans';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('./fonts/public-sans-latin-wght-normal.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329,
    U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

:root {
  --petrol: #074d63;
  --petrol-deep: #04323f;
  --teal: #1da6a5;
  --teal-deep: #0b6463;
  --teal-tint: #e3f4f4;
  --ink: #10262e;
  --ink-soft: #33505a;
  --ink-faint: #4a626b;
  --field-line: #5d7781;
  --panel-line: #9fb2b9;
  --row-line: #d5dfe3;
  --band: #e4eef1;
  --page: #f1f4f5;
  --surface: #ffffff;
  --on-petrol-soft: #d3e6eb;
  --on-petrol-line: #4d8496;
  --danger: #9b1c14;

  /* Decision 0025: controls and tags, then panels and tables; what runs edge to edge stays straight. */
  --radius: 6px;
  --radius-panel: 10px;
  --radius-flush: 2px;
  --control: 44px;
  --sidebar: 260px;
  /* Decision 0026: forms and records split in two columns from 720px of content on. */
  --column: 350px;
  --column-gap: 20px;

  color-scheme: light;
  font-family: 'Public Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  font-size: 15px;
  line-height: 1.45;
  color: var(--ink);
  background: var(--page);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
}

a {
  color: var(--petrol);
}

a:hover {
  color: var(--petrol-deep);
}

:focus-visible {
  outline: 3px solid var(--teal);
  outline-offset: 2px;
}

h1,
h2,
h3,
p {
  margin: 0;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* ---- Buttons ---- */

button,
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: var(--control);
  padding: 0 20px;
  font: inherit;
  font-weight: 600;
  color: var(--petrol);
  background: var(--surface);
  border: 1px solid var(--petrol);
  border-radius: var(--radius);
  text-decoration: none;
  cursor: pointer;
}

button:hover,
.button:hover {
  color: var(--petrol-deep);
  border-color: var(--petrol-deep);
}

.primary,
.primary:hover {
  font-weight: 700;
  color: #ffffff;
  background: var(--petrol);
  border-color: var(--petrol);
}

.primary:hover {
  background: var(--petrol-deep);
  border-color: var(--petrol-deep);
}

.danger,
.danger:hover {
  font-weight: 700;
  color: var(--danger);
  border: 2px solid var(--danger);
}

.plain,
.plain:hover {
  border-color: transparent;
  background: transparent;
}

button:disabled {
  opacity: 0.6;
  cursor: progress;
}

/* ---- Frame: header, sidebar, crumbs ---- */

.frame {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 20px;
  min-height: 64px;
  padding: 10px 24px;
  color: #ffffff;
  background: var(--petrol);
}

.app-header .logo {
  display: block;
  height: 40px;
  width: auto;
}

.app-header .where {
  padding-left: 20px;
  border-left: 1px solid var(--on-petrol-line);
  font-size: 12px;
  line-height: 1.35;
  color: var(--on-petrol-soft);
}

.app-header .where strong {
  display: block;
  font-size: 15px;
  font-weight: 700;
  color: #ffffff;
}

.app-header .account {
  margin-left: auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}

.app-header a.account-link {
  display: inline-flex;
  flex-direction: column;
  justify-content: center;
  min-height: var(--control);
  padding: 0 10px;
  font-size: 14px;
  line-height: 1.25;
  color: #ffffff;
  text-decoration: none;
}

.app-header a.account-link span {
  font-size: 12px;
  color: var(--on-petrol-soft);
}

.app-header button {
  font-size: 14px;
  color: #ffffff;
  background: transparent;
  border-color: #9cc0cb;
}

.app-header button.icon {
  width: var(--control);
  padding: 0;
}

.frame-body {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
}

.sidebar {
  flex: 0 0 var(--sidebar);
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 0 24px;
  background: var(--surface);
  border-right: 1px solid var(--panel-line);
}

.sidebar .search {
  padding: 0 16px 12px;
}

.sidebar .search input {
  border-radius: var(--radius-flush);
}

.sidebar .group-title {
  width: 100%;
  justify-content: flex-start;
  gap: 10px;
  min-height: 40px;
  padding: 0 16px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-faint);
  border: 0;
  border-radius: 0;
}

.sidebar .group-title svg {
  flex: none;
  transition: transform 120ms;
}

.sidebar .group-title[aria-expanded='false'] svg {
  transform: rotate(-90deg);
}

.sidebar ul {
  list-style: none;
  margin: 0 0 8px;
  padding: 0;
}

.sidebar li a {
  display: flex;
  align-items: center;
  min-height: var(--control);
  padding: 0 16px 0 36px;
  font-weight: 500;
  color: #2c4852;
  text-decoration: none;
  border-left: 4px solid transparent;
}

.sidebar li a:hover {
  background: var(--page);
}

.sidebar li a[aria-current='page'] {
  font-weight: 700;
  color: var(--petrol-deep);
  background: var(--teal-tint);
  border-left-color: var(--teal);
}

.sidebar .nothing {
  padding: 8px 16px;
  font-size: 14px;
  color: var(--ink-soft);
}

.frame-main {
  flex: 999 1 560px;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 8px;
  min-height: 40px;
  padding: 0 32px;
  font-size: 13px;
  color: var(--ink-soft);
  background: var(--band);
  border-bottom: 1px solid #c5d3d8;
}

.crumbs [aria-current='page'] {
  font-weight: 700;
  color: var(--petrol-deep);
}

main {
  flex: 1;
  width: 100%;
  padding: 28px 32px 48px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ---- Screen title ---- */

.screen-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px 24px;
  padding-bottom: 14px;
  border-bottom: 2px solid var(--petrol);
}

.screen-header .titles {
  flex: 1 1 320px;
  min-width: 0;
}

.eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--teal-deep);
}

h1 {
  margin-top: 2px;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--petrol-deep);
}

h2 {
  font-size: 16px;
  font-weight: 700;
  color: var(--petrol-deep);
}

.lead {
  font-size: 14px;
  color: var(--ink-soft);
}

/* ---- Panels, tables ---- */

.panel {
  background: var(--surface);
  border: 1px solid var(--panel-line);
  border-radius: var(--radius-panel);
  /* The band and the table header follow the corner of the panel. */
  overflow: hidden;
}

.panel > h2 {
  padding: 10px 20px;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-faint);
  background: var(--band);
  border-bottom: 1px solid var(--panel-line);
}

.panel-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 8px 20px;
  text-align: left;
}

thead th {
  padding-block: 10px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  color: #ffffff;
  background: var(--petrol);
}

tbody td {
  height: 52px;
  border-bottom: 1px solid var(--row-line);
}

tbody tr:last-child td {
  border-bottom: 0;
}

tbody td:first-child a {
  font-weight: 600;
  text-decoration-color: #9cc0cb;
  text-underline-offset: 3px;
}

time,
.numeric {
  font-variant-numeric: tabular-nums;
  color: var(--ink-soft);
}

.empty-value,
.muted {
  color: var(--ink-soft);
}

.tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 96px;
  padding: 3px 10px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--field-line);
  border-radius: var(--radius);
}

.tag.strong {
  font-weight: 700;
  color: #ffffff;
  background: var(--petrol);
  border-color: var(--petrol);
}

.tag.tint {
  color: var(--petrol-deep);
  background: var(--teal-tint);
  border-color: var(--teal);
}

/* The actions of a row: they keep the row at its height. */
td.actions {
  padding-block: 4px;
  white-space: nowrap;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.row-actions .button,
.row-actions button {
  padding: 0 14px;
  font-size: 14px;
}

.menu {
  position: fixed;
  z-index: 10;
  min-width: 220px;
  padding: 4px 0;
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--panel-line);
  border-radius: var(--radius);
  box-shadow: 0 6px 16px rgb(16 38 46 / 0.2);
}

.menu .button,
.menu button {
  justify-content: flex-start;
  width: 100%;
  font-weight: 500;
  color: var(--ink);
  border: 0;
  border-radius: 0;
}

.menu .button:hover,
.menu button:hover {
  background: var(--page);
}

.notice {
  padding: 28px 24px;
  text-align: center;
  color: var(--ink-soft);
  background: var(--surface);
  border: 1px solid var(--panel-line);
  border-radius: var(--radius-panel);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

/* ---- Forms ---- */

.form {
  display: grid;
  /* Two columns as soon as both fit, never more than two. */
  grid-template-columns: repeat(
    auto-fill,
    minmax(min(100%, max(var(--column), calc(50% - var(--column-gap) / 2))), 1fr)
  );
  align-items: start;
  gap: 20px var(--column-gap);
}

/* Only short fields share a row; everything else takes the whole width. */
.form > * {
  grid-column: 1 / -1;
}

.form > .field {
  grid-column: auto;
}

.form > .field:has(textarea) {
  grid-column: 1 / -1;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label,
legend {
  padding: 0;
  font-weight: 600;
}

.field-required {
  font-weight: 400;
  color: var(--ink-soft);
}

.hint {
  font-size: 13px;
  color: var(--ink-soft);
}

input:not([type='checkbox'], [type='radio']),
textarea,
select {
  width: 100%;
  min-height: var(--control);
  padding: 9px 12px;
  font: inherit;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--field-line);
  border-radius: var(--radius);
}

input[type='checkbox'],
input[type='radio'] {
  flex: none;
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: var(--petrol);
}

input[readonly] {
  background: var(--page);
}

[aria-invalid='true'] {
  border: 2px solid var(--danger) !important;
}

.field-error {
  font-weight: 600;
  color: var(--danger);
}

.rules {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 13px;
  color: var(--ink-soft);
}

.rules li {
  padding-left: 16px;
  position: relative;
}

.rules li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.62em;
  width: 6px;
  height: 2px;
  background: var(--field-line);
}

.rules li.kept {
  font-weight: 600;
  color: var(--teal-deep);
}

/* A check mark, drawn: no icon font and no image to fetch. */
.rules li.kept::before {
  left: 1px;
  top: 0.28em;
  width: 4px;
  height: 8px;
  background: none;
  border: solid var(--teal-deep);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.field-ok {
  font-weight: 600;
  color: var(--teal-deep);
}

.rules li.broken {
  font-weight: 700;
  color: var(--danger);
}

.rules li.broken::before {
  background: var(--danger);
}

fieldset {
  margin: 0;
  padding: 0;
  border: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.choice {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-height: var(--control);
  padding: 10px 0;
}

.choice > span {
  display: flex;
  flex-direction: column;
}

.form-problem {
  padding: 12px 16px;
  font-weight: 600;
  color: var(--danger);
  background: var(--surface);
  border: 2px solid var(--danger);
  border-radius: var(--radius-panel);
}

.form-problem p + p {
  margin-top: 4px;
  font-weight: 400;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

/* An action with an effect: what it does on one side, the button on the other. */
.action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--row-line);
}

.action-row:last-child {
  border-bottom: 0;
}

.action-row > div:first-child {
  flex: 1 1 320px;
}

/* ---- Record ---- */

.record {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, max(calc(var(--column) + var(--column-gap) / 2), 50%)), 1fr));
  gap: 0;
}

.record > div {
  position: relative;
  display: grid;
  grid-template-columns: minmax(140px, 220px) minmax(0, 1fr);
  gap: 4px 20px;
  padding: 14px 20px;
}

/* The line above each row runs to the edge of the panel, which clips it and hides the first one:
   it holds with one column or two, and with a last row that is half empty. */
.record > div::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 0;
  width: 100vw;
  border-top: 1px solid var(--row-line);
}

.record > div:has(.long-text) {
  grid-column: 1 / -1;
}

.record dt {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-faint);
}

.record dd {
  margin: 0;
}

.long-text {
  white-space: pre-wrap;
}

/* ---- Steps ---- */

.steps {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr));
  border: 1px solid var(--panel-line);
  border-radius: var(--radius-panel);
  background: var(--surface);
  overflow: hidden;
}

.steps li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  font-weight: 500;
  color: var(--ink-soft);
  border-right: 1px solid var(--panel-line);
}

.steps li:last-child {
  border-right: 0;
}

.steps .number {
  flex: none;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-soft);
  background: var(--page);
  border: 1px solid var(--field-line);
  border-radius: var(--radius);
}

.steps li.done {
  color: var(--petrol-deep);
  background: var(--band);
}

.steps li.done .number {
  color: #ffffff;
  background: var(--teal-deep);
  border-color: var(--teal-deep);
}

.steps li[aria-current='step'] {
  font-weight: 700;
  color: #ffffff;
  background: var(--petrol);
}

.steps li[aria-current='step'] .number {
  color: var(--petrol);
  background: #ffffff;
  border-color: #ffffff;
}

/* ---- Screens without a session ---- */

/* Two halves: the brand on one, the only thing to do on the other. */
.door {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.door-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: var(--petrol);
}

.door-brand .logo {
  display: block;
  width: min(360px, 70%);
  height: auto;
}

.door-side {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.door main {
  max-width: 560px;
  margin: 0 auto;
  justify-content: center;
}

.door.wide main {
  max-width: none;
}

.door-note {
  padding: 0 32px 20px;
  font-size: 13px;
  text-align: right;
  color: var(--ink-soft);
}

/* Narrow screens: the sidebar goes above the screen, at full width. */
@media (max-width: 820px) {
  .sidebar {
    flex-basis: 100%;
    border-right: 0;
    border-bottom: 1px solid var(--panel-line);
  }

  .crumbs,
  main {
    padding-inline: 16px;
  }

  .door {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }

  .door-brand {
    padding: 20px;
  }

  .door-brand .logo {
    width: auto;
    height: 40px;
  }

  .door-note {
    padding-inline: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }

  /* Without movement the bar stays still, half way. */
  .progress::before {
    animation: none;
  }
}

```
