import { createAction } from '@reduxjs/toolkit';

export const staffActions = {
  patch: createAction('staff/patch'),
  setState: createAction('staff/setState'),
  setPageState: createAction('staff/setPageState'),
  removePageState: createAction('staff/removePageState'),
  initialize: createAction('staff/initialize'),
  reset: createAction('staff/reset'),
  setPatients: createAction('staff/setPatients'),
  setAppointments: createAction('staff/setAppointments'),
  setOpdQueue: createAction('staff/setOpdQueue'),
  setAdmissions: createAction('staff/setAdmissions'),
  setTasks: createAction('staff/setTasks'),
  setAlerts: createAction('staff/setAlerts'),
  setActiveView: createAction('staff/setActiveView'),
  setCollapsed: createAction('staff/setCollapsed'),
  setMobileOpen: createAction('staff/setMobileOpen'),
  setSearchQuery: createAction('staff/setSearchQuery'),
  setProfileOpen: createAction('staff/setProfileOpen'),
  setHelpOpen: createAction('staff/setHelpOpen'),
  setAlertsOpen: createAction('staff/setAlertsOpen'),
  setActivities: createAction('staff/setActivities'),
  setQaPatientOpen: createAction('staff/setQaPatientOpen'),
  setQaAppointmentOpen: createAction('staff/setQaAppointmentOpen'),
  setQaTaskOpen: createAction('staff/setQaTaskOpen'),
  setQaAdmissionOpen: createAction('staff/setQaAdmissionOpen'),
};
export default staffActions;
