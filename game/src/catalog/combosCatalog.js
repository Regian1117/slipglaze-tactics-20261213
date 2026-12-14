/**
 * Named Multi-Unit Ceramic Combos Catalog (8 Tactical Synergies).
 * Evaluates board terrain, unit elevation, clay coatings, Celadon walls,
 * and kiln vents to compute deterministic bonus damage and combo triggers.
 */

export function findBestComboForBoard(state, attacker) {
  if (!state?.units || !attacker) return null;
  const enemies = state.units.filter((u) => u.hp > 0 && u.faction !== attacker.faction);
  let best = null;
  for (const enemy of enemies) {
    const tile = state.board?.tiles?.[enemy.row]?.[enemy.col];
    for (const combo of COMBOS_CATALOG) {
      const res = combo.evaluateComboTrigger(state, attacker, enemy, tile);
      if (res.triggered && (!best || res.bonusDamage > best.bonusDamage)) {
        best = { ...res, targetId: enemy.id, targetName: enemy.name };
      }
    }
  }
  return best;
}

export const combo01GlazeShatter = {
  id: 'glaze_shatter',
  name: 'Glaze Shatter Chain',
  triggerAbilities: ['slip_cast', 'kiln_jet', 'shatter_nova', 'ember_cone'],
  requiredTerrain: ['clay'],
  bonusDamage: 8,
  statusEffect: 'shatter_chain_splash',
  tacticalSummary: 'Coats clustered raiders in Wet Clay and ignites them with a 3-tile Kiln Jet ray so vitrifying glaze detonates across every adjacent clayed foe.',
  elevationRequirement: 'Any tier; +5% splash precision from elevated parapet',
  setupSteps: [
    'Coat clustered Ash-Picks or Torch-Skirmishers via Slip-Cast before their turn.',
    'Align Kiln-Stoker along cardinal row or column to thread multiple Wet Clay tiles.',
    'Fire Kiln Jet through the cluster to bake trailing tiles and detonate linked targets.',
  ],
  counterplayRisk: 'Raiders stepping onto baked Celadon tiles purge Wet Clay unless pinned beforehand.',
  synergyDoctrines: ['vitrified_shrapnel', 'slip_reservoir', 'overcharge_bellows'],
  sectorHighlights: [1, 4, 9, 16],
  visualCue: 'Teal glaze fracture arcs bridging adjacent enemies with amber impact leader pills.',
  audioCue: 'playShatterBurst',
  evaluateComboTrigger(state, attacker, target, tile) {
    if (!state || !attacker || !target || target.hp <= 0 || target.faction === attacker.faction) {
      return { triggered: false, comboId: 'glaze_shatter', bonusDamage: 0, statusEffect: 'shatter_chain_splash', hitBonus: 0, affectedUnitIds: [], reason: 'Requires a living enemy target.' };
    }
    const targetOnClay = tile?.terrain === 'clay' || state.board?.tiles?.[target.row]?.[target.col]?.terrain === 'clay';
    if (!target.clayed && !targetOnClay) {
      return { triggered: false, comboId: 'glaze_shatter', bonusDamage: 0, statusEffect: 'shatter_chain_splash', hitBonus: 0, affectedUnitIds: [], reason: 'Target must be Clayed or standing inside Wet Clay.' };
    }
    const chainFoes = (state.units || []).filter((unit) => {
      if (unit.hp <= 0 || unit.id === target.id || unit.faction === attacker.faction) return false;
      const dist = Math.abs(unit.col - target.col) + Math.abs(unit.row - target.row);
      const uTile = state.board?.tiles?.[unit.row]?.[unit.col];
      return dist === 1 && (unit.clayed || uTile?.terrain === 'clay');
    });
    const triggered = Boolean(target.clayed) || chainFoes.length > 0;
    const doctrineBoost = state.campaign?.shatterBonus || 0;
    const totalBonus = triggered ? 8 + doctrineBoost + chainFoes.length * 4 : 0;
    return {
      triggered,
      comboId: 'glaze_shatter',
      bonusDamage: totalBonus,
      statusEffect: 'shatter_chain_splash',
      hitBonus: chainFoes.length > 0 ? 5 : 0,
      affectedUnitIds: triggered ? [target.id, ...chainFoes.map((u) => u.id)] : [],
      reason: triggered ? `Detonates Wet Glaze across ${1 + chainFoes.length} linked raider(s).` : 'No vitrifiable glaze contact.',
    };
  },
};

