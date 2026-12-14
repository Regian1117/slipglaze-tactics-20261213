export function computeEnemyIntents(state, helpers) {
  const raiders = state.units.filter((u) => u.hp > 0 && u.faction === 'raider');
  const guildUnits = state.units.filter((u) => u.hp > 0 && u.faction === 'guild');
  const intents = [];

  for (const foe of raiders) {
    const chosen = selectBestEnemyAction(state, foe, guildUnits, helpers);
    if (chosen) intents.push(chosen);
  }
  state.enemyIntents = intents;
  return intents;
}

export function selectBestEnemyAction(state, foe, guildUnits, helpers) {
  if (guildUnits.length === 0) return null;
  let bestTarget = guildUnits[0];
  let bestScore = -Infinity;

  for (const ally of guildUnits) {
    const dist = Math.abs(ally.col - foe.col) + Math.abs(ally.row - foe.row);
    const cover = helpers.evaluateDirectionalCover(state.board, foe, ally, state.campaign);
    const score = (30 - ally.hp) * 2 - dist * 4 - cover.coverBonus * 0.5;
    if (score > bestScore) {
      bestScore = score;
      bestTarget = ally;
    }
  }

  const dist = Math.abs(bestTarget.col - foe.col) + Math.abs(bestTarget.row - foe.row);
  const abilityRange = foe.attackRange || 2;
  const cover = helpers.evaluateDirectionalCover(state.board, foe, bestTarget, state.campaign);
  const rawEvade = bestTarget.clayed ? 0 : bestTarget.evade || 10;
  const hitChance = Math.max(18, Math.min(95, (foe.baseHit || 82) - cover.coverBonus - rawEvade));
  const dmg = foe.atk || 7;

  return {
    attackerId: foe.id,
    attackerName: foe.name,
    targetId: bestTarget.id,
    targetName: bestTarget.name,
    fromCol: foe.col,
    fromRow: foe.row,
    toCol: bestTarget.col,
    toRow: bestTarget.row,
    inRange: dist <= abilityRange,
    hitChance,
    damage: dmg,
    coverReason: cover.reason || `Evasion -${Math.max(10, rawEvade)}%`,
    summary: `${foe.name} targets ${bestTarget.name} ${hitChance}% (${dmg})`,
  };
}

export function executeEnemyTurnStep(state, foe, helpers, foley) {
  if (!foe || foe.hp <= 0) return null;
  const guildUnits = state.units.filter((u) => u.hp > 0 && u.faction === 'guild');
  if (guildUnits.length === 0) return null;

  const intent = selectBestEnemyAction(state, foe, guildUnits, helpers);
  if (!intent) return null;
  const target = state.units.find((u) => u.id === intent.targetId && u.hp > 0);
  if (!target) return null;

  if (!intent.inRange) {
    const reachable = helpers.computeReachableTiles(state.board, state.units, foe);
    let bestStep = null;
    let minDist = Math.abs(target.col - foe.col) + Math.abs(target.row - foe.row);
    for (const cell of reachable.values()) {
      const d = Math.abs(target.col - cell.col) + Math.abs(target.row - cell.row);
      if (d < minDist) {
        minDist = d;
        bestStep = cell;
      }
    }
    if (bestStep) {
      foe.col = bestStep.col;
      foe.row = bestStep.row;
      helpers.applyClayStatusOnStep(state, foe, foe.col, foe.row);
      if (foley && foley.playStep) foley.playStep();
    }
  }

  const distAfter = Math.abs(target.col - foe.col) + Math.abs(target.row - foe.row);
  if (distAfter <= (foe.attackRange || 2)) {
    state.stats.attacksResolved = (state.stats.attacksResolved || 0) + 1;
    const rollInfo = helpers.rollDeterministicHit(state, intent.hitChance);
    if (rollInfo.hit) {
      helpers.applyAbilityDamage(state, target, intent.damage);
      if (foley && foley.playShatterBurst) foley.playShatterBurst(false);
    } else {
      helpers.recordMissAudit(state, foe, target, intent.coverReason, rollInfo.roll, rollInfo.threshold);
      if (foley && foley.playMissWhiff) foley.playMissWhiff();
    }
  }

  if (foe.isBoss && foe.hp <= foe.maxHp * 0.55 && !foe.phase2) {
    buildBossPhase2Actions(state, foe);
  }
  return intent;
}

export function buildBossPhase2Actions(state, boss) {
  boss.phase2 = true;
  boss.name = 'Molten Colossus';
  boss.sprite = 'boss-molten-colossus.webp';
  boss.atk = 11;
  const offsets = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dc, dr] of offsets) {
    const c = boss.col + dc;
    const r = boss.row + dr;
    const tile = state.board.tiles[r]?.[c];
    if (tile && tile.terrain !== 'celadon') {
      tile.terrain = 'fissure';
      state.decals.push({ col: c, row: r, kind: 'molten_fissure', seed: c * 31 + r });
    }
  }
  state.boardVersion = (state.boardVersion || 0) + 1;
}

export function computeBossSlamZone(state) {
  const boss = (state.units || []).find((u) => u.hp > 0 && u.isBoss && u.phase2);
  if (!boss) return [];
  const zone = [];
  for (const [dc, dr] of [[-1, 0], [0, 1], [1, 0]]) {
    const col = boss.col + dc; const row = boss.row + dr;
    if (state.board.tiles[row]?.[col]) zone.push({ col, row });
  }
  return zone;
}

