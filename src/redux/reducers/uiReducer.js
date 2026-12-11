import actions from '../actions/uiActions.js';
import { createModuleReducer } from '../createModuleReducer.js';

export default createModuleReducer(actions, {}, ["setLoaderFinished","setActiveChapter","setCursorMode","setCommandPaletteOpen","toggleCommandPalette","openAppointmentModal","closeAppointmentModal","setEmergencyModalOpen","openEmergencyModal","closeEmergencyModal","setMobileNavOpen","toggleMobileNav","openPatientRegisterModal","closePatientRegisterModal","setActiveSpecialityId","patch","setState"]);
