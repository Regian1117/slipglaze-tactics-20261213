export function renderStageOverlay(overlayEl, state, helpers, callbacks) {
  if (!overlayEl) return;
  const mode = state.overlayMode || 'none';
  if (mode === 'none') {
    overlayEl.className = 'hidden';
    overlayEl.innerHTML = '';
    return;
  }
  overlayEl.className = mode === 'gate_tradeoff' ? 'modal-solid' : mode === 'victory' ? 'modal-translucent' : '';
  if (mode === 'boss_phase2') {
    overlayEl.innerHTML = `
      <div class="boss-headline">PHASE 2: MOLTEN COLOSSUS</div>
      <div class="miss-callout-dock">MISS: CELADON COVER -25% · ROLLED 78 vs 56%</div>
    `;
    return;
  }
  if (mode === 'gate_tradeoff') {
    renderCampaignAtlasOverlay(overlayEl, state, helpers, callbacks);
    return;
  }
  if (mode === 'victory') {
    renderVictoryCertificateOverlay(overlayEl, state, helpers, callbacks);
  }
}

export function renderCampaignAtlasOverlay(overlayEl, state, helpers, callbacks) {
  const sectorNum = state.campaign?.sector || 4;
  const choices = helpers.catalogApi?.getDoctrineChoicesForSector
    ? helpers.catalogApi.getDoctrineChoicesForSector(sectorNum)
    : helpers.getDoctrineChoices();
  const cardsHtml = choices
    .map((doc) => {
      const picked = state.campaign.chosenDoctrines.includes(doc.id) ? 'picked' : '';
      return `<button class="doctrine-card ${picked}" data-doctrine="${doc.id}">
        <div>
          <div class="doc-icons">
            <img src="./assets/${doc.icons[0]}" alt="${doc.title}" />
            <img src="./assets/${doc.icons[1]}" alt="${doc.title}" />
          </div>
          <div class="doc-name">${doc.title}</div>
        </div>
        <div class="doc-badges">
          <div class="gain-badge">GAIN ${doc.gainLabel}</div>
          <div class="cost-badge">COST ${doc.costLabel}</div>
        </div>
        <div class="doc-cta">COMMIT DOCTRINE</div>
      </button>`;
    })
    .join('');

  const roster = helpers.catalogApi?.getRosterCodexEntries
    ? helpers.catalogApi.getRosterCodexEntries()
    : (helpers.getRosterProofCatalog ? helpers.getRosterProofCatalog() : { guild: [], foes: [] });
  const sectorDef = helpers.catalogApi?.getSectorDefinition ? helpers.catalogApi.getSectorDefinition(sectorNum) : null;
  const isShot3 = state.shotMode === 3;
  const headerTitle = isShot3
    ? 'EAST GATE SEALED · 24-SECTOR CAMPAIGN'
    : `SECTOR ${sectorNum} · ${String(sectorDef?.title || 'KILN NETWORK').toUpperCase()} · 24-SECTOR ATLAS`;
  const headerSub = isShot3
    ? 'Sealed East Gate locks raider flank routes across 3 biomes. Choose Sector 5 Doctrine:'
    : `${sectorDef?.tacticalBrief || 'Sealed gates persist across sectors.'} (24 Sectors · 12 Classes · 24 Skills · 16 Foes · 14 Doctrines)`;
  const pillText = isShot3 ? 'SECTOR 4 CLEAR' : `SECTOR ${sectorNum} OF 24`;
  const renderRow = (list, cls) =>
    list
      .map(
        (u) => `<div class="roster-chip ${cls} ${u.isBoss ? 'boss' : ''}">
          <img src="./assets/${u.sprite}" alt="${u.name}" />
          <div class="roster-name">${u.name}</div>
        </div>`
      )
      .join('');

  overlayEl.innerHTML = `
    <div class="tradeoff-screen">
      <div class="gate-preview-strip">
        <div>
          <div class="gate-title">${headerTitle}</div>
          <div class="gate-sub">${headerSub}</div>
        </div>
        <span class="obj-pill">${pillText}</span>
      </div>
      <div class="atlas-grid">
        <div class="sector-map-card">
          <div class="section-label">3-BIOME KILN CAMPAIGN ATLAS</div>
          ${buildCampaignSectorMapSvg()}
        </div>
        <div class="doctrine-grid">${cardsHtml}</div>
      </div>
      <div class="roster-proof-strip">
        <div class="roster-row">${renderRow(roster.guild, 'guild')}</div>
        <div class="roster-row">${renderRow(roster.foes, 'raider')}</div>
      </div>
    </div>
  `;
  overlayEl.querySelectorAll('[data-doctrine]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onPickDoctrine(btn.dataset.doctrine));
  });
}

