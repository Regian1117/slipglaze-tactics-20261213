/**
 * Offensive Abilities Catalog (12 Combat & Shatter-Triggering Skills).
 * Preserves exact schema consumed by core combat resolution while supplying
 * rich per-skill metadata, elevation rules, and resolveAbilitySideEffects hooks.
 */

export function evaluateOffenseKillWindow(attacker, defender, tile, ability, campaign) {
  if (!attacker || !defender || !ability) return { lethalLikely: false, projectedDamage: 0, shatterActive: false };
  const base = ability.baseDamage || ability.power || 0;
  const shatter = defender.clayed ? (ability.shatterBonus || 0) + (campaign?.shatterBonus || 0) : 0;
  const elevMod = Math.max(0, (tile?.elevation || 0) * 2);
  const projectedDamage = base + shatter + elevMod;
  return {
    lethalLikely: projectedDamage >= defender.hp,
    projectedDamage,
    shatterActive: shatter > 0,
    summary: `${ability.name}: ${projectedDamage} projected DMG (${shatter > 0 ? 'SHATTER READY' : 'BASE'})`,
  };
}

function recordScorchDecal(state, col, row, kind = 'kiln_scorch') {
  if (!state?.decals) return 0;
  if (state.decals.some((d) => d.col === col && d.row === row && d.kind === kind)) return 0;
  state.decals.push({ col, row, kind, seed: ((col + 5) * 31337) ^ ((row + 3) * 1973) });
  if (state.decals.length > 48) state.decals.shift();
  return 1;
}

function resolveLineBeamEffects(board, attacker, targetTile, state, maxSteps = 3, bonusShatter = 6) {
  if (!board || !attacker || !targetTile) {
    return { wallsBaked: 0, sealedGates: [], shatterTargets: [], decalsAdded: 0 };
  }
  const dx = targetTile.col - attacker.col;
  const dy = targetTile.row - attacker.row;
  const dc = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) || 1 : 0;
  const dr = dc === 0 ? Math.sign(dy) || 1 : 0;

  let wallsBaked = 0;
  const sealedGates = [];
  const shatterTargets = [];
  let decalsAdded = 0;
  const units = state?.units || [];

  for (let step = 1; step <= maxSteps; step += 1) {
    const col = attacker.col + dc * step;
    const row = attacker.row + dr * step;
    const tile = board.tiles?.[row]?.[col];
    if (!tile) break;

    const occ = units.find((u) => u.hp > 0 && u.col === col && u.row === row);
    if (!occ && tile.terrain === 'clay') {
      tile.terrain = 'celadon';
      tile.baked = true;
      wallsBaked += 1;
      if (tile.gateId) {
        tile.sealed = true;
        sealedGates.push(tile.gateId);
        if (state?.campaign?.sealedGates) state.campaign.sealedGates[tile.gateId] = true;
      }
      decalsAdded += recordScorchDecal(state, col, row, 'kiln_scorch');
    } else if (occ && occ.faction !== attacker.faction) {
      if (occ.clayed) {
        shatterTargets.push({ unitId: occ.id, bonus: bonusShatter + (state?.campaign?.shatterBonus || 0) });
      }
    }
    if (tile.terrain === 'celadon' && !occ) break;
  }

  if (state?.stats) {
    state.stats.wallsBaked = (state.stats.wallsBaked || 0) + wallsBaked;
    state.stats.shatters = (state.stats.shatters || 0) + shatterTargets.length;
  }
  return { wallsBaked, sealedGates, shatterTargets, decalsAdded };
}

export const ability01KilnJet = {
  id: 'kiln_jet',
  name: 'Kiln Jet',
  tag: '3T',
  pattern: 'line3',
  range: 3,
  minRange: 1,
  baseHit: 85,
  power: 11,
  baseDamage: 11,
  shatterMultiplier: 1.55,
  shatterBonus: 6,
  appliesClay: false,
  bakesWall: true,
  vitrifies: true,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy_or_clay',
  cooldownTurns: 0,
  kilnHeatDelta: 2,
  audioCue: 'playKilnJet',
  shortDescription: 'Projects a 3-tile kiln ray that vitrifies Wet Clay into Celadon walls, seals gates, and detonates Clayed foes.',
  elevationRules: { highGroundHitBonus: 15, uphillPenalty: -5, piercesCover: false },
  synergyTags: ['beam', 'vitrify', 'shatter_detonator', 'gate_seal'],
  counterplayNote: 'Stops against existing unoccupied Celadon walls.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    return resolveLineBeamEffects(board, attacker, targetTile, state, 3, 6);
  },
};

