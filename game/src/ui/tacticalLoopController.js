export function createTacticalLoopController({ canvas, stageEl, ctx, dom, stateRef, assetsRef, grainTex, foley, helpers, catalogApi, shotNum }) {
  const refreshDerivedRanges = () => {
    const st = stateRef.current;
    const active = st.units.find((u) => u.id === st.activeUnitId && u.hp > 0);
    st.reachableTiles = active && active.faction === 'guild' ? computeReachableTiles(st.board, st.units, active) : new Map();
    st.attackRangeTiles = active && active.faction === 'guild' ? computeAttackRange(st.board, st.units, active, st.selectedAbilityId, helpers.getAbilityById) : new Map();
    computeEnemyIntents(st, helpers);
    const cur = st.cursor || (active ? { col: active.col, row: active.row } : { col: 4, row: 3 });
    const fc = active ? buildActionForecast(st, active, st.selectedAbilityId, cur.col, cur.row, helpers) : null;
    st.currentForecast = fc;
    if (fc && fc.jetLine) {
      st.activeJetPreview = {
        fromCol: active.col,
        fromRow: active.row,
        wallsToBake: fc.wallsToBake || 0,
        splashTargets: fc.splashTargets || [],
        ventShove: fc.ventShove || null,
        jetLine: fc.jetLine.map((s) => ({
          ...s,
          bakesWall: !st.units.some((u) => u.hp > 0 && u.col === s.col && u.row === s.row) && st.board.tiles[s.row][s.col].terrain === 'clay',
        })),
        targetPillText: fc.targetUnit
          ? `DAMAGE PREVIEW -${fc.totalDamage}${fc.isLethal ? ' LETHAL' : ' DMG'} · ${fc.hitChance}%${fc.shatterBonus > 0 ? ' SHATTER' : ' HIT'}`
          : fc.wallsToBake > 0 ? 'BAKES CELADON WALL' : null,
      };
    } else if (fc && fc.shoveOutcome && fc.shoveOutcome.pushed && fc.targetUnit) {
      st.activeJetPreview = {
        fromCol: active.col,
        fromRow: active.row,
        targetCol: fc.targetCol,
        targetRow: fc.targetRow,
        shoveOutcome: fc.shoveOutcome,
        targetPillText: `DAMAGE PREVIEW -${fc.totalDamage} ${fc.shoveOutcome.label} · ${fc.hitChance}%${fc.isLethal ? ' LETHAL' : ' HIT'}`,
      };
    } else {
      st.activeJetPreview = null;
    }
  };

  const renderFrame = () => {
    const st = stateRef.current;
    const assets = assetsRef.current || {};
    const rawDpr = window.devicePixelRatio || 1;
    const isHeadless = typeof navigator !== 'undefined' && Boolean(navigator.webdriver);
    const dpr = isHeadless || rawDpr <= 1.25 ? 1 : Math.min(2, rawDpr);
    const w = stageEl.clientWidth || 720;
    const h = stageEl.clientHeight || 560;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const shake = getCameraShakeOffset(st);
    ctx.setTransform(dpr, 0, 0, dpr, shake.x * dpr, shake.y * dpr);
    stateRef.layout = computeBoardLayout(w, h, st.board.cols, st.board.rows);
    renderIsoBattlefield(ctx, w, h, dpr, st, assets, grainTex, stateRef.layout, helpers);
    renderDynamicBoardOverlays(ctx, w, h, st, stateRef.layout, helpers);
    drawUnitSpriteLayers(ctx, st, assets, stateRef.layout, helpers);
    drawJetTargetCallout(ctx, w, h, st, stateRef.layout, helpers);
    drawCombatFloaters(ctx, st, stateRef.layout, helpers);
  };

  const syncUi = () => { refreshDerivedRanges(); renderAllChrome(dom, stateRef.current, helpers, actions); renderFrame(); };

  const actions = {
    hitTest: hitTestIsometricTile,
    unlockAudio: () => foley.unlock(),
    onCursorChanged: () => syncUi(),
    onSelectAbilityId: (id) => { stateRef.current.selectedAbilityId = id; foley.playStep(); syncUi(); },
    onSelectAbilityIndex: (idx) => {
      const active = stateRef.current.units.find((u) => u.id === stateRef.current.activeUnitId);
      if (active && active.abilities[idx]) { stateRef.current.selectedAbilityId = active.abilities[idx]; foley.playStep(); syncUi(); }
    },
    onUndoMove: () => { if (restoreUndoSnapshot(stateRef.current)) { foley.playStep(); syncUi(); } },
    onToggleAtlas: () => {
      const st = stateRef.current;
      st.overlayMode = st.overlayMode === 'gate_tradeoff' ? 'none' : 'gate_tradeoff';
      foley.playStep();
      syncUi();
    },
    onEndTurn: () => {
      const st = stateRef.current;
      if (st.overlayMode === 'victory' || st.overlayMode === 'gate_tradeoff') return;
      let next = advanceActiveTurn(st, helpers, foley);
      while (next && next.faction === 'raider' && checkBattleOutcome(st) === 'ongoing') {
        executeEnemyTurnStep(st, next, helpers, foley);
        if (checkBattleOutcome(st) !== 'ongoing') break;
        next = advanceActiveTurn(st, helpers, foley);
      }
      if (checkBattleOutcome(st) === 'victory') { st.overlayMode = 'victory'; foley.playVictoryChord(); }
      syncUi();
    },
    onPickDoctrine: (docId) => {
      applyDoctrineChoice(stateRef.current.campaign, docId, catalogApi.getDoctrineById);
      foley.playGateGong();
      const nextSec = Math.min(24, (stateRef.current.campaign.sector || 1) + 1);
      stateRef.current.campaign.sector = nextSec;
      stateRef.current = createStateForSector(nextSec, stateRef.current.campaign, catalogApi);
      syncUi();
    },
    onNextSector: () => {
      const nextInfo = advanceCampaignSector(stateRef.current, catalogApi.getSectorDefinition);
      foley.playGateGong();
      const nextNum = nextInfo?.sectorNumber || stateRef.current.campaign.sector || 2;
      stateRef.current = createStateForSector(nextNum, stateRef.current.campaign, catalogApi);
      syncUi();
    },
    onRestart: () => {
      const freshCampaign = createCampaignProgression();
      registerSectorCatalogHook(freshCampaign, (n) => catalogApi.getSectorDefinition(n));
      stateRef.current = createStateForShot(shotNum, freshCampaign, catalogApi);
      foley.playStep();
      syncUi();
    },
    onCycleTargetOrUnit: () => {
      const st = stateRef.current;
      if (st.overlayMode === 'victory' || st.overlayMode === 'gate_tradeoff') return;
      const active = st.units.find((u) => u.id === st.activeUnitId && u.hp > 0);
      const targetableRaiders = st.units
        .filter((u) => u.hp > 0 && u.faction === 'raider' && st.attackRangeTiles?.has(`${u.col},${u.row}`))
        .sort((a, b) => (a.col - b.col) || (a.row - b.row));
      if (active && !active.hasActed && targetableRaiders.length > 0) {
        const curIdx = targetableRaiders.findIndex((r) => st.cursor && r.col === st.cursor.col && r.row === st.cursor.row);
        if (curIdx === -1 || curIdx < targetableRaiders.length - 1) {
          const nextRaider = targetableRaiders[curIdx + 1];
          st.cursor = { col: nextRaider.col, row: nextRaider.row };
          foley.playStep();
          syncUi();
          return;
        }
      }
      const livingGuild = st.units.filter((u) => u.hp > 0 && u.faction === 'guild');
      if (livingGuild.length === 0) return;
      const gIdx = livingGuild.findIndex((u) => u.id === st.activeUnitId);
      const nextGuild = livingGuild[(gIdx + 1) % livingGuild.length];
      st.activeUnitId = nextGuild.id;
      st.selectedAbilityId = nextGuild.abilities?.[0] || st.selectedAbilityId;
      st.cursor = { col: nextGuild.col, row: nextGuild.row };
      foley.playStep();
      syncUi();
    },
    onTileActivated: (col, row) => {
      const st = stateRef.current;
      if (executePlayerTileAction(st, col, row, helpers, foley)) {
        syncUi();
        return;
      }
      if (st.overlayMode === 'none') {
        const ally = st.units.find((u) => u.hp > 0 && u.faction === 'guild' && u.col === col && u.row === row);
        if (ally && ally.id !== st.activeUnitId) {
          st.activeUnitId = ally.id;
          st.selectedAbilityId = ally.abilities?.[0] || st.selectedAbilityId;
          st.cursor = { col: ally.col, row: ally.row };
          foley.playStep();
          syncUi();
        }
      }
    },
  };

  return { syncUi, renderFrame, actions };
}

import { computeReachableTiles, computeAttackRange, advanceActiveTurn, restoreUndoSnapshot } from '../core/grid-moves-ranges-turn-order.js';
import { computeEnemyIntents, executeEnemyTurnStep, checkBattleOutcome, executePlayerTileAction, advanceCampaignSector } from '../core/enemy-force-and-map-victory.js';
import { createCampaignProgression, registerSectorCatalogHook } from '../core/24-maps-10-terrains-change-plan.js';
import { applyDoctrineChoice } from '../core/8-shatter-chains-14-kiln-doctrines.js';
import { buildActionForecast } from '../feel/move-damage-preview-forecast.js';
import { getCameraShakeOffset } from '../feel/clean-turn-resolution-juice.js';
import { renderIsoBattlefield, drawUnitSpriteLayers, drawCombatFloaters } from '../render/readable-grid-distinct-silhouettes.js';
import { renderDynamicBoardOverlays, drawJetTargetCallout } from '../render/clear-range-overlay-never-hides-board.js';
import { computeBoardLayout, hitTestIsometricTile } from '../render/isometricPicking.js';
import { renderAllChrome } from './tacticalRailHud.js';
import { createStateForShot, createStateForSector } from '../dev/shotDirector.js';
