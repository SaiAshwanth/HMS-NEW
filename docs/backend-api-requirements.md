# Hospital Management System — Frontend Status & Backend API Requirements

**Project:** LUNAR Hospitals HMS (React 19 + Vite, Redux Toolkit, Tailwind v4)
**Branch:** `development_code_v2`
**Reference:** Team-lead requirements flowchart ("Hospital Management Platform")
**Purpose:** Show the team lead what is complete, what was pending, what has now been built as static UI, and exactly which backend APIs are required to convert the static modules to dynamic without UI changes.

> **How to read the status column**
> - ✅ **Live (API)** — real backend integration, dynamic data.
> - 🟨 **Static UI (dummy data)** — complete UI built this round; data is seeded in Redux from local dummy rows until the listed API exists.
> - ⬜ **Not started / external** — needs a decision, credentials, or a device/infra integration.

---

## 1. What was already done (before this round) — live with backend

| Area | Module | Status | Where in code |
|---|---|---|---|
| Auth | Login per role (super_admin, admin, staff, pharmacist, doctor, patient) | ✅ Live | `src/features/auth/services/authService.js` |
| Auth | Protected routes, token attach, 401 logout/redirect | ✅ Live | `src/axios/axios.js`, `src/components/auth/ProtectedRoute.jsx` |
| Public site | Landing page, Header/Footer, Appointment modal, AI bot, command palette | ✅ Live | `src/features/*`, `src/components/layout/*` |
| Patient | Register, username/patient-exists checks, profile (GET/PUT) | ✅ Live | `src/portals/patient/services/patientService.js` |
| Patient | Doctors/departments list, book / list / cancel / reschedule appointments, doctor slots | ✅ Live | `patientService.js`, `doctorAvailabilityService.js` |
| Patient | Documents upload/list/download/delete, prescriptions list/detail | ✅ Live | `patientService.js` |
| Patient | Billing UI (invoices computed from appointments, local pay flow) | 🟨 UI live, payment gateway pending | `src/portals/patient/components/Payments.jsx` |
| Doctor | Profile (GET/PUT), doctor-profiles CRUD, register | ✅ Live | `src/portals/doctor/services/doctorService.js`, `src/services/doctorProfileService.js` |
| Doctor | Appointments list + status flow, availability slots CRUD | ✅ Live | `doctorService.js`, `doctorAvailabilityService.js` |
| Doctor | Consultation, EMR, IPD, Emergency, Schedule screens | ✅ UI live (mostly local store) | `src/portals/doctor/pages/*` |
| Doctor | Prescriptions CRUD, refill/cancel/delete, presets, medicines | ✅ Live | `src/services/prescriptionService.js` |
| Pharmacist | Profile (GET/PUT), full department UI (inventory, dispensing, orders, suppliers, returns, expiry, audit, reports) | ✅ UI live; profile API live, rest local store | `src/portals/pharmacist/*` |
| Admin | Patients (paged list, register, edit), Doctors roster, Pharmacists list/detail | ✅ Live | `src/portals/admin/services/adminService.js` |
| Admin | Appointments list/detail/reschedule/status/create, profile (GET/POST/PUT) | ✅ Live | `adminService.js` |
| Admin | Dashboard, Reports (summary), Settings (profile) | ✅ Live | `src/portals/admin/components/*` |
| Super Admin | Patients, Doctors, Pharmacists, Users, Appointments, Search, Audit Logs, Beds views | ✅ Live | `src/services/superAdmin*Service.js` |
| Staff | Dashboard, Patients, Appointments, OPD, Admissions, Tasks, Departments, Reports | 🟨 UI complete, fully local (Redux + localStorage demo) | `src/portals/staff/*` |
| Redux | One Toolkit store, 9 role slices, `useReduxField` / `useReduxPageState` | ✅ Live | `src/redux/*` |

## 2. What was pending vs the flowchart — and what was built this round

