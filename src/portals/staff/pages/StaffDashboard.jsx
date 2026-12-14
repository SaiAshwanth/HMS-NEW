import React from 'react';
import { useNavigate } from 'react-router-dom';

import { StaffSidebar } from '../components/StaffSidebar';
import { StaffTopbar } from '../components/StaffTopbar';
import { StaffProfileModal, StaffHelpModal, StaffAlertsModal } from '../components/StaffPanels';
import { PatientFormModal, AppointmentFormModal, TaskFormModal, AdmissionFormModal } from '../components/StaffForms';

import { DashboardView } from './DashboardView';
import { PatientsView } from './PatientsView';
import { AppointmentsView } from './AppointmentsView';
import { OPDView } from './OPDView';
import { AdmissionsView } from './AdmissionsView';
import { TasksView } from './TasksView';
import { DepartmentsView } from './DepartmentsView';
import { ReportsView } from './ReportsView';
import { EmergencyView, LabView, RadiologyView, BloodBankView, HelpdeskView, NursingView, DischargeView } from './StaffStaticViews';

import { registerModule, useReduxField } from '../../../redux/moduleState.js';
import { store } from '../../../redux/store.js';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import {
  INITIAL_PATIENTS,
  INITIAL_APPOINTMENTS,
  INITIAL_OPD_QUEUE,
  INITIAL_ADMISSIONS,
  INITIAL_TASKS,
  INITIAL_ALERTS,
  INITIAL_ACTIVITIES,
} from '../data/staffMockData';

const readDemoState = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
registerModule('staff', () => ({
  patients: readDemoState('staff_patients', INITIAL_PATIENTS),
  appointments: readDemoState('staff_appointments', INITIAL_APPOINTMENTS),
  opdQueue: readDemoState('staff_opd_queue', INITIAL_OPD_QUEUE),
  admissions: readDemoState('staff_admissions', INITIAL_ADMISSIONS),
  tasks: readDemoState('staff_tasks', INITIAL_TASKS),
  alerts: readDemoState('staff_alerts', INITIAL_ALERTS),
  activeView: 'dashboard',
  collapsed: false,
  mobileOpen: false,
  searchQuery: '',
  profileOpen: false,
  helpOpen: false,
  alertsOpen: false,
  activities: INITIAL_ACTIVITIES,
  qaPatientOpen: false,
  qaAppointmentOpen: false,
  qaTaskOpen: false,
  qaAdmissionOpen: false,
}));

const persistedStaffFields = { patients: 'staff_patients', appointments: 'staff_appointments', opdQueue: 'staff_opd_queue', admissions: 'staff_admissions', tasks: 'staff_tasks', alerts: 'staff_alerts' };
let lastStaffState = store.getState().staff;
store.subscribe(() => {
  const next = store.getState().staff;
  if (next === lastStaffState) return;
  for (const [field, key] of Object.entries(persistedStaffFields)) {
    if (next[field] !== lastStaffState[field]) {
      try { localStorage.setItem(key, JSON.stringify(next[field])); } catch {}
    }
  }
  lastStaffState = next;
});

