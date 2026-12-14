export function bakeSurfaceGrainTexture(width = 256, height = 256) {
  const offscreen = document.createElement('canvas'); offscreen.width = width; offscreen.height = height;
  const gctx = offscreen.getContext('2d'); const imgData = gctx.createImageData(width, height); const data = imgData.data;
  let seed = 0x9e3779b9;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), seed | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    const grain = ((x ^ (x >>> 14)) >>> 0) & 255; const tone = grain > 128 ? 248 : 24;
    data[i] = tone; data[i + 1] = tone - 4; data[i + 2] = tone - 10; data[i + 3] = (grain % 22) + 4;
  }
  gctx.putImageData(imgData, 0, 0); return offscreen;
}

const staticBoardCache = { canvas: null, key: '' };

export function preloadGameAssets(assetBasePath = './assets/') {
  const filenames = [
    'tile-slate.webp', 'tile-clay.webp', 'tile-celadon.webp', 'tile-kiln.webp', 'bg-grand-kiln.webp',
    'unit-slip-caster.webp', 'unit-kiln-stoker.webp', 'unit-glaze-warden.webp', 'unit-pike-turner.webp',
    'unit-shard-slinger.webp', 'unit-kiln-mender.webp', 'foe-ash-pick.webp', 'foe-torch-skirmisher.webp',
    'foe-kiln-crusher.webp', 'foe-cinder-marksman.webp', 'boss-soot-overseer.webp', 'boss-molten-colossus.webp',
  ];
  const assets = {};
  return Promise.all(
    filenames.map((name) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(name);
      img.onerror = () => resolve(name);
      img.src = `${assetBasePath}${name}`;
      assets[name] = img;
    }))
  ).then(() => assets);
}

export function renderIsoBattlefield(ctx, width, height, dpr, state, assets, grainTex, layout, helpers) {
  const pw = Math.max(1, Math.round(width * dpr));
  const ph = Math.max(1, Math.round(height * dpr));
  const ready = ['bg-grand-kiln.webp', 'tile-slate.webp', 'tile-clay.webp', 'tile-celadon.webp', 'tile-kiln.webp']
    .filter((k) => assets[k]?.complete && assets[k]?.naturalWidth > 0).length;
  const key = `${pw}x${ph}@${dpr}|v${state.boardVersion || 0}|m:${state.overlayMode || 'none'}|a:${ready}`;
  if (staticBoardCache.key !== key || !staticBoardCache.canvas) {
    if (!staticBoardCache.canvas) staticBoardCache.canvas = document.createElement('canvas');
    staticBoardCache.canvas.width = pw;
    staticBoardCache.canvas.height = ph;
    const bctx = staticBoardCache.canvas.getContext('2d', { alpha: false });
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBackdropAndVignette(bctx, width, height, assets['bg-grand-kiln.webp'], state.overlayMode === 'boss_phase2');
    drawSteppedKilnCourtyard(bctx, width, state, assets, grainTex, layout, helpers);
    staticBoardCache.key = key;
  }
  ctx.fillStyle = state.overlayMode === 'boss_phase2' ? '#140909' : '#0f131b';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(staticBoardCache.canvas, 0, 0, width, height);
}

export function drawBackdropAndVignette(ctx, width, height, bgImage, isBossPhase2) {
  ctx.fillStyle = isBossPhase2 ? '#1b0809' : '#0f131b'; ctx.fillRect(0, 0, width, height);
  if (bgImage?.complete && bgImage.naturalWidth > 0) {
    const scale = Math.max(width / bgImage.naturalWidth, height / bgImage.naturalHeight);
    const dw = bgImage.naturalWidth * scale; const dh = bgImage.naturalHeight * scale;
    ctx.save(); ctx.globalAlpha = 0.78; ctx.drawImage(bgImage, (width - dw) * 0.5, (height - dh) * 0.5, dw, dh); ctx.restore();
  }
  const radial = ctx.createRadialGradient(width * 0.5, height * 0.48, width * 0.14, width * 0.5, height * 0.5, width * 0.72);
  radial.addColorStop(0, isBossPhase2 ? 'rgba(245, 84, 24, 0.44)' : 'rgba(255, 212, 132, 0.18)');
  radial.addColorStop(0.55, isBossPhase2 ? 'rgba(138, 28, 16, 0.32)' : 'rgba(14, 18, 26, 0.22)');
  radial.addColorStop(1, isBossPhase2 ? 'rgba(14, 5, 8, 0.74)' : 'rgba(8, 10, 15, 0.58)');
  ctx.fillStyle = radial; ctx.fillRect(0, 0, width, height);
}

