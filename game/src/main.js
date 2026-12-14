export function startSlipglazeGame() {
  const canvas = document.getElementById('iso-canvas');
  const stageEl = document.getElementById('arena-stage');
  const ctx = canvas.getContext('2d', { alpha: false });
  const dom = {
    appShell: document.getElementById('app-shell'),
    topRibbon: document.getElementById('top-ribbon'),
    tacticalRail: document.getElementById('tactical-rail'),
    bottomBar: document.getElementById('bottom-bar'),
    stageOverlay: document.getElementById('stage-overlay'),
  };
  const foley = createKilnFoleySynth();
  const grainTex = bakeSurfaceGrainTexture(256, 256);
  const shotNum = parseShotParam(window.location.search);
  const catalogApi = {
    getFullGameCatalog, getSectorDefinition, getDoctrineChoicesForSector, getDoctrineById,
    getFoeTemplate, getAbilityDefinition, getAbilityCatalogMap, getRosterCodexEntries, getComboCatalog,
  };
  const initialCampaign = createCampaignProgression();
  registerSectorCatalogHook(initialCampaign, (n) => getSectorDefinition(n));
  const stateRef = { current: createStateForShot(shotNum, initialCampaign, catalogApi), layout: null };
  const assetsRef = { current: {} };

  const helpers = {
    getTileDiamondPoints, gridToIso, getRaisedBlockPolygons, getTileElevation,
    computeReachableTiles, computeAttackRange, getAbilityById, commitUndoSnapshot,
    getAbilityCatalog: () => ({ ...getAbilityCatalog(), ...getAbilityCatalogMap() }),
    getTwelveGuildClasses, getTenTerrainRuleProfiles, getEightShatterChainProfiles, getFourteenKilnDoctrines,
    getJetAffectedTiles, evaluateDirectionalCover, evaluateElevationModifier, computeFlankBonus,
    computeShatterBreakdown, findShatterChainTargets, computeCrucibleShoveOutcome, resolveShatterCombo,
    applyAbilityDamage, applyHealingWard, processKilnJetPath, applyWetSlipTile, applyClayStatusOnStep,
    runKilnSurgeWorldRewrite, buildActionForecast, rollDeterministicHit, recordMissAudit, getLatestAuditLine,
    computeBossSlamZone, formatIntentSummary, getDoctrineChoices,
    getRosterProofCatalog: () => getRosterCodexEntries(),
    getTurnsUntilKilnSurge, triggerImpactJuice, stepFixedTimestepAccumulator, queueBufferedTacticalInput,
    drawHeraldicCrest, renderStageOverlay, catalogApi,
  };

  const { syncUi, renderFrame, actions } = createTacticalLoopController({
    canvas, stageEl, ctx, dom, stateRef, assetsRef, grainTex, foley, helpers, catalogApi, shotNum,
  });
  installSlipglazeSteward({ stateRef, actions, shotNum });

  bindTacticalInputs(canvas, stateRef, actions);
  window.addEventListener('resize', renderFrame);
  preloadGameAssets('./assets/').then((loaded) => {
    assetsRef.current = loaded;
    stateRef.current.boardVersion = (stateRef.current.boardVersion || 0) + 1;
    syncUi();
    window.__SLIPGLAZE_READY__ = true;
    document.body.dataset.ready = '1';
    const tick = (now) => {
      const st = stateRef.current;
      if (shotNum === 0 || st.userInteracted) {
        st.timeSec = now * 0.001;
        if (!isHitstopFrozen(st)) {
          stepFixedTimestepAccumulator(st, 0.016, (dt) => stepCombatJuiceFrame(st, dt));
        }
      }
      renderFrame();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

import { computeReachableTiles, computeAttackRange, getJetAffectedTiles, advanceActiveTurn, commitUndoSnapshot, restoreUndoSnapshot, getTurnsUntilKilnSurge } from './core/grid-moves-ranges-turn-order.js';
import { computeEnemyIntents, executeEnemyTurnStep, computeBossSlamZone, formatIntentSummary, checkBattleOutcome, executePlayerTileAction, advanceCampaignSector } from './core/enemy-force-and-map-victory.js';
import { createCampaignProgression, getTenTerrainRuleProfiles, registerSectorCatalogHook, applyWetSlipTile, processKilnJetPath, applyClayStatusOnStep, runKilnSurgeWorldRewrite } from './core/24-maps-10-terrains-change-plan.js';
import { evaluateDirectionalCover, evaluateElevationModifier, computeFlankBonus } from './core/elevation-flank-cover-positioning.js';
import { getTwelveGuildClasses, getAbilityCatalog, getAbilityById, applyAbilityDamage, applyHealingWard } from './core/12-classes-24-combo-abilities.js';
import { getEightShatterChainProfiles, getFourteenKilnDoctrines, computeShatterBreakdown, findShatterChainTargets, computeCrucibleShoveOutcome, resolveShatterCombo, getDoctrineChoices, applyDoctrineChoice } from './core/8-shatter-chains-14-kiln-doctrines.js';
import { buildActionForecast } from './feel/move-damage-preview-forecast.js';
import { rollDeterministicHit, recordMissAudit, getLatestAuditLine } from './feel/why-shot-missed-audit.js';
import { triggerImpactJuice, stepCombatJuiceFrame, getCameraShakeOffset, isHitstopFrozen, stepFixedTimestepAccumulator, queueBufferedTacticalInput } from './feel/clean-turn-resolution-juice.js';
import { createKilnFoleySynth } from './audio/kiln-tactics-foley-audio.js';
import { bakeSurfaceGrainTexture, preloadGameAssets, renderIsoBattlefield, drawUnitSpriteLayers, drawCombatFloaters, drawHeraldicCrest } from './render/readable-grid-distinct-silhouettes.js';
import { renderDynamicBoardOverlays, drawJetTargetCallout } from './render/clear-range-overlay-never-hides-board.js';
import { computeBoardLayout, gridToIso, getTileDiamondPoints, getRaisedBlockPolygons, getTileElevation, hitTestIsometricTile } from './render/isometricPicking.js';
import { createTacticalLoopController } from './ui/tacticalLoopController.js';
import { renderAllChrome } from './ui/tacticalRailHud.js';
import { renderStageOverlay } from './ui/campaignOverlayView.js';
import { bindTacticalInputs } from './ui/inputController.js';
import { parseShotParam, createStateForShot, createStateForSector, getRosterProofCatalog } from './dev/shotDirector.js';
import { createBaseBoard } from './dev/shotScenarioFixtures.js';
import { installSlipglazeSteward } from './steward/tacticsStewardBot.js';
import { getFullGameCatalog, getSectorDefinition, getDoctrineChoicesForSector, getDoctrineById, getFoeTemplate, getAbilityDefinition, getAbilityCatalogMap, getRosterCodexEntries, getComboCatalog } from './catalog/catalogRegistry.js';

startSlipglazeGame();
