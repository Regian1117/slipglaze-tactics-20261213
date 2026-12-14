/**
 * Raider Enemy Archetypes Catalog (12 Distinct Non-Boss Raiders).
 * Complete stats, valid sprite bindings, AI targeting weights,
 * counterattack behaviors, and tactical threat assessment helpers.
 */

export function computeRaiderThreatIndex(foe, board, guildUnits = []) {
  if (!foe || !guildUnits.length) return { foeId: foe?.id || 'unknown', threatScore: 0, topTargetId: null };
  const prio = typeof foe.evaluateFoeTurnPriority === 'function' ? foe.evaluateFoeTurnPriority(foe, board, guildUnits) : null;
  const atk = foe.stats?.atk || 7;
  const move = foe.stats?.move || 3;
  const range = foe.stats?.attackRange || 1;
  const threatScore = atk * 3 + move * 2 + range * 4 + (foe.counterProfile?.canCounter ? 5 : 0);
  return {
    foeId: foe.id,
    threatScore,
    topTargetId: prio?.targetId || guildUnits[0]?.id || null,
    priorityScore: prio?.priorityScore || 0,
  };
}

function selectLowestHpTarget(foe, board, guildUnits, coverPenalty = 4, distWeight = 3) {
  if (!foe || !guildUnits || guildUnits.length === 0) return null;
  let best = guildUnits[0];
  let bestScore = -Infinity;
  for (const ally of guildUnits) {
    const dist = Math.abs(ally.col - foe.col) + Math.abs(ally.row - foe.row);
    const tile = board?.tiles?.[ally.row]?.[ally.col];
    const cov = tile?.terrain === 'celadon' ? coverPenalty : 0;
    const score = (28 - ally.hp) * 1.4 - dist * distWeight - cov;
    if (score > bestScore) { bestScore = score; best = ally; }
  }
  return { targetId: best.id, priorityScore: Math.round(bestScore) };
}

export const foe01AshPick = {
  id: 'ash_pick',
  name: 'Ash-Pick',
  roleTag: 'Shock Troop',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-ash-pick.webp',
  phase2Sprite: 'foe-ash-pick.webp',
  stats: { hp: 18, maxHp: 18, move: 3, speed: 5, evade: 10, atk: 7, attackRange: 1, baseHit: 82 },
  attackPattern: 'single_melee',
  abilities: ['pike_thrust', 'slag_breaker'],
  aiWeights: { lowHpWeight: 1.4, highGroundWeight: 0.9, gateRushWeight: 1.3, clayAvoidWeight: 0.8, coverSeekWeight: 0.7 },
  counterProfile: { canCounter: true, range: 1, damageMultiplier: 0.6, statusOnCounter: null },
  vulnerabilityNotes: 'Low speed (5) lets Guild Stokers bake walls across its lane before contact.',
  formationRole: 'Frontline wall-chipper',
  phase2ThresholdRatio: 0.4,
  tacticalBrief: 'Frontline raider armed with sintered picks that chip unsealed Celadon cover and press exposed Guild strikers.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 4, 3);
    return res ? { ...res, prefersWallChip: true } : null;
  },
  onPhase2Threshold(boss, board) {
    if (!boss || boss.phase2 || boss.hp > boss.maxHp * 0.4) return { triggered: false, crackedWall: false, atkDelta: 0 };
    boss.phase2 = true;
    boss.atk = (boss.atk || 7) + 2;
    let crackedWall = false;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const tile = board?.tiles?.[boss.row + dr]?.[boss.col + dc];
      if (tile && tile.terrain === 'celadon' && !tile.sealed) { tile.terrain = 'slate'; crackedWall = true; break; }
    }
    return { triggered: true, crackedWall, atkDelta: 2 };
  },
};

