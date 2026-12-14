/**
 * Multi-Phase Boss Encounters Catalog (4 Campaign Bosses).
 * Features full Phase 1/Phase 2 stat escalations, telegraph zone logic,
 * AI cluster targeting, and deterministic onPhase2Threshold board mutators.
 */

export function computeBossTelegraphMatrix(boss, board, turnNumber = 1) {
  if (!boss || !board?.tiles) return { bossId: boss?.id || 'unknown', phase2Active: Boolean(boss?.phase2), dangerTiles: [] };
  const radius = boss.phase2 ? 2 : 1;
  const dangerTiles = [];
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const dist = Math.abs(c - boss.col) + Math.abs(r - boss.row);
      if (dist <= radius && !(c === boss.col && r === boss.row)) {
        dangerTiles.push({ col: c, row: r, severity: dist === 1 ? 'high' : 'medium' });
      }
    }
  }
  return {
    bossId: boss.id,
    phase2Active: Boolean(boss.phase2),
    turnNumber,
    dangerTiles,
    warningLine: boss.phase2
      ? `${boss.name} Phase 2 active: ${dangerTiles.length} hazard tiles telegraphed.`
      : `${boss.name} Phase 1 telegraph (${dangerTiles.length} adjacent tiles).`,
  };
}

export const foe13SootOverseer = {
  id: 'soot_overseer',
  name: 'Soot-Overseer',
  roleTag: 'Phase 1 Boss',
  tier: 'boss',
  isBoss: true,
  sprite: 'boss-soot-overseer.webp',
  phase2Sprite: 'boss-soot-overseer.webp',
  stats: { hp: 38, maxHp: 38, move: 2, speed: 6, evade: 10, atk: 10, attackRange: 2, baseHit: 84 },
  attackPattern: 'soot_cone_overpressure',
  abilities: ['ember_cone', 'cinder_mist', 'kiln_overwatch'],
  phase1Script: {
    opener: 'Commands ash escort forward while blanketing center lanes with Cinder Mist.',
    primaryThreat: '2-tile soot cone reducing Guild dodge unless behind Celadon cover.',
  },
  phase2Script: {
    triggerHpRatio: 0.5,
    headline: 'PHASE 2: SOOT VENT ERUPTION',
    effectSummary: 'Ignites cardinal slate/clay tiles into active Kiln Vents and gains +2 ATK.',
  },
  telegraphZones: { phase1Radius: 2, phase2Radius: 2, shape: 'cross_and_adjacent' },
  aiWeights: { lowHpWeight: 1.4, highGroundWeight: 0.9, gateRushWeight: 1.1, clayAvoidWeight: 0.6, coverSeekWeight: 0.8 },
  counterProfile: { canCounter: true, range: 2, damageMultiplier: 0.7, statusOnCounter: 'soot_blind' },
  phase2ThresholdRatio: 0.5,
  tacticalBrief: 'Act I Foundry commander whose Phase 2 eruption turns surrounding floor tiles into live Kiln Vents.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    if (!foe || !guildUnits || guildUnits.length === 0) return null;
    let best = guildUnits[0];
    let bestScore = -Infinity;
    for (const ally of guildUnits) {
      const dist = Math.abs(ally.col - foe.col) + Math.abs(ally.row - foe.row);
      const adjCount = guildUnits.filter((u) => Math.abs(u.col - ally.col) + Math.abs(u.row - ally.row) <= 1).length;
      const score = (30 - ally.hp) * 1.4 + adjCount * 4 - dist * 2;
      if (score > bestScore) { bestScore = score; best = ally; }
    }
    return { targetId: best.id, priorityScore: Math.round(bestScore), slamRadius: 1 };
  },
  onPhase2Threshold(boss, board) {
    if (!boss || boss.phase2 || boss.hp > boss.maxHp * 0.5) {
      return { triggered: false, ventTiles: [], atkBoostedTo: boss?.atk || 10 };
    }
    boss.phase2 = true;
    boss.sprite = 'boss-soot-overseer.webp';
    boss.atk = (boss.atk || 10) + 2;
    const ventTiles = [];
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const col = boss.col + dc;
      const row = boss.row + dr;
      const tile = board?.tiles?.[row]?.[col];
      if (tile && tile.terrain !== 'celadon' && !tile.sealed) {
        tile.terrain = 'kiln';
        ventTiles.push({ col, row });
      }
    }
    return { triggered: true, ventTiles, atkBoostedTo: boss.atk };
  },
};

