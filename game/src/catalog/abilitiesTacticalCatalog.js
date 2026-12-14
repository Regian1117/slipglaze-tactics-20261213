/**
 * Terrain & Support Abilities Catalog (12 Slip, Guard, Mend, Pull, Seal Skills).
 * Provides board-shaping, healing, ward projection, and tactical displacement
 * hooks cleanly aligned with core combat expectations.
 */

export function evaluateTacticalAbilityValue(state, caster, targetTile, ability) {
  if (!state || !caster || !targetTile || !ability) return { tacticalScore: 0, roleHint: 'none' };
  let tacticalScore = 10;
  if (ability.appliesClay && targetTile.terrain === 'slate') tacticalScore += 35;
  if (ability.grantsGuard) tacticalScore += 30;
  if (ability.heals > 0) {
    const injuredAlly = (state.units || []).find((u) => u.hp > 0 && u.faction === caster.faction && u.hp < u.maxHp);
    tacticalScore += injuredAlly ? 45 : 5;
  }
  if (ability.vitrifies && targetTile.terrain === 'clay') tacticalScore += 40;
  return {
    tacticalScore,
    roleHint: ability.appliesClay ? 'setup_clay' : ability.heals > 0 ? 'sustain' : 'fortify',
  };
}

function addTacticalDecal(state, col, row, kind) {
  if (!state?.decals) return 0;
  if (state.decals.some((d) => d.col === col && d.row === row && d.kind === kind)) return 0;
  state.decals.push({ col, row, kind, seed: ((col + 9) * 2654435761) ^ ((row + 3) * 1597334677) });
  if (state.decals.length > 48) state.decals.shift();
  return 1;
}

export const ability02SlipCast = {
  id: 'slip_cast',
  name: 'Slip Splash',
  tag: 'CLAY',
  pattern: 'diamond',
  range: 3,
  minRange: 1,
  baseHit: 92,
  power: 4,
  baseDamage: 4,
  shatterMultiplier: 1.0,
  shatterBonus: 0,
  appliesClay: true,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'tile',
  cooldownTurns: 0,
  kilnHeatDelta: -1,
  audioCue: 'playSlipCast',
  shortDescription: 'Hurls wet terracotta slip onto a tile, creating Wet Clay terrain and coating enemies for +6 Shatter damage.',
  elevationRules: { highGroundHitBonus: 10, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['clay_primer', 'wall_seed', 'evade_debuff'],
  counterplayNote: 'Cannot convert already baked Celadon walls back to clay.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const tile = board?.tiles?.[targetTile?.row]?.[targetTile?.col];
    if (!tile || tile.terrain === 'celadon' || tile.sealed) return { clayApplied: false, coatedUnitId: null };
    tile.terrain = 'clay';
    if (state) state.boardVersion = (state.boardVersion || 0) + 1;
    addTacticalDecal(state, targetTile.col, targetTile.row, 'slip_puddle');
    const occ = state?.units?.find((u) => u.hp > 0 && u.col === targetTile.col && u.row === targetTile.row);
    if (occ) occ.clayed = true;
    return { clayApplied: true, coatedUnitId: occ?.id || null };
  },
};

export const ability03GlazeGuard = {
  id: 'glaze_guard',
  name: 'Glaze Guard',
  tag: 'WARD',
  pattern: 'self_ally',
  range: 1,
  minRange: 0,
  baseHit: 100,
  power: 0,
  baseDamage: 0,
  shatterMultiplier: 1.0,
  shatterBonus: 0,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: true,
  heals: 0,
  targetType: 'ally',
  cooldownTurns: 0,
  kilnHeatDelta: 0,
  audioCue: 'playWardCast',
  shortDescription: 'Coats self or adjacent ally in tempered porcelain ward (-25% incoming hit and reduced splash shock).',
  elevationRules: { highGroundHitBonus: 0, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['ward', 'frontline_tank', 'cover_stack'],
  counterplayNote: 'Slag Breaker strikes can crack an active Glaze Guard.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const ally = state?.units?.find((u) => u.hp > 0 && u.col === targetTile?.col && u.row === targetTile?.row && u.faction === attacker?.faction) || attacker;
    if (!ally) return { guardedUnitId: null };
    ally.glazeGuarded = true;
    return { guardedUnitId: ally.id };
  },
};