export const ability04CrucibleShove = {
  id: 'crucible_shove',
  name: 'Crucible Shove',
  tag: 'SHOVE',
  pattern: 'diamond',
  range: 2,
  minRange: 1,
  baseHit: 89,
  power: 7,
  baseDamage: 7,
  shatterMultiplier: 1.15,
  shatterBonus: 0,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 1,
  shoves: true,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy',
  cooldownTurns: 0,
  kilnHeatDelta: 0,
  audioCue: 'playCrucibleShove',
  shortDescription: 'Drives target back 1 tile; triggers +6 Ledge Drop shock off terraces or +6 hazard burn into Vents/Fissures.',
  elevationRules: { highGroundHitBonus: 12, uphillPenalty: -4, piercesCover: false },
  synergyTags: ['knockback', 'ledge_drop', 'vent_shove', 'wall_slam'],
  counterplayNote: 'Blocked if destination tile is occupied by another unit.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!board || !attacker || !targetTile || !state?.units) return { shoved: false, bonusDamage: 0 };
    const target = state.units.find((u) => u.hp > 0 && u.col === targetTile.col && u.row === targetTile.row && u.faction !== attacker.faction);
    if (!target) return { shoved: false, bonusDamage: 0 };
    const dx = target.col - attacker.col;
    const dy = target.row - attacker.row;
    const dc = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
    const dr = dc === 0 ? Math.sign(dy) : 0;
    const destCol = target.col + dc;
    const destRow = target.row + dr;
    const destTile = board.tiles?.[destRow]?.[destCol];
    if (!destTile || destTile.terrain === 'celadon' || destTile.sealed) {
      return { shoved: false, wallSlammed: true, bonusDamage: 4 };
    }
    const occ = state.units.some((u) => u.hp > 0 && u.col === destCol && u.row === destRow);
    if (occ) return { shoved: false, bonusDamage: 0 };
    const drop = Math.max(0, (targetTile.elevation || 0) - (destTile.elevation || 0));
    const hazard = destTile.terrain === 'fissure' || destTile.terrain === 'kiln' ? 6 : 0;
    target.col = destCol;
    target.row = destRow;
    return { shoved: true, destCol, destRow, bonusDamage: (drop > 0 ? 6 : 0) + hazard };
  },
};

export const ability05PikeThrust = {
  id: 'pike_thrust',
  name: 'Kiln Pike',
  tag: '2T',
  pattern: 'diamond',
  range: 2,
  minRange: 1,
  baseHit: 88,
  power: 9,
  baseDamage: 9,
  shatterMultiplier: 1.35,
  shatterBonus: 4,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy',
  cooldownTurns: 0,
  kilnHeatDelta: 0,
  audioCue: 'playPikeStrike',
  shortDescription: 'Extended 2-tile polearm lunge that strikes safely across Wet Clay or parapet corners.',
  elevationRules: { highGroundHitBonus: 12, uphillPenalty: -3, piercesCover: false },
  synergyTags: ['reach_2', 'flank_strike', 'counter_safe'],
  counterplayNote: 'Does not trigger melee 1-range counterattacks when used at distance 2.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!board || !attacker || !targetTile) return { safeReachStrike: false };
    const dist = Math.abs(targetTile.col - attacker.col) + Math.abs(targetTile.row - attacker.row);
    const tile = board.tiles?.[targetTile.row]?.[targetTile.col];
    const decal = recordScorchDecal(state, targetTile.col, targetTile.row, 'mud_footprint');
    return { safeReachStrike: dist >= 2, struckFromElevation: (tile?.elevation || 0) < (board.tiles?.[attacker.row]?.[attacker.col]?.elevation || 0), decalsAdded: decal };
  },
};

