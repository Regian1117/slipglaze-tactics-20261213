/**
 * Base Guild Classes Catalog (6 Archetypes).
 * Defines stats, weapon geometry, climb affinities, sprite bindings,
 * elevation rules, synergy profiles, and deterministic computeClassBonus hooks.
 */

export function evaluateBaseSquadSynergy(squadIds = []) {
  const unique = new Set(Array.isArray(squadIds) ? squadIds : []);
  const hasClaySetter = unique.has('slip_caster') || unique.has('kiln_stoker');
  const hasDetonator = unique.has('kiln_stoker') || unique.has('shard_slinger');
  const hasFrontline = unique.has('glaze_warden') || unique.has('pike_turner');
  const hasSustain = unique.has('kiln_mender') || unique.has('glaze_warden');
  const synergyScore =
    (hasClaySetter ? 25 : 0) +
    (hasDetonator ? 25 : 0) +
    (hasFrontline ? 25 : 0) +
    (hasSustain ? 25 : 0);
  return {
    synergyScore,
    shatterReady: hasClaySetter && hasDetonator,
    ledgeReady: unique.has('pike_turner'),
    sustainReady: hasSustain,
    summary:
      synergyScore >= 75
        ? 'Balanced Kiln Squad: clay setup, shatter detonation, and frontline sustain covered.'
        : 'Partial Squad Coverage: pair a Slip-Caster or Kiln-Stoker with frontline guard.',
  };
}

export const class01KilnStoker = {
  id: 'kiln_stoker',
  name: 'Kiln-Stoker',
  tier: 'base',
  promotesFrom: null,
  promotesInto: 'ember_vitrifier',
  sprite: 'unit-kiln-stoker.webp',
  role: '3-Tile Vitrification Striker',
  stats: { hp: 22, move: 3, speed: 9, evade: 10, atk: 11 },
  weaponGeometry: {
    weaponName: 'Bellows-Nozzle Lance',
    reachType: 'cardinal_line_3',
    piercesCover: false,
    recoilShift: 0,
    barrelLengthPx: 38,
  },
  climbAffinities: {
    maxStepUp: 1,
    clayMoveCost: 2,
    kilnVentImmuneBonus: 2,
    bridgeBalanceBonus: 0,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 15,
    highGroundDmgBonus: 2,
    lowGroundPenalty: -5,
  },
  signatureAbilities: ['kiln_jet', 'slip_cast', 'glaze_guard'],
  ceramicSynergyTags: ['vitrifies_clay', 'jet_beam', 'vent_ignition'],
  positioningMatrix: {
    idealDistanceFromEnemy: 2,
    prefersCardinalAlignment: true,
    anchorsGateSeals: true,
  },
  terrainMastery: ['kiln', 'clay', 'glazed_causeway'],
  counterWeaknesses: ['longbow_focus_fire', 'fissure_ledge_isolation'],
  tacticalIdentity: 'Leads turns with 3-tile directional Kiln Jets that bake wet clay into Celadon cover and detonate Shatter combos.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 0;
    let dmgBonus = 0;
    const notes = [];
    if (tile?.terrain === 'kiln') {
      dmgBonus += 3;
      notes.push('+3 DMG from Kiln Vent updraft');
    }
    if ((tile?.elevation || 0) >= 1) {
      hitBonus += 5;
      notes.push('+5% Hit from elevated jet angle');
    }
    const tileOnBoard = board?.tiles?.[tile?.row]?.[tile?.col];
    if (tileOnBoard?.terrain === 'clay' && attacker?.hp > 0) {
      dmgBonus += 2;
      notes.push('+2 DMG superheating Wet Clay');
    }
    return { hitBonus, dmgBonus, evadeBonus: 0, notes };
  },
};

