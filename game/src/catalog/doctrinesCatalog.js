/**
 * Persistent Kiln & Gate Doctrines Catalog (14 Strategic Tradeoff Cards).
 * Each doctrine pairs a clear GAIN against a clear COST, locks campaign gate
 * seals or tactical modifiers, and exposes applyDoctrineModifiers hooks.
 */

export function computeDoctrineStackAudit(campaign) {
  const picked = campaign?.chosenDoctrines || [];
  return {
    activeCount: picked.length,
    sealedEast: Boolean(campaign?.sealedGates?.east),
    sealedWest: Boolean(campaign?.sealedGates?.west),
    sealedFoundry: Boolean(campaign?.sealedGates?.foundry),
    coverBonus: campaign?.coverBonus || 0,
    shatterBonus: campaign?.shatterBonus || 0,
    moveBonus: campaign?.moveBonus || 0,
    hpPenalty: campaign?.hpPenalty || 0,
    evadePenalty: campaign?.evadePenalty || 0,
  };
}

function recordDoctrineNote(modifiers, note) {
  if (!Array.isArray(modifiers.activeNotes)) modifiers.activeNotes = [];
  if (!modifiers.activeNotes.includes(note)) modifiers.activeNotes.push(note);
}

export const doctrine01SealEastGate = {
  id: 'seal_east_gate',
  title: 'SEAL EAST GATE',
  gateScope: 'east',
  sectorBand: [1, 24],
  icons: ['tile-celadon.webp', 'unit-glaze-warden.webp'],
  gainLabel: '+2 Cover',
  costLabel: '-1 Flank',
  narrativeNote: 'Master masons vitrify the Eastern Postern shut across every remaining sector.',
  detail: 'Permanent Celadon masonry blocks eastern raider rushes and strengthens forward walls.',
  tags: ['gate_seal', 'cover', 'defense', 'east_flank'],
  biomeSynergies: {
    terrace: 'Converts Sector 1-8 East Gate tiles into solid Celadon bastions.',
    crucible_vaults: 'Forces Vault flankers into central Wet Clay funnels.',
    grand_kiln: 'Blocks Eastern Throne reinforcements in Sector 24.',
  },
  tradeoffMatrix: { coverTierDelta: 2, flankHitDelta: -5, eastGateBlocked: true, survivalRiskNote: 'Rely on frontal Kiln Jets rather than wide eastern flanks.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.coverBonus = (modifiers.coverBonus || 0) + 2;
    modifiers.flankPenalty = (modifiers.flankPenalty || 0) + 1;
    if (!modifiers.sealedGates) modifiers.sealedGates = {};
    modifiers.sealedGates.east = true;
    recordDoctrineNote(modifiers, 'East Gate vitrified: +2 Cover, -1 Flank accuracy');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    const projectedCover = (campaign?.coverBonus || 0) + 2;
    const projectedFlankPenalty = (campaign?.flankPenalty || 0) + 1;
    return {
      doctrineId: 'seal_east_gate',
      sectorNumber: sectorNumber || campaign?.sector || 1,
      projectedCoverBonus: projectedCover,
      projectedFlankPenalty,
      riskTier: 'fortified_anchor',
      recommendedWith: ['glaze_warden', 'celadon_bastion', 'kiln_mender'],
      summary: `East Gate seals permanently across future sectors (+2 Cover, -${projectedFlankPenalty * 5}% Flank Hit).`,
    };
  },
};
doctrine01SealEastGate.apply = doctrine01SealEastGate.applyDoctrineModifiers;

