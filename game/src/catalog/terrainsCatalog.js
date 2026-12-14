/**
 * Ceramic & Kiln Terrains Catalog (10 Tactical Board Surfaces).
 * Defines movement costs, climb penalties, cover/dodge modifiers,
 * vitrification outcomes, hazard damage, and evaluateTerrainInteraction hooks.
 */

export function evaluateBoardTerrainSummary(board) {
  if (!board?.tiles) return { counts: {}, totalVitrifiable: 0, totalHazards: 0 };
  const counts = {};
  let totalVitrifiable = 0;
  let totalHazards = 0;
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const key = board.tiles[r]?.[c]?.terrain || 'slate';
      counts[key] = (counts[key] || 0) + 1;
      if (key === 'clay' || key === 'ash_drift') totalVitrifiable += 1;
      if (key === 'kiln' || key === 'fissure' || key === 'slag_pit') totalHazards += 1;
    }
  }
  return { counts, totalVitrifiable, totalHazards };
}

export const terrain01SlateTerrace = {
  key: 'slate',
  id: 'slate',
  name: 'Slate Terrace',
  category: 'stone',
  passable: true,
  blocksLos: false,
  paletteHints: { topHex: '#465269', rimHex: '#ffe09e', accentHex: '#72809c', textureKey: 'tile-slate.webp' },
  moveCost: 1,
  climbDifficulty: 1,
  coverDelta: 0,
  dodgeModifier: 0,
  hazardDamagePerTurn: 0,
  vitrificationOutcome: 'unchanged',
  statusInteractions: ['neutral_footing', 'supports_elevation_bonus'],
  biomePrevalence: ['terrace', 'crucible_vaults', 'grand_kiln'],
  tacticalSummary: 'Reliable kilnstone footing whose stepped elevations grant accuracy and downward Crucible Shove reach.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const elev = tile?.elevation || 0;
    const hitMod = elev >= 2 ? 15 : elev === 1 ? 8 : 0;
    const dmgMod = ability?.id === 'shard_volley' && elev >= 2 ? 3 : 0;
    return {
      terrainKey: 'slate',
      hitMod,
      dmgMod,
      dodgeMod: elev >= 1 ? 4 : 0,
      hazardDamage: 0,
      applyStatus: null,
      nextTerrain: 'slate',
      note: elev > 0 ? `Stable L${elev} Slate Terrace grants elevated footing` : 'Level Slate Terrace',
    };
  },
};

export const terrain02WetClay = {
  key: 'clay',
  id: 'clay',
  name: 'Wet Clay',
  category: 'ceramic_fluid',
  passable: true,
  blocksLos: false,
  paletteHints: { topHex: '#a65731', rimHex: '#ffce66', accentHex: '#d97b38', textureKey: 'tile-clay.webp' },
  moveCost: 2,
  climbDifficulty: 2,
  coverDelta: -10,
  dodgeModifier: -10,
  hazardDamagePerTurn: 0,
  vitrificationOutcome: 'celadon',
  statusInteractions: ['applies_clayed', 'primes_shatter_plus6', 'bakes_to_celadon_on_jet'],
  biomePrevalence: ['terrace', 'crucible_vaults'],
  tacticalSummary: 'Costs 2 Move and coats units in Wet Clay; empty Wet Clay bakes into a Celadon Wall when struck by Kiln Jet or Kiln Surge.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const isFire = Boolean(ability?.vitrifies || ability?.id === 'kiln_jet');
    const occupied = Boolean(unit && unit.hp > 0);
    if (isFire && !occupied) {
      return {
        terrainKey: 'clay',
        hitMod: 0,
        dmgMod: 0,
        dodgeMod: 0,
        hazardDamage: 0,
        applyStatus: null,
        nextTerrain: 'celadon',
        note: 'Empty Wet Clay vitrifies instantly into a solid Celadon Wall',
      };
    }
    return {
      terrainKey: 'clay',
      hitMod: isFire && occupied ? 10 : 0,
      dmgMod: isFire && occupied ? 6 : 0,
      dodgeMod: -10,
      hazardDamage: 0,
      applyStatus: occupied ? 'clayed' : null,
      nextTerrain: 'clay',
      note: occupied ? 'Wet Clay coats boots (-10% Dodge, primes +6 Shatter)' : 'Wet Clay trench slows movement',
    };
  },
};

