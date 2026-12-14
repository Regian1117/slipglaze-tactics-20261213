/**
 * Grand Kiln Endgame Biome Catalog (Sectors 17-24).
 * High-intensity endgame gauntlet featuring narrow Glaze Bridges, pressurized
 * flue mazes, Slag Matriarch, Twin Wardens, and the Grand Crucible Throne.
 */

function sealGrandKilnArch(board, col, row, gateId, gateLabel, notes, message) {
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

export function evaluateGrandKilnOverheat(board, turnNumber, campaignState) {
  if (!board?.tiles) return { thermalLoad: 0, openVents: 0, openFissures: 0, surgeImminent: false };
  let openVents = 0;
  let openFissures = 0;
  let slagPits = 0;
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const t = board.tiles[r]?.[c];
      if (!t) continue;
      if (t.terrain === 'kiln') openVents += 1;
      else if (t.terrain === 'fissure') openFissures += 1;
      else if (t.terrain === 'slag_pit') slagPits += 1;
    }
  }
  const thermalLoad = openVents * 2 + openFissures * 3 + slagPits * 2;
  const interval = campaignState?.rapidDraft ? 2 : 3;
  return {
    biome: 'grand_kiln',
    thermalLoad,
    openVents,
    openFissures,
    slagPits,
    surgeImminent: turnNumber > 0 && turnNumber % interval === 0,
    warningNote: thermalLoad >= 18 ? 'Extreme Grand Kiln heat: prioritize Glaze Guard and Celadon walls.' : 'Manageable flue pressure.',
  };
}

export const sector17GlazeBridge = {
  id: 'sector_17_glaze_bridge',
  sectorNumber: 17,
  biome: 'grand_kiln',
  biomeName: 'Grand Kiln',
  title: 'Glaze Bridge Viaduct',
  tacticalBrief: 'Seize the suspended porcelain bridge before heavy vanguard blocks the single-file span.',
  architecturalNotes: 'A grand L2 porcelain aqueduct spanning twin slag gorges with side vent balconies.',
  parTurns: 8,
  surgeInterval: 3,
  elevationMap: [
    [0, 0, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 0, 0, 0, 1, 1, 0],
    [1, 1, 2, 2, 2, 2, 2, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 2, 2, 2, 2, 2, 1, 1],
    [0, 1, 1, 0, 0, 0, 1, 1, 0],
    [0, 0, 1, 1, 1, 1, 1, 0, 0],
  ],
  wetClayTiles: [[3, 3], [4, 2], [4, 4], [5, 3]],
  celadonWallTiles: [[3, 1], [5, 1], [3, 5], [5, 5]],
  kilnVentTiles: [[2, 3], [6, 3]],
  fissureTiles: [[3, 0], [4, 0], [5, 0], [3, 6], [4, 6], [5, 6]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'VIADUCT GATE' }],
  raiderSquad: [
    { role: 'crucible_guard', name: 'Viaduct Bulwark', sprite: 'foe-kiln-crusher.webp', col: 5, row: 3, hp: 31, atk: 10 },
    { role: 'slag_lancer', name: 'North Span Lancer', sprite: 'foe-ash-pick.webp', col: 6, row: 2, hp: 23, atk: 10 },
    { role: 'slag_lancer', name: 'South Span Lancer', sprite: 'foe-ash-pick.webp', col: 6, row: 4, hp: 23, atk: 10 },
    { role: 'char_crossbow', name: 'East Pier Bow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 3, hp: 20, atk: 11 },
    { role: 'pyre_bomber', name: 'Pier Bomber', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 1, hp: 21, atk: 11 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'shard_reaver', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Bridge Ledge Drop off Both Sides',
    surgeEffect: 'A Crucible Shove perpendicular to the bridge drops foes 2 elevation tiers straight onto low gorges.',
    highGroundControl: 'Central viaduct deck (rows 2-4) stays L2 all the way across.',
  },
  recommendedSquad: ['pike_turner', 'glaze_warden', 'kiln_stoker', 'shard_slinger'],
  comboOpportunities: ['crucible_ledge_drop', 'celadon_ricochet'],
  winConditions: { primary: 'Cross and secure Glaze Bridge', bonusObjective: 'Throw 2 bridge defenders off the viaduct' },
  ambientAudioProfile: { bed: 'high_viaduct_gale', surgeTone: 'porcelain_ring', dangerLevel: 4 },
  elevationControlNotes: {
    bestGuildPerches: 'Continuous L2 viaduct deck (rows 2-4) grants +15% accuracy over L0 gorge ledges.',
    raiderThreatPerches: 'East Pier Bow (7,3) and Pier Bomber (7,1) hold clear horizontal sight down row 3.',
    shoveDropVectors: 'Crucible Shove Viaduct Bulwark (5,3) or Span Lancers perpendicularly off row 2/4 into L0 fissures.',
    sightlineBreaks: 'Side pillars (3,1)/(5,1)/(3,5)/(5,5) protect flankers crossing outer ledges.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Sprint Pike-Turner down row 3 glazed causeway to throw Viaduct Bulwark off the rail.',
    wallBakeTargets: 'Keep row 3 deck open; bake clay only on side tiles (4,2) or (4,4) for cover.',
    flankWatch: 'Turn 4 Shard-Reaver enters from Viaduct Gate (8,3) along the fast glazed deck.',
    clayComboSetup: 'Use (3,3) and (5,3) clay along the bridge deck for rapid Turn 1-2 Shatter.',
  },
  encounterTactics: {
    primaryThreat: 'Armored Viaduct Bulwark + twin Slag Lancers stalling the narrow bridge while Bomber shells.',
    counterplaySequence: 'Throw Bulwark off rail -> Clear Lancers -> Advance under Glaze Guard -> Silence Pier Bow.',
    reinforcementResponse: 'Leave Warden braced at mid-span to intercept Turn 4 Shard-Reaver.',
    surgeTimingRule: 'Vents at (2,3) and (6,3) sit directly on the bridge spine—time crossings between Turn 3 ticks.',
  },
  victoryAuditProfile: {
    sRankTurns: 8,
    wallGoal: 2,
    shatterGoal: 3,
    commanderNote: 'Viaduct mastery turns Grand Kiln height into an unstoppable ledge-drop highway.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    for (let c = 2; c <= 6; c += 1) {
      if (board?.tiles?.[3]?.[c] && board.tiles[3][c].terrain === 'slate') {
        board.tiles[3][c].terrain = 'glazed_causeway';
        mutatedCount += 1;
      }
    }
    if (mutatedCount > 0) notes.push('Glazed Causeway deck speeds center bridge advance');
    if (sealed.east) {
      mutatedCount += sealGrandKilnArch(board, 8, 3, 'east', 'VIADUCT GATE', notes, 'Viaduct Gate vitrified shut');
    }
    return { sectorId: 'sector_17_glaze_bridge', mutatedCount, activeNotes: notes };
  },
};