const StaffDashboard = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [activeView, setActiveView] = useReduxField('staff', 'activeView');
  const [collapsed, setCollapsed] = useReduxField('staff', 'collapsed');
  const [mobileOpen, setMobileOpen] = useReduxField('staff', 'mobileOpen');
  const [searchQuery, setSearchQuery] = useReduxField('staff', 'searchQuery');

  const [profileOpen, setProfileOpen] = useReduxField('staff', 'profileOpen');
  const [helpOpen, setHelpOpen] = useReduxField('staff', 'helpOpen');
  const [alertsOpen, setAlertsOpen] = useReduxField('staff', 'alertsOpen');

  const [patients, setPatients] = useReduxField('staff', 'patients');
  const [appointments, setAppointments] = useReduxField('staff', 'appointments');
  const [opdQueue, setOpdQueue] = useReduxField('staff', 'opdQueue');
  const [admissions, setAdmissions] = useReduxField('staff', 'admissions');
  const [tasks, setTasks] = useReduxField('staff', 'tasks');
  const [alerts, setAlerts] = useReduxField('staff', 'alerts');
  const [activities, setActivities] = useReduxField('staff', 'activities');

  const addActivity = (message, type = 'task') => {
    setActivities((prev) => [{ id: `AC-${Date.now()}`, type, message, time: 'Just now' }, ...prev].slice(0, 20));
  };

  const dismissAlert = (id) => setAlerts((prev) => prev.filter((a) => a.id !== id));

  const handleNavigate = (view) => {
    setActiveView(view);
    setMobileOpen(false);
    setSearchQuery('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Quick-action modals available from the dashboard (also duplicated locally per section as "Add" buttons)
  const [qaPatientOpen, setQaPatientOpen] = useReduxField('staff', 'qaPatientOpen');
  const [qaAppointmentOpen, setQaAppointmentOpen] = useReduxField('staff', 'qaAppointmentOpen');
  const [qaTaskOpen, setQaTaskOpen] = useReduxField('staff', 'qaTaskOpen');
  const [qaAdmissionOpen, setQaAdmissionOpen] = useReduxField('staff', 'qaAdmissionOpen');

  const quickActions = {
    registerPatient: () => setQaPatientOpen(true),
    newAppointment: () => setQaAppointmentOpen(true),
    createTask: () => setQaTaskOpen(true),
    processAdmission: () => setQaAdmissionOpen(true),
  };

  const sharedViewProps = { searchQuery, setSearchQuery, onAddActivity: addActivity };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <StaffSidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenHelp={() => setHelpOpen(true)}
        onOpenProfile={() => setProfileOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <StaffTopbar
          activeView={activeView}
          onOpenMobileNav={() => setMobileOpen(true)}
          alertsCount={alerts.length}
          onOpenAlerts={() => setAlertsOpen(true)}
          onOpenProfile={() => setProfileOpen(true)}
          searchQuery={['patients', 'appointments'].includes(activeView) ? searchQuery : undefined}
          onSearchChange={['patients', 'appointments'].includes(activeView) ? setSearchQuery : undefined}
        />

        <main className="flex-1 p-4 sm:p-6">
          {activeView === 'dashboard' && (
            <DashboardView
              patients={patients}
              appointments={appointments}
              opdQueue={opdQueue}
              admissions={admissions}
              tasks={tasks}
              alerts={alerts}
              activities={activities}
              onDismissAlert={dismissAlert}
              onNavigate={handleNavigate}
              quickActions={quickActions}
            />
          )}
          {activeView === 'patients' && (
            <PatientsView patients={patients} setPatients={setPatients} {...sharedViewProps} />
          )}
          {activeView === 'appointments' && (
            <AppointmentsView appointments={appointments} setAppointments={setAppointments} patients={patients} {...sharedViewProps} />
          )}
          {activeView === 'opd' && (
            <OPDView opdQueue={opdQueue} setOpdQueue={setOpdQueue} onAddActivity={addActivity} />
          )}
          {activeView === 'admissions' && (
            <AdmissionsView admissions={admissions} setAdmissions={setAdmissions} patients={patients} onAddActivity={addActivity} />
          )}
          {activeView === 'tasks' && (
            <TasksView tasks={tasks} setTasks={setTasks} onAddActivity={addActivity} />
          )}
          {activeView === 'departments' && <DepartmentsView />}
          {activeView === 'reports' && (
            <ReportsView patients={patients} appointments={appointments} opdQueue={opdQueue} admissions={admissions} tasks={tasks} />
          )}
          {activeView === 'emergency' && <EmergencyView />}
          {activeView === 'laboratory' && <LabView />}
          {activeView === 'radiology' && <RadiologyView />}
          {activeView === 'blood-bank' && <BloodBankView />}
          {activeView === 'nursing' && <NursingView />}
          {activeView === 'discharge' && <DischargeView />}
          {activeView === 'helpdesk' && <HelpdeskView />}
        </main>
      </div>

      <StaffProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <StaffHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      <StaffAlertsModal open={alertsOpen} onClose={() => setAlertsOpen(false)} alerts={alerts} onDismiss={dismissAlert} />

      <PatientFormModal
        open={qaPatientOpen}
        onClose={() => setQaPatientOpen(false)}
        onSubmit={(patient) => {
          setPatients((prev) => [patient, ...prev]);
          addActivity(`Patient ${patient.name} registered under ${patient.department}.`, 'registration');
          setQaPatientOpen(false);
        }}
      />
      <AppointmentFormModal
        open={qaAppointmentOpen}
        onClose={() => setQaAppointmentOpen(false)}
        patients={patients}
        onSubmit={(appointment) => {
          setAppointments((prev) => [appointment, ...prev]);
          addActivity(`New appointment created for ${appointment.patient} at ${appointment.time}.`, 'checkin');
          setQaAppointmentOpen(false);
        }}
      />
      <TaskFormModal
        open={qaTaskOpen}
        onClose={() => setQaTaskOpen(false)}
        onSubmit={(task) => {
          setTasks((prev) => [task, ...prev]);
          addActivity(`Task "${task.title}" created for ${task.department}.`, 'task');
          setQaTaskOpen(false);
        }}
      />
      <AdmissionFormModal
        open={qaAdmissionOpen}
        onClose={() => setQaAdmissionOpen(false)}
        patients={patients}
        onSubmit={(admission) => {
          setAdmissions((prev) => [admission, ...prev]);
          addActivity(`Admission created for ${admission.patient} — ${admission.room}.`, 'admission');
          setQaAdmissionOpen(false);
        }}
      />
    </div>
  );
};

export default StaffDashboard;