export const terrain03CeladonWall = {
  key: 'celadon',
  id: 'celadon',
  name: 'Celadon Wall',
  category: 'barrier',
  passable: false,
  blocksLos: true,
  paletteHints: { topHex: '#3ba69b', rimHex: '#a8fff5', accentHex: '#23716a', textureKey: 'tile-celadon.webp' },
  moveCost: 99,
  climbDifficulty: 99,
  coverDelta: 25,
  dodgeModifier: 25,
  hazardDamagePerTurn: 0,
  vitrificationOutcome: 'reinforced_celadon',
  statusInteractions: ['blocks_movement', 'blocks_jet_rays', 'grants_directional_cover_25'],
  biomePrevalence: ['terrace', 'crucible_vaults', 'grand_kiln'],
  tacticalSummary: 'Impassable glazed ceramic monolith forged from baked Wet Clay; blocks beams and provides directional cover.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const isShove = Boolean(ability?.shoves || ability?.id === 'crucible_shove');
    return {
      terrainKey: 'celadon',
      hitMod: -25,
      dmgMod: isShove ? 4 : 0,
      dodgeMod: 25,
      hazardDamage: 0,
      applyStatus: null,
      nextTerrain: 'celadon',
      note: isShove
        ? 'Wall impact slams target against glazed Celadon (+4 DMG)'
        : 'Extruded Celadon Wall blocks movement, LOS, and grants -25% Cover',
    };
  },
};

export const terrain04KilnVent = {
  key: 'kiln',
  id: 'kiln',
  name: 'Kiln Vent',
  category: 'thermal_hazard',
  passable: true,
  blocksLos: false,
  paletteHints: { topHex: '#e06b22', rimHex: '#ffd468', accentHex: '#ff9632', textureKey: 'tile-kiln.webp' },
  moveCost: 1,
  climbDifficulty: 1,
  coverDelta: 0,
  dodgeModifier: 0,
  hazardDamagePerTurn: 4,
  vitrificationOutcome: 'kiln_overheat',
  statusInteractions: ['surge_eruption_6dmg', 'boosts_kiln_jet_dmg'],
  biomePrevalence: ['terrace', 'crucible_vaults', 'grand_kiln'],
  tacticalSummary: 'Glowing exhaust grate that scorches units standing on it and amplifies Kiln Jet thermal output.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const isFire = Boolean(ability?.vitrifies || ability?.id === 'kiln_jet');
    const hazardDamage = unit && unit.faction === 'raider' ? 4 : 2;
    return {
      terrainKey: 'kiln',
      hitMod: 0,
      dmgMod: isFire ? 3 : 0,
      dodgeMod: 0,
      hazardDamage,
      applyStatus: unit?.clayed ? 'shatter_primed' : null,
      nextTerrain: 'kiln',
      note: `Active Kiln Vent deals ${hazardDamage} burn DMG and superheats fire beams`,
    };
  },
};

export const terrain05MoltenFissure = {
  key: 'fissure',
  id: 'fissure',
  name: 'Molten Fissure',
  category: 'chasm_hazard',
  passable: true,
  blocksLos: false,
  paletteHints: { topHex: '#8a2112', rimHex: '#ffbe42', accentHex: '#ff5c1a', textureKey: 'tile-kiln.webp' },
  moveCost: 2,
  climbDifficulty: 2,
  coverDelta: -15,
  dodgeModifier: -15,
  hazardDamagePerTurn: 6,
  vitrificationOutcome: 'slag_crust',
  statusInteractions: ['shove_fall_bonus_9', 'applies_scorched', 'penalizes_dodge_15'],
  biomePrevalence: ['crucible_vaults', 'grand_kiln'],
  tacticalSummary: 'Cracked magma seam punishing any enemy shoved off a terrace lip with severe fall and burn damage.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const isShove = Boolean(ability?.shoves || ability?.id === 'crucible_shove');
    const fallDamage = isShove ? 9 : 6;
    return {
      terrainKey: 'fissure',
      hitMod: 0,
      dmgMod: isShove ? 9 : 0,
      dodgeMod: -15,
      hazardDamage: fallDamage,
      applyStatus: 'scorched',
      nextTerrain: 'fissure',
      note: isShove
        ? 'Crucible Shove drop into Molten Fissure deals +9 Fall/Magma DMG'
        : 'Molten Fissure inflicts 6 magma DMG per turn and penalizes Dodge',
    };
  },
};