export const foe02TorchSkirmisher = {
  id: 'torch_skirmisher',
  name: 'Torch-Skirmisher',
  roleTag: 'Flank Raider',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-torch-skirmisher.webp',
  phase2Sprite: 'foe-torch-skirmisher.webp',
  stats: { hp: 16, maxHp: 16, move: 4, speed: 8, evade: 15, atk: 7, attackRange: 2, baseHit: 81 },
  attackPattern: 'flank_dash_torch',
  abilities: ['ember_cone', 'kiln_jet'],
  aiWeights: { lowHpWeight: 1.5, highGroundWeight: 1.1, gateRushWeight: 1.0, clayAvoidWeight: 1.2, coverSeekWeight: 0.6 },
  counterProfile: { canCounter: true, range: 2, damageMultiplier: 0.5, statusOnCounter: 'scorched' },
  vulnerabilityNotes: '16 HP drops quickly to single Clay + Kiln Jet Shatter.',
  formationRole: 'Fast flanker targeting backline Casters & Menders',
  phase2ThresholdRatio: 0.35,
  tacticalBrief: 'High-speed torch runner rushing exposed flanks to ignite Guild casters at range 2.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 2, 2);
    return res ? { ...res, seeksBacklineFlank: true } : null;
  },
  onPhase2Threshold(foe) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.35) return { triggered: false };
    foe.phase2 = true;
    foe.evade = Math.min(30, (foe.evade || 15) + 8);
    return { triggered: true, evadeDelta: 8 };
  },
};

export const foe03KilnCrusher = {
  id: 'kiln_crusher',
  name: 'Kiln-Crusher',
  roleTag: 'Siege Mauler',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-kiln-crusher.webp',
  phase2Sprite: 'foe-kiln-crusher.webp',
  stats: { hp: 25, maxHp: 25, move: 2, speed: 3, evade: 5, atk: 9, attackRange: 1, baseHit: 84 },
  attackPattern: 'heavy_maul_shove',
  abilities: ['slag_breaker', 'crucible_shove'],
  aiWeights: { lowHpWeight: 1.1, highGroundWeight: 0.6, gateRushWeight: 0.8, clayAvoidWeight: 0.5, coverSeekWeight: 0.4 },
  counterProfile: { canCounter: true, range: 1, damageMultiplier: 0.75, statusOnCounter: 'staggered' },
  vulnerabilityNotes: 'Move 2 and Evade 5% make it prime bait for Wet Clay snaring and Shatter chains.',
  formationRole: 'Heavy shock absorber and shieldbreaker',
  phase2ThresholdRatio: 0.4,
  tacticalBrief: 'Armored sledge-wielder shrugging off glancing blows while crushing forward Guild shield lines.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 1, 4);
    return res ? { ...res, heavyMaulThreat: true } : null;
  },
  onPhase2Threshold(foe) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.4) return { triggered: false };
    foe.phase2 = true;
    foe.atk = (foe.atk || 9) + 2;
    return { triggered: true, atkDelta: 2 };
  },
};

export const foe04CinderMarksman = {
  id: 'cinder_marksman',
  name: 'Cinder-Marksman',
  roleTag: 'Longbow Sniper',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-cinder-marksman.webp',
  phase2Sprite: 'foe-cinder-marksman.webp',
  stats: { hp: 16, maxHp: 16, move: 2, speed: 6, evade: 12, atk: 8, attackRange: 4, baseHit: 81 },
  attackPattern: 'long_range_arc',
  abilities: ['shard_volley', 'parapet_pin'],
  aiWeights: { lowHpWeight: 1.6, highGroundWeight: 1.8, gateRushWeight: 0.4, clayAvoidWeight: 1.0, coverSeekWeight: 1.4 },
  counterProfile: { canCounter: false, range: 0, damageMultiplier: 0, statusOnCounter: null },
  vulnerabilityNotes: 'Zero melee counter; collapses once flanked or blocked by Celadon walls.',
  formationRole: 'Elevated ranged fire support',
  phase2ThresholdRatio: 0.35,
  tacticalBrief: 'Perches atop L2 parapets to rain heated shafts across unshielded low-ground Guild units.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 6, 1);
    return res ? { ...res, holdsHighGround: true } : null;
  },
  onPhase2Threshold(foe) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.35) return { triggered: false };
    foe.phase2 = true;
    foe.baseHit = Math.min(95, (foe.baseHit || 81) + 5);
    return { triggered: true, hitDelta: 5 };
  },
};