export const combo02CrucibleLedgeDrop = {
  id: 'crucible_ledge_drop',
  name: 'Crucible Ledge Drop',
  triggerAbilities: ['crucible_shove', 'fissure_drop'],
  requiredTerrain: ['slate', 'fissure', 'kiln_bridge'],
  bonusDamage: 12,
  statusEffect: 'drop_shock_burn',
  tacticalSummary: 'Drives an elevated enemy off a parapet or Glaze Bridge down onto lower slate or straight into a Molten Fissure.',
  elevationRequirement: 'Attacker elevation >= target or target standing adjacent to drop lip',
  setupSteps: [
    'Bait frontline guards onto L1/L2 ridges or narrow Kiln Bridges.',
    'Position Pike-Turner behind target aligned with a lower elevation tile or Molten Fissure.',
    'Execute Crucible Shove or Fissure Drop for massive elevation fall and magma shock.',
  ],
  counterplayRisk: 'Fails to push if landing square is blocked by a Celadon Wall or allied unit.',
  synergyDoctrines: ['crucible_leverage', 'vitreous_haste', 'flank_kiln_oath'],
  sectorHighlights: [3, 7, 10, 17],
  visualCue: 'Amber drop-arc vector arrow terminating in glowing fissure ring.',
  audioCue: 'playCrucibleShove',
  evaluateComboTrigger(state, attacker, target, tile) {
    if (!state || !attacker || !target || target.hp <= 0 || target.faction === attacker.faction) {
      return { triggered: false, comboId: 'crucible_ledge_drop', bonusDamage: 0, statusEffect: 'drop_shock_burn', hitBonus: 0, affectedUnitIds: [], reason: 'Invalid drop target.' };
    }
    const dx = target.col - attacker.col;
    const dy = target.row - attacker.row;
    const dc = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
    const dr = dc === 0 ? Math.sign(dy) : 0;
    const destCol = target.col + dc;
    const destRow = target.row + dr;
    const destTile = state.board?.tiles?.[destRow]?.[destCol];
    const occ = (state.units || []).some((u) => u.hp > 0 && u.col === destCol && u.row === destRow);
    if (!destTile || occ || destTile.terrain === 'celadon' || destTile.sealed) {
      return { triggered: false, comboId: 'crucible_ledge_drop', bonusDamage: 0, statusEffect: 'drop_shock_burn', hitBonus: 0, affectedUnitIds: [], reason: 'Drop tile blocked or missing.' };
    }
    const targetElev = tile?.elevation ?? state.board?.tiles?.[target.row]?.[target.col]?.elevation ?? 0;
    const elevDrop = Math.max(0, targetElev - (destTile.elevation || 0));
    const hazard = destTile.terrain === 'fissure' || destTile.terrain === 'kiln' || destTile.terrain === 'slag_pit';
    const triggered = elevDrop > 0 || hazard;
    const bonusDamage = (elevDrop > 0 ? 6 : 0) + (hazard ? 6 : 0);
    return {
      triggered,
      comboId: 'crucible_ledge_drop',
      bonusDamage,
      statusEffect: 'drop_shock_burn',
      hitBonus: triggered ? 6 : 0,
      affectedUnitIds: triggered ? [target.id] : [],
      reason: triggered ? `Ledge Drop of ${elevDrop} tier(s)${hazard ? ' into live thermal hazard' : ''}.` : 'Target has level safe footing behind it.',
    };
  },
};

export const combo03KilnWallTrap = {
  id: 'kiln_wall_trap',
  name: 'Kiln Wall Trap',
  triggerAbilities: ['kiln_jet', 'crucible_shove', 'crucible_seal', 'slag_breaker'],
  requiredTerrain: ['celadon', 'sealed_gate'],
  bonusDamage: 8,
  statusEffect: 'wall_pinned',
  tacticalSummary: 'Bakes Celadon walls behind an advancing raider and slams them back against the hardened ceramic face.',
  elevationRequirement: 'Target adjacent to Celadon Wall or Sealed Gate',
  setupSteps: [
    'Use Kiln Jet to harden trailing Wet Clay directly behind enemy squad.',
    'Engage with Glaze-Warden or Pike-Turner to smash target into the newly baked wall.',
    'Pin remaining flankers inside the sealed pocket.',
  ],
  counterplayRisk: 'Glaze-Breakers can chip unsealed Celadon tiles if left alive after impact.',
  synergyDoctrines: ['seal_east_gate', 'foundry_lockdown', 'crucible_leverage'],
  sectorHighlights: [4, 6, 15, 18],
  visualCue: 'Teal impact shockwave flattening against extruded Celadon block.',
  audioCue: 'playGateGong',
  evaluateComboTrigger(state, attacker, target, tile) {
    if (!state || !attacker || !target || target.hp <= 0 || target.faction === attacker.faction) {
      return { triggered: false, comboId: 'kiln_wall_trap', bonusDamage: 0, statusEffect: 'wall_pinned', hitBonus: 0, affectedUnitIds: [], reason: 'Needs enemy target.' };
    }
    let wallCount = 0;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = state.board?.tiles?.[target.row + dr]?.[target.col + dc];
      if (n && (n.terrain === 'celadon' || n.sealed)) wallCount += 1;
    }
    const triggered = wallCount >= 1;
    const bonusDamage = triggered ? 5 + Math.min(6, wallCount * 3) : 0;
    return {
      triggered,
      comboId: 'kiln_wall_trap',
      bonusDamage,
      statusEffect: 'wall_pinned',
      hitBonus: wallCount >= 2 ? 10 : 5,
      affectedUnitIds: triggered ? [target.id] : [],
      reason: triggered ? `Target pinned against ${wallCount} Celadon Wall face(s).` : 'No adjacent Celadon Walls.',
    };
  },
};

