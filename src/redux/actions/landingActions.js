import { createAction } from '@reduxjs/toolkit';

export const landingActions = {
  fetchDoctors: createAction('landing/fetchDoctors'),
  fetchSpecialities: createAction('landing/fetchSpecialities'),
  getDoctorsBySpeciality: createAction('landing/getDoctorsBySpeciality'),
  patch: createAction('landing/patch'),
  setState: createAction('landing/setState'),
  setPageState: createAction('landing/setPageState'),
  removePageState: createAction('landing/removePageState'),
  initialize: createAction('landing/initialize'),
  reset: createAction('landing/reset'),
};
export default landingActions;
