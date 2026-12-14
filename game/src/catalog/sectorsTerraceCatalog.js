/**
 * Terrace Foundry Biome Catalog (Sectors 1-8).
 * Covers the outer kiln terraces, wet clay trenches, parapet choke points,
 * and the Act I culmination against the Soot-Overseer at Soot Lock.
 */

function sealGateTileIfActive(board, col, row, gateId, gateLabel, notes, message) {
  const tile = board?.tiles?.[row]?.[col];
  if (!tile) return 0;
  tile.terrain = 'celadon';
  tile.sealed = true;
  tile.baked = true;
  tile.gateId = gateId;
  tile.gateLabel = gateLabel;
  notes.push(message);
  return 1;
}

export function evaluateTerraceSectorHazard(board, turnNumber, campaignState) {
  if (!board?.tiles) return { surgeReady: false, clayTilesCount: 0, ventTilesCount: 0, sealedGatesCount: 0 };
  let clayTilesCount = 0;
  let ventTilesCount = 0;
  let sealedGatesCount = 0;
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const t = board.tiles[r]?.[c];
      if (!t) continue;
      if (t.terrain === 'clay') clayTilesCount += 1;
      if (t.terrain === 'kiln') ventTilesCount += 1;
      if (t.sealed) sealedGatesCount += 1;
    }
  }
  const interval = campaignState?.rapidDraft ? 2 : 3;
  const surgeReady = turnNumber > 0 && turnNumber % interval === 0;
  return {
    biome: 'terrace',
    surgeReady,
    clayTilesCount,
    ventTilesCount,
    sealedGatesCount,
    pressureNote: surgeReady
      ? 'Kiln Surge active: unoccupied Wet Clay vitrifies into Celadon walls.'
      : `Kiln Surge in ${interval - (turnNumber % interval)} turn(s).`,
  };
}

