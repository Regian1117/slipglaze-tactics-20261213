/**
 * Crucible Vaults Biome Catalog (Sectors 9-16).
 * Mid-campaign volcanic vaults introducing Ash Drifts, Molten Fissures,
 * elevated sniper towers, and the Act II boss Molten Colossus.
 */

function applyVaultSeal(board, col, row, gateId, gateLabel, notes, msg) {
  const tile = board?.tiles?.[row]?.[col];
  if (!tile) return 0;
  tile.terrain = 'celadon';
  tile.sealed = true;
  tile.baked = true;
  tile.gateId = gateId;
  tile.gateLabel = gateLabel;
  notes.push(msg);
  return 1;
}

export function evaluateCruciblePressureWave(board, turnNumber, campaignState) {
  if (!board?.tiles) return { fissureTiles: 0, ventTiles: 0, ashTiles: 0, pressureStage: 'calm' };
  let fissureTiles = 0;
  let ventTiles = 0;
  let ashTiles = 0;
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const t = board.tiles[r]?.[c];
      if (!t) continue;
      if (t.terrain === 'fissure') fissureTiles += 1;
      else if (t.terrain === 'kiln') ventTiles += 1;
      else if (t.terrain === 'ash_drift') ashTiles += 1;
    }
  }
  const cycle = campaignState?.rapidDraft ? 2 : 3;
  const erupting = turnNumber > 0 && turnNumber % cycle === 0;
  return {
    biome: 'crucible_vaults',
    fissureTiles,
    ventTiles,
    ashTiles,
    erupting,
    pressureStage: erupting ? 'crucible_eruption' : 'pressurizing',
    damagePerVentAdjacent: erupting ? 6 : 0,
  };
}

