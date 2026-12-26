// Optional Meko / YugabyteDB shared-memory adapter.
// Enabled only when env vars are set; otherwise the app runs in honest
// local mode. No keys in code — credentials come from the environment.
//
//   MEKO_API_URL      e.g. https://api.meko.example (from Meko signup)
//   MEKO_API_KEY      secret, server-side only
//   YUGABYTE_URL      postgres-compatible connection string for YugabyteDB
//
// This adapter mirrors the local shared-memory interface (write/read)
// so the three agents can share memory across processes/machines.

export function adapterConfig(env = process.env) {
  return {
    meko: Boolean(env.MEKO_API_URL && env.MEKO_API_KEY),
    yugabyte: Boolean(env.YUGABYTE_URL),
  };
}

export function createRemoteMemory(env = process.env, fetchFn = fetch) {
  const cfg = adapterConfig(env);
  if (!cfg.meko && !cfg.yugabyte) {
    return { mode: 'local', write: null, read: null };
  }
  if (cfg.meko) {
    return {
      mode: 'meko',
      async write(entry) {
        const res = await fetchFn(env.MEKO_API_URL + '/memory', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + env.MEKO_API_KEY,
          },
          body: JSON.stringify(entry),
        });
        if (!res.ok) throw new Error('Meko write failed: ' + res.status);
        return res.json();
      },
      async read(query) {
        const res = await fetchFn(
          env.MEKO_API_URL + '/memory?q=' + encodeURIComponent(query || ''),
          { headers: { Authorization: 'Bearer ' + env.MEKO_API_KEY } });
        if (!res.ok) throw new Error('Meko read failed: ' + res.status);
        return res.json();
      },
    };
  }
  // YugabyteDB path: use any pg-compatible client with YUGABYTE_URL.
  // Kept dependency-free here; wire `pg` in deployment if chosen.
  return { mode: 'yugabyte', connectionString: env.YUGABYTE_URL, write: null, read: null };
}