Every module below now has a **complete static UI in the same design/pattern as its portal**, with dummy data held in Redux (page state). Nothing in the existing integrations was changed except: AdminContext seeds, two "API pending" flags flipped to show the seeded rows, sidebar nav additions, and dashboard switch cases.

### 2.1 Admin portal (`/portal/admin`) — `src/portals/admin/`

| Module | Before | Built this round | Data source now |
|---|---|---|---|
| Billing & Invoices | UI existed but hidden behind `ApiPendingNotice` (empty) | ✅ Shown with seeded invoices, KPIs, search/status filter | `data/adminStaticData.js` → AdminContext `billingRecords` |
| Medical Inventory | Same hidden placeholder | ✅ Shown with seeded SKU rows, stock/thresholds | `inventoryItems` |
| Pharmacy & Supplies | View + sidebar entry commented out | ✅ Re-enabled, seeded medicines | `pharmacyItems` |
| Laboratory & Diagnostics | View + sidebar entry commented out | ✅ Re-enabled, seeded lab orders | `labOrders` |
| Radiology & Imaging | View + sidebar entry commented out | ✅ Re-enabled, seeded imaging orders | `radiologyOrders` |
| Emergency / Casualty | Missing | ✅ New view (triage board) | `components/AdminStaticModules.jsx` |
| Operation Theatre | Missing | ✅ New view (OT schedule) | `AdminStaticModules.jsx` |
| Blood Bank | Missing | ✅ New view (group stock, critical alerts) | `AdminStaticModules.jsx` |
| Insurance / TPA | Missing | ✅ New view (claims list) | `AdminStaticModules.jsx` |
| HR & Employees | Missing | ✅ New view (employee roster) | `AdminStaticModules.jsx` |
| Ambulance | Missing | ✅ New view (fleet + trips) | `AdminStaticModules.jsx` |
| Assets & Maintenance | Missing | ✅ New view (equipment register) | `AdminStaticModules.jsx` |
| Helpdesk & Support | Missing | ✅ New view (ticket list) | `AdminStaticModules.jsx` |
| Housekeeping | Missing | ✅ New view (cleaning tasks) | `AdminStaticModules.jsx` |
| Document Management | Missing | ✅ New view (documents list) | `AdminStaticModules.jsx` |

### 2.2 Super Admin portal (`/portal/super_admin`) — `src/portals/superadmin/components/SuperAdminStaticModules.jsx`

| Module | Before | Built this round |
|---|---|---|
| MFA / OTP (Authentication & Access Mgmt) | Missing | ✅ New view — enrolment per user |
| Roles & Permissions matrix | Partial (`RolesManagementView` = department mapping) | ✅ Permission matrix view added |
| Security Events | Missing (Audit Logs existed) | ✅ New view — logins, lockouts, alerts |
| System Settings | Missing | ✅ New view — config keys |
| Platform: Notifications / Email / SMS-OTP / WhatsApp | Missing | ✅ New combined view with per-channel status |
| Platform: File Storage | Missing | ✅ New view — file/bucket list |
| Platform: Scheduler / Background Jobs | Missing | ✅ New view — job list + last-run status |
| Platform: External Integrations / API Gateway | Missing | ✅ New view — gateway status board |

### 2.3 Staff portal (`/portal/staff`) — `src/portals/staff/pages/StaffStaticViews.jsx`

| Module | Before | Built this round |
|---|---|---|
| Emergency / Casualty | Missing | ✅ Triage board (uses existing `ui.jsx` primitives) |
| Laboratory | Missing | ✅ Sample/test status board |
| Radiology / Imaging | Missing | ✅ Imaging schedule board |
| Blood Bank | Missing | ✅ Group stock board |
| Helpdesk & Support | Modal only | ✅ Tickets board |

### 2.4 Patient portal (`/portal/patient`) — `src/portals/patient/components/PatientStaticModules.jsx`

