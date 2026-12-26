import { createRequire } from 'node:module';
import assert from 'node:assert';
const require = createRequire(import.meta.url);
const { createSharedMemory, createApprovalQueue, createTeam, I18N } = require('../core.js');
import { adapterConfig, createRemoteMemory } from '../adapters/meko-yugabyte.mjs';

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS', name); }

test('shared memory keeps provenance', () => {
  const m = createSharedMemory(() => 0);
  const e = m.write('researcher', 'Cobalt is blue', ['fact']);
  assert.equal(e.provenance.writtenBy, 'researcher');
  assert.equal(e.createdAt, '1970-01-01T00:00:00.000Z');
  assert.equal(m.size(), 1);
});

test('unknown agent rejected', () => {
  const m = createSharedMemory();
  assert.throws(() => m.write('hacker', 'x'));
});

test('agents read each other entries', () => {
  const m = createSharedMemory();
  m.write('researcher', 'Deadline 17 Jan', ['contextcon']);
  assert.equal(m.read('deadline').length, 1);
  assert.equal(m.byAgent('planner').length, 0);
});

test('approval only logs, double decide throws', () => {
  const q = createApprovalQueue();
  const c = q.propose('guard', 'pay', 'Pay invoice');
  assert.equal(q.decide(c.id, true).status, 'approved-logged');
  assert.throws(() => q.decide(c.id, true));
});

test('team run: 3 agents write, planner reads shared memory', () => {
  const team = createTeam();
  const r = team.runTask('contest entry');
  assert.equal(team.memory.size(), 3);
  assert.equal(team.memory.byAgent('researcher').length, 1);
  assert.equal(team.memory.byAgent('planner').length, 1);
  assert.equal(team.memory.byAgent('guard').length, 1);
  assert.ok(r.steps[1].readEntries >= 1);
  assert.equal(team.approvals.pending().length, 1);
});

test('i18n PL/EN/DE complete', () => {
  for (const lang of ['pl', 'en', 'de']) {
    for (const key of ['researcher', 'planner', 'guard', 'memory', 'approvals', 'localMode']) {
      assert.ok(I18N[lang][key], lang + '.' + key);
    }
  }
});

test('adapter local mode without env', () => {
  assert.deepEqual(adapterConfig({}), { meko: false, yugabyte: false });
  assert.equal(createRemoteMemory({}).mode, 'local');
});

test('adapter meko mode with env, no keys in code', () => {
  const env = { MEKO_API_URL: 'https://example.invalid', MEKO_API_KEY: 'test' };
  assert.equal(adapterConfig(env).meko, true);
  assert.equal(createRemoteMemory(env).mode, 'meko');
});

console.log(passed + '/8 PASS');
