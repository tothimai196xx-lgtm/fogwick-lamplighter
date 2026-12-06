// main.js — boots the game, runs the loop, and draws the chrome around the
// scene: title bar, dialogue box, cursor label, and the carried item.
// One clear job: the frame.

import { freshState, ITEMS } from './state.js';
import { paintScene, hotspotsFor, W, H } from './scenes.js';
import { drawInventory, drawItemIcon } from './inventory.js';
import { attachInput, updateWalking } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = freshState();
attachInput(canvas, state);

// Screenshot staging: ?shot=start|play|end|night presets a real game state.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(state, shot);

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time = now / 1000;
  updateWalking(state, dt);
  paintScene(ctx, state, state.time);
  drawTopBar(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawCursorLabel(ctx, state);
  requestAnimationFrame(frame);
}

function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 18, 26, 0.92)';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(0, 46, W, 2);
  ctx.fillStyle = '#ffe6a3';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('THE LAST LAMPLIGHTER OF FOGWICK', 20, 29);
  ctx.fillStyle = '#8a8a92';
  ctx.font = '13px Georgia, serif';
  const sceneName = state.scene === 'workshop' ? '— Tobin’s Workshop' : state.scene === 'quay' ? '— Fogwick Quay' : '— The Harbour Lamp';
  ctx.fillText(sceneName, 430, 29);
  // Buttons: Hint, Sound, Restart.
  const buttons = [
    { id: 'hint', label: '? Hint', rect: { x: 960, y: 8, w: 76, h: 30 } },
    { id: 'mute', label: state.muted ? 'Sound: off' : 'Sound: on', rect: { x: 1044, y: 8, w: 96, h: 30 } },
    { id: 'restart', label: 'Restart', rect: { x: 1148, y: 8, w: 76, h: 30 } },
  ];
  ctx.font = 'bold 13px Georgia, serif';
  for (const b of buttons) {
    ctx.fillStyle = '#23242e';
    ctx.fillRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h);
    ctx.fillStyle = '#ffe6a3';
    const tw = ctx.measureText(b.label).width;
    ctx.fillText(b.label, b.rect.x + (b.rect.w - tw) / 2, b.rect.y + 20);
  }
  state.ui.hintRect = buttons[0].rect;
  state.ui.muteRect = buttons[1].rect;
  state.ui.restartRect = buttons[2].rect;
  ctx.restore();
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  state.ui.choiceRects = [];
  if (!d) return;
  const line = d.lines[d.i];
  const box = { x: 140, y: 56, w: 1000, h: 162 };
  ctx.save();
  ctx.fillStyle = 'rgba(12, 14, 22, 0.94)';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  // Speaker tag.
  const who = line.who || d.speaker || 'Wren';
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(who.toUpperCase(), box.x + 20, box.y + 28);
  // Wrapped text.
  ctx.fillStyle = '#f2ead8';
  ctx.font = '17px Georgia, serif';
  const words = line.text.split(' ');
  let row = '';
  let y = box.y + 58;
  const maxW = box.w - 40;
  for (const word of words) {
    const test = row ? `${row} ${word}` : word;
    if (ctx.measureText(test).width > maxW) {
      ctx.fillText(row, box.x + 20, y);
      row = word;
      y += 24;
    } else row = test;
  }
  ctx.fillText(row, box.x + 20, y);
  // Choices, or the continue hint.
  if (d.choices && d.choices.length && d.i === d.lines.length - 1) {
    let cx = box.x + 20;
    const cy = box.y + box.h - 42;
    ctx.font = 'bold 14px Georgia, serif';
    for (const c of d.choices) {
      const tw = ctx.measureText(c.label).width;
      const rect = { x: cx, y: cy, w: tw + 28, h: 30 };
      ctx.fillStyle = '#3a2f1c';
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.strokeStyle = '#ffe6a3';
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
      ctx.fillStyle = '#ffe6a3';
      ctx.fillText(c.label, rect.x + 14, rect.y + 20);
      state.ui.choiceRects.push({ rect, run: c.run });
      cx += rect.w + 12;
    }
  } else {
    ctx.fillStyle = '#8a8a92';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('click to continue ▸', box.x + box.w - 140, box.y + box.h - 14);
    if (d.lines.length > 1) {
      ctx.fillText(`${d.i + 1}/${d.lines.length}`, box.x + 20, box.y + box.h - 14);
    }
  }
  ctx.restore();
}

function drawCursorLabel(ctx, state) {
  const m = state.mouse;
  if (!m) return;
  // The carried item follows the cursor.
  if (state.selectedItem) {
    drawItemIcon(ctx, state.selectedItem, m.x, m.y - 14, 34);
  }
  const h = state.hoverHotspot
    ? { label: hotspotLabel(state, state.hoverHotspot) }
    : null;
  if (!h) return;
  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  const tw = ctx.measureText(h.label).width;
  const x = Math.min(W - tw - 16, Math.max(8, m.x + 16));
  const y = Math.max(56, m.y - 28);
  ctx.fillStyle = 'rgba(20,22,31,0.9)';
  ctx.fillRect(x - 6, y - 16, tw + 12, 22);
  ctx.fillStyle = '#ffe6a3';
  ctx.fillText(h.label, x, y);
  ctx.restore();
}

function hotspotLabel(state, id) {
  const found = hotspotsFor(state).find((x) => x.id === id);
  if (!found) return id;
  if (state.selectedItem) return `Use ${ITEMS[state.selectedItem].name} on ${found.label}`;
  return `${found.verb}: ${found.label}`;
}

requestAnimationFrame(frame);
