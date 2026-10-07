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

This is a React 19 + Vite marketing/portal site for "LUNAR Hospitals" (working name `hms-vite-jsx`), styled with Tailwind v4 (via `@tailwindcss/vite`, imported through `src/styles/globals.css` — no `tailwind.config.js`). A real backend is being integrated role-by-role (see Auth below); most portal dashboard data is still mocked/static.

### Routing split: public site vs. portals

`src/app/App.jsx` defines two disjoint route trees under one `Router`:
- **Portal routes** (`/portal/patient`, `/portal/doctor`, `/portal/staff`, `/portal/pharmacist`, `/portal/admin`, `/portal/super_admin`) render standalone dashboard pages from `src/portals/<role>/pages/` with no shared Header/Footer/overlays. Note the folder for the last one is `src/portals/superadmin` (no underscore) while its route and role string are `super_admin` — don't assume the folder name matches the route segment.
- **Everything else** (`*`) renders inside `PageContainer`, wrapped with the global chrome: `Header`, `MobileNavigation`, `CommandPalette`, `AppointmentModal`, `AIDoctorBot`, `ScrollProgressBar`, `Footer`. The landing page (`/`) composes section components from `src/features/*/pages` and `src/features/*/sections`; `/login` renders `LoginPage`.

Role strings used throughout (route segments, `RoleSelector`, `authService`) are: `patient`, `doctor`, `staff`, `pharmacist`, `admin`, `super_admin`.

### Auth: real backend, per-role endpoints

`src/axios/axios.js` creates a shared `axiosInstance` (`baseURL` currently hardcoded to a LAN dev IP) whose request interceptor attaches `Authorization: Bearer <token>` from `sessionStorage.authToken`. `authService.login` (`src/features/auth/services/authService.js`) branches on role and calls a different endpoint per role (`/api/v1/auth/superadmin-login`, `/api/v1/auth/admin-login`, `/api/v1/auth/staff-login`, `/api/v1/pharmacist-auth/login`, `/api/v1/doctor-auth/login`, `/api/v1/patient-auth/login`) — each with a slightly different response envelope (`StatusCode`/`Message` vs `success`/`message`, `token` vs `accessToken`, nested `staff`/`pharmacist`/`doctor`/`patient` objects) that it normalizes into `{ user, token, refreshToken?, message }`. `useAuth` (`src/features/auth/hooks/useAuth.js`) calls this and persists `authToken`/`refreshToken` to `sessionStorage` on login, clearing them on logout — so auth state does survive a reload within axios's eyes, but there's no React-side rehydration of `user` on mount yet.

When adding or changing login behavior for a role, edit the matching branch in `authService.js` only — don't touch other roles' branches, since each mirrors a distinct, already-shipped backend contract.

### Feature-based structure

Code lives under `src/features/<domain>/` (e.g. `appointments`, `auth`, `campus`, `departments`, `doctors`, `facilities`, `home`, `services`, `stories`, `technology`, `wellness`), each typically split into `components/`, `pages/` or `sections/`, `data/`, `schemas/`, `hooks/`, `services/`. Cross-feature shared code lives in `src/components/` (further split into `layout`, `motion`, `ui`, `visual`), `src/hooks/`, `src/stores/`, `src/utils/`, `src/constants/`.

- Forms use `react-hook-form` + `zod` resolvers; validation schemas live in each feature's `schemas/` folder (e.g. `features/appointments/schemas/appointmentSchema.jsx`).
- Global ephemeral UI state (loader, active chapter, cursor mode, command palette, appointment/emergency modals, mobile nav, active speciality) lives in one Zustand store: `src/stores/uiStore.jsx`. Prefer adding to this store over introducing new local/context state for cross-component UI concerns.
- 3D/visual content (`src/components/visual/`) uses `three`; heavy libs (`three`, `framer-motion`, `lucide-react`, react core + router + zustand) are split into manual Vite chunks in `vite.config.js` — keep new heavy dependencies in mind for that chunking config.
- `@` is aliased to `src/` (see `vite.config.js`).

### Working with this codebase

Some files still carry large blocks of commented-out earlier versions of the code above the live implementation — `src/features/auth/services/authService.js` and `src/constants/navigation.jsx` currently do this. When editing these files, verify which block is the active export before making changes, and feel free to delete the dead commented block if you're already touching the file. (`src/app/App.jsx` has already been cleaned up this way — use it as the reference for what "clean" looks like.)