export const doctrine02OverchargeBellows = {
  id: 'overcharge_bellows',
  title: 'OVERCHARGE BELLOWS',
  gateScope: 'foundry',
  sectorBand: [1, 24],
  icons: ['tile-kiln.webp', 'unit-kiln-stoker.webp'],
  gainLabel: '+4 Shatter',
  costLabel: '-2 Max HP',
  narrativeNote: 'Open furnace dampers flood every nozzle with white-hot draft at the cost of thinner glaze armor.',
  detail: 'Boosts all Shatter combo bonus damage by +4 across the campaign while lowering Guild Max HP by 2.',
  tags: ['shatter', 'offense', 'thermal', 'risk_reward'],
  biomeSynergies: {
    terrace: 'Lets Kiln-Stoker one-shot Clayed Torch-Skirmishers in Turn 1.',
    crucible_vaults: 'Cracks 30-HP Crucible Guards in two chained bursts.',
    grand_kiln: 'Essential DPS spike for Sector 23 Twin Wardens.',
  },
  tradeoffMatrix: { shatterDelta: 4, maxHpDelta: -2, survivalRiskNote: 'Keep Kiln-Mender behind Celadon walls against Char-Crossbows.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.shatterBonus = (modifiers.shatterBonus || 0) + 4;
    modifiers.hpPenalty = (modifiers.hpPenalty || 0) + 2;
    recordDoctrineNote(modifiers, 'Overcharge Bellows: +4 Shatter DMG, -2 Max HP');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'overcharge_bellows',
      sectorNumber: sectorNumber || campaign?.sector || 1,
      projectedShatterBonus: (campaign?.shatterBonus || 0) + 4,
      projectedHpPenalty: (campaign?.hpPenalty || 0) + 2,
      riskTier: 'glass_cannon',
      recommendedWith: ['kiln_stoker', 'slip_caster', 'ember_vitrifier'],
      summary: 'High-heat combo amplification (+4 Shatter) trading 2 Max HP per unit.',
    };
  },
};
doctrine02OverchargeBellows.apply = doctrine02OverchargeBellows.applyDoctrineModifiers;

export const doctrine03GlazedPaving = {
  id: 'glazed_paving',
  title: 'GLAZED PAVING',
  gateScope: 'courtyard',
  sectorBand: [1, 24],
  icons: ['tile-clay.webp', 'unit-slip-caster.webp'],
  gainLabel: '+1 Move',
  costLabel: '-15% Evade',
  narrativeNote: 'Pouring mirror-smooth porcelain across entry lanes speeds boots while eliminating rough footing.',
  detail: 'Grants +1 Move to every Guild unit while reducing baseline evasion by 15%.',
  tags: ['mobility', 'tempo', 'aggro'],
  biomeSynergies: {
    terrace: 'Reaches Parapet Ridge L2 heights on Turn 1.',
    crucible_vaults: 'Crosses Split Islands before bridge guards lock the span.',
    grand_kiln: 'Outruns Slag Matriarch mortar shells.',
  },
  tradeoffMatrix: { moveDelta: 1, evadeDelta: -15, survivalRiskNote: 'Use Celadon walls for cover instead of relying on raw dodge.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.moveBonus = (modifiers.moveBonus || 0) + 1;
    modifiers.evadePenalty = (modifiers.evadePenalty || 0) + 15;
    recordDoctrineNote(modifiers, 'Glazed Paving: +1 Move, -15% Evade');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'glazed_paving',
      sectorNumber: sectorNumber || campaign?.sector || 1,
      projectedMoveBonus: (campaign?.moveBonus || 0) + 1,
      projectedEvadePenalty: (campaign?.evadePenalty || 0) + 15,
      riskTier: 'tempo_aggressive',
      recommendedWith: ['pike_turner', 'glaze_warden', 'crucible_halberd'],
      summary: 'Adds +1 tile stride to all Guild fighters at -15% Evade.',
    };
  },
};
doctrine03GlazedPaving.apply = doctrine03GlazedPaving.applyDoctrineModifiers;