export function formatIntentSummary(state) {
  const list = state.enemyIntents || [];
  if (list.length === 0) return ['No Raider threats.', 'Courtyard secure.'];
  return list.slice(0, 2).map((item) => `${item.attackerName} targets ${item.targetName.split('-').pop()} ${item.hitChance}% (${item.damage})`);
}

export function getSecondaryThreatWarning(state) {
  const zone = computeBossSlamZone(state);
  if (zone.length === 0) return '';
  return `Molten Colossus telegraphs a ${zone.length}-tile Crucible Slam across the central fissures.`;
}

export function checkBattleOutcome(state) {
  const livingGuild = state.units.filter((u) => u.hp > 0 && u.faction === 'guild').length;
  const livingRaiders = state.units.filter((u) => u.hp > 0 && u.faction === 'raider').length;
  if (livingRaiders === 0) { state.outcome = 'victory'; return 'victory'; }
  if (livingGuild === 0 || state.turnNumber > state.maxTurns) { state.outcome = 'defeat'; return 'defeat'; }
  state.outcome = 'ongoing';
  return 'ongoing';
}

export function executePlayerTileAction(st, col, row, helpers, foley) {
  if (st.overlayMode === 'victory' || st.overlayMode === 'gate_tradeoff') return false;
  const active = st.units.find((u) => u.id === st.activeUnitId && u.hp > 0);
  if (!active || active.faction !== 'guild') return false;
  const key = `${col},${row}`;
  const ab = helpers.getAbilityById(active, st.selectedAbilityId);
  const enemyAtTile = st.units.find((u) => u.hp > 0 && u.faction !== active.faction && u.col === col && u.row === row);
  const allyAtTile = st.units.find((u) => u.hp > 0 && u.faction === active.faction && u.col === col && u.row === row);
  const isAllyTargetAction = Boolean(ab && ab.targetType === 'ally' && allyAtTile);

  if (st.reachableTiles.has(key) && !active.hasMoved && !enemyAtTile && !isAllyTargetAction) {
    if (helpers.commitUndoSnapshot) { helpers.commitUndoSnapshot(st, active); }
    else { st.undoSnapshot = { unitId: active.id, col: active.col, row: active.row, clayed: Boolean(active.clayed), hasMoved: Boolean(active.hasMoved) }; }
    active.col = col; active.row = row; active.hasMoved = true;
    helpers.applyClayStatusOnStep(st, active, col, row);
    if (foley && foley.playStep) foley.playStep();
    return true;
  }

  if (st.attackRangeTiles.has(key) && !active.hasActed) {
    const fc = helpers.buildActionForecast(st, active, ab.id, col, row, helpers);
    st.stats.attacksResolved = (st.stats.attacksResolved || 0) + 1;
    if (ab.pattern === 'line3') {
      const res = helpers.processKilnJetPath(st, fc.jetLine, active);
      if (foley && foley.playKilnJet) foley.playKilnJet();
      if (res.bakedTiles.length > 0 && foley && foley.playCeladonChime) foley.playCeladonChime();
      if (res.sealedGates.length > 0 && foley && foley.playGateGong) foley.playGateGong();
    } else if (ab.appliesClay) {
      helpers.applyWetSlipTile(st, col, row);
      if (foley && foley.playClayCoat) foley.playClayCoat();
    }
    if (fc.targetUnit && fc.targetUnit.faction !== active.faction) {
      const rInfo = helpers.rollDeterministicHit(st, fc.hitChance);
      if (rInfo.hit) {
        const comboRes = helpers.resolveShatterCombo(st, active, fc.targetUnit, ab, helpers.triggerImpactJuice);
        if (foley && foley.playShatterBurst) foley.playShatterBurst(comboRes.isShatter);
      } else {
        helpers.recordMissAudit(st, active, fc.targetUnit, fc.dominantPenalty, rInfo.roll, rInfo.threshold);
        if (foley && foley.playMissWhiff) foley.playMissWhiff();
      }
    } else if (ab.targetType === 'ally') {
      helpers.applyHealingWard(st, fc.targetUnit || active, ab.heals || 0, ab.grantsGuard);
      if (foley && foley.playCeladonChime) foley.playCeladonChime();
    }
    active.hasActed = true;
    if (checkBattleOutcome(st) === 'victory') {
      st.overlayMode = 'victory';
      if (foley && foley.playVictoryChord) foley.playVictoryChord();
    }
    return true;
  }
  return false;
}

export function advanceCampaignSector(state, sectorCatalogHook) {
  const nextSector = Math.min(24, (state.campaign?.sector || 1) + 1);
  if (state.campaign) state.campaign.sector = nextSector;
  if (typeof sectorCatalogHook === 'function') return sectorCatalogHook(nextSector, state.campaign);
  return { sector: nextSector, biome: nextSector <= 8 ? 'Terrace Foundry' : nextSector <= 16 ? 'Crucible Vaults' : 'Grand Kiln' };
}

export function countRemainingRaiders(state) {
  return state.units.filter((u) => u.hp > 0 && u.faction === 'raider').length;
}
