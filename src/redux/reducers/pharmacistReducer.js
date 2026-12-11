import actions from '../actions/pharmacistActions.js';
import { createModuleReducer } from '../createModuleReducer.js';

export default createModuleReducer(actions, {}, ["loadProfile","updateProfile","clearProfile","finishLoading","resetDemoData","logActivity","setPrescriptionStatus","dispensePrescription","adjustStock","addMedicine","updateMedicineDetails","createPurchaseOrder","setPurchaseOrderStatus","receiveGoods","createReturn","setReturnStatus","markNotificationRead","markAllNotificationsRead","patch","setState"]);