export const ability06ShardVolley = {
  id: 'shard_volley',
  name: 'Shard Volley',
  tag: 'R4',
  pattern: 'diamond',
  range: 4,
  minRange: 2,
  baseHit: 84,
  power: 8,
  baseDamage: 8,
  shatterMultiplier: 1.45,
  shatterBonus: 5,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy',
  cooldownTurns: 0,
  kilnHeatDelta: 0,
  audioCue: 'playShardVolley',
  shortDescription: 'Long-range 4-tile porcelain bolt volley that fractures Clayed armor and gains +15% accuracy from L2 perches.',
  elevationRules: { highGroundHitBonus: 18, uphillPenalty: -10, piercesCover: false },
  synergyTags: ['ranged', 'high_ground', 'shatter_finisher'],
  counterplayNote: 'Penalized by Celadon Cover and Ash Drift unless fired from L2 height.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!state || !targetTile) return { shardScatter: false };
    const decalsAdded = recordScorchDecal(state, targetTile.col, targetTile.row, 'ceramic_shards');
    const atkElev = board?.tiles?.[attacker?.row]?.[attacker?.col]?.elevation || 0;
    return { shardScatter: true, highPerchShot: atkElev >= 2, decalsAdded };
  },
};

export const ability09EmberCone = {
  id: 'ember_cone',
  name: 'Ember Cone',
  tag: 'BURN',
  pattern: 'diamond',
  range: 2,
  minRange: 1,
  baseHit: 86,
  power: 9,
  baseDamage: 9,
  shatterMultiplier: 1.45,
  shatterBonus: 5,
  appliesClay: false,
  bakesWall: true,
  vitrifies: true,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy_or_clay',
  cooldownTurns: 1,
  kilnHeatDelta: 2,
  audioCue: 'playKilnJet',
  shortDescription: 'Wide thermal blast that scorches close foes, clears Ash Drifts, and bakes targeted Wet Clay.',
  elevationRules: { highGroundHitBonus: 10, uphillPenalty: -4, piercesCover: true },
  synergyTags: ['clears_ash', 'vitrify', 'close_aoe'],
  counterplayNote: 'Short 2-tile range exposes caster unless shielded.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!board || !targetTile) return { clearedAsh: false, bakedClay: false };
    const tile = board.tiles?.[targetTile.row]?.[targetTile.col];
    let clearedAsh = false;
    let bakedClay = false;
    if (tile?.terrain === 'ash_drift') {
      tile.terrain = 'slate';
      clearedAsh = true;
    } else if (tile?.terrain === 'clay' && !state?.units?.some((u) => u.hp > 0 && u.col === targetTile.col && u.row === targetTile.row)) {
      tile.terrain = 'celadon';
      tile.baked = true;
      bakedClay = true;
    }
    const decalsAdded = recordScorchDecal(state, targetTile.col, targetTile.row, 'kiln_scorch');
    return { clearedAsh, bakedClay, decalsAdded };
  },
};

export const ability12ShatterNova = {
  id: 'shatter_nova',
  name: 'Shatter Nova',
  tag: 'NOVA',
  pattern: 'diamond',
  range: 2,
  minRange: 1,
  baseHit: 85,
  power: 10,
  baseDamage: 10,
  shatterMultiplier: 1.75,
  shatterBonus: 8,
  appliesClay: false,
  bakesWall: true,
  vitrifies: true,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy',
  cooldownTurns: 2,
  kilnHeatDelta: 3,
  audioCue: 'playShatterBurst',
  shortDescription: 'High-heat detonation dealing +8 Shatter damage and sparking splash across adjacent Clayed enemies.',
  elevationRules: { highGroundHitBonus: 10, uphillPenalty: -2, piercesCover: true },
  synergyTags: ['shatter_detonator', 'splash_chain', 'nova'],
  counterplayNote: 'Requires Wet Clay setup for maximum +8 Shatter burst.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!state?.units || !targetTile) return { splashCount: 0 };
    let splashCount = 0;
    for (const u of state.units) {
      if (u.hp <= 0 || u.faction === attacker?.faction) continue;
      const d = Math.abs(u.col - targetTile.col) + Math.abs(u.row - targetTile.row);
      if (d === 1 && u.clayed) {
        u.hp = Math.max(0, u.hp - 6);
        u.clayed = false;
        splashCount += 1;
        recordScorchDecal(state, u.col, u.row, 'ceramic_shards');
      }
    }
    if (state.stats) state.stats.shatters = (state.stats.shatters || 0) + splashCount;
    return { splashCount };
  },
};

