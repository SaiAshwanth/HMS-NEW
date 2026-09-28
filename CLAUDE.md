# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start Vite dev server
npm run build     # production build
npm run preview   # preview a production build locally
```

There is no test runner, lint script, or type checker configured in this project.

## Architecture

This is a React 19 + Vite marketing/portal site for "LUNAR Hospitals" (working name `hms-vite-jsx`), styled with Tailwind v4 (via `@tailwindcss/vite`, imported through `src/styles/globals.css` — no `tailwind.config.js`). No backend exists yet; `authService` and dashboard data are mocked.

### Routing split: public site vs. portals

`src/app/App.jsx` defines two disjoint route trees under one `Router`:
- **Portal routes** (`/portal/patient`, `/portal/doctor`, `/portal/staff`, `/portal/pharmacist`, `/portal/super_admin`) render standalone dashboard pages from `src/portals/<role>/pages/` with no shared Header/Footer/overlays.
- **Everything else** (`*`) renders inside `PageContainer`, wrapped with the global chrome: `Header`, `MobileNavigation`, `CommandPalette`, `AppointmentModal`, `AIDoctorBot`, `ScrollProgressBar`, `Footer`. The landing page (`/`) composes section components from `src/features/*/pages` and `src/features/*/sections`; `/login` renders `LoginPage`.

Role strings used throughout (route segments, `RoleSelector`, mock auth) are: `patient`, `doctor`, `staff`, `pharmacist`, `super_admin`.

### Feature-based structure

Code lives under `src/features/<domain>/` (e.g. `appointments`, `auth`, `departments`, `doctors`, `facilities`, `home`, `services`, `stories`, `technology`, `wellness`), each typically split into `components/`, `pages/` or `sections/`, `data/`, `schemas/`, `hooks/`, `services/`. Cross-feature shared code lives in `src/components/` (further split into `layout`, `motion`, `ui`, `visual`), `src/hooks/`, `src/stores/`, `src/utils/`, `src/constants/`.

- Forms use `react-hook-form` + `zod` resolvers; validation schemas live in each feature's `schemas/` folder (e.g. `features/appointments/schemas/appointmentSchema.jsx`).
- Global ephemeral UI state (loader, active chapter, cursor mode, command palette, appointment/emergency modals, mobile nav, active speciality) lives in one Zustand store: `src/stores/uiStore.jsx`. Prefer adding to this store over introducing new local/context state for cross-component UI concerns.
- `authService` (`src/features/auth/services/authService.js`) is a mocked async login (any non-empty email/password resolves); `useAuth` wraps it with loading/error/user state but does not persist a token or session — there is no real auth/authorization yet.
- 3D/visual content (`src/components/visual/`) uses `three`; heavy libs (`three`, `framer-motion`, `lucide-react`, react core + router + zustand) are split into manual Vite chunks in `vite.config.js` — keep new heavy dependencies in mind for that chunking config.
- `@` is aliased to `src/` (see `vite.config.js`).

### Working with this codebase

Several files (`src/app/App.jsx`, `src/features/auth/pages/LoginPage.jsx`, `src/constants/navigation.jsx`) contain large blocks of commented-out earlier versions of the code above the live implementation. When editing these files, verify which block is the active export before making changes, and feel free to delete the dead commented block if you're already touching the file.