export const doctrine04SealWestSluice = {
  id: 'seal_west_sluice',
  title: 'SEAL WEST SLUICE',
  gateScope: 'west',
  sectorBand: [2, 24],
  icons: ['tile-celadon.webp', 'unit-kiln-mender.webp'],
  gainLabel: '+20% Ward',
  costLabel: '-1 Speed',
  narrativeNote: 'Dry-sealing the western floodgate fortifies Guild wards while slowing heavy armor turn cadence.',
  detail: 'Seals West Gate permanently, empowers Glaze Guard wards, and reduces speed priority by 1.',
  tags: ['gate_seal', 'ward', 'west_flank'],
  biomeSynergies: {
    terrace: 'Locks Wet Clay Funnel rear spawns.',
    crucible_vaults: 'Stops Fissure Vault rear flankers.',
    grand_kiln: 'Seals Sector 23 & 24 West Postern.',
  },
  tradeoffMatrix: { wardBonusPct: 20, speedDelta: -1, westGateBlocked: true, survivalRiskNote: 'Raiders may act slightly earlier in turn order.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.wardBonus = (modifiers.wardBonus || 0) + 20;
    modifiers.speedBonus = (modifiers.speedBonus || 0) - 1;
    if (!modifiers.sealedGates) modifiers.sealedGates = {};
    modifiers.sealedGates.west = true;
    recordDoctrineNote(modifiers, 'West Sluice sealed: +20% Ward strength, -1 Speed');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'seal_west_sluice',
      sectorNumber: sectorNumber || campaign?.sector || 4,
      projectedWardBonus: (campaign?.wardBonus || 0) + 20,
      riskTier: 'bastion_sustain',
      recommendedWith: ['kiln_mender', 'glaze_warden', 'hearth_restorer'],
      summary: 'Seals West Sluice permanently and strengthens protective wards.',
    };
  },
};
doctrine04SealWestSluice.apply = doctrine04SealWestSluice.applyDoctrineModifiers;

export const doctrine05FoundryLockdown = {
  id: 'foundry_lockdown',
  title: 'FOUNDRY LOCKDOWN',
  gateScope: 'foundry',
  sectorBand: [4, 24],
  icons: ['tile-celadon.webp', 'unit-glaze-warden.webp'],
  gainLabel: '+25% Cover',
  costLabel: '-1 Move',
  narrativeNote: 'Drop the overhead foundry iron portcullis and fight behind impenetrable ceramic breastworks.',
  detail: 'Seals Foundry Chimney Arches and adds +1 Cover tier while trimming 1 point of move if stacked carefully.',
  tags: ['gate_seal', 'cover', 'fortress'],
  biomeSynergies: {
    terrace: 'Blocks Twin Chimneys & Soot Lock overhead sapper drops.',
    crucible_vaults: 'Locks South Weir & Upper Flue reinforcement doors.',
    grand_kiln: 'Locks Crown Arch in Sector 24.',
  },
  tradeoffMatrix: { coverTierDelta: 2, moveDelta: -1, foundryGateBlocked: true, survivalRiskNote: 'Pair with Glazed Paving to stay at 3+ Move.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.coverBonus = (modifiers.coverBonus || 0) + 2;
    modifiers.moveBonus = Math.max(-1, (modifiers.moveBonus || 0) - 1);
    if (!modifiers.sealedGates) modifiers.sealedGates = {};
    modifiers.sealedGates.foundry = true;
    recordDoctrineNote(modifiers, 'Foundry Lockdown: Arch sealed +2 Cover, -1 Move');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'foundry_lockdown',
      sectorNumber: sectorNumber || campaign?.sector || 4,
      projectedCoverBonus: (campaign?.coverBonus || 0) + 2,
      riskTier: 'siege_anchor',
      recommendedWith: ['celadon_bastion', 'shard_slinger'],
      summary: 'Locks overhead Foundry Arches across all sectors.',
    };
  },
};
doctrine05FoundryLockdown.apply = doctrine05FoundryLockdown.applyDoctrineModifiers;

export const doctrine06SlipReservoir = {
  id: 'slip_reservoir',
  title: 'SLIP RESERVOIR',
  gateScope: 'sluice',
  sectorBand: [3, 24],
  icons: ['tile-clay.webp', 'unit-slip-caster.webp'],
  gainLabel: '+2 Clay Range',
  costLabel: '-2 Atk',
  narrativeNote: 'Pressurized cistern pipes extend Slip-Cast reach across entire arenas at the expense of raw strike force.',
  detail: 'Expands clay-coating accuracy and splash range while tempering raw weapon ATK by 2.',
  tags: ['clay_setup', 'range', 'control'],
  biomeSynergies: {
    terrace: 'Coats distant Cinder-Marksmen on L2 ridges.',
    crucible_vaults: 'Sets up multi-island Glaze Shatters.',
    grand_kiln: 'Controls Shard-Reavers before contact.',
  },
  tradeoffMatrix: { clayRangeDelta: 2, atkDelta: -2, survivalRiskNote: 'Relies on Shatter combo bursts rather than raw melee swings.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.clayRangeBonus = (modifiers.clayRangeBonus || 0) + 2;
    modifiers.atkBonus = (modifiers.atkBonus || 0) - 2;
    recordDoctrineNote(modifiers, 'Slip Reservoir: +2 Clay Range, -2 Base ATK');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'slip_reservoir',
      sectorNumber: sectorNumber || campaign?.sector || 5,
      projectedClayRange: (campaign?.clayRangeBonus || 0) + 2,
      riskTier: 'combo_control',
      recommendedWith: ['slip_caster', 'terracotta_weave', 'kiln_stoker'],
      summary: 'Extends clay setup reach to dominate Shatter combos.',
    };
  },
};
doctrine06SlipReservoir.apply = doctrine06SlipReservoir.applyDoctrineModifiers;