| Module | Before | Built this round |
|---|---|---|
| Lab Reports | Only generic documents | ✅ Dedicated lab reports list |
| Radiology Reports | Only generic documents | ✅ Dedicated imaging reports list |
| Insurance / TPA | Missing | ✅ Policies + claim status |
| Diet & Nutrition | Missing | ✅ Daily meal-plan cards |
| Ambulance | Missing | ✅ Services + contact + "Book with pickup" → booking tab |

### 2.5 Doctor portal (`/portal/doctor`) — `src/portals/doctor/pages/DoctorStaticPages.jsx`

| Module | Before | Built this round |
|---|---|---|
| Laboratory Orders | Order modal only (UI) | ✅ Orders page with result status |
| Radiology Orders | Missing | ✅ Orders page with findings status |

### 2.6 Pharmacist portal (`/portal/pharmacist`)

No new pages needed — the flowchart's Pharmacist scope (Dispense Medicine, Inventory, Prescriptions, Reports) already exists as a complete UI (`pages/Dispensing, Inventory, Prescriptions, Reports, PurchaseOrders, Suppliers, Returns, ExpiryTracking, StockAlerts, StockMovements, GoodsReceived, MedicineTransfers, Documents, Audit, Notifications`). Only its profile is API-backed today; the rest runs on the local Redux store. APIs needed are listed in §4.8.

## 3. Patterns used (so integration is a data-source swap only)

- **Redux is the single source of state.** Role slices already existed (`admin`, `superAdmin`, `staff`, `patient`, `doctor`, …). New static lists use the already-shipped `useReduxPageState(module, key, seed)` hook — same pattern as `AdminDoctorsView`, `AdminSettingsView`, `AppointmentWizard`. No new reducers/actions were created.
- **Admin seeded fields** (`billingRecords`, `pharmacyItems`, `labOrders`, `radiologyOrders`, `inventoryItems`) are the *existing* AdminContext fields — the pre-built views already consumed them; they were simply empty. Seeding them in `registerModule` made the existing tables render with zero view changes (except flipping `BILLING_API_PENDING` / `INVENTORY_API_PENDING` to `false`).
- **Every static view shows a visible badge:** `Static demo data — API pending`, so reviewers never mistake dummy rows for live data.
- **When an API arrives:** replace the seed/import with a service call in the same file, keep the row shape (documented in §4), and remove the badge. No layout or route changes are needed.
- **Untouched:** auth flows, axios interceptors, all live service files, and every already-integrated screen. Verified: `npm run build` ✅ and `npm run test:redux` ✅ (12/12).

## 4. Backend APIs required (prioritised)

Base URL convention already used by the frontend: `VITE_API_BASE_URL` ending in `/api/v1`, `Authorization: Bearer <token>` on all non-auth calls. Suggested paths below follow existing naming (`/admin/...`, `/superadmin/...`, `/patient-...`, `/doctor-...`).

### P0 — needed to make this round's static modules dynamic

