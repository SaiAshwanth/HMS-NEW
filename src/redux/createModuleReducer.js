// Pure reducer: action payloads contain values, never functions or API requests.
export function createModuleReducer(actions, fields, operations) {
  const byType = Object.fromEntries(Object.entries(fields).map(([name, key]) => [actions[name].type, key]));
  const patchTypes = new Set(operations.map(name => actions[name].type));
  return (state = {}, action) => {
    if (action.type === actions.initialize.type || action.type === actions.reset.type) return action.payload || {};
    if (Object.hasOwn(byType, action.type)) {
      const key = byType[action.type];
      return Object.is(state[key], action.payload) ? state : { ...state, [key]: action.payload };
    }
    if (patchTypes.has(action.type)) {
      const patch = action.payload;
      if (!patch || Object.keys(patch).every(key => Object.is(state[key], patch[key]))) return state;
      return { ...state, ...patch };
    }
    if (action.type === actions.setPageState.type) {
      const { key, value } = action.payload;
      if (Object.is(state.pages?.[key], value)) return state;
      return { ...state, pages: { ...state.pages, [key]: value } };
    }
    if (action.type === actions.removePageState.type) {
      if (!Object.hasOwn(state.pages || {}, action.payload)) return state;
      const pages = { ...state.pages };
      delete pages[action.payload];
      return { ...state, pages };
    }
    return state;
  };
}