export const ability13FissureDrop = {
  id: 'fissure_drop',
  name: 'Fissure Drop',
  tag: 'DROP',
  pattern: 'diamond',
  range: 2,
  minRange: 1,
  baseHit: 88,
  power: 8,
  baseDamage: 8,
  shatterMultiplier: 1.25,
  shatterBonus: 0,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 1,
  shoves: true,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy',
  cooldownTurns: 1,
  kilnHeatDelta: 1,
  audioCue: 'playCrucibleShove',
  shortDescription: 'Overhead halberd hook that slams foes backward and cracks weak slate into a live hazard.',
  elevationRules: { highGroundHitBonus: 14, uphillPenalty: -5, piercesCover: false },
  synergyTags: ['knockback', 'ledge_drop', 'fissure_maker'],
  counterplayNote: 'Less effective against Celadon-braced sentinels.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const res = ability04CrucibleShove.resolveAbilitySideEffects(board, attacker, targetTile, state);
    const tile = board?.tiles?.[targetTile?.row]?.[targetTile?.col];
    if (tile && tile.terrain === 'slate' && (tile.elevation || 0) === 0) {
      recordScorchDecal(state, targetTile.col, targetTile.row, 'molten_fissure');
    }
    return { ...res, crackedFooting: true };
  },
};

export const ability15PrismLance = {
  id: 'prism_lance',
  name: 'Prism Lance',
  tag: '3T',
  pattern: 'line3',
  range: 3,
  minRange: 1,
  baseHit: 87,
  power: 10,
  baseDamage: 10,
  shatterMultiplier: 1.5,
  shatterBonus: 5,
  appliesClay: false,
  bakesWall: true,
  vitrifies: true,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy_or_clay',
  cooldownTurns: 1,
  kilnHeatDelta: 2,
  audioCue: 'playKilnJet',
  shortDescription: 'Focused crystalline thermal lance that pierces light cover and vitrifies linear clay trenches.',
  elevationRules: { highGroundHitBonus: 16, uphillPenalty: -2, piercesCover: true },
  synergyTags: ['beam', 'cover_pierce', 'vitrify'],
  counterplayNote: 'Requires straight cardinal firing lane.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    return resolveLineBeamEffects(board, attacker, targetTile, state, 3, 5);
  },
};

export const ability17SlagBreaker = {
  id: 'slag_breaker',
  name: 'Slag Breaker',
  tag: 'CRUSH',
  pattern: 'diamond',
  range: 1,
  minRange: 1,
  baseHit: 86,
  power: 12,
  baseDamage: 12,
  shatterMultiplier: 1.5,
  shatterBonus: 6,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy',
  cooldownTurns: 0,
  kilnHeatDelta: 1,
  audioCue: 'playPikeStrike',
  shortDescription: 'Crushing close-quarters maul strike built to crack Glaze-Guarded bosses and heavy Crucible Guards.',
  elevationRules: { highGroundHitBonus: 8, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['armor_break', 'melee_heavy', 'boss_buster'],
  counterplayNote: 'Range 1 forces engagement inside enemy counter radius.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const target = state?.units?.find((u) => u.hp > 0 && u.col === targetTile?.col && u.row === targetTile?.row && u.faction !== attacker?.faction);
    if (target && target.glazeGuarded) {
      target.glazeGuarded = false;
      return { strippedGuard: true };
    }
    return { strippedGuard: false };
  },
};

