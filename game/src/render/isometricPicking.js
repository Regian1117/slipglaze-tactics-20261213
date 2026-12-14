export function computeBoardLayout(canvasWidth, canvasHeight, cols, rows) {
  const safeW = Math.max(320, canvasWidth);
  const safeH = Math.max(240, canvasHeight);
  const hw = Math.min((safeW * 0.90) / (cols + rows), (safeH * 0.78) / ((cols + rows) * 0.52));
  const hh = hw * 0.52;
  const originX = safeW * 0.5 - (cols - rows) * hw * 0.5;
  const originY = safeH * 0.5 - (cols + rows - 2) * hh * 0.5 + 16;
  return { hw, hh, originX, originY, cols, rows };
}

export function getElevationPx(elevation) {
  return (elevation || 0) * 14;
}

export function getTileElevation(board, col, row) {
  return board?.tiles?.[row]?.[col]?.elevation || 0;
}

export function gridToIso(layout, col, row, elevation = 0) {
  const x = layout.originX + (col - row) * layout.hw;
  const y = layout.originY + (col + row) * layout.hh - getElevationPx(elevation);
  return { x, y };
}

export function isoToGrid(layout, screenX, screenY) {
  const dx = screenX - layout.originX;
  const dy = screenY - layout.originY;
  const colFloat = (dx / layout.hw + dy / layout.hh) * 0.5;
  const rowFloat = (dy / layout.hh - dx / layout.hw) * 0.5;
  return {
    col: Math.round(colFloat),
    row: Math.round(rowFloat),
    colFloat,
    rowFloat,
  };
}

export function isInsideBounds(board, col, row) {
  return col >= 0 && row >= 0 && col < board.cols && row < board.rows;
}

export function hitTestIsometricTile(layout, board, screenX, screenY) {
  const maxDepth = board.cols + board.rows - 2;
  let fallbackTile = null;
  let fallbackScore = Infinity;

  for (let depth = maxDepth; depth >= 0; depth -= 1) {
    const candidates = [];
    for (let row = 0; row < board.rows; row += 1) {
      const col = depth - row;
      if (col >= 0 && col < board.cols) {
        const elev = getTileElevation(board, col, row);
        candidates.push({ col, row, elev });
      }
    }
    candidates.sort((a, b) => b.elev - a.elev);
    for (const cand of candidates) {
      const center = gridToIso(layout, cand.col, cand.row, cand.elev);
      const nx = Math.abs(screenX - center.x) / layout.hw;
      const ny = Math.abs(screenY - center.y) / layout.hh;
      const diamondScore = nx + ny;
      if (diamondScore <= 1.02) {
        return { col: cand.col, row: cand.row };
      }
      if (diamondScore <= 1.08 && diamondScore < fallbackScore) {
        fallbackScore = diamondScore;
        fallbackTile = { col: cand.col, row: cand.row };
      }
    }
  }
  return fallbackTile;
}

export function getTileDiamondPoints(layout, col, row, elevationPx = 0) {
  const c = gridToIso(layout, col, row, 0);
  const cy = c.y - elevationPx;
  return [
    { x: c.x, y: cy - layout.hh },
    { x: c.x + layout.hw, y: cy },
    { x: c.x, y: cy + layout.hh },
    { x: c.x - layout.hw, y: cy },
  ];
}

export function getRaisedBlockPolygons(layout, col, row, heightPx, baseElevationPx = 0) {
  const base = getTileDiamondPoints(layout, col, row, baseElevationPx);
  const top = getTileDiamondPoints(layout, col, row, baseElevationPx + heightPx);
  const leftFace = [base[3], base[2], top[2], top[3]];
  const rightFace = [base[2], base[1], top[1], top[2]];
  return { top, leftFace, rightFace, base };
}

export function tileDistance(colA, rowA, colB, rowB) {
  return Math.abs(colA - colB) + Math.abs(rowA - rowB);
}

export function tileKey(col, row) {
  return `${col},${row}`;
}