export const class02GlazeWarden = {
  id: 'glaze_warden',
  name: 'Glaze-Warden',
  tier: 'base',
  promotesFrom: null,
  promotesInto: 'celadon_bastion',
  sprite: 'unit-glaze-warden.webp',
  role: 'Armored Celadon Shieldbearer',
  stats: { hp: 24, move: 3, speed: 7, evade: 15, atk: 9 },
  weaponGeometry: {
    weaponName: 'Celadon Kite-Shield & Kiln Mace',
    reachType: 'melee_thrust_2',
    piercesCover: false,
    recoilShift: 0,
    barrelLengthPx: 26,
  },
  climbAffinities: {
    maxStepUp: 1,
    clayMoveCost: 2,
    kilnVentImmuneBonus: 1,
    bridgeBalanceBonus: 10,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 10,
    highGroundDmgBonus: 1,
    lowGroundPenalty: 0,
  },
  signatureAbilities: ['glaze_guard', 'pike_thrust', 'celadon_aegis'],
  ceramicSynergyTags: ['wall_anchor', 'ward_aura', 'frontline_tank'],
  positioningMatrix: {
    idealDistanceFromEnemy: 1,
    prefersCardinalAlignment: false,
    anchorsGateSeals: true,
  },
  terrainMastery: ['celadon', 'sealed_gate', 'slate'],
  counterWeaknesses: ['shatter_armor_pierce', 'pyre_bomber_splash'],
  tacticalIdentity: 'Holds exposed tile choke points beside Celadon Walls while projecting Glaze Guard damage reduction.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 0;
    let dmgBonus = 0;
    let evadeBonus = 0;
    const notes = [];
    if (attacker?.glazeGuarded) {
      evadeBonus += 10;
      notes.push('+10% Evade while Glaze Guarded');
    }
    if (tile) {
      let adjacentWalls = 0;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const adj = board?.tiles?.[tile.row + dr]?.[tile.col + dc];
        if (adj && (adj.terrain === 'celadon' || adj.sealed)) adjacentWalls += 1;
      }
      if (adjacentWalls > 0) {
        evadeBonus += Math.min(15, adjacentWalls * 6);
        dmgBonus += 1;
        notes.push(`+${Math.min(15, adjacentWalls * 6)}% Evade & +1 DMG braced by Celadon Wall`);
      }
    }
    return { hitBonus, dmgBonus, evadeBonus, notes };
  },
};

export const class03SlipCaster = {
  id: 'slip_caster',
  name: 'Slip-Caster',
  tier: 'base',
  promotesFrom: null,
  promotesInto: 'terracotta_weave',
  sprite: 'unit-slip-caster.webp',
  role: 'Terracotta Slip Sculptor',
  stats: { hp: 18, move: 3, speed: 6, evade: 15, atk: 8 },
  weaponGeometry: {
    weaponName: 'Centrifugal Slip Amphora',
    reachType: 'arc_lob_3',
    piercesCover: true,
    recoilShift: 0,
    barrelLengthPx: 30,
  },
  climbAffinities: {
    maxStepUp: 1,
    clayMoveCost: 1,
    kilnVentImmuneBonus: 0,
    bridgeBalanceBonus: 5,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 12,
    highGroundDmgBonus: 0,
    lowGroundPenalty: 0,
  },
  signatureAbilities: ['slip_cast', 'terracotta_snare', 'glaze_skid'],
  ceramicSynergyTags: ['applies_clay', 'shatter_primer', 'wall_builder'],
  positioningMatrix: {
    idealDistanceFromEnemy: 3,
    prefersCardinalAlignment: false,
    anchorsGateSeals: true,
  },
  terrainMastery: ['clay', 'ash_drift', 'slag_pit'],
  counterWeaknesses: ['torch_skirmisher_rush', 'bellows_hound_flank'],
  tacticalIdentity: 'Floods raider clusters with Wet Clay to strip dodge, lock movement, and prime massive Shatter follow-ups.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 6;
    let dmgBonus = 0;
    let evadeBonus = 0;
    const notes = ['+6% Hit arc calibration'];
    if (tile?.terrain === 'clay') {
      evadeBonus += 10;
      hitBonus += 4;
      notes.push('+10% Evade & +4% Hit drawing from Wet Clay');
    }
    const clayCount = (board?.tiles || []).flat().filter((t) => t?.terrain === 'clay').length;
    if (clayCount >= 4) {
      dmgBonus += 2;
      notes.push('+2 DMG clay resonance across flooded courtyard');
    }
    return { hitBonus, dmgBonus, evadeBonus, notes };
  },
};

