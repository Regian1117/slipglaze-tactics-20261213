export function renderDynamicBoardOverlays(ctx, width, height, state, layout, helpers) {
  drawBossSlamZone(ctx, state, layout, helpers);
  drawAnimatedFissureCracks(ctx, state, layout, helpers);
  drawPersistentScars(ctx, state, layout, helpers);
  drawRangeAndVectors(ctx, state, layout, helpers);
  if (state.activeJetPreview) {
    if (state.activeJetPreview.shoveOutcome?.pushed) {
      drawCrucibleShoveArc(ctx, state, state.activeJetPreview, layout, helpers);
    } else if (state.activeJetPreview.jetLine?.length > 0) {
      drawKilnJetBeamEffect(ctx, width, state, state.activeJetPreview, layout, helpers);
    }
  }
}

export function drawBossSlamZone(ctx, state, layout, helpers) {
  const slamTiles = helpers.computeBossSlamZone ? helpers.computeBossSlamZone(state) : [];
  if (slamTiles.length === 0) return;
  const pulse = 0.72 + Math.sin((state.timeSec || 0) * 5) * 0.2;
  for (const tileCoord of slamTiles) {
    const elev = helpers.getTileElevation ? helpers.getTileElevation(state.board, tileCoord.col, tileCoord.row) : 0;
    const pts = helpers.getTileDiamondPoints(layout, tileCoord.col, tileCoord.row, elev * 14 + 2);
    ctx.save(); ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath(); ctx.fillStyle = `rgba(224, 66, 52, ${0.26 * pulse})`; ctx.fill();
    ctx.strokeStyle = '#ff6b57'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
  }
}

export function drawAnimatedFissureCracks(ctx, state, layout, helpers) {
  const pulse = 0.72 + Math.sin((state.timeSec || 0) * 4) * 0.22;
  const { board } = state;
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const tile = board.tiles[r][c];
      if (tile.terrain !== 'fissure') continue;
      const center = helpers.gridToIso(layout, c, r, tile.elevation || 0);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(center.x - layout.hw * 0.44, center.y - 2);
      ctx.lineTo(center.x - 4, center.y + 5); ctx.lineTo(center.x + layout.hw * 0.4, center.y - 3);
      ctx.strokeStyle = `rgba(255, 76, 36, ${0.74 * pulse})`; ctx.lineWidth = 5.5; ctx.stroke();
      ctx.strokeStyle = `rgba(255, 232, 120, ${pulse})`; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.restore();
    }
  }
}

export function drawPersistentScars(ctx, state, layout, helpers) {
  for (const d of state.decals || []) {
    const elev = helpers.getTileElevation ? helpers.getTileElevation(state.board, d.col, d.row) : 0;
    const c = helpers.gridToIso(layout, d.col, d.row, elev);
    ctx.save();
    if (d.kind === 'kiln_scorch') {
      ctx.fillStyle = 'rgba(20, 14, 10, 0.42)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, layout.hw * 0.42, layout.hh * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.kind === 'ceramic_shards') {
      ctx.fillStyle = '#82e8df';
      for (let i = 0; i < 4; i += 1) {
        const ox = (((d.seed >> (i * 3)) & 15) - 7) * 2.2;
        const oy = (((d.seed >> (i * 5)) & 15) - 7) * 1.1;
        ctx.fillRect(c.x + ox, c.y + oy, 4, 2.5);
      }
    }
    ctx.restore();
  }
}

export function drawRangeAndVectors(ctx, state, layout, helpers) {
  const drawOutline = (col, row, stroke, fillAlpha, tickColor) => {
    const elev = helpers.getTileElevation ? helpers.getTileElevation(state.board, col, row) : 0;
    const pts = helpers.getTileDiamondPoints(layout, col, row, elev * 14 + 1);
    ctx.save(); ctx.beginPath(); pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.closePath();
    if (fillAlpha) { ctx.fillStyle = fillAlpha; ctx.fill(); }
    ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
    if (tickColor) { ctx.fillStyle = tickColor; for (const p of pts) ctx.fillRect(p.x - 2, p.y - 2, 4, 4); }
    ctx.restore();
  };
  for (const cell of (state.reachableTiles ? state.reachableTiles.values() : [])) drawOutline(cell.col, cell.row, 'rgba(83, 211, 198, 0.78)', 'rgba(83, 211, 198, 0.10)', '#82e8df');
  for (const cell of (state.attackRangeTiles ? state.attackRangeTiles.values() : [])) drawOutline(cell.col, cell.row, 'rgba(242, 169, 59, 0.78)', 'rgba(242, 169, 59, 0.08)', null);
  if (state.cursor) drawOutline(state.cursor.col, state.cursor.row, '#ffcf6e', 'rgba(255, 207, 110, 0.11)', '#ffcf6e');
  for (const intent of state.enemyIntents || []) {
    const p1 = helpers.gridToIso(layout, intent.fromCol, intent.fromRow, helpers.getTileElevation ? helpers.getTileElevation(state.board, intent.fromCol, intent.fromRow) : 0);
    const p2 = helpers.gridToIso(layout, intent.toCol, intent.toRow, helpers.getTileElevation ? helpers.getTileElevation(state.board, intent.toCol, intent.toRow) : 0);
    ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = 'rgba(232, 92, 92, 0.86)'; ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y - 18); ctx.quadraticCurveTo((p1.x + p2.x) * 0.5, Math.min(p1.y - 18, p2.y - 18) - 34, p2.x, p2.y - 18); ctx.stroke(); ctx.restore();
  }
}

