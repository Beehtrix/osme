# Extractable components

## AppHeader
- Source: `src/web/src/shell.tsx` (Frame, `<header className="app-header">`)
- Category: layout
- Description: Petrol header with sidebar toggle, module logo, company and module name, account link and sign out
- Extractable props: moduleLabel (string), companyName (string), accountName (string)
- Hardcoded: logo image, button labels, all CSS

## Sidebar
- Source: `src/web/src/shell.tsx` (Frame, `<nav className="sidebar">`)
- Category: layout
- Description: 260px navigation grouped by module, foldable groups, search on top
- Extractable props: activeItem (string)
- Hardcoded: group names, option labels, chevron SVG, all CSS

## Door
- Source: `src/web/src/access.tsx` (Door)
- Category: layout
- Description: Frame of the screens without a session: petrol brand half with logo, form half, note
- Extractable props: wide (boolean, default: false)
- Hardcoded: logo image, note text, all CSS

## TextField
- Source: `src/web/src/forms.tsx`
- Category: basic
- Description: Label above a 44px input, optional hint and error
- Hardcoded: all CSS
