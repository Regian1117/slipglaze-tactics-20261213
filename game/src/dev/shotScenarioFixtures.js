export function createBaseBoard(cols = 9, rows = 7) {
  const tiles = [];
  for (let r = 0; r < rows; r += 1) {
    const row = [];
    for (let c = 0; c < cols; c += 1) {
      row.push({ col: c, row: r, terrain: 'slate', elevation: 0, baked: false, sealed: false, gateId: null });
    }
    tiles.push(row);
  }
  tiles[3][8].gateId = 'east';
  tiles[3][8].gateLabel = 'EAST GATE';
  return { cols, rows, tiles };
}

function applyElevationZones(board, level1, level2) {
  for (const [c, r] of level1) {
    if (board.tiles[r]?.[c]) board.tiles[r][c].elevation = 1;
  }
  for (const [c, r] of level2) {
    if (board.tiles[r]?.[c]) board.tiles[r][c].elevation = 2;
  }
}

export function getAllUnitDefinitions() {
  return {
    stoker: { id: 'stoker', name: 'Kiln-Stoker', faction: 'guild', sprite: 'unit-kiln-stoker.webp', hp: 22, maxHp: 22, move: 3, speed: 9, evade: 10, atk: 11, abilities: ['kiln_jet', 'slip_cast', 'glaze_guard'] },
    warden: { id: 'warden', name: 'Glaze-Warden', faction: 'guild', sprite: 'unit-glaze-warden.webp', hp: 24, maxHp: 24, move: 3, speed: 7, evade: 15, atk: 9, abilities: ['glaze_guard', 'pike_thrust', 'slip_cast'] },
    caster: { id: 'caster', name: 'Slip-Caster', faction: 'guild', sprite: 'unit-slip-caster.webp', hp: 18, maxHp: 18, move: 3, speed: 6, evade: 15, atk: 8, abilities: ['slip_cast', 'kiln_jet', 'glaze_guard'] },
    slinger: { id: 'slinger', name: 'Shard-Slinger', faction: 'guild', sprite: 'unit-shard-slinger.webp', hp: 17, maxHp: 17, move: 3, speed: 5, evade: 15, atk: 8, abilities: ['shard_volley', 'slip_cast', 'glaze_guard'] },
    pike: { id: 'pike', name: 'Pike-Turner', faction: 'guild', sprite: 'unit-pike-turner.webp', hp: 21, maxHp: 21, move: 3, speed: 8, evade: 12, atk: 9, abilities: ['crucible_shove', 'pike_thrust', 'glaze_guard'] },
    mender: { id: 'mender', name: 'Kiln-Mender', faction: 'guild', sprite: 'unit-kiln-mender.webp', hp: 19, maxHp: 19, move: 3, speed: 6, evade: 15, atk: 7, abilities: ['mend_glaze', 'glaze_guard', 'slip_cast'] },
    ashPick: { id: 'ash1', name: 'Ash-Pick', faction: 'raider', sprite: 'foe-ash-pick.webp', hp: 15, maxHp: 18, move: 3, speed: 4, evade: 10, atk: 7, attackRange: 1, baseHit: 82 },
    torch: { id: 'torch1', name: 'Torch-Skirmisher', faction: 'raider', sprite: 'foe-torch-skirmisher.webp', hp: 14, maxHp: 18, move: 3, speed: 8, evade: 12, atk: 7, attackRange: 2, baseHit: 80 },
    marksman: { id: 'mark1', name: 'Cinder-Marksman', faction: 'raider', sprite: 'foe-cinder-marksman.webp', hp: 16, maxHp: 16, move: 2, speed: 6, evade: 10, atk: 8, attackRange: 4, baseHit: 81 },
    crusher: { id: 'crush1', name: 'Kiln-Crusher', faction: 'raider', sprite: 'foe-kiln-crusher.webp', hp: 24, maxHp: 26, move: 2, speed: 3, evade: 5, atk: 9, attackRange: 1, baseHit: 84 },
    overseer: { id: 'boss1', name: 'Soot-Overseer', faction: 'raider', sprite: 'boss-soot-overseer.webp', hp: 15, maxHp: 38, move: 2, speed: 5, evade: 10, atk: 10, attackRange: 2, baseHit: 84, isBoss: true },
    colossus: { id: 'colossus1', name: 'Molten Colossus', faction: 'raider', sprite: 'boss-molten-colossus.webp', hp: 28, maxHp: 46, move: 2, speed: 7, evade: 10, atk: 11, attackRange: 3, baseHit: 86, isBoss: true, phase2: true },
  };
}

