// input.js — keyboard and mouse for the sampan. Holding Space or the
// mouse button reels; a tap casts, hooks, or confirms. Keys 1-5 move
// between spots, Q/E swap bait, B opens the market shop, J the harvest
// book, T sells the basket, M mutes and P pauses.

export function attachInput(canvas, handlers) {
  const held = { reel: false };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const code = event.code;
    if (code === 'Space') {
      event.preventDefault();
      held.reel = true;
      handlers.onPrimaryPress();
    } else if (code.startsWith('Digit')) {
      const n = Number(code.slice(5));
      if (n >= 1 && n <= 5) handlers.onSpotKey(n - 1);
    } else if (code === 'KeyQ') handlers.onBaitCycle(-1);
    else if (code === 'KeyE') handlers.onBaitCycle(1);
    else if (code === 'KeyB') handlers.onToggleShop();
    else if (code === 'KeyJ') handlers.onToggleJournal();
    else if (code === 'KeyT') handlers.onSellBasket();
    else if (code === 'KeyM') handlers.onToggleMute();
    else if (code === 'KeyP') handlers.onTogglePause();
    else if (code === 'KeyR') handlers.onRestartDay();
    else if (code === 'Enter') handlers.onConfirm();
    else if (code === 'Escape') handlers.onClosePanels();
  });

  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') held.reel = false;
  });

  canvas.addEventListener('mousedown', (event) => {
    const point = canvasPoint(event);
    held.reel = true;
    handlers.onCanvasPress(point.x, point.y);
  });
  window.addEventListener('mouseup', () => { held.reel = false; });
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    const point = canvasPoint(touch);
    held.reel = true;
    handlers.onCanvasPress(point.x, point.y);
  }, { passive: false });
  canvas.addEventListener('touchend', () => { held.reel = false; });

  return {
    isReeling() { return held.reel; },
  };
}

// Hit-test the clickable rectangles the renderer registered this frame.
export function hitButton(buttons, x, y) {
  for (let i = buttons.length - 1; i >= 0; i -= 1) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}
