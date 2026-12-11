import test from 'node:test';
import assert from 'node:assert/strict';
import { createModuleReducer } from '../src/redux/createModuleReducer.js';

const names = ['initialize', 'reset', 'setPatients', 'setLoading', 'fetchAppointments', 'patch', 'setState', 'setPageState', 'removePageState'];
const makeActions = prefix => Object.fromEntries(names.map(name => {
  const type = `${prefix}/${name}`;
  return [name, Object.assign(payload => ({ type, payload }), { type })];
}));
const roles = ['superAdmin', 'admin', 'doctor', 'patient', 'pharmacist', 'staff', 'landing', 'auth', 'ui'];
for (const role of roles) {
  const actions = makeActions(role);
  const reducer = createModuleReducer(actions, { setPatients: 'patients', setLoading: 'loading' }, ['fetchAppointments', 'patch', 'setState']);
  test(`${role}: store initialization, actions and immutable state transitions`, () => {
    const initial = Object.freeze({ patients: Object.freeze([]), loading: false });
    const state = reducer(undefined, actions.initialize(initial));
    assert.equal(state, initial);
    const next = reducer(state, actions.setPatients([{ id: 1 }]));
    assert.deepEqual(next.patients, [{ id: 1 }]);
    assert.deepEqual(state.patients, []);
    assert.notEqual(next, state);
    assert.equal(reducer(next, actions.setPatients(next.patients)), next);
    const pending = reducer(next, actions.setLoading(true));
    const fulfilled = reducer(pending, actions.fetchAppointments({ loading: false, appointments: [{ id: 2 }] }));
    assert.equal(fulfilled.loading, false);
    assert.deepEqual(fulfilled.appointments, [{ id: 2 }]);
    assert.equal(pending.loading, true);
    assert.equal(reducer(fulfilled, makeActions('other').patch({ loading: true })), fulfilled);
    const first = reducer(fulfilled, actions.setPageState({ key: 'list:a', value: [1] }));
    const second = reducer(first, actions.setPageState({ key: 'list:b', value: [2] }));
    assert.deepEqual(second.pages, { 'list:a': [1], 'list:b': [2] });
    assert.deepEqual(first.pages, { 'list:a': [1] });
    const removed = reducer(second, actions.removePageState('list:a'));
    assert.deepEqual(removed.pages, { 'list:b': [2] });
    assert.deepEqual(reducer(removed, actions.reset({ patients: [] })), { patients: [] });
  });
}