export const ability18ThermalSurge = {
  id: 'thermal_surge',
  name: 'Thermal Surge',
  tag: 'SURGE',
  pattern: 'line3',
  range: 3,
  minRange: 1,
  baseHit: 85,
  power: 9,
  baseDamage: 9,
  shatterMultiplier: 1.7,
  shatterBonus: 7,
  appliesClay: false,
  bakesWall: true,
  vitrifies: true,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy_or_clay',
  cooldownTurns: 1,
  kilnHeatDelta: 3,
  audioCue: 'playShatterBurst',
  shortDescription: 'Overcharged 3-tile plasma line that bakes clay walls and inflicts +7 Shatter bonus on glazed targets.',
  elevationRules: { highGroundHitBonus: 15, uphillPenalty: -3, piercesCover: false },
  synergyTags: ['beam', 'shatter_detonator', 'vitrify'],
  counterplayNote: 'High heat buildup; pair with Kiln-Mender triage.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    return resolveLineBeamEffects(board, attacker, targetTile, state, 3, 7);
  },
};

export const ability20ParapetPin = {
  id: 'parapet_pin',
  name: 'Parapet Pin',
  tag: 'PIN',
  pattern: 'diamond',
  range: 4,
  minRange: 2,
  baseHit: 86,
  power: 9,
  baseDamage: 9,
  shatterMultiplier: 1.35,
  shatterBonus: 4,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy',
  cooldownTurns: 1,
  kilnHeatDelta: 0,
  audioCue: 'playShardVolley',
  shortDescription: 'Heavy barbed bolt that pins elevated marksmen in place and strips 10% evade.',
  elevationRules: { highGroundHitBonus: 16, uphillPenalty: -6, piercesCover: false },
  synergyTags: ['ranged', 'pinning', 'anti_sniper'],
  counterplayNote: 'Blocked by intervening Celadon pillars.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const target = state?.units?.find((u) => u.hp > 0 && u.col === targetTile?.col && u.row === targetTile?.row && u.faction !== attacker?.faction);
    if (target) {
      target.evade = Math.max(0, (target.evade || 10) - 10);
      return { pinnedTargetId: target.id, evadeReducedBy: 10 };
    }
    return { pinnedTargetId: null, evadeReducedBy: 0 };
  },
};

export const ability21KilnMortar = {
  id: 'kiln_mortar',
  name: 'Kiln Mortar',
  tag: 'LOB',
  pattern: 'diamond',
  range: 4,
  minRange: 2,
  baseHit: 82,
  power: 10,
  baseDamage: 10,
  shatterMultiplier: 1.6,
  shatterBonus: 6,
  appliesClay: false,
  bakesWall: true,
  vitrifies: true,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy_or_clay',
  cooldownTurns: 2,
  kilnHeatDelta: 2,
  audioCue: 'playShatterBurst',
  shortDescription: 'High-arcing crucible shell lobbed over Celadon walls to bake remote clay and shatter entrenched squads.',
  elevationRules: { highGroundHitBonus: 12, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['indirect_arc', 'cover_pierce', 'vitrify'],
  counterplayNote: 'Lower base accuracy (82%) rewards high-ground or Clayed targets.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!board || !targetTile) return { baked: false, decalsAdded: 0 };
    const tile = board.tiles?.[targetTile.row]?.[targetTile.col];
    let baked = false;
    if (tile && tile.terrain === 'clay' && !state?.units?.some((u) => u.hp > 0 && u.col === targetTile.col && u.row === targetTile.row)) {
      tile.terrain = 'celadon';
      tile.baked = true;
      baked = true;
      if (state?.stats) state.stats.wallsBaked = (state.stats.wallsBaked || 0) + 1;
    }
    const decalsAdded = recordScorchDecal(state, targetTile.col, targetTile.row, 'kiln_scorch');
    return { baked, decalsAdded };
  },
};

export const ABILITIES_OFFENSE_CATALOG = [
  ability01KilnJet,
  ability04CrucibleShove,
  ability05PikeThrust,
  ability06ShardVolley,
  ability09EmberCone,
  ability12ShatterNova,
  ability13FissureDrop,
  ability15PrismLance,
  ability17SlagBreaker,
  ability18ThermalSurge,
  ability20ParapetPin,
  ability21KilnMortar,
];
