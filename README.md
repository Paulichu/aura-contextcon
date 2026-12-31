# Aura ContextCon

## Project status and scope

This project demonstrates a multi-agent workflow with Researcher, Planner, and Guard roles, shared memory provenance, and human approval cards. Approval decisions are logged; they do not themselves execute external actions such as sending, paying, deleting, or publishing. Review the current code and tests before relying on any capability.

Three agents — **Researcher, Planner, Guard** — sharing one memory with
provenance, built for ContextCon (Yugabyte / Meko shared-memory hackathon).

## What it does

- **Shared memory**: every entry records who wrote it, when, and its tags.
  Planner reads what Researcher wrote; Guard checks the plan. No agent
  works from a private silo.
- **Approval cards**: sensitive actions (send / pay / delete / publish)
  are proposed as cards. A human approves or rejects; approval only logs
  the decision — nothing is sent, paid or deleted automatically.
- **PL / EN / DE** interface, cobalt + glassmorphism.
- **Honest local mode**: without configuration, memory lives in the
  browser and the UI says so. No fake cloud claims.

## Optional Meko / YugabyteDB adapter

`adapters/meko-yugabyte.mjs` mirrors the local write/read interface for a
remote shared memory. Enable via environment variables (server-side only,
never commit keys):

```
MEKO_API_URL=...        # from Meko signup
MEKO_API_KEY=...        # secret
YUGABYTE_URL=...        # postgres-compatible YugabyteDB connection string
```

With none set, the adapter reports `mode: 'local'`.

## Run

Open `index.html` in a browser, or serve the folder statically.

## Test

```
node tests/core.test.mjs
```

8 tests: provenance, cross-agent reads, approval logging, team run,
i18n completeness, adapter modes.

## Files

- `index.html`, `styles.css`, `app.js` — frontend
- `core.js` — shared memory, approval queue, team orchestration (browser + Node)
- `adapters/meko-yugabyte.mjs` — optional remote memory adapter
- `tests/core.test.mjs` — tests

## License

MIT
