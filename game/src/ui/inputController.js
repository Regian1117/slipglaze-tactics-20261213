export function bindTacticalInputs(canvas, stateRef, actions) {
  const onMove = (event) => handleCanvasPointerMove(event, canvas, stateRef, actions);
  const onClick = (event) => handleCanvasClick(event, canvas, stateRef, actions);
  const onTouch = (event) => handleCanvasTouch(event, canvas, stateRef, actions);
  const onKeyDown = (event) => handleKeyboardShortcut(event, stateRef, actions);

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('touchstart', onTouch, { passive: false });
  window.addEventListener('keydown', onKeyDown);

  return () => {
    canvas.removeEventListener('mousemove', onMove);
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('touchstart', onTouch);
    window.removeEventListener('keydown', onKeyDown);
  };
}

export function eventToCanvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

export function handleCanvasPointerMove(event, canvas, stateRef, actions) {
  const state = stateRef.current;
  const layout = stateRef.layout;
  if (!state || !layout) return;
  const pt = eventToCanvasPoint(event, canvas);
  const hit = actions.hitTest(layout, state.board, pt.x, pt.y);
  if (!hit) return;
  state.userInteracted = true;
  const prev = state.cursor;
  if (!prev || prev.col !== hit.col || prev.row !== hit.row) {
    state.cursor = hit;
    actions.onCursorChanged(hit.col, hit.row);
  }
}

export function handleCanvasClick(event, canvas, stateRef, actions) {
  const state = stateRef.current;
  const layout = stateRef.layout;
  if (!state || !layout) return;
  state.userInteracted = true;
  actions.unlockAudio();
  const pt = eventToCanvasPoint(event, canvas);
  const hit = actions.hitTest(layout, state.board, pt.x, pt.y);
  if (!hit) return;
  state.cursor = hit;
  actions.onTileActivated(hit.col, hit.row);
}

export function handleCanvasTouch(event, canvas, stateRef, actions) {
  if (!event.touches || event.touches.length === 0) return;
  event.preventDefault();
  const touch = event.touches[0];
  handleCanvasClick({ clientX: touch.clientX, clientY: touch.clientY }, canvas, stateRef, actions);
}

export function handleKeyboardShortcut(event, stateRef, actions) {
  const state = stateRef.current;
  if (!state) return;
  state.userInteracted = true;
  actions.unlockAudio();
  const key = event.key;
  if (key === 'ArrowRight' || key === 'd' || key === 'D') {
    event.preventDefault();
    moveCursorByDelta(state, 1, 0, actions);
  } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
    event.preventDefault();
    moveCursorByDelta(state, -1, 0, actions);
  } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
    event.preventDefault();
    moveCursorByDelta(state, 0, 1, actions);
  } else if (key === 'ArrowUp' || key === 'w' || key === 'W') {
    event.preventDefault();
    moveCursorByDelta(state, 0, -1, actions);
  } else if (key === 'Enter' || key === 'e' || key === 'E') {
    event.preventDefault();
    if (state.cursor) actions.onTileActivated(state.cursor.col, state.cursor.row);
  } else if (key === 'Tab') {
    event.preventDefault();
    if (actions.onCycleTargetOrUnit) actions.onCycleTargetOrUnit();
  } else if (key === '1' || key === '2' || key === '3') {
    actions.onSelectAbilityIndex(Number(key) - 1);
  } else if (key === 'z' || key === 'Z') {
    actions.onUndoMove();
  } else if (key === 'c' || key === 'C') {
    actions.onToggleAtlas();
  } else if (key === ' ') {
    event.preventDefault();
    actions.onEndTurn();
  } else if (key === 'r' || key === 'R') {
    actions.onRestart();
  }
}

export function moveCursorByDelta(state, dc, dr, actions) {
  const cur = state.cursor || { col: 0, row: 0 };
  const col = Math.max(0, Math.min(state.board.cols - 1, cur.col + dc));
  const row = Math.max(0, Math.min(state.board.rows - 1, cur.row + dr));
  state.cursor = { col, row };
  actions.onCursorChanged(col, row);
}
