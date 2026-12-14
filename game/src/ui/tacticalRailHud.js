export function renderTopRibbon(container, state, helpers) {
  if (!container) return;
  const remaining = state.units.filter((u) => u.hp > 0 && u.faction === 'raider').length;
  const surgeTurns = helpers?.getTurnsUntilKilnSurge ? helpers.getTurnsUntilKilnSurge(state.turnNumber) : 1;
  const orderUnits = (state.turnOrder || [])
    .map((id) => state.units.find((u) => u.id === id))
    .filter(Boolean)
    .slice(0, 6);

  const railHtml = orderUnits
    .map((u) => {
      const active = u.id === state.activeUnitId;
      return `<div class="turn-chip ${u.faction} ${active ? 'active' : ''}" title="${u.name}">
        <img src="./assets/${u.sprite}" alt="${u.name}" />
        ${active ? '<span class="now-tag">NOW</span>' : ''}
      </div>`;
    })
    .join('');

  const mode = state.overlayMode || 'none';
  const objText = mode === 'victory' || remaining === 0
    ? 'ROUT RAIDERS: 0 LEFT'
    : mode === 'gate_tradeoff'
      ? '24-SECTOR CAMPAIGN'
      : `ROUT RAIDERS: ${remaining}`;
  const surgeText = mode === 'victory'
    ? 'KILN SURGE: SEALED'
    : mode === 'gate_tradeoff'
      ? 'CAMPAIGN SEALED: EAST GATE'
      : `KILN SURGE ${surgeTurns}T: CLAY BAKES`;

  container.innerHTML = `
    <div class="ribbon-left">
      <span class="brand-mark">SLIPGLAZE</span>
      <span class="sector-pill">S${state.campaign.sector} · T${state.turnNumber}</span>
      <span class="obj-pill">${objText}</span>
      <span class="surge-pill">${surgeText}</span>
    </div>
    <div class="turn-rail">${railHtml}</div>
  `;
}

function compactPlan(text) {
  if (!text) return 'PLAN: Pick a target tile.';
  return text
    .replace('Slip Coat plus ', '')
    .replace('and triggers ', '')
    .replace(' to ', ' ');
}

function compactAlso(text) {
  if (!text) return '';
  return text
    .replace(/-Skirmisher/g, '')
    .replace(/ Shatter/g, '')
    .replace(/ Baked/g, '');
}

function compactAudit(text) {
  if (!text) return '';
  return text
    .replace(' missed ', ' vs ')
    .replace(' due to ', ': ')
    .replace('rolled ', 'r')
    .replace(' above ', '/');
}

export function renderTacticalRail(container, state, helpers, callbacks) {
  if (!container) return;
  const active = state.units.find((u) => u.id === state.activeUnitId) || state.units[0];
  const catalog = helpers.getAbilityCatalog();
  const abilityIds = active ? active.abilities || ['kiln_jet'] : ['kiln_jet'];
  const abilityHtml = abilityIds
    .map((id, idx) => {
      const ab = catalog[id];
      if (!ab) return '';
      const selected = state.selectedAbilityId === id ? 'selected' : '';
      return `<button class="ability-btn ${selected}" data-ability="${id}">
        <span>${idx + 1} ${ab.name}</span>
        <span class="ability-meta">${ab.tag}</span>
      </button>`;
    })
    .join('');

  const fc = state.currentForecast;
  const lethalHtml = fc && fc.isLethal ? '<span class="lethal-pill">LETHAL</span>' : '';
  const planLine = compactPlan(fc?.planText);
  const whyLabel = fc?.whyLabel || 'WHY 98% HIT';
  const alsoCompact = compactAlso(fc?.alsoHitsText);
  const alsoHtml = alsoCompact
    ? `<div class="forecast-also">ALSO HITS: ${alsoCompact}</div>`
    : '';
  const counterLabel = fc?.isLethal ? 'COUNTER: NONE' : (fc ? fc.counterText : 'COUNTER: NONE');
  const intentLines = helpers.formatIntentSummary(state);

  container.innerHTML = `
    <div class="rail-card">
      <div class="unit-head">
        <img class="unit-portrait" src="./assets/${active.sprite}" alt="${active.name}" />
        <div>
          <div class="unit-name">${active.name}</div>
          <div class="unit-stats">HP ${active.hp}/${active.maxHp} · MV ${active.move + (active.moveBonus || 0)}</div>
        </div>
      </div>
    </div>
    <div class="rail-card">
      <div class="ability-list">${abilityHtml}</div>
      <button class="end-turn-btn" data-action="end-turn">END TURN [SPACE]</button>
    </div>
    <div class="rail-card">
      <div class="forecast-plan">${planLine}</div>
      <div class="forecast-main">
        <span>${whyLabel}</span>
        ${lethalHtml}
      </div>
      <div class="forecast-sub">${fc ? fc.modifierText : '85 base +15 High Ground +15 Flank'}</div>
      ${alsoHtml}
      <div class="forecast-counter">${counterLabel}</div>
    </div>
    <div class="rail-card">
      <div class="section-label">INTENT</div>
      <div class="intent-line">${intentLines[0] || 'No threats.'}</div>
      <div class="intent-line">${intentLines[1] || ''}</div>
    </div>
  `;

  container.querySelectorAll('[data-ability]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSelectAbilityId(btn.dataset.ability));
  });
  const endBtn = container.querySelector('[data-action="end-turn"]');
  if (endBtn) endBtn.addEventListener('click', () => callbacks.onEndTurn());
}

export function renderBottomBar(container, state, getLatestAuditLine, callbacks) {
  if (!container) return;
  const mode = state.overlayMode || 'none';
  if (mode === 'gate_tradeoff' || mode === 'victory') {
    container.innerHTML = '';
    return;
  }
  const audit = compactAudit(getLatestAuditLine(state));
  container.innerHTML = `
    <div class="bottom-top-row">
      <span class="audit-text">${audit}</span>
      <div class="bar-actions">
        <button class="bar-btn" data-action="undo">UNDO (Z)</button>
        <button class="bar-btn" data-action="restart">RESET (R)</button>
        <button class="bar-btn" data-action="atlas">ATLAS (C)</button>
      </div>
    </div>
  `;
  if (callbacks) {
    container.querySelector('[data-action="undo"]')?.addEventListener('click', () => callbacks.onUndoMove());
    container.querySelector('[data-action="restart"]')?.addEventListener('click', () => callbacks.onRestart());
    container.querySelector('[data-action="atlas"]')?.addEventListener('click', () => callbacks.onToggleAtlas());
  }
}

export function renderAllChrome(dom, state, helpers, callbacks) {
  const mode = state.overlayMode || 'none';
  if (dom.appShell) {
    dom.appShell.classList.toggle('full-stage', mode === 'gate_tradeoff' || mode === 'victory');
  }
  renderTopRibbon(dom.topRibbon, state, helpers);
  renderTacticalRail(dom.tacticalRail, state, helpers, callbacks);
  renderBottomBar(dom.bottomBar, state, helpers.getLatestAuditLine, callbacks);
  helpers.renderStageOverlay(dom.stageOverlay, state, helpers, callbacks);
}