export const sector09AshBasin = {
  id: 'sector_09_ash_basin',
  sectorNumber: 9,
  biome: 'crucible_vaults',
  biomeName: 'Crucible Vaults',
  title: 'Ash Basin Caldera',
  tacticalBrief: 'Cut sightlines through loose ash banks while pushing raiders into glowing perimeter vents.',
  architecturalNotes: 'A sunken volcanic ash bowl ringed by stepped obsidian terraces and pressurized floor vents.',
  parTurns: 7,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 1, 1, 1, 1, 1, 2, 2],
    [2, 1, 0, 0, 0, 0, 0, 1, 2],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [2, 1, 0, 0, 0, 0, 0, 1, 2],
    [2, 2, 1, 1, 1, 1, 1, 2, 2],
  ],
  wetClayTiles: [[3, 3], [4, 2], [4, 4], [5, 3]],
  celadonWallTiles: [[3, 1], [5, 5]],
  kilnVentTiles: [[2, 3], [6, 2], [6, 4]],
  fissureTiles: [[4, 3]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'ASH GATE' }],
  raiderSquad: [
    { role: 'ash_pick', name: 'Caldera Pick', sprite: 'foe-ash-pick.webp', col: 5, row: 2, hp: 20, atk: 8 },
    { role: 'soot_sapper', name: 'Caldera Sapper', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 4, hp: 19, atk: 9 },
    { role: 'char_crossbow', name: 'Rim Crossbow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 0, hp: 18, atk: 9 },
    { role: 'slag_lancer', name: 'Vault Lancer', sprite: 'foe-ash-pick.webp', col: 6, row: 3, hp: 21, atk: 9 },
    { role: 'bellows_hound', name: 'Ash Hound', sprite: 'foe-ash-pick.webp', col: 7, row: 5, hp: 17, atk: 8 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'torch_skirmisher', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Central Molten Fissure & Ash Obscuration',
    surgeEffect: 'Kiln Vents ignite every 3 turns, dealing 6 damage to adjacent units.',
    highGroundControl: 'Outer Caldera Rim (L2) overlooks the bowl; stay off rim edges when Lancers threaten shove.',
  },
  recommendedSquad: ['kiln_stoker', 'pike_turner', 'shard_slinger', 'kiln_mender'],
  comboOpportunities: ['ash_blind_flank', 'vent_flash_detonation'],
  winConditions: { primary: 'Clear Ash Basin Raiders', bonusObjective: 'Shove 1 enemy into central Fissure (4,3)' },
  ambientAudioProfile: { bed: 'ash_wind_vault', surgeTone: 'magma_pulse', dangerLevel: 3 },
  elevationControlNotes: {
    bestGuildPerches: 'Western L2 rim (0,0)-(1,0) and (0,6)-(1,6) provide elevated sniper fire across the ash bowl.',
    raiderThreatPerches: 'Rim Crossbow (7,0) commands the northern slope with +15% accuracy into low caldera tiles.',
    shoveDropVectors: 'Crucible Shove Vault Lancer (6,3) directly west onto central Molten Fissure (4,3).',
    sightlineBreaks: 'Use (3,1)/(5,5) Celadon pillars and central ash drifts to break Rim Crossbow shots.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Advance off rim edges carefully so Vault Lancer cannot shove Guild units onto fissures.',
    wallBakeTargets: 'Bake (3,3) or (5,3) for central shield while preserving fissure access at (4,3).',
    flankWatch: 'Ash Hound (7,5) sprints fast across the southern rim; slow it early with Slip Cast.',
    clayComboSetup: 'Link (4,2)-(4,4) wet clay tiles around central Fissure for twin Shatter + Fissure kill.',
  },
  encounterTactics: {
    primaryThreat: 'Ash Drift concealment masking Caldera Sapper (5,4) and Rim Crossbow (7,0).',
    counterplaySequence: 'Disperse Ash Drifts -> Shove Lancer into Fissure -> Pin Hound -> Clear Rim Bow.',
    reinforcementResponse: 'Turn 4 Torch-Skirmisher spawns at Ash Gate (8,3) unless East Gate is vitrified.',
    surgeTimingRule: 'Turn 3 vents (2,3), (6,2), (6,4) blast adjacent tiles for 6 thermal DMG.',
  },
  victoryAuditProfile: {
    sRankTurns: 7,
    wallGoal: 2,
    shatterGoal: 3,
    commanderNote: 'Ash Basin victory proves mastery over concealment negation and fissure shoves.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += applyVaultSeal(board, 8, 3, 'east', 'ASH GATE', notes, 'Ash Gate vitrified into permanent eastern shield');
    }
    if (board?.tiles?.[2]?.[3] && board.tiles[2][3].terrain === 'slate') {
      board.tiles[2][3].terrain = 'ash_drift';
      notes.push('Loose Ash Drift masks northern bowl approach');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_09_ash_basin', mutatedCount, activeNotes: notes };
  },
};

export const sector10SplitIslands = {
  id: 'sector_10_split_islands',
  sectorNumber: 10,
  biome: 'crucible_vaults',
  biomeName: 'Crucible Vaults',
  title: 'Split Crucible Islands',
  tacticalBrief: 'Cross the narrow central kiln bridges before Shard-Reavers sever your isolated vanguard.',
  architecturalNotes: 'Two separated slate plateaus suspended over a continuous magma seam linked only by two twin bridges.',
  parTurns: 7,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 2, 1, 0, 1, 0, 1, 2, 1],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 2, 1, 0, 1, 0, 1, 2, 1],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
  ],
  wetClayTiles: [[2, 1], [2, 5], [6, 1], [6, 5]],
  celadonWallTiles: [[4, 2], [4, 4]],
  kilnVentTiles: [[4, 3], [7, 3]],
  fissureTiles: [[3, 0], [3, 2], [3, 3], [3, 4], [3, 6], [5, 0], [5, 2], [5, 3], [5, 4], [5, 6]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'ISLAND SPAN' }],
  raiderSquad: [
    { role: 'shard_reaver', name: 'Bridge Reaver', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 1, hp: 21, atk: 9 },
    { role: 'shard_reaver', name: 'South Reaver', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 5, hp: 21, atk: 9 },
    { role: 'cinder_marksman', name: 'East Plateau Bow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 1, hp: 18, atk: 9 },
    { role: 'crucible_guard', name: 'Span Guard', sprite: 'foe-kiln-crusher.webp', col: 6, row: 3, hp: 27, atk: 10 },
    { role: 'pyre_bomber', name: 'Span Bomber', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 5, hp: 19, atk: 10 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'bellows_hound', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Twin Chasm Fissure Trenches',
    surgeEffect: 'Shoves along col 3 or col 5 deal automatic Fissure Drop damage.',
    highGroundControl: 'Bridge anchors (4,1) and (4,5) act as mandatory chokepoints across the magma trench.',
  },
  recommendedSquad: ['pike_turner', 'shard_slinger', 'glaze_warden', 'kiln_stoker'],
  comboOpportunities: ['crucible_ledge_drop', 'glaze_shatter'],
  winConditions: { primary: 'Capture East Island', bonusObjective: 'Drop 2 raiders into the chasm fissures' },
  ambientAudioProfile: { bed: 'deep_chasm_rumble', surgeTone: 'bridge_clang', dangerLevel: 4 },
  elevationControlNotes: {
    bestGuildPerches: 'West plateau L2 peak (1,1) and (1,5) cover both bridge mouths simultaneously.',
    raiderThreatPerches: 'East Plateau Bow (7,1) and Span Bomber (7,5) punish static bridge crossings.',
    shoveDropVectors: 'Any perpendicular shove on col 4 bridges hurls raiders straight into col 3/col 5 fissures.',
    sightlineBreaks: 'Bridge anchor pillars (4,2) and (4,4) shield crossing units from mid-board crossfire.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Claim North Bridge (4,1) with Warden and South Bridge (4,5) with Pike-Turner.',
    wallBakeTargets: 'Do NOT seal bridge mouths (4,1)/(4,5); bake flank clay at (2,1) or (6,1) instead.',
    flankWatch: 'Twin Shard-Reavers (6,1) and (6,5) leap across bridge chokes toward Mender.',
    clayComboSetup: 'Coat Bridge Reaver on (6,1) clay and drop Span Guard (6,3) toward chasm seam.',
  },
  encounterTactics: {
    primaryThreat: 'Chokepoint gridlock on Twin Bridges under Span Bomber (7,5) AoE pressure.',
    counterplaySequence: 'Hold bridgeheads -> Shove Reavers into seam -> Stagger crossing -> Snipe Bomber.',
    reinforcementResponse: 'Turn 4 Bellows Hound rushes from Island Span (8,3); keep East approach clear.',
    surgeTimingRule: 'Vents at (4,3) and (7,3) threaten tight bridge exits on every 3rd turn.',
  },
  victoryAuditProfile: {
    sRankTurns: 7,
    wallGoal: 2,
    shatterGoal: 2,
    commanderNote: 'Twin Island crossing rewards decisive displacement over brute-force bridge attrition.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (board?.tiles?.[1]?.[4] && board?.tiles?.[5]?.[4]) {
      board.tiles[1][4].terrain = 'kiln_bridge';
      board.tiles[5][4].terrain = 'kiln_bridge';
      notes.push('Twin Kiln Bridges link West and East plateaus');
      mutatedCount += 2;
    }
    if (sealed.east) {
      mutatedCount += applyVaultSeal(board, 8, 3, 'east', 'ISLAND SPAN', notes, 'East Island Span sealed');
    }
    return { sectorId: 'sector_10_split_islands', mutatedCount, activeNotes: notes };
  },
};

