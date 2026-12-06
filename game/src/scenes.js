// scenes.js — Fogwick's three places: the workshop, the quay, the Harbour Lamp.
// One clear job: say what is in each scene, where its hotspots are, and how it looks.

import {
  paintSky, paintFog, paintWater, paintLampGlow, paintLampPost,
  paintWren, paintTobin, paintFerryman, paintHotspotMarker,
} from './paint.js';

export const FLOOR_Y = 600;
export const W = 1280;
export const H = 720;

// --- Hotspot tables ---------------------------------------------------------
// Each hotspot: id, rect, label, walkTo (floor x Wren walks to), and the verb
// the cursor shows. Visibility is decided by visible(state).

function hs(id, x, y, w, h, label, verb, walkTo, visible) {
  return { id, x, y, w, h, label, verb, walkTo, visible: visible || (() => true) };
}

export function hotspotsFor(state) {
  if (state.scene === 'workshop') {
    return [
      hs('drawer', 150, 470, 150, 130, 'Stuck drawer', 'Open', 240),
      hs('workbench', 350, 430, 260, 170, 'Workbench', 'Look at', 470),
      hs('tobin', 720, 430, 110, 170, 'Old Tobin', 'Talk to', 700),
      hs('rhymeboard', 880, 300, 180, 120, 'Rhyme board', 'Read', 960),
      hs('walllamp', 560, 300, 90, 100, 'Wall lamp', 'Look at', 600),
      hs('window', 60, 280, 120, 130, 'Foggy window', 'Look at', 130),
      hs('door', 1140, 380, 100, 220, 'Door to the quay', 'Go out', 1140),
    ];
  }
  if (state.scene === 'quay') {
    return [
      hs('gate', 30, 380, 90, 220, 'Harbour gate', 'Enter', 80),
      hs('crate', 150, 520, 130, 90, 'Old crate', 'Open', 210),
      hs('lamp-gull', 260, 300, 120, 300, 'Gull Lamp', 'Light', 300),
      hs('tidebell', 540, 240, 90, 120, 'Tide bell', 'Ring', 580),
      hs('lamp-bell', 600, 300, 120, 300, 'Bell Lamp', 'Light', 640),
      hs('lamp-salt', 940, 300, 120, 300, 'Salt Lamp', 'Light', 980),
      hs('boat', 1010, 330, 220, 110, 'Bram’s ferry', 'Look at', 1080),
      hs('bram', 1120, 420, 110, 180, 'Bram the ferryman', 'Talk to', 1080),
    ];
  }
  // harbour
  return [
    hs('backdoor', 80, 400, 110, 200, 'Back to the quay', 'Go back', 130),
    hs('greatlamp', 560, 120, 160, 480, 'The Harbour Lamp', 'Light', 640),
    hs('wick', 600, 430, 90, 110, 'Wick housing', 'Open', 640),
    hs('plaque', 1000, 300, 160, 130, 'Brass plaque', 'Read', 1060),
  ];
}

export function hotspotAt(state, mx, my) {
  const list = hotspotsFor(state).filter((h) => h.visible(state));
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) return h;
  }
  return null;
}

// --- Background painting ----------------------------------------------------

