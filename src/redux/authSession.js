import { store } from './store.js';
import { authActions } from './actions/authActions.js';
import { registerModule, resetPrivateModules } from './moduleState.js';

function readSession() {
  try {
    const token = sessionStorage.getItem('authToken');
    const user = JSON.parse(sessionStorage.getItem('authUser') || 'null');
    return { user: token ? user : null, isAuthenticated: Boolean(token) };
  } catch { return { user: null, isAuthenticated: false }; }
}
registerModule('auth', () => ({ ...readSession(), isLoading: false, error: null }));
let previous = readSession();
const identity = session => session.isAuthenticated ? JSON.stringify([session.user?.UserId ?? session.user?.userId ?? session.user?.id ?? session.user?.Username ?? session.user?.username ?? session.user?.email ?? '', session.user?.role ?? session.user?.roleName ?? '']) : null;
export function syncAuthSession() {
  const next = readSession();
  // Avoid resetting in-progress patient login on the first anonymous -> authenticated transition.
  if (previous.isAuthenticated && identity(previous) !== identity(next)) resetPrivateModules();
  previous = next;
  store.dispatch(authActions.patch(next));
}
if (typeof window !== 'undefined') {
  window.addEventListener('auth-change', syncAuthSession);
  window.addEventListener('storage', syncAuthSession);
}
