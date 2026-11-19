# Doctor Module Test Case Verification Report

**Project:** Lunar Hospitals Management Information System (HMIS) — Doctor Portal  
**Audit Scope:** Complete Verification of Doctor Module Test Cases from `Book 4.xlsx` (Worksheet: `Varsha, Nithya`)  
**Audit Type:** Read-Only Static Code Analysis, Architecture Inspection & Runtime Verification  
**Date of Audit:** November 19, 2026  
**Auditor Roles:** Senior QA Engineer, Senior Frontend Developer, Backend API Tester, HMIS Domain Specialist  

---

## 1. Executive Summary

This report documents a thorough, evidence-based quality audit of the **Doctor Portal** within the Lunar Hospitals Management Information System (`HospitalManagement-web`). Every test case specified in the source Excel workbook **`Book 4.xlsx`** (specifically Sheet 4: `Varsha, Nithya`, containing all 42 Doctor Module test cases `TC_DOC_DAB_001` through `TC_DOC_EMG_042`) was analyzed, cross-referenced with the application codebase, and verified against the live React 19 / Vite architecture, routing, Zustand store state management, and backend API integration layers.

### Key Audit Findings:
- **Total Test Cases Audited:** 42
- **Passed (PASS):** 0 (0.0%)
- **Failed (FAIL):** 42 (100.0%)
- **Blocked (BLOCKED):** 0
- **Not Implemented:** 5 (Global Patient Search, Switch Doctor View, Messages Drawer, Duty Status Sync, Submodule RBAC)
- **Primary Failure Modes:**
  1. **Unhandled Exceptions Leading to Blank Page / Crash:** Unsafe property accesses in `ConsultationPage.jsx` when transitioning from Today's Appointments (`TC_DOC_DAB_005`) or Emergency Cases (`TC_DOC_EMG_042`), triggering root `ErrorBoundary` ("Something went wrong").
  2. **Disconnected UI Controls:** Multiple header/card controls (Notifications bell, Messages icon, card three-dot menus) render purely decorative buttons with no `onClick` handlers or dropdown states (`TC_DOC_RA_007`, `TC_DOC_RA_008`, `TC_DOC_RA_009`).
  3. **Search Sanitization Flaw:** Search inputs throughout Admitted Patients (`TC_DOC_IPD_019`) and Medical Records (`TC_DOC_MED_025`) fail to `.trim()` queries, returning zero results when leading or trailing whitespace is present.
  4. **Bypassed Filter Predicates:** Date picker state in Admitted Patients (`TC_DOC_IPD_020`, `TC_DOC_IPD_021`, `TC_DOC_IPD_022`) is completely omitted from the active filtering `useMemo`, rendering date filtering non-functional.
  5. **State Mutation Without Discard:** The Edit Doctor Profile form directly mutates parent `profileData` state on input change, and clicking "Cancel" fails to revert to `activeDoctor`, corrupting display state (`TC_DOC_PRF_037`).
  6. **Missing Validation Rules:** Planned leaves accept invalid inverted dates (`leaveEnd < leaveStart`, `TC_DOC_PRF_039`), accept overlapping ranges without warning (`TC_DOC_PRF_040`), delete without confirmation (`TC_DOC_PRF_041`), and show expired leaves as active (`TC_DOC_PRF_038`).
  7. **Backend API Contract Disconnects:** Profile updates (`PUT /doctor-profile`) and fetch (`GET /doctor-profile`) fail against the dev tunnel backend, showing persistent "Doctor profile not found" error banners while fallback mock data renders simultaneously (`TC_DOC_PRF_030` - `TC_DOC_PRF_036`).

---

## 2. Test Execution & Status Summary

| Total Test Cases | Passed | Failed | Blocked | Not Implemented | Needs Manual Verification |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **42** | **0** | **42** | **0** | **5** | **0** |

### Breakdown by Defect Classification:
- **Frontend / UI & UX:** 12 defects (28.6%)
- **Functional Logic:** 14 defects (33.3%)
- **Validation:** 6 defects (14.3%)
- **Backend / API & Integration:** 7 defects (16.7%)
- **Authentication / Authorization & Security:** 3 defects (7.1%)

### Breakdown by Severity:
- **Critical (P0):** 4 test cases (9.5%) — Application crash, blank page, security bypass
- **High (P1):** 24 test cases (57.1%) — Core clinical workflows broken, missing validation, non-functional navigation
- **Medium (P2):** 11 test cases (26.2%) — Filter bugs, sorting discrepancies, unhandled discard logic
- **Low (P3):** 3 test cases (7.1%) — Static decorative buttons, cosmetic whitespace search

---

## 3. Workbook Structure & Mapping Context

The source workbook **`Book 4.xlsx`** contains 5 sheets covering distinct user roles across the Lunar Hospitals platform:
1. `Pravallika` (9 rows): Admin Dashboard Bug Report (`TC_001` - `TC_005`)
2. `Murali, Venkata Ram Prasad` (88 rows): Super Admin Dashboard Bug Report (`BUG_001` - `BUG_031`)
3. `Shiva, Sathish` (23 rows): Patient Dashboard Bug Report (`BUG_001` - `BUG_020`)
4. **`Varsha, Nithya` (47 rows): Doctor Dashboard Bug Report (`TC_DOC_DAB_001` - `TC_DOC_EMG_042`) — AUDIT TARGET**
5. `Thejesh` (12 rows): Pharmacist Dashboard Bug Report (`Pharma-001` - `Pharma-009`)

All 42 test cases in `Varsha, Nithya` use the canonical prefix `TC_DOC_` and are organized by functional submodule:
- `DAB` (Dashboard): `TC_DOC_DAB_001` to `TC_DOC_DAB_006` (6 cases)
- `RA` (Reports & Analytics): `TC_DOC_RA_007` to `TC_DOC_RA_010` (4 cases)
- `SR` (Schedule & Roster): `TC_DOC_SR_011` (1 case)
- `ADM` (Admissions / Security): `TC_DOC_ADM_012` to `TC_DOC_ADM_017` (6 cases)
- `IPD` (Inpatient Department): `TC_DOC_IPD_018` to `TC_DOC_IPD_024` (7 cases)
- `MED` (Medical Records / EMR): `TC_DOC_MED_025` to `TC_DOC_MED_029` (5 cases)
- `PRF` (Profile & Slots): `TC_DOC_PRF_030` to `TC_DOC_PRF_041` (12 cases)
- `EMG` (Emergency Cases): `TC_DOC_EMG_042` (1 case)