export const doctrine07HighTerraceOptics = {
  id: 'high_terrace_optics',
  title: 'HIGH TERRACE OPTICS',
  gateScope: 'parapet',
  sectorBand: [3, 24],
  icons: ['tile-slate.webp', 'unit-shard-slinger.webp'],
  gainLabel: '+15% High Hit',
  costLabel: '-10% Low Def',
  narrativeNote: 'Calibrated porcelain rangefinders turn L1/L2 ridges into surgical firing batteries.',
  detail: 'Adds +15% elevated hit accuracy while leaving low-ground units 10% more exposed.',
  tags: ['elevation', 'ranged', 'accuracy'],
  biomeSynergies: {
    terrace: 'Turns Parapet Ridge and Glaze Steps into one-turn snipes.',
    crucible_vaults: 'Out-duels Char-Crossbow sniper towers.',
    grand_kiln: 'Dominates Glaze Bridge and Kiln Spire heights.',
  },
  tradeoffMatrix: { highHitDelta: 15, evadeDelta: -10, survivalRiskNote: 'Avoid ending turns at elevation 0 without Celadon cover.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.highHitBonus = (modifiers.highHitBonus || 0) + 15;
    modifiers.evadePenalty = (modifiers.evadePenalty || 0) + 10;
    recordDoctrineNote(modifiers, 'High Terrace Optics: +15% Elevated Hit, -10% Evade');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'high_terrace_optics',
      sectorNumber: sectorNumber || campaign?.sector || 7,
      projectedHighHit: (campaign?.highHitBonus || 0) + 15,
      riskTier: 'high_ground_precision',
      recommendedWith: ['shard_slinger', 'prism_crossbow'],
      summary: 'Virtually guarantees elevated hits from L1/L2 ridges.',
    };
  },
};
doctrine07HighTerraceOptics.apply = doctrine07HighTerraceOptics.applyDoctrineModifiers;

export const doctrine08CrucibleLeverage = {
  id: 'crucible_leverage',
  title: 'CRUCIBLE LEVERAGE',
  gateScope: 'chasm',
  sectorBand: [5, 24],
  icons: ['tile-kiln.webp', 'unit-pike-turner.webp'],
  gainLabel: '+5 Shove DMG',
  costLabel: '-2 Max HP',
  narrativeNote: 'Weighted iron counter-pikes hurl armored foes violently into walls and chasms.',
  detail: 'Increases knockback and drop collision impact damage while shedding heavy chest plating.',
  tags: ['shove', 'ledge_drop', 'displacement'],
  biomeSynergies: {
    terrace: 'Shatters guards pinned against Parapet Ridge masonry.',
    crucible_vaults: 'Turns Split Islands & Fissure Vault into instant drops.',
    grand_kiln: 'Clears Glaze Bridge viaducts in single strikes.',
  },
  tradeoffMatrix: { shoveDmgDelta: 5, maxHpDelta: -2, survivalRiskNote: 'Keep Glaze Guard active on Pike-Turner.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.shoveBonus = (modifiers.shoveBonus || 0) + 5;
    modifiers.hpPenalty = (modifiers.hpPenalty || 0) + 2;
    recordDoctrineNote(modifiers, 'Crucible Leverage: +5 Shove DMG, -2 Max HP');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'crucible_leverage',
      sectorNumber: sectorNumber || campaign?.sector || 9,
      projectedShoveBonus: (campaign?.shoveBonus || 0) + 5,
      riskTier: 'positional_brawler',
      recommendedWith: ['pike_turner', 'crucible_halberd'],
      summary: 'Turns every shove into a lethal wall slam or fissure execution.',
    };
  },
};
doctrine08CrucibleLeverage.apply = doctrine08CrucibleLeverage.applyDoctrineModifiers;