function fillPolyFace(ctx, pts, fill, stroke, lineWidth = 1) {
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function drawSteppedKilnCourtyard(ctx, width, state, assets, grainTex, layout, helpers) {
  const { board } = state; const cliffDepth = Math.round(layout.hh * 0.74); const wallHeight = Math.round(layout.hh * 1.18);
  const texMap = { clay: 'tile-clay.webp', kiln: 'tile-kiln.webp', fissure: 'tile-kiln.webp', celadon: 'tile-celadon.webp' };
  const gateBadges = [];
  for (let r = 0; r < board.rows; r += 1) {
    for (let c = 0; c < board.cols; c += 1) {
      const tile = board.tiles[r][c]; const elev = tile.elevation || 0; const elevPx = elev * 14;
      const basePts = helpers.getTileDiamondPoints(layout, c, r, 0);
      const pts = helpers.getTileDiamondPoints(layout, c, r, elevPx);
      const center = helpers.gridToIso(layout, c, r, elev);
      if (r === board.rows - 1) fillPolyFace(ctx, [basePts[3], basePts[2], { x: basePts[2].x, y: basePts[2].y + cliffDepth }, { x: basePts[3].x, y: basePts[3].y + cliffDepth }], '#242b3a', '#0d1016');
      if (c === board.cols - 1) fillPolyFace(ctx, [basePts[2], basePts[1], { x: basePts[1].x, y: basePts[1].y + cliffDepth }, { x: basePts[2].x, y: basePts[2].y + cliffDepth }], '#161b26', '#080a0f');
      if (elev > 0) drawElevationStepRiser(ctx, c, r, elev, elevPx, layout, helpers);
      drawClippedDiamondTexture(ctx, pts, center, layout, assets[texMap[tile.terrain] || 'tile-slate.webp'], grainTex, tile);
      if (tile.terrain === 'kiln' || tile.terrain === 'fissure') {
        const isFissure = tile.terrain === 'fissure';
        const rad = layout.hw * (isFissure ? 1.25 : 0.82);
        const g = ctx.createRadialGradient(center.x, center.y, 2, center.x, center.y, rad);
        if (isFissure) {
          g.addColorStop(0, 'rgba(255, 212, 82, 0.76)');
          g.addColorStop(0.5, 'rgba(245, 78, 32, 0.46)');
          g.addColorStop(1, 'rgba(220, 42, 18, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 212, 104, 0.44)');
          g.addColorStop(1, 'rgba(255, 120, 24, 0)');
        }
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(center.x, center.y, rad, rad * 0.56, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (tile.terrain === 'celadon') drawCeladonWallExtrusion(ctx, c, r, wallHeight, elevPx, assets['tile-celadon.webp'], layout, helpers);
      if (tile.gateId) gateBadges.push({ pts, center, tile });
    }
  }
  for (const gb of gateBadges) drawGateMarker(ctx, width, gb.pts, gb.center, gb.tile);
}

export function drawElevationStepRiser(ctx, col, row, elev, elevPx, layout, helpers) {
  const poly = helpers.getRaisedBlockPolygons(layout, col, row, elevPx, 0);
  fillPolyFace(ctx, poly.leftFace, elev >= 2 ? '#8b9ab8' : '#6f7e9c', '#1f2533', 1.2);
  fillPolyFace(ctx, poly.rightFace, elev >= 2 ? '#4d5b76' : '#3a455c', '#11151d', 1.2);
  ctx.beginPath(); ctx.moveTo(poly.top[3].x, poly.top[3].y); ctx.lineTo(poly.top[0].x, poly.top[0].y); ctx.lineTo(poly.top[1].x, poly.top[1].y);
  ctx.strokeStyle = elev >= 2 ? 'rgba(255, 242, 204, 0.95)' : 'rgba(255, 232, 174, 0.80)'; ctx.lineWidth = 2.4; ctx.stroke();
}

export function drawClippedDiamondTexture(ctx, pts, center, layout, img, grainTex, tile) {
  ctx.save(); ctx.beginPath(); pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.closePath(); ctx.clip();
  if (img?.complete && img.naturalWidth > 0) {
    ctx.save(); ctx.transform(layout.hw, layout.hh, -layout.hw, layout.hh, center.x, center.y - layout.hh); ctx.drawImage(img, 0, 0, 1, 1); ctx.restore();
  } else {
    ctx.fillStyle = tile.terrain === 'clay' ? '#a65731' : '#394356'; ctx.fillRect(center.x - layout.hw, center.y - layout.hh, layout.hw * 2, layout.hh * 2);
  }
  if (tile.terrain === 'slate' && tile.elevation > 0) {
    ctx.fillStyle = tile.elevation >= 2 ? 'rgba(255, 240, 200, 0.34)' : 'rgba(255, 230, 178, 0.22)'; ctx.fillRect(center.x - layout.hw, center.y - layout.hh, layout.hw * 2, layout.hh * 2);
  }
  if (grainTex) { ctx.globalAlpha = 0.22; ctx.drawImage(grainTex, center.x - layout.hw, center.y - layout.hh, layout.hw * 2, layout.hh * 2); }
  ctx.restore();
  ctx.beginPath(); pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.closePath();
  ctx.strokeStyle = tile.terrain === 'clay' ? 'rgba(255, 206, 102, 0.92)' : tile.elevation >= 2 ? 'rgba(255, 240, 194, 0.72)' : tile.elevation > 0 ? 'rgba(255, 232, 178, 0.60)' : 'rgba(255, 224, 158, 0.38)';
  ctx.lineWidth = tile.terrain === 'clay' ? 2.0 : 1.2; ctx.stroke();
}

export function drawCeladonWallExtrusion(ctx, col, row, wallH, baseElevPx, img, layout, helpers) {
  const poly = helpers.getRaisedBlockPolygons(layout, col, row, wallH, baseElevPx);
  fillPolyFace(ctx, poly.leftFace, '#48c4b7', '#174642'); fillPolyFace(ctx, poly.rightFace, '#298880', '#103431');
  const topCenter = helpers.gridToIso(layout, col, row, baseElevPx / 14);
  drawClippedDiamondTexture(ctx, poly.top, { x: topCenter.x, y: topCenter.y - wallH }, layout, img, null, { terrain: 'celadon', elevation: 0 });
  ctx.beginPath(); ctx.moveTo(poly.top[3].x, poly.top[3].y); ctx.lineTo(poly.top[0].x, poly.top[0].y); ctx.lineTo(poly.top[1].x, poly.top[1].y);
  ctx.strokeStyle = '#c4fff8'; ctx.lineWidth = 2.8; ctx.stroke();
}

export function drawGateMarker(ctx, width, pts, center, tile) {
  ctx.save(); ctx.strokeStyle = tile.sealed ? '#53d3c6' : '#ffcf6e'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.lineTo(pts[2].x, pts[2].y); ctx.stroke();
  const label = tile.sealed ? 'SEALED GATE' : 'EAST GATE'; ctx.font = '900 10px "Segoe UI", sans-serif';
  const pillW = ctx.measureText(label).width + 14;
  const lx = Math.max(pillW * 0.5 + 8, Math.min(width - pillW * 0.5 - 8, center.x - 10)); const ly = center.y - 6;
  ctx.fillStyle = 'rgba(11, 14, 20, 0.94)'; ctx.strokeStyle = tile.sealed ? '#53d3c6' : '#ffcf6e'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(lx - pillW * 0.5, ly - 10, pillW, 20, 4); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = tile.sealed ? '#82e8df' : '#ffcf6e';
  ctx.fillText(label, lx, ly + 0.5); ctx.restore();
}

export function drawUnitSpriteLayers(ctx, state, assets, layout, helpers) {
  const living = state.units.filter((u) => u.hp > 0).slice().sort((a, b) => a.col + a.row - (b.col + b.row));
  for (const unit of living) {
    const elev = helpers.getTileElevation ? helpers.getTileElevation(state.board, unit.col, unit.row) : 0;
    const center = helpers.gridToIso(layout, unit.col, unit.row, elev);
    const isActive = unit.id === state.activeUnitId;
    const pts = helpers.getTileDiamondPoints(layout, unit.col, unit.row, (elev || 0) * 14 + 2);
    fillPolyFace(ctx, pts, null, isActive ? '#ffcf6e' : unit.faction === 'guild' ? '#66f0e4' : '#ff6b6b', isActive ? 3 : 2);
    const spriteImg = assets[unit.sprite];
    const size = unit.isBoss ? layout.hw * 1.78 : layout.hw * 1.40;
    const squash = unit.squashTimer > 0 ? 1 + Math.sin(unit.squashTimer * 24) * 0.14 : 1;
    const drawW = size * squash;
    const drawH = size / squash;
    const footY = center.y + layout.hh * 0.15;
    ctx.save();
    ctx.fillStyle = 'rgba(5, 7, 11, 0.74)';
    ctx.beginPath(); ctx.ellipse(center.x, footY, layout.hw * 0.50, layout.hh * 0.39, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(6, 8, 13, 0.44)';
    ctx.beginPath(); ctx.ellipse(center.x + 8, footY + 3, layout.hw * 0.52, layout.hh * 0.31, 0.22, 0, Math.PI * 2); ctx.fill();
    if (isActive) {
      ctx.fillStyle = 'rgba(255, 207, 110, 0.18)';
      ctx.strokeStyle = '#ffcf6e';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.ellipse(center.x, footY - 1, layout.hw * 0.58, layout.hh * 0.43, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = unit.hitFlashTimer > 0 ? '#ffcf6e' : unit.faction === 'guild' ? '#66f0e4' : '#ff6b6b';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(center.x, footY - 1, layout.hw * 0.50, layout.hh * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
    if (spriteImg?.complete && spriteImg.naturalWidth > 0) ctx.drawImage(spriteImg, center.x - drawW * 0.5, footY - drawH * 0.88, drawW, drawH);
    else { ctx.fillStyle = unit.faction === 'guild' ? '#53d3c6' : '#e05656'; ctx.beginPath(); ctx.arc(center.x, footY - 22, 16, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    drawUnitStatusBar(ctx, center.x, Math.max(8, footY - drawH * 0.90), unit);
  }
}

function drawUnitStatusBar(ctx, x, y, unit) {
  const w = unit.isBoss ? 64 : 46;
  ctx.fillStyle = '#0d1016'; ctx.fillRect(x - w * 0.5 - 1, y - 1, w + 2, 9);
  ctx.fillStyle = unit.faction === 'guild' ? '#53d3c6' : '#e05656';
  ctx.fillRect(x - w * 0.5, y, Math.round(w * Math.max(0, Math.min(1, unit.hp / unit.maxHp))), 7);
  const tag = unit.clayed ? 'CLAY' : unit.glazeGuarded ? 'WARD' : '';
  if (!tag) return;
  ctx.fillStyle = unit.clayed ? '#b95018' : '#175c56'; ctx.strokeStyle = unit.clayed ? '#ffcf6e' : '#82e8df'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x - 15, y + 10, 30, 11, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2ede2'; ctx.font = '900 8px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(tag, x, y + 15.5);
}

export function drawCombatFloaters(ctx, state, layout, helpers) {
  for (const item of state.floaters || []) {
    const elev = helpers.getTileElevation ? helpers.getTileElevation(state.board, item.col, item.row) : 0;
    const c = helpers.gridToIso(layout, item.col, item.row, elev);
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, item.life)); ctx.font = '900 14px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = item.tone === 'miss' ? '#82e8df' : item.tone === 'shatter' ? '#ffcf6e' : '#f2ede2';
    ctx.strokeStyle = '#0d1016'; ctx.lineWidth = 3;
    ctx.strokeText(item.text, c.x, c.y - 46 - (1.2 - item.life) * 28); ctx.fillText(item.text, c.x, c.y - 46 - (1.2 - item.life) * 28); ctx.restore();
  }
}

export function drawHeraldicCrest(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.save();
  ctx.translate(canvas.width * 0.5, canvas.height * 0.5); ctx.fillStyle = '#1d2330'; ctx.strokeStyle = '#f2a93b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(26, -20); ctx.lineTo(20, 15); ctx.lineTo(0, 32); ctx.lineTo(-20, 15); ctx.lineTo(-26, -20); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#53d3c6'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(13, 0); ctx.lineTo(0, 18); ctx.lineTo(-13, 0); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#ffcf6e'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