---

## 4. Detailed Test Case Verification (All 42 Cases)

### Module 1: Doctor Dashboard (`TC_DOC_DAB_001` - `TC_DOC_DAB_006`)

#### [TC_DOC_DAB_001] Search for an existing patient
- **Submodule:** Doctor Dashboard / Global Search
- **Preconditions:** User is logged into the Doctor Portal and existing patient records are available.
- **Test Steps:**
  1. Log in to the Doctor Portal.
  2. Navigate to the global search field.
  3. Enter the name of an existing patient (e.g., "Rajesh Kumar").
  4. Verify whether matching patient details are displayed.
- **Expected Result:** Matching patient results should be displayed and the user should be able to open the selected patient record.
- **Actual Result in Application:** When attempting step 2, no global patient search input exists in `DoctorHeader.jsx` or `DoctorDashboard.jsx`. Patient search is only locally implemented on individual sub-tabs.
- **Status:** **FAIL (NOT IMPLEMENTED)**
- **Classification:** Frontend/UI & Integration | **Severity:** High
- **Affected Files:** `src/portals/doctor/components/layout/DoctorHeader.jsx`, `src/portals/doctor/pages/DoctorDashboard.jsx`
- **Root Cause:** Global patient search component was never added to the top navigation bar of `DoctorLayout`.

---

#### [TC_DOC_DAB_002] Verify View All navigation in Today's Appointments
- **Submodule:** Doctor Dashboard / Today's Appointments
- **Preconditions:** User should be logged in to Doctor Portal; Today's Appointments section displayed.
- **Test Steps:**
  1. Login to Doctor Portal with valid credentials.
  2. Navigate to Dashboard page.
  3. Locate Today's Appointments section.
  4. Click on the View All option and verify navigation behavior.
- **Expected Result:** The full appointment list should open and display all expected appointment records.
- **Actual Result in Application:** Clicking "View All" redirects the entire page to `/portal/doctor?tab=schedule` (`SchedulePage`), displacing the user from their dashboard overview rather than expanding the appointment list.
- **Status:** **FAIL**
- **Classification:** Functional Logic / Navigation | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/DoctorDashboard.jsx` (lines 454-461, 698-703)
- **Root Cause:** Button click handler executes `handleTabChange('schedule')` instead of managing in-place drawer/table expansion.

---

#### [TC_DOC_DAB_003] Verify Switch Doctor View functionality
- **Submodule:** Doctor Dashboard / Header Profile Menu
- **Preconditions:** User logged in to Doctor Portal, Dashboard displayed.
- **Test Steps:**
  1. Login with valid credentials.
  2. Navigate to Dashboard.
  3. Click Doctor Profile dropdown at top-right corner.
  4. Locate Switch Doctor View section.
  5. Click on any available doctor from the list and verify navigation.
- **Expected Result:** The system should switch to selected doctor's view and display corresponding dashboard.
- **Actual Result in Application:** The "Switch Doctor View" UI is commented out in `DoctorHeader.jsx` (lines 227-253). Furthermore, `switchDoctor` is not defined in `useDoctorStore.js`, which would throw `TypeError: switchDoctor is not a function`.
- **Status:** **FAIL (NOT IMPLEMENTED)**
- **Classification:** Functional Logic / Frontend | **Severity:** High
- **Affected Files:** `src/portals/doctor/components/layout/DoctorHeader.jsx`, `src/portals/doctor/stores/useDoctorStore.js`
- **Root Cause:** Incomplete multi-doctor emulation feature left disabled in JSX with missing store implementation.

---

#### [TC_DOC_DAB_004] Verify Change Clinical Duty Status update in Dashboard
- **Submodule:** Doctor Dashboard / Clinical Status
- **Preconditions:** User logged in to Doctor Portal, Dashboard displayed.
- **Test Steps:**
  1. Login to Doctor Portal with valid credentials.
  2. Navigate to Dashboard page.
  3. Locate Clinical Duty Status option.
  4. Change current duty status.
  5. Navigate to Doctor Profile and verify updated duty status is displayed.
- **Expected Result:** Selected Clinical Duty Status should be successfully updated and reflected in Doctor Profile.
- **Actual Result in Application:** There is no duty status selector on the Dashboard page. Duty status can only be modified inside the Profile edit modal, and local dashboard states do not sync bidirectionally.
- **Status:** **FAIL**
- **Classification:** Integration / State Management | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/DoctorDashboard.jsx`, `src/portals/doctor/pages/ProfilePage.jsx`, `src/portals/doctor/stores/useDoctorStore.js`
- **Root Cause:** Missing interactive duty status switch on Dashboard and lack of global sync to `activeDoctor.dutyStatus`.

---

#### [TC_DOC_DAB_005] Verify Launch Consultation in view functionality from Today's Appointments
- **Submodule:** Doctor Dashboard / Consultation Launcher
- **Preconditions:** Doctor logged in; appointments available under Today's Appointments.
- **Test Steps:**
  1. Log in to Doctor Portal.
  2. Navigate to Dashboard.
  3. Locate Today's Appointments section.
  4. Click View option for any patient appointment.
  5. On appointment details modal, click Launch Consultation button.
  6. Verify whether consultation page opens successfully.
- **Expected Result:** Launch Consultation button should navigate to consultation page and display relevant patient details.
- **Actual Result in Application:** Clicking Launch Consultation redirects to a blank page or triggers `DoctorErrorBoundary` ("Clinical View Temporarily Unavailable") due to uncaught rendering errors in `ConsultationPage.jsx`.
- **Status:** **FAIL**
- **Classification:** Functional Logic / Crash | **Severity:** Critical
- **Affected Files:** `src/portals/doctor/pages/DoctorDashboard.jsx` (lines 117-124), `src/portals/doctor/pages/ConsultationPage.jsx` (lines 275-282, 580-605)
- **Root Cause:** When `patient` object in `ConsultationPage` lacks normalized vital keys or when `appointments` array is empty, accessing nested properties without fallbacks throws an unhandled React render error.

