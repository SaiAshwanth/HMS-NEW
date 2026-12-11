// Integration tests: run after npm install. These exercise the actual Redux Toolkit store.
import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/redux/store.js';
import { actions } from '../src/redux/moduleManifest.js';
import { createReduxModule, resetPrivateModules } from '../src/redux/moduleState.js';

test('All nine module reducers are registered in one Redux store', () => {
  assert.deepEqual(Object.keys(store.getState()).sort(), ['admin','auth','doctor','landing','patient','pharmacist','staff','superAdmin','ui']);
  for (const name of Object.keys(actions)) {
    store.dispatch(actions[name].initialize({ example: [] }));
    const before = store.getState()[name];
    store.dispatch(actions[name].patch({ example: [1] }));
    assert.deepEqual(before.example, []);
    assert.deepEqual(store.getState()[name].example, [1]);
  }
});

test('Role actions are isolated, and thunks read the latest state', () => {
  store.dispatch(actions.admin.initialize({ patients: [] }));
  store.dispatch(actions.superAdmin.initialize({ patients: [] }));
  store.dispatch(actions.admin.setPatients([{ id: 1 }]));
  store.dispatch((dispatch, getState) => dispatch(actions.admin.setPatients([...getState().admin.patients, { id: 2 }])));
  assert.deepEqual(store.getState().admin.patients, [{ id: 1 }, { id: 2 }]);
  assert.deepEqual(store.getState().superAdmin.patients, []);
});

test('Former store commands dispatch serializable actions; stale async results are ignored', async () => {
  let finish;
  const doctor = createReduxModule('doctor', () => ({ searchQuery: '', appointments: [] }), {
    setSearchQuery: (set) => query => set({ searchQuery: query }),
    fetchAppointments: (set) => async () => { await new Promise(resolve => { finish = resolve; }); set({ appointments: [{ id: 99 }] }); },
  });
  const initial = store.getState().doctor;
  doctor.getState().setSearchQuery('test');
  assert.equal(initial.searchQuery, '');
  assert.equal(store.getState().doctor.searchQuery, 'test');
  assert.equal(typeof doctor.getState().setSearchQuery, 'function');
  assert.equal(store.getState().doctor.setSearchQuery, undefined);
  const pending = doctor.getState().fetchAppointments();
  resetPrivateModules();
  finish();
  await pending;
  assert.deepEqual(store.getState().doctor.appointments, []);
});