export const sector01KilnYard = {
  id: 'sector_01_kiln_yard',
  sectorNumber: 1,
  biome: 'terrace',
  biomeName: 'Terrace Foundry',
  title: 'Outer Kiln Yard',
  tacticalBrief: 'Bake wet clay trenches across the central courtyard before Torch-Skirmishers flank East Gate.',
  architecturalNotes: 'Stepped western loading ramp overlooks a depressed clay cistern bisecting the main approach to East Gate.',
  parTurns: 6,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 1, 1, 0, 0, 0, 1, 1],
    [2, 1, 1, 0, 0, 0, 0, 1, 1],
    [1, 1, 0, 0, 0, 0, 1, 1, 0],
    [1, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 1, 1, 1, 0, 0, 1, 0],
    [0, 1, 1, 2, 1, 0, 1, 1, 0],
  ],
  wetClayTiles: [[3, 3], [4, 3], [5, 4], [2, 5], [4, 4]],
  celadonWallTiles: [[4, 2], [6, 2]],
  kilnVentTiles: [[1, 3], [7, 4]],
  fissureTiles: [],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'EAST GATE' }],
  raiderSquad: [
    { role: 'ash_pick', name: 'Ash-Pick Vanguard', sprite: 'foe-ash-pick.webp', col: 5, row: 3, hp: 18, atk: 7 },
    { role: 'torch_skirmisher', name: 'Torch-Skirmisher', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 4, hp: 16, atk: 7 },
    { role: 'cinder_marksman', name: 'Cinder-Marksman', sprite: 'foe-cinder-marksman.webp', col: 7, row: 1, hp: 15, atk: 8 },
    { role: 'kiln_crusher', name: 'Kiln-Crusher', sprite: 'foe-kiln-crusher.webp', col: 7, row: 5, hp: 24, atk: 9 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'ash_pick', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Wet Clay Trenching',
    surgeEffect: 'Unoccupied courtyard clay bakes into directional Celadon shields on Turn 3.',
    highGroundControl: 'West ramp (col 0-1, row 0-1) gives Shard-Slinger +15% accuracy over the central trough.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'slip_caster', 'shard_slinger'],
  comboOpportunities: ['glaze_shatter', 'kiln_wall_trap'],
  winConditions: { primary: 'Rout all 4 Foundry raiders', bonusObjective: 'Seal East Gate or bake 2 Celadon walls' },
  ambientAudioProfile: { bed: 'kiln_draught_low', surgeTone: 'ceramic_clink', dangerLevel: 1 },
  elevationControlNotes: {
    bestGuildPerches: 'West loading ramp (0,0)-(1,1) at L2 grants Shard-Slinger +15% accuracy over the central trough.',
    raiderThreatPerches: 'East ridge (7,1)-(8,1) gives Cinder-Marksman elevated sightlines across row 2 slate.',
    shoveDropVectors: 'Shove climbing Ash-Picks from L1 spine (4,4) west onto L0 wet clay (3,4) to prime Shatter.',
    sightlineBreaks: 'Existing Celadon pillars at (4,2) and (6,2) shield northern approaches until Turn 2.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Advance Kiln-Stoker to (2,3) and vitrify (3,3)-(4,3) clay while shielding Glaze-Warden.',
    wallBakeTargets: 'Bake (3,3) and (4,3) into an angled wall spine blocking East Gate flankers.',
    flankWatch: 'Guard row 5 southern spur against Kiln-Crusher (7,5) sweeping behind Slip-Caster.',
    clayComboSetup: 'Coat Ash-Pick (5,3) or Torch-Skirmisher (6,4) with Slip Cast before Turn 2 Kiln Jet.',
  },
  encounterTactics: {
    primaryThreat: 'Cinder-Marksman (7,1) picking off unshielded L0 Guild units.',
    counterplaySequence: 'Bake center cover -> Ward frontline -> Pin Crusher in clay -> Snipe Marksman.',
    reinforcementResponse: 'Turn 4 Ash-Pick spawns at (8,3) unless East Gate is vitrified by Kiln Jet.',
    surgeTimingRule: 'Turn 3 Kiln Surge freezes remaining empty clay into permanent walls.',
  },
  victoryAuditProfile: {
    sRankTurns: 6,
    wallGoal: 2,
    shatterGoal: 2,
    commanderNote: 'Opening yard victory proves clean cover-baking without taking Marksman flank fire.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGateTileIfActive(board, 8, 3, 'east', 'EAST GATE', notes, 'East Gate vitrified into defensive barrier');
    }
    if (sealed.west && board?.tiles?.[3]?.[2]) {
      board.tiles[3][2].terrain = 'clay';
      notes.push('West dampness softened center yard clay');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_01_kiln_yard', mutatedCount, activeNotes: notes };
  },
};

export const sector02SlipTrench = {
  id: 'sector_02_slip_trench',
  sectorNumber: 2,
  biome: 'terrace',
  biomeName: 'Terrace Foundry',
  title: 'Slip Trench Crossing',
  tacticalBrief: 'Channel raiders through the flooded central clay sluice and ignite chain Shatters across both banks.',
  architecturalNotes: 'Twin sunken drainage channels trap heavy crushers in deep terracotta slurry while narrow slate causeways carry flankers.',
  parTurns: 6,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 1],
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [1, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
  ],
  wetClayTiles: [[3, 1], [3, 2], [3, 3], [3, 4], [5, 2], [5, 4]],
  celadonWallTiles: [[4, 3], [6, 1]],
  kilnVentTiles: [[2, 3], [6, 5]],
  fissureTiles: [],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'SLUICE GATE' }],
  raiderSquad: [
    { role: 'torch_skirmisher', name: 'Sluice Skirmisher', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 2, hp: 17, atk: 7 },
    { role: 'ash_pick', name: 'Trench Pick', sprite: 'foe-ash-pick.webp', col: 5, row: 4, hp: 19, atk: 7 },
    { role: 'soot_sapper', name: 'Soot-Sapper', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 3, hp: 17, atk: 8 },
    { role: 'cinder_marksman', name: 'Canal Marksman', sprite: 'foe-cinder-marksman.webp', col: 8, row: 1, hp: 16, atk: 8 },
  ],
  reinforcementWaves: [
    { turn: 3, gateId: 'east', units: [{ role: 'bellows_hound', col: 8, row: 4 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Twin Flooded Clay Sluices',
    surgeEffect: 'Turning the central sluice into Celadon divides the enemy squad in half.',
    highGroundControl: 'Central Spine (col 4, row 2-4) bridges both trenches with +10% directional elevation.',
  },
  recommendedSquad: ['slip_caster', 'kiln_stoker', 'pike_turner', 'glaze_warden'],
  comboOpportunities: ['glaze_shatter', 'slip_pin_ambush'],
  winConditions: { primary: 'Clear all Sluice Raiders', bonusObjective: 'Detonate 2 linked Clayed foes in one Kiln Jet' },
  ambientAudioProfile: { bed: 'slurry_drip_echo', surgeTone: 'steam_hiss_bake', dangerLevel: 2 },
  elevationControlNotes: {
    bestGuildPerches: 'Central L1 spine (4,2)-(4,4) bridges both L0 clay sluices without paying 2-MV slurry cost.',
    raiderThreatPerches: 'Eastern L1 lip (8,1) lets Canal Marksman shoot diagonally across the northern trench.',
    shoveDropVectors: 'Knock Soot-Sapper (6,3) off the center spine into (5,2) or (5,4) wet clay.',
    sightlineBreaks: 'Central pillar (4,3) splits the eastern squad into north and south sub-skirmishes.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Slip Cast Sluice Skirmisher (5,2) and link with Kiln Jet along col 5 for early Shatter.',
    wallBakeTargets: 'Vitrify (3,2)-(3,4) to funnel raiders into Pike-Turner’s choke.',
    flankWatch: 'Keep (6,5) vent distance clean before Turn 3 Bellows Hound enters from (8,3).',
    clayComboSetup: 'Pair Slip-Caster (1,4) with Kiln-Stoker (1,3) down the middle trench.',
  },
  encounterTactics: {
    primaryThreat: 'Soot-Sapper (6,3) igniting adjacent floor vents during Turn 3 surge.',
    counterplaySequence: 'Prime col 5 -> Detonate double Shatter -> Seal north lane -> Intercept Hound.',
    reinforcementResponse: 'Turn 3 Bellows Hound rushes wounded backliners from (8,4); keep Warden centrally anchored.',
    surgeTimingRule: 'Unoccupied col 3 clay vitrifies into a full trench wall at end of Turn 3.',
  },
  victoryAuditProfile: {
    sRankTurns: 6,
    wallGoal: 3,
    shatterGoal: 2,
    commanderNote: 'Trench mastery rewards splitting enemy cohesion across the flooded central sluice.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGateTileIfActive(board, 8, 3, 'east', 'SLUICE GATE', notes, 'Sluice Gate sealed by earlier vitrification');
    }
    if ((campaignState?.shatterBonus || 0) >= 4 && board?.tiles?.[3]?.[5]) {
      board.tiles[3][5].terrain = 'clay';
      notes.push('Overcharged drainage widened central Wet Clay pool');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_02_slip_trench', mutatedCount, activeNotes: notes };
  },
};

export const sector03ParapetRidge = {
  id: 'sector_03_parapet_ridge',
  sectorNumber: 3,
  biome: 'terrace',
  biomeName: 'Terrace Foundry',
  title: 'Parapet Ridge Courtyard',
  tacticalBrief: 'Seize the northern kiln parapet and shove climbers off the ridge into wet slip basins below.',
  architecturalNotes: 'A tiered two-story northern firing parapet overlooks low clay basins and a flanking eastern postern.',
  parTurns: 6,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 2, 1, 1, 1, 2, 2, 1],
    [1, 2, 1, 1, 0, 1, 1, 2, 1],
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 0, 0, 1, 1, 0],
    [0, 1, 2, 1, 0, 0, 1, 1, 0],
  ],
  wetClayTiles: [[3, 2], [4, 2], [4, 3], [5, 3], [4, 4]],
  celadonWallTiles: [[3, 4], [6, 4]],
  kilnVentTiles: [[2, 3], [7, 3]],
  fissureTiles: [],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'EAST GATE' }],
  raiderSquad: [
    { role: 'ash_pick', name: 'Ridge Vanguard', sprite: 'foe-ash-pick.webp', col: 5, row: 2, hp: 18, atk: 7 },
    { role: 'torch_skirmisher', name: 'Parapet Flanker', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 2, hp: 17, atk: 8 },
    { role: 'cinder_marksman', name: 'Tower Longbow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 0, hp: 16, atk: 8 },
    { role: 'kiln_crusher', name: 'Basin Mauler', sprite: 'foe-kiln-crusher.webp', col: 6, row: 5, hp: 25, atk: 9 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'slag_lancer', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: '2-Tile Elevation Drop Shock',
    surgeEffect: 'Vitrifying row 2-3 traps ridge raiders without a safe descent path.',
    highGroundControl: 'Row 0 parapet grants +15% accuracy and +6 drop-shove damage into row 2 clay.',
  },
  recommendedSquad: ['pike_turner', 'shard_slinger', 'kiln_stoker', 'glaze_warden'],
  comboOpportunities: ['crucible_ledge_drop', 'glaze_shatter'],
  winConditions: { primary: 'Rout all Parapet Raiders', bonusObjective: 'Score a Crucible Shove drop from L2 onto Clay' },
  ambientAudioProfile: { bed: 'wind_parapet_kiln', surgeTone: 'stone_resonant_hum', dangerLevel: 2 },
  elevationControlNotes: {
    bestGuildPerches: 'Northern L2 parapet (0,0)-(2,0) lets Shard-Slinger dominate row 2 clay.',
    raiderThreatPerches: 'Tower Longbow (7,0) commands the full northern ridge until displaced or screened.',
    shoveDropVectors: 'Crucible Shove Parapet Flanker (6,2) south onto L0 clay (5,3) for +6 drop shock.',
    sightlineBreaks: 'Southern pillars (3,4) and (6,4) protect advancing melee from basin crossfire.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Rush Pike-Turner toward northern parapet stair (3,1) to contest L2 height early.',
    wallBakeTargets: 'Bake (3,2) or (4,2) if Longbow locks down row 1; keep (4,3) open for drops.',
    flankWatch: 'Basin Mauler (6,5) threatens southern casters climbing up from (1,5).',
    clayComboSetup: 'Drive Ridge Vanguard (5,2) back onto (4,2) wet clay before Stoker fires.',
  },
  encounterTactics: {
    primaryThreat: 'Elevation asymmetry from Tower Longbow (7,0) and Parapet Flanker (6,2).',
    counterplaySequence: 'Contest row 0 height -> Ledge drop Flanker -> Pin Mauler in clay -> Duel Longbow.',
    reinforcementResponse: 'Turn 4 Slag Lancer enters East Gate (8,3) with 2-tile spear threat across row 3.',
    surgeTimingRule: 'Turn 3 surge hardens central clay basins—finish drop combos on Turns 1-2.',
  },
  victoryAuditProfile: {
    sRankTurns: 6,
    wallGoal: 2,
    shatterGoal: 2,
    commanderNote: 'Parapet control turns a dangerous uphill assault into a decisive ledge-drop showcase.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGateTileIfActive(board, 8, 3, 'east', 'EAST GATE', notes, 'East Gate locked shut across Courtyard');
    }
    if (sealed.foundry && board?.tiles?.[0]?.[4]) {
      board.tiles[0][4].terrain = 'celadon';
      notes.push('Foundry seal reinforced center parapet buttress');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_03_parapet_ridge', mutatedCount, activeNotes: notes };
  },
};

export const sector04TwinChimneys = {
  id: 'sector_04_twin_chimneys',
  sectorNumber: 4,
  biome: 'terrace',
  biomeName: 'Terrace Foundry',
  title: 'Twin Chimneys Sluice',
  tacticalBrief: 'Seal the East Gate before reinforcements pour through the twin exhaust stacks.',
  architecturalNotes: 'Two towering celadon furnace stacks divide the courtyard into northern, central, and southern firing lanes.',
  parTurns: 7,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 0, 0, 1, 1, 0, 1, 1],
    [1, 0, 0, 0, 1, 1, 0, 0, 1],
    [0, 0, 1, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 1, 0, 0],
    [0, 0, 1, 1, 0, 0, 0, 0, 0],
    [1, 0, 0, 0, 1, 1, 0, 0, 1],
    [1, 1, 0, 0, 1, 1, 0, 1, 1],
  ],
  wetClayTiles: [[3, 3], [4, 3], [5, 3], [6, 2], [6, 4], [7, 3]],
  celadonWallTiles: [[3, 1], [3, 5], [5, 1], [5, 5]],
  kilnVentTiles: [[4, 2], [4, 4]],
  fissureTiles: [],
  gateTiles: [
    { col: 8, row: 3, gateId: 'east', label: 'EAST GATE' },
    { col: 4, row: 0, gateId: 'foundry', label: 'CHIMNEY ARCH' },
  ],
  raiderSquad: [
    { role: 'kiln_crusher', name: 'Chimney Crusher', sprite: 'foe-kiln-crusher.webp', col: 5, row: 3, hp: 26, atk: 9 },
    { role: 'torch_skirmisher', name: 'Flue Skirmisher', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 1, hp: 18, atk: 8 },
    { role: 'cinder_marksman', name: 'Stack Sniper', sprite: 'foe-cinder-marksman.webp', col: 7, row: 0, hp: 17, atk: 9 },
    { role: 'ash_pick', name: 'Postern Pick', sprite: 'foe-ash-pick.webp', col: 7, row: 5, hp: 19, atk: 8 },
    { role: 'bellows_hound', name: 'Bellows Hound', sprite: 'foe-ash-pick.webp', col: 6, row: 5, hp: 15, atk: 7 },
  ],
  reinforcementWaves: [
    { turn: 3, gateId: 'east', units: [{ role: 'ash_pick', col: 8, row: 3 }] },
    { turn: 5, gateId: 'foundry', units: [{ role: 'torch_skirmisher', col: 4, row: 0 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Twin Exhaust Vent Updrafts',
    surgeEffect: 'Twin Chimneys superheat central clay lines, triggering rapid gate-seal vitrification.',
    highGroundControl: 'Corners (col 0/8) frame clear crossfire corridors past both chimney stacks.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'pike_turner', 'kiln_mender'],
  comboOpportunities: ['vent_flash_detonation', 'kiln_wall_trap'],
  winConditions: { primary: 'Defeat all 5 Chimneys Raiders', bonusObjective: 'Vitrify East Gate tile (8,3) with Kiln Jet' },
  ambientAudioProfile: { bed: 'twin_stack_roar', surgeTone: 'bellows_chime', dangerLevel: 2 },
  elevationControlNotes: {
    bestGuildPerches: 'West corner stacks (0,0) and (0,6) frame clean diagonal shots past chimney masonry.',
    raiderThreatPerches: 'Stack Sniper (7,0) holds L2 command over the northern chimney lane.',
    shoveDropVectors: 'Push Flue Skirmisher (6,1) onto active exhaust vent (4,2) or sealed chimney wall.',
    sightlineBreaks: 'Twin L1-L2 chimney stacks (col 4-5) partition the courtyard into three distinct alleys.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Project Kiln Jet down row 3 toward (8,3) to prepare early East Gate sealing.',
    wallBakeTargets: 'Vitrify (7,3) and East Gate (8,3) to choke the eastern corridor permanently.',
    flankWatch: 'Bellows Hound (6,5) and Postern Pick (7,5) collapse around the southern chimney.',
    clayComboSetup: 'Use (3,3)-(5,3) central clay corridor for sequential Shatter + Gate Seal.',
  },
  encounterTactics: {
    primaryThreat: 'Dual-gate reinforcement pressure from East Gate (8,3) and Chimney Arch (4,0).',
    counterplaySequence: 'Seal East Gate -> Anchor south chimney -> Neutralize Hound -> Focus Chimney Crusher.',
    reinforcementResponse: 'Turn 3 Ash-Pick and Turn 5 Torch-Skirmisher waves vanish if gates are sealed in time.',
    surgeTimingRule: 'Active vents at (4,2) and (4,4) erupt on Turn 3—push raiders adjacent to chimneys.',
  },
  victoryAuditProfile: {
    sRankTurns: 7,
    wallGoal: 3,
    shatterGoal: 3,
    commanderNote: 'Sealing East Gate here pays compound dividends across the entire Act II/III campaign.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGateTileIfActive(board, 8, 3, 'east', 'EAST GATE', notes, 'East Gate already sealed by Foundry Doctrine');
    }
    if (sealed.foundry) {
      mutatedCount += sealGateTileIfActive(board, 4, 0, 'foundry', 'CHIMNEY ARCH', notes, 'Chimney Arch sealed against overhead drops');
    }
    return { sectorId: 'sector_04_twin_chimneys', mutatedCount, activeNotes: notes };
  },
};

export const sector05ClayFunnel = {
  id: 'sector_05_clay_funnel',
  sectorNumber: 5,
  biome: 'terrace',
  biomeName: 'Terrace Foundry',
  title: 'Wet Clay Funnel',
  tacticalBrief: 'Break the raider choke by hardening flanking clay lanes into walkable Celadon cover.',
  architecturalNotes: 'Converging terraced ridges funnel advancing squads into a wide diagonal mud pan lined with pressure vents.',
  parTurns: 7,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 1, 1, 0, 1, 1, 2, 2],
    [2, 1, 1, 0, 0, 0, 1, 1, 2],
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
    [2, 1, 1, 0, 0, 0, 1, 1, 2],
    [2, 2, 1, 1, 0, 1, 1, 2, 2],
  ],
  wetClayTiles: [[3, 2], [4, 2], [3, 3], [4, 3], [5, 3], [3, 4], [4, 4], [5, 4]],
  celadonWallTiles: [[2, 1], [2, 5]],
  kilnVentTiles: [[5, 2], [5, 5], [7, 3]],
  fissureTiles: [],
  gateTiles: [{ col: 0, row: 3, gateId: 'west', label: 'WEST SLUICE' }],
  raiderSquad: [
    { role: 'slag_lancer', name: 'Funnel Lancer', sprite: 'foe-ash-pick.webp', col: 5, row: 3, hp: 20, atk: 8 },
    { role: 'glaze_breaker', name: 'Glaze-Breaker', sprite: 'foe-kiln-crusher.webp', col: 6, row: 2, hp: 24, atk: 9 },
    { role: 'char_crossbow', name: 'Char-Crossbow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 1, hp: 17, atk: 9 },
    { role: 'char_crossbow', name: 'South Crossbow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 5, hp: 17, atk: 9 },
    { role: 'soot_sapper', name: 'Sluice Sapper', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 4, hp: 18, atk: 8 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'west', units: [{ role: 'bellows_hound', col: 0, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Eight-Tile Clay Funnel Pan',
    surgeEffect: 'Turn 3 Kiln Surge freezes the entire central mud pan if left unoccupied.',
    highGroundControl: 'Eastern corner towers (col 7-8) house dual crossbows requiring smoke/wall cover.',
  },
  recommendedSquad: ['slip_caster', 'kiln_stoker', 'glaze_warden', 'shard_slinger'],
  comboOpportunities: ['glaze_shatter', 'slip_pin_ambush'],
  winConditions: { primary: 'Eliminate all Funnel Raiders', bonusObjective: 'Bake 3+ walls before Turn 4' },
  ambientAudioProfile: { bed: 'wet_slurry_churn', surgeTone: 'kiln_flash_pop', dangerLevel: 3 },
  elevationControlNotes: {
    bestGuildPerches: 'Western L2 terraces (0,0)-(1,0) and (0,6)-(1,6) match eastern crossbow elevation.',
    raiderThreatPerches: 'Twin Char-Crossbows at (7,1) and (7,5) cross-fire the entire central mud pan.',
    shoveDropVectors: 'Knock Glaze-Breaker (6,2) onto northern vent (5,2) before it smashes Celadon cover.',
    sightlineBreaks: 'Bake (3,3) and (4,3) mid-pan walls to disrupt both diagonal sniper sightlines.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Advance cautiously into pan edge; bake (3,2) or (3,4) without trapping your squad.',
    wallBakeTargets: 'Convert outer funnel tiles (3,3), (4,2), (4,4) into staggered bunker steps.',
    flankWatch: 'Turn 4 Bellows Hound arrives behind you via West Sluice (0,3) unless sealed.',
    clayComboSetup: 'Eight adjacent clay tiles enable 3-target Slip Cast + Kiln Jet chain blasts.',
  },
  encounterTactics: {
    primaryThreat: 'Glaze-Breaker (6,2) shattering defensive walls while dual Crossbows snipe.',
    counterplaySequence: 'Raise mid-pan cover -> Snare Glaze-Breaker -> Detonate center pan -> Sweep towers.',
    reinforcementResponse: 'Leave one defender near col 1 or seal West Sluice prior to Turn 4.',
    surgeTimingRule: 'Turn 3 Kiln Surge solidifies all unoccupied funnel mud into Celadon.',
  },
  victoryAuditProfile: {
    sRankTurns: 7,
    wallGoal: 4,
    shatterGoal: 3,
    commanderNote: 'Funnel victory hinges on sculpting cover before Turn 3 rather than getting walled out.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.west) {
      mutatedCount += sealGateTileIfActive(board, 0, 3, 'west', 'WEST SLUICE', notes, 'West Sluice sealed; rear flank protected');
    }
    if ((campaignState?.moveBonus || 0) > 0 && board?.tiles?.[3]?.[4]) {
      board.tiles[3][4].terrain = 'glazed_causeway';
      notes.push('Glazed Paving doctrine hardened center funnel path');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_05_clay_funnel', mutatedCount, activeNotes: notes };
  },
};

export const sector06FlankGate = {
  id: 'sector_06_flank_gate',
  sectorNumber: 6,
  biome: 'terrace',
  biomeName: 'Terrace Foundry',
  title: 'East Flank Gatehouse',
  tacticalBrief: 'Deny the dual gatehouse arches by vitrifying Slip thresholds while guarding weakened flanks.',
  architecturalNotes: 'Asymmetric gatehouse bastion pairing an elevated southern watchtower with low northern ash-drifts.',
  parTurns: 7,
  surgeInterval: 3,
  elevationMap: [
    [0, 0, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 0, 0, 0, 1, 1, 0],
    [0, 1, 0, 0, 1, 0, 0, 1, 0],
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
    [1, 2, 1, 0, 0, 1, 1, 2, 1],
    [1, 2, 2, 1, 0, 1, 2, 2, 1],
  ],
  wetClayTiles: [[3, 2], [5, 2], [6, 3], [7, 3], [5, 4]],
  celadonWallTiles: [[4, 2], [4, 3], [6, 1]],
  kilnVentTiles: [[2, 4], [7, 4]],
  fissureTiles: [],
  gateTiles: [
    { col: 8, row: 3, gateId: 'east', label: 'EAST GATE' },
    { col: 0, row: 3, gateId: 'west', label: 'WEST GATE' },
  ],
  raiderSquad: [
    { role: 'crucible_guard', name: 'Gatehouse Guard', sprite: 'foe-kiln-crusher.webp', col: 6, row: 3, hp: 25, atk: 9 },
    { role: 'torch_skirmisher', name: 'Northern Flanker', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 1, hp: 18, atk: 8 },
    { role: 'cinder_marksman', name: 'Bastion Archer', sprite: 'foe-cinder-marksman.webp', col: 7, row: 5, hp: 17, atk: 9 },
    { role: 'ash_pick', name: 'Gate Sapper', sprite: 'foe-ash-pick.webp', col: 7, row: 2, hp: 19, atk: 8 },
    { role: 'pyre_bomber', name: 'Pyre-Bomber', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 5, hp: 18, atk: 10 },
  ],
  reinforcementWaves: [
    { turn: 3, gateId: 'east', units: [{ role: 'torch_skirmisher', col: 8, row: 3 }] },
    { turn: 5, gateId: 'west', units: [{ role: 'ash_pick', col: 0, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Cross-Gate Reinforcement Pressure',
    surgeEffect: 'Sealing either gate removes an entire spawn wave permanently.',
    highGroundControl: 'Southern L2 twin towers (row 5-6) command the central gatehouse alley.',
  },
  recommendedSquad: ['glaze_warden', 'kiln_stoker', 'shard_slinger', 'kiln_mender'],
  comboOpportunities: ['kiln_wall_trap', 'ash_blind_flank'],
  winConditions: { primary: 'Secure East Flank Gatehouse', bonusObjective: 'Zero Guild units downed despite Pyre-Bomber blasts' },
  ambientAudioProfile: { bed: 'gate_chain_creak', surgeTone: 'heavy_kiln_lock', dangerLevel: 3 },
  elevationControlNotes: {
    bestGuildPerches: 'Southern L2 watchtower (1,5)-(2,6) gives Shard-Slinger parity with Bastion Archer (7,5).',
    raiderThreatPerches: 'Bastion Archer (7,5) and Pyre-Bomber (6,5) hold high ground over the center alley.',
    shoveDropVectors: 'Shove Northern Flanker (5,1) into northern L0 ash pockets or onto vent (7,4).',
    sightlineBreaks: 'Pre-built Celadon gatehouse pillars (4,2)-(4,3) anchor the center push.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Split Warden toward (4,3) center arch while Slinger contests the southern L2 flank.',
    wallBakeTargets: 'Bake (6,3) or (7,3) to choke East Gatehouse reinforcement corridor.',
    flankWatch: 'Turn 5 West Gate (0,3) spawn punishes undefended healers left on row 3.',
    clayComboSetup: 'Use (5,2) and (5,4) wet clay around Gatehouse Guard (6,3) for armor-bypass Shatter.',
  },
  encounterTactics: {
    primaryThreat: 'Pyre-Bomber (6,5) splash mortar combined with Gatehouse Guard blocking row 3.',
    counterplaySequence: 'Spread formation -> Shatter Gatehouse Guard -> Clear southern tower -> Guard West Gate.',
    reinforcementResponse: 'Seal East Gate early to negate Turn 3 Torch-Skirmisher flanker.',
    surgeTimingRule: 'Turn 3 vents (2,4) and (7,4) threaten low southern approaches.',
  },
  victoryAuditProfile: {
    sRankTurns: 7,
    wallGoal: 3,
    shatterGoal: 2,
    commanderNote: 'Gatehouse discipline rewards dual-flank awareness and spacing against Pyre-Bombers.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGateTileIfActive(board, 8, 3, 'east', 'EAST GATE', notes, 'East Gate vitrified prior to assault');
    }
    if (sealed.west) {
      mutatedCount += sealGateTileIfActive(board, 0, 3, 'west', 'WEST GATE', notes, 'West Gate sealed prior to assault');
    }
    return { sectorId: 'sector_06_flank_gate', mutatedCount, activeNotes: notes };
  },
};

export const sector07GlazeSteps = {
  id: 'sector_07_glaze_steps',
  sectorNumber: 7,
  biome: 'terrace',
  biomeName: 'Terrace Foundry',
  title: 'Glaze Steps Amphitheater',
  tacticalBrief: 'Ascend the three-tier ceramic steps while knocking heavy Crushers back down into the scorching pit.',
  architecturalNotes: 'Concentric crescent steps climb eastward toward a glazed altar guarded by layered shieldbearers.',
  parTurns: 7,
  surgeInterval: 3,
  elevationMap: [
    [0, 0, 1, 1, 1, 2, 2, 2, 2],
    [0, 1, 1, 1, 2, 2, 2, 2, 2],
    [0, 1, 1, 2, 2, 2, 1, 1, 2],
    [0, 0, 1, 1, 1, 1, 1, 2, 2],
    [0, 1, 1, 2, 2, 2, 1, 1, 2],
    [0, 1, 1, 1, 2, 2, 2, 2, 2],
    [0, 0, 1, 1, 1, 2, 2, 2, 2],
  ],
  wetClayTiles: [[2, 2], [2, 3], [2, 4], [4, 3], [5, 3], [6, 3]],
  celadonWallTiles: [[4, 1], [4, 5], [7, 2], [7, 4]],
  kilnVentTiles: [[3, 3], [6, 2], [6, 4]],
  fissureTiles: [],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'ALTAR ARCH' }],
  raiderSquad: [
    { role: 'crucible_guard', name: 'Step Bulwark', sprite: 'foe-kiln-crusher.webp', col: 5, row: 2, hp: 26, atk: 9 },
    { role: 'kiln_crusher', name: 'Lower Mauler', sprite: 'foe-kiln-crusher.webp', col: 5, row: 4, hp: 25, atk: 10 },
    { role: 'shard_reaver', name: 'Shard-Reaver', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 3, hp: 20, atk: 9 },
    { role: 'char_crossbow', name: 'Altar Crossbow', sprite: 'foe-cinder-marksman.webp', col: 8, row: 1, hp: 18, atk: 9 },
    { role: 'char_crossbow', name: 'South Altar Bow', sprite: 'foe-cinder-marksman.webp', col: 8, row: 5, hp: 18, atk: 9 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'slag_lancer', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Uphill Elevation Disadvantage (-10% Hit)',
    surgeEffect: 'Bake step-lip clay tiles to negate downhill marksman fire.',
    highGroundControl: 'Capturable L2 terraces on rows 1/5 allow flanking around the armored central steps.',
  },
  recommendedSquad: ['pike_turner', 'kiln_stoker', 'slip_caster', 'shard_slinger'],
  comboOpportunities: ['crucible_ledge_drop', 'celadon_ricochet'],
  winConditions: { primary: 'Capture the Amphitheater', bonusObjective: 'Hold L2 high ground with 2+ Guild units at victory' },
  ambientAudioProfile: { bed: 'ceramic_terrace_echo', surgeTone: 'ascending_gong', dangerLevel: 3 },
  elevationControlNotes: {
    bestGuildPerches: 'North/South L2 crescent spurs (4,1 and 4,5) match the eastern Altar rim height.',
    raiderThreatPerches: 'Twin Altar Crossbows at (8,1) and (8,5) fire downhill across the entire amphitheater.',
    shoveDropVectors: 'Hook Step Bulwark (5,2) or Lower Mauler (5,4) down two tiers toward col 2 wet clay.',
    sightlineBreaks: 'Bake step-lip clay (4,3) or use (4,1)/(4,5) Celadon bastions during ascent.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Avoid direct row 3 uphill slog; split Pike-Turner north and Stoker south onto L1 spurs.',
    wallBakeTargets: 'Bake (2,3) and (5,3) to block plunging Crossbow lanes during Turn 2 climb.',
    flankWatch: 'Shard-Reaver (6,3) bounds downhill swiftly onto Slip-Caster.',
    clayComboSetup: 'Trap Shard-Reaver on (4,3) or (5,3) clay before firing uphill.',
  },
  encounterTactics: {
    primaryThreat: 'Uphill -10% accuracy penalty paired with twin L2 Altar Crossbows.',
    counterplaySequence: 'Eliminate Shard-Reaver -> Seize L2 side spurs -> Drop Bulwarks -> Clear Altar.',
    reinforcementResponse: 'Turn 4 Slag Lancer enters Altar Arch (8,3); hold L2 edges for free height advantage.',
    surgeTimingRule: 'Do not accidentally seal narrow step choke tiles on Turn 3 surge.',
  },
  victoryAuditProfile: {
    sRankTurns: 7,
    wallGoal: 2,
    shatterGoal: 3,
    commanderNote: 'Amphitheater mastery demonstrates patient flanking over reckless uphill charges.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGateTileIfActive(board, 8, 3, 'east', 'ALTAR ARCH', notes, 'Altar Arch sealed against eastern Altar reinforcement');
    }
    if ((campaignState?.coverBonus || 0) >= 2 && board?.tiles?.[3]?.[3]) {
      board.tiles[3][3].terrain = 'glazed_causeway';
      notes.push('Reinforced Glaze steps smoothed center ascent');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_07_glaze_steps', mutatedCount, activeNotes: notes };
  },
};

export const sector08SootLock = {
  id: 'sector_08_soot_lock',
  sectorNumber: 8,
  biome: 'terrace',
  biomeName: 'Terrace Foundry',
  title: 'Soot Lock Foundry',
  tacticalBrief: 'Shatter the Soot-Overseer escort before its Phase 2 ash-vent collapse traps your frontline.',
  architecturalNotes: 'Act I boss bulkhead combining pressurized soot exhaust vents, perimeter clay moats, and reinforced foundry locks.',
  parTurns: 8,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 1, 2, 2, 2, 1, 1, 1],
    [1, 0, 0, 1, 1, 1, 0, 0, 1],
    [0, 0, 0, 0, 1, 0, 0, 0, 1],
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 1, 1, 1, 0, 0, 1],
    [1, 1, 1, 2, 2, 2, 1, 1, 1],
  ],
  wetClayTiles: [[3, 2], [3, 4], [5, 2], [5, 4], [6, 3]],
  celadonWallTiles: [[4, 1], [4, 5], [7, 2], [7, 4]],
  kilnVentTiles: [[2, 3], [4, 3], [6, 2], [6, 4]],
  fissureTiles: [],
  gateTiles: [
    { col: 8, row: 3, gateId: 'east', label: 'FOUNDRY LOCK' },
    { col: 4, row: 0, gateId: 'foundry', label: 'SOOT FLUE' },
  ],
  raiderSquad: [
    { role: 'soot_overseer', name: 'Soot-Overseer', sprite: 'boss-soot-overseer.webp', col: 6, row: 3, hp: 38, atk: 10, isBoss: true },
    { role: 'ash_pick', name: 'Lock Escort', sprite: 'foe-ash-pick.webp', col: 5, row: 2, hp: 19, atk: 8 },
    { role: 'torch_skirmisher', name: 'Flue Guard', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 4, hp: 18, atk: 8 },
    { role: 'cinder_marksman', name: 'Gantry Sniper', sprite: 'foe-cinder-marksman.webp', col: 7, row: 1, hp: 17, atk: 9 },
    { role: 'kiln_crusher', name: 'Bulkhead Mauler', sprite: 'foe-kiln-crusher.webp', col: 7, row: 5, hp: 26, atk: 9 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'foundry', units: [{ role: 'soot_sapper', col: 4, row: 0 }] },
    { turn: 6, gateId: 'east', units: [{ role: 'ash_pick', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Soot-Overseer Phase 2 Ash Eruption (<50% HP)',
    surgeEffect: 'At 50% HP Soot-Overseer triggers cinder shockwaves and converts adjacent clay into live Kiln Vents.',
    highGroundControl: 'North/South L2 arches (col 3-5) provide safe sniper perches out of melee slam reach.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'pike_turner', 'kiln_mender'],
  comboOpportunities: ['glaze_shatter', 'vent_flash_detonation', 'kiln_wall_trap'],
  winConditions: { primary: 'Defeat the Soot-Overseer and escort', bonusObjective: 'Trigger Shatter Combo on Soot-Overseer before Phase 2' },
  ambientAudioProfile: { bed: 'boss_foundry_furnace', surgeTone: 'overseer_bellow_gong', dangerLevel: 4 },
  elevationControlNotes: {
    bestGuildPerches: 'North/South L2 arches (3,0)-(5,0) and (3,6)-(5,6) keep snipers safe from Overseer slams.',
    raiderThreatPerches: 'Gantry Sniper (7,1) uses upper catwalk cover to snipe midfield casters.',
    shoveDropVectors: 'Shove Lock Escort (5,2) onto vent (4,3) or (6,2) before Overseer Phase 2.',
    sightlineBreaks: 'Foundry pillars (4,1)/(4,5) screen casters until Overseer advances into the center.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Sweep Lock Escort (5,2) and Flue Guard (5,4) first so Overseer fights alone.',
    wallBakeTargets: 'Bake (3,2) and (3,4) to protect Mender while boxing Overseer into the center.',
    flankWatch: 'Turn 4 Soot-Sapper drops through Soot Flue (4,0) unless Foundry Gate was sealed.',
    clayComboSetup: 'Apply Wet Clay to Soot-Overseer right before crossing the 55% HP threshold.',
  },
  encounterTactics: {
    primaryThreat: 'Soot-Overseer Phase 2 Ash Eruption igniting cardinal floor tiles into live Kiln Vents.',
    counterplaySequence: 'Clear escorts -> Prime Boss Clay -> Trigger Phase 2 from diagonal -> Burst finish.',
    reinforcementResponse: 'Foundry Lock (8,3) wave on Turn 6 only matters if battle drags past par.',
    surgeTimingRule: 'Four vents inside the arena trigger heavy Turn 3/6 spikes; fight off cardinal lines.',
  },
  victoryAuditProfile: {
    sRankTurns: 8,
    wallGoal: 3,
    shatterGoal: 3,
    commanderNote: 'Act I boss defeat confirms tactical readiness for Crucible Vaults thermal hazards.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGateTileIfActive(board, 8, 3, 'east', 'FOUNDRY LOCK', notes, 'Foundry Lock sealed; late reinforcement cut off');
    }
    if (sealed.foundry) {
      mutatedCount += sealGateTileIfActive(board, 4, 0, 'foundry', 'SOOT FLUE', notes, 'Soot Flue sealed; Sapper drop negated');
    }
    return { sectorId: 'sector_08_soot_lock', mutatedCount, activeNotes: notes };
  },
};

export const SECTORS_TERRACE_CATALOG = [
  sector01KilnYard,
  sector02SlipTrench,
  sector03ParapetRidge,
  sector04TwinChimneys,
  sector05ClayFunnel,
  sector06FlankGate,
  sector07GlazeSteps,
  sector08SootLock,
];
