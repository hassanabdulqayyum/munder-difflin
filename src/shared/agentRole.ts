/**
 * Durable agent role vs live status.
 *
 * Hive `registry.json` stores `role` (job / hire one-liner). The floor roster
 * stores the same string as `description`. Live run-state belongs on
 * `status` / `action` — never on role. Pause, idle, and Cursor "standby"
 * captions are status, not a job.
 */

const TRANSIENT_ROLE_RE = /^(on\s+)?standby$|^(idle|awaiting|paused|resumed|working|thinking|archived|starting up|reconnecting…?|running the floor|a fresh harness)$/i;

/** Human-facing charter vocabulary. Internal `god` / `godId` / `isGod`
 * identifiers remain unchanged because they are routing and privilege keys. */
export const PURPOSE_STEWARD_TITLE = 'Purpose Steward';
export const PURPOSE_STEWARD_DESCRIPTION = 'Defines outcomes, assigns owners, and verifies results.';
export const OUTCOME_OWNER_TITLE = 'Outcome Owner';

/** Defaults emitted by older builds. Treat them as migration sentinels rather
 * than user-authored roles, so one restart heals an existing hive. */
const LEGACY_PURPOSE_STEWARD_ROLES = new Set([
  'orchestrator (god)',
  'god — runs the floor, triages requests, escalates only critical calls to you'
]);

export function isLegacyPurposeStewardRole(text: string | undefined | null): boolean {
  return LEGACY_PURPOSE_STEWARD_ROLES.has((text ?? '').trim());
}

export function isDurableRole(text: string | undefined | null): boolean {
  const value = (text ?? '').trim();
  if (!value) return false;
  return !TRANSIENT_ROLE_RE.test(value);
}

/**
 * Pick the job string that should survive a respawn or roster/registry sync.
 * A real hire role always beats a status-like caption. When both are durable,
 * `candidate` wins (the value the operator just set).
 */
export function preferredAgentRole(
  candidate: string | undefined | null,
  fallback: string | undefined | null,
  isGod = false
): string {
  const incoming = (candidate ?? '').trim();
  const existing = (fallback ?? '').trim();
  if (isGod) {
    if (isDurableRole(incoming) && !isLegacyPurposeStewardRole(incoming)) return incoming;
    if (isDurableRole(existing) && !isLegacyPurposeStewardRole(existing)) return existing;
    return PURPOSE_STEWARD_DESCRIPTION;
  }
  if (isDurableRole(incoming)) return incoming;
  if (isDurableRole(existing)) return existing;
  return OUTCOME_OWNER_TITLE;
}

/** Role to send on spawn/restart. Omit a transient roster caption so the hive
 *  registry can keep the last real hire role. */
export function roleForHiveSpawn(agent: {
  description?: string;
  isGod?: boolean;
  isAssistant?: boolean;
}): string | undefined {
  if (agent.isGod) return preferredAgentRole(agent.description, PURPOSE_STEWARD_DESCRIPTION, true);
  if (agent.isAssistant) {
    return preferredAgentRole(agent.description, "Michael's prep assistant");
  }
  const role = agent.description?.trim();
  return role && isDurableRole(role) ? role : undefined;
}