export const terrain06GlazedCauseway = {
  key: 'glazed_causeway',
  id: 'glazed_causeway',
  name: 'Glazed Causeway',
  category: 'roadway',
  passable: true,
  blocksLos: false,
  paletteHints: { topHex: '#2f6f6a', rimHex: '#82e8df', accentHex: '#53d3c6', textureKey: 'tile-celadon.webp' },
  moveCost: 1,
  climbDifficulty: 1,
  coverDelta: 5,
  dodgeModifier: 5,
  hazardDamagePerTurn: 0,
  vitrificationOutcome: 'glazed_causeway',
  statusInteractions: ['resists_clay_bog', 'boosts_lunge_hit'],
  biomePrevalence: ['crucible_vaults', 'grand_kiln'],
  tacticalSummary: 'Fire-hardened porcelain roadway linking high plateaus; resists clay bogging and improves flank mobility.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const isMoveHeavy = (unit?.move || 3) >= 3;
    const hitMod = ability?.id === 'pike_thrust' ? 6 : 0;
    return {
      terrainKey: 'glazed_causeway',
      hitMod,
      dmgMod: isMoveHeavy ? 1 : 0,
      dodgeMod: 5,
      hazardDamage: 0,
      applyStatus: null,
      nextTerrain: 'glazed_causeway',
      note: 'Slick vitrified causeway grants +5% Dodge and smooth lunge momentum',
    };
  },
};

export const terrain07AshDrift = {
  key: 'ash_drift',
  id: 'ash_drift',
  name: 'Ash Drift',
  category: 'concealment',
  passable: true,
  blocksLos: false,
  paletteHints: { topHex: '#5c5957', rimHex: '#d6cfc2', accentHex: '#8c867d', textureKey: 'tile-slate.webp' },
  moveCost: 2,
  climbDifficulty: 1,
  coverDelta: 12,
  dodgeModifier: 12,
  hazardDamagePerTurn: 0,
  vitrificationOutcome: 'slate',
  statusInteractions: ['ranged_concealment_12', 'clears_on_fire'],
  biomePrevalence: ['crucible_vaults'],
  tacticalSummary: 'Deep kiln-ash bank masking units from long-range fire until cleared by a passing thermal jet.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const isRanged = ability?.id === 'shard_volley' || ability?.id === 'slip_cast';
    return {
      terrainKey: 'ash_drift',
      hitMod: isRanged ? -8 : 0,
      dmgMod: 0,
      dodgeMod: 12,
      hazardDamage: 0,
      applyStatus: unit?.clayed ? null : 'ash_screened',
      nextTerrain: ability?.vitrifies ? 'slate' : 'ash_drift',
      note: ability?.vitrifies
        ? 'Kiln heat clears Ash Drift back to bare Slate Terrace'
        : 'Loose Ash Drift grants +12% Dodge concealment until blown clear',
    };
  },
};

export const terrain08KilnBridge = {
  key: 'kiln_bridge',
  id: 'kiln_bridge',
  name: 'Kiln Bridge',
  category: 'span',
  passable: true,
  blocksLos: false,
  paletteHints: { topHex: '#634f46', rimHex: '#f2a93b', accentHex: '#947059', textureKey: 'tile-slate.webp' },
  moveCost: 1,
  climbDifficulty: 1,
  coverDelta: -5,
  dodgeModifier: -5,
  hazardDamagePerTurn: 0,
  vitrificationOutcome: 'glazed_causeway',
  statusInteractions: ['amplifies_shove_knockback', 'narrow_choke'],
  biomePrevalence: ['crucible_vaults', 'grand_kiln'],
  tacticalSummary: 'Elevated ceramic viaduct spanning fissure trenches; deadly choke for Crucible Shoves and directional beams.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const isShove = Boolean(ability?.shoves || ability?.id === 'crucible_shove');
    return {
      terrainKey: 'kiln_bridge',
      hitMod: 5,
      dmgMod: isShove ? 5 : 0,
      dodgeMod: -5,
      hazardDamage: 0,
      applyStatus: null,
      nextTerrain: 'kiln_bridge',
      note: isShove
        ? 'Exposed Kiln Bridge rails amplify shove knockback (+5 DMG)'
        : 'Narrow Kiln Bridge exposes flanks (-5% Dodge) over open chasms',
    };
  },
};