export const sector18ConcentricRamparts = {
  id: 'sector_18_concentric_ramparts',
  sectorNumber: 18,
  biome: 'grand_kiln',
  biomeName: 'Grand Kiln',
  title: 'Concentric Kiln Ramparts',
  tacticalBrief: 'Break through ringed Celadon ramparts with thermal jets before encirclement closes.',
  architecturalNotes: 'Nested octagonal terraces descending toward an interior kiln ring studded with alternating cover pillars.',
  parTurns: 8,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 2, 1, 1, 1, 2, 2, 2],
    [2, 1, 1, 1, 0, 1, 1, 1, 2],
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
    [1, 0, 0, 1, 2, 1, 0, 0, 1],
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
    [2, 1, 1, 1, 0, 1, 1, 1, 2],
    [2, 2, 2, 1, 1, 1, 2, 2, 2],
  ],
  wetClayTiles: [[3, 2], [5, 2], [3, 4], [5, 4]],
  celadonWallTiles: [[2, 1], [6, 1], [2, 5], [6, 5], [4, 2], [4, 4]],
  kilnVentTiles: [[2, 3], [6, 3]],
  fissureTiles: [[4, 0], [4, 6]],
  gateTiles: [
    { col: 8, row: 3, gateId: 'east', label: 'OUTER RING' },
    { col: 0, row: 3, gateId: 'west', label: 'INNER RING' },
  ],
  raiderSquad: [
    { role: 'crucible_guard', name: 'Ring Captain', sprite: 'foe-kiln-crusher.webp', col: 4, row: 3, hp: 32, atk: 11 },
    { role: 'glaze_breaker', name: 'North Rampart Breaker', sprite: 'foe-kiln-crusher.webp', col: 5, row: 1, hp: 27, atk: 10 },
    { role: 'shard_reaver', name: 'South Rampart Reaver', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 5, hp: 23, atk: 10 },
    { role: 'char_crossbow', name: 'North Tower Bow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 0, hp: 20, atk: 11 },
    { role: 'char_crossbow', name: 'South Tower Bow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 6, hp: 20, atk: 11 },
  ],
  reinforcementWaves: [
    { turn: 3, gateId: 'east', units: [{ role: 'bellows_hound', col: 8, row: 3 }] },
    { turn: 5, gateId: 'west', units: [{ role: 'ash_pick', col: 0, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Ring Crossfire from L2 Rim Towers',
    surgeEffect: 'Control the central L2 Crown (4,3) or clear both flanks methodically.',
    highGroundControl: 'Corners hold L2 archer perches while center Crown dominates row 3.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'shard_slinger', 'kiln_mender'],
  comboOpportunities: ['kiln_wall_trap', 'glaze_shatter'],
  winConditions: { primary: 'Capture Concentric Ramparts', bonusObjective: 'Occupy the central Crown (4,3) on Turn 4+' },
  ambientAudioProfile: { bed: 'deep_kiln_ring_hum', surgeTone: 'ring_gong_resonance', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Central Crown (4,3) at L2 commands the inner ring once rim snipers are screened.',
    raiderThreatPerches: 'Corner L2 towers (7,0) and (7,6) rain diagonal bolts across the concentric rings.',
    shoveDropVectors: 'Shove Ring Captain (4,3) off the central L2 Crown into (3,2) or (5,4) wet clay.',
    sightlineBreaks: 'Nested Celadon ring walls (4,2)/(4,4) and corner pillars shield inner movement.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Neutralize North Rampart Breaker (5,1) before it smashes your protective inner ring pillars.',
    wallBakeTargets: 'Bake (3,2) and (5,4) to complete inner cover enclosure around the Crown.',
    flankWatch: 'Dual gates (0,3) and (8,3) deploy Bellows Hound (T3) and Ash-Pick (T5) pincers.',
    clayComboSetup: 'Pair Slip Cast on Ring Captain with Stoker Kiln Jet across inner clay pockets.',
  },
  encounterTactics: {
    primaryThreat: '360-degree crossfire from twin L2 tower bows while Rampart Breaker strips cover.',
    counterplaySequence: 'Eliminate Breaker -> Seize Crown (4,3) -> Screen rim bows -> Sweep reinforcement flanks.',
    reinforcementResponse: 'Check which gates remain unsealed before committing Mender to outer lanes.',
    surgeTimingRule: 'Vents at (2,3) and (6,3) guard the east/west ring entrances on Turn 3 cycles.',
  },
  victoryAuditProfile: {
    sRankTurns: 8,
    wallGoal: 3,
    shatterGoal: 3,
    commanderNote: 'Concentric Ramparts victory demands disciplined cover preservation under multi-angle fire.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGrandKilnArch(board, 8, 3, 'east', 'OUTER RING', notes, 'Outer Ring Gate vitrified');
    }
    if (sealed.west) {
      mutatedCount += sealGrandKilnArch(board, 0, 3, 'west', 'INNER RING', notes, 'Inner Ring Gate vitrified');
    }
    return { sectorId: 'sector_18_concentric_ramparts', mutatedCount, activeNotes: notes };
  },
};

export const sector19FlueMaze = {
  id: 'sector_19_flue_maze',
  sectorNumber: 19,
  biome: 'grand_kiln',
  biomeName: 'Grand Kiln',
  title: 'Pressurized Flue Maze',
  tacticalBrief: 'Route thermal jets around staggered baffle walls to trap flankers inside superheated chambers.',
  architecturalNotes: 'Labyrinthine ceramic baffle walls force tight melee engagements around rhythmic exhaust vents.',
  parTurns: 8,
  surgeInterval: 2,
  elevationMap: [
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1],
    [0, 0, 1, 0, 0, 0, 1, 0, 0],
    [1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
  ],
  wetClayTiles: [[3, 1], [3, 3], [3, 5], [5, 2], [5, 4]],
  celadonWallTiles: [[2, 2], [2, 4], [4, 1], [4, 5], [6, 2], [6, 4]],
  kilnVentTiles: [[3, 2], [3, 4], [5, 3], [7, 3]],
  fissureTiles: [[4, 0], [4, 6]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'FLUE VALVE' }],
  raiderSquad: [
    { role: 'shard_reaver', name: 'Baffle Stalker', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 1, hp: 23, atk: 10 },
    { role: 'shard_reaver', name: 'South Stalker', sprite: 'foe-torch-skirmisher.webp', col: 5, row: 5, hp: 23, atk: 10 },
    { role: 'pyre_bomber', name: 'Maze Bomber', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 2, hp: 21, atk: 11 },
    { role: 'glaze_breaker', name: 'Maze Crusher', sprite: 'foe-kiln-crusher.webp', col: 6, row: 3, hp: 27, atk: 11 },
    { role: 'soot_sapper', name: 'Valve Sapper', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 4, hp: 21, atk: 10 },
  ],
  reinforcementWaves: [
    { turn: 3, gateId: 'east', units: [{ role: 'bellows_hound', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: '2-Turn Accelerated Kiln Surge Cycle',
    surgeEffect: 'Every 2nd turn vents erupt and wet clay locks baffle corridors solid.',
    highGroundControl: 'Staggered wall baffles (2,2 / 6,4) block longbow arcs — push aggressively.',
  },
  recommendedSquad: ['kiln_stoker', 'pike_turner', 'slip_caster', 'glaze_warden'],
  comboOpportunities: ['vent_flash_detonation', 'kiln_wall_trap'],
  winConditions: { primary: 'Clear the Flue Maze', bonusObjective: 'Seal 1 baffle choke with baked Celadon wall' },
  ambientAudioProfile: { bed: 'pressurized_flue_whine', surgeTone: 'rapid_valve_release', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Perimeter L1 ring walkways let ranged units shoot over low L0 maze baffles.',
    raiderThreatPerches: 'Baffle Stalkers use staggered (2,2)-(6,4) walls to ambush isolated Guild casters.',
    shoveDropVectors: 'Crucible Shove Maze Crusher (6,3) onto adjacent active vents (5,3) or (7,3).',
    sightlineBreaks: 'Six pre-built Celadon baffles completely block long-range cross-board snipes.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Push tightly as a compact 4-unit phalanx; never leave casters in isolated L0 pockets.',
    wallBakeTargets: 'Bake (3,1) or (3,5) ONLY to seal off flanking Stalkers—keep row 3 open.',
    flankWatch: 'Turn 3 Bellows Hound enters from Flue Valve (8,3) through maze gaps.',
    clayComboSetup: 'Detonate Turn 1-2 Shatter on Maze Crusher (6,3) before Turn 2 surge locks clay.',
  },
  encounterTactics: {
    primaryThreat: 'Accelerated 2-turn Kiln Surge cycle erupting four interior vents twice as fast.',
    counterplaySequence: 'Bait Stalkers -> Pin in baffle clay -> Vent-shove Crusher -> Sweep Sapper & Bomber.',
    reinforcementResponse: 'Seal Flue Valve (8,3) or intercept Hound at the eastern baffle mouth.',
    surgeTimingRule: 'Every even turn (Turn 2, 4, 6) triggers live vent blasts and clay vitrification.',
  },
  victoryAuditProfile: {
    sRankTurns: 8,
    wallGoal: 3,
    shatterGoal: 4,
    commanderNote: 'Flue Maze mastery proves rhythmic turn-counting around 2-turn surge timers.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGrandKilnArch(board, 8, 3, 'east', 'FLUE VALVE', notes, 'Flue Valve sealed shut');
    }
    if (board?.tiles?.[3]?.[4] && board.tiles[3][4].terrain === 'slate') {
      board.tiles[3][4].terrain = 'slag_pit';
      notes.push('Viscous Slag Pit pooled at center maze intersection');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_19_flue_maze', mutatedCount, activeNotes: notes };
  },
};

export const sector20VitrifiedCauseway = {
  id: 'sector_20_vitrified_causeway',
  sectorNumber: 20,
  biome: 'grand_kiln',
  biomeName: 'Grand Kiln',
  title: 'Vitrified Causeway',
  tacticalBrief: 'Break the Slag Matriarch across twin glazed causeways before her Phase 2 slag eruption floods both lanes.',
  architecturalNotes: 'Twin parallel glazed glass roadways suspended above boiling slag pools, overseen by the Slag Matriarch.',
  parTurns: 9,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 1],
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 1, 1, 2, 1, 1, 0, 0],
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [1, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
  ],
  wetClayTiles: [[3, 1], [5, 1], [3, 5], [5, 5], [4, 3]],
  celadonWallTiles: [[3, 3], [5, 3]],
  kilnVentTiles: [[4, 2], [4, 4]],
  fissureTiles: [[2, 2], [2, 4], [6, 2], [6, 4]],
  gateTiles: [
    { col: 8, row: 1, gateId: 'east', label: 'NORTH CAUSEWAY' },
    { col: 8, row: 5, gateId: 'foundry', label: 'SOUTH CAUSEWAY' },
  ],
  raiderSquad: [
    { role: 'slag_matriarch', name: 'Slag Matriarch', sprite: 'boss-soot-overseer.webp', col: 6, row: 3, hp: 44, atk: 12, isBoss: true },
    { role: 'crucible_guard', name: 'Causeway Guard', sprite: 'foe-kiln-crusher.webp', col: 5, row: 1, hp: 30, atk: 10 },
    { role: 'glaze_breaker', name: 'South Causeway Breaker', sprite: 'foe-kiln-crusher.webp', col: 5, row: 5, hp: 28, atk: 11 },
    { role: 'char_crossbow', name: 'North Arch Bow', sprite: 'foe-cinder-marksman.webp', col: 7, row: 1, hp: 20, atk: 11 },
    { role: 'pyre_bomber', name: 'South Arch Bomber', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 5, hp: 21, atk: 11 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'slag_lancer', col: 8, row: 1 }] },
    { turn: 6, gateId: 'foundry', units: [{ role: 'bellows_hound', col: 8, row: 5 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Slag Matriarch Phase 2 Twin Slag Eruption (<=50% HP)',
    surgeEffect: 'At half HP the Matriarch floods adjacent stone into corrosive Slag Pits and gains +25% Shard Ward.',
    highGroundControl: 'Row 1 and Row 5 causeways let Squad split pressure without crossing central fissures.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'shard_slinger', 'kiln_mender'],
  comboOpportunities: ['glaze_shatter', 'molten_surge_cascade'],
  winConditions: { primary: 'Slay the Slag Matriarch', bonusObjective: 'Keep both Causeways clear of Slag Pits' },
  ambientAudioProfile: { bed: 'slag_matriarch_chant', surgeTone: 'vitreous_crack_boom', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Twin L2 Glazed Causeways (row 1 & row 5) elevate your squad above center fissures.',
    raiderThreatPerches: 'North Arch Bow (7,1) and South Arch Bomber (7,5) anchor the far causeway exits.',
    shoveDropVectors: 'Shove Causeway Guard (5,1) or South Breaker (5,5) off the glazed rails onto L0 fissures.',
    sightlineBreaks: 'Central masonry (3,3)/(5,3) and L2 crown (4,3) block cross-lane sniper vectors.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Advance two pairs along North (row 1) and South (row 5) causeways to pincer Matriarch.',
    wallBakeTargets: 'Bake (3,1) or (5,5) only after clearing guards; keep causeway sprints clear.',
    flankWatch: 'Turn 4 Slag Lancer and Turn 6 Bellows Hound enter from North/South Causeway gates.',
    clayComboSetup: 'Apply Wet Clay to Slag Matriarch (6,3) before forcing her <=50% HP Phase 2.',
  },
  encounterTactics: {
    primaryThreat: 'Slag Matriarch Phase 2 diagonal Slag Pit eruption plus -25% Glaze Guard Ward.',
    counterplaySequence: 'Clear causeway escorts -> Prime Clay -> Trigger Phase 2 from L2 rails -> Crack Ward.',
    reinforcementResponse: 'Sealed East/Foundry gates block both late causeway reinforcements.',
    surgeTimingRule: 'Central vents (4,2) and (4,4) punish crossing the pit mid-fight—stay on rows 1 & 5.',
  },
  victoryAuditProfile: {
    sRankTurns: 9,
    wallGoal: 2,
    shatterGoal: 4,
    commanderNote: 'Defeating Slag Matriarch across twin causeways secures the approach to the Grand Spire.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    for (let c = 1; c <= 7; c += 1) {
      if (board?.tiles?.[1]?.[c]) { board.tiles[1][c].terrain = 'glazed_causeway'; mutatedCount += 1; }
      if (board?.tiles?.[5]?.[c]) { board.tiles[5][c].terrain = 'glazed_causeway'; mutatedCount += 1; }
    }
    notes.push('Twin Glazed Causeways boost flank lunge velocity');
    if (sealed.east) mutatedCount += sealGrandKilnArch(board, 8, 1, 'east', 'NORTH CAUSEWAY', notes, 'North Causeway Gate sealed');
    if (sealed.foundry) mutatedCount += sealGrandKilnArch(board, 8, 5, 'foundry', 'SOUTH CAUSEWAY', notes, 'South Causeway Gate sealed');
    return { sectorId: 'sector_20_vitrified_causeway', mutatedCount, activeNotes: notes };
  },
};

export const sector21TwinFurnace = {
  id: 'sector_21_twin_furnace',
  sectorNumber: 21,
  biome: 'grand_kiln',
  biomeName: 'Grand Kiln',
  title: 'Twin Furnace Exchange',
  tacticalBrief: 'Hold the heat-exchange spine while twin furnace blasts sweep the outer corridors.',
  architecturalNotes: 'Symmetrical northern and southern blast furnaces vent heat diagonally across an elevated central platform.',
  parTurns: 8,
  surgeInterval: 3,
  elevationMap: [
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
    [1, 0, 0, 1, 1, 1, 0, 0, 1],
    [0, 0, 1, 2, 2, 2, 1, 0, 0],
    [0, 0, 1, 2, 2, 2, 1, 0, 0],
    [0, 0, 1, 2, 2, 2, 1, 0, 0],
    [1, 0, 0, 1, 1, 1, 0, 0, 1],
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
  ],
  wetClayTiles: [[2, 1], [6, 1], [2, 5], [6, 5], [4, 3]],
  celadonWallTiles: [[3, 2], [5, 2], [3, 4], [5, 4]],
  kilnVentTiles: [[4, 1], [4, 5], [1, 3], [7, 3]],
  fissureTiles: [[3, 0], [5, 0], [3, 6], [5, 6]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'FURNACE GATE' }],
  raiderSquad: [
    { role: 'pyre_bomber', name: 'North Furnace Bomber', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 1, hp: 22, atk: 11 },
    { role: 'pyre_bomber', name: 'South Furnace Bomber', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 5, hp: 22, atk: 11 },
    { role: 'crucible_guard', name: 'Spine Guard', sprite: 'foe-kiln-crusher.webp', col: 5, row: 3, hp: 32, atk: 11 },
    { role: 'glaze_breaker', name: 'Exchange Breaker', sprite: 'foe-kiln-crusher.webp', col: 6, row: 3, hp: 28, atk: 11 },
    { role: 'char_crossbow', name: 'Furnace Marksman', sprite: 'foe-cinder-marksman.webp', col: 8, row: 1, hp: 20, atk: 11 },
  ],
  reinforcementWaves: [
    { turn: 3, gateId: 'east', units: [{ role: 'shard_reaver', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Twin Furnace Cross-Vents',
    surgeEffect: 'Vents at (4,1) and (4,5) punish low-ground flanking; fight from the central L2 island.',
    highGroundControl: 'Central 3x3 L2 mesa (cols 3-5, rows 2-4) is a fortress once corner clay bakes.',
  },
  recommendedSquad: ['glaze_warden', 'kiln_stoker', 'shard_slinger', 'kiln_mender'],
  comboOpportunities: ['kiln_wall_trap', 'vent_flash_detonation'],
  winConditions: { primary: 'Control Twin Furnace Exchange', bonusObjective: 'Hold central L2 mesa with 3+ units' },
  ambientAudioProfile: { bed: 'twin_furnace_blast', surgeTone: 'kiln_overpressure', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Central 3x3 L2 mesa (cols 3-5, rows 2-4) forms an elevated ceramic citadel.',
    raiderThreatPerches: 'Pyre-Bombers at (6,1)/(6,5) and Marksman (8,1) shell the mesa perimeter.',
    shoveDropVectors: 'Knock Spine Guard (5,3) or Exchange Breaker (6,3) off the eastern mesa lip.',
    sightlineBreaks: 'Four corner mesa Celadon walls (3,2)/(5,2)/(3,4)/(5,4) absorb outer mortar arcs.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Seize the central L2 mesa immediately with Warden leading and Slinger taking (4,3).',
    wallBakeTargets: 'Keep mesa edges clear for downhill fire; bake outer clay (2,1)/(2,5) for flank traps.',
    flankWatch: 'Turn 3 Shard-Reaver leaps from Furnace Gate (8,3) up onto the eastern mesa rim.',
    clayComboSetup: 'Drop Clay onto Exchange Breaker (6,3) and detonate across Spine Guard (5,3).',
  },
  encounterTactics: {
    primaryThreat: 'Twin furnace vents (4,1)/(4,5) plus overlapping Pyre-Bomber splash across low flanks.',
    counterplaySequence: 'Claim L2 mesa -> Shatter Spine Guard -> Snipe outer Bombers -> Intercept Reaver.',
    reinforcementResponse: 'Keep Pike-Turner facing east (5,3) on Turn 3 to shove Reaver back off the mesa.',
    surgeTimingRule: 'Outer vents (1,3), (4,1), (4,5), (7,3) erupt every 3 turns—hold the high island.',
  },
  victoryAuditProfile: {
    sRankTurns: 8,
    wallGoal: 3,
    shatterGoal: 3,
    commanderNote: 'Twin Furnace Exchange rewards holding high central ground against outer pressure.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGrandKilnArch(board, 8, 3, 'east', 'FURNACE GATE', notes, 'Furnace Gate sealed shut');
    }
    if ((campaignState?.hpPenalty || 0) >= 2 && board?.tiles?.[3]?.[2]) {
      board.tiles[3][2].terrain = 'kiln';
      notes.push('Overcharged furnace draft ignited western approach vent');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_21_twin_furnace', mutatedCount, activeNotes: notes };
  },
};

export const sector22KilnSpire = {
  id: 'sector_22_kiln_spire',
  sectorNumber: 22,
  biome: 'grand_kiln',
  biomeName: 'Grand Kiln',
  title: 'Grand Kiln Spire',
  tacticalBrief: 'Ascend the spiral ceramic switchback under plunging longbow and mortar fire.',
  architecturalNotes: 'A steep winding switchback ascending from L0 western yard up to the L2 eastern Spire terrace.',
  parTurns: 9,
  surgeInterval: 3,
  elevationMap: [
    [0, 0, 0, 1, 1, 1, 2, 2, 2],
    [0, 1, 1, 1, 0, 1, 2, 2, 2],
    [0, 1, 0, 0, 0, 1, 1, 2, 2],
    [0, 1, 1, 1, 1, 1, 1, 2, 2],
    [0, 0, 0, 1, 0, 0, 1, 1, 2],
    [0, 1, 1, 1, 1, 0, 0, 1, 2],
    [0, 1, 2, 2, 1, 1, 1, 1, 2],
  ],
  wetClayTiles: [[2, 2], [3, 2], [4, 2], [5, 4], [5, 5]],
  celadonWallTiles: [[3, 1], [6, 2], [6, 4]],
  kilnVentTiles: [[4, 3], [6, 3]],
  fissureTiles: [[4, 4], [7, 4]],
  gateTiles: [{ col: 8, row: 3, gateId: 'east', label: 'SPIRE SUMMIT' }],
  raiderSquad: [
    { role: 'char_crossbow', name: 'Summit Sniper North', sprite: 'foe-cinder-marksman.webp', col: 8, row: 0, hp: 21, atk: 11 },
    { role: 'char_crossbow', name: 'Summit Sniper South', sprite: 'foe-cinder-marksman.webp', col: 7, row: 2, hp: 21, atk: 11 },
    { role: 'crucible_guard', name: 'Switchback Bulwark', sprite: 'foe-kiln-crusher.webp', col: 5, row: 3, hp: 33, atk: 11 },
    { role: 'shard_reaver', name: 'Spire Reaver', sprite: 'foe-torch-skirmisher.webp', col: 6, row: 5, hp: 24, atk: 11 },
    { role: 'slag_lancer', name: 'Spire Lancer', sprite: 'foe-ash-pick.webp', col: 4, row: 1, hp: 23, atk: 10 },
    { role: 'pyre_bomber', name: 'Summit Bomber', sprite: 'foe-torch-skirmisher.webp', col: 8, row: 4, hp: 22, atk: 11 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'glaze_breaker', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Uphill Plunging Fire across Switchbacks',
    surgeEffect: 'Bake col 2-4 clay to create ascending cover steps while advancing.',
    highGroundControl: 'Southern flank spur (2,6 - 3,6) offers a hidden L2 firing platform.',
  },
  recommendedSquad: ['glaze_warden', 'kiln_stoker', 'pike_turner', 'kiln_mender'],
  comboOpportunities: ['crucible_ledge_drop', 'celadon_ricochet'],
  winConditions: { primary: 'Summit the Grand Kiln Spire', bonusObjective: 'Reach col 7+ with 3 Guild units alive' },
  ambientAudioProfile: { bed: 'spire_ascent_wind', surgeTone: 'high_spire_chime', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Southern flank L2 spur (2,6)-(3,6) gives an unexpected high platform early.',
    raiderThreatPerches: 'Summit Snipers at (8,0) and (7,2) enjoy continuous L2 height over the climb.',
    shoveDropVectors: 'Hook Switchback Bulwark (5,3) south off L1 stair onto low clay (5,4) or fissure (4,4).',
    sightlineBreaks: 'Bake ascending clay (2,2)-(4,2) into switchback cover shields against Summit Snipers.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Cross the switchback bridge (1,3) swiftly and raise cover along col 2-3 before advancing.',
    wallBakeTargets: 'Vitrify (2,2) and (3,2) to screen the mid-slope ascent from (8,0) Sniper.',
    flankWatch: 'Spire Reaver (6,5) climbs rapidly up the southern flank spur toward Slip-Caster.',
    clayComboSetup: 'Pin Spire Reaver on (5,5) clay and detonate before ascending to row 2-3.',
  },
  encounterTactics: {
    primaryThreat: '6-enemy uphill gauntlet combining plunging crossbows, Spire Reaver, and Turn 4 Glaze-Breaker.',
    counterplaySequence: 'Screen ascent -> Trap Reaver -> Drop Bulwark -> Eliminate Breaker -> Storm Summit.',
    reinforcementResponse: 'Turn 4 Glaze-Breaker spawns at Spire Summit (8,3) to shatter your switchback walls.',
    surgeTimingRule: 'Vents at (4,3) and (6,3) sit directly on the mid-slope landing—time climbs carefully.',
  },
  victoryAuditProfile: {
    sRankTurns: 9,
    wallGoal: 4,
    shatterGoal: 4,
    commanderNote: 'Spire ascent proves mastery over uphill tactical engineering under relentless fire.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGrandKilnArch(board, 8, 3, 'east', 'SPIRE SUMMIT', notes, 'Spire Summit gate sealed');
    }
    if (board?.tiles?.[3]?.[1] && board.tiles[3][1].terrain === 'slate') {
      board.tiles[3][1].terrain = 'kiln_bridge';
      notes.push('Switchback bridge speeds first-turn climb');
      mutatedCount += 1;
    }
    return { sectorId: 'sector_22_kiln_spire', mutatedCount, activeNotes: notes };
  },
};

export const sector23TwinWardens = {
  id: 'sector_23_twin_wardens',
  sectorNumber: 23,
  biome: 'grand_kiln',
  biomeName: 'Grand Kiln',
  title: 'Twin Wardens Sanctum',
  tacticalBrief: 'Divide and shatter Soot-Overseer and Slag Matriarch simultaneously inside the inner sanctum.',
  architecturalNotes: 'Penultimate dual-boss sanctuary bisected by a grand celadon colonnade and dual flanking vents.',
  parTurns: 10,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 1, 1, 0, 1, 1, 2, 2],
    [2, 1, 1, 0, 0, 0, 1, 1, 2],
    [1, 1, 0, 0, 1, 0, 0, 1, 1],
    [1, 0, 0, 0, 2, 0, 0, 0, 1],
    [1, 1, 0, 0, 1, 0, 0, 1, 1],
    [2, 1, 1, 0, 0, 0, 1, 1, 2],
    [2, 2, 1, 1, 0, 1, 1, 2, 2],
  ],
  wetClayTiles: [[3, 2], [3, 4], [5, 2], [5, 4], [4, 1], [4, 5]],
  celadonWallTiles: [[3, 3], [5, 3]],
  kilnVentTiles: [[2, 3], [6, 3]],
  fissureTiles: [[4, 0], [4, 6]],
  gateTiles: [
    { col: 8, row: 3, gateId: 'east', label: 'SANCTUM EAST' },
    { col: 0, row: 3, gateId: 'west', label: 'SANCTUM WEST' },
  ],
  raiderSquad: [
    { role: 'soot_overseer', name: 'Sanctum Overseer', sprite: 'boss-soot-overseer.webp', col: 6, row: 1, hp: 40, atk: 11, isBoss: true },
    { role: 'slag_matriarch', name: 'Sanctum Matriarch', sprite: 'boss-soot-overseer.webp', col: 6, row: 5, hp: 44, atk: 12, isBoss: true },
    { role: 'crucible_guard', name: 'Sanctum Bulwark', sprite: 'foe-kiln-crusher.webp', col: 5, row: 2, hp: 32, atk: 11 },
    { role: 'glaze_breaker', name: 'Sanctum Breaker', sprite: 'foe-kiln-crusher.webp', col: 5, row: 4, hp: 29, atk: 11 },
    { role: 'char_crossbow', name: 'Sanctum Marksman', sprite: 'foe-cinder-marksman.webp', col: 8, row: 3, hp: 22, atk: 11 },
  ],
  reinforcementWaves: [
    { turn: 5, gateId: 'east', units: [{ role: 'pyre_bomber', col: 8, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Dual Boss Phase 2 Overlap',
    surgeEffect: 'Focus one boss down completely before dropping the second below 50% HP.',
    highGroundControl: 'Central Sanctum Dais (4,3) splits line of sight when Celadon walls flank it.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'pike_turner', 'kiln_mender'],
  comboOpportunities: ['glaze_shatter', 'molten_surge_cascade', 'kiln_wall_trap'],
  winConditions: { primary: 'Defeat both Twin Wardens', bonusObjective: 'Never trigger both Phase 2 eruptions on the same turn' },
  ambientAudioProfile: { bed: 'sanctum_dual_drone', surgeTone: 'twin_warden_gong', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Central Sanctum Dais (4,3) at L2 divides boss sightlines when Celadon pillars stand.',
    raiderThreatPerches: 'Sanctum Marksman (8,3) fires straight down row 3 past central colonnade.',
    shoveDropVectors: 'Shove Sanctum Bulwark (5,2) or Breaker (5,4) into perimeter vents or fissures.',
    sightlineBreaks: 'Existing colonnade (3,3)/(5,3) plus baked (3,4)/(5,4) wall off southern Matriarch.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Commit full focus fire north against Sanctum Overseer (6,1) while walling off south.',
    wallBakeTargets: 'Bake (3,4) and (5,4) to delay Sanctum Matriarch (6,5) until Overseer falls.',
    flankWatch: 'Turn 5 Pyre-Bomber from Sanctum East (8,3) punishes static Dais camping.',
    clayComboSetup: 'Use (3,2)/(5,2) clay to prime Overseer + Bulwark for simultaneous Turn 2 Shatter.',
  },
  encounterTactics: {
    primaryThreat: 'Triggering Soot-Overseer and Slag Matriarch Phase 2 eruptions on the same turn.',
    counterplaySequence: 'Wall South lane -> Kill Overseer -> Reset Mend Glaze -> Break Matriarch sequentially.',
    reinforcementResponse: 'Sealed East/West gates neutralize Turn 5 Pyre-Bomber reinforcement completely.',
    surgeTimingRule: 'Vents at (2,3) and (6,3) compound Overseer Phase 2 vents—never cross row 3 blindly.',
  },
  victoryAuditProfile: {
    sRankTurns: 10,
    wallGoal: 4,
    shatterGoal: 5,
    commanderNote: 'Staggered dual-boss takedown is the final test before the Grand Crucible Throne.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) {
      mutatedCount += sealGrandKilnArch(board, 8, 3, 'east', 'SANCTUM EAST', notes, 'Sanctum East Gate sealed');
    }
    if (sealed.west) {
      mutatedCount += sealGrandKilnArch(board, 0, 3, 'west', 'SANCTUM WEST', notes, 'Sanctum West Gate sealed');
    }
    return { sectorId: 'sector_23_twin_wardens', mutatedCount, activeNotes: notes };
  },
};

export const sector24GrandCrucible = {
  id: 'sector_24_grand_crucible',
  sectorNumber: 24,
  biome: 'grand_kiln',
  biomeName: 'Grand Kiln',
  title: 'Grand Crucible Throne',
  tacticalBrief: 'Confront the Grand Kiln Warden atop the molten throne and seal the foundry network forever.',
  architecturalNotes: 'The monumental apex furnace combining concentric porcelain terraces, active magma fissures, and all three campaign gates.',
  parTurns: 11,
  surgeInterval: 3,
  elevationMap: [
    [2, 2, 1, 1, 2, 1, 1, 2, 2],
    [2, 1, 0, 0, 1, 0, 0, 1, 2],
    [1, 0, 0, 1, 1, 1, 0, 0, 1],
    [1, 0, 0, 1, 2, 1, 0, 0, 1],
    [1, 0, 0, 1, 1, 1, 0, 0, 1],
    [2, 1, 0, 0, 1, 0, 0, 1, 2],
    [2, 2, 1, 1, 2, 1, 1, 2, 2],
  ],
  wetClayTiles: [[3, 1], [3, 5], [5, 1], [5, 5], [4, 2], [4, 4]],
  celadonWallTiles: [[3, 2], [3, 4], [5, 2], [5, 4]],
  kilnVentTiles: [[2, 3], [6, 3], [4, 1], [4, 5]],
  fissureTiles: [[6, 1], [6, 5], [7, 2], [7, 4]],
  gateTiles: [
    { col: 8, row: 3, gateId: 'east', label: 'THRONE EAST' },
    { col: 0, row: 3, gateId: 'west', label: 'THRONE WEST' },
    { col: 4, row: 0, gateId: 'foundry', label: 'CROWN ARCH' },
  ],
  raiderSquad: [
    { role: 'grand_kiln_warden', name: 'Grand Kiln Warden', sprite: 'boss-molten-colossus.webp', col: 6, row: 3, hp: 58, atk: 13, isBoss: true },
    { role: 'crucible_guard', name: 'Throne Guard North', sprite: 'foe-kiln-crusher.webp', col: 5, row: 1, hp: 32, atk: 11 },
    { role: 'crucible_guard', name: 'Throne Guard South', sprite: 'foe-kiln-crusher.webp', col: 5, row: 5, hp: 32, atk: 11 },
    { role: 'pyre_bomber', name: 'Throne Pyre', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 1, hp: 22, atk: 11 },
    { role: 'char_crossbow', name: 'Throne Sniper', sprite: 'foe-cinder-marksman.webp', col: 8, row: 0, hp: 22, atk: 11 },
    { role: 'shard_reaver', name: 'Throne Reaver', sprite: 'foe-torch-skirmisher.webp', col: 7, row: 5, hp: 25, atk: 11 },
  ],
  reinforcementWaves: [
    { turn: 4, gateId: 'east', units: [{ role: 'slag_lancer', col: 8, row: 3 }] },
    { turn: 6, gateId: 'foundry', units: [{ role: 'glaze_breaker', col: 4, row: 0 }] },
    { turn: 8, gateId: 'west', units: [{ role: 'bellows_hound', col: 0, row: 3 }] },
  ],
  hazardForecast: {
    primaryHazard: 'Grand Kiln Overdrive & Triple Gate Reinforcements',
    surgeEffect: 'Every previously sealed Gate Doctrine pays off here by blocking one reinforcement wave.',
    highGroundControl: 'Central L2 Throne Dais (4,3) controls the entire Grand Crucible.',
  },
  recommendedSquad: ['kiln_stoker', 'glaze_warden', 'pike_turner', 'kiln_mender'],
  comboOpportunities: ['glaze_shatter', 'molten_surge_cascade', 'crucible_ledge_drop', 'vent_flash_detonation'],
  winConditions: { primary: 'Slay the Grand Kiln Warden', bonusObjective: 'Complete Sector 24 at S-Rank within 11 turns' },
  ambientAudioProfile: { bed: 'grand_crucible_choir', surgeTone: 'throne_overdrive_bell', dangerLevel: 5 },
  elevationControlNotes: {
    bestGuildPerches: 'Central L2 Throne Dais (4,3) and corner L2 bastions match the Apex Warden height.',
    raiderThreatPerches: 'Throne Sniper (8,0) and Throne Pyre (7,1) hold northern L2-L1 high ground.',
    shoveDropVectors: 'Drop Throne Reaver (7,5) or Guards into eastern fissures (6,1), (6,5), (7,2), (7,4).',
    sightlineBreaks: 'Four inner Celadon pillars (3,2)/(3,4)/(5,2)/(5,4) anchor the Throne defense ring.',
  },
  openingPositioningPlan: {
    turn1Priority: 'Break Throne Guard North (5,1) and South (5,5) early with chained Shatter bursts.',
    wallBakeTargets: 'Bake (3,1)/(3,5) or (4,2)/(4,4) to close diagonal mortar lanes during Overdrive.',
    flankWatch: 'Watch Turns 4, 6, 8 at any unsealed East, Foundry, or West Throne Gate.',
    clayComboSetup: 'Prime Grand Kiln Warden (6,3) with Clay before crossing 55% HP Overdrive.',
  },
  encounterTactics: {
    primaryThreat: 'Grand Kiln Warden Phase 2 opening alternating Fissures and Vents across the Dais.',
    counterplaySequence: 'Clear Throne Guards -> Hold Dais cover -> Stagger Overdrive -> Heal & chain Shatter.',
    reinforcementResponse: 'Every sealed Gate from Acts I-II permanently blocks one Throne wave here.',
    surgeTimingRule: 'Four Throne vents + Overdrive fractures demand Mend Glaze rotation every surge cycle.',
  },
  victoryAuditProfile: {
    sRankTurns: 11,
    wallGoal: 4,
    shatterGoal: 5,
    commanderNote: 'Reclaiming the Grand Crucible Throne completes the 24-sector SLIPGLAZE campaign.',
  },
  sectorMutator(board, campaignState) {
    const sealed = campaignState?.sealedGates || {};
    const notes = [];
    let mutatedCount = 0;
    if (sealed.east) mutatedCount += sealGrandKilnArch(board, 8, 3, 'east', 'THRONE EAST', notes, 'Throne East Gate sealed');
    if (sealed.west) mutatedCount += sealGrandKilnArch(board, 0, 3, 'west', 'THRONE WEST', notes, 'Throne West Gate sealed');
    if (sealed.foundry) mutatedCount += sealGrandKilnArch(board, 4, 0, 'foundry', 'CROWN ARCH', notes, 'Crown Arch sealed');
    return { sectorId: 'sector_24_grand_crucible', mutatedCount, activeNotes: notes };
  },
};

export const SECTORS_GRAND_KILN_CATALOG = [
  sector17GlazeBridge,
  sector18ConcentricRamparts,
  sector19FlueMaze,
  sector20VitrifiedCauseway,
  sector21TwinFurnace,
  sector22KilnSpire,
  sector23TwinWardens,
  sector24GrandCrucible,
];