export const foe14MoltenColossus = {
  id: 'molten_colossus',
  name: 'Molten Colossus',
  roleTag: 'Phase 2 Boss',
  tier: 'boss',
  isBoss: true,
  sprite: 'boss-molten-colossus.webp',
  phase2Sprite: 'boss-molten-colossus.webp',
  stats: { hp: 46, maxHp: 46, move: 2, speed: 7, evade: 10, atk: 11, attackRange: 3, baseHit: 86 },
  attackPattern: 'crucible_slam_arc',
  abilities: ['crucible_shove', 'fissure_drop', 'flue_siphon'],
  phase1Script: {
    opener: 'Advances deliberately along central vault stone, sweeping clusters with Crucible Slam.',
    primaryThreat: 'High HP pool (46) plus 2-range heavy counterattacks.',
  },
  phase2Script: {
    triggerHpRatio: 0.6,
    headline: 'PHASE 2: CRUCIBLE SLAM FISSURE',
    effectSummary: 'Purges Wet Clay, boosts ATK to 12, and splits all 4 cardinal tiles into Molten Fissures.',
  },
  telegraphZones: { phase1Radius: 1, phase2Radius: 2, shape: 'cardinal_cross_fissure' },
  aiWeights: { lowHpWeight: 1.5, highGroundWeight: 1.0, gateRushWeight: 1.4, clayAvoidWeight: 0.4, coverSeekWeight: 0.5 },
  counterProfile: { canCounter: true, range: 2, damageMultiplier: 0.8, statusOnCounter: 'scorched' },
  phase2ThresholdRatio: 0.6,
  tacticalBrief: 'Towering crucible titan whose Phase 2 Crucible Slam fractures surrounding tiles into glowing Molten Fissures.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    if (!foe || !guildUnits || guildUnits.length === 0) return null;
    let best = guildUnits[0];
    let bestScore = -Infinity;
    for (const ally of guildUnits) {
      const dist = Math.abs(ally.col - foe.col) + Math.abs(ally.row - foe.row);
      const clusterBonus = guildUnits.filter((u) => Math.abs(u.col - ally.col) + Math.abs(u.row - ally.row) <= 1).length * 5;
      const score = (32 - ally.hp) * 1.5 + clusterBonus - dist * 2;
      if (score > bestScore) { bestScore = score; best = ally; }
    }
    return { targetId: best.id, priorityScore: Math.round(bestScore), slamRadius: 1 };
  },
  onPhase2Threshold(boss, board) {
    if (!boss || boss.phase2 || boss.hp > boss.maxHp * 0.6) {
      return { triggered: false, slamTiles: [], atkBoostedTo: boss?.atk || 11 };
    }
    boss.phase2 = true;
    boss.sprite = 'boss-molten-colossus.webp';
    boss.clayed = false;
    boss.atk = 12;
    boss.attackRange = 3;
    const slamTiles = [];
    for (const [dc, dr] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
      const col = boss.col + dc;
      const row = boss.row + dr;
      const tile = board?.tiles?.[row]?.[col];
      if (tile && tile.terrain !== 'celadon' && !tile.sealed) {
        tile.terrain = 'fissure';
        slamTiles.push({ col, row });
      }
    }
    return { triggered: true, slamTiles, atkBoostedTo: boss.atk };
  },
};

export const foe15SlagMatriarch = {
  id: 'slag_matriarch',
  name: 'Slag Matriarch',
  roleTag: 'Act III Matriarch',
  tier: 'boss',
  isBoss: true,
  sprite: 'boss-soot-overseer.webp',
  phase2Sprite: 'boss-soot-overseer.webp',
  stats: { hp: 44, maxHp: 44, move: 3, speed: 8, evade: 14, atk: 12, attackRange: 3, baseHit: 87 },
  attackPattern: 'slag_tide_surge',
  abilities: ['thermal_surge', 'kiln_mortar', 'celadon_aegis'],
  phase1Script: {
    opener: 'Commands twin causeways from mid-board, hurling arcing slag mortars across cover.',
    primaryThreat: 'Speed 8 allows her to act early in turn order before Guild casters.',
  },
  phase2Script: {
    triggerHpRatio: 0.5,
    headline: 'PHASE 2: VITREOUS SLAG ERUPTION',
    effectSummary: 'Gains Glaze Guard and floods flanking tiles into corrosive Slag Pits.',
  },
  telegraphZones: { phase1Radius: 2, phase2Radius: 2, shape: 'diagonal_slag_spill' },
  aiWeights: { lowHpWeight: 1.6, highGroundWeight: 1.2, gateRushWeight: 0.8, clayAvoidWeight: 0.5, coverSeekWeight: 1.1 },
  counterProfile: { canCounter: true, range: 2, damageMultiplier: 0.75, statusOnCounter: 'slagged' },
  phase2ThresholdRatio: 0.5,
  tacticalBrief: 'High-speed Grand Kiln commander flooding glazed causeways with corrosive Slag Pits at half health.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    if (!foe || !guildUnits || guildUnits.length === 0) return null;
    let best = guildUnits[0];
    let bestScore = -Infinity;
    for (const ally of guildUnits) {
      const dist = Math.abs(ally.col - foe.col) + Math.abs(ally.row - foe.row);
      const score = (34 - ally.hp) * 1.5 - dist * 2 + (ally.clayed ? 6 : 0);
      if (score > bestScore) { bestScore = score; best = ally; }
    }
    return { targetId: best.id, priorityScore: Math.round(bestScore), floodSlag: true };
  },
  onPhase2Threshold(boss, board) {
    if (!boss || boss.phase2 || boss.hp > boss.maxHp * 0.5) {
      return { triggered: false, slagTiles: [], guarded: Boolean(boss?.glazeGuarded) };
    }
    boss.phase2 = true;
    boss.glazeGuarded = true;
    boss.atk = (boss.atk || 12) + 1;
    const slagTiles = [];
    for (const [dc, dr] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const col = boss.col + dc;
      const row = boss.row + dr;
      const tile = board?.tiles?.[row]?.[col];
      if (tile && tile.terrain !== 'celadon' && !tile.sealed) {
        tile.terrain = 'slag_pit';
        slagTiles.push({ col, row });
      }
    }
    return { triggered: true, slagTiles, guarded: true, atkBoostedTo: boss.atk };
  },
};