export const sector11SniperTowers = {
  id: 'sector_11_sniper_towers',
  sectorNumber: 11,
  biome: 'crucible_vaults',
  biomeName: 'Crucible Vaults',
  title: 'High-Fire Sniper Towers',
  tacticalBrief: 'Raise Celadon screen walls across the courtyard before twin Char-Crossbow nests pick off your cast.',
  architecturalNotes: 'Twin fortified L2 watchtowers anchor the eastern perimeter above a sunken central courtyard.',
  parTurns: 7,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 0, 0, 0, 0, 2, 2, 2],
    [1, 0, 0, 0, 0, 0, 2, 2, 2],
    [0, 0, 0, 1, 0, 0, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 0, 0, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 2, 2, 2],
    [1, 1, 0, 0, 0, 0, 2, 2, 2],
  ],
  wetClayTiles: [[3, 1], [3, 5], [4, 2], [4, 4], [5, 3]],
  celadonWallTiles: [[3, 2], [3, 4]],
  kilnVentTiles: [[5, 1], [5, 5]],
  fissureTiles: [[6, 3]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'TOWER GATE' }],
  raiderSquad: [
    { role: 'char_crossbow', name: 'North Tower Bow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 0, hp: 19, atk: 10 },
    { role: 'char_crossbow', name: 'South Tower Bow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 6, hp: 19, atk: 10 },
    { role: 'glaze_breaker', name: 'Tower Escort', sprite: 'foe-kiln-crusher.webp', col: 5, row: 3, hp: 26, atk: 10 },
    { role: 'ash_pick', name: 'North Climber', sprite: 'foe-ash-pick.webp', col: 5, row: 1, hp: 20, atk: 8 },
    { role: 'torch_skirmisher', name: 'South Flanker', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 5, hp: 19, atk: 8 },
  ],
  reinforcementWaves: [
    { turn: 3, gateId: 'east', units: [{ role: 'cinder_marksman', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Crossfire L2 Sniper Elevation (+15% Enemy Hit)',
    surgeEffect: 'Baking column 4 clay erects mid-field Celadon blinds blocking sniper LOS.',
    highGroundControl: 'West corner stacks (0,0) and (0,6) let Shard-Slinger duel tower crossbows on equal height.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'shard_slinger', 'slip_caster'],
  comboOpportunities: ['kiln_wall_trap', 'ash_blind_flank'],
  winConditions: { primary: 'Silence both Sniper Towers', bonusObjective: 'Zero hits taken from Char-Crossbows by using Celadon cover' },
  ambientAudioProfile: { bed: 'vault_draught_whistle', surgeTone: 'bowstring_twang', dangerLevel: 4 },
  elevationControlNotes: {
    bestGuildPerches: 'Western L1 corner stacks (0,0) and (0,6) create counter-battery firing nests.',
    raiderThreatPerches: 'Twin L2 eastern towers (7,0) and (7,6) hold +15% elevation over the courtyard.',
    shoveDropVectors: 'Knock climbing North Climber (5,1) or Tower Escort (5,3) into Fissure (6,3).',
    sightlineBreaks: 'Baking (4,2)-(4,4) clay erects a mid-field screen wall breaking both sniper sightlines.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Fire Kiln Jet down col 4 immediately to erect Celadon blinds before Turn 2 volleys.',
    wallBakeTargets: 'Bake (4,2), (4,4), and (5,3) to mask low-ground movement across the yard.',
    flankWatch: 'Tower Escort Glaze-Breaker (5,3) rushes forward specifically to shatter your midfield wall.',
    clayComboSetup: 'Prime Glaze-Breaker on (5,3) clay while shielding behind (3,2)/(3,4) Celadon.',
  },
  encounterTactics: {
    primaryThreat: 'Relentless L2 Char-Crossbow crossfire combined with Glaze-Breaker wall demolition.',
    counterplaySequence: 'Raise col 4 screen -> Burst Glaze-Breaker -> Advance under cover -> Storm towers.',
    reinforcementResponse: 'Turn 3 Cinder-Marksman spawns at Tower Gate (8,3); keep midfield cover intact.',
    surgeTimingRule: 'Vents at (5,1) and (5,5) punish flanking climbs up the eastern tower stairs.',
  },
  victoryAuditProfile: {
    sRankTurns: 7,
    wallGoal: 3,
    shatterGoal: 2,
    commanderNote: 'Sniper Tower assault proves the decisive value of reactive Celadon terrain engineering.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += applyVaultSeal(board, 8, 3, 'east', 'TOWER GATE', notes, 'Tower Gate locked against reinforcements');
    }
    if ((campaignState?.coverBonus || 0) >= 2 && board?.tiles?.[3]?.[4]) {
      board.tiles[3][4].terrain = 'celadon';
      notes.push('Doctrine masonry raised extra mid-lane Celadon pillar');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_11_sniper_towers', mutatedCount, activeNotes: notes };
  },
};

export const sector12FissureVault = {
  id: 'sector_12_fissure_vault',
  sectorNumber: 12,
  biome: 'crucible_vaults',
  biomeName: 'Crucible Vaults',
  title: 'Molten Fissure Vault',
  tacticalBrief: 'Leverage Crucible Shove and Vent Draft Pull along cracked magma fissures guarding the vault core.',
  architecturalNotes: 'Criss-crossing subterranean magma fissures scar a tight obsidian vault hall.',
  parTurns: 7,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 1, 1, 0, 1, 1, 1, 1],
    [1, 0, 0, 1, 0, 1, 0, 0, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 0, 0, 1, 0, 0, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 0, 0, 1, 0, 1, 0, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 1],
  ],
  wetClayTiles: [[2, 2], [2, 4], [5, 2], [5, 4]],
  celadonWallTiles: [[3, 1], [3, 5], [5, 1], [5, 5]],
  kilnVentTiles: [[4, 0], [4, 6]],
  fissureTiles: [[4, 1], [4, 2], [4, 4], [4, 5], [6, 3]],
  gateTiles: [{ col: 0, row: 3, gateId: 'west', label: 'VAULT LOCK' }],
  raiderSquad: [
    { role: 'kiln_crusher', name: 'Vault Crusher', sprite: 'foe-kiln-crusher.webp', col: 5, row: 3, hp: 28, atk: 10 },
    { role: 'slag_lancer', name: 'Fissure Lancer', sprite: 'foe-ash-pick.webp', col: 6, row: 2, hp: 21, atk: 9 },
    { role: 'slag_lancer', name: 'Magma Lancer', sprite: 'foe-ash-pick.webp', col: 6, row: 4, hp: 21, atk: 9 },
    { role: 'pyre_bomber', name: 'Vault Bomber', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 1, hp: 19, atk: 10 },
    { role: 'soot_sapper', name: 'Vent Sapper', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 5, hp: 19, atk: 9 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'west', units: [{ role: 'ash_pick', col: 0, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Central Magma Seam (col 4)',
    surgeEffect: 'Any raider shoved into col 4 takes +6 Fissure burn and falls out of counter range.',
    highGroundControl: 'Central pillar (4,3) is L1 safe stone surrounded by magma — ideal Pike-Turner anchor.',
  },
  recommendedSquad: ['pike_turner', 'kiln_stoker', 'glaze_warden', 'kiln_mender'],
  comboOpportunities: ['crucible_ledge_drop', 'molten_surge_cascade'],
  winConditions: { primary: 'Purge the Fissure Vault', bonusObjective: 'Defeat 2 raiders via Fissure burn or Ledge Drop' },
  ambientAudioProfile: { bed: 'molten_crust_crack', surgeTone: 'lava_vent_roar', dangerLevel: 4 },
  elevationControlNotes: {
    bestGuildPerches: 'Central safe L1 island (4,3) controls shove angles across the col 4 magma seam.',
    raiderThreatPerches: 'Perimeter L1 ledges (row 0 & row 6) let Vault Bomber lob arcs onto low slate.',
    shoveDropVectors: 'Shove Vault Crusher (5,3) or Slag Lancers directly onto col 4 fissures (4,2)/(4,4).',
    sightlineBreaks: 'Vault pillars (3,1), (3,5), (5,1), (5,5) shield casters against Bomber arcs.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Anchor Glaze-Warden on (3,3) or (4,3) and line up Pike-Turner beside col 4 fissures.',
    wallBakeTargets: 'Bake (2,2)/(2,4) for western flank shield without blocking central shove angles.',
    flankWatch: 'Turn 4 Ash-Pick enters rear Vault Lock (0,3) unless West Gate was sealed earlier.',
    clayComboSetup: 'Use (5,2) and (5,4) wet clay beside (6,3) fissure for cascade burst.',
  },
  encounterTactics: {
    primaryThreat: 'Twin Slag Lancers using 2-tile spear reach across magma seams while Bomber shells.',
    counterplaySequence: 'Shove Crusher into seam -> Break Lancers -> Neutralize Sapper -> Clear Bomber.',
    reinforcementResponse: 'Guard col 0-1 rear corridor prior to Turn 4 if West Vault Lock remains unsealed.',
    surgeTimingRule: 'Vents at (4,0) and (4,6) erupt every 3 turns—keep fights inside rows 2-4.',
  },
  victoryAuditProfile: {
    sRankTurns: 7,
    wallGoal: 2,
    shatterGoal: 3,
    commanderNote: 'Fissure Vault mastery rewards precision positioning around lethal seam edges.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.west) {
      mutatedCount += applyVaultSeal(board, 0, 3, 'west', 'VAULT LOCK', notes, 'West Vault Lock sealed');
    }
    if (board?.tiles?.[3]?.[3] && board.tiles[3][3].terrain === 'slate') {
      board.tiles[3][3].terrain = 'slag_pit';
      notes.push('Slag pool spilled beside central vault seam');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_12_fissure_vault', mutatedCount, activeNotes: notes };
  },
};

export const sector13DualSluice = {
  id: 'sector_13_dual_sluice',
  sectorNumber: 13,
  biome: 'crucible_vaults',
  biomeName: 'Crucible Vaults',
  title: 'Dual Sluice Weir',
  tacticalBrief: 'Seal both upper and lower ceramic weirs to starve the raider flanking loop.',
  architecturalNotes: 'Twin parallel wet clay spillways flank a raised kilnstone island with high-ground archer galleries.',
  parTurns: 8,
  surgeInterval: 3,
  elevationMap: [
    [0, 0, 0, 1, 1, 1, 0, 0, 0],
    [0, 1, 0, 0, 0, 0, 0, 1, 0],
    [1, 1, 0, 0, 1, 0, 0, 1, 1],
    [1, 2, 1, 1, 2, 1, 1, 2, 1],
    [1, 1, 0, 0, 1, 0, 0, 1, 1],
    [0, 1, 0, 0, 0, 0, 0, 1, 0],
    [0, 0, 0, 1, 1, 1, 0, 0, 0],
  ],
  wetClayTiles: [[2, 1], [3, 1], [4, 1], [5, 1], [2, 5], [3, 5], [4, 5], [5, 5]],
  celadonWallTiles: [[3, 2], [5, 4]],
  kilnVentTiles: [[3, 4], [5, 2]],
  fissureTiles: [[6, 0], [6, 6]],
  gateTiles: [
    { col: 8, row: 1, gateId: 'east', label: 'NORTH WEIR' },
    { col: 8, row: 5, gateId: 'foundry', label: 'SOUTH WEIR' },
  ],
  raiderSquad: [
    { role: 'glaze_breaker', name: 'North Breaker', sprite: 'foe-kiln-crusher.webp', col: 5, row: 1, hp: 25, atk: 10 },
    { role: 'shard_reaver', name: 'Center Reaver', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 3, hp: 22, atk: 9 },
    { role: 'char_crossbow', name: 'Weir Marksman', sprite: 'foe-cinder-marksman.webp', col: 7, row: 3, hp: 19, atk: 10 },
    { role: 'torch_skirmisher', name: 'South Skirmisher', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 5, hp: 20, atk: 9 },
    { role: 'bellows_hound', name: 'Sluice Hound', sprite: 'foe-ash-pick.webp', col: 7, row: 1, hp: 17, atk: 8 },
  ],
  reinforcementWaves: [
    { turn: 3, gateId: 'east', units: [{ role: 'ash_pick', col: 8, row: 1 }] },
    { turn: 5, gateId: 'foundry', units: [{ role: 'slag_lancer', col: 8, row: 5 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Twin Slip Spillways (Row 1 & Row 5)',
    surgeEffect: 'A single Kiln Jet down Row 1 or Row 5 bakes up to 3 tiles simultaneously.',
    highGroundControl: 'Central L2 causeway (row 3) bridges both sluices cleanly above clay bog.',
  },
  recommendedSquad: ['kiln_stoker', 'slip_caster', 'glaze_warden', 'shard_slinger'],
  comboOpportunities: ['glaze_shatter', 'slip_pin_ambush'],
  winConditions: { primary: 'Break the Dual Weir Defense', bonusObjective: 'Bake 4+ tiles across the two sluices' },
  ambientAudioProfile: { bed: 'dual_spillway_rush', surgeTone: 'kiln_seal_chord', dangerLevel: 4 },
  elevationControlNotes: {
    bestGuildPerches: 'Central L2 spine (1,3), (4,3), (7,3) dominates both depressed L0 clay spillways.',
    raiderThreatPerches: 'Weir Marksman (7,3) defends the high center causeway with longbow reach.',
    shoveDropVectors: 'Shove Center Reaver (6,3) off the L2 spine into (5,2) vent or Row 1/Row 5 clay.',
    sightlineBreaks: 'Diagonal pillars (3,2) and (5,4) protect center pushers from spillway flankers.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Thread Kiln Jet down Row 1 or Row 5 to bake three spillway clay tiles in one action.',
    wallBakeTargets: 'Seal either Row 1 (2,1)-(5,1) or Row 5 (2,5)-(5,5) to funnel raiders into one lane.',
    flankWatch: 'Sluice Hound (7,1) sprints down whichever spillway remains open.',
    clayComboSetup: 'Prime North Breaker (5,1) on clay before baking the spillway behind it.',
  },
  encounterTactics: {
    primaryThreat: 'Pincer collapse from parallel spillways plus dual weir reinforcement gates.',
    counterplaySequence: 'Wall off one spillway -> Claim L2 center spine -> Shatter Breaker -> Intercept Hound.',
    reinforcementResponse: 'Sealing North (8,1) or South (8,5) Weir shuts down Turn 3/5 waves.',
    surgeTimingRule: 'Turn 3 surge seals remaining empty spillway tiles simultaneously.',
  },
  victoryAuditProfile: {
    sRankTurns: 8,
    wallGoal: 4,
    shatterGoal: 3,
    commanderNote: 'Dual Weir victory showcases multi-tile Kiln Jet terrain sculpting at peak efficiency.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += applyVaultSeal(board, 8, 1, 'east', 'NORTH WEIR', notes, 'North Weir Gate sealed shut');
    }
    if (sealed.foundry) {
      mutatedCount += applyVaultSeal(board, 8, 5, 'foundry', 'SOUTH WEIR', notes, 'South Weir Gate sealed shut');
    }
    return { sectorId: 'sector_13_dual_sluice', mutatedCount, activeNotes: notes };
  },
};

export const sector14CinderPerch = {
  id: 'sector_14_cinder_perch',
  sectorNumber: 14,
  biome: 'crucible_vaults',
  biomeName: 'Crucible Vaults',
  title: 'Cinder Perch Gallery',
  tacticalBrief: 'Dislodge entrenched Pyre-Bombers perched above the glowing cinder gallery.',
  architecturalNotes: 'Terraced gallery balconies descend toward a sunken central smelting pit choked with cinder ash.',
  parTurns: 8,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 2, 1, 1, 2, 2, 2, 2],
    [1, 1, 1, 0, 0, 1, 1, 2, 2],
    [0, 0, 0, 0, 0, 0, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 1, 1, 1],
    [1, 1, 1, 0, 0, 1, 1, 2, 2],
    [2, 2, 2, 1, 1, 2, 2, 2, 2],
  ],
  wetClayTiles: [[3, 2], [4, 3], [3, 4], [5, 3]],
  celadonWallTiles: [[4, 1], [4, 5], [6, 3]],
  kilnVentTiles: [[2, 3], [7, 2], [7, 4]],
  fissureTiles: [[5, 2], [5, 4]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'GALLERY GATE' }],
  raiderSquad: [
    { role: 'pyre_bomber', name: 'North Gallery Bomber', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 0, hp: 20, atk: 11 },
    { role: 'pyre_bomber', name: 'South Gallery Bomber', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 6, hp: 20, atk: 11 },
    { role: 'crucible_guard', name: 'Gallery Warden', sprite: 'foe-kiln-crusher.webp', col: 5, row: 3, hp: 29, atk: 10 },
    { role: 'char_crossbow', name: 'Perch Sniper', sprite: 'foe-cinder-marksman.webp', col: 8, row: 1, hp: 19, atk: 10 },
    { role: 'glaze_breaker', name: 'Gallery Breaker', sprite: 'foe-kiln-crusher.webp', col: 7, row: 5, hp: 25, atk: 10 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'shard_reaver', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'High-Ground Pyre-Bomber Splash',
    surgeEffect: 'Avoid clustering Guild units on the low row 3 gallery floor.',
    highGroundControl: 'Western L2 balconies (0,0 and 0,6) let ranged units snipe East Gallery Bombers.',
  },
  recommendedSquad: ['shard_slinger', 'pike_turner', 'kiln_mender', 'glaze_warden'],
  comboOpportunities: ['crucible_ledge_drop', 'celadon_ricochet'],
  winConditions: { primary: 'Clear Cinder Perch Gallery', bonusObjective: 'Finish with all Guild units above 50% HP' },
  ambientAudioProfile: { bed: 'cinder_gallery_crack', surgeTone: 'pyre_blast_thump', dangerLevel: 4 },
  elevationControlNotes: {
    bestGuildPerches: 'Western L2 balconies (0,0)-(2,0) and (0,6)-(2,6) mirror eastern Bomber perches.',
    raiderThreatPerches: 'Dual Pyre-Bombers at (6,0) and (6,6) rain splash damage across the L0 center floor.',
    shoveDropVectors: 'Drop Gallery Bombers off L2 ledges onto L1/L0 tiles (5,2) and (5,4) fissures.',
    sightlineBreaks: 'Gallery pillars (4,1), (4,5), (6,3) block horizontal sniper lines along wings.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Split Guild outward toward North and South L2 wings; avoid clustering in row 3 pit.',
    wallBakeTargets: 'Bake (3,2) or (3,4) to protect advancing flankers from Perch Sniper (8,1).',
    flankWatch: 'Turn 4 Shard-Reaver leaps from Gallery Gate (8,3) toward exposed wing casters.',
    clayComboSetup: 'Pin Gallery Warden (5,3) on (4,3) clay while snipers clear the top balconies.',
  },
  encounterTactics: {
    primaryThreat: 'Overlapping L2 Pyre-Bomber mortar arcs punishing clustered low-ground units.',
    counterplaySequence: 'Climb both L2 wings -> Silence Bombers -> Drop/Shatter Warden -> Intercept Reaver.',
    reinforcementResponse: 'Reserve Pike-Turner shove or Slip Cast for Turn 4 Gallery Gate Reaver.',
    surgeTimingRule: 'Vents at (2,3), (7,2), (7,4) threaten careless center-pit shortcuts.',
  },
  victoryAuditProfile: {
    sRankTurns: 8,
    wallGoal: 2,
    shatterGoal: 3,
    commanderNote: 'Gallery victory relies on disciplined wing dispersion and counter-elevation.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += applyVaultSeal(board, 8, 3, 'east', 'GALLERY GATE', notes, 'Gallery Gate sealed shut');
    }
    if (board?.tiles?.[3]?.[3] && board.tiles[3][3].terrain === 'slate') {
      board.tiles[3][3].terrain = 'ash_drift';
      notes.push('Cinder Ash Drift settles across low gallery center');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_14_cinder_perch', mutatedCount, activeNotes: notes };
  },
};

export const sector15SmelterLock = {
  id: 'sector_15_smelter_lock',
  sectorNumber: 15,
  biome: 'crucible_vaults',
  biomeName: 'Crucible Vaults',
  title: 'Smelter Lock Bulkhead',
  tacticalBrief: 'Breach the double-thick Celadon smelter bulkhead guarding the descent to Crucible Core.',
  architecturalNotes: 'Heavy concentric Celadon blast doors screen a corridor of kiln vents and slag pools.',
  parTurns: 8,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 2, 2, 1, 1, 1, 2, 2],
    [1, 0, 1, 1, 0, 0, 1, 1, 2],
    [0, 0, 0, 0, 0, 0, 0, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 1, 1],
    [1, 0, 1, 1, 0, 0, 1, 1, 2],
    [1, 1, 2, 2, 1, 1, 1, 2, 2],
  ],
  wetClayTiles: [[3, 3], [4, 2], [4, 4], [6, 2], [6, 4]],
  celadonWallTiles: [[4, 1], [4, 3], [4, 5], [7, 1], [7, 5]],
  kilnVentTiles: [[3, 2], [3, 4], [5, 3]],
  fissureTiles: [[6, 3], [7, 3]],
  gateTiles: [
    { col: 8, row: 3, gateId: 'east', label: 'SMELTER DOOR' },
    { col: 4, row: 0, gateId: 'foundry', label: 'UPPER FLUE' },
  ],
  raiderSquad: [
    { role: 'crucible_guard', name: 'Bulkhead Sentinel', sprite: 'foe-kiln-crusher.webp', col: 5, row: 2, hp: 30, atk: 10 },
    { role: 'crucible_guard', name: 'South Sentinel', sprite: 'foe-kiln-crusher.webp', col: 5, row: 4, hp: 30, atk: 10 },
    { role: 'glaze_breaker', name: 'Lock Breaker', sprite: 'foe-kiln-crusher.webp', col: 6, row: 1, hp: 26, atk: 11 },
    { role: 'char_crossbow', name: 'Bulkhead Marksman', sprite: 'foe-cinder-marksman.webp', col: 8, row: 0, hp: 20, atk: 10 },
    { role: 'shard_reaver', name: 'Bulkhead Reaver', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 4, hp: 22, atk: 10 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'pyre_bomber', col: 8, row: 3 }] },
    { turn: 6, gateId: 'foundry', units: [{ role: 'slag_lancer', col: 4, row: 0 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Armored Sentinel Wall & Slag Trench',
    surgeEffect: 'Use Slip-Cast + Kiln Jet Shatter bursts to bypass Sentinel armor rather than basic strikes.',
    highGroundControl: 'Twin L2 ledges at col 2-3 overlook the bulkhead approach.',
  },
  recommendedSquad: ['kiln_stoker', 'slip_caster', 'pike_turner', 'kiln_mender'],
  comboOpportunities: ['glaze_shatter', 'vent_flash_detonation', 'molten_surge_cascade'],
  winConditions: { primary: 'Breach Smelter Lock', bonusObjective: 'Defeat both Crucible Guards via Shatter or Fissure damage' },
  ambientAudioProfile: { bed: 'smelter_piston_thrum', surgeTone: 'bulkhead_slam', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Twin western L2 ledges (2,0)-(3,0) and (2,6)-(3,6) overlook the bulkhead breach.',
    raiderThreatPerches: 'Bulkhead Marksman (8,0) fires uncontested down upper blast corridors.',
    shoveDropVectors: 'Shove Bulkhead Sentinels (5,2)/(5,4) east into Fissures (6,3) and (7,3).',
    sightlineBreaks: 'Concentric blast walls (4,1)-(4,5) force melee contact through narrow gaps.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Coat both 30-HP Bulkhead Sentinels with Slip Cast instead of trading raw strikes.',
    wallBakeTargets: 'Bake (3,3) or (4,2)/(4,4) only after Sentinels are Shattered to avoid locking lanes.',
    flankWatch: 'Bulkhead Reaver (7,4) sneaks south around (4,5) bulkhead toward wounded supports.',
    clayComboSetup: 'Link (4,2)-(4,4) clay across Sentinels for devastating armor-ignoring Shatter.',
  },
  encounterTactics: {
    primaryThreat: 'Dual 30-HP Crucible Guards backed by Lock Breaker (6,1) wall demolition.',
    counterplaySequence: 'Shatter Sentinels -> Eliminate Lock Breaker -> Fissure-drop Reaver -> Rush Smelter Door.',
    reinforcementResponse: 'Turn 4 Pyre-Bomber and Turn 6 Slag Lancer test sustain if doors remain open.',
    surgeTimingRule: 'Triple kiln vents (3,2), (3,4), (5,3) punish prolonged stalemates at the bulkhead.',
  },
  victoryAuditProfile: {
    sRankTurns: 8,
    wallGoal: 3,
    shatterGoal: 4,
    commanderNote: 'Smelter breach demonstrates why Shatter chains and displacement beat raw armor.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += applyVaultSeal(board, 8, 3, 'east', 'SMELTER DOOR', notes, 'Smelter Door sealed shut');
    }
    if (sealed.foundry) {
      mutatedCount += applyVaultSeal(board, 4, 0, 'foundry', 'UPPER FLUE', notes, 'Upper Flue sealed shut');
    }
    return { sectorId: 'sector_15_smelter_lock', mutatedCount, activeNotes: notes };
  },
};

export const sector16CrucibleCore = {
  id: 'sector_16_crucible_core',
  sectorNumber: 16,
  biome: 'crucible_vaults',
  biomeName: 'Crucible Vaults',
  title: 'Crucible Core',
  tacticalBrief: 'Shatter Molten Colossus before its Phase 2 Crucible Slam fractures the heart of the vault.',
  architecturalNotes: 'Act II climax arena centered around a sunken molten furnace core and flanking high-ground catwalks.',
  parTurns: 9,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 1, 1, 1, 1, 1, 2, 2],
    [2, 1, 0, 0, 0, 0, 0, 1, 2],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [2, 1, 0, 0, 0, 0, 0, 1, 2],
    [2, 2, 1, 1, 1, 1, 1, 2, 2],
  ],
  wetClayTiles: [[3, 3], [4, 2], [4, 4], [5, 2], [5, 4]],
  celadonWallTiles: [[3, 1], [3, 5], [7, 2], [7, 4]],
  kilnVentTiles: [[2, 2], [2, 4], [7, 3]],
  fissureTiles: [[5, 3], [6, 2], [6, 4]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'CORE GATE' }],
  raiderSquad: [
    { role: 'molten_colossus', name: 'Molten Colossus', sprite: 'boss-molten-colossus.webp', col: 6, row: 3, hp: 46, atk: 11, isBoss: true },
    { role: 'slag_lancer', name: 'Core Lancer', sprite: 'foe-ash-pick.webp', col: 5, row: 1, hp: 22, atk: 9 },
    { role: 'torch_skirmisher', name: 'Crucible Flanker', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 5, hp: 20, atk: 9 },
    { role: 'char_crossbow', name: 'Catwalk Bow', sprite: 'foe-cinder-marksman.webp', col: 8, row: 0, hp: 19, atk: 10 },
    { role: 'crucible_guard', name: 'Core Bulwark', sprite: 'foe-kiln-crusher.webp', col: 7, row: 1, hp: 28, atk: 10 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'pyre_bomber', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Molten Colossus Phase 2 Crucible Slam (<=60% HP)',
    surgeEffect: 'Phase 2 cleanses Clay and splits all 4 cardinal tiles around the Colossus into live Molten Fissures.',
    highGroundControl: 'Keep Shard-Slinger and Kiln-Mender on L2 corners while Glaze-Warden anchors central cover.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'pike_turner', 'kiln_mender'],
  comboOpportunities: ['glaze_shatter', 'molten_surge_cascade', 'crucible_ledge_drop'],
  winConditions: { primary: 'Destroy the Molten Colossus', bonusObjective: 'Defeat Colossus within 8 turns without losing a Guild unit' },
  ambientAudioProfile: { bed: 'colossus_core_roar', surgeTone: 'crucible_slam_boom', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Outer L2 rim corners (0,0)-(1,0) and (0,6)-(1,6) stay clear of Phase 2 fissures.',
    raiderThreatPerches: 'Catwalk Bow (8,0) snipes across the upper core rim until screened or downed.',
    shoveDropVectors: 'Shove Core Lancer (5,1) and Crucible Flanker (5,5) onto (5,3)/(6,2)/(6,4) fissures.',
    sightlineBreaks: 'Core pillars (3,1)/(3,5) shelter Kiln-Mender while Stoker primes center clay.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Clear Core Lancer (5,1) and Flanker (5,5) on Turns 1-2 before waking Boss Phase 2.',
    wallBakeTargets: 'Bake (4,2) or (4,4) after escorts fall to funnel Colossus and block Catwalk Bow.',
    flankWatch: 'Turn 4 Pyre-Bomber spawns at Core Gate (8,3) if East Gate was left unsealed.',
    clayComboSetup: 'Apply Wet Clay to Colossus right before crossing 60% HP to maximize Shatter.',
  },
  encounterTactics: {
    primaryThreat: 'Molten Colossus Phase 2 Crucible Slam cleaving cardinal tiles into 6-DMG Fissures.',
    counterplaySequence: 'Sweep escorts -> Anchor L2 corners -> Trigger Phase 2 cleanly -> Shove Bulwark into fissure.',
    reinforcementResponse: 'Seal Core Gate or finish Colossus swiftly before Turn 4 Pyre-Bomber closes in.',
    surgeTimingRule: 'Core vents at (2,2), (2,4), (7,3) erupt on Turn 3/6 cycles—step diagonal.',
  },
  victoryAuditProfile: {
    sRankTurns: 9,
    wallGoal: 3,
    shatterGoal: 4,
    commanderNote: 'Destroying Molten Colossus clears Act II and unlocks the Grand Kiln ascent.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += applyVaultSeal(board, 8, 3, 'east', 'CORE GATE', notes, 'Core Gate sealed; Pyre-Bomber reinforcement blocked');
    }
    if ((campaignState?.shatterBonus || 0) >= 4 && board?.tiles?.[3]?.[4]) {
      board.tiles[3][4].terrain = 'clay';
      notes.push('Extra Wet Clay primer pooled beside Core center');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_16_crucible_core', mutatedCount, activeNotes: notes };
  },
};

export const SECTORS_CRUCIBLE_CATALOG = [
  sector09AshBasin,
  sector10SplitIslands,
  sector11SniperTowers,
  sector12FissureVault,
  sector13DualSluice,
  sector14CinderPerch,
  sector15SmelterLock,
  sector16CrucibleCore,
];
