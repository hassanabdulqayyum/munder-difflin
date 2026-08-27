'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./load-ts.cjs');

const {
  OUTCOME_OWNER_TITLE,
  PURPOSE_STEWARD_DESCRIPTION,
  isDurableRole,
  isLegacyPurposeStewardRole,
  preferredAgentRole,
  roleForHiveSpawn
} = loadTs('src/shared/agentRole.ts');

test('status captions are not durable roles', () => {
  for (const text of ['on standby', 'standby', 'idle', 'awaiting', 'a fresh harness', 'reconnecting…', '']) {
    assert.equal(isDurableRole(text), false, text);
  }
  assert.equal(isDurableRole('Head of Marketing — owns marketing-control-room'), true);
});

test('preferredAgentRole keeps a hire role over standby', () => {
  const hire = 'Head of Marketing — owns marketing-control-room and coordinates structured marketing work across the portfolio.';
  assert.equal(preferredAgentRole('on standby', hire), hire);
  assert.equal(preferredAgentRole(hire, 'on standby'), hire);
  assert.equal(preferredAgentRole('on standby', 'idle', true), PURPOSE_STEWARD_DESCRIPTION);
  assert.equal(preferredAgentRole(undefined, undefined, true), PURPOSE_STEWARD_DESCRIPTION);
  assert.equal(preferredAgentRole(undefined, undefined), OUTCOME_OWNER_TITLE);
  assert.equal(
    preferredAgentRole('Registry role', 'Stale roster mirror'),
    'Registry role',
    'the caller puts the authoritative registry role in candidate position'
  );
});

test('legacy Michael roles migrate while a custom saved role survives', () => {
  assert.equal(isLegacyPurposeStewardRole('orchestrator (god)'), true);
  assert.equal(
    preferredAgentRole('orchestrator (god)', 'god — runs the floor, triages requests, escalates only critical calls to you', true),
    PURPOSE_STEWARD_DESCRIPTION
  );
  assert.equal(
    preferredAgentRole('My custom charter role', PURPOSE_STEWARD_DESCRIPTION, true),
    'My custom charter role'
  );
});

test('roleForHiveSpawn omits a transient roster caption', () => {
  assert.equal(roleForHiveSpawn({ description: 'on standby' }), undefined);
  assert.equal(
    roleForHiveSpawn({ description: 'SRT product steward — owns marketing execution' }),
    'SRT product steward — owns marketing execution'
  );
  assert.equal(
    roleForHiveSpawn({ description: 'on standby', isGod: true }),
    PURPOSE_STEWARD_DESCRIPTION
  );
});
