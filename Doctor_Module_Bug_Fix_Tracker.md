# Doctor Module Bug Fix Tracker (Prioritized)

**Project:** Lunar Hospitals HMIS — Doctor Portal  
**Target Workbook:** `Book 4.xlsx` (Worksheet: `Varsha, Nithya`)  
**Status:** Audit Completed — Awaiting Approval for One-by-One Fix Implementation  
**Total Issues Identified:** 42  

---

## Priority & Severity Matrix

| Priority Level | Severity | Issue Count | Issue IDs | Focus Area |
| :--- | :--- | :---: | :--- | :--- |
| **P0 - Blocker** | **Critical** | 4 | DOC-001, DOC-002, DOC-003, DOC-004 | Application crashes, blank pages, auth bypass, broken backend write |
| **P1 - High** | **High** | 24 | DOC-005 to DOC-028 | Core clinical workflows, missing validation, navigation failures |
| **P2 - Medium** | **Medium** | 11 | DOC-029 to DOC-039 | Multi-date filtering, sorting, state discard logic, chart reactivity |
| **P3 - Low** | **Low** | 3 | DOC-040, DOC-041, DOC-042 | Cosmetic search trimming, static decorative dropdowns, outside click |

---

# SECTION 1: CRITICAL DEFECTS (P0)

---

### [DOC-001] Launch Consultation in Today's Appointments Redirects to Blank Page
- **Test Case Ref:** `TC_DOC_DAB_005`
- **Submodule:** Doctor Dashboard / Consultation Launcher
- **Severity:** **Critical**
- **Reproduction Steps:**
  1. Log in to the Doctor Portal (`/portal/doctor`).
  2. On Dashboard, locate Today's Appointments table.
  3. Click the "View" action button on any appointment.
  4. On the details modal, click "Launch Consultation".
  5. Observe the workstation rendering behavior.
- **Probable Root Cause:**
  In `DoctorDashboard.jsx` (lines 117-124), `handleStartConsultation` calls `startConsultationForPatient(pid, apt)` and updates the tab to `consultation`. When `ConsultationPage.jsx` mounts, lines 580-605 access `patient.allergies` and `vitals` properties without guarding against null/undefined or alternative key shapes (`PatientMRN`, missing vitals object). When `patient` is undefined or lacks an array for allergies, an unhandled `TypeError` is thrown during React render, causing the component to unmount and trigger the `ErrorBoundary` or blank screen.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ConsultationPage.jsx`
  - `src/portals/doctor/pages/DoctorDashboard.jsx`
  - `src/portals/doctor/stores/useDoctorStore.js`
- **Recommended Safe Fix:**
  1. Add strict null-safety and fallback object initialization in `ConsultationPage.jsx`:
     ```javascript
     const activePatientData = patient || activeConsultation || {};
     const safeAllergies = Array.isArray(activePatientData.allergies)
       ? activePatientData.allergies
       : typeof activePatientData.allergies === 'string' && activePatientData.allergies
         ? [activePatientData.allergies]
         : [];
     ```
  2. Ensure `startConsultationForPatient` always constructs a complete, valid patient stub with all expected fields (`vitals`, `allergies`, `diagnoses`, `provisionalMedicines`, `orderedLabs`) before triggering tab switch.
  3. Ensure URL search params synchronize seamlessly: `setSearchParams({ tab: 'consultation' })`.
- **Retesting Steps:**
  1. Click "View" on an appointment with missing vitals.
  2. Click "Launch Consultation".
  3. Verify the consultation workstation loads with patient demographic header, stepper tabs (1 to 4), and consultation timer active.

---

### [DOC-002] "Continue Session" in Emergency Cases Triggers "Something went wrong" Crash
- **Test Case Ref:** `TC_DOC_EMG_042`
- **Submodule:** Emergency Cases / Workstation Handoff
- **Severity:** **Critical**
- **Reproduction Steps:**
  1. Navigate to Emergency Cases (`?tab=emergency`).
  2. Scroll to the Emergency OPD Queue table.
  3. On an active/in-room case, click "Continue Session".
  4. Wait for the screen to transition.
- **Probable Root Cause:**
  `EmergencyCasesPage.jsx` line 570 calls `callWaitingPatient(apt.id)`. In `useDoctorStore.js` line 516, `callWaitingPatient` calls `startConsultationForPatient(patientId)` which sets `activeTab: 'consultation'`, but does not synchronize `searchParams` (`?tab=consultation`). More critically, the appointment object for the emergency patient lacks standard OPD vitals structure (`bp`, `pulse`, `spo2`), causing `cleanBp`, `cleanPulse`, `cleanSpo2` in `ConsultationPage.jsx` lines 599-605 to evaluate `undefined.replace()`, throwing `TypeError: Cannot read properties of undefined (reading 'replace')`. The uncaught exception cascades to the root `ErrorBoundary.jsx`, displaying the "Something went wrong" page.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ConsultationPage.jsx`
  - `src/portals/doctor/pages/EmergencyCasesPage.jsx`
  - `src/portals/doctor/stores/useDoctorStore.js`