function paintWorkshop(ctx, state, t) {
  // Warm interior: timber walls, plank floor.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a2a1e');
  g.addColorStop(0.6, '#4a3524');
  g.addColorStop(1, '#2c1f16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Wall planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 460; y += 46) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Window with fog light.
  ctx.fillStyle = '#0f1420';
  ctx.fillRect(56, 276, 128, 138);
  const wg = ctx.createLinearGradient(60, 280, 180, 410);
  wg.addColorStop(0, '#8a7a68');
  wg.addColorStop(1, '#3a3f52');
  ctx.fillStyle = wg;
  ctx.fillRect(64, 284, 112, 122);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 6;
  ctx.strokeRect(56, 276, 128, 138);
  ctx.beginPath(); ctx.moveTo(120, 284); ctx.lineTo(120, 406); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, 345); ctx.lineTo(176, 345); ctx.stroke();
  // Hanging wall lamp (lit).
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(605, 300); ctx.lineTo(605, 330); ctx.stroke();
  ctx.fillStyle = '#ffe6a3';
  ctx.beginPath(); ctx.moveTo(590, 330); ctx.lineTo(620, 330); ctx.lineTo(614, 366); ctx.lineTo(596, 366); ctx.closePath(); ctx.fill();
  paintLampGlow(ctx, 605, 348, 130, t, 0.8);
  // Rhyme board.
  ctx.fillStyle = '#6b5a41';
  ctx.fillRect(880, 300, 180, 120);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.strokeRect(880, 300, 180, 120);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('“Gull first, then Bell,', 892, 352);
  ctx.fillText('Salt last — so the', 892, 372);
  ctx.fillText('ships find their way.”', 892, 392);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('— the lamplighters’ rhyme', 892, 410);
  // Workbench with tools and jars.
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(350, 520, 260, 26);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(360, 546, 14, 54);
  ctx.fillRect(586, 546, 14, 54);
  ctx.fillStyle = '#c96f3f';
  ctx.fillRect(380, 492, 60, 28);
  ctx.fillStyle = '#8a9ab0';
  ctx.fillRect(460, 500, 90, 20);
  ctx.fillStyle = '#d8c890';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(560 + i * 4, 496, 3, 24);
  }
  // Shelves with jars.
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(340, 380, 260, 10);
  ctx.fillStyle = '#7a6a8a';
  ctx.fillRect(360, 350, 26, 30);
  ctx.fillStyle = '#8a7a5a';
  ctx.fillRect(400, 348, 26, 32);
  ctx.fillStyle = '#6a8a7a';
  ctx.fillRect(440, 352, 26, 28);
  // Stuck drawer (under the bench's left side).
  ctx.fillStyle = state.flags.drawerOpen ? '#7a5a38' : '#5a4028';
  ctx.fillRect(150, 470, 150, 130);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.strokeRect(150, 470, 150, 130);
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(160, 480, 130, 40);
  } else {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(225, 535, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('STUCK', 205, 590);
  }
  // Rug.
  ctx.fillStyle = '#5c2e2e';
  ctx.beginPath(); ctx.ellipse(640, 640, 260, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a3a3a';
  ctx.beginPath(); ctx.ellipse(640, 640, 200, 18, 0, 0, Math.PI * 2); ctx.fill();
  // Door to the quay.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(1140, 380, 100, 220);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 5;
  ctx.strokeRect(1140, 380, 100, 220);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(1228, 500, 6, 0, Math.PI * 2); ctx.fill();
  // Tobin stands by his chair.
  paintTobin(ctx, 775, FLOOR_Y, t);
  paintFog(ctx, W, H, t, 0.35);
}

function paintQuay(ctx, state, t) {
  paintSky(ctx, W, H, t);
  // Far rooftops across the water.
  ctx.fillStyle = '#232a3d';
  for (let i = 0; i < 9; i++) {
    const x = i * 150 + 20;
    const hgt = 60 + ((i * 53) % 70);
    ctx.fillRect(x, 300 - hgt, 110, hgt);
    ctx.beginPath();
    ctx.moveTo(x - 6, 300 - hgt);
    ctx.lineTo(x + 55, 300 - hgt - 26);
    ctx.lineTo(x + 116, 300 - hgt);
    ctx.closePath();
    ctx.fill();
    if (i % 3 === 0) {
      ctx.fillStyle = 'rgba(255, 220, 140, 0.8)';
      ctx.fillRect(x + 40, 300 - hgt + 18, 10, 12);
      ctx.fillStyle = '#232a3d';
    }
  }
  paintWater(ctx, 0, 300, W, 130, t);
  // Bram's ferry moored at the right.
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.moveTo(1010, 360);
  ctx.lineTo(1230, 360);
  ctx.lineTo(1200, 400);
  ctx.lineTo(1040, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(1080, 330, 8, 34);
  ctx.fillRect(1160, 330, 8, 34);
  ctx.fillStyle = '#c9c2b0';
  ctx.beginPath();
  ctx.moveTo(1084, 332);
  ctx.lineTo(1164, 332);
  ctx.lineTo(1124, 300);
  ctx.closePath();
  ctx.fill();
  // Stone quay.
  const g = ctx.createLinearGradient(0, 430, 0, H);
  g.addColorStop(0, '#4a4a52');
  g.addColorStop(1, '#2e2e36');
  ctx.fillStyle = g;
  ctx.fillRect(0, 430, W, H - 430);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 460; y < H; y += 44) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let x = 80; x < W; x += 130) {
    ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(x, H); ctx.stroke();
  }
  // Tide bell on its post.
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(585, 240); ctx.lineTo(585, 360); ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(585, 268, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(578, 286, 14, 8);
  // Harbour gate, far left.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(30, 380, 90, 220);
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 5;
  ctx.strokeRect(30, 380, 90, 220);
  ctx.strokeStyle = '#6a6a72';
  ctx.lineWidth = 3;
  for (let y = 396; y < 590; y += 24) {
    ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(110, y); ctx.stroke();
  }
  // Old crate.
  ctx.fillStyle = '#6a4a28';
  ctx.fillRect(150, 520, 130, 80);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.strokeRect(150, 520, 130, 80);
  ctx.beginPath(); ctx.moveTo(150, 520); ctx.lineTo(280, 600); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(280, 520); ctx.lineTo(150, 600); ctx.stroke();
  if (state.flags.crateOpen) {
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(160, 528, 110, 18);
  }
  // The three quay lamps: Gull, Bell, Salt.
  const lit = state.flags.lampsLit;
  paintLampPost(ctx, 300, FLOOR_Y, 190, lit.includes('gull'), t, 'GULL');
  paintLampPost(ctx, 640, FLOOR_Y, 190, lit.includes('bell'), t, 'BELL');
  paintLampPost(ctx, 980, FLOOR_Y, 190, lit.includes('salt'), t, 'SALT');
  // Bram waits by his ferry.
  paintFerryman(ctx, 1175, FLOOR_Y, t);
  paintFog(ctx, W, H, t, 0.9);
}

function paintHarbour(ctx, state, t) {
  // Night is deeper here: the great lamp is the only light.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0e1424');
  g.addColorStop(0.6, '#1d2438');
  g.addColorStop(1, '#3a2c33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,240,0.7)';
  for (let i = 0; i < 40; i++) {
    const x = ((i * 211.7) % 1000) / 1000 * W;
    const y = ((i * 97.3) % 260) / 1000 * H;
    ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.5 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Sea at the back.
  paintWater(ctx, 0, 380, W, 120, t);
  // The great lamp tower.
  ctx.fillStyle = '#3a3f4d';
  ctx.fillRect(580, 260, 120, 340);
  ctx.fillStyle = '#2a2f3d';
  ctx.fillRect(560, 240, 160, 24);
  ctx.fillRect(548, 580, 184, 20);
  // Stairs and brick lines.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 300; y < 580; y += 40) {
    ctx.beginPath(); ctx.moveTo(580, y); ctx.lineTo(700, y); ctx.stroke();
  }
  // Glass lamp room.
  const lit = state.flags.harbourLit;
  ctx.fillStyle = lit ? '#ffe6a3' : '#1a2030';
  ctx.fillRect(588, 150, 104, 92);
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 5;
  ctx.strokeRect(588, 150, 104, 92);
  ctx.beginPath(); ctx.moveTo(640, 150); ctx.lineTo(640, 242); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(588, 196); ctx.lineTo(692, 196); ctx.stroke();
  // Roof cap.
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.moveTo(576, 150);
  ctx.lineTo(640, 108);
  ctx.lineTo(704, 150);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    paintLampGlow(ctx, 640, 196, 320, t, 1);
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath();
    ctx.arc(640, 196, 16 + Math.sin(t * 8) * 2, 0, Math.PI * 2);
    ctx.fill();
    // Beams sweeping the water.
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffe6a3';
    const ang = Math.sin(t * 0.4) * 0.5;
    ctx.translate(640, 196);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(700, -60);
    ctx.lineTo(700, 60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Wick housing door on the tower base.
  ctx.fillStyle = state.flags.wickFitted ? '#c9c2b0' : '#4a3524';
  ctx.fillRect(610, 460, 60, 90);
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 3;
  ctx.strokeRect(610, 460, 60, 90);
  // Back door.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(80, 400, 110, 200);
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 5;
  ctx.strokeRect(80, 400, 110, 200);
  // Brass plaque.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(1000, 300, 160, 130);
  ctx.strokeStyle = '#3a2c10';
  ctx.lineWidth = 4;
  ctx.strokeRect(1000, 300, 160, 130);
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('HARBOUR LAMP', 1022, 330);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Lit 1847. Never', 1022, 354);
  ctx.fillText('dark on a night', 1022, 372);
  ctx.fillText('a ship is due.', 1022, 390);
  // Rocky ground.
  ctx.fillStyle = '#26262e';
  ctx.fillRect(0, 600, W, 120);
  ctx.fillStyle = '#34343c';
  for (let i = 0; i < 14; i++) {
    const x = (i * 97) % W;
    ctx.beginPath(); ctx.ellipse(x, 640 + (i % 3) * 22, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  paintFog(ctx, W, H, t, 0.7);
}

// --- Scene render -----------------------------------------------------------

export function paintScene(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === 'workshop') paintWorkshop(ctx, state, t);
  else if (state.scene === 'quay') paintQuay(ctx, state, t);
  else paintHarbour(ctx, state, t);

  // Wren.
  const p = state.player;
  const bob = p.walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 1.6) * 1;
  paintWren(ctx, p.x, FLOOR_Y, p.facing, bob, state.flags.lanternLit);

  // Hotspot markers + labels.
  const list = hotspotsFor(state).filter((h) => h.visible(state));
  for (const h of list) {
    const cx = h.x + h.w / 2;
    const cy = h.y + 8;
    paintHotspotMarker(ctx, cx, cy, t, h.id === state.hoverHotspot);
    if (state.labelsOn || h.id === state.hoverHotspot) {
      ctx.font = 'bold 13px Georgia, serif';
      const tw = ctx.measureText(h.label).width;
      const lx = Math.max(8, Math.min(W - tw - 12, cx - tw / 2 - 6));
      ctx.fillStyle = 'rgba(20,22,31,0.85)';
      ctx.fillRect(lx, cy + 12, tw + 12, 20);
      ctx.fillStyle = '#ffe6a3';
      ctx.fillText(h.label, lx + 6, cy + 26);
    }
  }
}