export const combo04VentFlashDetonation = {
  id: 'vent_flash_detonation',
  name: 'Vent Flash Detonation',
  triggerAbilities: ['kiln_jet', 'ember_cone', 'thermal_surge', 'vent_draft_pull'],
  requiredTerrain: ['kiln', 'fissure'],
  bonusDamage: 10,
  statusEffect: 'superheated_flash',
  tacticalSummary: 'Threads a thermal ability across an active Kiln Vent to ignite a pressure flash scorching all foes within 1 tile.',
  elevationRequirement: 'Target standing on or orthogonally adjacent to Kiln Vent',
  setupSteps: [
    'Pull or shove enemy raiders within 1 tile of an open Kiln Vent.',
    'Trigger Ember Cone, Kiln Jet, or Thermal Surge across the vent grate.',
    'Chain adjacent Wet Clay detonation if any target is coated.',
  ],
  counterplayRisk: 'Friendly melee units standing adjacent to the vent risk passive surge burn.',
  synergyDoctrines: ['overcharge_bellows', 'rapid_draft_cadence'],
  sectorHighlights: [4, 8, 12, 19],
  visualCue: 'Golden pressure rings expanding outward from glowing floor vent grate.',
  audioCue: 'playKilnJet',
  evaluateComboTrigger(state, attacker, target, tile) {
    if (!state || !attacker || !target || target.hp <= 0 || target.faction === attacker.faction) {
      return { triggered: false, comboId: 'vent_flash_detonation', bonusDamage: 0, statusEffect: 'superheated_flash', hitBonus: 0, affectedUnitIds: [], reason: 'Invalid target.' };
    }
    const tTile = tile || state.board?.tiles?.[target.row]?.[target.col];
    let ventHits = tTile?.terrain === 'kiln' || tTile?.terrain === 'fissure' ? 1 : 0;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = state.board?.tiles?.[target.row + dr]?.[target.col + dc];
      if (n && (n.terrain === 'kiln' || n.terrain === 'fissure')) ventHits += 1;
    }
    const triggered = ventHits > 0;
    const nearbyFoes = triggered
      ? (state.units || []).filter((u) => u.hp > 0 && u.faction !== attacker.faction && Math.abs(u.col - target.col) + Math.abs(u.row - target.row) <= 1).map((u) => u.id)
      : [];
    return {
      triggered,
      comboId: 'vent_flash_detonation',
      bonusDamage: triggered ? 6 + Math.min(6, ventHits * 2) : 0,
      statusEffect: 'superheated_flash',
      hitBonus: triggered ? 6 : 0,
      affectedUnitIds: nearbyFoes,
      reason: triggered ? `Kiln Vent updraft amplifies thermal flash across ${nearbyFoes.length} foe(s).` : 'No adjacent Kiln Vent or Fissure.',
    };
  },
};

