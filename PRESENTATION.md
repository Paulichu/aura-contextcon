# Aura ContextCon — Project Presentation

**ContextCon: Remember Everything (Yugabyte / Meko)**
Solo entry · Paulina Jakubowska · AI be My

---

## 1. The problem

Multi-agent systems fail quietly when every agent keeps its own private
context. The researcher knows a fact, the planner never sees it, and the
guard approves a plan built on missing information. Worse, when something
goes wrong, nobody can answer a simple question: **who wrote this, and
when?**

Shared memory without provenance is just a shared rumour.

## 2. The idea

**Aura ContextCon** is a small, honest multi-agent system built around one
rule: three agents, one shared memory, every entry signed.

- **Researcher** gathers facts and writes them into shared memory.
- **Planner** reads what the Researcher wrote — the same entries, not a
  copy — and writes a plan based on them.
- **Guard** checks the plan and turns every sensitive action
  (send / pay / delete / publish) into an **approval card** for a human.

No agent works from a private silo. Every memory entry records **who
wrote it, when, and its tags**, so the whole team history is auditable.

## 3. How it works

```
Task ──► Researcher ──writes fact──► ┌─────────────────────┐
                                     │   SHARED MEMORY     │
         Planner ──reads fact,       │  entry = text +     │
                   writes plan─────► │  agent + timestamp  │
                                     │  + tags + provenance│
         Guard ──reads plan,         └─────────────────────┘
                 writes verdict,              │
                 proposes card                ▼
Human ◄── approval card (approve / reject — decision is logged only)
```

Core pieces (`core.js`, runs in browser and Node):

- `createSharedMemory()` — write/read with provenance; unknown agents and
  empty entries are rejected.
- `createApprovalQueue()` — propose/decide cards; a decision is recorded
  once and can never be silently changed or re-decided.
- `createTeam()` — orchestrates Researcher → Planner → Guard on one task,
  with the Planner provably reading shared entries before planning.

## 4. Human approval, by design

Aura's rule, in every version of the project: **an agent proposes, a
human decides.** Approving a card only logs the decision — nothing is
sent, paid, deleted or published automatically. This is not a missing
feature; it is the safety model. Shared memory makes agents smarter
together; approval cards keep them accountable to a person.

## 5. Meko / YugabyteDB

The memory layer is built behind an adapter interface
(`adapters/meko-yugabyte.mjs`) that mirrors the local write/read API:

- With no configuration, the app runs in **honest local mode** — memory
  in the browser, and the UI says exactly that. No fake cloud claims.
- Setting `MEKO_API_URL` / `MEKO_API_KEY` (server-side environment only,
  never in code) switches the adapter to Meko as the shared context
  layer; `YUGABYTE_URL` enables the YugabyteDB path.

This is the natural home for Aura's memory: one durable, shared context
that every agent reads and writes, instead of three private notebooks.

## 6. What is built and verified

- Working frontend: cobalt + glassmorphism, **PL / EN / DE** interface.
- Shared memory with provenance, cross-agent reads, approval cards,
  full team run — covered by **8/8 passing tests**
  (`node tests/core.test.mjs`).
- Secret scan clean: no keys in code; configuration is environment-only.
- MIT licence.

Honest status: the local build is complete and tested. The Meko
connection is prepared through the adapter and will be enabled with a
Meko account before final submission; until then the demo labels itself
as local mode.

## 7. Why it fits ContextCon

ContextCon asks for agents that remember together. Aura answers with
memory that is **shared, signed and supervised**:

1. **Shared** — one memory for the whole team, Planner reads Researcher.
2. **Signed** — provenance on every entry: who, when, which tags.
3. **Supervised** — sensitive actions wait for a human approval card.

## 8. Roadmap

- Enable live Meko shared memory via the adapter; measure token/context
  savings versus per-agent private context.
- Persist memory in YugabyteDB for multi-session team history.
- Add relevance ranking on shared-memory reads.
- More agent roles (Writer, Auditor) on the same signed memory.

## 9. Closing

Aura is a sovereign agent: it remembers with its team, shows its work,
and asks before it acts. Three agents, one memory, one human in charge.