- **Recommended Safe Fix:**
  1. Guard string sanitizers in `ConsultationPage.jsx`:
     ```javascript
     const cleanBp = String(vitals?.bp || '120/80').replace(/\s*mmHg/gi, '').trim();
     const cleanPulse = String(vitals?.pulse || '72').replace(/\s*bpm/gi, '').trim();
     const cleanSpo2 = String(vitals?.spo2 || '98').replace(/%/g, '').replace(/\s*SpO2/gi, '').trim();
     ```
  2. In `EmergencyCasesPage.jsx`, ensure `handleContinueSession` synchronizes URL tab state via `setSearchParams({ tab: 'consultation' })`.
- **Retesting Steps:**
  1. From Emergency Cases, click "Continue Session" on any emergency patient.
  2. Verify the consultation page opens cleanly without error banners or "Something went wrong" crash screen.

---

### [DOC-003] Unauthorized Page Access Restriction Bypass
- **Test Case Ref:** `TC_DOC_ADM_013`
- **Submodule:** Doctor Portal / Authorization & RBAC
- **Severity:** **Critical**
- **Reproduction Steps:**
  1. Log in with non-clinical credentials (e.g., patient, front-desk staff).
  2. Manually enter `/portal/doctor` or specific tabs like `/portal/doctor?tab=emergency` in the browser URL.
  3. Observe whether the route is strictly blocked with an access-denied screen.
- **Probable Root Cause:**
  In `ProtectedRoute.jsx`, role checking only compares `authUser.role === allowedRole`. If a token exists in `sessionStorage` or if a doctor role is forged in local session storage, no token signature validation or capability authorization is performed against `/api/v1/doctor-profile`. Additionally, sub-routes within `/portal/doctor` do not check for doctor department permissions.
- **Exact Files Requiring Changes:**
  - `src/components/auth/ProtectedRoute.jsx`
  - `src/app/App.jsx`
  - `src/features/auth/hooks/useAuth.js`
- **Recommended Safe Fix:**
  1. Enhance `ProtectedRoute.jsx` to verify token validity and role matching.
  2. Display a dedicated `403 Access Denied` fallback with a button to return to the user's authorized portal instead of failing silently or entering an unhandled redirect loop.
- **Retesting Steps:**
  1. Log in as a patient and navigate to `/portal/doctor`.
  2. Verify access is blocked with a clear "Unauthorized Access: Doctor Role Required" notification.

---

### [DOC-004] Editing Doctor Profile with Valid Data Fails with Backend Server Error
- **Test Case Ref:** `TC_DOC_PRF_034`
- **Submodule:** Profile & Slots / Profile Update API
- **Severity:** **Critical**
- **Reproduction Steps:**
  1. Navigate to Profile & Slots (`?tab=profile`).
  2. Click "Edit Doctor Profile".
  3. Modify OPD Cabin or OPD Timings with valid data.
  4. Click "Save Profile".
- **Expected Result:** Profile updates successfully, success toast displays, and card reflects updated details.
- **Actual Result:** Update fails with HTTP 500 error or network failure. No success message is displayed.
- **Probable Root Cause:**
  In `doctorService.js` (lines 538-555), `updateProfile` sends a PUT payload to `/doctor-profile`. The backend dev tunnel endpoint (`https://4pcz775c-5000.inc1.devtunnels.ms/api/v1/doctor-profile`) rejects the payload because field casing or expected payload structure differs (e.g., `DoctorId` missing in body, or string formats for `availableDays` vs array).
- **Exact Files Requiring Changes:**
  - `src/services/doctorProfileService.js`
  - `src/portals/doctor/services/doctorService.js`
  - `src/portals/doctor/stores/useDoctorStore.js`
- **Recommended Safe Fix:**
  1. Align the payload contract in `doctorProfileService.js` with backend specification: format `AvailableDays` as comma-separated string if required by backend, and include both camelCase and PascalCase attributes.
  2. Add robust fallback with local state persistence in `useDoctorStore.js` so that if the dev tunnel backend is offline, the doctor's profile changes are safely preserved in `sessionStorage` with an offline sync notification.
- **Retesting Steps:**
  1. Edit profile fields with valid values.
  2. Click "Save Profile".
  3. Verify success toast appears and profile card displays updated data immediately.

---

# SECTION 2: HIGH PRIORITY DEFECTS (P1)

---

### [DOC-005] Global Patient Search Missing from Doctor Portal Layout
- **Test Case Ref:** `TC_DOC_DAB_001`
- **Submodule:** Doctor Dashboard / Global Navigation
- **Severity:** High
- **Reproduction Steps:**
  1. Log in to the Doctor Portal.
  2. Look for the global search bar in the top header.
  3. Type an existing patient name ("Rajesh Kumar").
- **Probable Root Cause:**
  `DoctorHeader.jsx` only renders the live clock, emergency badge, and profile menu. The global search component (`Search` input with auto-complete dropdown) is missing from the layout.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/components/layout/DoctorHeader.jsx`
  - `src/portals/doctor/stores/useDoctorStore.js`
- **Recommended Safe Fix:**
  Add a search input with debounce to `DoctorHeader.jsx`. On selecting a matching patient, open patient summary or navigate directly to `?tab=emr` with that patient selected.
- **Retesting Steps:**
  1. Type patient name into header search.
  2. Select patient from dropdown.
  3. Verify patient EMR or consultation workstation opens.

---

### [DOC-006] Today's Appointments "View All" Redirects to Schedule Page
- **Test Case Ref:** `TC_DOC_DAB_002`
- **Submodule:** Doctor Dashboard / Today's Appointments
- **Severity:** High
- **Reproduction Steps:**
  1. On Doctor Dashboard, navigate to Today's Appointments section.
  2. Click "View All" / "Full Schedule".
- **Probable Root Cause:**
  `DoctorDashboard.jsx` line 456 has `onClick={() => handleTabChange('schedule')}`. The user expected to view the complete list of today's appointments within the dashboard or open an appointment drawer.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/DoctorDashboard.jsx`
