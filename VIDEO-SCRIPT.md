# Aura ContextCon — Demo Video Script

Target: **under 5 minutes** (planned ≈ 3:30). English narration,
burned-in English subtitles. Screen recording of the live demo plus
title cards. Cobalt + glassmorphism visuals, consistent with the app.

Format per scene: **[time] VISUAL** / NARRATION (spoken text).

---

## Scene 1 — Hook [0:00–0:20]

**VISUAL:** Title card: "Aura ContextCon — three agents, one memory."
Cobalt background, winged black cat logo if available.

**NARRATION:**
"Multi-agent systems fail quietly when every agent keeps its own
private context. Aura fixes that: three agents, one shared memory —
and every entry is signed."

## Scene 2 — The team [0:20–0:50]

**VISUAL:** Open the demo. Point at the three agent panels:
Researcher, Planner, Guard. Show the language switcher PL / EN / DE,
leave it on EN.

**NARRATION:**
"Meet the team. The Researcher gathers facts. The Planner builds the
plan. The Guard checks it. They don't pass messages in the dark —
they all read and write one shared memory."

## Scene 3 — Run a task [0:50–1:40]

**VISUAL:** Type a task, e.g. "Prepare the contest entry", click
**Run task**. Entries appear one by one in Shared memory. Zoom on the
provenance line under each entry: written by, timestamp, tags.

**NARRATION:**
"Let's run a task. First, the Researcher writes a fact into shared
memory — signed with its name and the time. Then the Planner reads
that exact entry — watch the counter: it planned from shared entries,
not from a private guess. Finally the Guard reads the plan and writes
its verdict. One memory, three signatures, full audit trail."

## Scene 4 — Approval card [1:40–2:20]

**VISUAL:** The Guard's approval card appears: "Send result to the
user — pending." Click **Approve**. Show status change to
approved-logged. Optionally run again and click **Reject**.

**NARRATION:**
"Sensitive actions never execute on their own. Sending, paying,
deleting, publishing — the Guard turns them into an approval card.
A human approves or rejects, and the decision is logged. Approval
records the decision; nothing is sent automatically. The agent
proposes, the human decides."

## Scene 5 — Honest local mode and Meko [2:20–3:00]

**VISUAL:** Point at the "Local mode" banner in the UI. Cut to
`adapters/meko-yugabyte.mjs` and the README environment variables
(no real keys on screen — placeholders only).

**NARRATION:**
"Right now the demo runs in honest local mode — and it says so.
The memory layer sits behind an adapter: set the Meko environment
variables on the server, and the same shared memory becomes durable
context in Meko, backed by YugabyteDB. No keys in code, ever."

## Scene 6 — Tests [3:00–3:20]

**VISUAL:** Terminal: `node tests/core.test.mjs` → 8/8 PASS.
Highlight test names: provenance, cross-agent reads, approval logging.

**NARRATION:**
"Eight tests, all passing: provenance is kept, agents really read
each other's entries, and approval only logs — it never executes."

## Scene 7 — Closing [3:20–3:40]

**VISUAL:** Back to the app, all three entries and the decided card
visible. End card: "Aura ContextCon — shared, signed, supervised."

**NARRATION:**
"Shared, signed, supervised. Aura remembers with its team, shows its
work, and asks before it acts. Three agents, one memory, one human
in charge."

---

## Production notes

- Record at 1920×1080, app in EN, browser zoom so provenance lines
  are readable.
- Subtitles: burn in the narration text above, one sentence per card.
- Never show real API keys, email addresses or account pages.
- If Meko is connected before recording, replace Scene 5's local-mode
  shot with the live Meko memory view and adjust narration to match —
  only claim what is actually on screen.
- Export MP4, upload unlisted/public, link it in the HackerEarth
  submission before **17 January 2027, 18:30 CET**.
