/**
 * Autonomous End-to-End Steward QA Bot for SLIPGLAZE.
 * Exposes window.__SLIPGLAZE_STEWARD__ for deterministic Turn-1 verification
 * without interfering with ?shot=1..4 showcase renders.
 */

export function createSlipglazeSteward({ stateRef, actions, shotNum = 0 }) {
  const getLiveStateSnapshot = () => {
    const st = stateRef?.current;
    if (!st) return null;
    const active = (st.units || []).find((u) => u.id === st.activeUnitId && u.hp > 0) || null;
    const fc = st.currentForecast || null;
    return {
      sector: st.campaign?.sector || 1,
      turnNumber: st.turnNumber || 1,
      overlayMode: st.overlayMode || 'none',
      activeUnitId: st.activeUnitId || null,
      activeUnitPos: active ? { col: active.col, row: active.row } : null,
      cursor: st.cursor ? { col: st.cursor.col, row: st.cursor.row } : null,
      wallsBaked: st.stats?.wallsBaked || 0,
      shatters: st.stats?.shatters || 0,
      attacksResolved: st.stats?.attacksResolved || 0,
      guildAlive: (st.units || []).filter((u) => u.hp > 0 && u.faction === 'guild').length,
      raiderAlive: (st.units || []).filter((u) => u.hp > 0 && u.faction === 'raider').length,
      forecastHit: fc ? fc.hitChance : null,
      forecastDamage: fc ? fc.totalDamage : null,
      lastAudit: st.lastMissAudit || '',
    };
  };

  const runSmokeSession = () => {
    if (shotNum !== 0) {
      return {
        ok: true,
        skipped: true,
        reason: 'shot_mode_active',
        stepsExecuted: 0,
        errors: [],
        snapshot: getLiveStateSnapshot(),
      };
    }

    const errors = [];
    let stepsExecuted = 0;
    const assert = (cond, msg) => {
      if (!cond) errors.push(msg);
    };

    try {
      const boot = getLiveStateSnapshot();
      stepsExecuted += 1;
      assert(boot && boot.sector === 1 && boot.turnNumber === 1, 'Expected Sector 1 Turn 1 at live boot');
      assert(boot && boot.overlayMode === 'none', 'Expected overlayMode=none at live boot');
      assert(boot && boot.wallsBaked === 0 && boot.attacksResolved === 0, 'Expected zero mocked stats on Turn 1');
      assert(boot && boot.guildAlive >= 4 && boot.raiderAlive >= 4, 'Expected full Turn-1 squads');

      const st = stateRef.current;
      const nextCol = Math.min(st.board.cols - 1, (st.cursor?.col || 0) + 1);
      const nextRow = st.cursor?.row || 0;
      st.cursor = { col: nextCol, row: nextRow };
      actions.onCursorChanged(nextCol, nextRow);
      stepsExecuted += 1;
      assert(
        stateRef.current.cursor?.col === nextCol && Boolean(stateRef.current.currentForecast),
        'Cursor move failed to update live forecast'
      );

      const firstReachable = stateRef.current.reachableTiles
        ? Array.from(stateRef.current.reachableTiles.values())[0]
        : null;
      const activeBefore = stateRef.current.units.find((u) => u.id === stateRef.current.activeUnitId);
      const startPos = activeBefore ? { col: activeBefore.col, row: activeBefore.row } : null;
      assert(Boolean(firstReachable && startPos), 'No reachable tile available on Turn 1');

      if (firstReachable && startPos) {
        actions.onTileActivated(firstReachable.col, firstReachable.row);
        stepsExecuted += 1;
        const movedUnit = stateRef.current.units.find((u) => u.id === activeBefore.id);
        assert(
          movedUnit && movedUnit.col === firstReachable.col && movedUnit.row === firstReachable.row && movedUnit.hasMoved,
          'Reachable move did not relocate active unit'
        );

        actions.onUndoMove();
        stepsExecuted += 1;
        assert(
          movedUnit && movedUnit.col === startPos.col && movedUnit.row === startPos.row && !movedUnit.hasMoved,
          'Undo did not restore original tile'
        );
      }

      const prevAb = stateRef.current.selectedAbilityId;
      actions.onSelectAbilityIndex(1);
      stepsExecuted += 1;
      assert(stateRef.current.selectedAbilityId !== prevAb, 'Ability index 1 selection failed');
      actions.onSelectAbilityIndex(0);

      const firstAttack = stateRef.current.attackRangeTiles
        ? Array.from(stateRef.current.attackRangeTiles.values())[0]
        : null;
      if (firstAttack) {
        actions.onTileActivated(firstAttack.col, firstAttack.row);
        stepsExecuted += 1;
      }

      const prevActiveId = stateRef.current.activeUnitId;
      actions.onEndTurn();
      stepsExecuted += 1;
      assert(
        stateRef.current.activeUnitId !== prevActiveId || stateRef.current.turnNumber > 1 || stateRef.current.overlayMode !== 'none',
        'End turn did not advance battle order'
      );

      actions.onToggleAtlas();
      stepsExecuted += 1;
      assert(stateRef.current.overlayMode === 'gate_tradeoff', 'Atlas toggle did not open gate_tradeoff overlay');
      actions.onToggleAtlas();
      stepsExecuted += 1;
      assert(stateRef.current.overlayMode === 'none', 'Atlas toggle did not close overlay cleanly');

      actions.onRestart();
      stepsExecuted += 1;
      const resetSnap = getLiveStateSnapshot();
      assert(
        resetSnap && resetSnap.sector === 1 && resetSnap.turnNumber === 1 && resetSnap.overlayMode === 'none' && resetSnap.wallsBaked === 0,
        'Restart did not restore clean Sector 1 Turn 1'
      );
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }

    return {
      ok: errors.length === 0,
      skipped: false,
      stepsExecuted,
      errors,
      snapshot: getLiveStateSnapshot(),
    };
  };

  return {
    version: '1.0.0',
    shotNum,
    getLiveStateSnapshot,
    runSmokeSession,
  };
}

export function installSlipglazeSteward(context) {
  const steward = createSlipglazeSteward(context);
  if (typeof window !== 'undefined') {
    window.__SLIPGLAZE_STEWARD__ = steward;
  }
  return steward;
}
