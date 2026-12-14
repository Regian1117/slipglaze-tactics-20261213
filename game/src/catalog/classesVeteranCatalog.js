/**
 * Veteran Master Promotion Classes Catalog (6 Act-2/3 Master Archetypes).
 * Upgrades base Guild classes with higher mobility, thermal resonance,
 * promotion criteria, and specialized ceramic combo amplification.
 */

export function evaluatePromotionUnlock(baseClassId, campaignStats = {}) {
  const sector = Number(campaignStats.sector || 1);
  const wallsBaked = Number(campaignStats.wallsBaked || 0);
  const shatters = Number(campaignStats.shatters || 0);
  const promoMap = {
    kiln_stoker: { target: 'ember_vitrifier', reqWalls: 4, reqShatters: 3, minSector: 6 },
    glaze_warden: { target: 'celadon_bastion', reqWalls: 3, reqShatters: 1, minSector: 6 },
    slip_caster: { target: 'terracotta_weave', reqWalls: 2, reqShatters: 4, minSector: 6 },
    shard_slinger: { target: 'prism_crossbow', reqWalls: 1, reqShatters: 3, minSector: 7 },
    pike_turner: { target: 'crucible_halberd', reqWalls: 2, reqShatters: 2, minSector: 7 },
    kiln_mender: { target: 'hearth_restorer', reqWalls: 3, reqShatters: 2, minSector: 7 },
  };
  const rule = promoMap[baseClassId] || promoMap.kiln_stoker;
  const unlocked = sector >= rule.minSector || (wallsBaked >= rule.reqWalls && shatters >= rule.reqShatters);
  return {
    baseClassId,
    veteranClassId: rule.target,
    unlocked,
    reason: unlocked
      ? `Master Promotion ready: ${rule.target}`
      : `Reach Sector ${rule.minSector} or log ${rule.reqWalls} baked walls & ${rule.reqShatters} shatters.`,
  };
}

export const class07EmberVitrifier = {
  id: 'ember_vitrifier',
  name: 'Ember-Vitrifier',
  tier: 'veteran',
  promotesFrom: 'kiln_stoker',
  sprite: 'unit-kiln-stoker.webp',
  role: 'Grand Kiln Beam Master',
  stats: { hp: 26, move: 4, speed: 10, evade: 12, atk: 13 },
  weaponGeometry: {
    weaponName: 'Twin-Vent Thermal Ray Projector',
    reachType: 'cardinal_line_3_overdrive',
    piercesCover: false,
    recoilShift: 0,
    barrelLengthPx: 44,
  },
  climbAffinities: {
    maxStepUp: 2,
    clayMoveCost: 1,
    kilnVentImmuneBonus: 4,
    bridgeBalanceBonus: 10,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 18,
    highGroundDmgBonus: 3,
    lowGroundPenalty: 0,
  },
  signatureAbilities: ['kiln_jet', 'thermal_surge', 'crucible_seal'],
  ceramicSynergyTags: ['multi_wall_bake', 'chain_shatter', 'thermal_overdrive'],
  masteryTraits: {
    act2Trait: 'Refracted Beam: +2 DMG when firing across or adjacent to baked Celadon masonry.',
    act3Trait: 'Kiln Surge Resonance: gains +1 Move whenever a Kiln Jet seals a Gate Arch.',
  },
  upgradeSynergies: ['overcharge_bellows', 'vitrified_shrapnel', 'rapid_draft_cadence'],
  tacticalIdentity: 'Veteran Stoker upgrade that extends Kiln Jet heat through baked corridors and amplifies Shatter chains.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 5;
    let dmgBonus = 0;
    const notes = ['+5% Hit veteran thermal calibration'];
    if (tile?.terrain === 'kiln' || tile?.terrain === 'fissure') {
      dmgBonus += 5;
      notes.push('+5 DMG Ember-Vitrifier superheat');
    }
    if (board?.tiles?.[tile?.row]?.[tile?.col]?.baked) {
      dmgBonus += 2;
      notes.push('+2 DMG reflecting beam off baked Celadon');
    }
    if ((attacker?.hp || 0) <= 12) {
      dmgBonus += 2;
      notes.push('+2 DMG desperate furnace overcharge');
    }
    return { hitBonus, dmgBonus, evadeBonus: 0, notes };
  },
};

