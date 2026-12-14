export function getTwelveGuildClasses() {
  return [
    { id: 'kiln_stoker', name: 'Kiln-Stoker', tier: 1, role: '3-Tile Jet', sprite: 'unit-kiln-stoker.webp', hp: 22, move: 3, speed: 9 },
    { id: 'glaze_warden', name: 'Glaze-Warden', tier: 1, role: 'Shield Guard', sprite: 'unit-glaze-warden.webp', hp: 24, move: 3, speed: 7 },
    { id: 'slip_caster', name: 'Slip-Caster', tier: 1, role: 'Clay Snare', sprite: 'unit-slip-caster.webp', hp: 18, move: 3, speed: 6 },
    { id: 'shard_slinger', name: 'Shard-Slinger', tier: 1, role: 'High Sniper', sprite: 'unit-shard-slinger.webp', hp: 17, move: 3, speed: 5 },
    { id: 'pike_turner', name: 'Pike-Turner', tier: 1, role: 'Ledge Shove', sprite: 'unit-pike-turner.webp', hp: 21, move: 3, speed: 8 },
    { id: 'kiln_mender', name: 'Kiln-Mender', tier: 1, role: 'Glaze Medic', sprite: 'unit-kiln-mender.webp', hp: 19, move: 3, speed: 6 },
    { id: 'arch_vitrifier', name: 'Arch-Vitrifier', tier: 2, promotesFrom: 'kiln_stoker', role: 'Grand Jet', sprite: 'unit-kiln-stoker.webp', hp: 26, move: 4, speed: 10 },
    { id: 'celadon_bastion', name: 'Celadon-Bastion', tier: 2, promotesFrom: 'glaze_warden', role: 'Gate Bulwark', sprite: 'unit-glaze-warden.webp', hp: 28, move: 3, speed: 7 },
    { id: 'terracotta_artisan', name: 'Terracotta-Artisan', tier: 2, promotesFrom: 'slip_caster', role: 'Sluice Master', sprite: 'unit-slip-caster.webp', hp: 22, move: 4, speed: 7 },
    { id: 'porcelain_marksman', name: 'Porcelain-Marksman', tier: 2, promotesFrom: 'shard_slinger', role: 'Prism Sniper', sprite: 'unit-shard-slinger.webp', hp: 21, move: 3, speed: 7 },
    { id: 'crucible_halberdier', name: 'Crucible-Halberdier', tier: 2, promotesFrom: 'pike_turner', role: 'Fissure Lancer', sprite: 'unit-pike-turner.webp', hp: 25, move: 4, speed: 9 },
    { id: 'anneal_matron', name: 'Anneal-Matron', tier: 2, promotesFrom: 'kiln_mender', role: 'Kiln Restorer', sprite: 'unit-kiln-mender.webp', hp: 23, move: 3, speed: 8 },
  ];
}

