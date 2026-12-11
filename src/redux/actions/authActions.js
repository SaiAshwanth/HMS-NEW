import { createAction } from '@reduxjs/toolkit';

export const authActions = {
  patch: createAction('auth/patch'),
  setState: createAction('auth/setState'),
  setPageState: createAction('auth/setPageState'),
  removePageState: createAction('auth/removePageState'),
  initialize: createAction('auth/initialize'),
  reset: createAction('auth/reset'),
  setUser: createAction('auth/setUser'),
  setIsLoading: createAction('auth/setIsLoading'),
  setError: createAction('auth/setError'),
  setIsAuthenticated: createAction('auth/setIsAuthenticated'),
};
export default authActions;