export const foe05SootSapper = {
  id: 'soot_sapper',
  name: 'Soot-Sapper',
  roleTag: 'Vent Saboteur',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-torch-skirmisher.webp',
  phase2Sprite: 'foe-torch-skirmisher.webp',
  stats: { hp: 17, maxHp: 17, move: 3, speed: 7, evade: 14, atk: 8, attackRange: 2, baseHit: 82 },
  attackPattern: 'vent_detonation',
  abilities: ['cinder_mist', 'ember_cone'],
  aiWeights: { lowHpWeight: 1.2, highGroundWeight: 0.8, gateRushWeight: 1.2, clayAvoidWeight: 0.9, coverSeekWeight: 1.0 },
  counterProfile: { canCounter: true, range: 1, damageMultiplier: 0.5, statusOnCounter: 'ash_blind' },
  vulnerabilityNotes: 'Carries unstable soot charges — Shatter kills prevent its death-rattle smoke.',
  formationRole: 'Disruptor targeting Kiln Vents and sealed walls',
  phase2ThresholdRatio: 0.4,
  tacticalBrief: 'Nimble saboteur planting soot charges along active vents and unsealed gates.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 3, 2);
    return res ? { ...res, targetsVents: true } : null;
  },
  onPhase2Threshold(foe, board) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.4) return { triggered: false };
    foe.phase2 = true;
    const tile = board?.tiles?.[foe.row]?.[foe.col];
    if (tile && tile.terrain === 'slate') tile.terrain = 'ash_drift';
    return { triggered: true, droppedAshScreen: true };
  },
};

export const foe06SlagLancer = {
  id: 'slag_lancer',
  name: 'Slag-Lancer',
  roleTag: 'Chasm Charger',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-ash-pick.webp',
  phase2Sprite: 'foe-ash-pick.webp',
  stats: { hp: 21, maxHp: 21, move: 3, speed: 7, evade: 11, atk: 9, attackRange: 2, baseHit: 83 },
  attackPattern: 'pierce_lunge_2',
  abilities: ['pike_thrust', 'crucible_shove'],
  aiWeights: { lowHpWeight: 1.3, highGroundWeight: 1.0, gateRushWeight: 1.1, clayAvoidWeight: 0.7, coverSeekWeight: 0.8 },
  counterProfile: { canCounter: true, range: 2, damageMultiplier: 0.65, statusOnCounter: null },
  vulnerabilityNotes: 'Counters at range 2; engage with Shard-Slinger (R4) or Kiln-Stoker beam (3T).',
  formationRole: 'Anti-cavalry reach fighter guarding bridges',
  phase2ThresholdRatio: 0.4,
  tacticalBrief: 'Wields molten-tipped 2-tile lances capable of punishing melee approaches from behind barriers.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 3, 2);
    return res ? { ...res, reachThreat: 2 } : null;
  },
  onPhase2Threshold(foe) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.4) return { triggered: false };
    foe.phase2 = true;
    foe.atk = (foe.atk || 9) + 2;
    return { triggered: true, atkDelta: 2 };
  },
};

export const foe07BellowsHound = {
  id: 'bellows_hound',
  name: 'Bellows Hound',
  roleTag: 'Pursuit Runner',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-ash-pick.webp',
  phase2Sprite: 'foe-ash-pick.webp',
  stats: { hp: 15, maxHp: 15, move: 4, speed: 10, evade: 20, atk: 7, attackRange: 1, baseHit: 84 },
  attackPattern: 'pack_rush',
  abilities: ['glaze_skid'],
  aiWeights: { lowHpWeight: 1.7, highGroundWeight: 0.7, gateRushWeight: 1.4, clayAvoidWeight: 1.4, coverSeekWeight: 0.3 },
  counterProfile: { canCounter: true, range: 1, damageMultiplier: 0.55, statusOnCounter: null },
  vulnerabilityNotes: 'High evade (20%) drops to 10% the instant it touches Wet Clay.',
  formationRole: 'First-turn interceptor hunting wounded units',
  phase2ThresholdRatio: 0.3,
  tacticalBrief: 'Speed-10 furnace hound bounding across open slate to finish wounded casters before healers act.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 1, 2);
    return res ? { ...res, highSpeedIntercept: true } : null;
  },
  onPhase2Threshold(foe) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.3) return { triggered: false };
    foe.phase2 = true;
    foe.move = (foe.move || 4) + 1;
    return { triggered: true, moveDelta: 1 };
  },
};