export const combo05SlipPinAmbush = {
  id: 'slip_pin_ambush',
  name: 'Slip Pin Ambush',
  triggerAbilities: ['slip_cast', 'terracotta_snare', 'glaze_skid', 'parapet_pin'],
  requiredTerrain: ['clay', 'slag_pit'],
  bonusDamage: 6,
  statusEffect: 'evade_stripped',
  tacticalSummary: 'Coats fast Torch-Skirmishers or Shard-Reavers in slick clay before pinning them from L2 elevation.',
  elevationRequirement: 'Target inside Wet Clay or Slag Pit',
  setupSteps: [
    'Target fast flankers with Terracotta Snare or Slip Splash as they cross low tiles.',
    'Follow immediately with Parapet Pin or Shard Volley before evade recovers.',
  ],
  counterplayRisk: 'Target may escape on next turn if not finished or walled off.',
  synergyDoctrines: ['slip_reservoir', 'high_terrace_optics'],
  sectorHighlights: [2, 5, 13],
  visualCue: 'Copper mud splash rings paired with locked target reticle.',
  audioCue: 'playSlipCast',
  evaluateComboTrigger(state, attacker, target, tile) {
    if (!state || !attacker || !target || target.hp <= 0 || target.faction === attacker.faction) {
      return { triggered: false, comboId: 'slip_pin_ambush', bonusDamage: 0, statusEffect: 'evade_stripped', hitBonus: 0, affectedUnitIds: [], reason: 'Needs enemy target.' };
    }
    const cur = tile || state.board?.tiles?.[target.row]?.[target.col];
    const bogged = Boolean(target.clayed || cur?.terrain === 'clay' || cur?.terrain === 'slag_pit');
    return {
      triggered: bogged,
      comboId: 'slip_pin_ambush',
      bonusDamage: bogged ? 6 : 0,
      statusEffect: 'evade_stripped',
      hitBonus: bogged ? 15 : 0,
      affectedUnitIds: bogged ? [target.id] : [],
      reason: bogged ? 'Bogged target loses evasion (+15% Hit, +6 DMG).' : 'Target has dry footing.',
    };
  },
};

export const combo06CeladonRicochet = {
  id: 'celadon_ricochet',
  name: 'Celadon Ricochet',
  triggerAbilities: ['shard_volley', 'prism_lance', 'parapet_pin'],
  requiredTerrain: ['celadon', 'glazed_causeway'],
  bonusDamage: 7,
  statusEffect: 'prism_refraction',
  tacticalSummary: 'Bank crystalline bolts off glazed Celadon surfaces from elevated ridges to bypass enemy shield angles.',
  elevationRequirement: 'Attacker elevation >= 1 and Celadon surface within 2 tiles of target',
  setupSteps: [
    'Claim L1/L2 parapet tiles with Shard-Slinger or Prism-Crossbow.',
    'Angle shots past baked Celadon walls bordering entrenched raiders.',
  ],
  counterplayRisk: 'Loses bonus if firing uphill from L0 pits.',
  synergyDoctrines: ['high_terrace_optics', 'flank_kiln_oath'],
  sectorHighlights: [7, 14, 17, 22],
  visualCue: 'Crisp cyan crystalline refraction line glancing off wall corner.',
  audioCue: 'playShardVolley',
  evaluateComboTrigger(state, attacker, target) {
    if (!state || !attacker || !target || target.hp <= 0 || target.faction === attacker.faction) {
      return { triggered: false, comboId: 'celadon_ricochet', bonusDamage: 0, statusEffect: 'prism_refraction', hitBonus: 0, affectedUnitIds: [], reason: 'Invalid target.' };
    }
    const atkElev = state.board?.tiles?.[attacker.row]?.[attacker.col]?.elevation || 0;
    const nearGlaze = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => {
      const n = state.board?.tiles?.[target.row + dr]?.[target.col + dc];
      return n && (n.terrain === 'celadon' || n.terrain === 'glazed_causeway');
    });
    const triggered = atkElev >= 1 && nearGlaze;
    return {
      triggered,
      comboId: 'celadon_ricochet',
      bonusDamage: triggered ? 7 : 0,
      statusEffect: 'prism_refraction',
      hitBonus: triggered ? 12 : 0,
      affectedUnitIds: triggered ? [target.id] : [],
      reason: triggered ? 'Elevated shot refracts off glazed Celadon (+12% Hit, +7 DMG).' : 'Requires elevated shooter and glazed surface near target.',
    };
  },
};

