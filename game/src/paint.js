// paint.js — every picture in Fogwick is drawn here, in code: skies, fog,
// lamplight, water, and the people. No image files: the art is the code.

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

// Dusk sky: deep indigo up top, ember orange at the horizon.
export function paintSky(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1a2340');
  g.addColorStop(0.45, '#3a2f56');
  g.addColorStop(0.75, '#8a4a3a');
  g.addColorStop(1, '#c97e46');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Low sun, half drowned in fog.
  const sg = ctx.createRadialGradient(w * 0.72, h * 0.62, 4, w * 0.72, h * 0.62, 120);
  sg.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sg.addColorStop(0.4, 'rgba(255, 170, 90, 0.45)');
  sg.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, w, h);
  // A few early stars.
  ctx.fillStyle = 'rgba(255,255,240,0.8)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 197.3) % 1000) / 1000 * w;
    const y = ((i * 89.7) % 300) / 1000 * h;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = 0.25 + 0.45 * tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

// Drifting fog bands across the lower scene.
export function paintFog(ctx, w, h, t, strength = 1) {
  for (let i = 0; i < 4; i++) {
    const y = h * (0.55 + i * 0.11);
    const x = ((t * (12 + i * 7)) % (w * 1.6)) - w * 0.3;
    const g = ctx.createLinearGradient(x - 260, 0, x + 260, 0);
    g.addColorStop(0, 'rgba(200,205,220,0)');
    g.addColorStop(0.5, `rgba(200,205,220,${0.10 * strength})`);
    g.addColorStop(1, 'rgba(200,205,220,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 260, y - 18, 520, 36);
  }
}

// Warm radial glow of a lit lamp. x,y is the flame point.
export function paintLampGlow(ctx, x, y, r, t, warm = 1) {
  const flick = 1 + 0.06 * Math.sin(t * 9 + x) + 0.04 * Math.sin(t * 23 + y);
  const g = ctx.createRadialGradient(x, y, 4, x, y, r * flick);
  g.addColorStop(0, `rgba(255, 224, 150, ${0.85 * warm})`);
  g.addColorStop(0.35, `rgba(255, 190, 90, ${0.35 * warm})`);
  g.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * flick, 0, Math.PI * 2);
  ctx.fill();
}