- **Recommended Safe Fix:**
  Update the button to toggle an expanded view modal or drawer showing all appointments for the selected date without navigating away from the dashboard.
- **Retesting Steps:**
  1. Click "View All" in Today's Appointments.
  2. Verify an expanded appointment list modal opens on the dashboard.

---

### [DOC-007] Switch Doctor View Commented Out and Action Missing
- **Test Case Ref:** `TC_DOC_DAB_003`
- **Submodule:** Doctor Dashboard / Header Profile Menu
- **Severity:** High
- **Reproduction Steps:**
  1. Open profile dropdown in top right header.
  2. Look for "Switch Doctor View".
- **Probable Root Cause:**
  In `DoctorHeader.jsx` lines 227-253, the entire Switch Doctor View block is commented out. In `useDoctorStore.js`, `switchDoctor` is not defined.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/components/layout/DoctorHeader.jsx`
  - `src/portals/doctor/stores/useDoctorStore.js`
- **Recommended Safe Fix:**
  Uncomment the Switch Doctor View UI in `DoctorHeader.jsx` and implement `switchDoctor(doctorId)` in `useDoctorStore.js` to switch the active doctor, re-fetch appointments, and reload profile data.
- **Retesting Steps:**
  1. Open profile dropdown, select another doctor.
  2. Verify active doctor name, specialization, and appointment list update immediately.

---

### [DOC-008] Change Clinical Duty Status on Dashboard Not Reflected in Doctor Profile
- **Test Case Ref:** `TC_DOC_DAB_004`
- **Submodule:** Doctor Dashboard / Duty Status
- **Severity:** High
- **Reproduction Steps:**
  1. On Dashboard, change clinical duty status.
  2. Navigate to Profile & Slots.
  3. Verify status matches.
- **Probable Root Cause:**
  Dashboard has no direct duty status toggle; changing duty status in Profile edit modal does not broadcast changes across all portal components.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/DoctorDashboard.jsx`
  - `src/portals/doctor/stores/useDoctorStore.js`
  - `src/portals/doctor/pages/ProfilePage.jsx`
- **Recommended Safe Fix:**
  Add a quick Clinical Duty Status toggle pill on the Doctor Dashboard header/banner that updates `useDoctorStore` (`setDoctorStatus`) and syncs to backend/session storage.
- **Retesting Steps:**
  1. Toggle duty status on Dashboard to "On Leave".
  2. Navigate to Profile page and Schedule page.
  3. Verify status displays "On Leave" consistently across all views.

---

### [DOC-009] Next Patient Navigation Control Missing from Header Bar
- **Test Case Ref:** `TC_DOC_DAB_006`
- **Submodule:** Doctor Dashboard / Patient Queue
- **Severity:** High
- **Reproduction Steps:**
  1. Look for "Next Patient" button on top navigation bar.
- **Probable Root Cause:**
  Button was omitted from `DoctorHeader.jsx`.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/components/layout/DoctorHeader.jsx`
  - `src/portals/doctor/stores/useDoctorStore.js`
- **Recommended Safe Fix:**
  Add a "Next Patient" quick-action button in `DoctorHeader.jsx` when there are waiting appointments. Clicking it launches consultation for the first waiting patient in the queue.
- **Retesting Steps:**
  1. Verify "Next Patient" button is visible in header when waiting patients exist.
  2. Click button; verify consultation workstation opens for the next waiting patient.

---

### [DOC-010] Notifications Button on Reports & Analytics Does Not Open Drawer
- **Test Case Ref:** `TC_DOC_RA_007`
- **Submodule:** Reports & Analytics / Header Actions
- **Severity:** High
- **Reproduction Steps:**
  1. Navigate to Reports & Analytics (`?tab=reports`).
  2. Click the Bell icon in the page header.
- **Probable Root Cause:**
  In `ReportsPage.jsx` line 197, `<button aria-label="Notifications">` has no `onClick` handler.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ReportsPage.jsx`
- **Recommended Safe Fix:**
  Attach `onClick={toggleNotificationDrawer}` to the notification button in `ReportsPage.jsx`.
- **Retesting Steps:**
  1. Click Bell icon in Reports & Analytics.
  2. Verify notification slide-out drawer opens and displays doctor alerts.

---

### [DOC-011] Schedule Week and Month Views Do Not Fetch Multi-Day Data
- **Test Case Ref:** `TC_DOC_SR_011`
- **Submodule:** Doctor Schedule / Calendar Views
- **Severity:** High
- **Reproduction Steps:**
  1. Navigate to Schedule & Reminders (`?tab=schedule`).
  2. Switch to "Week" view or "Month" view.
  3. Observe appointments displayed on other days.
