export interface OutcomeCharterInput {
  worldAfter: string;
  humanNeed?: string;
  unacceptableOutcomes?: string;
  receipts?: string;
  ownerGate?: string;
}

const clean = (value: string | undefined): string => (value ?? '').trim();

export function outcomeCharterSlug(worldAfter: string): string {
  return clean(worldAfter)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'outcome';
}

/** Render only outcome-level content. The Purpose Steward supplies the purpose;
 * the receiving Outcome Owner retains every implementation decision. */
export function renderOutcomeCharter(input: OutcomeCharterInput): string {
  const worldAfter = clean(input.worldAfter);
  if (!worldAfter) throw new Error('A charter needs a world-after');
  const humanNeed = clean(input.humanNeed) || 'The human needs the world-after described above.';
  const unacceptable = clean(input.unacceptableOutcomes) || 'The result appears complete while the stated world-after is not actually true.';
  const receipts = clean(input.receipts) || 'The Outcome Owner returns concrete evidence that the stated world-after is true.';
  const gate = clean(input.ownerGate) || 'Return to the Purpose Steward only when a decision changes the intended world-after or requires human authority.';

  return [
    '# Outcome charter',
    '',
    '## World-after',
    '',
    worldAfter,
    '',
    '## Human need',
    '',
    humanNeed,
    '',
    '## Unacceptable outcomes',
    '',
    `- ${unacceptable}`,
    '',
    '## Blind outcome receipts',
    '',
    `- ${receipts}`,
    '',
    '## Owner gate',
    '',
    `- ${gate}`,
    '',
    '## Arbiter',
    '',
    'If every receipt passes while the human purpose still fails, the receipts failed; purpose wins.',
    '',
    'The Outcome Owner independently determines all tasks, tools, methods, sequencing, investigation, and implementation.',
    ''
  ].join('\n');
}
