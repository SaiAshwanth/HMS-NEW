import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { reducers } from './moduleManifest.js';

export const rootReducer = combineReducers(reducers);
// No medical records or login metadata should be exposed through Redux DevTools.
export const store = configureStore({ reducer: rootReducer, devTools: false });
export default store;
