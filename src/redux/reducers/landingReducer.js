import actions from '../actions/landingActions.js';
import { createModuleReducer } from '../createModuleReducer.js';

export default createModuleReducer(actions, {}, ["fetchDoctors","fetchSpecialities","getDoctorsBySpeciality","patch","setState"]);
