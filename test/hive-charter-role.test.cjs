'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const loadTs = require('./load-ts.cjs');

const { HiveManager } = loadTs('src/main/hive.ts');
const {
  PURPOSE_STEWARD_DESCRIPTION,
  PURPOSE_STEWARD_TITLE,
  OUTCOME_OWNER_TITLE
} = loadTs('src/shared/agentRole.ts');

function tmpHome(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'md-charter-role-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  return home;
}

test('a legacy Michael role migrates into registry and generated identity', async (t) => {
  const home = tmpHome(t);
  const hive = new HiveManager(() => home);
  await hive.ensureAgent({
    id: 'god',
    name: 'Michael',
    provider: 'claude',
    cwd: home,
    isGod: true,
    role: 'orchestrator (god)'
  });

  const registry = JSON.parse(fs.readFileSync(path.join(home, 'hive', 'registry.json'), 'utf8'));
  assert.equal(registry.godId, 'god', 'internal god routing remains compatible');
  assert.equal(registry.agents.god.isGod, true);
  assert.equal(registry.agents.god.role, PURPOSE_STEWARD_DESCRIPTION);

  const identityPath = path.join(home, 'hive', 'agents', 'god', 'identity.md');
  const identity = fs.readFileSync(identityPath, 'utf8');
  assert.match(identity, new RegExp(`Role: ${PURPOSE_STEWARD_TITLE}`));
  assert.match(identity, new RegExp(`Description: ${PURPOSE_STEWARD_DESCRIPTION.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  assert.doesNotMatch(identity, /orchestrator \(god\)|god \/ orchestrator/);

  // A same-value edit still refreshes generated identity after an upgrade.
  fs.writeFileSync(identityPath, '# stale identity\n', 'utf8');
  assert.equal(hive.patchAgentRole('god', PURPOSE_STEWARD_DESCRIPTION).ok, true);
  assert.match(fs.readFileSync(identityPath, 'utf8'), /Role: Purpose Steward/);
});

test('generic agents are Outcome Owners and direct dispatch can materialize a charter', async (t) => {
  const home = tmpHome(t);
  const project = path.join(home, 'project');
  fs.mkdirSync(project);
  const hive = new HiveManager(() => home);
  await hive.ensureAgent({ id: 'jim', name: 'Jim', provider: 'claude', cwd: project });

  const registry = JSON.parse(fs.readFileSync(path.join(home, 'hive', 'registry.json'), 'utf8'));
  assert.equal(registry.agents.jim.role, OUTCOME_OWNER_TITLE);
  assert.match(
    fs.readFileSync(path.join(home, 'hive', 'agents', 'jim', 'identity.md'), 'utf8'),
    /Role: Outcome Owner/
  );

  const result = hive.createOutcomeCharter('jim', {
    worldAfter: 'The role survives a restart.',
    receipts: 'A fresh spawn reads the same registry value.'
  });
  assert.equal(result.ok, true);
  assert.ok(result.path.startsWith(path.join(project, 'artifacts', 'charters')));
  const charter = fs.readFileSync(result.path, 'utf8');
  assert.match(charter, /The role survives a restart\./);
  assert.match(charter, /purpose wins/);
});