export const ability07MendGlaze = {
  id: 'mend_glaze',
  name: 'Mend Glaze',
  tag: '+6HP',
  pattern: 'self_ally',
  range: 3,
  minRange: 0,
  baseHit: 100,
  power: 0,
  baseDamage: 0,
  shatterMultiplier: 1.0,
  shatterBonus: 0,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 6,
  targetType: 'ally',
  cooldownTurns: 0,
  kilnHeatDelta: 0,
  audioCue: 'playWardCast',
  shortDescription: 'Fuses hairline ceramic fractures on an ally within 3 tiles, restoring 6 HP and washing off Wet Clay.',
  elevationRules: { highGroundHitBonus: 0, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['heal', 'cleanse_clay', 'sustain'],
  counterplayNote: 'Cannot heal beyond unit maxHp.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const ally = state?.units?.find((u) => u.hp > 0 && u.col === targetTile?.col && u.row === targetTile?.row && u.faction === attacker?.faction) || attacker;
    if (!ally) return { healed: 0, cleansedClay: false };
    const before = ally.hp;
    ally.hp = Math.min(ally.maxHp, ally.hp + 6);
    const cleansedClay = Boolean(ally.clayed);
    ally.clayed = false;
    return { healed: ally.hp - before, cleansedClay };
  },
};

export const ability08CeladonAegis = {
  id: 'celadon_aegis',
  name: 'Celadon Aegis',
  tag: 'WARD',
  pattern: 'self_ally',
  range: 2,
  minRange: 0,
  baseHit: 100,
  power: 0,
  baseDamage: 0,
  shatterMultiplier: 1.0,
  shatterBonus: 0,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: true,
  heals: 3,
  targetType: 'ally',
  cooldownTurns: 1,
  kilnHeatDelta: 0,
  audioCue: 'playWardCast',
  shortDescription: 'Projects tempered Celadon armor onto an ally within 2 tiles, healing 3 HP and granting Glaze Guard.',
  elevationRules: { highGroundHitBonus: 0, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['ward', 'heal', 'bastion'],
  counterplayNote: '1-turn cooldown between casts.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const ally = state?.units?.find((u) => u.hp > 0 && u.col === targetTile?.col && u.row === targetTile?.row && u.faction === attacker?.faction) || attacker;
    if (!ally) return { healed: 0, guarded: false };
    const before = ally.hp;
    ally.hp = Math.min(ally.maxHp, ally.hp + 3);
    ally.glazeGuarded = true;
    return { healed: ally.hp - before, guarded: true };
  },
};

export const ability10KilnOverwatch = {
  id: 'kiln_overwatch',
  name: 'Kiln Overwatch',
  tag: 'WATCH',
  pattern: 'diamond',
  range: 3,
  minRange: 1,
  baseHit: 90,
  power: 7,
  baseDamage: 7,
  shatterMultiplier: 1.35,
  shatterBonus: 3,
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
  shortDescription: 'Marks a 3-tile firing lane with reactive crossfire, punishing raiders stepping out of cover.',
  elevationRules: { highGroundHitBonus: 14, uphillPenalty: -4, piercesCover: false },
  synergyTags: ['overwatch', 'area_denial', 'flank_check'],
  counterplayNote: 'Ash Drift reduces reactive accuracy unless cleared first.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!attacker || !targetTile) return { overwatchActive: false };
    attacker.overwatchTarget = { col: targetTile.col, row: targetTile.row };
    addTacticalDecal(state, targetTile.col, targetTile.row, 'kiln_scorch');
    return { overwatchActive: true, watchedCol: targetTile.col, watchedRow: targetTile.row };
  },
};

export const ability11TerracottaSnare = {
  id: 'terracotta_snare',
  name: 'Terracotta Snare',
  tag: 'SNARE',
  pattern: 'diamond',
  range: 3,
  minRange: 1,
  baseHit: 94,
  power: 5,
  baseDamage: 5,
  shatterMultiplier: 1.1,
  shatterBonus: 0,
  appliesClay: true,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'tile',
  cooldownTurns: 1,
  kilnHeatDelta: -1,
  audioCue: 'playSlipCast',
  shortDescription: 'Floods a tile with thick binding slip that deals 5 impact damage, coats target, and strips 10% evade.',
  elevationRules: { highGroundHitBonus: 8, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['snare', 'clay_primer', 'anti_flank'],
  counterplayNote: 'Only affects passable non-Celadon tiles.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const tile = board?.tiles?.[targetTile?.row]?.[targetTile?.col];
    if (!tile || tile.terrain === 'celadon' || tile.sealed) return { snared: false };
    tile.terrain = 'clay';
    const occ = state?.units?.find((u) => u.hp > 0 && u.col === targetTile.col && u.row === targetTile.row);
    if (occ) {
      occ.clayed = true;
      occ.evade = Math.max(0, (occ.evade || 10) - 10);
    }
    addTacticalDecal(state, targetTile.col, targetTile.row, 'slip_puddle');
    return { snared: true, targetId: occ?.id || null };
  },
};