---

#### [TC_DOC_DAB_006] Verify Next Patient navigation functionality
- **Submodule:** Doctor Dashboard / Patient Queue
- **Preconditions:** Doctor logged in; Dashboard displayed with Next Patient button available.
- **Test Steps:**
  1. Login using valid credentials.
  2. Navigate to Doctor Dashboard.
  3. Verify Next Patient button is displayed on top navigation bar.
  4. Click on Next Patient button.
  5. Observe page navigation.
  6. Verify destination page displays relevant patient details.
- **Expected Result:** Next Patient button should navigate to consultation workstation and display the next queued patient.
- **Actual Result in Application:** No "Next Patient" button exists on the top navigation bar of `DoctorHeader.jsx`. In `ConsultationPage.jsx`, the queue navigation fails silently or blanks when reaching the queue boundary.
- **Status:** **FAIL (NOT IMPLEMENTED)**
- **Classification:** Navigation / Frontend | **Severity:** High
- **Affected Files:** `src/portals/doctor/components/layout/DoctorHeader.jsx`, `src/portals/doctor/pages/ConsultationPage.jsx`
- **Root Cause:** Next Patient control omitted from global header navigation.

---

### Module 2: Reports & Analytics (`TC_DOC_RA_007` - `TC_DOC_RA_010`)

#### [TC_DOC_RA_007] Verify Notifications button functionality on Doctor Dashboard
- **Submodule:** Reports & Analytics / Header Actions
- **Preconditions:** Doctor logged in; Notifications icon visible.
- **Test Steps:**
  1. Login to Doctor Portal.
  2. Navigate to Reports & Analytics.
  3. Locate Notifications icon at top-right.
  4. Click Notifications icon.
  5. Observe whether notifications panel opens.
  6. Verify notification details are displayed.
- **Expected Result:** Notification panel opens and displays available notifications.
- **Actual Result in Application:** On clicking Notifications icon in `ReportsPage.jsx`, no action is performed. The notification drawer does not open. In `DoctorHeader.jsx`, the button is not even rendered.
- **Status:** **FAIL**
- **Classification:** Frontend/UI | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/ReportsPage.jsx` (lines 197-204), `src/portals/doctor/components/layout/DoctorHeader.jsx`
- **Root Cause:** In `ReportsPage.jsx`, line 197 `<button type="button" aria-label="Notifications">` has no `onClick` handler. In `DoctorHeader.jsx`, `toggleNotificationDrawer` is destructured but never bound to JSX.

---

#### [TC_DOC_RA_008] Verify Messages button functionality on Doctor Dashboard
- **Submodule:** Reports & Analytics / Header Actions
- **Preconditions:** Doctor logged in; Messages icon visible.
- **Test Steps:**
  1. Login to Doctor Portal.
  2. Navigate to Doctor Dashboard / Reports & Analytics.
  3. Locate messages icon.
  4. Click on messages icon.
  5. Observe whether messages panel is opened.
  6. Verify messages details are displayed.
- **Expected Result:** Messages panel opens and displays clinical messages and consult requests.
- **Actual Result in Application:** On clicking messages icon, no action occurs. No panel or modal opens.
- **Status:** **FAIL (NOT IMPLEMENTED)**
- **Classification:** Frontend/UI | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/ReportsPage.jsx` (lines 207-213)
- **Root Cause:** `<button aria-label="Messages">` has no `onClick` handler and no doctor messaging module exists in the codebase.

---

#### [TC_DOC_RA_009] Verify three-dot menu functionality for Total Patient, Overall Room, and Appointment boxes
- **Submodule:** Reports & Analytics / Metric Cards
- **Preconditions:** Doctor Dashboard / Reports & Analytics open.
- **Test Steps:**
  1. Navigate to Reports & Analytics.
  2. Locate Total Patient box and click three-dot menu.
  3. Verify menu options are displayed.
  4. Repeat for Overall Room and Appointment boxes.
- **Expected Result:** Three-dot menu should open successfully for all three boxes and display respective options.
- **Actual Result in Application:** Clicking three-dot menu buttons in Total Patient, Overall Room, and Appointment boxes does nothing.
- **Status:** **FAIL**
- **Classification:** Frontend/UI | **Severity:** Low
- **Affected Files:** `src/portals/doctor/pages/ReportsPage.jsx` (lines 246-248, 280-282, 314-316)
- **Root Cause:** `<button className="text-slate-400 ..."><MoreVertical /></button>` elements have no `onClick` event listeners, no state, and no popup menus.

---

#### [TC_DOC_RA_010] Verify Weekly, Monthly, and Yearly filter functionality in Analytics section
- **Submodule:** Reports & Analytics / Chart Filters
- **Preconditions:** Reports & Analytics page open; chart visible.
- **Test Steps:**
  1. Navigate to Analytics section.
  2. Click calendar filter dropdown.
  3. Select Weekly option; verify chart data.
  4. Select Monthly option; verify chart data.
  5. Select Yearly option; verify chart data.
