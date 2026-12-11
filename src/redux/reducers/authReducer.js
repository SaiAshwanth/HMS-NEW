import actions from '../actions/authActions.js';
import { createModuleReducer } from '../createModuleReducer.js';

export default createModuleReducer(actions, {"setUser":"user","setIsLoading":"isLoading","setError":"error","setIsAuthenticated":"isAuthenticated"}, ["patch","setState"]);
