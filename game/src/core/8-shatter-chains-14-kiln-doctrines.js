export function getEightShatterChainProfiles() {
  return [
    { id: 'glaze_shatter', name: 'Glaze Shatter Cascade', bonusDmg: 6, splashDmg: 14, triggersWallBake: true },
    { id: 'crucible_ledge_drop', name: 'Crucible Ledge Drop', bonusDmg: 12, splashDmg: 0, triggersFissureFall: true },
    { id: 'kiln_wall_trap', name: 'Kiln Wall Trap', bonusDmg: 8, splashDmg: 10, pinsAgainstCeladon: true },
    { id: 'vent_flash_detonation', name: 'Vent Flash Detonation', bonusDmg: 6, splashDmg: 12, shovesIntoVent: true },
    { id: 'slip_pin_ambush', name: 'Slip Pin Ambush', bonusDmg: 5, splashDmg: 9, stripsEvade: true },
    { id: 'celadon_ricochet', name: 'Celadon Ricochet', bonusDmg: 7, splashDmg: 11, bouncesOffWall: true },
    { id: 'ash_blind_flank', name: 'Ash Blind Flank', bonusDmg: 6, splashDmg: 8, grantsFlankBonus: true },
    { id: 'molten_surge_cascade', name: 'Molten Surge Cascade', bonusDmg: 9, splashDmg: 15, ignitesFissure: true },
  ];
}

export function computeShatterBreakdown(attacker, defender, ability, campaign) {
  const baseDamage = ability && ability.baseDamage ? ability.baseDamage : 0;
  if (baseDamage <= 0) {
    return { baseDamage: 0, shatterBonus: 0, totalDamage: 0, isShatter: false, label: '0 DMG' };
  }
  const hasClay = Boolean(defender && defender.clayed);
  const doctrineBonus = campaign && campaign.shatterBonus ? campaign.shatterBonus : 0;
  const rawShatter = hasClay ? (ability.shatterBonus || 6) + doctrineBonus : 0;
  const totalDamage = baseDamage + rawShatter;
  const label = rawShatter > 0 ? `${totalDamage} DMG (${baseDamage}+${rawShatter} SHATTER)` : `${totalDamage} DMG`;
  return { baseDamage, shatterBonus: rawShatter, totalDamage, isShatter: rawShatter > 0, label };
}

export function findShatterChainTargets(state, attacker, primaryTarget, ability) {
  if (!primaryTarget || !primaryTarget.clayed || !ability || !ability.vitrifies) {
    return { splashTargets: [], ventShove: null };
  }
  const doctrineBonus = state.campaign && state.campaign.shatterBonus ? state.campaign.shatterBonus : 0;
  const splashDmg = 8 + (ability.shatterBonus || 6) + doctrineBonus;
  const splashTargets = [];
  for (const unit of state.units) {
    if (unit.hp <= 0 || unit.id === primaryTarget.id || unit.faction === attacker.faction) continue;
    const dist = Math.abs(unit.col - primaryTarget.col) + Math.abs(unit.row - primaryTarget.row);
    const tile = state.board.tiles[unit.row]?.[unit.col];
    if (dist === 1 && unit.clayed && tile && tile.terrain === 'clay') {
      splashTargets.push({ unit, damage: splashDmg, label: `-${splashDmg} SHATTER CHAIN` });
    }
  }
  let ventShove = null;
  const anchors = [primaryTarget, ...splashTargets.map((s) => s.unit)];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const unit of state.units) {
    if (unit.hp <= 0 || unit.faction === attacker.faction) continue;
    if (unit.id === primaryTarget.id || splashTargets.some((s) => s.unit.id === unit.id)) continue;
    if (!anchors.some((a) => Math.abs(a.col - unit.col) + Math.abs(a.row - unit.row) <= 2)) continue;
    for (const [dc, dr] of dirs) {
      const vc = unit.col + dc;
      const vr = unit.row + dr;
      const vTile = state.board.tiles[vr]?.[vc];
      const occ = state.units.some((u) => u.hp > 0 && u.col === vc && u.row === vr);
      if (!occ && vTile && (vTile.terrain === 'kiln' || vTile.terrain === 'fissure')) {
        ventShove = { unit, destCol: vc, destRow: vr, damage: 6, label: 'SHOVE INTO VENT -6' };
        break;
      }
    }
    if (ventShove) break;
  }
  return { splashTargets, ventShove };
}

