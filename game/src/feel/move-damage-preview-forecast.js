export function buildActionForecast(state, attacker, abilityId, targetCol, targetRow, helpers) {
  const ability = helpers.getAbilityById(attacker, abilityId);
  const targetUnit = state.units.find((u) => u.hp > 0 && u.col === targetCol && u.row === targetRow) || null;
  if (!ability) return null;

  if (ability.pattern === 'line3') {
    const jetLine = helpers.getJetAffectedTiles(state.board, attacker, targetCol, targetRow, ability.range);
    const jetSummary = summarizeJetConsequences(state, attacker, jetLine);
    const defender = jetSummary.primaryTarget || targetUnit;
    if (!defender) {
      const fcEmpty = {
        abilityId, abilityName: ability.name, targetCol, targetRow,
        hitChance: 100, whyLabel: 'WHY 100% HIT',
        totalDamage: 0, baseDamage: 0, shatterBonus: 0,
        damageLabel: jetSummary.wallsToBake > 0 ? 'BAKES CELADON WALL' : 'SCORCH LINE',
        modifierText: jetSummary.sealsGate ? 'Seals Sector Gate' : 'Guaranteed Terrain Bake',
        counterText: 'COUNTER: NONE', isLethal: false,
        wallsToBake: jetSummary.wallsToBake, sealsGate: jetSummary.sealsGate,
        splashTargets: [], ventShove: null, jetLine, targetUnit: null,
      };
      fcEmpty.planText = buildPlainEnglishPlanText(fcEmpty);
      fcEmpty.alsoHitsText = buildAlsoHitsText(fcEmpty);
      return fcEmpty;
    }
    const hitInfo = computeHitChanceBreakdown(state, attacker, defender, ability, helpers);
    const dmgInfo = helpers.computeShatterBreakdown(attacker, defender, ability, state.campaign);
    const chains = helpers.findShatterChainTargets
      ? helpers.findShatterChainTargets(state, attacker, defender, ability)
      : { splashTargets: [], ventShove: null };
    const isLethal = defender.hp <= dmgInfo.totalDamage;
    const fcHit = {
      abilityId, abilityName: ability.name,
      targetCol: defender.col, targetRow: defender.row,
      hitChance: hitInfo.hitChance, whyLabel: `WHY ${hitInfo.hitChance}% HIT`,
      totalDamage: dmgInfo.totalDamage, baseDamage: dmgInfo.baseDamage, shatterBonus: dmgInfo.shatterBonus,
      damageLabel: dmgInfo.label, modifierText: hitInfo.modifierText,
      counterText: estimateCounterRisk(defender, attacker, isLethal), isLethal,
      wallsToBake: jetSummary.wallsToBake, sealsGate: jetSummary.sealsGate,
      dominantPenalty: hitInfo.dominantPenalty,
      splashTargets: chains.splashTargets, ventShove: chains.ventShove,
      jetLine, targetUnit: defender,
    };
    fcHit.planText = buildPlainEnglishPlanText(fcHit);
    fcHit.alsoHitsText = buildAlsoHitsText(fcHit);
    return fcHit;
  }

  if (ability.targetType === 'ally') {
    const fcAlly = {
      abilityId, abilityName: ability.name, targetCol, targetRow,
      hitChance: 100, whyLabel: 'WHY 100% HIT',
      totalDamage: 0, baseDamage: 0, shatterBonus: 0,
      damageLabel: ability.heals ? `+${ability.heals} HP` : '+25% COVER',
      modifierText: targetUnit ? `Target ${targetUnit.name}` : 'Self Ward',
      counterText: 'COUNTER: NONE', isLethal: false,
      wallsToBake: 0, sealsGate: false,
      splashTargets: [], ventShove: null, targetUnit,
    };
    fcAlly.planText = buildPlainEnglishPlanText(fcAlly);
    fcAlly.alsoHitsText = '';
    return fcAlly;
  }

  const hitInfo = computeHitChanceBreakdown(state, attacker, targetUnit, ability, helpers);
  const dmgInfo = helpers.computeShatterBreakdown(attacker, targetUnit, ability, state.campaign);
  const shoveOutcome = helpers.computeCrucibleShoveOutcome && targetUnit
    ? helpers.computeCrucibleShoveOutcome(state, attacker, targetUnit, ability)
    : { pushed: false, bonusDamage: 0, label: '' };
  const totalDamage = dmgInfo.totalDamage + (shoveOutcome.bonusDamage || 0);
  const isLethal = Boolean(targetUnit && targetUnit.hp <= totalDamage);
  const fcAttack = {
    abilityId, abilityName: ability.name, targetCol, targetRow,
    hitChance: hitInfo.hitChance, whyLabel: `WHY ${hitInfo.hitChance}% HIT`,
    totalDamage, baseDamage: dmgInfo.baseDamage, shatterBonus: dmgInfo.shatterBonus,
    shoveOutcome,
    damageLabel: shoveOutcome.bonusDamage > 0 ? `${totalDamage} DMG (${shoveOutcome.label})` : dmgInfo.label,
    modifierText: hitInfo.modifierText,
    counterText: estimateCounterRisk(targetUnit, attacker, isLethal), isLethal,
    wallsToBake: 0, sealsGate: false,
    dominantPenalty: hitInfo.dominantPenalty,
    splashTargets: [], ventShove: null, targetUnit,
  };
  fcAttack.planText = buildPlainEnglishPlanText(fcAttack);
  fcAttack.alsoHitsText = buildAlsoHitsText(fcAttack);
  return fcAttack;
}