export const ability14VentDraftPull = {
  id: 'vent_draft_pull',
  name: 'Vent Draft Pull',
  tag: 'VENT',
  pattern: 'diamond',
  range: 3,
  minRange: 1,
  baseHit: 87,
  power: 6,
  baseDamage: 6,
  shatterMultiplier: 1.35,
  shatterBonus: 4,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: -1,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'enemy',
  cooldownTurns: 1,
  kilnHeatDelta: 1,
  audioCue: 'playKilnJet',
  shortDescription: 'Creates a vacuum updraft dragging a distant raider 1 tile closer into Kiln Vent or Clay trap zones.',
  elevationRules: { highGroundHitBonus: 10, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['pull', 'combo_setup', 'vent_trap'],
  counterplayNote: 'Blocked if intermediate tile toward caster is occupied or Celadon.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!board || !attacker || !targetTile || !state?.units) return { pulled: false };
    const target = state.units.find((u) => u.hp > 0 && u.col === targetTile.col && u.row === targetTile.row && u.faction !== attacker.faction);
    if (!target) return { pulled: false };
    const dc = Math.sign(attacker.col - target.col);
    const dr = Math.abs(attacker.col - target.col) >= Math.abs(attacker.row - target.row) ? 0 : Math.sign(attacker.row - target.row);
    const stepCol = target.col + (dc !== 0 && dr === 0 ? dc : 0);
    const stepRow = target.row + (dr !== 0 ? dr : 0);
    const dest = board.tiles?.[stepRow]?.[stepCol];
    if (!dest || dest.terrain === 'celadon' || dest.sealed) return { pulled: false };
    if (state.units.some((u) => u.hp > 0 && u.col === stepCol && u.row === stepRow)) return { pulled: false };
    target.col = stepCol;
    target.row = stepRow;
    if (dest.terrain === 'clay') target.clayed = true;
    return { pulled: true, destCol: stepCol, destRow: stepRow };
  },
};

export const ability16CinderMist = {
  id: 'cinder_mist',
  name: 'Cinder Mist',
  tag: 'MIST',
  pattern: 'diamond',
  range: 3,
  minRange: 1,
  baseHit: 92,
  power: 4,
  baseDamage: 4,
  shatterMultiplier: 1.2,
  shatterBonus: 2,
  appliesClay: true,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'tile',
  cooldownTurns: 1,
  kilnHeatDelta: 0,
  audioCue: 'playSlipCast',
  shortDescription: 'Blankets a tile in damp ash-slurry, creating concealment cover for allies or priming Wet Clay on raiders.',
  elevationRules: { highGroundHitBonus: 8, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['concealment', 'clay_primer', 'anti_sniper'],
  counterplayNote: 'Dispersed by enemy thermal cone blasts.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const tile = board?.tiles?.[targetTile?.row]?.[targetTile?.col];
    if (!tile || tile.terrain === 'celadon' || tile.sealed) return { mistPlaced: false };
    const occ = state?.units?.find((u) => u.hp > 0 && u.col === targetTile.col && u.row === targetTile.row);
    if (occ && occ.faction === attacker?.faction) {
      tile.terrain = 'ash_drift';
      return { mistPlaced: true, mode: 'conceal_ally' };
    }
    tile.terrain = 'clay';
    if (occ) occ.clayed = true;
    addTacticalDecal(state, targetTile.col, targetTile.row, 'slip_puddle');
    return { mistPlaced: true, mode: 'clay_prime' };
  },
};

export const ability19GlazeSkid = {
  id: 'glaze_skid',
  name: 'Glaze Skid',
  tag: 'SLIP',
  pattern: 'diamond',
  range: 2,
  minRange: 1,
  baseHit: 90,
  power: 6,
  baseDamage: 6,
  shatterMultiplier: 1.25,
  shatterBonus: 2,
  appliesClay: true,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 0,
  targetType: 'tile',
  cooldownTurns: 0,
  kilnHeatDelta: -1,
  audioCue: 'playSlipCast',
  shortDescription: 'Slicks close courtyard tiles with Wet Clay to strip raider balance and set up instant Pike-Turner shoves.',
  elevationRules: { highGroundHitBonus: 6, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['slip', 'evade_strip', 'shove_setup'],
  counterplayNote: 'Short 2-tile range keeps Slip-Caster near melee threats.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    return ability02SlipCast.resolveAbilitySideEffects(board, attacker, targetTile, state);
  },
};