export function computeCrucibleShoveOutcome(state, attacker, defender, ability) {
  if (!ability || !ability.shoves || !attacker || !defender) return { pushed: false, bonusDamage: 0, label: '' };
  const dx = defender.col - attacker.col;
  const dy = defender.row - attacker.row;
  const dc = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
  const dr = dc === 0 ? Math.sign(dy) : 0;
  const destCol = defender.col + dc;
  const destRow = defender.row + dr;
  const destTile = state.board.tiles[destRow]?.[destCol];
  if (!destTile || destTile.terrain === 'celadon' || destTile.sealed) return { pushed: false, bonusDamage: 0, label: '' };
  if (state.units.some((u) => u.hp > 0 && u.col === destCol && u.row === destRow)) return { pushed: false, bonusDamage: 0, label: '' };
  const fromElev = state.board.tiles[defender.row]?.[defender.col]?.elevation || 0;
  const elevDrop = Math.max(0, fromElev - (destTile.elevation || 0));
  const intoFissure = destTile.terrain === 'fissure';
  const intoVent = destTile.terrain === 'kiln';
  const bonusDamage = (elevDrop > 0 ? 6 : 0) + (intoFissure || intoVent ? 6 : 0);
  const label = intoFissure ? 'LEDGE FALL' : elevDrop > 0 ? 'DROP SHOCK' : 'SHOVE';
  return { pushed: true, destCol, destRow, elevDrop, intoFissure, intoVent, bonusDamage, label };
}

function applyDirectComboHit(state, target, amount, tone) {
  if (!target || amount <= 0) return { defeated: false, remainingHp: 0 };
  target.hp = Math.max(0, target.hp - amount);
  target.hitFlashTimer = 0.28;
  target.squashTimer = 0.25;
  if (!state.floaters) state.floaters = [];
  state.floaters.push({ col: target.col, row: target.row, text: `-${amount}`, tone: amount >= 14 ? 'shatter' : tone, life: 1.1 });
  return { defeated: target.hp <= 0, remainingHp: target.hp };
}

export function resolveShatterCombo(state, attacker, defender, ability, onJuice) {
  const breakdown = computeShatterBreakdown(attacker, defender, ability, state.campaign);
  const shove = computeCrucibleShoveOutcome(state, attacker, defender, ability);
  const result = applyDirectComboHit(state, defender, breakdown.totalDamage + shove.bonusDamage, breakdown.isShatter ? 'shatter' : 'damage');
  if (breakdown.isShatter) {
    defender.clayed = false;
    state.stats.shatters = (state.stats.shatters || 0) + 1;
    spawnShatterShards(state, defender.col, defender.row);
    if (onJuice) onJuice(state, defender, 1.0, `SHATTER +${breakdown.shatterBonus}`, 'shatter');
  }
  if (shove.pushed && defender.hp > 0) {
    defender.col = shove.destCol;
    defender.row = shove.destRow;
    if (shove.bonusDamage > 0 && onJuice) onJuice(state, defender, 1.1, `FISSURE FALL -${shove.bonusDamage}`, 'shatter');
  }
  const chains = findShatterChainTargets(state, attacker, defender, ability);
  for (const splash of chains.splashTargets) {
    applyDirectComboHit(state, splash.unit, splash.damage, 'shatter');
    splash.unit.clayed = false;
    state.stats.shatters = (state.stats.shatters || 0) + 1;
    spawnShatterShards(state, splash.unit.col, splash.unit.row);
    if (onJuice) onJuice(state, splash.unit, 0.85, `SHATTER -${splash.damage}`, 'shatter');
  }
  if (chains.ventShove) {
    const vs = chains.ventShove;
    vs.unit.col = vs.destCol;
    vs.unit.row = vs.destRow;
    applyDirectComboHit(state, vs.unit, vs.damage, 'shatter');
    if (onJuice) onJuice(state, vs.unit, 0.75, 'VENT -6', 'shatter');
  }
  return { ...breakdown, shoveBonus: shove.bonusDamage, defeated: result.defeated, remainingHp: result.remainingHp };
}

export function spawnShatterShards(state, col, row) {
  if (!state.decals) state.decals = [];
  state.decals.push({ col, row, kind: 'ceramic_shards', seed: ((col + 11) * 83492791) ^ ((row + 5) * 2971215073) });
}