export function computeHitChanceBreakdown(state, attacker, defender, ability, helpers) {
  const base = ability.baseHit || 85;
  if (!defender) {
    return { hitChance: 95, modifierText: `${base} base +10 open`, dominantPenalty: 'Open Tile' };
  }
  const elev = helpers.evaluateElevationModifier
    ? helpers.evaluateElevationModifier(state.board, attacker, defender)
    : { hitDelta: 0, label: '' };
  const flank = helpers.computeFlankBonus(state.units, attacker, defender, state.campaign);
  const cover = helpers.evaluateDirectionalCover(state.board, attacker, defender, state.campaign);
  const clayedBonus = defender.clayed ? 10 : 0;
  const evadePenalty = defender.evade || 10;
  const hitChance = Math.max(15, Math.min(98, base + elev.hitDelta + flank + clayedBonus - cover.coverBonus - evadePenalty));

  const parts = [`${base} base`];
  if (elev.label) parts.push(elev.label);
  if (flank > 0) parts.push(`+${flank} Flank`);
  if (clayedBonus > 0) parts.push(`+${clayedBonus} Clayed`);
  if (cover.coverBonus > 0) parts.push(`-${cover.coverBonus} Cover`);
  if (evadePenalty > 0) parts.push(`-${evadePenalty} Evade`);

  const dominantPenalty = cover.coverBonus > 0 ? cover.reason : `Evasion -${Math.max(10, evadePenalty)}%`;
  return { hitChance, modifierText: parts.join(' '), dominantPenalty };
}