export function getAbilityCatalog() {
  return {
    kiln_jet: { id: 'kiln_jet', name: 'Kiln Jet', tag: '3T', range: 3, minRange: 1, baseDamage: 11, shatterBonus: 6, baseHit: 85, pattern: 'line3', targetType: 'enemy_or_clay', vitrifies: true },
    slip_cast: { id: 'slip_cast', name: 'Slip Splash', tag: 'CLAY', range: 3, minRange: 1, baseDamage: 4, shatterBonus: 0, baseHit: 92, pattern: 'diamond', targetType: 'tile', appliesClay: true },
    glaze_guard: { id: 'glaze_guard', name: 'Glaze Guard', tag: 'WARD', range: 1, minRange: 0, baseDamage: 0, shatterBonus: 0, baseHit: 100, pattern: 'self_ally', targetType: 'ally', grantsGuard: true },
    crucible_shove: { id: 'crucible_shove', name: 'Crucible Shove', tag: 'SHOVE', range: 2, minRange: 1, baseDamage: 7, shatterBonus: 0, baseHit: 89, pattern: 'diamond', targetType: 'enemy', shoves: true },
    pike_thrust: { id: 'pike_thrust', name: 'Kiln Pike', tag: '2T', range: 2, minRange: 1, baseDamage: 9, shatterBonus: 4, baseHit: 88, pattern: 'diamond', targetType: 'enemy' },
    shard_volley: { id: 'shard_volley', name: 'Shard Volley', tag: 'R4', range: 4, minRange: 2, baseDamage: 8, shatterBonus: 5, baseHit: 84, pattern: 'diamond', targetType: 'enemy' },
    mend_glaze: { id: 'mend_glaze', name: 'Mend Glaze', tag: '+6HP', range: 3, minRange: 0, baseDamage: 0, shatterBonus: 0, baseHit: 100, pattern: 'self_ally', targetType: 'ally', heals: 6 },
    celadon_aegis: { id: 'celadon_aegis', name: 'Celadon Aegis', tag: 'WARD', range: 2, minRange: 0, baseDamage: 0, shatterBonus: 0, baseHit: 100, pattern: 'self_ally', targetType: 'ally', grantsGuard: true, heals: 3 },
    ember_cone: { id: 'ember_cone', name: 'Ember Cone', tag: 'BURN', range: 2, minRange: 1, baseDamage: 9, shatterBonus: 5, baseHit: 86, pattern: 'diamond', targetType: 'enemy_or_clay', vitrifies: true },
    kiln_overwatch: { id: 'kiln_overwatch', name: 'Kiln Overwatch', tag: 'WATCH', range: 3, minRange: 1, baseDamage: 7, shatterBonus: 3, baseHit: 90, pattern: 'diamond', targetType: 'enemy' },
    terracotta_snare: { id: 'terracotta_snare', name: 'Terracotta Snare', tag: 'SNARE', range: 3, minRange: 1, baseDamage: 5, shatterBonus: 0, baseHit: 94, pattern: 'diamond', targetType: 'tile', appliesClay: true },
    shatter_nova: { id: 'shatter_nova', name: 'Shatter Nova', tag: 'NOVA', range: 2, minRange: 1, baseDamage: 10, shatterBonus: 8, baseHit: 85, pattern: 'diamond', targetType: 'enemy', vitrifies: true },
    fissure_drop: { id: 'fissure_drop', name: 'Fissure Drop', tag: 'DROP', range: 2, minRange: 1, baseDamage: 8, shatterBonus: 0, baseHit: 88, pattern: 'diamond', targetType: 'enemy', shoves: true },
    vent_draft_pull: { id: 'vent_draft_pull', name: 'Vent Draft Pull', tag: 'VENT', range: 3, minRange: 1, baseDamage: 6, shatterBonus: 4, baseHit: 87, pattern: 'diamond', targetType: 'enemy' },
    prism_lance: { id: 'prism_lance', name: 'Prism Lance', tag: '3T', range: 3, minRange: 1, baseDamage: 10, shatterBonus: 5, baseHit: 87, pattern: 'line3', targetType: 'enemy_or_clay', vitrifies: true },
    cinder_mist: { id: 'cinder_mist', name: 'Cinder Mist', tag: 'MIST', range: 3, minRange: 1, baseDamage: 4, shatterBonus: 2, baseHit: 92, pattern: 'diamond', targetType: 'tile', appliesClay: true },
    slag_breaker: { id: 'slag_breaker', name: 'Slag Breaker', tag: 'CRUSH', range: 1, minRange: 1, baseDamage: 12, shatterBonus: 6, baseHit: 86, pattern: 'diamond', targetType: 'enemy' },
    thermal_surge: { id: 'thermal_surge', name: 'Thermal Surge', tag: 'SURGE', range: 3, minRange: 1, baseDamage: 9, shatterBonus: 7, baseHit: 85, pattern: 'line3', targetType: 'enemy_or_clay', vitrifies: true },
    glaze_skid: { id: 'glaze_skid', name: 'Glaze Skid', tag: 'SLIP', range: 2, minRange: 1, baseDamage: 6, shatterBonus: 2, baseHit: 90, pattern: 'diamond', targetType: 'tile', appliesClay: true },
    parapet_pin: { id: 'parapet_pin', name: 'Parapet Pin', tag: 'PIN', range: 4, minRange: 2, baseDamage: 9, shatterBonus: 4, baseHit: 86, pattern: 'diamond', targetType: 'enemy' },
    kiln_mortar: { id: 'kiln_mortar', name: 'Kiln Mortar', tag: 'LOB', range: 4, minRange: 2, baseDamage: 10, shatterBonus: 6, baseHit: 82, pattern: 'diamond', targetType: 'enemy_or_clay', vitrifies: true },
    flue_siphon: { id: 'flue_siphon', name: 'Flue Siphon', tag: '+5HP', range: 3, minRange: 0, baseDamage: 5, shatterBonus: 0, baseHit: 95, pattern: 'self_ally', targetType: 'ally', heals: 5 },
    bastion_lock: { id: 'bastion_lock', name: 'Bastion Lock', tag: 'LOCK', range: 1, minRange: 0, baseDamage: 0, shatterBonus: 0, baseHit: 100, pattern: 'self_ally', targetType: 'ally', grantsGuard: true },
    crucible_seal: { id: 'crucible_seal', name: 'Crucible Seal', tag: 'SEAL', range: 3, minRange: 1, baseDamage: 11, shatterBonus: 6, baseHit: 88, pattern: 'line3', targetType: 'enemy_or_clay', vitrifies: true },
  };
}

export function getAbilityById(unit, abilityId) {
  const catalog = getAbilityCatalog();
  if (catalog[abilityId]) return catalog[abilityId];
  const fallbackId = unit && unit.abilities && unit.abilities[0] ? unit.abilities[0] : 'kiln_jet';
  return catalog[fallbackId];
}

export function getClassPromotionSpec(classId) {
  const classes = getTwelveGuildClasses();
  return classes.find((c) => c.promotesFrom === classId || c.id === classId) || classes[0];
}

export function applyAbilityDamage(state, target, amount, tone = 'damage') {
  if (!target || amount <= 0) return { defeated: false, remainingHp: 0 };
  target.hp = Math.max(0, target.hp - amount);
  target.hitFlashTimer = 0.28;
  target.squashTimer = 0.25;
  if (!state.floaters) state.floaters = [];
  state.floaters.push({
    col: target.col,
    row: target.row,
    text: `-${amount}`,
    tone: amount >= 14 ? 'shatter' : tone,
    life: 1.1,
  });
  return { defeated: target.hp <= 0, remainingHp: target.hp };
}

export function applyHealingWard(state, target, healAmount, grantGuard) {
  if (!target || target.hp <= 0) return { healed: 0 };
  const before = target.hp;
  if (healAmount > 0) target.hp = Math.min(target.maxHp, target.hp + healAmount);
  if (grantGuard) target.glazeGuarded = true;
  const gained = target.hp - before;
  if (!state.floaters) state.floaters = [];
  state.floaters.push({
    col: target.col,
    row: target.row,
    text: grantGuard ? 'WARD +25%' : `+${gained} HP`,
    tone: 'ward',
    life: 1.1,
  });
  return { healed: gained, guarded: Boolean(grantGuard) };
}