export const doctrine09AnnealedArmor = {
  id: 'annealed_armor',
  title: 'ANNEALED ARMOR',
  gateScope: 'vanguard',
  sectorBand: [5, 24],
  icons: ['tile-celadon.webp', 'unit-glaze-warden.webp'],
  gainLabel: '+4 Max HP',
  costLabel: '-1 Move',
  narrativeNote: 'Double-fired porcelain plates shrug off boss slams at the price of heavier stride.',
  detail: 'Adds +4 effective Max HP across the Guild squad while lowering move bonus by 1.',
  tags: ['tank', 'survivability', 'boss_counter'],
  biomeSynergies: {
    terrace: 'Stabilizes Soot-Overseer Phase 2 surges.',
    crucible_vaults: 'Survives Molten Colossus Crucible Slams.',
    grand_kiln: 'Buffers Sector 24 Warden overdrive.',
  },
  tradeoffMatrix: { hpBonus: 4, moveDelta: -1, survivalRiskNote: 'Offsets Overcharge Bellows HP cost cleanly.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.hpPenalty = (modifiers.hpPenalty || 0) - 4;
    modifiers.moveBonus = (modifiers.moveBonus || 0) - 1;
    recordDoctrineNote(modifiers, 'Annealed Armor: +4 Max HP, -1 Move');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'annealed_armor',
      sectorNumber: sectorNumber || campaign?.sector || 8,
      projectedHpOffset: -((campaign?.hpPenalty || 0) - 4),
      riskTier: 'iron_wall',
      recommendedWith: ['glaze_warden', 'celadon_bastion', 'kiln_mender'],
      summary: 'Deepens squad HP pool to endure Act II & III boss eruptions.',
    };
  },
};
doctrine09AnnealedArmor.apply = doctrine09AnnealedArmor.applyDoctrineModifiers;

export const doctrine10RapidDraftCadence = {
  id: 'rapid_draft_cadence',
  title: 'RAPID DRAFT CADENCE',
  gateScope: 'bellows',
  sectorBand: [6, 24],
  icons: ['tile-kiln.webp', 'unit-kiln-stoker.webp'],
  gainLabel: '+2 Speed',
  costLabel: '-10% Cover',
  narrativeNote: 'Stoking bellows ahead of shift lets Guild units seize Turn 1 initiative before raiders react.',
  detail: 'Boosts Speed priority by +2 and accelerates Kiln Surge rhythm while reducing passive cover by 1 tier.',
  tags: ['initiative', 'speed', 'surge'],
  biomeSynergies: {
    terrace: 'Guarantees first move ahead of Torch-Skirmishers.',
    crucible_vaults: 'Acts ahead of Slag-Lancers and Pyre-Bombers.',
    grand_kiln: 'Matches Slag Matriarch & Grand Kiln Warden speed.',
  },
  tradeoffMatrix: { speedDelta: 2, coverTierDelta: -1, rapidDraft: true, survivalRiskNote: 'Use proactive wall baking to compensate for thinner cover.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.speedBonus = (modifiers.speedBonus || 0) + 2;
    modifiers.coverBonus = (modifiers.coverBonus || 0) - 1;
    modifiers.rapidDraft = true;
    recordDoctrineNote(modifiers, 'Rapid Draft Cadence: +2 Speed, accelerated Surge, -1 Cover');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'rapid_draft_cadence',
      sectorNumber: sectorNumber || campaign?.sector || 10,
      projectedSpeedBonus: (campaign?.speedBonus || 0) + 2,
      riskTier: 'initiative_first',
      recommendedWith: ['kiln_stoker', 'ember_vitrifier'],
      summary: 'Wins turn-order initiative and speeds Kiln Surge wall baking.',
    };
  },
};
doctrine10RapidDraftCadence.apply = doctrine10RapidDraftCadence.applyDoctrineModifiers;