export function buildCampaignSectorMapSvg() {
  return `<svg class="sector-map-svg" viewBox="0 0 340 198" aria-label="24-Sector Branching Campaign Map">
    <rect x="6" y="8" width="102" height="182" rx="6" fill="rgba(46, 56, 76, 0.25)" stroke="#30394d" />
    <rect x="116" y="8" width="118" height="182" rx="6" fill="rgba(38, 107, 102, 0.16)" stroke="#266b66" />
    <rect x="242" y="8" width="92" height="182" rx="6" fill="rgba(165, 58, 28, 0.20)" stroke="#7c3622" />
    <text x="57" y="24" text-anchor="middle" fill="#a3adbf" font-size="10" font-weight="800">I. KILN YARDS</text>
    <text x="175" y="24" text-anchor="middle" fill="#82e8df" font-size="10" font-weight="800">II. ASH FOUNDRY</text>
    <text x="288" y="24" text-anchor="middle" fill="#ffcf6e" font-size="10" font-weight="800">III. CRUCIBLE</text>
    <line x1="56" y1="62" x2="56" y2="122" stroke="#53d3c6" stroke-width="2.5" />
    <line x1="56" y1="122" x2="146" y2="96" stroke="#53d3c6" stroke-width="2.5" />
    <line x1="146" y1="96" x2="206" y2="58" stroke="#53d3c6" stroke-width="2.5" />
    <line x1="146" y1="96" x2="206" y2="138" stroke="#e05656" stroke-width="2.2" stroke-dasharray="4 3" />
    <line x1="206" y1="58" x2="288" y2="98" stroke="#53d3c6" stroke-width="2.5" />
    <line x1="206" y1="138" x2="288" y2="98" stroke="#e05656" stroke-width="2" stroke-dasharray="4 3" />
    <circle cx="56" cy="62" r="10" fill="#1d2330" stroke="#53d3c6" stroke-width="2" />
    <text x="56" y="65" text-anchor="middle" fill="#f2ede2" font-size="9" font-weight="900">S1</text>
    <text x="56" y="84" text-anchor="middle" fill="#a3adbf" font-size="8.5" font-weight="700">KILN YARD</text>
    <circle cx="56" cy="122" r="10" fill="#1d2330" stroke="#53d3c6" stroke-width="2" />
    <text x="56" y="125" text-anchor="middle" fill="#f2ede2" font-size="9" font-weight="900">S2</text>
    <text x="56" y="144" text-anchor="middle" fill="#a3adbf" font-size="8.5" font-weight="700">SLIP PIT</text>
    <circle cx="146" cy="96" r="12" fill="#2b1e0a" stroke="#ffcf6e" stroke-width="2.5" />
    <text x="146" y="99" text-anchor="middle" fill="#ffcf6e" font-size="9" font-weight="900">S3</text>
    <text x="146" y="120" text-anchor="middle" fill="#ffcf6e" font-size="8.5" font-weight="900">ASH FOUNDRY (NOW)</text>
    <rect x="166" y="42" width="66" height="30" rx="5" fill="#153533" stroke="#53d3c6" stroke-width="1.8" />
    <text x="199" y="55" text-anchor="middle" fill="#82e8df" font-size="8.5" font-weight="900">SEALED</text>
    <text x="199" y="66" text-anchor="middle" fill="#f2ede2" font-size="8.5" font-weight="800">EAST GATE</text>
    <rect x="166" y="124" width="66" height="30" rx="5" fill="#2c171b" stroke="#e05656" stroke-width="1.5" />
    <text x="199" y="137" text-anchor="middle" fill="#ff9c9c" font-size="8.5" font-weight="900">OPEN</text>
    <text x="199" y="148" text-anchor="middle" fill="#f2ede2" font-size="8.5" font-weight="800">WEST FLANK</text>
    <circle cx="288" cy="98" r="13" fill="#2b1912" stroke="#f2a93b" stroke-width="2.5" />
    <text x="288" y="101" text-anchor="middle" fill="#ffcf6e" font-size="9" font-weight="900">S24</text>
    <text x="288" y="124" text-anchor="middle" fill="#f2ede2" font-size="8.5" font-weight="900">GRAND CRUCIBLE</text>
  </svg>`;
}

export function renderVictoryCertificateOverlay(overlayEl, state, helpers, callbacks) {
  overlayEl.innerHTML = `
    <div class="victory-screen">
      <div class="victory-card">
        <div class="victory-headline">FOUNDRY SECURED · S-RANK</div>
        <div class="crest-row">
          <canvas id="crest-canvas" width="68" height="68"></canvas>
          <div class="stars-rank">★★★</div>
        </div>
        <div class="victory-meta">0 FOES LEFT · TURN ${state.turnNumber} OF ${state.maxTurns}</div>
        <div class="victory-stats">
          <div class="stat-tile"><div class="stat-val">${state.stats.wallsBaked}</div><div class="stat-lbl">WALLS BAKED</div></div>
          <div class="stat-tile"><div class="stat-val">${state.stats.shatters}</div><div class="stat-lbl">SHATTERS</div></div>
          <div class="stat-tile"><div class="stat-val">${state.stats.sealedGateName || state.campaign?.sealedGates?.east ? 'SEALED' : 'OPEN'}</div><div class="stat-lbl">EAST GATE</div></div>
          <div class="stat-tile"><div class="stat-val">KILN-STOKER</div><div class="stat-lbl">MVP</div></div>
        </div>
        <div class="victory-audit">${state.lastMissAudit}</div>
        <div class="victory-actions">
          <button class="btn-primary" data-action="next-sector">NEXT SECTOR</button>
          <button class="btn-secondary" data-action="restart">REPLAY (R)</button>
        </div>
      </div>
    </div>
  `;
  helpers.drawHeraldicCrest(overlayEl.querySelector('#crest-canvas'));
  overlayEl.querySelector('[data-action="next-sector"]').addEventListener('click', () => callbacks.onNextSector());
  overlayEl.querySelector('[data-action="restart"]').addEventListener('click', () => callbacks.onRestart());
}