// A classic harbour lamp post with a glass head. lit=true paints flame + glow.
export function paintLampPost(ctx, x, baseY, h, lit, t, label) {
  ctx.save();
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, baseY - h);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, baseY - h);
  ctx.quadraticCurveTo(x + 26, baseY - h - 6, x + 30, baseY - h + 26);
  ctx.stroke();
  // Glass head.
  const hx = x + 30;
  const hy = baseY - h + 34;
  ctx.fillStyle = lit ? '#ffe6a3' : '#2a2f3d';
  ctx.beginPath();
  ctx.moveTo(hx - 13, hy + 12);
  ctx.lineTo(hx - 9, hy - 14);
  ctx.lineTo(hx + 9, hy - 14);
  ctx.lineTo(hx + 13, hy + 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx - 14, hy - 14);
  ctx.lineTo(hx + 14, hy - 14);
  ctx.stroke();
  if (lit) {
    paintLampGlow(ctx, hx, hy, 150, t);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(hx, hy, 5 + Math.sin(t * 11 + x) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (label) {
    ctx.fillStyle = 'rgba(20,22,31,0.85)';
    ctx.font = 'bold 13px Georgia, serif';
    const tw = ctx.measureText(label).width;
    ctx.fillRect(x - tw / 2 - 6, baseY + 8, tw + 12, 20);
    ctx.fillStyle = '#ffe6a3';
    ctx.fillText(label, x - tw / 2, baseY + 22);
  }
  ctx.restore();
}

// Wren, the lamplighter's apprentice: hooded, lantern in hand, reads by silhouette.
export function paintWren(ctx, x, y, facing, bob, lit) {
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Cloak.
  ctx.fillStyle = '#274b5f';
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(14, -52, 15, -30);
  ctx.lineTo(18, 0);
  ctx.lineTo(-18, 0);
  ctx.lineTo(-15, -30);
  ctx.quadraticCurveTo(-14, -52, 0, -58);
  ctx.closePath();
  ctx.fill();
  // Hood + face.
  ctx.fillStyle = '#1d3a4a';
  ctx.beginPath();
  ctx.arc(0, -62, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(4, -61, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d3a4a';
  ctx.beginPath();
  ctx.arc(2, -63, 9, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  // Scarf.
  ctx.fillStyle = '#c96f3f';
  ctx.fillRect(-10, -50, 20, 5);
  ctx.fillRect(6, -50, 5, 14);
  // Lantern arm.
  ctx.strokeStyle = '#1d3a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, -40);
  ctx.lineTo(24, -34);
  ctx.stroke();
  // Hand lantern.
  ctx.fillStyle = lit ? '#ffe6a3' : '#3a3f4d';
  ctx.fillRect(21, -38, 10, 14);
  ctx.strokeStyle = '#14161f';
  ctx.lineWidth = 2;
  ctx.strokeRect(21, -38, 10, 14);
  if (lit) paintLampGlow(ctx, 26, -31, 46, 0.3);
  ctx.restore();
}

// Old Tobin: round, bearded, cap, apron, leaning on his stick.
export function paintTobin(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 0.8) * 1.5;
  ctx.translate(sway, 0);
  // Coat.
  ctx.fillStyle = '#4a3b2c';
  ctx.beginPath();
  ctx.moveTo(0, -72);
  ctx.quadraticCurveTo(20, -66, 21, -38);
  ctx.lineTo(23, 0);
  ctx.lineTo(-23, 0);
  ctx.lineTo(-21, -38);
  ctx.quadraticCurveTo(-20, -66, 0, -72);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#6b5a41';
  ctx.fillRect(-13, -46, 26, 44);
  // Beard.
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(-11, -66);
  ctx.quadraticCurveTo(0, -40, 11, -66);
  ctx.quadraticCurveTo(8, -52, 0, -50);
  ctx.quadraticCurveTo(-8, -52, -11, -66);
  ctx.closePath();
  ctx.fill();
  // Face + cap.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(0, -74, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33415c';
  ctx.beginPath();
  ctx.arc(0, -80, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -82, 26, 5);
  // Stick.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, -58);
  ctx.lineTo(30, 0);
  ctx.stroke();
  ctx.restore();
}

// Bram the ferryman: tall, wide hat, pole, oilskin coat.
export function paintFerryman(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 0.6 + 2) * 1.2;
  ctx.translate(sway, 0);
  ctx.fillStyle = '#2c2f26';
  ctx.beginPath();
  ctx.moveTo(0, -84);
  ctx.quadraticCurveTo(18, -78, 19, -44);
  ctx.lineTo(21, 0);
  ctx.lineTo(-21, 0);
  ctx.lineTo(-19, -44);
  ctx.quadraticCurveTo(-18, -78, 0, -84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(0, -88, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f2a1f';
  ctx.beginPath();
  ctx.ellipse(0, -94, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -108, 16, 14);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-26, -96);
  ctx.lineTo(-22, 0);
  ctx.stroke();
  ctx.restore();
}

// Harbour water: dark bands with moving glints.
export function paintWater(ctx, x, y, w, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#232c44');
  g.addColorStop(1, '#10141f');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255, 200, 120, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const gy = y + 12 + i * ((h - 20) / 7);
    const off = Math.sin(t * 0.9 + i * 2.1) * 14;
    const gx = x + ((i * 173) % Math.max(1, w - 160)) + off;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 60 + (i % 3) * 22, gy);
    ctx.stroke();
  }
}

// A small hotspot marker: pulsing dot + ring, so a hotspot looks usable.
export function paintHotspotMarker(ctx, x, y, t, active) {
  const p = 1 + 0.25 * Math.sin(t * 3 + x);
  ctx.save();
  ctx.globalAlpha = active ? 0.95 : 0.65;
  ctx.strokeStyle = '#ffe6a3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 9 * p, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffe6a3';
  ctx.beginPath();
  ctx.arc(x, y, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
