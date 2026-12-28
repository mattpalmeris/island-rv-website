// Demo storage: stands in for the real database so the site can be tried on GitHub Pages.
// Everything is kept in the visitor's own browser (localStorage) and is never sent anywhere.
// When the Supabase database is connected, replace this file with the real connection.
(() => {
  const KEY = 'rvmeDemo', docs = new Map(), lists = [], singles = [];
  try { for (const [k, v] of Object.entries(JSON.parse(localStorage[KEY] || '{}'))) docs.set(k, v); } catch {}
  const copy = x => JSON.parse(JSON.stringify(x));
  const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge({ ...(a[k] || {}) }, b[k]) : b[k]; return a; };
  const one = p => ({ id: p.split('/').pop(), exists: docs.has(p), data: () => docs.has(p) ? copy(docs.get(p)) : undefined, metadata: { fromCache: false } });
  const all = c => ({ docs: [...docs.keys()].filter(p => p.startsWith(c + '/') && p.split('/').length === c.split('/').length + 1).map(one), metadata: { fromCache: false } });
  const changed = () => {
    try { localStorage[KEY] = JSON.stringify(Object.fromEntries(docs)); } catch {}
    setTimeout(() => { lists.forEach(([c, f]) => f(all(c))); singles.forEach(([p, f]) => f(one(p))); }, 0);
  };
  const doc = p => ({
    get: async () => one(p),
    set: async d => { docs.set(p, copy(d)); changed(); },
    update: async d => { if (!docs.has(p)) throw { code: 'invalid_argument' }; docs.set(p, merge(copy(docs.get(p)), copy(d))); changed(); },
    delete: async () => { docs.delete(p); changed(); },
    acquire: async () => ({ acquired: true }),
    onSnapshot: f => { singles.push([p, f]); setTimeout(() => f(one(p)), 0); return () => {}; }
  });
  const db = {
    doc,
    collection: c => ({
      get: async () => all(c),
      add: async d => doc(c + '/x' + Math.random().toString(36).slice(2, 12)).set(d),
      onSnapshot: f => { lists.push([c, f]); setTimeout(() => f(all(c)), 0); return () => {}; }
    })
  };
  const user = { id: async () => 'visitor', canEdit: async () => true };
  window.claude = { use: async n => n === 'db' ? db : n === 'user' ? user : null };
})();