export function getRosterProofCatalog() {
  return {
    guild: [
      { name: 'Kiln-Stoker', role: '3-Tile Jet', sprite: 'unit-kiln-stoker.webp', isBoss: false },
      { name: 'Glaze-Warden', role: 'Shield Guard', sprite: 'unit-glaze-warden.webp', isBoss: false },
      { name: 'Slip-Caster', role: 'Clay Snare', sprite: 'unit-slip-caster.webp', isBoss: false },
      { name: 'Shard-Slinger', role: 'High Sniper', sprite: 'unit-shard-slinger.webp', isBoss: false },
      { name: 'Pike-Turner', role: 'Ledge Shove', sprite: 'unit-pike-turner.webp', isBoss: false },
      { name: 'Kiln-Mender', role: 'Glaze Medic', sprite: 'unit-kiln-mender.webp', isBoss: false },
    ],
    foes: [
      { name: 'Ash-Pick', role: 'Shock Troop', sprite: 'foe-ash-pick.webp', isBoss: false },
      { name: 'Torch-Skirm', role: 'Flank Raider', sprite: 'foe-torch-skirmisher.webp', isBoss: false },
      { name: 'Cinder-Mark', role: 'Longbow', sprite: 'foe-cinder-marksman.webp', isBoss: false },
      { name: 'Kiln-Crusher', role: 'Siege Mauler', sprite: 'foe-kiln-crusher.webp', isBoss: false },
      { name: 'Soot-Overseer', role: 'Phase 1 Boss', sprite: 'boss-soot-overseer.webp', isBoss: true },
      { name: 'Molten Colossus', role: 'Phase 2 Boss', sprite: 'boss-molten-colossus.webp', isBoss: true },
    ],
  };
}

export function createShot1HeroState(campaign) {
  const board = createBaseBoard(9, 7);
  applyElevationZones(
    board,
    [[3, 0], [4, 0], [2, 1], [3, 1], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3], [0, 4], [1, 4], [2, 4], [3, 4], [7, 1], [7, 2], [8, 2]],
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2], [1, 2]]
  );
  [[3, 3], [4, 3], [5, 4], [2, 5]].forEach(([c, r]) => { board.tiles[r][c].terrain = 'clay'; });
  [[4, 2], [6, 2]].forEach(([c, r]) => { board.tiles[r][c].terrain = 'celadon'; });
  [[1, 3], [7, 4]].forEach(([c, r]) => { board.tiles[r][c].terrain = 'kiln'; });

  const defs = getAllUnitDefinitions();
  const units = [
    { ...defs.stoker, col: 2, row: 3 },
    { ...defs.warden, col: 5, row: 2, hp: 19 },
    { ...defs.caster, col: 2, row: 5 },
    { ...defs.slinger, col: 1, row: 2 },
    { ...defs.ashPick, col: 5, row: 3, clayed: true },
    { ...defs.torch, col: 5, row: 4, clayed: true },
    { ...defs.marksman, col: 7, row: 2 },
    { ...defs.crusher, col: 6, row: 4 },
  ];

  return {
    shotMode: 1, overlayMode: 'none', board, boardVersion: 1, units, activeUnitId: 'stoker',
    selectedAbilityId: 'kiln_jet', turnOrder: ['stoker', 'torch1', 'warden', 'mark1', 'caster', 'crush1'],
    turnNumber: 3, maxTurns: 10, cursor: { col: 5, row: 3 }, campaign, rngSeed: 7331,
    stats: { wallsBaked: 2, shatters: 2, attacksResolved: 5, sealedGateName: '' },
    decals: [{ col: 4, row: 2, kind: 'kiln_scorch', seed: 11 }, { col: 5, row: 3, kind: 'ceramic_shards', seed: 29 }],
    floaters: [],
    lastMissAudit: 'MISS: Cinder-Marksman missed Warden due to Celadon Cover -25% (rolled 78 above 56%)',
    missHistory: [{ turn: 2, attacker: 'Cinder-Marksman', defender: 'Glaze-Warden', reason: 'Celadon Cover -25%', roll: 78, threshold: 56 }],
    timeSec: 0, userInteracted: false, outcome: 'ongoing',
  };
}

