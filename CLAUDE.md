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

This is a React 19 + Vite marketing/portal site for "LUNAR Hospitals" (working name `hms-vite-jsx`), styled with Tailwind v4 (via `@tailwindcss/vite`, imported through `src/styles/globals.css` — no `tailwind.config.js`). A real backend is being integrated one role at a time (see Auth below). Some portal data now comes from the API and some is still mock data from `src/portals/<role>/data/`.

### Routing split: public site vs. portals

`src/app/App.jsx` defines two disjoint route trees under one `Router`:
- **Portal routes** (`/portal/patient`, `/portal/doctor`, `/portal/staff`, `/portal/pharmacist`, `/portal/admin`, `/portal/super_admin`) render standalone dashboard pages from `src/portals/<role>/pages/` with no shared Header/Footer/overlays. Note the folder for the last one is `src/portals/superadmin` (no underscore) while its route and role string are `super_admin` — don't assume the folder name matches the route segment.
- **Everything else** (`*`) renders inside `PageContainer`, wrapped with the global chrome: `Header`, `MobileNavigation`, `CommandPalette`, `AppointmentModal`, `AIDoctorBot`, `ScrollProgressBar`, `Footer`. The landing page (`/`) composes section components from `src/features/*/pages` and `src/features/*/sections`; `/login` renders `LoginPage`.

Role strings used throughout (route segments, `RoleSelector`, `authService`) are: `patient`, `doctor`, `staff`, `pharmacist`, `admin`, `super_admin`.

### Auth: real backend, per-role endpoints

`src/axios/axios.js` creates the shared `axiosInstance`. Its `baseURL` is `VITE_API_BASE_URL` (with a LAN dev IP as the fallback) and already ends in `/api/v1`, so the request interceptor strips a leading `/api/v1` from request URLs. Callers may write paths either way. The interceptor attaches `Authorization: Bearer <sessionStorage.authToken>` to every request unless the request sets `skipAuth: true` (login calls do). Register calls are not skipped, so an Admin or Super Admin registering a patient through `/patient-auth/register` sends its token. The response interceptor handles any 401 from a non-login/register URL by clearing the session and hard-redirecting to `/login`. `authService.login` (`src/features/auth/services/authService.js`) branches on role and calls a different endpoint per role (`/api/v1/auth/superadmin-login`; admin tries `/admin-auth/login` first and falls back to `/auth/admin-login` on 404, reading the account from `data.user` or `data`; `/api/v1/auth/staff-login`, `/api/v1/pharmacist-auth/login`, `/api/v1/doctor-auth/login`, `/api/v1/patient-auth/login`) — each with a slightly different response envelope (`StatusCode`/`Message` vs `success`/`message`, `token` vs `accessToken`, nested `staff`/`pharmacist`/`doctor`/`patient` objects) that it normalizes into `{ user, token, refreshToken?, message }`. `useAuth` (`src/features/auth/hooks/useAuth.js`) calls this and saves `authToken`, `refreshToken` and `authUser` (JSON) to `sessionStorage`; it also rehydrates `user` from `authUser` on mount. Portal routes are wrapped in `ProtectedRoute` (`src/components/auth/ProtectedRoute.jsx`), which checks the token and `authUser.role` and redirects a user with the wrong role to their own portal. The backend may return `superadmin` or `super_admin`, and the guard treats them as the same role. Several portal stores and pages read `authUser` directly from `sessionStorage`, so keep its shape stable.

When adding or changing login behavior for a role, edit the matching branch in `authService.js` only — don't touch other roles' branches, since each mirrors a distinct, already-shipped backend contract.

### Portal data layer

Each portal has its own way of handling state, so check the portal's folder before adding API calls:
- **Super admin:** the `HMSContext` context, plus the `superAdmin*` services in `src/services/`
- **Admin:** the `AdminContext` context and `adminService`
- **Patient:** the `PatientContext` context
- **Doctor:** the `useDoctorStore` Zustand store
- **Pharmacist:** the `pharmacyStore` Zustand store and `pharmacyService`

API calls shared across portals live in `src/services/`. All of them go through `axiosInstance`. The super admin registration modals share live validation through `src/portals/superadmin/hooks/useFormValidation.js` and `FormValidationAlert`, not through react-hook-form.

### Admin portal and its backend contract

The admin portal (`src/portals/admin/`) is built against backend API guides that change often, and the dev server often runs an older build than the latest guide. So `adminService.js` accepts both the old and the new response shapes. Keep that compatibility when the guide changes.

