export function traceLineOfSight(board, fromCol, fromRow, toCol, toRow) {
  const blockers = findBlockingCeladonWalls(board, fromCol, fromRow, toCol, toRow);
  return {
    clear: blockers.length === 0,
    blockers,
  };
}

export function findBlockingCeladonWalls(board, fromCol, fromRow, toCol, toRow) {
  const blockers = [];
  const dx = Math.abs(toCol - fromCol);
  const dy = Math.abs(toRow - fromRow);
  const steps = Math.max(dx, dy) * 2;
  if (steps === 0) return blockers;

  const seen = new Set();
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const col = Math.round(fromCol + (toCol - fromCol) * t);
    const row = Math.round(fromRow + (toRow - fromRow) * t);
    if ((col === fromCol && row === fromRow) || (col === toCol && row === toRow)) continue;
    const key = `${col},${row}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const tile = board.tiles[row]?.[col];
    if (tile && tile.terrain === 'celadon') {
      blockers.push({ col, row });
    }
  }
  return blockers;
}

export function evaluateDirectionalCover(board, attacker, defender, campaign) {
  if (!attacker || !defender) return { coverBonus: 0, reason: '' };
  const dCol = Math.sign(attacker.col - defender.col);
  const dRow = Math.sign(attacker.row - defender.row);
  const checks = [];
  if (dCol !== 0) checks.push([defender.col + dCol, defender.row]);
  if (dRow !== 0) checks.push([defender.col, defender.row + dRow]);

  let hasWallCover = false;
  for (const [c, r] of checks) {
    const tile = board.tiles[r]?.[c];
    if (tile && (tile.terrain === 'celadon' || tile.sealed)) {
      hasWallCover = true;
      break;
    }
  }

  let coverBonus = 0;
  let reason = '';
  if (hasWallCover) {
    coverBonus += 25;
    reason = 'Celadon Cover -25%';
  } else if (defender.glazeGuarded) {
    coverBonus += 25;
    reason = 'Glaze Guard -25%';
  }

  if (defender.faction === 'guild' && campaign && campaign.coverBonus) {
    coverBonus += campaign.coverBonus * 10;
    if (!reason) reason = `Gate Doctrine -${campaign.coverBonus * 10}%`;
  }
  return { coverBonus, reason };
}

export function computeFlankBonus(units, attacker, defender, campaign) {
  if (!attacker || !defender || attacker.faction === defender.faction) return 0;
  const allies = units.filter(
    (u) =>
      u.hp > 0 &&
      u.id !== attacker.id &&
      u.faction === attacker.faction &&
      Math.abs(u.col - defender.col) + Math.abs(u.row - defender.row) === 1
  );
  if (allies.length === 0) return 0;
  const penalty = campaign && campaign.flankPenalty ? campaign.flankPenalty * 5 : 0;
  return Math.max(5, 15 - penalty);
}

export function hasAdjacentCeladonCover(board, col, row) {
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dc, dr] of dirs) {
    const tile = board.tiles[row + dr]?.[col + dc];
    if (tile && tile.terrain === 'celadon') return true;
  }
  return false;
}

export function isGateTileProtected(board, col, row) {
  const tile = board.tiles[row]?.[col];
  return Boolean(tile && tile.gateId && tile.sealed);
}

export function evaluateElevationModifier(board, attacker, defender) {
  if (!board || !attacker || !defender) return { hitDelta: 0, label: '', reason: '' };
  const atkElev = board.tiles[attacker.row]?.[attacker.col]?.elevation || 0;
  const defElev = board.tiles[defender.row]?.[defender.col]?.elevation || 0;
  if (atkElev > defElev) {
    return { hitDelta: 15, label: '+15 High Ground', reason: 'High Ground +15%' };
  }
  if (atkElev < defElev) {
    return { hitDelta: -10, label: '-10 Low Ground', reason: 'Low Ground -10%' };
  }
  return { hitDelta: 0, label: '', reason: '' };
}

export function computePositioningTacticalSummary(board, units, attacker, defender, campaign) {
  const los = attacker && defender ? traceLineOfSight(board, attacker.col, attacker.row, defender.col, defender.row) : { clear: true, blockers: [] };
  const elev = evaluateElevationModifier(board, attacker, defender);
  const cover = evaluateDirectionalCover(board, attacker, defender, campaign);
  const flank = computeFlankBonus(units, attacker, defender, campaign);
  return { losClear: los.clear, blockers: los.blockers.length, elevDelta: elev.hitDelta, coverBonus: cover.coverBonus, flankBonus: flank };
}