export function buildPlainEnglishPlanText(forecast) {
  if (!forecast) return 'PLAN: Select a target tile to inspect the outcome.';
  if (forecast.abilityId === 'kiln_jet') {
    if (forecast.targetUnit && forecast.splashTargets?.length > 0 && forecast.ventShove) {
      const wallTxt = forecast.wallsToBake > 0 ? `bakes ${forecast.wallsToBake} Walls, ` : '';
      const sp = forecast.splashTargets[0];
      const spShort = sp.unit.name.split('-')[0];
      const vsShort = forecast.ventShove.unit.name.split('-')[1] || forecast.ventShove.unit.name;
      return `PLAN: Slip Coat plus Kiln Jet ${wallTxt}shatters ${forecast.targetUnit.name} ${forecast.isLethal ? 'LETHAL' : forecast.totalDamage}, chains ${sp.damage} to ${spShort}, shoves ${vsShort} into Vent.`;
    }
    const parts = [];
    if (forecast.wallsToBake > 0) parts.push(`bakes ${forecast.wallsToBake} Wall${forecast.wallsToBake > 1 ? 's' : ''}`);
    if (forecast.sealsGate) parts.push('seals East Gate');
    if (forecast.targetUnit) {
      const shatterTxt = forecast.shatterBonus > 0 ? 'and triggers Shatter ' : '';
      parts.push(`${shatterTxt}for ${forecast.totalDamage}${forecast.isLethal ? ' LETHAL' : ' DMG'}`);
    }
    return `PLAN: Kiln Jet ${parts.join(' ') || 'scorches the kiln line'}.`;
  }
  if (forecast.shoveOutcome && forecast.shoveOutcome.pushed && forecast.targetUnit) {
    const hazard = forecast.shoveOutcome.intoFissure ? 'into the Molten Fissure ' : '';
    return `PLAN: Crucible Shove knocks ${forecast.targetUnit.name} off the ledge ${hazard}for ${forecast.totalDamage}${forecast.isLethal ? ' LETHAL' : ' DMG'}.`;
  }
  if (forecast.abilityId === 'slip_cast') {
    return `PLAN: Wet Slip coats the tile in clay and slows targets for ${forecast.totalDamage} DMG.`;
  }
  if (!forecast.targetUnit) {
    return `PLAN: ${forecast.abilityName} applies ${forecast.damageLabel}.`;
  }
  return `PLAN: ${forecast.abilityName} strikes ${forecast.targetUnit.name} for ${forecast.totalDamage}${forecast.isLethal ? ' LETHAL' : ' DMG'}.`;
}

export function buildAlsoHitsText(forecast) {
  if (!forecast) return '';
  const items = [];
  for (const sp of forecast.splashTargets || []) {
    items.push(`${sp.unit.name} (-${sp.damage} Shatter)`);
  }
  if (forecast.ventShove) {
    const vsShort = forecast.ventShove.unit.name.split('-')[1] || forecast.ventShove.unit.name;
    items.push(`${vsShort} (-${forecast.ventShove.damage} Vent)`);
  }
  if (forecast.wallsToBake > 0) {
    items.push(`${forecast.wallsToBake} Wall${forecast.wallsToBake > 1 ? 's' : ''} Baked`);
  }
  if (forecast.shoveOutcome && forecast.shoveOutcome.pushed && forecast.shoveOutcome.bonusDamage > 0 && forecast.targetUnit) {
    items.push(`Drops ${forecast.targetUnit.name} off ledge into Fissure (-${forecast.shoveOutcome.bonusDamage} Fall)`);
  }
  return items.join(' · ');
}

export function summarizeJetConsequences(state, attacker, jetLine) {
  let wallsToBake = 0;
  let sealsGate = false;
  let primaryTarget = null;
  for (const step of jetLine) {
    const tile = state.board.tiles[step.row]?.[step.col];
    const occ = state.units.find((u) => u.hp > 0 && u.col === step.col && u.row === step.row);
    if (!occ && tile && tile.terrain === 'clay') {
      wallsToBake += 1;
      if (tile.gateId) sealsGate = true;
    } else if (occ && occ.faction !== attacker.faction && !primaryTarget) {
      primaryTarget = occ;
    }
  }
  return { wallsToBake, sealsGate, primaryTarget };
}

export function estimateCounterRisk(defender, attacker, isLethal) {
  if (isLethal) return 'COUNTER: NONE (LETHAL)';
  if (!defender || defender.faction === attacker.faction) return 'COUNTER: NONE';
  const dist = Math.abs(defender.col - attacker.col) + Math.abs(defender.row - attacker.row);
  if (dist <= 1) return `COUNTER: ${Math.max(4, Math.floor((defender.atk || 6) * 0.6))} DMG`;
  return 'COUNTER: NONE';
}
