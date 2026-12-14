/**
 * Master Zone-2 Catalog Registry Facade.
 * Aggregates all 13 consolidated domain catalogs into clean, validated lookups
 * for game/src/main.js, shotDirector, campaignOverlayView, and tacticalLoopController.
 */

import { SECTORS_TERRACE_CATALOG, evaluateTerraceSectorHazard } from './sectorsTerraceCatalog.js';
import { SECTORS_CRUCIBLE_CATALOG, evaluateCruciblePressureWave } from './sectorsCrucibleCatalog.js';
import { SECTORS_GRAND_KILN_CATALOG, evaluateGrandKilnOverheat } from './sectorsGrandKilnCatalog.js';
import { CLASSES_BASE_CATALOG, evaluateBaseSquadSynergy } from './classesBaseCatalog.js';
import { CLASSES_VETERAN_CATALOG, evaluatePromotionUnlock } from './classesVeteranCatalog.js';
import { ABILITIES_OFFENSE_CATALOG, evaluateOffenseKillWindow } from './abilitiesOffenseCatalog.js';
import { ABILITIES_TACTICAL_CATALOG, evaluateTacticalAbilityValue } from './abilitiesTacticalCatalog.js';
import { COMBOS_CATALOG, findBestComboForBoard } from './combosCatalog.js';
import { FOES_RAIDERS_CATALOG, computeRaiderThreatIndex } from './foesRaidersCatalog.js';
import { FOES_BOSSES_CATALOG, computeBossTelegraphMatrix } from './foesBossesCatalog.js';
import { TERRAINS_CATALOG, getTerrainByKey, evaluateBoardTerrainSummary } from './terrainsCatalog.js';
import { DOCTRINES_CATALOG, computeDoctrineStackAudit } from './doctrinesCatalog.js';
import {
  BRIEFINGS_CATALOG,
  formatSectorBriefing,
  formatMissAuditCommentary,
  getBossPhase2Callout,
  formatVictoryGradeRemark,
  getRosterLoreById,
} from './tacticalBriefingsCatalog.js';

export const SECTORS_CATALOG = [
  ...SECTORS_TERRACE_CATALOG,
  ...SECTORS_CRUCIBLE_CATALOG,
  ...SECTORS_GRAND_KILN_CATALOG,
];

export const CLASSES_CATALOG = [
  ...CLASSES_BASE_CATALOG,
  ...CLASSES_VETERAN_CATALOG,
];

export const ABILITIES_CATALOG = [
  ...ABILITIES_OFFENSE_CATALOG,
  ...ABILITIES_TACTICAL_CATALOG,
];

export const FOES_CATALOG = [
  ...FOES_RAIDERS_CATALOG,
  ...FOES_BOSSES_CATALOG,
];

export {
  TERRAINS_CATALOG,
  DOCTRINES_CATALOG,
  COMBOS_CATALOG,
  BRIEFINGS_CATALOG,
  getTerrainByKey,
  evaluateTerraceSectorHazard,
  evaluateCruciblePressureWave,
  evaluateGrandKilnOverheat,
  evaluateBaseSquadSynergy,
  evaluatePromotionUnlock,
  evaluateOffenseKillWindow,
  evaluateTacticalAbilityValue,
  findBestComboForBoard,
  computeRaiderThreatIndex,
  computeBossTelegraphMatrix,
  evaluateBoardTerrainSummary,
  computeDoctrineStackAudit,
  formatSectorBriefing,
  formatMissAuditCommentary,
  getBossPhase2Callout,
  formatVictoryGradeRemark,
  getRosterLoreById,
};

function validateUniqueIds(list, label, keyField = 'id', checkSectorGrid = false) {
  const seen = new Set();
  for (const item of list) {
    const id = item && typeof item[keyField] === 'string' ? item[keyField].trim() : '';
    if (!id || seen.has(id)) {
      throw new Error(`Duplicate or missing ${label} ${keyField}: ${id}`);
    }
    seen.add(id);
    if (checkSectorGrid) {
      const grid = item.elevationMap;
      if (!Array.isArray(grid) || grid.length !== 7 || grid.some((row) => !Array.isArray(row) || row.length !== 9)) {
        throw new Error(`Invalid 9x7 elevationMap on sector: ${id}`);
      }
    }
  }
}

validateUniqueIds(SECTORS_CATALOG, 'sector', 'id', true);
validateUniqueIds(CLASSES_CATALOG, 'class', 'id', false);
validateUniqueIds(TERRAINS_CATALOG, 'terrain', 'key', false);
validateUniqueIds(ABILITIES_CATALOG, 'ability', 'id', false);
validateUniqueIds(FOES_CATALOG, 'foe', 'id', false);
validateUniqueIds(DOCTRINES_CATALOG, 'doctrine', 'id', false);
validateUniqueIds(COMBOS_CATALOG, 'combo', 'id', false);

const FOE_ALIASES = {
  boss_colossus: 'molten_colossus',
  boss_overseer: 'soot_overseer',
  boss_matriarch: 'slag_matriarch',
  boss_warden: 'grand_kiln_warden',
};