export const class04ShardSlinger = {
  id: 'shard_slinger',
  name: 'Shard-Slinger',
  tier: 'base',
  promotesFrom: null,
  promotesInto: 'prism_crossbow',
  sprite: 'unit-shard-slinger.webp',
  role: 'High-Ground Porcelain Sniper',
  stats: { hp: 17, move: 3, speed: 5, evade: 15, atk: 8 },
  weaponGeometry: {
    weaponName: 'Tensioned Porcelain Arbalest',
    reachType: 'ballistic_range_4',
    piercesCover: false,
    recoilShift: 0,
    barrelLengthPx: 36,
  },
  climbAffinities: {
    maxStepUp: 2,
    clayMoveCost: 2,
    kilnVentImmuneBonus: 0,
    bridgeBalanceBonus: 10,
  },
  elevationAffinities: {
    preferredElevation: 2,
    highGroundHitBonus: 18,
    highGroundDmgBonus: 3,
    lowGroundPenalty: -8,
  },
  signatureAbilities: ['shard_volley', 'parapet_pin', 'kiln_overwatch'],
  ceramicSynergyTags: ['high_ground_sniper', 'shatter_finisher', 'range4'],
  positioningMatrix: {
    idealDistanceFromEnemy: 4,
    prefersCardinalAlignment: false,
    anchorsGateSeals: false,
  },
  terrainMastery: ['slate', 'kiln_bridge', 'glazed_causeway'],
  counterWeaknesses: ['ash_drift_concealment', 'melee_pinning'],
  tacticalIdentity: 'Commands L2 parapets with 4-tile porcelain bolts that punish Clayed targets and finish wounded flankers.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 0;
    let dmgBonus = 0;
    const notes = [];
    const elev = tile?.elevation || 0;
    if (elev >= 2) {
      hitBonus += 12;
      dmgBonus += 3;
      notes.push('+12% Hit & +3 DMG from L2 Sniper Perch');
    } else if (elev === 1) {
      hitBonus += 6;
      dmgBonus += 1;
      notes.push('+6% Hit & +1 DMG from L1 terrace');
    }
    if (board?.tiles?.[tile?.row]?.[tile?.col]?.terrain === 'celadon') {
      hitBonus += 4;
      notes.push('+4% braced arbalest stability');
    }
    return { hitBonus, dmgBonus, evadeBonus: 0, notes };
  },
};

