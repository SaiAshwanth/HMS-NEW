# Backend API Requirements — Hospital Management System (Frontend Integration Handover)

**From:** Frontend Team (LUNAR Hospitals HMS — React + Redux)
**To:** Backend Team
**Reference:** Team-lead flowchart "Hospital Management Platform"
**Companion document:** `docs/backend-api-requirements.md` (status report for team lead — this file is the backend-only version)

---

## 1. Purpose

The frontend is complete. Every screen in the flowchart exists and renders. Modules marked **Static UI** below currently show dummy data loaded from Redux so the UI could be demonstrated to the team lead. **This document is the complete list of APIs the backend team is requested to provide**, with the exact frontend integration point for each one, so integration is a data-source replacement only — no UI change, no route change.

## 2. Conventions the backend is requested to follow (already used by live APIs)

| Item | Convention (match existing live endpoints) |
|---|---|
| Base URL | `VITE_API_BASE_URL` + `/api/v1` (frontend strips `/api/v1` automatically; either form works) |
| Auth | `Authorization: Bearer <token>` on every non-auth request. Roles: `super_admin`, `admin`, `staff`, `pharmacist`, `doctor`, `patient` (backend may return `superadmin` — frontend treats both as one role) |
| Success envelope | Existing endpoints use either `{ StatusCode, Message, data }` or `{ success, message, data }`, and list endpoints return `data` as an array or `{ items, total, page, pageSize, totalPages }`. Frontend normalises per-module — please confirm the envelope per new endpoint when delivering |
| Errors | Standard HTTP status + `{ message }`. Frontend reads `error.response.data.message` |
| IDs | Frontend treats IDs as opaque strings (e.g. `"INV-2025-001"`, `"PAT-1042"`). Any unique ID format is accepted |
| Amounts | Numbers in INR (no paise conversion needed) |

## 3. Master integration map

> **How to read "Integrate at":** File = the exact frontend file that will consume the API. Redux field = where the returned rows are stored today with dummy data (same field will hold real API rows). Service file = where the new call will be written (existing service files are never restructured).

### 3A. P0 — Core hospital modules (Admin / Staff / Doctor / Patient)