export function getFourteenKilnDoctrines() {
  return [
    { id: 'seal_east_gate', title: 'SEAL EAST GATE', gainLabel: '+2 Cover', costLabel: '-1 Flank' },
    { id: 'overcharge_bellows', title: 'OVERCHARGE BELLOWS', gainLabel: '+4 Shatter', costLabel: '-2 Max HP' },
    { id: 'glazed_paving', title: 'GLAZED PAVING', gainLabel: '+1 Move', costLabel: '-15% Evade' },
    { id: 'seal_west_sluice', title: 'SEAL WEST SLUICE', gainLabel: '+20% Ward', costLabel: '-1 Speed' },
    { id: 'foundry_lockdown', title: 'FOUNDRY LOCKDOWN', gainLabel: '+25% Cover', costLabel: '-1 Move' },
    { id: 'slip_reservoir', title: 'SLIP RESERVOIR', gainLabel: '+2 Clay Range', costLabel: '-2 Atk' },
    { id: 'high_terrace_optics', title: 'HIGH TERRACE OPTICS', gainLabel: '+15% High Hit', costLabel: '-10% Low Def' },
    { id: 'crucible_leverage', title: 'CRUCIBLE LEVERAGE', gainLabel: '+5 Shove DMG', costLabel: '-2 Max HP' },
    { id: 'annealed_armor', title: 'ANNEALED ARMOR', gainLabel: '+4 Max HP', costLabel: '-1 Move' },
    { id: 'rapid_draft_cadence', title: 'RAPID DRAFT CADENCE', gainLabel: '+2 Speed', costLabel: '-10% Cover' },
    { id: 'vitrified_shrapnel', title: 'VITRIFIED SHRAPNEL', gainLabel: '+6 Splash', costLabel: '-15% Evade' },
    { id: 'soot_screen_curtain', title: 'SOOT SCREEN CURTAIN', gainLabel: '+20% Evade', costLabel: '-1 Range' },
    { id: 'flank_kiln_oath', title: 'FLANK KILN OATH', gainLabel: '+15% Flank', costLabel: '-2 Cover' },
    { id: 'vitreous_haste', title: 'VITREOUS HASTE', gainLabel: '+1 Move', costLabel: '-3 Max HP' },
  ];
}

export function getDoctrineChoices() {
  return [
    {
      id: 'seal_east_gate', title: 'SEAL EAST GATE', gainLabel: '+2 Cover', costLabel: '-1 Flank',
      icons: ['tile-celadon.webp', 'unit-glaze-warden.webp'],
      apply(campaign) { campaign.coverBonus += 2; campaign.flankPenalty += 1; if (!campaign.sealedGates) campaign.sealedGates = {}; campaign.sealedGates.east = true; },
    },
    {
      id: 'overcharge_bellows', title: 'OVERCHARGE BELLOWS', gainLabel: '+4 Shatter', costLabel: '-2 Max HP',
      icons: ['tile-kiln.webp', 'unit-kiln-stoker.webp'],
      apply(campaign) { campaign.shatterBonus += 4; campaign.hpPenalty += 2; },
    },
    {
      id: 'glazed_paving', title: 'GLAZED PAVING', gainLabel: '+1 Move', costLabel: '-15% Evade',
      icons: ['tile-clay.webp', 'unit-slip-caster.webp'],
      apply(campaign) { campaign.moveBonus += 1; campaign.evadePenalty += 15; },
    },
  ];
}

export function applyDoctrineChoice(campaign, doctrineId, doctrineLookup) {
  const fromLookup = typeof doctrineLookup === 'function' ? doctrineLookup(doctrineId) : null;
  const picked = fromLookup || getDoctrineChoices().find((d) => d.id === doctrineId);
  if (!picked || !campaign) return null;
  if (typeof picked.applyDoctrineModifiers === 'function') picked.applyDoctrineModifiers(campaign);
  else if (typeof picked.apply === 'function') picked.apply(campaign);
  if (!campaign.chosenDoctrines) campaign.chosenDoctrines = [];
  if (!campaign.chosenDoctrines.includes(doctrineId)) campaign.chosenDoctrines.push(doctrineId);
  return picked;
}

export function applyCampaignModifiersToUnit(unit, campaign) {
  if (!unit || unit.faction !== 'guild' || !campaign) return;
  unit.moveBonus = campaign.moveBonus || 0;
  if (campaign.hpPenalty) { unit.maxHp = Math.max(8, unit.maxHp - campaign.hpPenalty); unit.hp = Math.min(unit.hp, unit.maxHp); }
  if (campaign.evadePenalty) unit.evade = Math.max(0, Math.min(60, (unit.evade || 10) - campaign.evadePenalty));
  if (campaign.atkBonus) unit.atk = Math.max(3, (unit.atk || 8) + campaign.atkBonus);
  if (campaign.speedBonus) unit.speed = Math.max(2, (unit.speed || 6) + campaign.speedBonus);
}

export function computeDoctrineCombatBonuses(campaign) {
  if (!campaign) return { coverHitReduction: 0, flankHitPenalty: 0, shatterDamageBonus: 0, moveBonus: 0 };
  return { coverHitReduction: (campaign.coverBonus || 0) * 10, flankHitPenalty: (campaign.flankPenalty || 0) * 5, shatterDamageBonus: campaign.shatterBonus || 0, moveBonus: campaign.moveBonus || 0 };
}

export function formatDoctrineTradeoffSummary(campaign) {
  const picked = campaign?.chosenDoctrines || [];
  if (picked.length === 0) return 'No active kiln doctrines.';
  const catalog = getFourteenKilnDoctrines();
  return picked.map((id) => { const doc = catalog.find((c) => c.id === id); return doc ? `${doc.title} (${doc.gainLabel}, ${doc.costLabel})` : id; }).join(' · ');
}
