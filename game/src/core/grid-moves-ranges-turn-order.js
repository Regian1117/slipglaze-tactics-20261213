export function computeReachableTiles(board, units, mover) {
  if (!mover || mover.hp <= 0 || mover.hasMoved) return new Map();
  const budget = Math.max(1, mover.move + (mover.moveBonus || 0));
  const bestCost = new Map();
  const parentMap = new Map();
  const queue = [{ col: mover.col, row: mover.row, cost: 0 }];
  bestCost.set(`${mover.col},${mover.row}`, 0);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift();
    const curKey = `${current.col},${current.row}`;
    if (current.cost > (bestCost.get(curKey) ?? Infinity)) continue;
    const fromTile = board.tiles[current.row][current.col];

    for (const [dc, dr] of dirs) {
      const nc = current.col + dc;
      const nr = current.row + dr;
      if (nc < 0 || nr < 0 || nc >= board.cols || nr >= board.rows) continue;
      const toTile = board.tiles[nr][nc];
      if (!isTilePassable(toTile, units, mover, nc, nr)) continue;
      const stepCost = getTileMoveCost(fromTile, toTile);
      const nextCost = current.cost + stepCost;
      if (nextCost > budget) continue;

      const nextKey = `${nc},${nr}`;
      if (nextCost < (bestCost.get(nextKey) ?? Infinity)) {
        bestCost.set(nextKey, nextCost);
        parentMap.set(nextKey, curKey);
        queue.push({ col: nc, row: nr, cost: nextCost });
      }
    }
  }
  return buildMoveFrontier(bestCost, parentMap, units, mover);
}

export function getTileMoveCost(fromTile, toTile) {
  if (!toTile) return 99;
  let cost = toTile.terrain === 'clay' || toTile.terrain === 'fissure' ? 2 : 1;
  const fromElev = fromTile?.elevation || 0;
  const toElev = toTile.elevation || 0;
  if (toElev > fromElev) cost += 1;
  return cost;
}

export function isTilePassable(tile, units, mover, col, row) {
  if (!tile || tile.terrain === 'celadon' || tile.sealed) return false;
  const occupant = units.find((u) => u.hp > 0 && u.col === col && u.row === row);
  if (!occupant) return true;
  return occupant.faction === mover.faction;
}

export function buildMoveFrontier(bestCost, parentMap, units, mover) {
  const reachable = new Map();
  for (const [key, cost] of bestCost.entries()) {
    const [colStr, rowStr] = key.split(',');
    const col = Number(colStr);
    const row = Number(rowStr);
    if (col === mover.col && row === mover.row) continue;
    if (units.some((u) => u.hp > 0 && u.col === col && u.row === row)) continue;
    reachable.set(key, {
      col,
      row,
      cost,
      path: reconstructMovePath(parentMap, `${mover.col},${mover.row}`, key),
    });
  }
  return reachable;
}

export function reconstructMovePath(parentMap, startKey, endKey) {
  const path = [];
  let cursor = endKey;
  while (cursor && cursor !== startKey) {
    const [c, r] = cursor.split(',').map(Number);
    path.unshift({ col: c, row: r });
    cursor = parentMap.get(cursor);
  }
  return path;
}

function resolveAbilitySpecFallback(unit, abilityId) {
  const fallbackMap = {
    kiln_jet: { id: 'kiln_jet', range: 3, minRange: 1, pattern: 'line3', targetType: 'enemy_or_clay' },
    slip_cast: { id: 'slip_cast', range: 3, minRange: 1, pattern: 'diamond', targetType: 'tile' },
    glaze_guard: { id: 'glaze_guard', range: 1, minRange: 0, pattern: 'self_ally', targetType: 'ally' },
    crucible_shove: { id: 'crucible_shove', range: 2, minRange: 1, pattern: 'diamond', targetType: 'enemy' },
    pike_thrust: { id: 'pike_thrust', range: 2, minRange: 1, pattern: 'diamond', targetType: 'enemy' },
    shard_volley: { id: 'shard_volley', range: 4, minRange: 2, pattern: 'diamond', targetType: 'enemy' },
    mend_glaze: { id: 'mend_glaze', range: 3, minRange: 0, pattern: 'self_ally', targetType: 'ally' },
  };
  if (fallbackMap[abilityId]) return fallbackMap[abilityId];
  const firstId = unit?.abilities?.[0] || 'kiln_jet';
  return fallbackMap[firstId] || fallbackMap.kiln_jet;
}

