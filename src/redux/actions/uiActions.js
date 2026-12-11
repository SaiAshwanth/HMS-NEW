import { createAction } from '@reduxjs/toolkit';

export const uiActions = {
  setLoaderFinished: createAction('ui/setLoaderFinished'),
  setActiveChapter: createAction('ui/setActiveChapter'),
  setCursorMode: createAction('ui/setCursorMode'),
  setCommandPaletteOpen: createAction('ui/setCommandPaletteOpen'),
  toggleCommandPalette: createAction('ui/toggleCommandPalette'),
  openAppointmentModal: createAction('ui/openAppointmentModal'),
  closeAppointmentModal: createAction('ui/closeAppointmentModal'),
  setEmergencyModalOpen: createAction('ui/setEmergencyModalOpen'),
  openEmergencyModal: createAction('ui/openEmergencyModal'),
  closeEmergencyModal: createAction('ui/closeEmergencyModal'),
  setMobileNavOpen: createAction('ui/setMobileNavOpen'),
  toggleMobileNav: createAction('ui/toggleMobileNav'),
  openPatientRegisterModal: createAction('ui/openPatientRegisterModal'),
  closePatientRegisterModal: createAction('ui/closePatientRegisterModal'),
  setActiveSpecialityId: createAction('ui/setActiveSpecialityId'),
  patch: createAction('ui/patch'),
  setState: createAction('ui/setState'),
  setPageState: createAction('ui/setPageState'),
  removePageState: createAction('ui/removePageState'),
  initialize: createAction('ui/initialize'),
  reset: createAction('ui/reset'),
};
export default uiActions;