- **List envelope:** list endpoints return `{ success, data: [...], meta: { total, page, pageSize, totalPages, overallTotal } }`. Rows come back in PascalCase (`PatientId`) or snake_case (`first_name`). `camelKeys` converts them, then `normalizePatientRecord` / `normalizeDoctorRecord` build the shape the views read. The normalizers emit both camel and PascalCase keys, because the detail modals and the dashboard read both.
- **Server-side paging and search:** the Patient and Doctor tables don't filter in the browser. They call `getPatientsPage` / `getDoctorsPage` through `hooks/usePagedList.js`, which debounces the fetch and passes `page`, `pageSize`, `search` and `filter[Column]=value`. The column names in filters are the backend's (`BloodGroup`, `Specialization`), and an unknown column returns 400. Reset to page 1 when the search or a filter changes.
- **Defaults:** `/admin-profile/patients` returns only page 1 (10 rows) when no page is sent. So `AdminContext.patients` is the newest 10 patients only; use `patientsTotal` (`meta.overallTotal`) for counts. Export CSV pages through everything with `getAllPatients`. Don't send `pageSize` above 100 (422). `/doctor-profiles` without paging returns every doctor; it's used for dropdowns and reports. Don't use `/admin-profile/doctors` for the roster, because it returns one row per availability slot.
- **Patient writes:** register goes through `POST /patient-auth/register`. It reuses the Super Admin `PatientRegistrationModal` by providing an `HMSContext` value from `AdminRegistrationModals.jsx`. That wrapper also adapts the request (it splits `fullName` into `firstName`/`lastName`) and turns the backend's field errors into messages. Edit goes through `PUT /admin-profile/patients/:id`. The PUT clears any optional field left out, so send the full record, including fields the form doesn't show (`height`, `weight`, `allergies`). Send empty optional fields as `null`, not `""`.
- **Shared modal hooks:** `PatientRegistrationModal` reads the optional context values `specializations` and `fetchDoctorsBySpecialization`. When a portal provides them, the Speciality dropdown loads from the API and picking a speciality reloads Attending Doctor. Without them it keeps the static `HOSPITAL_DEPARTMENTS` list and the full doctor list (Super Admin). `fetchDoctorsBySpecialization` must be a stable reference, or the modal's effect re-runs on every render.
- **Admin's own profile:** `AdminSettingsView` uses `GET`/`POST`/`PUT /admin-profile`. A GET 404 "Admin profile not found." means no profile yet, so the page shows a create form. A 404 "Route not found" means the API isn't deployed, so it shows an error rather than a create form.
- **Testing:** the backend is shared, so read endpoints are safe to probe, but don't send real POST/PUT requests to it to test.

### Feature-based structure

Code lives under `src/features/<domain>/` (e.g. `appointments`, `auth`, `campus`, `departments`, `doctors`, `facilities`, `home`, `services`, `stories`, `technology`, `wellness`), each typically split into `components/`, `pages/` or `sections/`, `data/`, `schemas/`, `hooks/`, `services/`. Cross-feature shared code lives in `src/components/` (further split into `layout`, `motion`, `ui`, `visual`), `src/hooks/`, `src/stores/`, `src/utils/`, `src/constants/`.

- Forms use `react-hook-form` + `zod` resolvers; validation schemas live in each feature's `schemas/` folder (e.g. `features/appointments/schemas/appointmentSchema.jsx`).
- Global ephemeral UI state (loader, active chapter, cursor mode, command palette, appointment/emergency modals, mobile nav, active speciality) lives in one Zustand store: `src/stores/uiStore.jsx`. Prefer adding to this store over introducing new local/context state for cross-component UI concerns.
- 3D/visual content (`src/components/visual/`) uses `three`; heavy libs (`three`, `framer-motion`, `lucide-react`, react core + router + zustand) are split into manual Vite chunks in `vite.config.js` — keep new heavy dependencies in mind for that chunking config.
- `@` is aliased to `src/` (see `vite.config.js`).

### Working with this codebase

`src/constants/navigation.jsx` still has commented-out earlier code above the live implementation. Before editing it, check which block is the active export, and delete the dead block if you're already changing the file. `src/app/App.jsx` and `authService.js` have already been cleaned up this way.

The fallback base URL in `src/axios/axios.js` points at whichever dev server or tunnel the developer is using that day, and it's usually modified locally. Don't change it unless asked, and don't commit it as part of unrelated work.

Changes asked for in one portal should stay in that portal's folder. When shared code has to change (for example the Super Admin `PatientRegistrationModal`, which the admin portal reuses), make the change optional, so the other portal's behavior stays the same.