- **Probable Root Cause:**
  `doctorService.getDoctorAppointments` only accepts a single date parameter (`?date=DD/MM/YYYY`). In Week and Month views, only the single queried date has events; other days show "No events".
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/SchedulePage.jsx`
  - `src/portals/doctor/services/doctorService.js`
- **Recommended Safe Fix:**
  When switching to Week or Month view, fetch date ranges or cache loaded days so multi-day events populate the grid correctly.
- **Retesting Steps:**
  1. Switch to Week view; verify all days of the current week show their scheduled events.

---

### [DOC-012] Add Admission Modal Accepts Empty Mandatory Fields
- **Test Case Ref:** `TC_DOC_ADM_012`
- **Submodule:** Admitted Patients / Add Admission
- **Severity:** High
- **Reproduction Steps:**
  1. Go to Admitted (IPD) page.
  2. Click "+ Add Admission".
  3. Leave all fields empty and submit.
- **Probable Root Cause:**
  `handleCreateAdmission` in `AdmittedPatientsPage.jsx` (lines 196-202) only checks `patientName.trim()` and auto-fills dummy values for all other fields.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx`
- **Recommended Safe Fix:**
  Add comprehensive validation for patient name, age, gender, ward, bed number, and diagnosis. Display inline error messages on empty mandatory fields.
- **Retesting Steps:**
  1. Attempt to submit empty admission form.
  2. Verify inline validation messages appear and record is not created.

---

### [DOC-013] Inactivity Session Timeout Not Implemented
- **Test Case Ref:** `TC_DOC_ADM_014`
- **Submodule:** Doctor Portal / Session Security
- **Severity:** High
- **Reproduction Steps:**
  1. Leave application idle beyond token expiration period.
  2. Click any action.
- **Probable Root Cause:**
  No client-side inactivity timer or token expiration monitor exists.
- **Exact Files Requiring Changes:**
  - `src/hooks/useIdleTimer.js` (or `src/app/App.jsx`)
  - `src/axios/axios.js`
- **Recommended Safe Fix:**
  Implement an idle timeout hook (e.g., 30 minutes of inactivity) that clears session tokens and redirects to `/login` with an informational toast.
- **Retesting Steps:**
  1. Simulate idle timeout; verify automatic redirect to login with session cleared.

---

### [DOC-014] Application Crashes on Network Disconnection
- **Test Case Ref:** `TC_DOC_ADM_015`
- **Submodule:** Doctor Portal / Resilience
- **Severity:** High
- **Reproduction Steps:**
  1. Disconnect network while on Doctor Portal.
  2. Refresh the page or trigger a data fetch.
- **Probable Root Cause:**
  Network errors in `fetchAppointments` or `fetchProfile` throw unhandled rejections that trigger the error boundary.
- **Exact Files Requiring Changes:**
  - `src/components/common/ErrorBoundary.jsx`
  - `src/portals/doctor/components/common/DoctorErrorBoundary.jsx`
  - `src/axios/axios.js`
- **Recommended Safe Fix:**
  Add window online/offline listeners to display an unobtrusive "Network Offline — Working in Local Mode" banner instead of throwing rendering exceptions.
- **Retesting Steps:**
  1. Disconnect network and refresh; verify offline banner displays and cached data remains visible.

---

### [DOC-015] Add Admission Accepts Duplicate Patient UHID
- **Test Case Ref:** `TC_DOC_ADM_016`
- **Submodule:** Admitted Patients / Validation
- **Severity:** High
- **Reproduction Steps:**
  1. Open Add Admission form.
  2. Enter UHID of an existing admitted patient.
  3. Submit the form.
- **Probable Root Cause:**
  `handleCreateAdmission` does not check for preexisting UHIDs in the `admittedPatients` array.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx`
- **Recommended Safe Fix:**
  Add validation check: `if (admittedPatients.some(p => p.uhid === enteredUhid)) { displayError("UHID is already admitted"); return; }`.
- **Retesting Steps:**
  1. Submit admission with an existing UHID; verify error message prevents creation.

---

### [DOC-016] Inpatient Admission Operates Purely In-Memory Without API Persistence
- **Test Case Ref:** `TC_DOC_ADM_017`
- **Submodule:** Admitted Patients / Integration
- **Severity:** High
- **Reproduction Steps:**
  1. Create a new admission.
  2. Refresh the page.
- **Probable Root Cause:**
  `AdmittedPatientsPage.jsx` lines 237-239 only updates local Zustand state; no `POST /admissions` API call is made. Refreshing resets state.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/services/doctorService.js`
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx`
- **Recommended Safe Fix:**
  Implement admission service integration with local storage fallback so newly admitted patients persist across page refreshes.
- **Retesting Steps:**
  1. Add new admission; refresh page; verify patient remains in the list.

---

### [DOC-017] Admitted Patients Date Filter Completely Bypassed in Table Filter
- **Test Case Ref:** `TC_DOC_IPD_020`
- **Submodule:** Admitted Patients / Date Filter
- **Severity:** High
- **Reproduction Steps:**
  1. Go to Admitted (IPD) page.
  2. Pick a specific date from the date picker pill.
  3. Observe table rows.
- **Probable Root Cause:**
  In `AdmittedPatientsPage.jsx` lines 128-140, `filteredPatients` `useMemo` does not include `selectedDate` or `selectedIsoDate` in the filter condition.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx`
