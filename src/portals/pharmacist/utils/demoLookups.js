// TEMPORARY demo store for new master entries the backend can't save yet
// (Add new Category / Supplier / Form). Used ONLY when the real API answers
// "Route not found"; once the backend adds the API, entries go to the database.
// Kept in this browser; every category / supplier id starts with "demo-" so it is
// never sent to the database as a real id.
const KEY = 'lunar-pharmacy-demo-lookups';
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const write = (d) => {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage blocked: entries last until reload */ }
};
let mem = null;
const data = () => (mem ??= { categories: [], suppliers: [], forms: [], ...read() });

export const isDemoId = (id) => String(id ?? '').startsWith('demo-');

export const demoLookups = {
  list: (kind) => data()[kind] || [],
  add: (kind, item) => {
    const d = data();
    d[kind] = [...(d[kind] || []), item];
    write(d);
    return item;
  },
};
