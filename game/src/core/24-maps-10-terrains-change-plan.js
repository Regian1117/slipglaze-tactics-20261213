export function createCampaignProgression() {
  return {
    sector: 3, sealedGates: { east: false, west: false, foundry: false }, chosenDoctrines: [],
    coverBonus: 0, flankPenalty: 0, shatterBonus: 0, hpPenalty: 0, moveBonus: 0, evadePenalty: 0, sectorCatalogHook: null,
  };
}

export function getCampaignBiomes() {
  return [
    { id: 'terrace_foundry', name: 'Terrace Foundry', sectors: [1, 8], hazard: 'Wet Terracotta Slip' },
    { id: 'crucible_vaults', name: 'Crucible Vaults', sectors: [9, 16], hazard: 'Kiln Vent Surge' },
    { id: 'grand_kiln', name: 'Grand Kiln', sectors: [17, 24], hazard: 'Molten Fissures' },
  ];
}

export function getTenTerrainRuleProfiles() {
  return [
    { id: 'slate', name: 'Kiln Slate', moveCost: 1, coverDelta: 0, hazardDamage: 0, vitrifiesInto: null },
    { id: 'clay', name: 'Wet Terracotta Slip', moveCost: 2, coverDelta: -10, hazardDamage: 0, vitrifiesInto: 'celadon' },
    { id: 'celadon', name: 'Celadon Wall', moveCost: 99, coverDelta: 25, hazardDamage: 0, vitrifiesInto: null },
    { id: 'kiln', name: 'Kiln Vent', moveCost: 1, coverDelta: 0, hazardDamage: 6, vitrifiesInto: null },
    { id: 'fissure', name: 'Molten Fissure', moveCost: 2, coverDelta: -10, hazardDamage: 6, vitrifiesInto: null },
    { id: 'ash_drift', name: 'Ash Drift', moveCost: 2, coverDelta: 10, hazardDamage: 0, vitrifiesInto: 'celadon' },
    { id: 'slip_sluice', name: 'Slip Sluice', moveCost: 2, coverDelta: -15, hazardDamage: 0, vitrifiesInto: 'celadon' },
    { id: 'glazed_bridge', name: 'Glazed Bridge', moveCost: 1, coverDelta: 5, hazardDamage: 0, vitrifiesInto: null },
    { id: 'cinder_grate', name: 'Cinder Grate', moveCost: 1, coverDelta: 0, hazardDamage: 4, vitrifiesInto: null },
    { id: 'sealed_gate', name: 'Sealed Gate Masonry', moveCost: 99, coverDelta: 35, hazardDamage: 0, vitrifiesInto: null },
  ];
}

export function registerSectorCatalogHook(campaign, catalogProvider) {
  if (!campaign || typeof catalogProvider !== 'function') return false;
  campaign.sectorCatalogHook = catalogProvider;
  return true;
}

export function resolveSectorConfig(campaign, sectorNum) {
  const clamped = Math.max(1, Math.min(24, sectorNum || campaign?.sector || 1));
  if (campaign && typeof campaign.sectorCatalogHook === 'function') return campaign.sectorCatalogHook(clamped, campaign);
  const biomes = getCampaignBiomes();
  const biome = biomes.find((b) => clamped >= b.sectors[0] && clamped <= b.sectors[1]) || biomes[0];
  return { sector: clamped, biomeId: biome.id, biomeName: biome.name, hazard: biome.hazard, sealedGates: { ...(campaign?.sealedGates || {}) } };
}

export function sealSectorGate(campaign, gateId) {
  if (!campaign || !gateId) return;
  if (!campaign.sealedGates) campaign.sealedGates = {};
  campaign.sealedGates[gateId] = true;
}

export function applySealedGatesToBoard(board, campaign) {
  if (!board || !campaign?.sealedGates) return 0;
  let applied = 0;
  for (const [gateId, coords] of Object.entries({ east: [8, 3], west: [0, 3], foundry: [4, 0] })) {
    if (!campaign.sealedGates[gateId]) continue;
    const tile = board.tiles[coords[1]]?.[coords[0]];
    if (tile) { tile.terrain = 'celadon'; tile.sealed = true; tile.gateId = gateId; applied += 1; }
  }
  return applied;
}

export function getSectorModifierSummary(campaign) {
  if (!campaign) return 'STANDARD KILN';
  const tags = [];
  if (campaign.sealedGates?.east) tags.push('EAST GATE SEALED');
  if (campaign.sealedGates?.west) tags.push('WEST GATE SEALED');
  if (campaign.sealedGates?.foundry) tags.push('FOUNDRY SEALED');
  if (campaign.shatterBonus > 0) tags.push(`+${campaign.shatterBonus} SHATTER`);
  if (campaign.moveBonus > 0) tags.push(`+${campaign.moveBonus} MOVE`);
  return tags.length > 0 ? tags.join(' · ') : `SECTOR ${campaign.sector || 3} COURTYARD`;
}

export function buildSectorTransitionState(campaign) {
  const nextSector = Math.min(24, (campaign?.sector || 3) + 1);
  const cfg = resolveSectorConfig(campaign, nextSector);
  return { nextSector, biomeName: cfg.biomeName, gateBanner: campaign?.sealedGates?.east ? `EAST GATE SEALED FOR SECTOR ${nextSector + 1}` : `ADVANCE TO SECTOR ${nextSector} (${cfg.biomeName})` };
}