export const ability22FlueSiphon = {
  id: 'flue_siphon',
  name: 'Flue Siphon',
  tag: '+5HP',
  pattern: 'self_ally',
  range: 3,
  minRange: 0,
  baseHit: 95,
  power: 5,
  baseDamage: 5,
  shatterMultiplier: 1.0,
  shatterBonus: 0,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: false,
  heals: 5,
  targetType: 'ally',
  cooldownTurns: 1,
  kilnHeatDelta: -1,
  audioCue: 'playWardCast',
  shortDescription: 'Draws residual thermal energy from nearby Vents or Fissures to restore 5 HP to a Guild unit.',
  elevationRules: { highGroundHitBonus: 0, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['heal', 'vent_synergy', 'sustain'],
  counterplayNote: 'Strongest when caster stands within 2 tiles of an active Kiln Vent.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const ally = state?.units?.find((u) => u.hp > 0 && u.col === targetTile?.col && u.row === targetTile?.row && u.faction === attacker?.faction) || attacker;
    if (!ally) return { healed: 0, ventBoosted: false };
    const nearVent = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => {
      const t = board?.tiles?.[attacker?.row + dr]?.[attacker?.col + dc];
      return t && (t.terrain === 'kiln' || t.terrain === 'fissure');
    });
    const healAmt = nearVent ? 7 : 5;
    const before = ally.hp;
    ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
    return { healed: ally.hp - before, ventBoosted: nearVent };
  },
};

export const ability23BastionLock = {
  id: 'bastion_lock',
  name: 'Bastion Lock',
  tag: 'LOCK',
  pattern: 'self_ally',
  range: 1,
  minRange: 0,
  baseHit: 100,
  power: 0,
  baseDamage: 0,
  shatterMultiplier: 1.0,
  shatterBonus: 0,
  appliesClay: false,
  bakesWall: false,
  vitrifies: false,
  shoveSteps: 0,
  shoves: false,
  grantsGuard: true,
  heals: 0,
  targetType: 'ally',
  cooldownTurns: 1,
  kilnHeatDelta: 0,
  audioCue: 'playGateGong',
  shortDescription: 'Anchors shieldbearer and adjacent ally in locked Celadon stance, granting Glaze Guard and knockback resistance.',
  elevationRules: { highGroundHitBonus: 0, uphillPenalty: 0, piercesCover: true },
  synergyTags: ['ward', 'anti_shove', 'boss_tank'],
  counterplayNote: 'Does not protect against direct magma fissure damage beneath feet.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    const target = state?.units?.find((u) => u.hp > 0 && u.col === targetTile?.col && u.row === targetTile?.row && u.faction === attacker?.faction) || attacker;
    if (!target) return { lockedIds: [] };
    target.glazeGuarded = true;
    target.shoveImmune = true;
    return { lockedIds: [target.id] };
  },
};

export const ability24CrucibleSeal = {
  id: 'crucible_seal',
  name: 'Crucible Seal',
  tag: 'SEAL',
  pattern: 'line3',
  range: 3,
  minRange: 1,
  baseHit: 88,
  power: 11,
  baseDamage: 11,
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
  audioCue: 'playGateGong',
  shortDescription: 'Grand vitrification ray prioritizing Gate Arches and Wet Clay barriers while shattering targets in its path.',
  elevationRules: { highGroundHitBonus: 15, uphillPenalty: -2, piercesCover: false },
  synergyTags: ['gate_seal', 'beam', 'vitrify', 'endgame'],
  counterplayNote: '2-turn cooldown; reserve for Gate sealing or multi-tile Shatter chains.',
  resolveAbilitySideEffects(board, attacker, targetTile, state) {
    if (!board || !attacker || !targetTile) return { sealedGates: [], wallsBaked: 0 };
    const dx = targetTile.col - attacker.col;
    const dy = targetTile.row - attacker.row;
    const dc = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) || 1 : 0;
    const dr = dc === 0 ? Math.sign(dy) || 1 : 0;
    let wallsBaked = 0;
    const sealedGates = [];
    for (let step = 1; step <= 3; step += 1) {
      const col = attacker.col + dc * step;
      const row = attacker.row + dr * step;
      const tile = board.tiles?.[row]?.[col];
      if (!tile) break;
      const occ = state?.units?.some((u) => u.hp > 0 && u.col === col && u.row === row);
      if (!occ && (tile.terrain === 'clay' || tile.gateId)) {
        tile.terrain = 'celadon';
        tile.baked = true;
        wallsBaked += 1;
        if (tile.gateId) {
          tile.sealed = true;
          sealedGates.push(tile.gateId);
          if (state?.campaign?.sealedGates) state.campaign.sealedGates[tile.gateId] = true;
        }
        addTacticalDecal(state, col, row, 'kiln_scorch');
      }
    }
    if (state?.stats) state.stats.wallsBaked = (state.stats.wallsBaked || 0) + wallsBaked;
    return { sealedGates, wallsBaked };
  },
};

export const ABILITIES_TACTICAL_CATALOG = [
  ability02SlipCast,
  ability03GlazeGuard,
  ability07MendGlaze,
  ability08CeladonAegis,
  ability10KilnOverwatch,
  ability11TerracottaSnare,
  ability14VentDraftPull,
  ability16CinderMist,
  ability19GlazeSkid,
  ability22FlueSiphon,
  ability23BastionLock,
  ability24CrucibleSeal,
];