const CLASS_ALIASES = {
  arch_vitrifier: 'ember_vitrifier',
  terracotta_artisan: 'terracotta_weave',
  porcelain_marksman: 'prism_crossbow',
  crucible_halberdier: 'crucible_halberd',
  anneal_matron: 'hearth_restorer',
  grand_glaze_master: 'hearth_restorer',
};

export function getFullGameCatalog() {
  return {
    sectors: SECTORS_CATALOG,
    classes: CLASSES_CATALOG,
    terrains: TERRAINS_CATALOG,
    abilities: ABILITIES_CATALOG,
    foes: FOES_CATALOG,
    doctrines: DOCTRINES_CATALOG,
    combos: COMBOS_CATALOG,
    briefings: BRIEFINGS_CATALOG,
    counts: {
      sectors: SECTORS_CATALOG.length,
      classes: CLASSES_CATALOG.length,
      terrains: TERRAINS_CATALOG.length,
      abilities: ABILITIES_CATALOG.length,
      foes: FOES_CATALOG.length,
      bosses: FOES_CATALOG.filter((f) => f.isBoss).length,
      doctrines: DOCTRINES_CATALOG.length,
      combos: COMBOS_CATALOG.length,
    },
  };
}

export function getSectorByNumber(sectorNumber) {
  const n = Number(sectorNumber);
  return SECTORS_CATALOG.find((s) => s.sectorNumber === n) || null;
}

export function getSectorDefinition(sectorNumber) {
  const clamped = Math.max(1, Math.min(24, Number(sectorNumber) || 1));
  return getSectorByNumber(clamped) || SECTORS_CATALOG[0];
}

export function getClassById(classId) {
  const normalized = CLASS_ALIASES[classId] || classId;
  return CLASSES_CATALOG.find((c) => c.id === normalized) || CLASSES_CATALOG[0];
}

export function getTerrainCatalog() {
  return TERRAINS_CATALOG;
}

export function getComboCatalog() {
  return COMBOS_CATALOG;
}

export function getComboById(comboId) {
  return COMBOS_CATALOG.find((c) => c.id === comboId) || null;
}

export function getDoctrineChoicesForSector(sectorNumber) {
  const num = Number(sectorNumber) || 1;
  if (num <= 4) {
    return [DOCTRINES_CATALOG[0], DOCTRINES_CATALOG[1], DOCTRINES_CATALOG[2]];
  }
  const len = DOCTRINES_CATALOG.length;
  const start = (num * 3) % len;
  const picks = [];
  for (let offset = 0; offset < len && picks.length < 3; offset += 1) {
    const candidate = DOCTRINES_CATALOG[(start + offset) % len];
    if (!picks.some((p) => p.id === candidate.id)) picks.push(candidate);
  }
  return picks;
}

export function getDoctrineById(doctrineId) {
  return DOCTRINES_CATALOG.find((d) => d.id === doctrineId) || null;
}

export function getFoeTemplate(foeId) {
  const normalized = FOE_ALIASES[foeId] || foeId;
  return FOES_CATALOG.find((f) => f.id === normalized) || FOES_CATALOG[0];
}

export function getAbilityDefinition(abilityId) {
  return ABILITIES_CATALOG.find((a) => a.id === abilityId) || ABILITIES_CATALOG[0];
}

export function getAbilityCatalogMap() {
  const map = {};
  for (const ab of ABILITIES_CATALOG) {
    map[ab.id] = ab;
  }
  return map;
}

export function getBriefingForSector(sectorNumber, campaign) {
  return formatSectorBriefing(sectorNumber, campaign);
}

export function getMissAuditCommentary(reasonKey, context) {
  return formatMissAuditCommentary(reasonKey, context);
}

export function getRosterCodexEntries() {
  const guildBase = CLASSES_BASE_CATALOG.map((cls) => ({
    id: cls.id,
    name: cls.name,
    role: cls.role,
    sprite: cls.sprite,
    isBoss: false,
    stats: cls.stats,
    lore: getRosterLoreById(cls.id),
  }));
  const foeShowcaseIds = [
    'ash_pick',
    'torch_skirmisher',
    'cinder_marksman',
    'kiln_crusher',
    'soot_overseer',
    'molten_colossus',
  ];
  const foes = foeShowcaseIds.map((id) => {
    const f = getFoeTemplate(id);
    return {
      id: f.id,
      name: f.name,
      role: f.roleTag,
      sprite: f.sprite,
      isBoss: Boolean(f.isBoss),
      stats: f.stats,
      lore: getRosterLoreById(f.id),
    };
  });
  return {
    guild: guildBase,
    foes,
    allClasses: CLASSES_CATALOG.map((c) => ({
      id: c.id,
      name: c.name,
      tier: c.tier,
      promotesFrom: c.promotesFrom,
      role: c.role,
      sprite: c.sprite,
      stats: c.stats,
      signatureAbilities: c.signatureAbilities,
      lore: getRosterLoreById(c.id),
    })),
    allAbilities: ABILITIES_CATALOG,
    allFoes: FOES_CATALOG,
    allCombos: COMBOS_CATALOG,
    allTerrains: TERRAINS_CATALOG,
    allDoctrines: DOCTRINES_CATALOG,
    briefings: BRIEFINGS_CATALOG,
    counts: getFullGameCatalog().counts,
  };
}