| # | Module (portal) | API required | Frontend integration point |
|---|---|---|---|
| 1 | Billing & Invoices (Admin) | `GET /admin/billing?page&status&search` → invoice rows `{invoiceNumber, patientName, patientId, department, date, amount, paidAmount, paymentMethod, status, services}`; totals summary | `AdminBillingView.jsx` ← `billingRecords` in `AdminContext.jsx` |
| 2 | Medical Inventory (Admin) | `GET /admin/inventory` → `{itemCode, itemName, category, currentStock, unit, minThreshold, supplier, status}` | `AdminInventoryView.jsx` ← `inventoryItems` |
| 3 | Pharmacy formulary (Admin) | `GET /admin/pharmacy` → `{code, name, category, stock, unit, price, expiryDate, status}` | `AdminPharmacyView.jsx` ← `pharmacyItems` |
| 4 | Laboratory orders (Admin, Doctor, Staff) | `GET /lab-orders?role=admin|doctor|staff` → `{orderNumber, testName, category, sampleType, patientName, patientId, doctorName, priority, status, result}`; `POST` from doctor consultation | `AdminLaboratoryView.jsx`, `DoctorStaticPages.jsx`, `StaffStaticViews.jsx` |
| 5 | Radiology orders (Admin, Doctor, Staff) | `GET /radiology-orders` → `{orderNumber, modality, priority, patientName, patientId, scanRoom, scheduledTime, status, findings}` | `AdminRadiologyView.jsx`, `DoctorStaticPages.jsx`, `StaffStaticViews.jsx` |
| 6 | Emergency / Casualty (Admin, Staff) | `GET /emergency/cases` → `{caseId, patientName, patientId, complaint, triage, department, doctor, arrivedAt, status}` | `AdminStaticModules.jsx`, `StaffStaticViews.jsx` |
| 7 | Operation Theatre (Admin) | `GET /operation-theatre` → `{surgeryId, procedure, patientName, patientId, surgeon, anaesthetist, theatre, scheduledAt, status}` | `AdminStaticModules.jsx` |
| 8 | Blood Bank (Admin, Staff) | `GET /blood-bank/stock` → `{bloodGroup, unitsAvailable, unitsReserved, criticalLevel}`; donor/request endpoints later | `AdminStaticModules.jsx`, `StaffStaticViews.jsx` |
| 9 | Insurance / TPA (Admin, Patient) | `GET /insurance/claims` (admin) + `GET /patient-insurance` (own policies/claims) → `{claimId, patientName, insurer, policyNo, amount, status}` | `AdminStaticModules.jsx`, `PatientStaticModules.jsx` |
| 10 | HR & Employees (Admin) | `GET /admin/employees` → `{empId, name, role, department, phone, status}` | `AdminStaticModules.jsx` |
| 11 | Ambulance (Admin, Patient) | `GET /ambulance/trips` → `{tripId, vehicle, driver, patientName, from, to, status, time}`; patient booking endpoint | `AdminStaticModules.jsx`, `PatientStaticModules.jsx` |
| 12 | Assets & Maintenance (Admin) | `GET /assets` → `{assetId, name, category, location, condition, lastService}` | `AdminStaticModules.jsx` |
| 13 | Helpdesk (Admin, Staff) | `GET /helpdesk/tickets` → `{ticketId, subject, category, raisedBy, priority, status}`; `POST` to raise | `AdminStaticModules.jsx`, `StaffStaticViews.jsx` |
| 14 | Housekeeping (Admin) | `GET /housekeeping/tasks` → `{taskId, area, task, assignedTo, status, scheduledAt}` | `AdminStaticModules.jsx` |
| 15 | Documents (Admin) | `GET /documents` → `{docId, title, type, patientName, uploadedBy, uploadedAt, size}` (patient documents API already exists; admin needs the cross-patient list) | `AdminStaticModules.jsx` |
| 16 | Staff portal core (Staff) | `GET/POST /staff/patients`, `/staff/appointments`, `/staff/opd-queue`, `/staff/admissions`, `/staff/tasks` — same shapes the staff UI already renders from localStorage | `src/portals/staff/pages/StaffDashboard.jsx` (seed source only) |
| 17 | Patient lab/radiology reports | `GET /patient-reports?kind=lab|radiology` → `{title, date, doctor, status, highlights}` (or extend existing documents API with a `kind` filter) | `PatientStaticModules.jsx`, `ViewReports.jsx` |
| 18 | Patient diet plan | `GET /patient-diet-plan` → `{meal, plan, calories, note}` per day | `PatientStaticModules.jsx` |

### P1 — platform services (Super Admin)