export const class08CeladonBastion = {
  id: 'celadon_bastion',
  name: 'Celadon-Bastion',
  tier: 'veteran',
  promotesFrom: 'glaze_warden',
  sprite: 'unit-glaze-warden.webp',
  role: 'Impenetrable Gate Bulwark',
  stats: { hp: 28, move: 3, speed: 7, evade: 18, atk: 11 },
  weaponGeometry: {
    weaponName: 'Tower Celadon Bulwark & Flail',
    reachType: 'guard_aura_melee_2',
    piercesCover: false,
    recoilShift: 0,
    barrelLengthPx: 30,
  },
  climbAffinities: {
    maxStepUp: 1,
    clayMoveCost: 2,
    kilnVentImmuneBonus: 3,
    bridgeBalanceBonus: 15,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 12,
    highGroundDmgBonus: 2,
    lowGroundPenalty: 0,
  },
  signatureAbilities: ['celadon_aegis', 'bastion_lock', 'slag_breaker'],
  ceramicSynergyTags: ['anchor_line', 'shove_immunity', 'gate_guardian'],
  masteryTraits: {
    act2Trait: 'Anchored Masonry: immune to Raider knockback while adjacent to any Celadon or Gate tile.',
    act3Trait: 'Bulwark Reflection: Glaze Guard counters adjacent attackers for 4 ceramic splinter damage.',
  },
  upgradeSynergies: ['seal_east_gate', 'foundry_lockdown', 'annealed_armor'],
  tacticalIdentity: 'Veteran Warden fortress capable of locking down Molten Colossus slams without yielding ground.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 4;
    let dmgBonus = 1;
    let evadeBonus = 6;
    const notes = ['+4% Hit, +1 DMG, +6% Evade Bastion stance'];
    if (tile?.terrain === 'celadon' || tile?.sealed) {
      evadeBonus += 14;
      notes.push('+14% Evade anchored on Sealed Gate');
    }
    const adjCeladon = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dc, dr]) => {
      const n = board?.tiles?.[tile?.row + dr]?.[tile?.col + dc];
      return n && (n.terrain === 'celadon' || n.sealed);
    }).length;
    if (adjCeladon > 0) {
      evadeBonus += adjCeladon * 5;
      dmgBonus += adjCeladon;
      notes.push(`+${adjCeladon * 5}% Evade from ${adjCeladon} flanking wall(s)`);
    }
    return { hitBonus, dmgBonus, evadeBonus, notes };
  },
};

export const class09TerracottaWeave = {
  id: 'terracotta_weave',
  name: 'Terracotta-Weave',
  tier: 'veteran',
  promotesFrom: 'slip_caster',
  sprite: 'unit-slip-caster.webp',
  role: 'Grand Sluice Alchemist',
  stats: { hp: 22, move: 4, speed: 7, evade: 18, atk: 10 },
  weaponGeometry: {
    weaponName: 'Twin-Spout Slip Loom',
    reachType: 'splash_diamond_3',
    piercesCover: true,
    recoilShift: 0,
    barrelLengthPx: 32,
  },
  climbAffinities: {
    maxStepUp: 2,
    clayMoveCost: 1,
    kilnVentImmuneBonus: 2,
    bridgeBalanceBonus: 10,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 14,
    highGroundDmgBonus: 1,
    lowGroundPenalty: 0,
  },
  signatureAbilities: ['terracotta_snare', 'cinder_mist', 'glaze_skid'],
  ceramicSynergyTags: ['multi_tile_clay', 'evade_strip', 'chain_primer'],
  masteryTraits: {
    act2Trait: 'Fluid Loom: Slip-Cast splashes extend wet clay onto 1 orthogonally adjacent free tile.',
    act3Trait: 'Silica Mist: standing in Wet Clay grants +15% Evade instead of -10% penalty.',
  },
  upgradeSynergies: ['slip_reservoir', 'glazed_paving', 'vitrified_shrapnel'],
  tacticalIdentity: 'Veteran Slip-Caster weaving entire lanes of Wet Clay and Cinder Mist to dictate enemy pathing.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 8;
    let dmgBonus = 1;
    let evadeBonus = 0;
    const notes = ['+8% Hit & +1 DMG precision slurry weave'];
    if (tile?.terrain === 'clay' || tile?.terrain === 'ash_drift') {
      evadeBonus += 15;
      notes.push('+15% Evade Silica Mist camouflage');
    }
    if (board?.tiles?.[tile?.row]?.[tile?.col]?.terrain === 'glazed_causeway') {
      hitBonus += 6;
      notes.push('+6% Hit smooth glazed footing');
    }
    return { hitBonus, dmgBonus, evadeBonus, notes };
  },
};