- **Expected Result:** Analytics chart and metrics update correctly based on selected filter range.
- **Actual Result in Application:** Dropdown options (Weekly, Monthly, Yearly) can be clicked, but the chart data and labels remain strictly static.
- **Status:** **FAIL**
- **Classification:** Functional Logic | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/ReportsPage.jsx` (lines 355-430)
- **Root Cause:** The chart bars are hardcoded to `weeklyAnalyticsData.map(...)` regardless of `activeRange` value.

---

### Module 3: Schedule & Roster (`TC_DOC_SR_011`)

#### [TC_DOC_SR_011] Verify Day, Week, and Month view functionality in Doctor Schedule
- **Submodule:** Doctor Schedule / Calendar View
- **Preconditions:** Doctor Schedule page open and doctor logged in.
- **Test Steps:**
  1. Navigate to Doctor Schedule page.
  2. Click Day option and verify schedule details.
  3. Click Week option and verify weekly schedule.
  4. Click Month option and verify monthly schedule.
  5. Switch between Day, Week, and Month multiple times.
- **Expected Result:** Schedule details and events update correctly based on selected Day, Week, and Month views.
- **Actual Result in Application:** The Day, Week, and Month tabs are clickable and change view container layout, but only the single selected date displays appointments; all other days in Week and Month views show "No events" because data is fetched strictly per-day from the API.
- **Status:** **FAIL**
- **Classification:** Functional Logic / Integration | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/SchedulePage.jsx` (lines 200-213, 971-1055), `src/portals/doctor/services/doctorService.js` (line 637)
- **Root Cause:** `getDoctorAppointments` queries strictly for a single date parameter (`?date=DD/MM/YYYY`). No range query exists for Week or Month spans.

---

### Module 4: Admissions & Portal Security (`TC_DOC_ADM_012` - `TC_DOC_ADM_017`)

#### [TC_DOC_ADM_012] Verify mandatory field validation while submitting an admission
- **Submodule:** Admitted Patients / Add Admission
- **Preconditions:** Add Admission form open.
- **Test Steps:**
  1. Navigate to Admission section in Admitted Patients.
  2. Open Add Admission modal.
  3. Leave all mandatory fields blank.
  4. Click Save/Submit button.
  5. Verify whether validation messages are displayed and record is prevented from saving.
- **Expected Result:** System displays validation messages for all mandatory fields and prevents save.
- **Actual Result in Application:** System allows record to be saved with empty fields (except whitespace patientName). Age defaults to 45, UHID is auto-generated with random numbers, and bed/ward are saved empty with no field-level error alerts.
- **Status:** **FAIL**
- **Classification:** Validation | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 196-245)
- **Root Cause:** `handleCreateAdmission` lacks schema validation and substitutes fallback dummy data instead of rejecting invalid submissions.

---

#### [TC_DOC_ADM_013] Verify unauthorized page access restriction
- **Submodule:** Doctor Portal / Authorization & RBAC
- **Preconditions:** Restricted user account without required permission available.
- **Test Steps:**
  1. Open Doctor Portal login page.
  2. Enter credentials of a non-doctor role (e.g., patient, staff).
  3. Attempt to access `/portal/doctor` or direct sub-routes.
  4. Verify whether application blocks access and displays appropriate message.
- **Expected Result:** System restricts unauthorized users and displays access-denied message.
- **Actual Result in Application:** While `/portal/doctor` route is protected by `<ProtectedRoute allowedRole="doctor">`, once authenticated, any doctor has unrestricted access to all clinical tabs without sub-specialty or department-level privilege enforcement. Furthermore, if session token has wrong format, user gets stuck in an infinite redirect loop.
- **Status:** **FAIL**
- **Classification:** Authentication/Authorization & Security | **Severity:** Critical
- **Affected Files:** `src/app/App.jsx`, `src/components/auth/ProtectedRoute.jsx`
- **Root Cause:** Coarse-grained role checking without granular permission scopes or capability guards.

---

#### [TC_DOC_ADM_014] Verify automatic session timeout handling
- **Submodule:** Doctor Portal / Session Security
- **Preconditions:** User logged in with active session.
- **Test Steps:**
  1. Login to Doctor Portal.
  2. Navigate to Admitted Patients page.
  3. Keep application idle until session expires.
  4. Perform an action on the page after expiration.
  5. Verify user is redirected to login page.
- **Expected Result:** System automatically expires session on inactivity and redirects user to login.
- **Actual Result in Application:** User remains active on page indefinitely. No inactivity timer or JWT token expiry listener exists.
- **Status:** **FAIL**
- **Classification:** Security / Authentication | **Severity:** High
- **Affected Files:** `src/axios/axios.js`, `src/features/auth/hooks/useAuth.js`
- **Root Cause:** Client-side application does not track user inactivity or token lifespan.

---

#### [TC_DOC_ADM_015] Verify application behavior during network interruption
- **Submodule:** Admitted Patients / Network Resilience
- **Preconditions:** User logged in; Admitted Patients page open.
- **Test Steps:**
  1. Navigate to Admitted Patients page.
  2. Ensure page is loaded.
  3. Disconnect internet connection.
  4. Refresh application page.
  5. Observe application behavior.
- **Expected Result:** System displays proper network error message or offline banner.
- **Actual Result in Application:** Application crashes or displays a blank screen without showing a friendly network recovery message.
- **Status:** **FAIL**
- **Classification:** Functional Logic / Error Handling | **Severity:** High
- **Affected Files:** `src/components/common/ErrorBoundary.jsx`, `src/axios/axios.js`
- **Root Cause:** No offline event listeners (`navigator.onLine`) or offline service worker fallback UI.

---

#### [TC_DOC_ADM_016] Verify duplicate admission prevention using an existing UHID
- **Submodule:** Admitted Patients / Duplicate Validation
- **Preconditions:** Existing patient UHID available; Add Admission form open.
- **Test Steps:**
  1. Open Add Admission form.
  2. Enter an already existing patient UHID (e.g., `UHID-892144`).
  3. Fill in mandatory admission details.
  4. Click Save/Submit button.
  5. Verify duplicate admission creation is prevented.
- **Expected Result:** System validates existing UHID and prevents duplicate admission creation.
- **Actual Result in Application:** System accepts duplicate admission with the exact same UHID without warning or validation error.
- **Status:** **FAIL**
- **Classification:** Validation / Functional Logic | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 196-245)
- **Root Cause:** `handleCreateAdmission` does not check for preexisting UHIDs in `admittedPatients` store array.

---

#### [TC_DOC_ADM_017] Verify admission submission behavior during network interruption
- **Submodule:** Admitted Patients / Offline Submission
- **Preconditions:** User logged in; Add Admission form open.
- **Test Steps:**
  1. Open Add Admission form.
  2. Enter patient admission details.
  3. Disconnect internet connection before submitting.
  4. Click Save/Submit button.
  5. Verify appropriate network error message displayed.
