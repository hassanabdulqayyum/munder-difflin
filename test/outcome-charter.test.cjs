'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./load-ts.cjs');

const { outcomeCharterSlug, renderOutcomeCharter } = loadTs('src/shared/outcomeCharter.ts');

test('renders the charter topology and preserves owner autonomy', () => {
  const text = renderOutcomeCharter({
    worldAfter: 'The saved role survives every restart.',
    humanNeed: 'The human can trust the visible identity.',
    unacceptableOutcomes: 'A renderer-only value looks saved.',
    receipts: 'A restart shows the same role.'
  });
  for (const heading of ['World-after', 'Human need', 'Unacceptable outcomes', 'Blind outcome receipts', 'Owner gate', 'Arbiter']) {
    assert.match(text, new RegExp(`## ${heading}`));
  }
  assert.match(text, /purpose wins/);
  assert.match(text, /independently determines all tasks, tools, methods/);
});

test('builds a bounded safe filename slug', () => {
  assert.equal(outcomeCharterSlug('  Persist Michael’s role / after restart!  '), 'persist-michael-s-role-after-restart');
  assert.equal(outcomeCharterSlug('***'), 'outcome');
  assert.ok(outcomeCharterSlug('x'.repeat(200)).length <= 64);
});

test('rejects an empty world-after', () => {
  assert.throws(() => renderOutcomeCharter({ worldAfter: '  ' }), /world-after/);
});