- **Recommended Safe Fix:**
  Include date comparison in `filteredPatients`:
  ```javascript
  const matchDate = !selectedIsoDate || p.admissionIsoDate === selectedIsoDate || p.admissionDate === selectedDate;
  ```
- **Retesting Steps:**
  1. Select a date; verify table shows only patients admitted on that date.

---

### [DOC-018] Discharged Today Metric Does Not Update on Discharge
- **Test Case Ref:** `TC_DOC_IPD_024`
- **Submodule:** Admitted Patients / Discharge Flow
- **Severity:** High
- **Reproduction Steps:**
  1. Note "Discharged Today" (2) and "Total Admitted" count.
  2. Open patient action menu and click "Discharge Evaluation".
- **Probable Root Cause:**
  `AdmittedPatientsPage.jsx` line 125 hardcodes `const dischargedCount = 2;`, and the click handler only shows a toast without updating store.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx`
  - `src/portals/doctor/stores/useDoctorStore.js`
- **Recommended Safe Fix:**
  Add `dischargePatient(patientId)` store action that removes the patient from `admittedPatients`, appends them to `dischargedPatients`, and dynamically updates `dischargedCount`.
- **Retesting Steps:**
  1. Discharge a patient; verify Total Admitted decrements by 1 and Discharged Today increments by 1.

---

### [DOC-019] Global Patient Search Missing from Medical Records Page
- **Test Case Ref:** `TC_DOC_MED_026`
- **Submodule:** Medical Records / Navigation
- **Severity:** High
- **Reproduction Steps:**
  1. Navigate to Medical Records (`?tab=emr`).
  2. Attempt to search for a patient across all hospital records.
- **Probable Root Cause:**
  The search bar on `MedicalRecordsPage.jsx` only filters local mock `emrRecords` and does not provide global lookup or auto-selection.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/MedicalRecordsPage.jsx`
- **Recommended Safe Fix:**
  Connect the search bar to auto-select the matching record: `if (match) setSelectedRecordId(match.id);`.
- **Retesting Steps:**
  1. Search for "Rajesh Kumar"; verify his EMR file immediately opens in the right panel.

---

### [DOC-020] Profile & Slots Shows Persistent "Doctor profile not found" Error Banner
- **Test Case Ref:** `TC_DOC_PRF_030`
- **Submodule:** Profile & Slots / Load State
- **Severity:** High
- **Reproduction Steps:**
  1. Navigate to Profile & Slots.
  2. Observe top of the page.
- **Probable Root Cause:**
  `GET /doctor-profile` fails on dev tunnel backend, setting `profileError` in `useDoctorStore`. While fallback data renders below, the error banner remains visible.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/stores/useDoctorStore.js`
  - `src/portals/doctor/pages/ProfilePage.jsx`
- **Recommended Safe Fix:**
  In `useDoctorStore.js`, when fallback doctor data is successfully hydrated from session or defaults, set `profileError: null` or mark `isOfflineFallback: true` to display an informational notice instead of an alarming error banner.
- **Retesting Steps:**
  1. Open Profile & Slots; verify clean display without "Doctor profile not found" error banner.

---

### [DOC-021] Error Banner Renders Concurrently with Fallback Profile Card
- **Test Case Ref:** `TC_DOC_PRF_031`
- **Submodule:** Profile & Slots / UX State
- **Severity:** High
- **Reproduction Steps:**
  1. Open Profile & Slots.
  2. Check both the top error banner and the profile card below.
- **Probable Root Cause:**
  Contradictory state rendering: `profileError` renders error banner while `profileData` renders complete profile card simultaneously.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx`
- **Recommended Safe Fix:**
  Only display the error banner if no profile data is available at all.
- **Retesting Steps:**
  1. Verify no error banner when doctor profile details are present.

---

### [DOC-022] Sync Profile Button Fails to Refresh Data Cleanly
- **Test Case Ref:** `TC_DOC_PRF_032`
- **Submodule:** Profile & Slots / Profile Sync
- **Severity:** High
- **Reproduction Steps:**
  1. Click "Sync Profile" button.
- **Probable Root Cause:**
  Re-calls failing backend `GET /doctor-profile` without handling network tunnel failure gracefully.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx`
  - `src/services/doctorProfileService.js`
- **Recommended Safe Fix:**
  Catch fetch errors and notify user cleanly: "Using local profile data (Backend sync unavailable)".
- **Retesting Steps:**
  1. Click "Sync Profile"; verify spinning animation completes and informational toast appears.

---

### [DOC-023] Missing Phone Number Validation on Edit Profile
- **Test Case Ref:** `TC_DOC_PRF_035`
- **Submodule:** Profile & Slots / Form Validation
- **Severity:** High
- **Reproduction Steps:**
  1. Edit profile, enter 9 digits in Phone field.
  2. Click Save.
- **Probable Root Cause:**
  Frontend `validateForm` does not validate 10-digit phone format before sending PUT request, leading to HTTP 500 error from backend.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx` (lines 145-185)
- **Recommended Safe Fix:**
  Add client-side validation: `if (!/^\d{10}$/.test(cleanedPhone)) errs.phone = 'Please enter a valid 10-digit mobile number';`.
