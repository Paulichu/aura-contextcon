// Aura ContextCon core: three agents, one shared memory with provenance.
// Works in browser (window.AuraCore) and Node (module.exports).
(function (global) {
  'use strict';

  const AGENTS = ['researcher', 'planner', 'guard'];

  function nowIso(clock) {
    return new Date(clock ? clock() : Date.now()).toISOString();
  }

  function createSharedMemory(clock) {
    let seq = 0;
    const entries = [];
    return {
      write(agent, text, tags) {
        if (!AGENTS.includes(agent)) throw new Error('unknown agent: ' + agent);
        if (!text || !String(text).trim()) throw new Error('empty memory');
        const entry = {
          id: 'mem-' + (++seq),
          agent,
          text: String(text).trim(),
          tags: Array.isArray(tags) ? tags.slice() : [],
          createdAt: nowIso(clock),
          provenance: { writtenBy: agent, source: 'shared-memory' },
        };
        entries.push(entry);
        return entry;
      },
      read(query) {
        const q = (query || '').toLowerCase();
        return entries.filter(e =>
          !q || e.text.toLowerCase().includes(q) ||
          e.tags.some(t => t.toLowerCase().includes(q)));
      },
      all() { return entries.slice(); },
      byAgent(agent) { return entries.filter(e => e.agent === agent); },
      size() { return entries.length; },
    };
  }

  // Approval cards: sensitive actions are logged only, never executed.
  function createApprovalQueue(clock) {
    let seq = 0;
    const cards = [];
    return {
      propose(agent, action, detail) {
        const card = {
          id: 'card-' + (++seq), agent, action, detail,
          status: 'pending', createdAt: nowIso(clock), decidedAt: null,
        };
        cards.push(card);
        return card;
      },
      decide(id, approved) {
        const card = cards.find(c => c.id === id);
        if (!card) throw new Error('unknown card: ' + id);
        if (card.status !== 'pending') throw new Error('card already decided');
        card.status = approved ? 'approved-logged' : 'rejected';
        card.decidedAt = nowIso(clock);
        return card; // approval only records the decision; nothing is sent/paid/deleted
      },
      pending() { return cards.filter(c => c.status === 'pending'); },
      all() { return cards.slice(); },
    };
  }

  const SENSITIVE = ['send', 'pay', 'delete', 'publish'];

  function createTeam(clock) {
    const memory = createSharedMemory(clock);
    const approvals = createApprovalQueue(clock);

    function runTask(task) {
      const steps = [];
      // 1. Researcher gathers facts into shared memory.
      const fact = memory.write('researcher',
        'Fact for "' + task + '": gathered from shared context, ' +
        memory.size() + ' prior entries available.', ['research', task]);
      steps.push({ agent: 'researcher', entryId: fact.id });

      // 2. Planner reads what Researcher wrote (shared memory) and plans.
      const seen = memory.read(task);
      const plan = memory.write('planner',
        'Plan for "' + task + '" based on ' + seen.length +
        ' shared entries: step 1 prepare, step 2 ask human, step 3 execute.',
        ['plan', task]);
      steps.push({ agent: 'planner', entryId: plan.id, readEntries: seen.length });

      // 3. Guard checks the plan; sensitive actions need a human card.
      const verdict = memory.write('guard',
        'Guard check for "' + task + '": plan is safe to propose; ' +
        'sensitive actions require human approval.', ['guard', task]);
      steps.push({ agent: 'guard', entryId: verdict.id });

      const card = approvals.propose('guard', 'send',
        'Send result of "' + task + '" to the user');
      steps.push({ agent: 'guard', cardId: card.id });

      return { task, steps, memorySize: memory.size() };
    }

    return { memory, approvals, runTask, agents: AGENTS.slice() };
  }

  const I18N = {
    pl: { title: 'Aura ContextCon', subtitle: 'Trzech agentów, jedna wspólna pamięć',
      researcher: 'Badacz', planner: 'Planista', guard: 'Strażnik',
      memory: 'Wspólna pamięć', approvals: 'Karty zatwierdzania',
      run: 'Uruchom zadanie', task: 'Zadanie', approve: 'Zatwierdź', reject: 'Odrzuć',
      localMode: 'Tryb lokalny: pamięć w przeglądarce, bez Meko/Yugabyte',
      writtenBy: 'zapisał', pending: 'oczekuje' },
    en: { title: 'Aura ContextCon', subtitle: 'Three agents, one shared memory',
      researcher: 'Researcher', planner: 'Planner', guard: 'Guard',
      memory: 'Shared memory', approvals: 'Approval cards',
      run: 'Run task', task: 'Task', approve: 'Approve', reject: 'Reject',
      localMode: 'Local mode: memory in browser, no Meko/Yugabyte',
      writtenBy: 'written by', pending: 'pending' },
    de: { title: 'Aura ContextCon', subtitle: 'Drei Agenten, ein gemeinsames Gedächtnis',
      researcher: 'Forscher', planner: 'Planer', guard: 'Wächter',
      memory: 'Gemeinsames Gedächtnis', approvals: 'Freigabekarten',
      run: 'Aufgabe starten', task: 'Aufgabe', approve: 'Genehmigen', reject: 'Ablehnen',
      localMode: 'Lokaler Modus: Gedächtnis im Browser, kein Meko/Yugabyte',
      writtenBy: 'geschrieben von', pending: 'ausstehend' },
  };

  const api = { AGENTS, SENSITIVE, I18N, createSharedMemory, createApprovalQueue, createTeam };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.AuraCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