export const combo07AshBlindFlank = {
  id: 'ash_blind_flank',
  name: 'Ash Blind Flank',
  triggerAbilities: ['cinder_mist', 'pike_thrust', 'crucible_shove'],
  requiredTerrain: ['ash_drift'],
  bonusDamage: 6,
  statusEffect: 'flank_blinded',
  tacticalSummary: 'Uses Ash Drift concealment or Cinder Mist clouds to slip behind raiders for guaranteed +15% Flank bonuses.',
  elevationRequirement: 'Attacker or ally adjacent to Ash Drift / flanking target',
  setupSteps: [
    'Move vanguard through Ash Drift banks or drop Cinder Mist on approach.',
    'Pin enemy from opposite cardinal side with a second Guild ally.',
  ],
  counterplayRisk: 'Thermal jets burn away Ash Drift cover.',
  synergyDoctrines: ['soot_screen_curtain', 'flank_kiln_oath'],
  sectorHighlights: [6, 9, 11, 14],
  visualCue: 'Smoky slate trail linking flanking Guild allies across target tile.',
  audioCue: 'playPikeStrike',
  evaluateComboTrigger(state, attacker, target) {
    if (!state || !attacker || !target || target.hp <= 0 || target.faction === attacker.faction) {
      return { triggered: false, comboId: 'ash_blind_flank', bonusDamage: 0, statusEffect: 'flank_blinded', hitBonus: 0, affectedUnitIds: [], reason: 'Invalid target.' };
    }
    const atkTile = state.board?.tiles?.[attacker.row]?.[attacker.col];
    const allyFlanking = (state.units || []).some((u) => {
      if (u.hp <= 0 || u.id === attacker.id || u.faction !== attacker.faction) return false;
      return Math.abs(u.col - target.col) + Math.abs(u.row - target.row) === 1;
    });
    const triggered = allyFlanking || atkTile?.terrain === 'ash_drift';
    return {
      triggered,
      comboId: 'ash_blind_flank',
      bonusDamage: triggered ? (allyFlanking && atkTile?.terrain === 'ash_drift' ? 9 : 6) : 0,
      statusEffect: 'flank_blinded',
      hitBonus: triggered ? 15 : 0,
      affectedUnitIds: triggered ? [target.id] : [],
      reason: triggered ? 'Concealed flank strikes blindside target (+15% Hit).' : 'Requires Ash Drift cover or flanking ally.',
    };
  },
};

export const combo08MoltenSurgeCascade = {
  id: 'molten_surge_cascade',
  name: 'Molten Surge Cascade',
  triggerAbilities: ['thermal_surge', 'kiln_mortar', 'shatter_nova'],
  requiredTerrain: ['fissure', 'slag_pit', 'kiln'],
  bonusDamage: 11,
  statusEffect: 'molten_cascade',
  tacticalSummary: 'Synchronizes Thermal Surge or Kiln Mortar with boss-era Molten Fissures and Wet Clay to erupt across entire rooms.',
  elevationRequirement: 'Target within 2 tiles of Fissure or Slag Pit while Clayed',
  setupSteps: [
    'Coat cluster near Fissure vents right before Kiln Surge turn.',
    'Ignite Thermal Surge or Shatter Nova to overlap clay shatter and magma eruption.',
  ],
  counterplayRisk: 'High self-heat; ensure Kiln-Mender has Mend Glaze ready.',
  synergyDoctrines: ['vitrified_shrapnel', 'overcharge_bellows', 'rapid_draft_cadence'],
  sectorHighlights: [12, 16, 20, 23, 24],
  visualCue: 'Dual teal-and-crimson magma shockwave across adjoining hazard tiles.',
  audioCue: 'playShatterBurst',
  evaluateComboTrigger(state, attacker, target, tile) {
    if (!state || !attacker || !target || target.hp <= 0 || target.faction === attacker.faction) {
      return { triggered: false, comboId: 'molten_surge_cascade', bonusDamage: 0, statusEffect: 'molten_cascade', hitBonus: 0, affectedUnitIds: [], reason: 'Needs enemy target.' };
    }
    const cur = tile || state.board?.tiles?.[target.row]?.[target.col];
    const hasMagma = cur?.terrain === 'fissure' || cur?.terrain === 'slag_pit' ||
      [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => {
        const n = state.board?.tiles?.[target.row + dr]?.[target.col + dc];
        return n && (n.terrain === 'fissure' || n.terrain === 'slag_pit');
      });
    const triggered = Boolean(hasMagma && (target.clayed || cur?.terrain === 'clay'));
    return {
      triggered,
      comboId: 'molten_surge_cascade',
      bonusDamage: triggered ? 11 + (state.campaign?.shatterBonus || 0) : 0,
      statusEffect: 'molten_cascade',
      hitBonus: triggered ? 8 : 0,
      affectedUnitIds: triggered ? [target.id] : [],
      reason: triggered ? 'Glaze shatter ignites adjacent molten magma cascade!' : 'Requires both Clay coat and nearby Magma Fissure.',
    };
  },
};

export const COMBOS_CATALOG = [
  combo01GlazeShatter,
  combo02CrucibleLedgeDrop,
  combo03KilnWallTrap,
  combo04VentFlashDetonation,
  combo05SlipPinAmbush,
  combo06CeladonRicochet,
  combo07AshBlindFlank,
  combo08MoltenSurgeCascade,
];