- **Retesting Steps:**
  1. Enter 9 digits; click Save; verify inline validation error appears and save is blocked.

---

### [DOC-024] Missing Consultation Fee Range Validation on Edit Profile
- **Test Case Ref:** `TC_DOC_PRF_036`
- **Submodule:** Profile & Slots / Form Validation
- **Severity:** High
- **Reproduction Steps:**
  1. Enter negative number (e.g., `-100`) or non-numeric value in Consultation Fee.
  2. Click Save.
- **Probable Root Cause:**
  Frontend does not validate positive numeric fee values before submitting.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx` (lines 145-185)
- **Recommended Safe Fix:**
  Add validation: `if (isNaN(fee) || Number(fee) < 0) errs.consultationFee = 'Consultation fee must be a non-negative number';`.
- **Retesting Steps:**
  1. Enter negative fee; click Save; verify inline validation error blocks submission.

---

### [DOC-025] Cancelling Edit Profile Does Not Discard Changes
- **Test Case Ref:** `TC_DOC_PRF_037`
- **Submodule:** Profile & Slots / State Discard
- **Severity:** High
- **Reproduction Steps:**
  1. Edit profile, change First Name from "Doctor" to "nurse".
  2. Click "Cancel".
  3. Observe profile card.
- **Probable Root Cause:**
  Input fields mutate `profileData` directly. Cancel button (line 365) sets `isEditingProfile(false)` without resetting `profileData` back to `activeDoctor`.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx` (lines 363-374)
- **Recommended Safe Fix:**
  In Cancel click handler, reset `profileData` from `activeDoctor`:
  ```javascript
  onClick={() => {
    setIsEditingProfile(false);
    resetProfileDataFromActiveDoctor();
    setFieldErrors({});
  }}
  ```
- **Retesting Steps:**
  1. Change first name; click Cancel; verify profile card retains original value.

---

### [DOC-026] Adding Planned Leave with Inverted Dates Accepted Without Validation
- **Test Case Ref:** `TC_DOC_PRF_039`
- **Submodule:** Profile & Slots / Leave Validation
- **Severity:** High
- **Reproduction Steps:**
  1. Click "+ Add Planned Leave".
  2. Set Start Date: `2026-11-17`, End Date: `2026-11-16`.
  3. Click Save.
- **Probable Root Cause:**
  `handleLeaveSubmit` does not validate `leaveEnd >= leaveStart`.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx` (lines 236-245)
- **Recommended Safe Fix:**
  Add validation: `if (new Date(leaveEnd) < new Date(leaveStart)) { addToast('End date cannot be earlier than start date', 'error'); return; }`.
- **Retesting Steps:**
  1. Enter end date earlier than start date; verify error message and submission prevented.

---

### [DOC-027] Planned Leave Deleted Immediately Without Confirmation Prompt
- **Test Case Ref:** `TC_DOC_PRF_041`
- **Submodule:** Profile & Slots / Leave Deletion UX
- **Severity:** High
- **Reproduction Steps:**
  1. Click delete icon on any planned leave entry.
- **Probable Root Cause:**
  `ProfilePage.jsx` line 981 calls `removePlannedLeave(leave.id)` directly without confirmation.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx` (lines 978-985)
- **Recommended Safe Fix:**
  Add confirmation modal or `window.confirm('Are you sure you want to cancel this planned leave?')` before executing delete.
- **Retesting Steps:**
  1. Click delete icon; verify confirmation prompt appears; click Cancel and verify leave remains.

---

### [DOC-028] Add Progress Note Lacks User-Visible Mandatory Field Validation Message
- **Test Case Ref:** `TC_DOC_MED_028`
- **Submodule:** Medical Records / Add Progress Note
- **Severity:** High
- **Reproduction Steps:**
  1. Click "Add Progress Note".
  2. Leave text area empty.
  3. Attempt to save.
- **Probable Root Cause:**
  Save button is silently disabled with `disabled={!noteText.trim()}` without displaying an inline error message explaining the requirement.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/components/emr/AddEMRNoteModal.jsx` (lines 58-92)
- **Recommended Safe Fix:**
  Keep button active or show tooltip/helper text: "Progress note entry is mandatory to save."
- **Retesting Steps:**
  1. Open modal with empty text; verify helper text clearly indicates mandatory requirement.

---

# SECTION 3: MEDIUM PRIORITY DEFECTS (P2)

---

### [DOC-029] Messages Button on Reports Page Has No Handler or Drawer
- **Test Case Ref:** `TC_DOC_RA_008`
- **Submodule:** Reports & Analytics / Header Actions
- **Severity:** Medium
- **Reproduction Steps:**
  1. Click MessageSquare icon in Reports & Analytics header.
- **Probable Root Cause:**
  Button has no `onClick` handler and no doctor messaging component exists.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ReportsPage.jsx` (lines 207-213)
- **Recommended Safe Fix:**
  Attach an informational modal or connect to consultation chat/nursing intercom.
- **Retesting Steps:**
  1. Click Messages button; verify clinical messages drawer opens.

---

