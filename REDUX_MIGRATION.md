# HMS Redux migration

## Run locally

From this project directory in VS Code (Node 22 recommended, as for the original project):

```bash
npm install
npm run test:redux
npm run dev
npm run build
```

Use **npm install**, not npm ci, on the first installation. The original `package-lock.json` is retained as a baseline for the existing dependencies. The package manifest now adds `@reduxjs/toolkit` and `react-redux` and removes Zustand. The npm registry was unreachable in the migration environment (`EAI_AGAIN`), so the lockfile could not be refreshed. `npm install` will regenerate it; commit the resulting lockfile to your repository. The ZIP does not contain node_modules or build output.

## Three Redux principles

1. **Single source of truth:** `src/redux/store.js` uses Redux Toolkit `configureStore` and one combined root reducer; `src/main.jsx` installs one React Redux Provider. Role bundles register their initial data when loaded, not by creating another store.
2. **State is read-only:** each module has namespaced action creators in `src/redux/actions/`. Existing module operations and field setters dispatch Redux thunks and plain actions. React reads state through `useSelector`. Request work, storage, timers and callbacks execute outside reducers.
3. **Pure reducers:** `src/redux/reducers/` contains nine registered module reducers, built using the shared immutable `createModuleReducer.js` factory. They return new state for field, patch, page data and reset actions without calling APIs or browser storage.

| Module | Redux key | Migration |
| --- | --- | --- |
| Super Admin | superAdmin | HMSContext shared fields; user management and appointment page data |
| Admin | admin | AdminContext shared fields; paged lists, pharmacist list and settings data |
| Doctor | doctor | Entire former Zustand store; appointments, consultation, profile, prescriptions, availability, EMR, notifications; additional page data |
| Patient | patient | PatientContext shared fields; profile, appointments, doctors, documents, prescriptions, notifications, billing; booking lists and triage data |
| Pharmacist | pharmacist | Entire former Zustand store; medicine/prescription/demo operations and API inventory, supplier, expiry, purchase order, goods receipt and stock alert page data |
| Staff | staff | Staff dashboard shared business collections, tasks, queues, admissions, navigation and alerts |
| Landing | landing | Public doctor catalog, departments, specialties, loading/error state, and booking lookups |
| Authentication | auth | Shared user, authentication status, login loading/error, synchronized with existing browser session; token remains outside Redux |
| UI | ui | Entire former global Zustand UI store |

## Folder layout

```
src/redux/
  store.js
  moduleManifest.js
  createModuleReducer.js
  moduleState.js
  authSession.js
  actions/       # 9 module-specific action maps
  reducers/      # 9 module-specific reducer configurations
```

Existing Context provider and store hook interfaces are retained as compatibility controllers so that existing components do not require a wholesale rewrite. They no longer own separate shared React/Zustand state. Their original API workflows continue to call the same service functions. Existing file names such as `useDoctorStore.js` are retained, but their implementation now dispatches to Redux. Page-specific server collections are scoped to mounted instances under the appropriate module's `pages` key; they are removed when the page unmounts. The former landing in-flight promises are kept outside Redux. Component-local temporary form fields, passwords, visual controls, DOM refs and upload objects remain outside Redux. No new backend endpoints have been added.

### Example

```js
// Plain action and reducer transition
import { store } from './src/redux/store.js';
import { adminActions } from './src/redux/actions/adminActions.js';
store.dispatch(adminActions.setPatients([{ id: 1, name: 'Test patient' }]));
console.log(store.getState().admin.patients);
```

For existing doctor operations, the UI can continue using `useDoctorStore()`; its commands now dispatch Redux thunks, with named Redux actions for state transitions. Context controllers likewise use Redux field setters. API workflows have intentionally not been rewritten into individual `createAsyncThunk` functions to minimize regression risk.

## Validation performed

- Parsed all 324 JavaScript/JSX source files with the TypeScript parser: zero syntax diagnostics.
- `node --test tests/reducers.test.mjs`: 9/9 passed. These are isolated pure reducer factory tests using test action creators, not full portal or Redux Toolkit integration tests.
- Source scan: no active Zustand imports remain.
- Dependency installation failed because npm registry DNS was unavailable. `npm run build` could not start (Vite not installed), and Redux Toolkit integration tests in `tests/redux.test.mjs` could not load the dependency. Live API and browser end-to-end tests were not run.

## Before deploying

1. Install dependencies and regenerate the lockfile.
2. Run all Redux tests and the production build.
3. Verify login/logout, role routing, registration, pagination, appointment booking and rescheduling, consultation and prescriptions, pharmacy CRUD, staff demo operations and public booking in the browser using test accounts.
4. Confirm no sensitive data is retained across users. Redux DevTools is disabled. Existing legacy browser-storage behavior was largely preserved to avoid unexpected data loss (including pre-existing patient/superadmin caches and staff/pharmacy demo persistence); this migration is not a security audit and does not guarantee cross-account isolation of these caches. Review or replace those caches before production use. In-memory module state resets on session exit/change, but legacy caches may restore data. Existing backend permissions and session mechanisms are unchanged.

The original API URLs, UI markup and asset files have been retained; no live endpoint behavior is claimed verified.