| # | Flowchart module | Portal(s) | Requested API | Integrate at (frontend file) | Redux field / seed source today |
|---|---|---|---|---|---|
| 1 | Billing & Payments | Admin | `GET /admin/billing` (paged, `?status=&search=`) + totals summary | `src/portals/admin/components/AdminBillingView.jsx` via `src/portals/admin/services/adminService.js` | Redux `admin.billingRecords` ← seeded in `src/portals/admin/context/AdminContext.jsx` from `src/portals/admin/data/adminStaticData.js` (`STATIC_BILLING_RECORDS`) |
| 2 | Billing (patient pay) | Patient | Payment gateway order/verify (see #29) | `src/portals/patient/components/Payments.jsx` via `usePatient().payInvoice` in `src/portals/patient/context/PatientContext.jsx` | Invoices computed locally from appointments today |
| 3 | Inventory & Procurement (medical) | Admin | `GET /admin/inventory` | `src/portals/admin/components/AdminInventoryView.jsx` via `adminService.js` | Redux `admin.inventoryItems` ← `STATIC_INVENTORY_ITEMS` |
| 4 | Pharmacy Management (formulary view) | Admin | `GET /admin/pharmacy` | `src/portals/admin/components/AdminPharmacyView.jsx` via `adminService.js` | Redux `admin.pharmacyItems` ← `STATIC_PHARMACY_ITEMS` |
| 5 | Pharmacy (full department) | Pharmacist | See §4.8 — medicines, dispensing, orders, suppliers, returns, transfers, stock movements, expiry | `src/portals/pharmacist/PharmacistApp.jsx` + `src/portals/pharmacist/services/pharmacyService.js` | Redux `pharmacist` slice (`src/portals/pharmacist/store/pharmacyStore.js`), seeded from `src/portals/pharmacist/data/*.js`. Profile already live: `GET/PUT /pharmacist-profile` |
| 6 | Laboratory | Admin | `GET /lab-orders` (`?priority=&search=`) → rows in §5 | `src/portals/admin/components/AdminLaboratoryView.jsx` | Redux `admin.labOrders` ← `STATIC_LAB_ORDERS` |
| 7 | Laboratory | Doctor | `GET /lab-orders` (own orders) + `POST /lab-orders` from consultation "Order Lab" | `src/portals/doctor/pages/DoctorStaticPages.jsx` (`LabOrdersPage`) + `src/portals/doctor/components/consultation/LabOrderModal.jsx`; service: `src/portals/doctor/services/doctorService.js` | Redux page state `doctor` slice, key `DoctorStatic.labOrders`, seeded in `DoctorStaticPages.jsx` (`LAB_ORDERS`) |
| 8 | Laboratory | Staff | `GET /lab-orders` (collection queue) | `src/portals/staff/pages/StaffStaticViews.jsx` (`LabView`) | Redux page state `staff` slice, key `StaffStatic.lab` |
| 9 | Radiology / Imaging | Admin | `GET /radiology-orders` | `src/portals/admin/components/AdminRadiologyView.jsx` | Redux `admin.radiologyOrders` ← `STATIC_RADIOLOGY_ORDERS` |
| 10 | Radiology / Imaging | Doctor | `GET /radiology-orders` (own orders) | `src/portals/doctor/pages/DoctorStaticPages.jsx` (`RadiologyOrdersPage`); service: `doctorService.js` | Redux page state `doctor`, key `DoctorStatic.radiologyOrders` |
| 11 | Radiology / Imaging | Staff | `GET /radiology-orders` (suite schedule) | `src/portals/staff/pages/StaffStaticViews.jsx` (`RadiologyView`) | Redux page state `staff`, key `StaffStatic.radiology` |
| 12 | Laboratory & Radiology Reports | Patient | `GET /patient-reports?kind=lab` and `?kind=radiology` (or add `kind` filter to existing documents API — see §6) | `src/portals/patient/components/PatientStaticModules.jsx` (`PatientLabReports`, `PatientRadiologyReports`); service: `src/portals/patient/services/patientService.js` | Redux page state `patient`, keys `PatientStatic.labReports` / `PatientStatic.radiologyReports` |
| 13 | Emergency / Casualty | Admin | `GET /emergency/cases` | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminEmergencyView`) | Redux page state `admin`, key `AdminStatic.emergencyCases`, seeded from `adminStaticData.js` |
| 14 | Emergency / Casualty | Staff | `GET /emergency/cases` (triage queue) | `src/portals/staff/pages/StaffStaticViews.jsx` (`EmergencyView`) | Redux page state `staff`, key `StaffStatic.emergency` |
| 15 | Emergency / Casualty | Doctor | Persist emergency case actions (currently local store) | `src/portals/doctor/pages/EmergencyCasesPage.jsx`; service: `doctorService.js` | Redux `doctor` slice via `src/portals/doctor/stores/useDoctorStore.js` |
| 16 | Operation Theatre | Admin | `GET /operation-theatre` | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminOperationTheatreView`) | Redux page state `admin`, key `AdminStatic.operationTheatre` |
| 17 | Blood Bank | Admin | `GET /blood-bank/stock` | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminBloodBankView`) | Redux page state `admin`, key `AdminStatic.bloodBank` |
| 18 | Blood Bank | Staff | `GET /blood-bank/stock` (same endpoint, staff role) | `src/portals/staff/pages/StaffStaticViews.jsx` (`BloodBankView`) | Redux page state `staff`, key `StaffStatic.bloodBank` |
| 19 | Insurance / TPA | Admin | `GET /insurance/claims` | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminInsuranceView`) | Redux page state `admin`, key `AdminStatic.insuranceClaims` |
| 20 | Insurance / TPA | Patient | `GET /patient-insurance` (own policies + claims) | `src/portals/patient/components/PatientStaticModules.jsx` (`PatientInsurance`); service: `patientService.js` | Redux page state `patient`, key `PatientStatic.insurance` |
| 21 | Diet / Nutrition | Patient | `GET /patient-diet-plan` | `src/portals/patient/components/PatientStaticModules.jsx` (`PatientDiet`); service: `patientService.js` | Redux page state `patient`, key `PatientStatic.diet` |
| 22 | Ambulance Management | Admin | `GET /ambulance/trips` (+ vehicle/driver roster) | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminAmbulanceView`) | Redux page state `admin`, key `AdminStatic.ambulanceTrips` |
| 23 | Ambulance (patient booking) | Patient | `POST /patient-ambulance/book` (pickup appointment) | `src/portals/patient/components/PatientStaticModules.jsx` (`PatientAmbulance`) | Redux page state `patient`, key `PatientStatic.ambulance` |
| 24 | HR & Employee Management | Admin | `GET /admin/employees` | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminHRView`) | Redux page state `admin`, key `AdminStatic.hrEmployees` |
| 25 | Assets & Maintenance | Admin | `GET /assets` | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminAssetsView`) | Redux page state `admin`, key `AdminStatic.assets` |
| 26 | Helpdesk / Support | Admin | `GET /helpdesk/tickets` + `POST /helpdesk/tickets` | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminHelpdeskView`) | Redux page state `admin`, key `AdminStatic.helpdeskTickets` |
| 27 | Helpdesk / Support | Staff | `GET /helpdesk/tickets` (own raised) | `src/portals/staff/pages/StaffStaticViews.jsx` (`HelpdeskView`) | Redux page state `staff`, key `StaffStatic.helpdesk` |
| 28 | Housekeeping Management | Admin | `GET /housekeeping/tasks` | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminHousekeepingView`) | Redux page state `admin`, key `AdminStatic.housekeepingTasks` |
| 29 | Document Management | Admin | `GET /admin/documents` (cross-patient list; patient-scoped documents already live) | `src/portals/admin/components/AdminStaticModules.jsx` (`AdminDocumentsView`) | Redux page state `admin`, key `AdminStatic.documentsList` |
| 30 | Staff core operations | Staff | `GET/POST /staff/patients`, `/staff/appointments`, `/staff/opd-queue`, `/staff/admissions`, `/staff/tasks` — shapes already rendered by UI | `src/portals/staff/pages/StaffDashboard.jsx` (seed source); service to be added mirroring `src/portals/admin/services/adminService.js` | Redux `staff` slice, seeded from `src/portals/staff/data/staffMockData.js` + `localStorage` demo keys |
| 31 | Doctor consultation depth | Doctor | Persist notes / ward rounds / EMR additions (appointments, profile, prescriptions already live) | `src/portals/doctor/pages/ConsultationPage.jsx`, `AdmittedPatientsPage.jsx`, `MedicalRecordsPage.jsx`; service: `doctorService.js` | Redux `doctor` slice via `useDoctorStore.js` (local today) |

### 3B. P1 — Authentication & Access + Platform Services (Super Admin)

All integrate at `src/portals/superadmin/components/SuperAdminStaticModules.jsx`, Redux page state `superAdmin` slice, keys `SuperAdminStatic.<key>` below; new calls will be added to `src/services/superAdmin*Service.js` following the existing pattern (`superAdminUserService.js`, `superAdminSearchService.js`, …). Sidebar/nav already wired in `src/portals/superadmin/components/Sidebar.jsx`, switch in `src/portals/superadmin/pages/SuperAdminDashboard.jsx`.

| # | Flowchart module | Requested API / infra | Redux key today |
|---|---|---|---|
| 32 | MFA / OTP | `GET /superadmin/mfa` + enrol/verify endpoints; SMS/authenticator provider keys | `SuperAdminStatic.mfa` |
| 33 | Roles & Permissions | `GET /superadmin/permissions` → role × module × read/write/delete matrix (persisted + editable) | `SuperAdminStatic.permissions`. Note: department mapping already live in `RolesManagementView.jsx` |
| 34 | Security (events) | `GET /superadmin/security-events` (login attempts, lockouts, alerts) | `SuperAdminStatic.securityEvents` |
| 35 | System Settings | `GET/PUT /superadmin/settings` (key/value config) | `SuperAdminStatic.systemSettings` |
| 36 | Notification Service | `GET /superadmin/notification-channels` → per-channel status/templates | `SuperAdminStatic.notificationsSvc` |
| 37 | Email Service | SMTP/provider credentials + send endpoints used by #36 | (same view as #36) |
| 38 | SMS / OTP Service | Provider credentials (e.g. MSG91/Twilio) + #32 OTP endpoints | (same view as #36) |
| 39 | WhatsApp Service | WhatsApp Business API credentials + template approvals | (same view as #36) |
| 40 | File Storage / Object Storage | S3-compatible bucket + signed upload/download URLs; `GET /superadmin/files` | `SuperAdminStatic.filesSvc`. Patient documents already live via `patientService.js` (`/patient-documents`) |
| 41 | Scheduler / Background Jobs | Job runner + `GET /superadmin/jobs` → `{jobName, schedule, lastRun, status}` | `SuperAdminStatic.schedulerJobs` |
| 42 | Audit & Logging Service | Existing audit views live; requested: persisted server-side audit feed for Admin/SuperAdmin reports | `src/portals/superadmin/components/AuditLogsView.jsx`, `src/portals/admin/components/AdminReportsView.jsx` (session audit today) |
| 43 | API Gateway / Identity & Access | Gateway config + health-check endpoint (no UI change; status board only) | `SuperAdminStatic.integrationsSvc` |
| 44 | External Integrations | Payment gateway keys (Razorpay/Stripe) for #2; Insurance/TPA portal credentials; Government portals; Lab/Radiology device feeds (HL7/DICOM) — infra decision needed | `SuperAdminStatic.integrationsSvc` |
| 45 | Search Service | Already live: `GET /superadmin/search` (`src/services/superAdminSearchService.js`) — no new API needed | — |
| 46 | Cache / Relational DB / Backup & Recovery / Logs (Data Layer) | Infra only — no frontend API requested now; status endpoints welcome later under #43 | — |

## 4. Response shapes requested (field names the UI already renders)

If the backend returns these field names, integration needs zero UI edits. Extra fields are fine.

**Billing invoice (#1):** `id, invoiceNumber, patientName, patientId, department, date, amount, paidAmount, paymentMethod, status (Paid|Pending|Partially Paid), services`
**Medical inventory (#3):** `id, itemCode, itemName, category, currentStock, unit, minThreshold, supplier, status (In Stock|Low Stock)`
**Pharmacy formulary (#4):** `id, code, name, category, stock, unit, price, expiryDate, status`
**Lab order (#6–8):** `id, orderNumber, testName, category, sampleType, patientName, patientId, doctorName, priority (Routine|Urgent|STAT), status, result`
**Radiology order (#9–11):** `id, orderNumber, modality, priority, patientName, patientId, doctorName, scanRoom, scheduledAt/scheduledTime, status, findings`
**Emergency case (#13–15):** `id, caseId, patientName, patientId, complaint, triage (Red|Yellow|Green), department, doctor, arrivedAt, status`
**OT schedule (#16):** `id, surgeryId, procedure, patientName, patientId, surgeon, anaesthetist, theatre, scheduledAt, status`
**Blood stock (#17–18):** `id, bloodGroup, unitsAvailable, unitsReserved, criticalLevel`
**Insurance claim (#19–20):** `id, claimId, patientName, patientId, insurer, policyNo, amount, status (Submitted|Under Review|Approved|Rejected)`
**Diet plan (#21):** `id, meal, plan, calories, note`
**Ambulance trip (#22):** `id, tripId, vehicle, driver, patientName, from, to, status, time`
**Employee (#24):** `id, empId, name, role, department, phone, status`
**Asset (#25):** `id, assetId, name, category, location, condition, lastService`
**Helpdesk ticket (#26–27):** `id, ticketId, subject, category, raisedBy, priority, status`
**Housekeeping task (#28):** `id, taskId, area, task, assignedTo, status, scheduledAt`
**Document (#29):** `id, docId, title, type, patientName, uploadedBy, uploadedAt, size`
**Patient lab/radiology report (#12):** `id, title, date, doctor, status (Ready|Processing|Scheduled), highlights`
**MFA (#32):** `id, userName, role, method, status (Enabled|Disabled), lastVerified`
**Permission matrix (#33):** `id, role, module, read, write, delete`
**Security event (#34):** `id, event, severity (Info|Warning|Critical), source, time, action`
**System setting (#35):** `id, setting, value, category, updatedBy`
**Notification channel (#36):** `id, channel, recipient, template, status, lastSent`
**Stored file (#40):** `id, fileId, name, bucket, size, uploadedBy, uploadedAt`
**Background job (#41):** `id, jobName, schedule, lastRun, status`
**Integration (#43–44):** `id, name, category, status, environment`

### 4.8 Pharmacist department (#5) — shapes already defined in frontend data files

The pharmacist portal's dummy datasets define the expected shapes; backend endpoints mirroring them will drop in without UI changes:
`src/portals/pharmacist/data/medicines.js`, `prescriptions.js`, `purchaseOrders.js`, `suppliers.js`, `returns.js`, `transfers.js`, `documents.js`, `analytics.js`, `notifications.js`, `patients.js`, `patientReports.js` — consumed by `src/portals/pharmacist/pages/*` via `src/portals/pharmacist/store/pharmacyStore.js`. Requested endpoints (names indicative): `GET /pharmacy/medicines`, `/pharmacy/prescriptions` (dispense), `/pharmacy/purchase-orders`, `/pharmacy/suppliers`, `/pharmacy/returns`, `/pharmacy/transfers`, `/pharmacy/stock-movements`, `/pharmacy/expiry`, `/pharmacy/documents`, `/pharmacy/reports`.

## 5. Already live — no API requested (for backend awareness)

Login per role; admin/super-admin patients, doctors, pharmacists; admin & super-admin appointments (list/create/reschedule/status); doctor profiles & availability slots; doctor prescriptions CRUD/refill/cancel; patient register/profile/appointments/documents/prescriptions; pharmacist profile; super-admin users & global search; staff/admin dashboards' live counters. Full inventory: companion document §1.

## 6. Suggested delivery order

1. **P0 single-endpoint modules first** (#1, #3, #4, #6, #9, #13, #17, #24) — each unblocks one screen with zero frontend risk.
2. Then **shared endpoints** (#7/#8 reuse #6; #10/#11 reuse #9; #18 reuses #17; #27 reuses #26).
3. Then **Patient-scoped** (#12, #20, #21, #23), **Staff core** (#30), **Doctor persistence** (#15, #31), **Pharmacist department** (§4.8).
4. **P1 platform** (#32–#44) in parallel — mostly config/credentials + read-only status endpoints.
5. Per endpoint, frontend needs: final path, method, auth role(s) allowed, success envelope example, and one sample response. Integration itself is a same-day change per module (swap seed → service call, remove the "API pending" badge).

---

*Frontend contact: please reply per row number (#1–#46) with the endpoint contract, or flag any row where the proposed path/shape needs adjustment.*