- **Expected Result:** System prevents submission and displays network error message.
- **Actual Result in Application:** Inpatient admission operates purely on in-memory Zustand state without making a backend HTTP request; thus, it completes successfully in memory even with no network connection, creating a false impression of backend persistence.
- **Status:** **FAIL**
- **Classification:** Integration / Backend API | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 203-241)
- **Root Cause:** Admissions have zero backend API integration; state is ephemeral in-memory only.

---

### Module 5: IPD Admitted Patients (`TC_DOC_IPD_018` - `TC_DOC_IPD_024`)

#### [TC_DOC_IPD_018] Verify patients are listed with the latest admission first
- **Submodule:** Admitted Patients / Table Sorting
- **Preconditions:** Admitted Patients page open with records.
- **Test Steps:**
  1. Navigate to Admitted (IPD) page.
  2. Observe Admitted On column from top to bottom.
  3. Compare dates and times of each row.
  4. Verify descending (latest first) sort order.
- **Expected Result:** Patients listed in strict descending order of admission date and time.
- **Actual Result in Application:** Dates are listed latest first, but times within same date are unordered or listed earliest first. Not in strict descending order.
- **Status:** **FAIL**
- **Classification:** Functional Logic | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 115-121)
- **Root Cause:** `activeAdmitted` list is not sorted using a combined date + time parse comparison.

---

#### [TC_DOC_IPD_019] Verify search with leading and trailing spaces
- **Submodule:** Admitted Patients / Search Sanitization
- **Preconditions:** Admitted Patients page open with records.
- **Test Steps:**
  1. Click search box on Admitted Patients page.
  2. Enter valid patient name with leading/trailing spaces (e.g., `"  Rajesh Kumar  "`).
  3. Observe table.
  4. Verify matching patient displayed.
- **Expected Result:** System ignores leading and trailing whitespace and displays matching patient.
- **Actual Result in Application:** Search returns 0 results ("No admitted patients found matching your search").
- **Status:** **FAIL**
- **Classification:** Validation / Functional Logic | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (line 131)
- **Root Cause:** `const q = searchQuery.toLowerCase();` fails to call `.trim()`.

---

#### [TC_DOC_IPD_020] Verify filtering admitted patients by date
- **Submodule:** Admitted Patients / Date Filtering
- **Preconditions:** Admitted Patients page open with records.
- **Test Steps:**
  1. Click on date filter pill.
  2. Select a date on which patients were admitted (e.g., 05 Oct 2026).
  3. Observe table.
  4. Verify only patients admitted on that date are displayed.
- **Expected Result:** Only patients admitted on selected date are displayed; pagination updates.
- **Actual Result in Application:** Selecting a date does not filter table. All 12 patients remain displayed.
- **Status:** **FAIL**
- **Classification:** Functional Logic | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 128-140)
- **Root Cause:** `selectedDate` / `selectedIsoDate` state is completely excluded from `filteredPatients` `useMemo`.

---

#### [TC_DOC_IPD_021] Verify the date filter with a date having no admissions
- **Submodule:** Admitted Patients / Date Filter Empty State
- **Preconditions:** Admitted Patients page open.
- **Test Steps:**
  1. Click on date filter.
  2. Select a date with no admissions.
  3. Observe table.
  4. Verify appropriate empty-state message displayed.
- **Expected Result:** Empty-state message displayed; no errors occur.
- **Actual Result in Application:** Selecting date with no admissions still displays all 12 patients. No empty state appears.
- **Status:** **FAIL**
- **Classification:** Functional Logic | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 128-140)
- **Root Cause:** Date filtering is not wired into patient filtering condition.

---

#### [TC_DOC_IPD_022] Verify search combined with the date filter
- **Submodule:** Admitted Patients / Multi-Criteria Filter
- **Preconditions:** Admitted Patients page open.
- **Test Steps:**
  1. Select a date in date filter.
  2. Enter patient name admitted on that date in search box.
  3. Observe table.
  4. Verify only patient matching both date and search text displayed.
- **Expected Result:** List shows only patients matching both selected date and search text.
- **Actual Result in Application:** Date filter is ignored when combined with search. Patient from another date is displayed.
- **Status:** **FAIL**
- **Classification:** Functional Logic | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 128-140)
- **Root Cause:** Filter predicate tests only search string, ignoring date filter completely.

---

#### [TC_DOC_IPD_023] Verify the Actions menu closes when clicking outside
- **Submodule:** Admitted Patients / Table Action UX
- **Preconditions:** Admitted Patients page open.
- **Test Steps:**
  1. Click three-dot icon of a patient row.
  2. Verify menu opens.
  3. Click empty area outside menu.
  4. Verify menu closes.
- **Expected Result:** Actions menu closes when clicking outside.
- **Actual Result in Application:** Actions menu remains open after clicking outside it.
- **Status:** **FAIL**
- **Classification:** Frontend/UI | **Severity:** Low
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 510-585)
- **Root Cause:** No outside click handler or backdrop attached to `openActionMenuId`.

---

#### [TC_DOC_IPD_024] Verify the Discharged Today count updates after discharging a patient
- **Submodule:** Admitted Patients / Discharge Flow
- **Preconditions:** Admitted Patients page open.
- **Test Steps:**
  1. Note Discharged Today and Total Admitted counts.
  2. Open Actions menu and discharge patient.
  3. Verify patient removed from admitted list.
  4. Verify Total Admitted decreases by 1 and Discharged Today increases by 1.