export function applyWetSlipTile(state, col, row) {
  const tile = state.board.tiles[row]?.[col];
  if (!tile || tile.terrain === 'celadon' || tile.sealed) return false;
  if (tile.terrain !== 'clay') {
    tile.terrain = 'clay';
    state.boardVersion = (state.boardVersion || 0) + 1;
  }
  createPersistentScarDecal(state, col, row, 'slip_puddle');
  const occupant = state.units.find((u) => u.hp > 0 && u.col === col && u.row === row);
  if (occupant) occupant.clayed = true;
  return true;
}

export function vitrifySlipToCeladonWall(state, col, row) {
  const tile = state.board.tiles[row]?.[col];
  if (!tile || tile.terrain !== 'clay') return { baked: false, gateSealed: null };
  const occupant = state.units.find((u) => u.hp > 0 && u.col === col && u.row === row);
  if (occupant) return { baked: false, gateSealed: null };
  tile.terrain = 'celadon';
  tile.baked = true;
  state.boardVersion = (state.boardVersion || 0) + 1;
  state.stats.wallsBaked = (state.stats.wallsBaked || 0) + 1;
  createPersistentScarDecal(state, col, row, 'kiln_scorch');
  const gateSealed = checkSectorGateSeal(state, tile);
  return { baked: true, gateSealed };
}

export function checkSectorGateSeal(state, tile) {
  if (!tile || !tile.gateId) return null;
  tile.sealed = true;
  state.boardVersion = (state.boardVersion || 0) + 1;
  if (state.campaign?.sealedGates) state.campaign.sealedGates[tile.gateId] = true;
  state.stats.sealedGateName = tile.gateLabel || 'EAST GATE';
  return tile.gateId;
}

export function processKilnJetPath(state, jetTiles, caster) {
  const bakedTiles = [];
  const sealedGates = [];
  const hitUnits = [];
  for (const step of jetTiles) {
    const tile = state.board.tiles[step.row]?.[step.col];
    if (!tile) continue;
    const occupant = state.units.find((u) => u.hp > 0 && u.col === step.col && u.row === step.row);
    if (!occupant && tile.terrain === 'clay') {
      const outcome = vitrifySlipToCeladonWall(state, step.col, step.row);
      if (outcome.baked) bakedTiles.push({ col: step.col, row: step.row });
      if (outcome.gateSealed) sealedGates.push(outcome.gateSealed);
    } else {
      createPersistentScarDecal(state, step.col, step.row, 'kiln_scorch');
      if (occupant && (!caster || occupant.faction !== caster.faction)) hitUnits.push(occupant);
    }
  }
  return { bakedTiles, sealedGates, hitUnits };
}

export function placeMoltenKilnVent(state, col, row, isFissure = false) {
  const tile = state.board.tiles[row]?.[col];
  if (!tile || tile.terrain === 'celadon' || tile.sealed) return false;
  tile.terrain = isFissure ? 'fissure' : 'kiln';
  state.boardVersion = (state.boardVersion || 0) + 1;
  createPersistentScarDecal(state, col, row, isFissure ? 'molten_fissure' : 'kiln_scorch');
  return true;
}

export function applyClayStatusOnStep(state, unit, col, row) {
  const tile = state.board.tiles[row]?.[col];
  if (!tile || !unit) return false;
  if (tile.terrain === 'clay') {
    unit.clayed = true;
    createPersistentScarDecal(state, col, row, 'mud_footprint');
    return true;
  }
  return false;
}

export function runKilnSurgeWorldRewrite(state, applyDamageFn) {
  const { board, units } = state; const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let wallsBaked = 0; let ventsErupted = 0; let unitsBurned = 0;
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const tile = board.tiles[r][c];
      if (tile.terrain === 'clay') {
        let occ = units.find((u) => u.hp > 0 && u.col === c && u.row === r);
        if (occ) {
          if (applyDamageFn) applyDamageFn(state, occ, 4, 'damage');
          unitsBurned += 1;
          if (occ.hp > 0) {
            for (const [dc, dr] of dirs) {
              const adj = board.tiles[r + dr]?.[c + dc];
              if (adj && adj.terrain !== 'celadon' && !adj.sealed && !units.some((u) => u.hp > 0 && u.col === c + dc && u.row === r + dr)) {
                occ.col = c + dc; occ.row = r + dr; occ = null; break;
              }
            }
          } else { occ = null; }
        }
        if (!occ) {
          tile.terrain = 'celadon'; tile.baked = true; wallsBaked += 1;
          state.stats.wallsBaked = (state.stats.wallsBaked || 0) + 1;
          createPersistentScarDecal(state, c, r, 'kiln_scorch'); checkSectorGateSeal(state, tile);
        }
      }
      if (tile.terrain === 'kiln' || tile.terrain === 'fissure') {
        ventsErupted += 1;
        for (const u of units) {
          if (u.hp > 0 && Math.abs(u.col - c) + Math.abs(u.row - r) <= 1) {
            if (applyDamageFn) applyDamageFn(state, u, 6, 'shatter');
            unitsBurned += 1;
            if (!state.floaters) state.floaters = [];
            state.floaters.push({ col: u.col, row: u.row, text: 'SURGE -6', tone: 'shatter', life: 1.25 });
          }
        }
      }
    }
  }
  state.boardVersion = (state.boardVersion || 0) + 1;
  return { wallsBaked, ventsErupted, unitsBurned };
}

export function createPersistentScarDecal(state, col, row, kind) {
  if (!state.decals) state.decals = [];
  if (state.decals.some((d) => d.col === col && d.row === row && d.kind === kind)) return;
  state.decals.push({ col, row, kind, seed: ((col + 3) * 73856093) ^ ((row + 7) * 19349663) });
  if (state.decals.length > 48) state.decals.shift();
}
