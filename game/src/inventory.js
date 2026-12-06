// inventory.js — the strip at the bottom of the screen: what Wren carries,
// what the cursor is holding, and the little pictures for each object.
// One clear job: the inventory, drawn and picked from.

import { ITEMS } from './state.js';

export const STRIP = { x: 0, y: 646, w: 1280, h: 74, slot: 62, gap: 10, x0: 24 };

// Small pictogram for each item, drawn in code.
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const u = s / 48;
  ctx.lineWidth = 2.5 * u;
  ctx.strokeStyle = '#1c1a16';
  switch (id) {
    case 'oil': {
      ctx.fillStyle = '#b8a24a';
      ctx.beginPath();
      ctx.moveTo(-12 * u, -6 * u); ctx.lineTo(6 * u, -6 * u); ctx.lineTo(12 * u, 4 * u);
      ctx.lineTo(12 * u, 16 * u); ctx.lineTo(-12 * u, 16 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12 * u, 0); ctx.lineTo(20 * u, -8 * u); ctx.stroke();
      ctx.fillStyle = '#8a6a2a';
      ctx.fillRect(-4 * u, -12 * u, 8 * u, 6 * u);
      break;
    }
    case 'key': {
      ctx.fillStyle = '#e8c96a';
      ctx.beginPath(); ctx.arc(-6 * u, -6 * u, 7 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -6 * u); ctx.lineTo(18 * u, -6 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12 * u, -6 * u); ctx.lineTo(12 * u, 2 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18 * u, -6 * u); ctx.lineTo(18 * u, 2 * u); ctx.stroke();
      break;
    }
    case 'chart': {
      ctx.fillStyle = '#f2e6c8';
      ctx.fillRect(-14 * u, -16 * u, 28 * u, 32 * u); ctx.strokeRect(-14 * u, -16 * u, 28 * u, 32 * u);
      ctx.strokeStyle = '#4a6a8a';
      ctx.beginPath(); ctx.moveTo(-10 * u, 6 * u); ctx.quadraticCurveTo(0, -10 * u, 10 * u, -2 * u); ctx.stroke();
      ctx.fillStyle = '#8a2f2f';
      ctx.beginPath(); ctx.arc(6 * u, -6 * u, 2.5 * u, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'matches': {
      ctx.fillStyle = '#8a2f2f';
      ctx.fillRect(-14 * u, -10 * u, 28 * u, 20 * u); ctx.strokeRect(-14 * u, -10 * u, 28 * u, 20 * u);
      ctx.fillStyle = '#f2e6c8';
      ctx.fillRect(-14 * u, -4 * u, 28 * u, 8 * u);
      ctx.strokeStyle = '#c9a86a';
      ctx.beginPath(); ctx.moveTo(-8 * u, -14 * u); ctx.lineTo(-8 * u, -8 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -14 * u); ctx.lineTo(0, -8 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8 * u, -14 * u); ctx.lineTo(8 * u, -8 * u); ctx.stroke();
      break;
    }
    case 'lantern': {
      ctx.fillStyle = '#ffe6a3';
      ctx.fillRect(-8 * u, -12 * u, 16 * u, 24 * u); ctx.strokeRect(-8 * u, -12 * u, 16 * u, 24 * u);
      ctx.fillStyle = '#3a3f4d';
      ctx.fillRect(-10 * u, -16 * u, 20 * u, 5 * u);
      ctx.fillRect(-10 * u, 12 * u, 20 * u, 5 * u);
      ctx.beginPath(); ctx.arc(0, -16 * u, 5 * u, Math.PI, 0); ctx.stroke();
      break;
    }
    case 'hook': {
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.arc(0, 2 * u, 10 * u, Math.PI * 1.15, Math.PI * 2.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9 * u, -4 * u); ctx.lineTo(9 * u, -16 * u); ctx.stroke();
      break;
    }
    case 'wick': {
      ctx.strokeStyle = '#d8d2e8';
      ctx.lineWidth = 3 * u;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(0, 0, (6 + i * 5) * u, 0.3, Math.PI * 1.7); ctx.stroke();
      }
      ctx.fillStyle = '#ffe6a3';
      ctx.beginPath(); ctx.arc(14 * u, -12 * u, 3 * u, 0, Math.PI * 2); ctx.fill();
      break;
    }
    default: {
      ctx.fillStyle = '#888';
      ctx.fillRect(-10 * u, -10 * u, 20 * u, 20 * u);
    }
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  const s = STRIP;
  ctx.save();
  // Strip background.
  ctx.fillStyle = 'rgba(16, 18, 26, 0.92)';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(s.x, s.y, s.w, 3);
  // Label.
  ctx.fillStyle = '#c9c2b0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('WREN’S POCKETS', s.x0, s.y + 20);
  // Slots.
  const slots = 8;
  for (let i = 0; i < slots; i++) {
    const x = 210 + i * (s.slot + s.gap);
    const y = s.y + 8;
    const id = state.inventory[i];
    ctx.fillStyle = id === state.selectedItem ? '#3a2f1c' : '#23242e';
    ctx.fillRect(x, y, s.slot, s.slot - 4);
    ctx.strokeStyle = id === state.selectedItem ? '#ffe6a3' : '#4a4a55';
    ctx.lineWidth = id === state.selectedItem ? 3 : 1.5;
    ctx.strokeRect(x, y, s.slot, s.slot - 4);
    if (id) {
      drawItemIcon(ctx, id, x + s.slot / 2, y + (s.slot - 4) / 2, 40);
      ctx.fillStyle = '#c9c2b0';
      ctx.font = '10px Georgia, serif';
      const name = ITEMS[id].name;
      const tw = ctx.measureText(name).width;
      ctx.fillText(name, x + (s.slot - tw) / 2, y + s.slot - 10);
    }
  }
  // Objective, top-right of the strip.
  ctx.fillStyle = '#ffe6a3';
  ctx.font = 'bold 13px Georgia, serif';
  const obj = `◆ ${state.objective}`;
  const tw = ctx.measureText(obj).width;
  ctx.fillText(obj, s.w - tw - 24, s.y + 20);
  ctx.restore();
}

// Which inventory slot (if any) sits under a canvas point?
export function inventorySlotAt(state, mx, my) {
  const s = STRIP;
  if (my < s.y + 8 || my > s.y + s.slot - 4 + 8) return -1;
  for (let i = 0; i < 8; i++) {
    const x = 210 + i * (s.slot + s.gap);
    if (mx >= x && mx <= x + s.slot) return i;
  }
  return -1;
}
