import actions from '../actions/staffActions.js';
import { createModuleReducer } from '../createModuleReducer.js';

export default createModuleReducer(actions, {"setPatients":"patients","setAppointments":"appointments","setOpdQueue":"opdQueue","setAdmissions":"admissions","setTasks":"tasks","setAlerts":"alerts","setActiveView":"activeView","setCollapsed":"collapsed","setMobileOpen":"mobileOpen","setSearchQuery":"searchQuery","setProfileOpen":"profileOpen","setHelpOpen":"helpOpen","setAlertsOpen":"alertsOpen","setActivities":"activities","setQaPatientOpen":"qaPatientOpen","setQaAppointmentOpen":"qaAppointmentOpen","setQaTaskOpen":"qaTaskOpen","setQaAdmissionOpen":"qaAdmissionOpen"}, ["patch","setState"]);