export const doctrine11VitrifiedShrapnel = {
  id: 'vitrified_shrapnel',
  title: 'VITRIFIED SHRAPNEL',
  gateScope: 'crucible',
  sectorBand: [7, 24],
  icons: ['tile-clay.webp', 'unit-kiln-stoker.webp'],
  gainLabel: '+6 Splash',
  costLabel: '-15% Evade',
  narrativeNote: 'Coarse quartz grit mixed into foundry slip turns every Shatter burst into razor-sharp shrapnel.',
  detail: 'Adds +6 Shatter chain damage across linked Clayed enemies while increasing hit exposure.',
  tags: ['shatter', 'aoe', 'glass_cannon'],
  biomeSynergies: {
    terrace: 'Wipes tight Amphitheater packs.',
    crucible_vaults: 'Shreds Smelter Lock Sentinel clusters.',
    grand_kiln: 'Clears Throne guards alongside Grand Kiln Warden.',
  },
  tradeoffMatrix: { shatterDelta: 6, evadeDelta: -15, survivalRiskNote: 'Pair with Annealed Armor or Glaze Guard.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.shatterBonus = (modifiers.shatterBonus || 0) + 6;
    modifiers.evadePenalty = (modifiers.evadePenalty || 0) + 15;
    recordDoctrineNote(modifiers, 'Vitrified Shrapnel: +6 Shatter Splash, -15% Evade');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'vitrified_shrapnel',
      sectorNumber: sectorNumber || campaign?.sector || 12,
      projectedShatterBonus: (campaign?.shatterBonus || 0) + 6,
      riskTier: 'maximum_shatter',
      recommendedWith: ['kiln_stoker', 'slip_caster', 'ember_vitrifier'],
      summary: 'Enormous +6 Shatter explosion scaling for multi-kill turns.',
    };
  },
};
doctrine11VitrifiedShrapnel.apply = doctrine11VitrifiedShrapnel.applyDoctrineModifiers;

export const doctrine12SootScreenCurtain = {
  id: 'soot_screen_curtain',
  title: 'SOOT SCREEN CURTAIN',
  gateScope: 'vault',
  sectorBand: [8, 24],
  icons: ['tile-slate.webp', 'unit-slip-caster.webp'],
  gainLabel: '+20% Evade',
  costLabel: '-1 Range',
  narrativeNote: 'Thick charcoal smoke curtains cloak Guild squads advancing across exposed Sniper Towers.',
  detail: 'Boosts baseline Guild evasion by +20% while shortening maximum long-range sightlines.',
  tags: ['evade', 'stealth', 'anti_sniper'],
  biomeSynergies: {
    terrace: 'Mitigates Tower Longbows.',
    crucible_vaults: 'Neutralizes High-Fire Sniper Towers & Cinder Perch.',
    grand_kiln: 'Softens Sector 22 Spire switchback crossfire.',
  },
  tradeoffMatrix: { evadeDelta: 20, rangeDelta: -1, survivalRiskNote: 'Best for aggressive melee/beam squads.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.evadePenalty = (modifiers.evadePenalty || 0) - 20;
    modifiers.rangePenalty = (modifiers.rangePenalty || 0) + 1;
    recordDoctrineNote(modifiers, 'Soot Screen Curtain: +20% Evade, -1 Max Range');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'soot_screen_curtain',
      sectorNumber: sectorNumber || campaign?.sector || 11,
      projectedEvadeBoost: 20 - (campaign?.evadePenalty || 0),
      riskTier: 'evasive_screen',
      recommendedWith: ['pike_turner', 'glaze_warden', 'terracotta_weave'],
      summary: 'Turns Guild frontline into elusive ash-veiled brawlers.',
    };
  },
};
doctrine12SootScreenCurtain.apply = doctrine12SootScreenCurtain.applyDoctrineModifiers;

