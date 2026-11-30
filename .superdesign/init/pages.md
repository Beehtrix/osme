# Pages

## Sign in (signed_out)
Entry: src/web/src/access.tsx (SignInScreen, lines 8-56)
Dependencies:
- src/web/src/access.tsx (Door)
  - src/web/src/brand/osme-logo-dark.svg
- src/web/src/forms.tsx (TextField, FormProblem, useSubmit)
  - src/web/src/password-rules.ts
- src/web/src/messages.ts
- src/web/src/api.ts
- src/web/src/styles.css (.door*, .form, .field, buttons, .hint)

## Initial setup (setup_required)
Entry: src/web/src/access.tsx (SetupScreen)
Dependencies: same as Sign in, plus PasswordField, RepeatField, PasswordRules (forms.tsx)

## Temporary password (mustChangePassword)
Entry: src/web/src/access.tsx (TemporaryPasswordScreen, PasswordForm)
Dependencies: same as Initial setup

## Document list / form / record (#/<document>)
Entry: src/web/src/screens.tsx
Dependencies:
- src/web/src/shell.tsx (Frame, ScreenHeader)
- src/web/src/fields.tsx
- src/web/src/forms.tsx
- src/web/src/useLoad.ts
- src/web/src/session.tsx
- src/web/src/messages.ts, api.ts, paths.ts, styles.css

## Users (#/users)
Entry: src/web/src/users.tsx
Dependencies:
- src/web/src/shell.tsx (ScreenHeader)
- src/web/src/forms.tsx
- src/web/src/useLoad.ts, session.tsx, messages.ts, api.ts, paths.ts, styles.css

## Roles (#/roles)
Entry: src/web/src/roles.tsx
Dependencies: same shape as Users

## Access settings (#/access-settings)
Entry: src/web/src/settings.tsx
Dependencies: shell.tsx (ScreenHeader), forms.tsx, useLoad.ts, messages.ts, api.ts, styles.css