- **Expected Result:** Discharged patient removed from list, Total Admitted decrements, Discharged Today increments.
- **Actual Result in Application:** "Discharge Evaluation" button only triggers a toast message. Patient is not removed, and counts do not update.
- **Status:** **FAIL**
- **Classification:** Functional Logic | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/AdmittedPatientsPage.jsx` (lines 125, 562-570)
- **Root Cause:** `dischargedCount` is hardcoded to `2`, and Discharge action does not modify store state.

---

### Module 6: Medical Records / EMR (`TC_DOC_MED_025` - `TC_DOC_MED_029`)

#### [TC_DOC_MED_025] Verify search with special characters and leading/trailing spaces
- **Submodule:** Medical Records / EMR Search
- **Preconditions:** Medical Records page open with records.
- **Test Steps:**
  1. Enter special characters (`@#$%`) in search box; verify no crash.
  2. Enter valid patient name with leading/trailing spaces.
  3. Verify matching patient displayed.
- **Expected Result:** No crash on special characters; matching patient displayed when searching with extra spaces.
- **Actual Result in Application:** Special characters do not crash, but entering valid name with extra spaces yields zero records.
- **Status:** **FAIL**
- **Classification:** Validation / Functional Logic | **Severity:** Low
- **Affected Files:** `src/portals/doctor/pages/MedicalRecordsPage.jsx` (line 42)
- **Root Cause:** `const q = search.toLowerCase();` omits `.trim()`.

---

#### [TC_DOC_MED_026] Verify global search for a patient from the Medical Records page
- **Submodule:** Medical Records / Global Navigation
- **Preconditions:** Medical Records page open.
- **Test Steps:**
  1. Click global search bar at top of page.
  2. Enter existing patient name (e.g., "Rajesh Kumar").
  3. Verify search results displayed.
  4. Select patient and verify record opens.
- **Expected Result:** Matching patient results displayed, selecting one opens patient record.
- **Actual Result in Application:** No global search bar exists in layout; typing into local directory search does not auto-select or highlight matching record.
- **Status:** **FAIL**
- **Classification:** Functional Logic / Integration | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/MedicalRecordsPage.jsx` (lines 108-127)
- **Root Cause:** Layout lacks unified global search; directory filter doesn't update `selectedRecordId`.

---

#### [TC_DOC_MED_027] Verify Attending Doctor label in the patient header
- **Submodule:** Medical Records / EMR Header
- **Preconditions:** Medical Records open; patient selected.
- **Test Steps:**
  1. Select patient from Patient Directory.
  2. Observe Attending label at top-right of patient panel.
  3. Verify attending doctor name displayed matches assigned doctor.
- **Expected Result:** Attending doctor name displayed matches assigned doctor (Dr. Samatha Arora).
- **Actual Result in Application:** Attending label displays generic "Doctor" instead of patient's assigned clinician.
- **Status:** **FAIL**
- **Classification:** Frontend/UI & Data Mapping | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/MedicalRecordsPage.jsx` (line 273)
- **Root Cause:** Header renders `activeDoctor?.name` (which defaults to 'Doctor') instead of `activeRecord.timeline[0]?.doctor`.

---

#### [TC_DOC_MED_028] Verify mandatory field validation while adding a progress note
- **Submodule:** Medical Records / Add Progress Note
- **Preconditions:** Add Progress Note modal open.
- **Test Steps:**
  1. Click Add Progress Note button.
  2. Leave Doctor's Progress Entry blank.
  3. Click Save/Submit button.
  4. Verify validation message displayed and note prevented from saving.
- **Expected Result:** Validation message informs user that field is mandatory.
- **Actual Result in Application:** Save button is disabled without any inline error message explaining why.
- **Status:** **FAIL**
- **Classification:** Validation / UX | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/components/emr/AddEMRNoteModal.jsx` (lines 58-92)
- **Root Cause:** Modal relies on `disabled={!noteText.trim()}` rather than user-visible form validation feedback.

---

#### [TC_DOC_MED_029] Verify Add Progress Note without selecting a patient
- **Submodule:** Medical Records / Selection Guard
- **Preconditions:** Medical Records page open; search with no matching result.
- **Test Steps:**
  1. Ensure no patient is selected (empty search).
  2. Click Add Progress Note button.
  3. Observe application response.
  4. Verify message asks user to select a patient.
- **Expected Result:** System prevents action and displays message asking user to select a patient.
- **Actual Result in Application:** Add Progress Note opens form for previously selected patient (Rajesh Kumar) instead of blocking.
- **Status:** **FAIL**
- **Classification:** Functional Logic / Validation | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/MedicalRecordsPage.jsx` (lines 38-39, 93, 580-588)
- **Root Cause:** `activeRecord` defaults to `emrRecords[0]` even when `filteredRecords.length === 0`.

---

### Module 7: Profile & Slots (`TC_DOC_PRF_030` - `TC_DOC_PRF_041`)

#### [TC_DOC_PRF_030] Verify Profile & Slots page loads from sidebar navigation
- **Submodule:** Profile & Slots / Page Load
- **Preconditions:** Doctor logged in with valid credentials.
- **Test Steps:**
  1. Click Profile & Slots in left sidebar.
  2. Verify page opens with profile card and Planned Leaves.
  3. Verify menu item highlighted and no errors displayed.
- **Expected Result:** Page opens with profile card displayed, menu highlighted, and no errors shown.
- **Actual Result in Application:** Page loads, but an error banner reading "Doctor profile not found." with a Retry button appears at the top while fallback data renders below it.
- **Status:** **FAIL**
- **Classification:** Integration / Backend API | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 274-295), `src/portals/doctor/stores/useDoctorStore.js` (lines 210-255)
- **Root Cause:** `GET /doctor-profile` fails (404/network error) and store sets `profileError`, which is displayed concurrently with fallback profile.

---

#### [TC_DOC_PRF_031] Verify no error message is displayed when the doctor profile loads successfully
- **Submodule:** Profile & Slots / Error Display Logic
- **Preconditions:** Profile & Slots open; doctor profile available.
- **Test Steps:**
  1. Navigate to Profile & Slots page.
  2. Observe area below page header.
  3. Observe profile card below it.
  4. Verify no error banner displayed when profile loads.
- **Expected Result:** No error banner should be displayed when doctor profile loads.
- **Actual Result in Application:** Error banner "Doctor profile not found." with Retry button is displayed simultaneously with loaded profile card.
- **Status:** **FAIL**
- **Classification:** Frontend/UI & Error Handling | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 274-295)
- **Root Cause:** `profileError` is not cleared when falling back to default doctor data.