export const doctrine13FlankKilnOath = {
  id: 'flank_kiln_oath',
  title: 'FLANK KILN OATH',
  gateScope: 'flank',
  sectorBand: [9, 24],
  icons: ['tile-kiln.webp', 'unit-pike-turner.webp'],
  gainLabel: '+15% Flank',
  costLabel: '-2 Cover',
  narrativeNote: 'Vow to break shields from the sides rather than hiding behind static porcelain bulwarks.',
  detail: 'Adds +15% flanking accuracy and +2 ATK while lowering defensive cover bonus by 2.',
  tags: ['flank', 'offense', 'aggressive'],
  biomeSynergies: {
    terrace: 'Punishes slow Kiln-Crushers.',
    crucible_vaults: 'Pierces Crucible Guard front shields.',
    grand_kiln: 'Cracks Twin Wardens cross-flanks.',
  },
  tradeoffMatrix: { flankBonusPct: 15, atkDelta: 2, coverTierDelta: -2, survivalRiskNote: 'Do not linger exposed in front of marksmen.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.flankPenalty = (modifiers.flankPenalty || 0) - 3;
    modifiers.atkBonus = (modifiers.atkBonus || 0) + 2;
    modifiers.coverBonus = (modifiers.coverBonus || 0) - 2;
    recordDoctrineNote(modifiers, 'Flank Kiln Oath: +15% Flank & +2 ATK, -2 Cover');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'flank_kiln_oath',
      sectorNumber: sectorNumber || campaign?.sector || 14,
      projectedAtkBonus: (campaign?.atkBonus || 0) + 2,
      riskTier: 'flank_executioner',
      recommendedWith: ['pike_turner', 'crucible_halberd', 'prism_crossbow'],
      summary: 'Supercharges pincer strikes and melee/ranged execution.',
    };
  },
};
doctrine13FlankKilnOath.apply = doctrine13FlankKilnOath.applyDoctrineModifiers;

export const doctrine14VitreousHaste = {
  id: 'vitreous_haste',
  title: 'VITREOUS HASTE',
  gateScope: 'endgame',
  sectorBand: [12, 24],
  icons: ['tile-celadon.webp', 'unit-pike-turner.webp'],
  gainLabel: '+1 Move',
  costLabel: '-3 Max HP',
  narrativeNote: 'Shed heavy ceramic greaves for razor-light porcelain soles built for Grand Kiln sprints.',
  detail: 'Grants +1 Move and +1 Speed at the cost of 3 Max HP per unit.',
  tags: ['mobility', 'speed', 'endgame_tempo'],
  biomeSynergies: {
    terrace: 'Clears early sectors before Wave 2 arrives.',
    crucible_vaults: 'Reaches Smelter Lock flank gates effortlessly.',
    grand_kiln: 'Essential tempo across Sector 17 Glaze Bridge & Sector 22 Spire.',
  },
  tradeoffMatrix: { moveDelta: 1, speedDelta: 1, maxHpDelta: -3, survivalRiskNote: 'Require Hearth-Restorer healing in Sector 20+.' },
  applyDoctrineModifiers(modifiers) {
    if (!modifiers) return null;
    modifiers.moveBonus = (modifiers.moveBonus || 0) + 1;
    modifiers.speedBonus = (modifiers.speedBonus || 0) + 1;
    modifiers.hpPenalty = (modifiers.hpPenalty || 0) + 3;
    recordDoctrineNote(modifiers, 'Vitreous Haste: +1 Move & +1 Speed, -3 Max HP');
    return modifiers;
  },
  previewDoctrineOutcome(campaign, sectorNumber) {
    return {
      doctrineId: 'vitreous_haste',
      sectorNumber: sectorNumber || campaign?.sector || 17,
      projectedMoveBonus: (campaign?.moveBonus || 0) + 1,
      projectedSpeedBonus: (campaign?.speedBonus || 0) + 1,
      riskTier: 'blitz_tempo',
      recommendedWith: ['crucible_halberd', 'ember_vitrifier', 'hearth_restorer'],
      summary: 'Maximum battlefield velocity for Grand Kiln boss gauntlets.',
    };
  },
};
doctrine14VitreousHaste.apply = doctrine14VitreousHaste.applyDoctrineModifiers;

export const DOCTRINES_CATALOG = [
  doctrine01SealEastGate,
  doctrine02OverchargeBellows,
  doctrine03GlazedPaving,
  doctrine04SealWestSluice,
  doctrine05FoundryLockdown,
  doctrine06SlipReservoir,
  doctrine07HighTerraceOptics,
  doctrine08CrucibleLeverage,
  doctrine09AnnealedArmor,
  doctrine10RapidDraftCadence,
  doctrine11VitrifiedShrapnel,
  doctrine12SootScreenCurtain,
  doctrine13FlankKilnOath,
  doctrine14VitreousHaste,
];
