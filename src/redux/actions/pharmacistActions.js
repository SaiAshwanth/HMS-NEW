import { createAction } from '@reduxjs/toolkit';

export const pharmacistActions = {
  loadProfile: createAction('pharmacist/loadProfile'),
  updateProfile: createAction('pharmacist/updateProfile'),
  clearProfile: createAction('pharmacist/clearProfile'),
  finishLoading: createAction('pharmacist/finishLoading'),
  resetDemoData: createAction('pharmacist/resetDemoData'),
  logActivity: createAction('pharmacist/logActivity'),
  setPrescriptionStatus: createAction('pharmacist/setPrescriptionStatus'),
  dispensePrescription: createAction('pharmacist/dispensePrescription'),
  adjustStock: createAction('pharmacist/adjustStock'),
  addMedicine: createAction('pharmacist/addMedicine'),
  updateMedicineDetails: createAction('pharmacist/updateMedicineDetails'),
  createPurchaseOrder: createAction('pharmacist/createPurchaseOrder'),
  setPurchaseOrderStatus: createAction('pharmacist/setPurchaseOrderStatus'),
  receiveGoods: createAction('pharmacist/receiveGoods'),
  createReturn: createAction('pharmacist/createReturn'),
  setReturnStatus: createAction('pharmacist/setReturnStatus'),
  markNotificationRead: createAction('pharmacist/markNotificationRead'),
  markAllNotificationsRead: createAction('pharmacist/markAllNotificationsRead'),
  patch: createAction('pharmacist/patch'),
  setState: createAction('pharmacist/setState'),
  setPageState: createAction('pharmacist/setPageState'),
  removePageState: createAction('pharmacist/removePageState'),
  initialize: createAction('pharmacist/initialize'),
  reset: createAction('pharmacist/reset'),
};
export default pharmacistActions;
