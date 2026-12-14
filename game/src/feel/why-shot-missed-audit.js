export function nextSeededValue(state) {
  let t = ((state.rngSeed || 1337) + 0x6d2b79f5) | 0;
  state.rngSeed = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function rollDeterministicHit(state, hitChance) {
  const clamped = Math.max(5, Math.min(99, Math.round(hitChance)));
  const sample = nextSeededValue(state);
  const roll = Math.min(99, Math.max(1, Math.floor(sample * 100) + 1));
  return {
    hit: roll <= clamped,
    roll,
    threshold: clamped,
    margin: roll - clamped,
  };
}

export function recordMissAudit(state, attacker, defender, reasonText, roll, threshold) {
  const line = formatMissAuditBanner(attacker.name, defender.name, reasonText, roll, threshold);
  state.lastMissAudit = line;
  if (!state.missHistory) state.missHistory = [];
  state.missHistory.push(
    buildAuditLedgerEntry(state.turnNumber, attacker.name, defender.name, reasonText, roll, threshold)
  );
  if (!state.floaters) state.floaters = [];
  state.floaters.push({
    col: defender.col,
    row: defender.row,
    text: `MISSED! ${roll}>${threshold}`,
    tone: 'miss',
    life: 1.35,
  });
  return line;
}

export function formatMissAuditBanner(attackerName, defenderName, reasonText, roll, threshold) {
  const cleanReason = reasonText || 'Evasion';
  return `MISS: ${attackerName} missed ${defenderName} due to ${cleanReason} (rolled ${roll} above ${threshold}%)`;
}

export function formatShortMissCallout(reasonText, roll, threshold) {
  const upperReason = (reasonText || 'EVASION').toUpperCase();
  return `MISS: ${upperReason} · ROLLED ${roll} vs ${threshold}%`;
}

export function buildAuditLedgerEntry(turn, attacker, defender, reason, roll, threshold) {
  return {
    turn,
    attacker,
    defender,
    reason,
    roll,
    threshold,
    margin: roll - threshold,
  };
}

export function summarizeAuditCauses(state) {
  const history = state.missHistory || [];
  const counts = {};
  for (const entry of history) {
    const key = entry.reason || 'Evasion';
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

export function computeAuditDodgeRate(state) {
  const total = Math.max(1, state.stats?.attacksResolved || 1);
  const misses = (state.missHistory || []).length;
  return Math.round((misses / total) * 100);
}

export function getLatestAuditLine(state) {
  return state.lastMissAudit || 'MISS AUDIT: Clean exchanges so far — bake Wet Slip for +25% Celadon Cover.';
}

export function verifySeededRollDeterminism(seed, hitChance) {
  const probeA = { rngSeed: seed };
  const probeB = { rngSeed: seed };
  const rollA = rollDeterministicHit(probeA, hitChance);
  const rollB = rollDeterministicHit(probeB, hitChance);
  return rollA.roll === rollB.roll && rollA.hit === rollB.hit;
}
