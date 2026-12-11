import { useCallback, useId, useLayoutEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { store } from './store.js';
import { actions } from './moduleManifest.js';

const registry = new Map();
const privateModules = new Set(['superAdmin', 'admin', 'doctor', 'patient', 'pharmacist', 'staff']);
let sessionGeneration = 0;
export const getSessionGeneration = () => sessionGeneration;

// Lazy portal bundles initialize their own slice outside React render and outside reducers.
export function registerModule(name, initial, options = {}) {
  if (registry.has(name)) return;
  const load = (restore = true) => {
    let data = initial();
    if (restore && options.storage) {
      try {
        const saved = JSON.parse(options.storage.getItem(options.name) || 'null');
        if (saved?.state) {
          const restored = saved.version === options.version ? saved.state : options.migrate?.(saved.state, saved.version);
          if (restored) data = { ...data, ...Object.fromEntries(Object.entries(options.partialize(restored)).filter(([, value]) => value !== undefined)) };
        }
      } catch { /* retain the initial state */ }
    }
    return data;
  };
  registry.set(name, { load, options });
  store.dispatch(actions[name].initialize(load()));
  if (options.storage) {
    let last = store.getState()[name];
    store.subscribe(() => {
      const next = store.getState()[name];
      if (next === last) return;
      last = next;
      try { options.storage.setItem(options.name, JSON.stringify({ state: options.partialize(next), version: options.version })); } catch {}
    });
  }
}

// Reset private in-memory data when leaving a session. Initializers can read the
// original demo caches; persistence is not a security boundary, see migration notes.
export function resetPrivateModules() {
  sessionGeneration++;
  for (const name of privateModules) {
    const entry = registry.get(name);
    if (entry) store.dispatch(actions[name].reset(entry.load(false)));
  }
}

// Compatibility hook for existing Context controllers. The setter is a thunk,
// so functional updates always read current Redux state and never run in reducers.
export function useReduxField(name, key) {
  const value = useSelector(state => state[name][key]);
  const dispatch = useDispatch();
  const lifetime = useRef({ active: true, generation: sessionGeneration });
  useLayoutEffect(() => {
    lifetime.current.active = true;
    return () => { lifetime.current.active = false; };
  }, []);
  const setter = useCallback(next => dispatch((send, getState) => {
    if (!lifetime.current.active || (privateModules.has(name) && lifetime.current.generation !== sessionGeneration)) return;
    const previous = getState()[name][key];
    const result = typeof next === 'function' ? next(previous) : next;
    if (!Object.is(previous, result)) {
      const action = actions[name][`set${key[0].toUpperCase()}${key.slice(1)}`];
      send(action(result));
    }
  }), [dispatch, name, key]);
  return [value, setter];
}

// Component-owned server data can live in Redux without colliding with other
// instances of the same page. Only serializable data is dispatched; forms stay local.
export function useReduxPageState(name, label, initial) {
  const id = useId();
  const key = `${label}:${id}`;
  const initialRef = useRef(null);
  if (!initialRef.current) initialRef.current = { value: typeof initial === 'function' ? initial() : initial };
  const value = useSelector(state => Object.hasOwn(state[name].pages || {}, key) ? state[name].pages[key] : initialRef.current.value);
  const dispatch = useDispatch();
  const active = useRef(false);
  useLayoutEffect(() => {
    active.current = true;
    dispatch(actions[name].setPageState({ key, value: initialRef.current.value }));
    return () => { active.current = false; dispatch(actions[name].removePageState(key)); };
  }, [dispatch, name, key]);
  const setValue = useCallback(next => {
    if (!active.current) return;
    dispatch((send, getState) => {
      const pages = getState()[name].pages || {};
      if (!Object.hasOwn(pages, key)) return;
      const value = typeof next === 'function' ? next(pages[key]) : next;
      send(actions[name].setPageState({ key, value }));
    });
  }, [dispatch, name, key]);
  return [value, setValue];
}

// Converts existing store commands into Redux thunks + named plain actions.
// Existing UI selectors and imperative getState/setState calls keep working.
// Commands and request promises are never stored in Redux.
export function createReduxModule(name, initial, factories, options) {
  registerModule(name, initial, options);
  const commands = {};
  let lastData, lastSnapshot;
  const get = () => {
    const data = store.getState()[name];
    if (data !== lastData) { lastData = data; lastSnapshot = { ...data, ...commands }; }
    return lastSnapshot;
  };
  const commit = (send, operation, patch, generation) => {
    if (privateModules.has(name) && generation !== sessionGeneration) return;
    const previous = get();
    const updates = typeof patch === 'function' ? patch(previous) : patch;
    if (!updates || updates === previous) return;
    const data = Object.fromEntries(Object.entries(updates).filter(([key, value]) => !(key in commands) && typeof value !== 'function'));
    send(actions[name][operation](data));
  };
  for (const [operation, build] of Object.entries(factories)) {
    commands[operation] = (...args) => store.dispatch(send => {
      const generation = sessionGeneration;
      return build(patch => commit(send, operation, patch, generation), get)(...args);
    });
  }
  const hook = (selector = state => state) => useSelector(() => selector(get()));
  hook.getState = get;
  hook.setState = patch => store.dispatch(send => commit(send, 'setState', patch, sessionGeneration));
  hook.subscribe = listener => { let previous = get(); return store.subscribe(() => { const next = get(); if (next !== previous) { listener(next, previous); previous = next; } }); };
  return hook;
}