export const foe08GlazeBreaker = {
  id: 'glaze_breaker',
  name: 'Glaze-Breaker',
  roleTag: 'Wall Demolisher',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-kiln-crusher.webp',
  phase2Sprite: 'foe-kiln-crusher.webp',
  stats: { hp: 26, maxHp: 26, move: 2, speed: 4, evade: 6, atk: 10, attackRange: 1, baseHit: 85 },
  attackPattern: 'wall_shatter_strike',
  abilities: ['slag_breaker'],
  aiWeights: { lowHpWeight: 1.0, highGroundWeight: 0.7, gateRushWeight: 1.2, clayAvoidWeight: 0.6, coverSeekWeight: 0.5 },
  counterProfile: { canCounter: true, range: 1, damageMultiplier: 0.8, statusOnCounter: 'ward_cracked' },
  vulnerabilityNotes: 'Slow speed (4) allows ranged kiting or shove drops.',
  formationRole: 'Anti-Celadon siege breaker',
  phase2ThresholdRatio: 0.45,
  tacticalBrief: 'Armed with tempered demolition hammers that strip Glaze Guard and crack unsealed Celadon cover.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 0, 3);
    return res ? { ...res, stripsWard: true } : null;
  },
  onPhase2Threshold(foe, board) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.45) return { triggered: false };
    foe.phase2 = true;
    let broke = false;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const tile = board?.tiles?.[foe.row + dr]?.[foe.col + dc];
      if (tile && tile.terrain === 'celadon' && !tile.sealed) { tile.terrain = 'slate'; broke = true; break; }
    }
    return { triggered: true, crackedCeladon: broke };
  },
};

export const foe09CharCrossbow = {
  id: 'char_crossbow',
  name: 'Char-Crossbow',
  roleTag: 'Heavy Arbalest',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-cinder-marksman.webp',
  phase2Sprite: 'foe-cinder-marksman.webp',
  stats: { hp: 19, maxHp: 19, move: 2, speed: 6, evade: 10, atk: 10, attackRange: 4, baseHit: 85 },
  attackPattern: 'piercing_bolt',
  abilities: ['parapet_pin', 'prism_lance'],
  aiWeights: { lowHpWeight: 1.5, highGroundWeight: 1.9, gateRushWeight: 0.3, clayAvoidWeight: 1.1, coverSeekWeight: 1.5 },
  counterProfile: { canCounter: false, range: 0, damageMultiplier: 0, statusOnCounter: null },
  vulnerabilityNotes: 'No close counterattack; neutralize with Celadon cover lines or Shard-Slinger counterfire.',
  formationRole: 'Act II/III armored sniper',
  phase2ThresholdRatio: 0.4,
  tacticalBrief: 'Upgraded Crucible sniper firing heavy armor-piercing bolts down elevated vault lanes.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 5, 1);
    return res ? { ...res, prioritizesLowEvade: true } : null;
  },
  onPhase2Threshold(foe) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.4) return { triggered: false };
    foe.phase2 = true;
    foe.atk = (foe.atk || 10) + 2;
    return { triggered: true, atkDelta: 2 };
  },
};

export const foe10CrucibleGuard = {
  id: 'crucible_guard',
  name: 'Crucible Guard',
  roleTag: 'Armored Bastion',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-kiln-crusher.webp',
  phase2Sprite: 'foe-kiln-crusher.webp',
  stats: { hp: 30, maxHp: 30, move: 2, speed: 4, evade: 8, atk: 10, attackRange: 1, baseHit: 86 },
  attackPattern: 'bulwark_slam',
  abilities: ['bastion_lock', 'slag_breaker'],
  aiWeights: { lowHpWeight: 1.2, highGroundWeight: 0.8, gateRushWeight: 1.1, clayAvoidWeight: 0.6, coverSeekWeight: 1.2 },
  counterProfile: { canCounter: true, range: 1, damageMultiplier: 0.75, statusOnCounter: null },
  vulnerabilityNotes: '30 HP tank; bypass raw HP via Glaze Shatter chains or Fissure drops.',
  formationRole: 'Elite gatekeeper holding bridgeheads and boss flanks',
  phase2ThresholdRatio: 0.5,
  tacticalBrief: 'Towering crucible sentinel shielding boss flanks with annealed plate and heavy counter-swings.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 2, 3);
    return res ? { ...res, holdsChoke: true } : null;
  },
  onPhase2Threshold(foe) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.5) return { triggered: false };
    foe.phase2 = true;
    foe.glazeGuarded = true;
    return { triggered: true, gainedWard: true };
  },
};