export function computeAttackRange(board, units, attacker, abilityId, getAbilityFn) {
  if (!attacker || attacker.hp <= 0 || attacker.hasActed) return new Map();
  const ability = typeof getAbilityFn === 'function' ? getAbilityFn(attacker, abilityId) : resolveAbilitySpecFallback(attacker, abilityId);
  if (!ability) return new Map();
  const targets = new Map();
  if (ability.pattern === 'line3') {
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const line = computeKilnJetLine(board, attacker.col, attacker.row, dc, dr, ability.range);
      for (const cell of line) targets.set(`${cell.col},${cell.row}`, { col: cell.col, row: cell.row, dirCol: dc, dirRow: dr, line });
    }
    return targets;
  }
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const dist = Math.abs(c - attacker.col) + Math.abs(r - attacker.row);
      if (dist < (ability.minRange || 1) || dist > ability.range) continue;
      if (ability.pattern === 'self_ally' && dist === 0 && abilityId !== 'glaze_guard') continue;
      const tile = board.tiles[r][c];
      if (!tile || (ability.targetType === 'tile' && tile.terrain === 'celadon')) continue;
      targets.set(`${c},${r}`, { col: c, row: r, dist, occupant: units.find((u) => u.hp > 0 && u.col === c && u.row === r) || null });
    }
  }
  return targets;
}

export function computeKilnJetLine(board, startCol, startRow, dc, dr, length = 3) {
  const line = [];
  for (let step = 1; step <= length; step += 1) {
    const col = startCol + dc * step;
    const row = startRow + dr * step;
    if (col < 0 || row < 0 || col >= board.cols || row >= board.rows) break;
    const tile = board.tiles[row][col];
    line.push({ col, row, step, terrain: tile.terrain, gateId: tile.gateId || null });
    if (tile.terrain === 'celadon') break;
  }
  return line;
}

export function getDirectionalVector(fromCol, fromRow, toCol, toRow) {
  const dx = toCol - fromCol;
  const dy = toRow - fromRow;
  if (Math.abs(dx) >= Math.abs(dy)) return { dc: dx >= 0 ? 1 : -1, dr: 0 };
  return { dc: 0, dr: dy >= 0 ? 1 : -1 };
}

export function getJetAffectedTiles(board, attacker, targetCol, targetRow, range = 3) {
  const { dc, dr } = getDirectionalVector(attacker.col, attacker.row, targetCol, targetRow);
  return computeKilnJetLine(board, attacker.col, attacker.row, dc, dr, range);
}

export function buildTurnOrder(units) {
  return units.filter((u) => u.hp > 0).slice().sort((a, b) => {
    if (b.speed !== a.speed) return b.speed - a.speed;
    if (a.faction !== b.faction) return a.faction === 'guild' ? -1 : 1;
    return a.id.localeCompare(b.id);
  }).map((u) => u.id);
}

export function beginUnitTurn(state, unitId) {
  state.activeUnitId = unitId;
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return null;
  unit.hasMoved = false; unit.hasActed = false; unit.glazeGuarded = false;
  state.selectedAbilityId = unit.abilities?.[0] || 'kiln_jet';
  state.undoSnapshot = null; state.cursor = { col: unit.col, row: unit.row };
  return unit;
}

export function getTurnsUntilKilnSurge(turnNumber) {
  const t = Math.max(1, turnNumber || 1);
  return 3 - ((t - 1) % 3);
}

export function advanceActiveTurn(state, helpers, foley) {
  state.turnOrder = buildTurnOrder(state.units);
  if (state.turnOrder.length === 0) return null;
  const currentIdx = state.turnOrder.indexOf(state.activeUnitId);
  let nextIdx = currentIdx + 1;
  if (nextIdx >= state.turnOrder.length) {
    nextIdx = 0;
    const completedTurn = state.turnNumber;
    state.turnNumber += 1;
    if (completedTurn % 3 === 0 && helpers && helpers.runKilnSurgeWorldRewrite) {
      helpers.runKilnSurgeWorldRewrite(state, helpers.applyAbilityDamage);
      if (foley && foley.playSurgeHorn) foley.playSurgeHorn();
    }
  }
  return beginUnitTurn(state, state.turnOrder[nextIdx]);
}

export function commitUndoSnapshot(state, mover) {
  if (!mover) return;
  state.undoSnapshot = { unitId: mover.id, col: mover.col, row: mover.row, clayed: Boolean(mover.clayed), hasMoved: Boolean(mover.hasMoved) };
}

export function restoreUndoSnapshot(state) {
  const snap = state.undoSnapshot;
  if (!snap) return false;
  const unit = state.units.find((u) => u.id === snap.unitId);
  if (!unit || unit.hasActed) return false;
  unit.col = snap.col; unit.row = snap.row; unit.clayed = snap.clayed; unit.hasMoved = false;
  state.undoSnapshot = null; state.cursor = { col: unit.col, row: unit.row };
  return true;
}
