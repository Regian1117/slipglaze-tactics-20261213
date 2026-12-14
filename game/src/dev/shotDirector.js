import {
  createBaseBoard,
  getAllUnitDefinitions,
  getRosterProofCatalog,
  createShot1HeroState,
  createShot2BossPhase2State,
  createShot3GateTradeoffState,
  createShot4VictoryState,
} from './shotScenarioFixtures.js';

export {
  createBaseBoard,
  getAllUnitDefinitions,
  getRosterProofCatalog,
  createShot1HeroState,
  createShot2BossPhase2State,
  createShot3GateTradeoffState,
  createShot4VictoryState,
};

export function parseShotParam(searchString) {
  const params = new URLSearchParams(searchString || '');
  const raw = Number(params.get('shot'));
  if (raw === 1 || raw === 2 || raw === 3 || raw === 4) return raw;
  return 0;
}

export function createStateForSector(sectorNumber, campaign, catalogApi) {
  const sector = catalogApi?.getSectorDefinition ? catalogApi.getSectorDefinition(sectorNumber) : null;
  if (!sector) return createShot1HeroState(campaign);
  if (campaign) {
    campaign.sector = sector.sectorNumber;
  }

  const board = createBaseBoard(9, 7);
  for (let r = 0; r < 7; r += 1) {
    for (let c = 0; c < 9; c += 1) {
      board.tiles[r][c].elevation = sector.elevationMap?.[r]?.[c] || 0;
      board.tiles[r][c].gateId = null;
      board.tiles[r][c].gateLabel = null;
    }
  }
  (sector.wetClayTiles || []).forEach(([c, r]) => { if (board.tiles[r]?.[c]) board.tiles[r][c].terrain = 'clay'; });
  (sector.celadonWallTiles || []).forEach(([c, r]) => { if (board.tiles[r]?.[c]) board.tiles[r][c].terrain = 'celadon'; });
  (sector.kilnVentTiles || []).forEach(([c, r]) => { if (board.tiles[r]?.[c]) board.tiles[r][c].terrain = 'kiln'; });
  (sector.fissureTiles || []).forEach(([c, r]) => { if (board.tiles[r]?.[c]) board.tiles[r][c].terrain = 'fissure'; });
  (sector.gateTiles || []).forEach((g) => {
    if (board.tiles[g.row]?.[g.col]) {
      board.tiles[g.row][g.col].gateId = g.gateId;
      board.tiles[g.row][g.col].gateLabel = g.label;
    }
  });
  if (typeof sector.sectorMutator === 'function') {
    sector.sectorMutator(board, campaign);
  }

  const defs = getAllUnitDefinitions();
  const guildSpawn = [
    { ...defs.stoker, col: 1, row: 3 },
    { ...defs.warden, col: 2, row: 2 },
    { ...defs.caster, col: 1, row: 4 },
    { ...defs.pike, col: 2, row: 4 },
  ].map((u) => {
    const unit = {
      ...u,
      moveBonus: campaign?.moveBonus || 0,
      hasMoved: false,
      hasActed: false,
      clayed: false,
      glazeGuarded: false,
    };
    if (campaign?.hpPenalty) {
      unit.maxHp = Math.max(8, unit.maxHp - campaign.hpPenalty);
      unit.hp = unit.maxHp;
    }
    if (campaign?.evadePenalty) unit.evade = Math.max(0, Math.min(60, (unit.evade || 10) - campaign.evadePenalty));
    if (campaign?.atkBonus) unit.atk = Math.max(3, (unit.atk || 8) + campaign.atkBonus);
    if (campaign?.speedBonus) unit.speed = Math.max(2, (unit.speed || 6) + campaign.speedBonus);
    return unit;
  });

  const raiderSpawn = (sector.raiderSquad || []).map((entry, idx) => {
    const tpl = catalogApi?.getFoeTemplate ? catalogApi.getFoeTemplate(entry.role) : null;
    const stats = tpl?.stats || {};
    const maxHp = entry.hp || stats.maxHp || 18;
    return {
      id: `${entry.role}_${idx + 1}`,
      name: entry.name || tpl?.name || 'Raider',
      faction: 'raider',
      sprite: entry.sprite || tpl?.sprite || 'foe-ash-pick.webp',
      hp: maxHp,
      maxHp,
      move: stats.move || 3,
      speed: stats.speed || 6,
      evade: stats.evade || 10,
      atk: entry.atk || stats.atk || 7,
      attackRange: stats.attackRange || 2,
      baseHit: stats.baseHit || 82,
      isBoss: Boolean(entry.isBoss || tpl?.isBoss),
      col: entry.col,
      row: entry.row,
    };
  });

  const units = [...guildSpawn, ...raiderSpawn];
  const turnOrder = units.slice().sort((a, b) => b.speed - a.speed).map((u) => u.id);
  const firstGuild = units.find((u) => u.id === turnOrder[0] && u.faction === 'guild') || guildSpawn[0];
  const readyPrompt = sector.sectorNumber === 1
    ? 'Turn 1 ready: select a glowing tile or use Arrows/WASD + Enter to advance and fire Kiln Jet.'
    : `${sector.title}: ${sector.tacticalBrief}`;

  return {
    shotMode: 0,
    overlayMode: 'none',
    board,
    boardVersion: 1,
    units,
    activeUnitId: firstGuild.id,
    selectedAbilityId: firstGuild.abilities[0],
    turnOrder,
    turnNumber: 1,
    maxTurns: Math.max(8, (sector.parTurns || 6) + 4),
    cursor: { col: firstGuild.col, row: firstGuild.row },
    campaign,
    rngSeed: 4000 + sector.sectorNumber * 317,
    sectorTitle: sector.title,
    sectorBrief: sector.tacticalBrief,
    stats: { wallsBaked: 0, shatters: 0, attacksResolved: 0, sealedGateName: '' },
    decals: [],
    floaters: [],
    lastMissAudit: readyPrompt,
    missHistory: [],
    timeSec: 0,
    userInteracted: false,
    outcome: 'ongoing',
  };
}

export function createStateForShot(shotNum, campaign, catalogApi) {
  if (shotNum === 2) return createShot2BossPhase2State(campaign);
  if (shotNum === 3) return createShot3GateTradeoffState(campaign);
  if (shotNum === 4) return createShot4VictoryState(campaign);
  if (shotNum === 1) return createShot1HeroState(campaign);
  return createStateForSector(1, campaign, catalogApi);
}
