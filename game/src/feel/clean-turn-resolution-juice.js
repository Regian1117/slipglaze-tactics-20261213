export function createCombatJuiceState() {
  return {
    hitstopTimer: 0,
    shakeTimer: 0,
    shakeMagnitude: 0,
    shakeX: 0,
    shakeY: 0,
    accumulatorSec: 0,
    bufferedInputs: [],
  };
}

export function triggerImpactJuice(state, unit, intensity = 1.0, floaterText = '', tone = 'shatter') {
  if (!state) return;
  if (!state.juice) state.juice = createCombatJuiceState();
  state.juice.hitstopTimer = Math.min(0.11, Math.max(state.juice.hitstopTimer, 0.055 * intensity));
  state.juice.shakeTimer = Math.max(state.juice.shakeTimer, 0.22);
  state.juice.shakeMagnitude = Math.max(state.juice.shakeMagnitude, 4.5 * intensity);

  if (unit) {
    unit.hitFlashTimer = Math.max(unit.hitFlashTimer || 0, 0.28);
    unit.squashTimer = Math.max(unit.squashTimer || 0, 0.26);
    if (floaterText) {
      pushCombatFloater(state, unit.col, unit.row, floaterText, tone, 1.3);
    }
  }
}

export function pushCombatFloater(state, col, row, text, tone = 'damage', life = 1.2) {
  if (!state) return;
  if (!state.floaters) state.floaters = [];
  state.floaters.push({ col, row, text, tone, life });
}

export function stepCombatJuiceFrame(state, dt = 0.016) {
  if (!state) return;
  if (!state.juice) state.juice = createCombatJuiceState();
  const j = state.juice;

  if (j.hitstopTimer > 0) {
    j.hitstopTimer = Math.max(0, j.hitstopTimer - dt);
  }
  if (j.shakeTimer > 0) {
    j.shakeTimer = Math.max(0, j.shakeTimer - dt);
    const decay = j.shakeTimer / 0.22;
    const mag = j.shakeMagnitude * decay;
    const phase = (state.timeSec || 0) * 78;
    j.shakeX = Math.sin(phase) * mag;
    j.shakeY = Math.cos(phase * 1.3) * mag * 0.65;
    if (j.shakeTimer === 0) {
      j.shakeMagnitude = 0;
      j.shakeX = 0;
      j.shakeY = 0;
    }
  }

  for (const u of state.units || []) {
    if (u.hitFlashTimer > 0) u.hitFlashTimer = Math.max(0, u.hitFlashTimer - dt);
    if (u.squashTimer > 0) u.squashTimer = Math.max(0, u.squashTimer - dt);
  }
  state.floaters = (state.floaters || []).filter((f) => {
    f.life -= dt;
    return f.life > 0;
  });
}

export function getCameraShakeOffset(state) {
  const j = state?.juice;
  if (!j || j.shakeTimer <= 0) return { x: 0, y: 0 };
  return { x: j.shakeX || 0, y: j.shakeY || 0 };
}

export function isHitstopFrozen(state) {
  return Boolean(state?.juice && state.juice.hitstopTimer > 0);
}

export function getUnitSquashScale(unit) {
  if (!unit || !unit.squashTimer || unit.squashTimer <= 0) return { sx: 1, sy: 1 };
  const amp = Math.sin(unit.squashTimer * 24) * 0.14;
  return { sx: 1 + amp, sy: 1 / (1 + amp) };
}

export function stepFixedTimestepAccumulator(state, frameDt, onFixedStep) {
  if (!state) return 0;
  if (!state.juice) state.juice = createCombatJuiceState();
  const fixedStep = 1 / 120;
  const clamped = Math.min(0.05, Math.max(0, frameDt || 0.016));
  state.juice.accumulatorSec = (state.juice.accumulatorSec || 0) + clamped;
  let steps = 0;
  while (state.juice.accumulatorSec >= fixedStep && steps < 6) {
    state.juice.accumulatorSec -= fixedStep;
    if (typeof onFixedStep === 'function') onFixedStep(fixedStep);
    steps += 1;
  }
  return steps;
}

export function queueBufferedTacticalInput(state, action) {
  if (!state || !action) return 0;
  if (!state.juice) state.juice = createCombatJuiceState();
  if (!state.juice.bufferedInputs) state.juice.bufferedInputs = [];
  state.juice.bufferedInputs.push({ action, queuedAt: state.timeSec || 0 });
  if (state.juice.bufferedInputs.length > 4) state.juice.bufferedInputs.shift();
  return state.juice.bufferedInputs.length;
}