export const foe16GrandKilnWarden = {
  id: 'grand_kiln_warden',
  name: 'Grand Kiln Warden',
  roleTag: 'Final Apex Boss',
  tier: 'boss',
  isBoss: true,
  sprite: 'boss-molten-colossus.webp',
  phase2Sprite: 'boss-molten-colossus.webp',
  stats: { hp: 58, maxHp: 58, move: 2, speed: 8, evade: 12, atk: 13, attackRange: 3, baseHit: 88 },
  attackPattern: 'grand_crucible_overdrive',
  abilities: ['crucible_seal', 'shatter_nova', 'crucible_shove'],
  phase1Script: {
    opener: 'Holds the Sector 24 Throne approach, coordinating heavily armored Crucible Guards.',
    primaryThreat: '13 base ATK and 3-range reach threaten any exposed Guild unit.',
  },
  phase2Script: {
    triggerHpRatio: 0.55,
    headline: 'PHASE 2: GRAND KILN OVERDRIVE',
    effectSummary: 'Shatters nearby clay, opens 4 cardinal Fissures/Vents, and boosts ATK to 15.',
  },
  telegraphZones: { phase1Radius: 2, phase2Radius: 3, shape: 'throne_overdrive_ring' },
  aiWeights: { lowHpWeight: 1.6, highGroundWeight: 1.3, gateRushWeight: 1.2, clayAvoidWeight: 0.3, coverSeekWeight: 0.9 },
  counterProfile: { canCounter: true, range: 2, damageMultiplier: 0.85, statusOnCounter: 'scorched' },
  phase2ThresholdRatio: 0.55,
  tacticalBrief: 'Apex guardian of Sector 24 combining Colossus seismic slams with concentric Grand Kiln vent eruptions.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    if (!foe || !guildUnits || guildUnits.length === 0) return null;
    let best = guildUnits[0];
    let bestScore = -Infinity;
    for (const ally of guildUnits) {
      const dist = Math.abs(ally.col - foe.col) + Math.abs(ally.row - foe.row);
      const clusterBonus = guildUnits.filter((u) => Math.abs(u.col - ally.col) + Math.abs(u.row - ally.row) <= 1).length * 6;
      const elevThreat = (board?.tiles?.[ally.row]?.[ally.col]?.elevation || 0) >= 2 ? 5 : 0;
      const score = (36 - ally.hp) * 1.5 + clusterBonus + elevThreat - dist * 2;
      if (score > bestScore) { bestScore = score; best = ally; }
    }
    return { targetId: best.id, priorityScore: Math.round(bestScore), slamRadius: 2 };
  },
  onPhase2Threshold(boss, board) {
    if (!boss || boss.phase2 || boss.hp > boss.maxHp * 0.55) {
      return { triggered: false, transformedTiles: [], atkBoostedTo: boss?.atk || 13 };
    }
    boss.phase2 = true;
    boss.clayed = false;
    boss.atk = 15;
    const transformedTiles = [];
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const col = boss.col + dc;
      const row = boss.row + dr;
      const tile = board?.tiles?.[row]?.[col];
      if (tile && tile.terrain !== 'celadon' && !tile.sealed) {
        tile.terrain = (col + row) % 2 === 0 ? 'fissure' : 'kiln';
        transformedTiles.push({ col, row, terrain: tile.terrain });
      }
    }
    return { triggered: true, transformedTiles, atkBoostedTo: boss.atk };
  },
};

export const FOES_BOSSES_CATALOG = [
  foe13SootOverseer,
  foe14MoltenColossus,
  foe15SlagMatriarch,
  foe16GrandKilnWarden,
];