export function drawKilnJetBeamEffect(ctx, width, state, preview, layout, helpers) {
  const fromElev = helpers.getTileElevation(state.board, preview.fromCol, preview.fromRow);
  const start = helpers.gridToIso(layout, preview.fromCol, preview.fromRow, fromElev);
  const last = preview.jetLine[preview.jetLine.length - 1];
  const lastElev = helpers.getTileElevation(state.board, last.col, last.row);
  const end = helpers.gridToIso(layout, last.col, last.row, lastElev);
  ctx.save(); ctx.lineCap = 'round';
  for (const [stroke, lineW] of [['rgba(242, 169, 59, 0.36)', 14], ['#ffcf6e', 5.5], ['rgba(130, 232, 223, 0.85)', 2]]) {
    ctx.strokeStyle = stroke; ctx.lineWidth = lineW; ctx.beginPath();
    ctx.moveTo(start.x, start.y - 22); ctx.quadraticCurveTo((start.x + end.x) * 0.5, (start.y + end.y) * 0.5 - 30, end.x, end.y - 18); ctx.stroke();
  }
  for (const step of preview.jetLine) {
    if (!step.bakesWall) continue;
    const stepElev = helpers.getTileElevation(state.board, step.col, step.row);
    const pts = helpers.getTileDiamondPoints(layout, step.col, step.row, stepElev * 14 + 2);
    ctx.beginPath(); pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.closePath();
    ctx.fillStyle = 'rgba(83, 211, 198, 0.24)'; ctx.fill(); ctx.strokeStyle = '#82e8df'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  for (const sp of preview.splashTargets || []) {
    const spPt = helpers.gridToIso(layout, sp.unit.col, sp.unit.row, helpers.getTileElevation(state.board, sp.unit.col, sp.unit.row));
    ctx.strokeStyle = '#53d3c6'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(end.x, end.y - 16); ctx.quadraticCurveTo((end.x + spPt.x) * 0.5 - 24, (end.y + spPt.y) * 0.5 - 12, spPt.x, spPt.y - 16); ctx.stroke();
    ctx.strokeStyle = '#ffcf6e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(spPt.x, spPt.y, layout.hw * 0.52, layout.hh * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (preview.ventShove) {
    const vs = preview.ventShove;
    const uPt = helpers.gridToIso(layout, vs.unit.col, vs.unit.row, helpers.getTileElevation(state.board, vs.unit.col, vs.unit.row));
    const vPt = helpers.gridToIso(layout, vs.destCol, vs.destRow, helpers.getTileElevation(state.board, vs.destCol, vs.destRow));
    const ctrlX = (uPt.x + vPt.x) * 0.5 + 14;
    const ctrlY = Math.min(uPt.y, vPt.y) - 24;
    ctx.strokeStyle = '#f2a93b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(uPt.x, uPt.y - 12); ctx.quadraticCurveTo(ctrlX, ctrlY, vPt.x, vPt.y - 6); ctx.stroke();
    drawVectorArrow(ctx, ctrlX, ctrlY, vPt.x, vPt.y - 6, '#f2a93b');
  }
  ctx.restore();
}

export function drawCrucibleShoveArc(ctx, state, preview, layout, helpers) {
  const shove = preview.shoveOutcome;
  const uPt = helpers.gridToIso(layout, preview.targetCol, preview.targetRow, helpers.getTileElevation(state.board, preview.targetCol, preview.targetRow));
  const vPt = helpers.gridToIso(layout, shove.destCol, shove.destRow, helpers.getTileElevation(state.board, shove.destCol, shove.destRow));
  ctx.save();
  ctx.strokeStyle = '#ffcf6e';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(uPt.x, uPt.y - 18);
  ctx.quadraticCurveTo((uPt.x + vPt.x) * 0.5 + 18, Math.min(uPt.y, vPt.y) - 42, vPt.x, vPt.y - 4);
  ctx.stroke();
  drawVectorArrow(ctx, (uPt.x + vPt.x) * 0.5, (uPt.y + vPt.y) * 0.5 - 14, vPt.x, vPt.y - 4, '#ff6b57');
  ctx.restore();
}

export function drawJetTargetCallout(ctx, width, height, state, layout, helpers) {
  const preview = state.activeJetPreview;
  if (!preview || !preview.targetPillText) return;
  ctx.save();
  const safeH = height || 560;
  if (preview.shoveOutcome?.pushed) {
    const oPt = helpers.gridToIso(layout, preview.targetCol, preview.targetRow, helpers.getTileElevation(state.board, preview.targetCol, preview.targetRow));
    const pillY = Math.max(84, oPt.y - 78);
    const pillX = Math.max(150, Math.min(width - 150, oPt.x - 110));
    drawLeaderPill(ctx, width, oPt.x - 8, oPt.y - 26, pillX + 36, pillY + 12, pillX, pillY, preview.targetPillText, '#241114', '#ffcf6e', 13);
    ctx.restore();
    return;
  }
  const last = preview.jetLine?.[preview.jetLine.length - 1];
  if (!last) { ctx.restore(); return; }
  const end = helpers.gridToIso(layout, last.col, last.row, helpers.getTileElevation(state.board, last.col, last.row));
  const pX = Math.min(width - 155, end.x + layout.hw * 2.5);
  const pY = Math.max(26, end.y - layout.hh * 7.0);
  drawLeaderPill(ctx, width, end.x + 8, end.y - 38, pX - 36, pY + 12, pX, pY, preview.targetPillText, '#131722', '#ffcf6e', 13);
  const firstBake = (preview.jetLine || []).find((step) => step.bakesWall);
  if (firstBake && preview.wallsToBake > 0) {
    const wc = helpers.gridToIso(layout, firstBake.col, firstBake.row, helpers.getTileElevation(state.board, firstBake.col, firstBake.row));
    const wx = Math.max(90, Math.min(width - 90, wc.x + layout.hw * 1.15));
    const wy = Math.max(58, wc.y - layout.hh * 3.15);
    const bakeLabel = preview.wallsToBake > 1 ? `${preview.wallsToBake} WALLS BAKE` : '1 WALL BAKES';
    drawLeaderPill(ctx, width, wc.x + 4, wc.y - 4, wx - 10, wy + 11, wx, wy, bakeLabel, '#103c38', '#66f0e4', 11);
  }
  for (const sp of preview.splashTargets || []) {
    const spPt = helpers.gridToIso(layout, sp.unit.col, sp.unit.row, helpers.getTileElevation(state.board, sp.unit.col, sp.unit.row));
    const sx = Math.max(92, spPt.x - 108);
    const sy = Math.min(safeH - 22, spPt.y + 66);
    drawLeaderPill(ctx, width, spPt.x - 10, spPt.y - 10, sx + 38, sy - 11, sx, sy, sp.label, '#14202b', '#53d3c6', 11);
  }
  if (preview.ventShove) {
    const vs = preview.ventShove;
    const vPt = helpers.gridToIso(layout, vs.destCol, vs.destRow, helpers.getTileElevation(state.board, vs.destCol, vs.destRow));
    drawLeaderPill(ctx, width, vPt.x + 8, vPt.y - 6, Math.min(width - 96, vPt.x + 70) - 34, Math.min(safeH - 22, vPt.y + 50) - 11, Math.min(width - 96, vPt.x + 70), Math.min(safeH - 22, vPt.y + 50), vs.label, '#2b1810', '#f2a93b', 11);
  }
  ctx.restore();
}

function drawLeaderPill(ctx, width, ax, ay, lx, ly, px, py, text, bg, border, fontSize) {
  ctx.strokeStyle = border; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lx, ly); ctx.stroke();
  ctx.fillStyle = border; ctx.beginPath(); ctx.arc(ax, ay, 3.2, 0, Math.PI * 2); ctx.fill();
  drawCanvasPill(ctx, width, px, py, text, bg, border, fontSize);
}

function drawVectorArrow(ctx, x1, y1, x2, y2, color) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(angle - 0.45) * 9, y2 - Math.sin(angle - 0.45) * 9);
  ctx.lineTo(x2 - Math.cos(angle + 0.45) * 9, y2 - Math.sin(angle + 0.45) * 9);
  ctx.closePath(); ctx.fill();
}

function drawCanvasPill(ctx, canvasWidth, x, y, text, bg, border, fontSize = 11) {
  ctx.font = `900 ${fontSize}px "Segoe UI", sans-serif`;
  const w = ctx.measureText(text).width + 18;
  const h = fontSize >= 13 ? 25 : 22;
  const clampedX = Math.max(w * 0.5 + 10, Math.min(canvasWidth - w * 0.5 - 10, x));
  ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(clampedX - w * 0.5, y - h * 0.5, w, h, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2ede2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, clampedX, y + 0.5);
}