export const foe11PyreBomber = {
  id: 'pyre_bomber',
  name: 'Pyre-Bomber',
  roleTag: 'Thermal Grenadier',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-torch-skirmisher.webp',
  phase2Sprite: 'foe-torch-skirmisher.webp',
  stats: { hp: 20, maxHp: 20, move: 3, speed: 7, evade: 12, atk: 10, attackRange: 3, baseHit: 83 },
  attackPattern: 'mortar_splash_arc',
  abilities: ['kiln_mortar', 'ember_cone'],
  aiWeights: { lowHpWeight: 1.3, highGroundWeight: 1.4, gateRushWeight: 0.6, clayAvoidWeight: 1.0, coverSeekWeight: 1.1 },
  counterProfile: { canCounter: false, range: 0, damageMultiplier: 0, statusOnCounter: null },
  vulnerabilityNotes: 'Splash lobs ignore cover, so prioritize assassinating or pushing it into fissures.',
  formationRole: 'Anti-cluster artillery threatening tight Guild formations',
  phase2ThresholdRatio: 0.4,
  tacticalBrief: 'Lobs volatile clay-pitch shells over Celadon walls to punish tightly grouped Guild units.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 1, 1);
    return res ? { ...res, targetsClusters: true } : null;
  },
  onPhase2Threshold(foe, board) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.4) return { triggered: false };
    foe.phase2 = true;
    const tile = board?.tiles?.[foe.row]?.[foe.col];
    if (tile && tile.terrain !== 'celadon' && !tile.sealed) tile.terrain = 'kiln';
    return { triggered: true, ignitedTile: true };
  },
};

export const foe12ShardReaver = {
  id: 'shard_reaver',
  name: 'Shard-Reaver',
  roleTag: 'Dual-Blade Striker',
  tier: 'raider',
  isBoss: false,
  sprite: 'foe-torch-skirmisher.webp',
  phase2Sprite: 'foe-torch-skirmisher.webp',
  stats: { hp: 22, maxHp: 22, move: 4, speed: 9, evade: 18, atk: 10, attackRange: 1, baseHit: 86 },
  attackPattern: 'twin_shard_rush',
  abilities: ['pike_thrust', 'parapet_pin'],
  aiWeights: { lowHpWeight: 1.6, highGroundWeight: 1.2, gateRushWeight: 1.1, clayAvoidWeight: 1.3, coverSeekWeight: 0.7 },
  counterProfile: { canCounter: true, range: 1, damageMultiplier: 0.7, statusOnCounter: 'bleed_shard' },
  vulnerabilityNotes: 'Lethal in Act III unless slowed by Wet Clay or intercepted by Glaze-Warden.',
  formationRole: 'Elite high-speed assassin',
  phase2ThresholdRatio: 0.4,
  tacticalBrief: 'Armored ceramic-blade duelist leaping across gaps to shred isolated backline Guild casters.',
  evaluateFoeTurnPriority(foe, board, guildUnits) {
    const res = selectLowestHpTarget(foe, board, guildUnits, 3, 2);
    return res ? { ...res, lethalAssassin: true } : null;
  },
  onPhase2Threshold(foe) {
    if (!foe || foe.phase2 || foe.hp > foe.maxHp * 0.4) return { triggered: false };
    foe.phase2 = true;
    foe.speed = (foe.speed || 9) + 2;
    foe.atk = (foe.atk || 10) + 1;
    return { triggered: true, speedDelta: 2, atkDelta: 1 };
  },
};

export const FOES_RAIDERS_CATALOG = [
  foe01AshPick,
  foe02TorchSkirmisher,
  foe03KilnCrusher,
  foe04CinderMarksman,
  foe05SootSapper,
  foe06SlagLancer,
  foe07BellowsHound,
  foe08GlazeBreaker,
  foe09CharCrossbow,
  foe10CrucibleGuard,
  foe11PyreBomber,
  foe12ShardReaver,
];
