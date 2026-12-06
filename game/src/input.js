// input.js — mouse, keyboard and the walk-then-act rule: Wren walks to what you
// click, and only then does it. One clear job: turn gestures into game actions.

import { hotspotAt, FLOOR_Y } from './scenes.js';
import { inventorySlotAt } from './inventory.js';
import { clickHotspot, useItemOn } from './puzzles.js';
import { sfx, unlockAudio } from './audio.js';
import { ITEMS } from './state.js';

function toCanvas(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (canvas.width / r.width),
    y: (e.clientY - r.top) * (canvas.height / r.height),
  };
}

export function attachInput(canvas, state) {
  state.mouse = { x: 0, y: 0 };
  state.hoverHotspot = null;
  state.ui = { choiceRects: [], hintRect: null, muteRect: null, restartRect: null };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(canvas, e);
    state.mouse = p;
    state.hoverHotspot = hotspotAt(state, p.x, p.y)?.id || null;
    canvas.style.cursor = state.hoverHotspot ? 'pointer' : 'default';
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (state.selectedItem) {
      state.selectedItem = null;
      sfx('click');
    }
  });

  canvas.addEventListener('click', (e) => {
    unlockAudio();
    const p = toCanvas(canvas, e);
    state.mouse = p;

    // Top-bar buttons first.
    if (state.ui.hintRect && inside(p, state.ui.hintRect)) return showHint(state);
    if (state.ui.muteRect && inside(p, state.ui.muteRect)) {
      state.muted = !state.muted;
      window.__fogwickMuted = state.muted;
      return;
    }
    if (state.ui.restartRect && inside(p, state.ui.restartRect)) {
      window.location.reload();
      return;
    }

    // Dialogue open: choices first, else advance the line.
    if (state.dialogue) {
      for (const c of state.ui.choiceRects) {
        if (inside(p, c.rect)) {
          sfx('click');
          state.ui.choiceRects = [];
          c.run();
          return;
        }
      }
      advanceDialogue(state);
      return;
    }

    // Inventory strip: pick up / put away an item.
    const slot = inventorySlotAt(state, p.x, p.y);
    if (slot >= 0) {
      const id = state.inventory[slot];
      if (id) {
        state.selectedItem = state.selectedItem === id ? null : id;
        sfx('click');
      }
      return;
    }

    // Hotspot: walk there, then act.
    const h = hotspotAt(state, p.x, p.y);
    if (h) {
      const item = state.selectedItem;
      state.pendingAction = { kind: item ? 'use' : 'click', hotspotId: h.id, itemId: item || null };
      walkTo(state, h.walkTo);
      return;
    }

    // Empty floor: just walk.
    if (p.y > 430 && p.y < 646) {
      state.pendingAction = null;
      walkTo(state, clampX(p.x));
    }
  });

  // Keyboard: arrows/WASD walk, Space/Enter advances dialogue, Esc puts the item away.
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      state.selectedItem = null;
      state.dialogue = null;
      return;
    }
    if (state.dialogue && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      advanceDialogue(state);
      return;
    }
    const step = e.shiftKey ? 90 : 45;
    if (e.key === 'ArrowLeft' || e.key === 'a') { state.pendingAction = null; walkTo(state, state.player.x - step); }
    if (e.key === 'ArrowRight' || e.key === 'd') { state.pendingAction = null; walkTo(state, state.player.x + step); }
  });
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function clampX(x) {
  return Math.max(40, Math.min(1240, x));
}

export function walkTo(state, x) {
  const p = state.player;
  p.tx = clampX(x);
  p.facing = p.tx >= p.x ? 1 : -1;
  p.walking = true;
}

// One frame of walking. Runs the pending action the moment Wren arrives.
export function updateWalking(state, dt) {
  const p = state.player;
  if (!p.walking) return;
  const speed = 260; // px per second: brisk, never waiting around
  const dx = p.tx - p.x;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    p.x = p.tx;
    p.walking = false;
    if (state.pendingAction) {
      const a = state.pendingAction;
      state.pendingAction = null;
      if (a.kind === 'use') useItemOn(state, a.itemId, a.hotspotId);
      else clickHotspot(state, a.hotspotId);
    }
    return;
  }
  p.x += Math.sign(dx) * step;
  p.facing = Math.sign(dx);
}

export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return;
  sfx('talk');
  if (d.i < d.lines.length - 1) {
    d.i += 1;
    return;
  }
  // Last line: if choices exist, keep the box open on them; else close.
  if (d.choices && d.choices.length) return;
  state.dialogue = null;
}

function showHint(state) {
  state.flags.hintsUsed += 1;
  sfx('talk');
  const f = state.flags;
  let text = 'Look around. Every hotspot answers back — and the rhyme board never lies.';
  if (!f.drawerOpen) text = 'Hint: the drawer is stuck since the flood of ’49. Oil loosens old wood — and you started with an Oil Can.';
  else if (!f.hasLantern) text = 'Hint: show Tobin what the drawer hid. A lamplighter’s apprentice carries the Brass Key.';
  else if (f.lampsLit.length < 3) text = `Hint: the rhyme is Gull, Bell, Salt — in that order. Light them with the Storm Lantern. So far: ${f.lampsLit.length} of 3.`;
  else if (!f.harbourLit) text = 'Hint: the Harbour Lamp’s door takes the Brass Key. Its wick is drowned — Bram the ferryman knows where a dry one is.';
  else text = 'Hint: Fogwick is lit. Enjoy the ending — or play again and find the Silver Wick.';
  state.dialogue = { speaker: '', lines: [{ who: 'Hint', text }], i: 0, choices: null };
}