export const terrain09SealedGateArch = {
  key: 'sealed_gate',
  id: 'sealed_gate',
  name: 'Sealed Gate Arch',
  category: 'objective_portal',
  passable: false,
  blocksLos: true,
  paletteHints: { topHex: '#175c56', rimHex: '#53d3c6', accentHex: '#ffcf6e', textureKey: 'tile-celadon.webp' },
  moveCost: 99,
  climbDifficulty: 99,
  coverDelta: 30,
  dodgeModifier: 30,
  hazardDamagePerTurn: 0,
  vitrificationOutcome: 'sealed_gate',
  statusInteractions: ['persists_across_sectors', 'blocks_reinforcements'],
  biomePrevalence: ['terrace', 'crucible_vaults', 'grand_kiln'],
  tacticalSummary: 'Campaign-persistent gatehouse tile that locks out enemy flankers once vitrified in an earlier sector.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const sealed = Boolean(tile?.sealed);
    return {
      terrainKey: 'sealed_gate',
      hitMod: sealed ? -30 : 0,
      dmgMod: ability?.id === 'glaze_guard' ? 2 : 0,
      dodgeMod: sealed ? 30 : 5,
      hazardDamage: 0,
      applyStatus: sealed ? 'warded' : null,
      nextTerrain: 'sealed_gate',
      note: sealed
        ? 'Sealed Gate Arch blocks raider reinforcements and fortifies defenders'
        : 'Unsealed Gate Arch risks raider reinforcements until vitrified shut',
    };
  },
};

export const terrain10SlagPit = {
  key: 'slag_pit',
  id: 'slag_pit',
  name: 'Slag Pit',
  category: 'corrosive_hazard',
  passable: true,
  blocksLos: false,
  paletteHints: { topHex: '#4a2b1c', rimHex: '#ff9447', accentHex: '#b95018', textureKey: 'tile-clay.webp' },
  moveCost: 3,
  climbDifficulty: 2,
  coverDelta: -20,
  dodgeModifier: -20,
  hazardDamagePerTurn: 5,
  vitrificationOutcome: 'slag_crust',
  statusInteractions: ['move_cost_3', 'dodge_penalty_20', 'applies_slagged'],
  biomePrevalence: ['crucible_vaults', 'grand_kiln'],
  tacticalSummary: 'Viscous molten slag sinkhole that traps heavy raiders and leaves them vulnerable to Shatter follow-ups.',
  evaluateTerrainInteraction(unit, tile, ability) {
    const isFire = Boolean(ability?.vitrifies || ability?.id === 'kiln_jet');
    const hazardDamage = unit?.faction === 'guild' ? 3 : 5;
    return {
      terrainKey: 'slag_pit',
      hitMod: 0,
      dmgMod: isFire ? 4 : 0,
      dodgeMod: -20,
      hazardDamage,
      applyStatus: 'slagged',
      nextTerrain: 'slag_pit',
      note: `Slag Pit bogs movement, cuts Dodge -20%, and deals ${hazardDamage} corrosive DMG`,
    };
  },
};

export const TERRAINS_CATALOG = [
  terrain01SlateTerrace,
  terrain02WetClay,
  terrain03CeladonWall,
  terrain04KilnVent,
  terrain05MoltenFissure,
  terrain06GlazedCauseway,
  terrain07AshDrift,
  terrain08KilnBridge,
  terrain09SealedGateArch,
  terrain10SlagPit,
];

export function getTerrainByKey(key) {
  return TERRAINS_CATALOG.find((t) => t.key === key || t.id === key) || terrain01SlateTerrace;
}