export function createShot2BossPhase2State(campaign) {
  const board = createBaseBoard(9, 7);
  applyElevationZones(
    board,
    [[3, 2], [2, 2], [1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [1, 5], [2, 5], [7, 1], [7, 2], [8, 2], [7, 3], [8, 3], [7, 4], [8, 4], [7, 5]],
    [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [7, 0], [8, 0], [8, 1], [0, 5], [0, 6], [1, 6]]
  );
  [[3, 3], [4, 3], [5, 4], [6, 3]].forEach(([c, r]) => { board.tiles[r][c].terrain = 'fissure'; });
  [[4, 2], [3, 4], [7, 2]].forEach(([c, r]) => { board.tiles[r][c].terrain = 'celadon'; });
  [[2, 4], [6, 5]].forEach(([c, r]) => { board.tiles[r][c].terrain = 'clay'; });

  const defs = getAllUnitDefinitions();
  const units = [
    { ...defs.pike, col: 3, row: 1, hp: 18 },
    { ...defs.warden, col: 2, row: 3, hp: 16, glazeGuarded: true },
    { ...defs.stoker, col: 1, row: 4, hp: 17 },
    { ...defs.mender, col: 2, row: 5, hp: 19 },
    { ...defs.overseer, col: 3, row: 2, hp: 15 },
    { ...defs.colossus, col: 5, row: 3 },
    { ...defs.marksman, col: 7, row: 1 },
    { ...defs.crusher, col: 6, row: 5, clayed: true },
  ];

  return {
    shotMode: 2, overlayMode: 'boss_phase2', board, boardVersion: 1, units, activeUnitId: 'pike',
    selectedAbilityId: 'crucible_shove', turnOrder: ['pike', 'colossus1', 'warden', 'mark1', 'stoker', 'mender'],
    turnNumber: 5, maxTurns: 10, cursor: { col: 3, row: 2 }, campaign, rngSeed: 8911,
    stats: { wallsBaked: 3, shatters: 4, attacksResolved: 9, sealedGateName: '' },
    decals: [{ col: 4, row: 3, kind: 'kiln_scorch', seed: 19 }, { col: 5, row: 3, kind: 'ceramic_shards', seed: 47 }],
    floaters: [],
    lastMissAudit: 'MISS: Cinder-Marksman missed Warden due to Celadon Cover -25% (rolled 78 above 56%)',
    missHistory: [], timeSec: 0, userInteracted: false, outcome: 'ongoing',
  };
}

export function createShot3GateTradeoffState(campaign) {
  const base = createShot1HeroState(campaign);
  base.shotMode = 3;
  base.overlayMode = 'gate_tradeoff';
  base.campaign.sector = 4;
  base.campaign.sealedGates.east = true;
  base.board.tiles[3][8].terrain = 'celadon';
  base.board.tiles[3][8].sealed = true;
  base.stats.wallsBaked = 4;
  base.stats.shatters = 5;
  base.boardVersion = 2;
  return base;
}

export function createShot4VictoryState(campaign) {
  const board = createBaseBoard(9, 7);
  applyElevationZones(
    board,
    [[3, 0], [4, 0], [2, 1], [3, 1], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3], [0, 4], [1, 4], [2, 4], [3, 4], [7, 1], [7, 2], [8, 2]],
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2], [1, 2]]
  );
  [[4, 2], [4, 3], [6, 2], [8, 3]].forEach(([c, r]) => { board.tiles[r][c].terrain = 'celadon'; });
  board.tiles[3][8].sealed = true;
  [[2, 4], [6, 4]].forEach(([c, r]) => { board.tiles[r][c].terrain = 'kiln'; });

  const defs = getAllUnitDefinitions();
  const units = [
    { ...defs.stoker, col: 3, row: 3, hp: 18 },
    { ...defs.warden, col: 5, row: 2, hp: 15 },
    { ...defs.caster, col: 2, row: 4, hp: 14 },
    { ...defs.slinger, col: 4, row: 4, hp: 17 },
  ];

  return {
    shotMode: 4, overlayMode: 'victory', board, boardVersion: 1, units, activeUnitId: 'stoker',
    selectedAbilityId: 'kiln_jet', turnOrder: ['stoker', 'warden', 'caster', 'slinger'],
    turnNumber: 6, maxTurns: 10, cursor: { col: 8, row: 3 }, campaign, rngSeed: 9901,
    stats: { wallsBaked: 4, shatters: 5, attacksResolved: 12, sealedGateName: 'EAST GATE' },
    decals: [
      { col: 4, row: 3, kind: 'kiln_scorch', seed: 13 },
      { col: 5, row: 3, kind: 'ceramic_shards', seed: 33 },
      { col: 6, row: 4, kind: 'ceramic_shards', seed: 71 },
    ],
    floaters: [],
    lastMissAudit: 'MISS: Cinder-Marksman missed Warden due to Celadon Cover -25% (rolled 78 above 56%)',
    missHistory: [], timeSec: 0, userInteracted: false, outcome: 'victory',
  };
}