| # | Module | API / infra required | Integration point |
|---|---|---|---|
| 19 | MFA / OTP | Enrol/verify endpoints + TOTP/SMS-OTP provider keys; `GET /superadmin/mfa` → `{userName, role, method, status, lastVerified}` | `SuperAdminStaticModules.jsx` |
| 20 | Roles & Permissions | `GET /superadmin/permissions` → role × module × read/write/delete matrix (persisted, editable) | `SuperAdminStaticModules.jsx` (`RolesManagementView` already covers department mapping live) |
| 21 | Security Events | `GET /superadmin/security-events` → `{event, severity, source, time, action}` (login/lockout audit feed) | `SuperAdminStaticModules.jsx` |
| 22 | System Settings | `GET/PUT /superadmin/settings` → key/value config | `SuperAdminStaticModules.jsx` |
| 23 | Notifications / Email / SMS / WhatsApp | Provider credentials (SMTP, MSG91/Twilio, WhatsApp Business API) + `GET /superadmin/notification-channels` → channel status; template APIs | `SuperAdminStaticModules.jsx` |
| 24 | File Storage | Object storage (S3-compatible) + signed-URL endpoints; `GET /superadmin/files` → `{fileId, name, bucket, size, uploadedBy, uploadedAt}` | `SuperAdminStaticModules.jsx` (patient documents already upload/download live) |
| 25 | Scheduler / Jobs | Job runner with status API; `GET /superadmin/jobs` → `{jobName, schedule, lastRun, status}` | `SuperAdminStaticModules.jsx` |
| 26 | Integrations / API Gateway | Gateway config + health checks; payment gateway (Razorpay/Stripe) keys for patient billing | `SuperAdminStaticModules.jsx`, `Payments.jsx` |

### P2 — remaining pharmacist + doctor depth

| # | Module | API required | Integration point |
|---|---|---|---|
| 27 | Pharmacist inventory/orders | `GET/POST /pharmacy/...` for medicines, purchase orders, suppliers, dispensing, returns, transfers, stock movements, expiry — shapes already defined in `src/portals/pharmacist/data/*` | `pharmacyService.js` (profile already live) |
| 28 | Doctor consultation depth | Persist consultation notes, ward rounds, emergency case actions (currently local store) | `src/portals/doctor/stores/useDoctorStore.js`, `doctorService.js` |
| 29 | Payment gateway settlement | Create-order / verify-payment endpoints so patient "Pay" is a real charge, and Admin billing reflects settlements | `Payments.jsx`, `AdminBillingView.jsx` |
| 30 | External integrations (flowchart left rail) | Government portals, Lab/Radiology device (HL7/DICOM) feeds — needs infra decision, no UI blocked | — |

## 5. Files changed in this round

**New files (static modules):**
- `src/portals/admin/data/adminStaticData.js` — all Admin dummy rows
- `src/portals/admin/components/AdminStaticModules.jsx` — Emergency, OT, Blood Bank, Insurance, HR, Ambulance, Assets, Helpdesk, Housekeeping, Documents
- `src/portals/superadmin/components/SuperAdminStaticModules.jsx` — MFA, Permissions, Security, Settings, Notifications, Files, Scheduler, Integrations
- `src/portals/staff/pages/StaffStaticViews.jsx` — Emergency, Lab, Radiology, Blood Bank, Helpdesk
- `src/portals/patient/components/PatientStaticModules.jsx` — Lab Reports, Radiology Reports, Insurance, Diet, Ambulance
- `src/portals/doctor/pages/DoctorStaticPages.jsx` — Lab Orders, Radiology Orders

**Minimal edits (existing files):** sidebar nav arrays + icon imports in Admin/SuperAdmin/Staff/Patient/Doctor sidebars; switch cases in the 5 dashboard shells; `AdminContext.jsx` seed imports; `BILLING_API_PENDING`/`INVENTORY_API_PENDING` flags → `false`. No service, auth, axios, or live-screen logic was modified.

## 6. Verification

- `npm run build` ✅ (production build passes)
- `npm run test:redux` ✅ 12/12 tests pass (all 9 Redux slices intact)
- Until now the PDF status report could not be machine-read on this machine (image-based PDF, no poppler); the audit above is based on the flowchart image + a full code/service inventory. If any PDF-specific detail differs, the module list here still maps 1:1 to the flowchart.