### [DOC-030] Analytics Chart Fails to Update on Weekly, Monthly, Yearly Selection
- **Test Case Ref:** `TC_DOC_RA_010`
- **Submodule:** Reports & Analytics / Chart Reactivity
- **Severity:** Medium
- **Reproduction Steps:**
  1. Click calendar filter dropdown on Analytics chart.
  2. Switch between Weekly, Monthly, Yearly.
- **Probable Root Cause:**
  Chart bars hardcode `weeklyAnalyticsData` (line 421) regardless of `activeRange` selection.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ReportsPage.jsx` (lines 355-430)
- **Recommended Safe Fix:**
  Define datasets for monthly (4 weeks / 12 months) and yearly spans and dynamically render chart bars based on `activeRange`.
- **Retesting Steps:**
  1. Switch between Weekly, Monthly, and Yearly; verify chart labels and bars update dynamically.

---

### [DOC-031] Admitted Patients Table Not Sorted in Strict Descending Order
- **Test Case Ref:** `TC_DOC_IPD_018`
- **Submodule:** Admitted Patients / Table Sort
- **Severity:** Medium
- **Reproduction Steps:**
  1. Inspect "Admitted On" column in Admitted Patients table.
- **Probable Root Cause:**
  Patients array is not sorted by combined date and time descending.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 115-121)
- **Recommended Safe Fix:**
  Sort `activeAdmitted` using `new Date(b.admissionDate + ' ' + b.admissionTime) - new Date(a.admissionDate + ' ' + a.admissionTime)`.
- **Retesting Steps:**
  1. Verify table rows are ordered strictly latest to earliest.

---

### [DOC-032] Admitted Patients Search Fails with Leading/Trailing Spaces
- **Test Case Ref:** `TC_DOC_IPD_019`
- **Submodule:** Admitted Patients / Search Sanitization
- **Severity:** Medium
- **Reproduction Steps:**
  1. Enter `"  Rajesh Kumar  "` in Admitted Patients search box.
- **Probable Root Cause:**
  `const q = searchQuery.toLowerCase();` does not call `.trim()`.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (line 131)
- **Recommended Safe Fix:**
  Change to `const q = searchQuery.trim().toLowerCase();`.
- **Retesting Steps:**
  1. Search with extra spaces; verify matching patient displays correctly.

---

### [DOC-033] Empty State Missing When Date Filter Has Zero Admissions
- **Test Case Ref:** `TC_DOC_IPD_021`
- **Submodule:** Admitted Patients / Empty State
- **Severity:** Medium
- **Reproduction Steps:**
  1. Select a date with no admissions.
- **Probable Root Cause:**
  Date filter is not wired into filtering logic (linked to DOC-017).
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx`
- **Recommended Safe Fix:**
  Fix date filter and render `<div className="text-center py-12 ...">No patients admitted on {selectedDate}</div>`.
- **Retesting Steps:**
  1. Pick date with no admissions; verify empty-state message appears.

---

### [DOC-034] Combined Search and Date Filter Fails in Admitted Patients
- **Test Case Ref:** `TC_DOC_IPD_022`
- **Submodule:** Admitted Patients / Multi-Filter
- **Severity:** Medium
- **Reproduction Steps:**
  1. Select a date and enter a search query simultaneously.
- **Probable Root Cause:**
  Date filter is ignored; only search query is evaluated.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx`
- **Recommended Safe Fix:**
  Combine both conditions with logical AND: `matchesSearch && matchesDate`.
- **Retesting Steps:**
  1. Verify only patients matching BOTH the chosen date and search term appear.

---

### [DOC-035] Attending Doctor Label Displays Generic "Doctor" Instead of Assigned Doctor
- **Test Case Ref:** `TC_DOC_MED_027`
- **Submodule:** Medical Records / Header
- **Severity:** Medium
- **Reproduction Steps:**
  1. Select a patient record in Medical Records.
  2. Check "Attending" label in top right of EMR header.
- **Probable Root Cause:**
  Renders `activeDoctor?.name` (which defaults to 'Doctor') instead of `activeRecord.timeline[0]?.doctor`.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/MedicalRecordsPage.jsx` (line 273)
- **Recommended Safe Fix:**
  Display `activeRecord.attendingDoctor || activeRecord.timeline?.[0]?.doctor || activeDoctor?.name`.
- **Retesting Steps:**
  1. Select Rajesh Kumar; verify Attending shows "Dr. Samatha Arora".

---

### [DOC-036] Add Progress Note Opens for Default Patient When Filter Has Zero Results
- **Test Case Ref:** `TC_DOC_MED_029`
- **Submodule:** Medical Records / Selection Guard
- **Severity:** Medium
- **Reproduction Steps:**
  1. Search for non-existent patient.
  2. Click "Add Progress Note".
- **Probable Root Cause:**
  `activeRecord` falls back to `emrRecords[0]` even when `filteredRecords.length === 0`.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/MedicalRecordsPage.jsx` (lines 38-39, 93)
- **Recommended Safe Fix:**
  Disable "Add Progress Note" button or show warning when `filteredRecords.length === 0`.
- **Retesting Steps:**
  1. With 0 search results, verify button is disabled or alerts user to select a valid patient.

---

### [DOC-037] Edit Doctor Profile Leaves Background Error Banner Visible
- **Test Case Ref:** `TC_DOC_PRF_033`
- **Submodule:** Profile & Slots / UI Cleanup
- **Severity:** Medium
- **Reproduction Steps:**
  1. When error banner is present, click "Edit Doctor Profile".
- **Probable Root Cause:**
  Error banner is rendered globally above the form and not dismissed or hidden in modal/edit mode.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx`