export const class10PrismCrossbow = {
  id: 'prism_crossbow',
  name: 'Prism-Crossbow',
  tier: 'veteran',
  promotesFrom: 'shard_slinger',
  sprite: 'unit-shard-slinger.webp',
  role: 'Refracted Siege Marksman',
  stats: { hp: 21, move: 3, speed: 7, evade: 18, atk: 11 },
  weaponGeometry: {
    weaponName: 'Refracted Crystal Arbalest',
    reachType: 'ballistic_range_4_ricochet',
    piercesCover: true,
    recoilShift: 0,
    barrelLengthPx: 40,
  },
  climbAffinities: {
    maxStepUp: 2,
    clayMoveCost: 2,
    kilnVentImmuneBonus: 1,
    bridgeBalanceBonus: 15,
  },
  elevationAffinities: {
    preferredElevation: 2,
    highGroundHitBonus: 20,
    highGroundDmgBonus: 4,
    lowGroundPenalty: -4,
  },
  signatureAbilities: ['prism_lance', 'parapet_pin', 'shard_volley'],
  ceramicSynergyTags: ['ricochet_beam', 'cover_pierce', 'apex_sniper'],
  masteryTraits: {
    act2Trait: 'Prismatic Sight: ignores half of enemy Celadon Cover penalty when firing from L2 elevation.',
    act3Trait: 'Shatter Bolt: Shard Volley deals +3 bonus damage against already Clayed targets.',
  },
  upgradeSynergies: ['high_terrace_optics', 'flank_kiln_oath', 'vitreous_haste'],
  tacticalIdentity: 'Veteran sniper piercing vault fortifications with high-velocity crystalline bolts and 3-tile Prism Lances.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 6;
    let dmgBonus = 0;
    const notes = ['+6% Hit prismatic optics'];
    const elev = tile?.elevation || 0;
    if (elev >= 2) {
      hitBonus += 14;
      dmgBonus += 4;
      notes.push('+14% Hit & +4 DMG from L2 apex vantage');
    } else if (elev === 1) {
      hitBonus += 7;
      dmgBonus += 2;
      notes.push('+7% Hit & +2 DMG from L1 ridge');
    }
    if (board?.tiles?.[tile?.row]?.[tile?.col]?.terrain === 'kiln_bridge') {
      hitBonus += 5;
      notes.push('+5% Hit open viaduct sightline');
    }
    return { hitBonus, dmgBonus, evadeBonus: 0, notes };
  },
};