---

#### [TC_DOC_PRF_032] Verify the Sync Profile button refreshes the profile data
- **Submodule:** Profile & Slots / Profile Sync
- **Preconditions:** Profile & Slots page open.
- **Test Steps:**
  1. Note profile details displayed.
  2. Click Sync Profile button.
  3. Observe page refresh.
  4. Verify profile data reloaded without errors.
- **Expected Result:** Sync Profile reloads latest profile data without errors.
- **Actual Result in Application:** Clicking Sync Profile re-triggers `GET /doctor-profile` which fails again, leaving error banner active and data incomplete.
- **Status:** **FAIL**
- **Classification:** Backend/API & Integration | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (line 263), `src/services/doctorProfileService.js`
- **Root Cause:** Dev tunnel endpoint `GET /doctor-profile` is unreachable or unmapped in backend router.

---

#### [TC_DOC_PRF_033] Verify the Edit Doctor Profile button opens the edit form
- **Submodule:** Profile & Slots / Edit Form Display
- **Preconditions:** Profile & Slots page open.
- **Test Steps:**
  1. Click Edit Doctor Profile button.
  2. Observe form that opens.
  3. Verify existing details pre-filled.
  4. Verify Save and Cancel options displayed.
- **Expected Result:** Form opens pre-filled with Save and Cancel displayed, no errors shown.
- **Actual Result in Application:** Form opens pre-filled, but "Doctor profile not found." error banner remains displayed in background.
- **Status:** **FAIL**
- **Classification:** Frontend/UI | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx`
- **Root Cause:** Global error banner is not suppressed while user is actively editing.

---

#### [TC_DOC_PRF_034] Verify editing the doctor profile with valid data
- **Submodule:** Profile & Slots / Profile Update
- **Preconditions:** Edit Doctor Profile form open.
- **Test Steps:**
  1. Change valid field (OPD Cabin or OPD Timings).
  2. Click Save Profile.
  3. Verify success message displayed.
  4. Verify updated value displayed on profile card.
- **Expected Result:** Profile updated, success message displayed, new value shown on card.
- **Actual Result in Application:** System displays server error (HTTP 500 / network error). Changes not saved to backend database.
- **Status:** **FAIL**
- **Classification:** Backend/API & Database | **Severity:** Critical
- **Affected Files:** `src/services/doctorProfileService.js`, `src/portals/doctor/services/doctorService.js` (lines 531-580)
- **Root Cause:** `PUT /doctor-profile` rejected by backend server.

---

#### [TC_DOC_PRF_035] Verify the edit profile with an invalid phone number
- **Submodule:** Profile & Slots / Phone Validation
- **Preconditions:** Edit Doctor Profile form open.
- **Test Steps:**
  1. Enter 9-digit phone number in Phone field.
  2. Click Save button.
  3. Verify validation message displayed and profile not updated.
- **Expected Result:** System displays validation message for invalid phone number and does not save.
- **Actual Result in Application:** Application attempts HTTP PUT request and displays "Profile update failed: Internal server error (HTTP 500)" instead of showing field-level validation message.
- **Status:** **FAIL**
- **Classification:** Validation | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 145-185)
- **Root Cause:** Missing client-side phone format regex validation prior to submitting payload.

---

#### [TC_DOC_PRF_036] Verify the edit profile with an invalid consultation fee
- **Submodule:** Profile & Slots / Fee Validation
- **Preconditions:** Edit Doctor Profile form open.
- **Test Steps:**
  1. Enter negative value or letters (e.g., `-100`, `abc`) in Consultation Fee.
  2. Click Save button.
  3. Verify validation message displayed and profile not updated.
- **Expected Result:** System rejects negative/non-numeric fee and displays validation message.
- **Actual Result in Application:** Application submits request and displays "Profile update failed: Internal server error (HTTP 500)" instead of inline field validation message.
- **Status:** **FAIL**
- **Classification:** Validation | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 145-185)
- **Root Cause:** Missing client-side consultation fee range validation (`fee >= 0`).

---

#### [TC_DOC_PRF_037] Verify cancelling the edit discards the changes
- **Submodule:** Profile & Slots / Discard Logic
- **Preconditions:** Edit Doctor Profile form open.
- **Test Steps:**
  1. Change First Name from "Doctor" to "nurse".
  2. Click Cancel button without saving.
  3. Verify form closes and profile card shows original value "Doctor".
- **Expected Result:** Form closes and unsaved changes are discarded.
- **Actual Result in Application:** Form closes, but profile card displays changed value "nurse". Unsaved edits were not discarded.
- **Status:** **FAIL**
- **Classification:** Functional Logic / State Management | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 363-374)
- **Root Cause:** `profileData` state is directly mutated by form inputs and is not restored to `activeDoctor` on Cancel.

---

#### [TC_DOC_PRF_038] Verify past leave entries are shown correctly
- **Submodule:** Profile & Slots / Leave Filtering
- **Preconditions:** Profile & Slots page open.
- **Test Steps:**
  1. Observe dates in Planned Leaves section.
  2. Compare leave end date with today's date.
  3. Verify past leaves marked as completed or not listed as active.
- **Expected Result:** Expired leaves do not appear as upcoming planned leaves, or are clearly marked as completed.
- **Actual Result in Application:** Leaves that ended on 2026-10-16 still appear as active planned leaves with amber indicator and no past/completed badge.
- **Status:** **FAIL**
- **Classification:** Functional Logic / UI | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 960-985)
- **Root Cause:** No date comparison logic distinguishes past leaves from upcoming planned leaves.

---

#### [TC_DOC_PRF_039] Verify adding a planned leave with the end date before the start date
- **Submodule:** Profile & Slots / Leave Validation
- **Preconditions:** Add Planned Leave form open.
- **Test Steps:**
  1. Open Add Planned Leave form.
  2. Enter start date (e.g., `11/17/2026`) and end date earlier than start date (e.g., `11/16/2026`).
  3. Click Save button.
  4. Verify validation message displayed and leave not saved.
- **Expected Result:** System prevents end date earlier than start date and displays validation message.
- **Actual Result in Application:** Inverted leave dates are saved immediately with no validation message.
- **Status:** **FAIL**
- **Classification:** Validation | **Severity:** High
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 236-245)
- **Root Cause:** `handleLeaveSubmit` does not validate `leaveEnd >= leaveStart`.

---

#### [TC_DOC_PRF_040] Verify adding a planned leave with overlapping dates
- **Submodule:** Profile & Slots / Overlap Detection
- **Preconditions:** Add Planned Leave form open.
- **Test Steps:**
  1. Click Add Planned Leave button.
  2. Enter dates that overlap with existing leave (e.g., `2026-10-12` to `2026-10-16`).
  3. Click Save button.
  4. Verify system prevents overlapping leave or displays warning.
- **Expected Result:** System prevents overlapping leave dates and displays validation message.
- **Actual Result in Application:** Overlapping leave is saved without any warning or validation check.
- **Status:** **FAIL**
- **Classification:** Validation / Functional Logic | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 236-245), `src/portals/doctor/stores/useDoctorStore.js`
- **Root Cause:** Store action `addPlannedLeave` does not perform collision detection against existing leave spans.

---

#### [TC_DOC_PRF_041] Verify deleting a planned leave
- **Submodule:** Profile & Slots / Leave Deletion UX
- **Preconditions:** Planned leave entry displayed.
- **Test Steps:**
  1. Click delete icon of a leave entry.
  2. Verify confirmation dialog appears.
  3. Confirm deletion.
  4. Verify entry is removed.
- **Expected Result:** Confirmation dialog appears and leave is deleted only after user confirms.
- **Actual Result in Application:** Leave is deleted immediately on clicking delete icon with no confirmation prompt.
- **Status:** **FAIL**
- **Classification:** Frontend/UI & UX | **Severity:** Medium
- **Affected Files:** `src/portals/doctor/pages/ProfilePage.jsx` (lines 978-985)
- **Root Cause:** Direct invocation of `removePlannedLeave(leave.id)` without confirmation guard.

---

### Module 8: Emergency Cases (`TC_DOC_EMG_042`)

#### [TC_DOC_EMG_042] Verify "Continue Session" loads the doctor workstation without errors
- **Submodule:** Emergency Cases / Workstation Transition
- **Preconditions:** Doctor account verified; previous session exists.
- **Test Steps:**
  1. Login to Doctor Portal with valid credentials.
  2. Navigate to Emergency Cases page from left sidebar.
  3. Scroll down to waiting queue table.
  4. Click "Continue Session" on an active case.
  5. Wait for page to load.
- **Expected Result:** Consultation workstation loads with patient details, doctor credentials, and no error banner.
- **Actual Result in Application:** Doctor profile error banner appears and root `ErrorBoundary` catches an uncaught exception, rendering the full-page "Something went wrong" crash screen.
- **Status:** **FAIL**
- **Classification:** Integration / Application Crash | **Severity:** Critical
- **Affected Files:** `src/portals/doctor/pages/EmergencyCasesPage.jsx` (lines 567-580), `src/portals/doctor/pages/ConsultationPage.jsx` (lines 275-285, 580-605), `src/components/common/ErrorBoundary.jsx`
- **Root Cause:** `callWaitingPatient` transitions `activeTab` to 'consultation' without normalizing patient vitals or URL parameters, triggering unhandled render exceptions in `ConsultationPage.jsx`.

---

## 5. Summary of Defect Root Causes by Layer

```mermaid
flowchart TD
    subgraph UI_UX ["Frontend / UI & UX (12 Defects)"]
        UI1["Unbound Buttons (Notifications, Messages, 3-dot)"]
        UI2["Omitted Global Search & Next Patient"]
        UI3["Destructive Actions without Confirmation"]
    end

    subgraph LOGIC ["Functional Logic & State (14 Defects)"]
        L1["Search ignores whitespace (.trim missing)"]
        L2["Date filter completely excluded from useMemo"]
        L3["Cancel Edit Profile mutates display state"]
        L4["Hardcoded chart data ignoring Weekly/Monthly"]
    end

    subgraph VALIDATION ["Validation & Integrity (6 Defects)"]
        V1["Admissions saved with empty fields"]
        V2["Duplicate UHID accepted"]
        V3["Inverted & Overlapping leave dates allowed"]
    end

    subgraph API_SEC ["Backend API & Security (10 Defects)"]
        A1["PUT & GET /doctor-profile 404/500/unreachable"]
        A2["Appointments API limited to single date query"]
        A3["No idle timeout & unverified RBAC"]
        A4["Consultation Page render crash (Blank screen)"]
    end

    UI_UX --> DOC_MODULE["Doctor Module Health: 0 / 42 PASS"]
    LOGIC --> DOC_MODULE
    VALIDATION --> DOC_MODULE
    API_SEC --> DOC_MODULE
```

---

## 6. Overall QA Assessment & Recommendation

The Doctor Portal features extensive UI layouts, iconography, and domain workflows designed for hospital clinicians. However, **none of the 42 test cases pass end-to-end verification**.

The application exhibits three architectural gaps:
1. **Mock vs. API Disconnect:** Several submodules operate exclusively on client-side memory (Inpatient Admissions), while others make real API calls that fail against unreachable dev tunnel backends (`/doctor-profile`), leading to confusing dual states (error banners overlaying mock cards).
2. **Defensive Programming Deficits:** The absence of `.trim()` on search inputs, missing outside click handlers, and unvalidated date inputs represent basic defensive coding omissions.
3. **Fragile Stepper & Router Transitions:** Navigating between Today's Appointments or Emergency Cases and the Consultation Workstation causes catastrophic render crashes because `ConsultationPage` assumes perfectly populated data shapes without null-safe defaults.

**Immediate Next Step:** Address defects one-by-one in strict priority order using the accompanying **`Doctor_Module_Bug_Fix_Tracker.md`**. No code should be modified until fix proposals are reviewed and approved.