export const class05PikeTurner = {
  id: 'pike_turner',
  name: 'Pike-Turner',
  tier: 'base',
  promotesFrom: null,
  promotesInto: 'crucible_halberd',
  sprite: 'unit-pike-turner.webp',
  role: 'Ledge-Shove & Flank Lancer',
  stats: { hp: 21, move: 3, speed: 8, evade: 12, atk: 9 },
  weaponGeometry: {
    weaponName: 'Hooked Kiln-Hook Pike',
    reachType: 'thrust_2_shove',
    piercesCover: false,
    recoilShift: 1,
    barrelLengthPx: 44,
  },
  climbAffinities: {
    maxStepUp: 2,
    clayMoveCost: 2,
    kilnVentImmuneBonus: 1,
    bridgeBalanceBonus: 12,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 10,
    highGroundDmgBonus: 2,
    lowGroundPenalty: -2,
  },
  signatureAbilities: ['crucible_shove', 'pike_thrust', 'fissure_drop'],
  ceramicSynergyTags: ['shove_knockback', 'ledge_drop', 'vent_shove'],
  positioningMatrix: {
    idealDistanceFromEnemy: 1,
    prefersCardinalAlignment: true,
    anchorsGateSeals: false,
  },
  terrainMastery: ['kiln_bridge', 'fissure', 'slate'],
  counterWeaknesses: ['cinder_marksman_overwatch', 'slag_pit_root'],
  tacticalIdentity: 'Forces positional collapses with 2-tile hooked pikes that shove raiders off parapets and into Molten Fissures.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 0;
    let dmgBonus = 0;
    let evadeBonus = 0;
    const notes = [];
    if (tile?.terrain === 'kiln_bridge' || tile?.terrain === 'glazed_causeway') {
      dmgBonus += 2;
      evadeBonus += 5;
      notes.push('+2 DMG & +5% Evade footing on glazed viaducts');
    }
    if ((tile?.elevation || 0) >= 1) {
      hitBonus += 5;
      dmgBonus += 2;
      notes.push('+5% Hit & +2 DMG downward pike leverage');
    }
    const adjFissure = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => {
      const n = board?.tiles?.[tile?.row + dr]?.[tile?.col + dc];
      return n && (n.terrain === 'fissure' || n.terrain === 'kiln');
    });
    if (adjFissure) {
      dmgBonus += 2;
      notes.push('+2 DMG threatening adjacent hazard drop');
    }
    return { hitBonus, dmgBonus, evadeBonus, notes };
  },
};

export const class06KilnMender = {
  id: 'kiln_mender',
  name: 'Kiln-Mender',
  tier: 'base',
  promotesFrom: null,
  promotesInto: 'hearth_restorer',
  sprite: 'unit-kiln-mender.webp',
  role: 'Thermal Medic & Ward Artisan',
  stats: { hp: 19, move: 3, speed: 6, evade: 15, atk: 7 },
  weaponGeometry: {
    weaponName: 'Annealed Brazier Censer',
    reachType: 'support_aura_3',
    piercesCover: true,
    recoilShift: 0,
    barrelLengthPx: 28,
  },
  climbAffinities: {
    maxStepUp: 1,
    clayMoveCost: 2,
    kilnVentImmuneBonus: 3,
    bridgeBalanceBonus: 5,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 8,
    highGroundDmgBonus: 0,
    lowGroundPenalty: 0,
  },
  signatureAbilities: ['mend_glaze', 'flue_siphon', 'celadon_aegis'],
  ceramicSynergyTags: ['heal_sustain', 'ward_cleanse', 'vent_conversion'],
  positioningMatrix: {
    idealDistanceFromEnemy: 3,
    prefersCardinalAlignment: false,
    anchorsGateSeals: false,
  },
  terrainMastery: ['kiln', 'sealed_gate', 'glazed_causeway'],
  counterWeaknesses: ['bellows_hound_dive', 'low_max_hp'],
  tacticalIdentity: 'Restores cracked Guild ceramic armor, cleanses burn/clay debuffs, and sustains vanguard through Phase 2 boss surges.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 5;
    let dmgBonus = 0;
    let evadeBonus = 0;
    const notes = ['+5% Hit stabilized censer arc'];
    if (tile?.terrain === 'kiln' || tile?.terrain === 'glazed_causeway') {
      evadeBonus += 8;
      notes.push('+8% Evade from warm flue draft');
    }
    const sealedCount = (board?.tiles || []).flat().filter((t) => t?.sealed).length;
    if (sealedCount > 0) {
      dmgBonus += 1;
      evadeBonus += 4;
      notes.push('+1 Power & +4% Evade near sealed guild masonry');
    }
    return { hitBonus, dmgBonus, evadeBonus, notes };
  },
};

export const CLASSES_BASE_CATALOG = [
  class01KilnStoker,
  class02GlazeWarden,
  class03SlipCaster,
  class04ShardSlinger,
  class05PikeTurner,
  class06KilnMender,
];