export const class11CrucibleHalberd = {
  id: 'crucible_halberd',
  name: 'Crucible-Halberd',
  tier: 'veteran',
  promotesFrom: 'pike_turner',
  sprite: 'unit-pike-turner.webp',
  role: 'Fissure-Dropping Vanguard',
  stats: { hp: 25, move: 4, speed: 9, evade: 15, atk: 12 },
  weaponGeometry: {
    weaponName: 'Molten-Hooked Crucible Halberd',
    reachType: 'thrust_2_heavy_shove',
    piercesCover: false,
    recoilShift: 2,
    barrelLengthPx: 48,
  },
  climbAffinities: {
    maxStepUp: 2,
    clayMoveCost: 1,
    kilnVentImmuneBonus: 3,
    bridgeBalanceBonus: 18,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 12,
    highGroundDmgBonus: 3,
    lowGroundPenalty: 0,
  },
  signatureAbilities: ['crucible_shove', 'fissure_drop', 'slag_breaker'],
  ceramicSynergyTags: ['double_shove', 'fissure_executioner', 'bridge_master'],
  masteryTraits: {
    act2Trait: 'Heavy Lever: Crucible Shove deals +4 bonus impact damage if target slams into Celadon Walls.',
    act3Trait: 'Vault Runner: treats Glazed Causeways and Wet Clay as 1-cost terrain.',
  },
  upgradeSynergies: ['crucible_leverage', 'vitreous_haste', 'flank_kiln_oath'],
  tacticalIdentity: 'Veteran Pike-Turner that dominates bridges and fissure rims by hurling armored guards to instant ruin.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 5;
    let dmgBonus = 2;
    let evadeBonus = 0;
    const notes = ['+5% Hit & +2 DMG Crucible Halberd mastery'];
    if (tile?.terrain === 'kiln_bridge' || tile?.terrain === 'glazed_causeway') {
      dmgBonus += 3;
      evadeBonus += 8;
      notes.push('+3 DMG & +8% Evade viaduct stride');
    }
    const nearHazard = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => {
      const t = board?.tiles?.[tile?.row + dr]?.[tile?.col + dc];
      return t && (t.terrain === 'fissure' || t.terrain === 'slag_pit');
    });
    if (nearHazard) {
      dmgBonus += 3;
      notes.push('+3 DMG relentless chasm pressure');
    }
    return { hitBonus, dmgBonus, evadeBonus, notes };
  },
};

export const class12HearthRestorer = {
  id: 'hearth_restorer',
  name: 'Hearth-Restorer',
  tier: 'veteran',
  promotesFrom: 'kiln_mender',
  sprite: 'unit-kiln-mender.webp',
  role: 'Grand Kiln Sustainer',
  stats: { hp: 23, move: 3, speed: 8, evade: 18, atk: 9 },
  weaponGeometry: {
    weaponName: 'Grand Hearth Censer & Ward Staff',
    reachType: 'aura_heal_3_siphon',
    piercesCover: true,
    recoilShift: 0,
    barrelLengthPx: 34,
  },
  climbAffinities: {
    maxStepUp: 1,
    clayMoveCost: 1,
    kilnVentImmuneBonus: 5,
    bridgeBalanceBonus: 10,
  },
  elevationAffinities: {
    preferredElevation: 1,
    highGroundHitBonus: 10,
    highGroundDmgBonus: 1,
    lowGroundPenalty: 0,
  },
  signatureAbilities: ['mend_glaze', 'flue_siphon', 'kiln_mortar'],
  ceramicSynergyTags: ['cleanse_all', 'ward_aura', 'phase2_anchor'],
  masteryTraits: {
    act2Trait: 'Annealed Blessing: Mend Glaze simultaneously removes Burn/Scorched and restores +2 extra HP.',
    act3Trait: 'Thermal Conduit: immune to Kiln Vent passive burn while healing adjacent allies.',
  },
  upgradeSynergies: ['seal_west_sluice', 'annealed_armor', 'soot_screen_curtain'],
  tacticalIdentity: 'Veteran Mender able to siphon enemy thermal energy via Flue Siphon and keep squads intact through Sector 24.',
  computeClassBonus(attacker, tile, board) {
    let hitBonus = 6;
    let dmgBonus = 1;
    let evadeBonus = 5;
    const notes = ['+6% Hit, +1 Power, +5% Evade Grand Hearth aura'];
    if (tile?.terrain === 'kiln' || tile?.terrain === 'sealed_gate') {
      evadeBonus += 10;
      dmgBonus += 2;
      notes.push('+10% Evade & +2 Power channeling live hearth heat');
    }
    const damagedAllies = (board ? 1 : 0);
    if (damagedAllies > 0 && (attacker?.hp || 20) >= 15) {
      hitBonus += 4;
      notes.push('+4% steady triage precision');
    }
    return { hitBonus, dmgBonus, evadeBonus, notes };
  },
};

export const CLASSES_VETERAN_CATALOG = [
  class07EmberVitrifier,
  class08CeladonBastion,
  class09TerracottaWeave,
  class10PrismCrossbow,
  class11CrucibleHalberd,
  class12HearthRestorer,
];