- **Recommended Safe Fix:**
  Hide `profileError` banner while `isEditingProfile` is true.
- **Retesting Steps:**
  1. Click Edit Doctor Profile; verify form opens cleanly without background error alert.

---

### [DOC-038] Expired Planned Leaves Display as Active Planned Leaves
- **Test Case Ref:** `TC_DOC_PRF_038`
- **Submodule:** Profile & Slots / Leave Display
- **Severity:** Medium
- **Reproduction Steps:**
  1. Inspect Planned Leaves section in Profile page.
  2. Note leave entry dated `2026-10-12` to `2026-10-16`.
- **Probable Root Cause:**
  No date comparison distinguishes completed/past leaves from future planned leaves.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx` (lines 960-985)
- **Recommended Safe Fix:**
  Check `new Date(leave.endDate) < new Date()` and display a "Completed / Past" gray badge instead of amber indicator.
- **Retesting Steps:**
  1. Verify expired leaves show "Completed" badge and future leaves show "Upcoming".

---

### [DOC-039] Planned Leave Form Allows Overlapping Date Ranges
- **Test Case Ref:** `TC_DOC_PRF_040`
- **Submodule:** Profile & Slots / Overlap Validation
- **Severity:** Medium
- **Reproduction Steps:**
  1. Open Add Planned Leave form.
  2. Keep default dates (`2026-10-12` to `2026-10-16`) and click Confirm Leave Block.
- **Probable Root Cause:**
  `addPlannedLeave` does not perform date range collision checks against existing leave entries.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ProfilePage.jsx`
  - `src/portals/doctor/stores/useDoctorStore.js`
- **Recommended Safe Fix:**
  Check for overlapping dates:
  ```javascript
  const hasOverlap = availability.plannedLeaves.some(l => 
    (start <= l.endDate && end >= l.startDate)
  );
  if (hasOverlap) { addToast('Selected dates overlap with an existing leave block', 'error'); return; }
  ```
- **Retesting Steps:**
  1. Attempt to add duplicate/overlapping dates; verify warning message prevents creation.

---

# SECTION 4: LOW PRIORITY DEFECTS (P3)

---

### [DOC-040] Metric Card Three-Dot Menus in Reports Page Are Non-Functional
- **Test Case Ref:** `TC_DOC_RA_009`
- **Submodule:** Reports & Analytics / UI Actions
- **Severity:** Low
- **Reproduction Steps:**
  1. Click three-dot icons on Total Patient, Overall Room, and Appointment boxes.
- **Probable Root Cause:**
  Buttons have no `onClick` handlers or dropdown state.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/ReportsPage.jsx` (lines 246-248, 280-282, 314-316)
- **Recommended Safe Fix:**
  Add a dropdown menu offering "Export Summary", "View Detailed Roster", and "Refresh Card Metric".
- **Retesting Steps:**
  1. Click three-dot icon; verify contextual dropdown opens.

---

### [DOC-041] Admitted Patients Row Actions Menu Does Not Close on Outside Click
- **Test Case Ref:** `TC_DOC_IPD_023`
- **Submodule:** Admitted Patients / UX
- **Severity:** Low
- **Reproduction Steps:**
  1. Click three-dot icon on patient row.
  2. Click outside the menu on the table background.
- **Probable Root Cause:**
  No outside click event listener or backdrop overlay is attached to `openActionMenuId`.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 510-585)
- **Recommended Safe Fix:**
  Add transparent backdrop overlay `<div className="fixed inset-0 z-30" onClick={() => setOpenActionMenuId(null)} />` or a `useClickAway` hook.
- **Retesting Steps:**
  1. Open menu and click outside; verify menu closes immediately.

---

### [DOC-042] Medical Records Search with Leading/Trailing Spaces Returns No Records
- **Test Case Ref:** `TC_DOC_MED_025`
- **Submodule:** Medical Records / Search Sanitization
- **Severity:** Low
- **Reproduction Steps:**
  1. Enter `"  Rajesh Kumar  "` in Medical Records search box.
- **Probable Root Cause:**
  `const q = search.toLowerCase();` does not trim whitespace.
- **Exact Files Requiring Changes:**
  - `src/portals/doctor/pages/MedicalRecordsPage.jsx` (line 42)
- **Recommended Safe Fix:**
  Change to `const q = search.trim().toLowerCase();`.
- **Retesting Steps:**
  1. Enter patient name with spaces; verify matching patient record appears.

---

## Retesting & Verification Procedure (Post-Approval)

When you approve fixing these defects, fixes will be applied **one issue at a time in strict priority order (Critical P0 -> High P1 -> Medium P2 -> Low P3)**. After each individual fix:
1. Vite dev server compilation will be validated (`npm run build`).
2. Exact reproduction steps will be retested to ensure the defect is eliminated.
3. Regression verification will ensure adjacent workflows are unaffected.
4. The status in this Bug Fix Tracker will be updated to `RESOLVED` with the commit/timestamp.
