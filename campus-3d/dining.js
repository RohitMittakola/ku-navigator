import { bike, local } from './parts.js';

const iron = '#424744',
  shade = '#2a3537',
  cream = '#faf2d6',
  teal = '#4b988e',
  extWall = '#e6e2c6';

function table(t, x, z, width) {
  const { box } = t;
  box(x, 0.88, z, width, 0.085, 0.9, '#b8c1c2');
  box(x, 0.81, z, width - 0.1, 0.061, 0.81, iron);
  box(x, 0.22, z, width - 0.54, 0.04, 0.04, iron);
  for (const s of [-1, 1]) {
    for (const end of [-1, 1]) {
      box(x + end * (width / 2 - 0.27), 0.4, z + s * 0.32, 0.065, 0.8, 0.065, iron);
      box(x + end * (width / 2 - 0.27), 0.245, z + s * 0.88, 0.065, 0.49, 0.065, iron);
    }
    box(x, 0.49, z + s * 0.88, width, 0.09, 0.36, '#939e9f');
  }
}

// Mess dining bench with cross-rails, water jugs, steel tumblers and thali plates.
function messTable(t, x, z, width, seed) {
  table(t, x, z, width);
  const { cyl } = t;
  const jug = seed % 2 ? '#c93a32' : '#2f72b8';
  cyl(x - 0.35, 1.07, z, 0.15, 0.3, 0.15, jug);
  cyl(x - 0.35, 1.24, z, 0.16, 0.04, 0.16, '#edeff0');
  cyl(x - 0.1, 0.98, z + 0.14, 0.075, 0.11, 0.075, '#cfd6d8');
  for (const px of [0.9, -1.1]) {
    const pz = px > 0 ? 0.14 : -0.14;
    cyl(x + px, 0.94, z + pz, 0.36, 0.03, 0.36, '#c4ccce');
    cyl(x + px, 0.952, z + pz, 0.3, 0.015, 0.3, '#e2e8ea');
  }
}

// Brushed-steel vessel filled with rice, biryani, curry, dal or curd plus ladle.
function vessel(t, x, y, z, rad, h, foodCol) {
  const { box, cyl } = t;
  cyl(x, y + h / 2, z, rad, h, rad, '#bfc7c9');
  cyl(x, y + h + 0.01, z, rad * 0.9, 0.03, rad * 0.9, foodCol);
  box(x + rad * 0.25, y + h + 0.14, z, 0.03, 0.28, 0.03, '#dce2e4', 0, 0.28);
}

// Sloped corrugated sheet-metal roof panel with standing seams along u or v.
function corrugatedRoof(box, x, y, z, w, d, roofCol, ribCol, ry = 0, rz = 0, rx = 0, ribAlongX = false, ribStep = 0.72) {
  box(x, y, z, w, 0.1, d, roofCol, ry, rz, rx);
  const span = ribAlongX ? d : w;
  const count = Math.floor(span / ribStep);
  const sinX = Math.sin(rx),
    cosZ = Math.cos(rz),
    sinZ = Math.sin(rz);
  for (let i = 0; i <= count; i++) {
    const off = (i - count / 2) * ribStep;
    const ox = ribAlongX ? 0 : off * cosZ;
    const oz = ribAlongX ? off : 0;
    const oy = ribAlongX ? -off * sinX + 0.055 : -off * sinZ + 0.055;
    box(
      x + ox,
      y + oy,
      z + oz,
      ribAlongX ? w : 0.075,
      0.04,
      ribAlongX ? 0.075 : d,
      ribCol,
      ry,
      rz,
      rx,
    );
  }
}

function annexShed(box, x, z, w, d, eaveY, slopeZ, wallCol, roofCol, ribCol) {
  box(x, 0.065, z, w + 0.4, 0.13, d + 0.4, '#a6a08b');
  box(x, eaveY / 2, z, w, eaveY, d, wallCol);
  corrugatedRoof(box, x, eaveY + 0.12, z, w + 0.45, d + 0.45, roofCol, ribCol, 0, slopeZ, 0, true, 0.9);
}

function drawRudramaDevi(ctx, w, h) {
  ctx.fillStyle = '#5e1414';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#b92020';
  ctx.fillRect(28, 28, w - 56, h - 56);
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 14;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  const g = ctx.createRadialGradient(w * 0.5, h * 0.46, 20, w * 0.5, h * 0.46, h * 0.48);
  g.addColorStop(0, '#ffd46699');
  g.addColorStop(1, '#b9202000');
  ctx.fillStyle = g;
  ctx.fillRect(36, 36, w - 72, h - 72);
  // Subtle Kakatiya Thoranam arch frame & equestrian Queen silhouette.
  ctx.strokeStyle = '#e6aa3a';
  ctx.lineWidth = 8;
  ctx.strokeRect(w * 0.25, h * 0.14, w * 0.5, h * 0.7);
  ctx.fillStyle = '#f4dfb0';
  ctx.beginPath();
  ctx.ellipse(w * 0.48, h * 0.62, w * 0.14, h * 0.105, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.59, h * 0.44, w * 0.055, h * 0.1, 0.45, 0, Math.PI * 2);
  ctx.fill();
  for (const [lx, ly, ang] of [
    [0.37, 0.78, 0.3],
    [0.44, 0.8, 0.1],
    [0.57, 0.66, -0.55],
    [0.62, 0.62, -0.75],
  ]) {
    ctx.save();
    ctx.translate(w * lx, h * ly);
    ctx.rotate(ang);
    ctx.fillRect(-10, -h * 0.12, 20, h * 0.24);
    ctx.restore();
  }
  ctx.fillStyle = '#ebad38';
  ctx.fillRect(w * 0.45, h * 0.34, w * 0.07, h * 0.22);
  ctx.beginPath();
  ctx.arc(w * 0.485, h * 0.28, w * 0.036, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5cf';
  ctx.fillRect(w * 0.51, h * 0.11, 10, h * 0.26);
  ctx.fillStyle = '#ffe599';
  ctx.font = 'bold ' + Math.round(h * 0.092) + 'px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('RANI RUDRAMA DEVI', w * 0.5, h * 0.92);
}

function drawAmbedkar(ctx, w, h) {
  ctx.fillStyle = '#3d2718';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#d7e2ec';
  ctx.fillRect(36, 36, w - 72, h - 72);
  ctx.strokeStyle = '#c4a668';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, w - 96, h - 96);
  ctx.fillStyle = '#1b3563';
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h - 36);
  ctx.lineTo(w * 0.27, h * 0.57);
  ctx.lineTo(w * 0.73, h * 0.57);
  ctx.lineTo(w * 0.85, h - 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(w * 0.42, h * 0.57);
  ctx.lineTo(w * 0.5, h * 0.88);
  ctx.lineTo(w * 0.58, h * 0.57);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a82828';
  ctx.fillRect(w * 0.482, h * 0.6, w * 0.036, h * 0.25);
  ctx.fillStyle = '#c88f68';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.4, w * 0.14, h * 0.155, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d3138';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.28, w * 0.14, h * 0.075, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1d21';
  ctx.lineWidth = 10;
  ctx.strokeRect(w * 0.375, h * 0.365, w * 0.1, h * 0.058);
  ctx.strokeRect(w * 0.525, h * 0.365, w * 0.1, h * 0.058);
  ctx.fillStyle = '#2b241d';
  ctx.font = 'bold ' + Math.round(h * 0.056) + 'px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('DR. B.R. AMBEDKAR', w * 0.5, h * 0.94);
}

function drawInaugurationPlaque(ctx, w, h) {
  ctx.fillStyle = teal;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1b2024';
  ctx.fillRect(36, 36, w - 72, h - 72);
  ctx.strokeStyle = '#d4af52';
  ctx.lineWidth = 6;
  ctx.strokeRect(54, 54, w - 108, h - 108);
  ctx.fillStyle = '#f2d37c';
  ctx.textAlign = 'center';
  ctx.font = 'bold ' + Math.round(h * 0.09) + 'px Arial';
  ctx.fillText('KAKATIYA UNIVERSITY', w / 2, h * 0.24);
  ctx.font = 'bold ' + Math.round(h * 0.085) + 'px Arial';
  ctx.fillText('COMMON MESS HALL', w / 2, h * 0.44);
  ctx.fillStyle = '#e4e8e6';
  ctx.font = Math.round(h * 0.065) + 'px Arial';
  ctx.fillText('UNIVERSITY HOSTELS', w / 2, h * 0.64);
  ctx.fillText('HANAMKONDA · WARANGAL', w / 2, h * 0.8);
}

// Scenic wall murals hung on upper East & West Dining Hall walls (0:58, 2:22).
function drawWallMural(ctx, w, h) {
  ctx.fillStyle = '#473422';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#8ec5db';
  ctx.fillRect(24, 24, w - 48, h * 0.52);
  ctx.fillStyle = '#538a46';
  ctx.fillRect(24, h * 0.55, w - 48, h * 0.4);
  ctx.fillStyle = '#d9b56c';
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.28, h * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33612e';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(w * (0.14 + i * 0.14), h * 0.54, h * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintMessGround(c, w, d, F) {
  const hw = w / 2;
  c.fillStyle = '#c4b493';
  c.fillRect(-hw - 10.5, -F - 4.5, w + 14.5, d + 22);
  c.fillStyle = '#d3c8ad';
  c.fillRect(-hw - 3.6, F + 0.5, w + 7, 13.5);

  // Textured concrete East Courtyard slab, gravel edge & grassy strip (1:18, 2:50, 3:04).
  c.fillStyle = '#b7b2a2';
  c.fillRect(-19.0, -F, 9.8, d + 0.6);
  c.fillStyle = '#9e9788';
  c.fillRect(-18.6, 5.2, 4.0, 2.5);
  c.fillStyle = '#b5b0a0';
  c.fillRect(-25.0, -0.6, 6.4, 5.2);
  c.fillStyle = '#6e8c4b';
  c.fillRect(-15.0, 6.4, 2.2, 13.6);
  // Courtyard concrete slab control joints.
  c.strokeStyle = '#9c9687';
  c.lineWidth = 0.18;
  for (let z = -20; z <= 22; z += 4.2) {
    c.beginPath();
    c.moveTo(-18.6, z);
    c.lineTo(-11.8, z);
    c.stroke();
  }

  // Painted yellow-floral threshold border outside East Main Door step (0:04, 1:20).
  c.fillStyle = '#e3bb42';
  c.fillRect(-11.75, 4.1, 0.45, 3.2);
  c.fillStyle = '#c84b36';
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.arc(-11.52, 4.35 + i * 0.54, 0.14, 0, Math.PI * 2);
    c.fill();
  }

  // Colorful muggu / kolam mandala inside the East Main Gate walkway (1:18, 2:50).
  for (const [mx, my, rad] of [
    [-16.8, 1.8, 1.15],
    [-13.2, 5.6, 0.85],
  ]) {
    c.strokeStyle = '#f5f1e6';
    c.lineWidth = 0.24;
    c.beginPath();
    c.arc(mx, my, rad, 0, Math.PI * 2);
    c.stroke();
    for (let k = 0; k < 6; k++) {
      const ang = (k * Math.PI) / 3;
      c.fillStyle = k % 2 ? '#e36446' : '#f2c144';
      c.beginPath();
      c.arc(mx + Math.cos(ang) * rad * 0.58, my + Math.sin(ang) * rad * 0.58, rad * 0.22, 0, Math.PI * 2);
      c.fill();
    }
  }
}

// Long East & West side walls with cut window openings, open hinged casement shutters & framed doorways.
function buildMessSideWalls(t, w, d) {
  const { box } = t;
  box(0, 3.3, -d / 2, w, 6.6, 0.38, extWall);
  for (const s of [-1, 1]) {
    const side = local(t, (s * w) / 2, 0, (s * Math.PI) / 2);
    const east = s === -1;
    const bays = 12;
    const bw = d / bays;
    for (let j = 0; j < bays; j++) {
      const x = d * ((j + 0.5) / bays - 0.5);
      const isEastDoor = east && j === 7;
      const isWestStoreDoor = !east && j === 0;
      const isKitchenWin = east && (j === 10 || j === 11);
      const isBlueWin = east && j === 8;

      // Ground plinth drip strip & upper wall horizontal teal belt course.
      side.box(x, 0.11, 0.03, bw, 0.22, 0.54, '#8f8978');
      side.box(x, 3.74, 0.02, bw, 0.18, 0.52, teal);

      if (isEastDoor || isWestStoreDoor) {
        side.box(x, 5.23, 0, bw, 3, 0.38, extWall);
        side.box(x, 5.56, 0, 1.98, 0.77, 0.48, '#566566');
        side.put('glow', x, 5.56, -0.252, 1.81, 0.63, 0.042, '#e9f4ed');
        side.box(x, 3.28, 0, bw, 1.0, 0.4, extWall);
        const pw = (bw - 2.15) / 2;
        for (const ps of [-1, 1]) {
          side.box(x + ps * (bw / 2 - pw / 2), 1.4, 0, pw, 2.8, 0.4, extWall);
          side.box(x + ps * (bw / 2 - pw / 2), 0.5, 0.02, pw, 1, 0.51, '#d3c7af');
        }
        if (isEastDoor) {
          // Panelled timber double door leaves, jamb surround & 2-step concrete threshold (0:32, 3:18).
          side.box(x, 2.78, 0, 2.26, 0.12, 0.46, '#b8a88a');
          for (const ds of [-1, 1]) {
            const dx = x + ds * 1.08;
            side.box(dx, 1.38, -0.56, 0.08, 2.72, 1.04, '#ddd2b2', -ds * 0.25);
            side.box(dx - ds * 0.03, 1.85, -0.56, 0.04, 0.9, 0.72, '#bfb496', -ds * 0.25);
            side.box(dx - ds * 0.03, 0.75, -0.56, 0.04, 0.8, 0.72, '#bfb496', -ds * 0.25);
          }
          side.box(x, 0.09, 0.52, 2.42, 0.18, 1.05, '#a8a08c');
          side.box(x, 0.045, 1.08, 2.52, 0.09, 0.45, '#999280');
        }
      } else {
        side.box(x, 0.525, 0, bw, 1.05, 0.4, extWall);
        side.box(x, 0.5, 0.02, bw, 1, 0.51, isKitchenWin ? '#c4b89f' : '#d3c7af');
        side.box(x, 3.35, 0, bw, 0.86, 0.4, extWall);
        const winW = bw * 0.56,
          pierW = (bw - winW) / 2;
        for (const ps of [-1, 1]) side.box(x + ps * (bw / 2 - pierW / 2), 1.985, 0, pierW, 1.87, 0.4, extWall);

        // Outer steel window frame, center mullion, grille bars, concrete sill & chajja.
        side.box(x, 1.03, 0.04, winW + 0.14, 0.08, 0.52, '#aba392');
        side.box(x, 2.91, 0.02, winW + 0.08, 0.07, 0.44, '#3a4245');
        for (const fs of [-1, 1]) side.box(x + (fs * winW) / 2, 1.985, 0.02, 0.07, 1.88, 0.44, '#3a4245');
        side.box(x, 1.985, 0.02, 0.06, 1.88, 0.18, '#3a4245');
        for (let i = -3; i <= 3; i++) side.box(x + i * 0.28, 1.985, 0.02, 0.04, 1.84, 0.045, iron);
        for (let k = -1; k <= 1; k++) side.box(x, 1.985 + 0.44 * k, 0.02, winW, 0.038, 0.045, iron);

        // Hinged open casement shutters (open across dining, veranda & kitchen bays).
        const shutCol = isBlueWin ? '#457b96' : '#586464';
        side.box(x + winW * 0.5, 1.985, 0.45, 0.055, 1.8, 0.9, shutCol, -0.62);
        if (j % 2 === 0 || isKitchenWin) {
          side.box(x - winW * 0.5, 1.985, 0.4, 0.055, 1.8, 0.88, shutCol, 0.78);
        }

        side.box(x, 3.11, 0.36, bw * 0.67, 0.15, 1.0, '#a86a4b');
        side.box(x, 5.23, 0, bw, 3, 0.38, extWall);
        side.box(x, 5.56, 0, 1.98, 0.77, 0.48, '#566566');
        side.put('glow', x, 5.56, -0.252, 1.81, 0.63, 0.042, '#e9f4ed');
      }
      side.box(x - bw / 2, 3.42, 0, 0.41, 6.84, 0.65, teal);
    }
  }
}

function buildMessInterior(t, w, d, F) {
  const { box, cyl, sign } = t;

  // Interior soft seafoam-mint plaster wall lining (matching indoor color 0:56, 2:22, 4:04).
  box(0, 3.3, -F + 0.21, w - 0.5, 6.5, 0.04, '#d7e6d6');
  box(0, 0.55, -F + 0.23, w - 0.5, 1.1, 0.05, '#cfc5b4');

  // Ph.D. Scholars low partition wall at the far South quarter (v = -16.5; keeps u = -5.6 clear).
  box(2.7, 0.92, -16.5, 12.8, 1.84, 0.16, '#ede4c8');
  box(2.7, 1.85, -16.5, 12.9, 0.09, 0.22, '#7d4d42');
  for (const x of [-3.4, 0.6, 4.6, 8.8]) box(x, 0.95, -16.5, 0.12, 1.9, 0.24, '#faf6e8');
  for (const x of [-7.65, -2.9, 1.6, 6.2]) messTable(local(t, x, -19.5, Math.PI / 2), 0, 0, 4.2, x);

  // Far South Gable portrait of Dr. B.R. Ambedkar Ji (0:56, 2:22, 4:04).
  sign(drawAmbedkar, 4.65, -F + 0.28, 1.75, 2.15, '#3d2718', '#fff', 0, 0);

  // Main Dining Hall tables & benches with water jugs, tumblers & steel plates (4 rows x 4 bays).
  for (const x of [-7.65, -2.9, 1.6, 6.2])
    for (const z of [-13.5, -8.5, -3.5, 1.2]) messTable(local(t, x, z, Math.PI / 2), 0, 0, 4.1, Math.round(x + z));

  // Side wall NON VEG / VEG signs & framed scenic nature posters (0:54, 0:58, 2:22, 3:48).
  sign('NON VEG', 2.95, 1.8, 0.95, 0.72, '#fbf7ee', '#b22424', -w / 2 + 0.28, -Math.PI / 2);
  sign('VEG', 2.95, 1.8, 0.95, 0.72, '#fbf7ee', '#1e6e43', w / 2 - 0.28, Math.PI / 2);
  sign(drawWallMural, 3.65, -9.8, 2.25, 1.15, '#473422', '#fff', -w / 2 + 0.28, -Math.PI / 2);
  sign(drawWallMural, 3.65, -9.8, 2.25, 1.15, '#473422', '#fff', w / 2 - 0.28, Math.PI / 2);

  // Serving Bay right inside East DINING HALL entrance (two perpendicular stainless tables + vessels, 1:46, 2:08, 3:24).
  const foods = ['#d8a944', '#b84226', '#9e2b1d', '#f5f2e6', '#c48b28', '#c94d24'];
  for (const [sx, offset] of [
    [-1.8, 0],
    [3.2, 3],
  ]) {
    box(sx, 0.88, 7.1, 1.1, 0.08, 4.2, '#bfc7c9');
    box(sx, 0.25, 7.1, 0.9, 0.04, 3.8, iron);
    for (const end of [-1, 1]) {
      box(sx - 0.45, 0.42, 7.1 + end * 1.9, 0.065, 0.84, 0.065, iron);
      box(sx + 0.45, 0.42, 7.1 + end * 1.9, 0.065, 0.84, 0.065, iron);
    }
    for (let k = -1; k <= 1; k++) vessel(t, sx, 0.92, 7.1 + k * 1.25, 0.46, 0.34, foods[offset + k + 1]);
  }
  box(-3.5, 0.35, 9.2, 0.52, 0.7, 0.52, '#c4312d');

  // Kitchen Partition Wall at v = +10.2 with open doorway at u = -5.6 (keeping walkway clear) & huge barred connecting window.
  box(-8.05, 3.3, 10.2, 2.3, 6.6, 0.24, '#dce5d4');
  box(-5.6, 4.75, 10.2, 2.6, 3.7, 0.24, '#dce5d4');
  box(2.45, 0.55, 10.2, 13.5, 1.1, 0.28, '#cfc5b4');
  box(2.45, 4.85, 10.2, 13.5, 3.5, 0.24, '#dce5d4');
  box(6.7, 2.05, 10.2, 5.0, 2.1, 0.24, '#dce5d4');
  box(-0.05, 1.08, 10.2, 8.5, 0.08, 0.62, '#b6bec0');
  for (let gx = -4.0; gx <= 4.0; gx += 0.36) box(gx, 2.05, 10.2, 0.035, 1.95, 0.04, '#24292b');
  for (let gy = 1.3; gy <= 2.9; gy += 0.38) box(-0.05, gy, 10.2, 8.4, 0.035, 0.04, '#24292b');

  // Huge red poster of Rani Rudrama Devi mounted above the Kitchen connecting window (2:04, 2:46, 3:30, 4:10).
  sign(drawRudramaDevi, 4.72, 10.05, 3.95, 2.5, '#5e1414', '#ffe599', 0.4, Math.PI);

  // Inside North Kitchen (v = +10.5 .. +23.0): counters behind tea/egg windows, chimney exhaust hood & black steam cauldrons.
  box(-8.5, 0.5, 17.5, 1.1, 1.0, 9.2, '#b8bdb4');
  box(-8.5, 1.02, 17.5, 1.2, 0.07, 9.3, '#2d3234');
  for (const [vz, fc] of [
    [14.5, '#c94d24'],
    [17.5, '#f4efe0'],
    [20.5, '#d6a645'],
  ])
    vessel(t, -8.4, 1.06, vz, 0.38, 0.38, fc);

  // Center kitchen prep/chutney/sambar table (u = -1.2, leaving u = -5.6 aisle open).
  box(-1.2, 0.88, 16.5, 1.2, 0.08, 4.4, '#b6bec0');
  for (const end of [-1, 1]) box(-1.2, 0.44, 16.5 + end * 2.0, 1.0, 0.84, 0.07, iron);
  vessel(t, -1.2, 0.92, 15.2, 0.45, 0.45, '#c48b28');
  vessel(t, -1.2, 0.92, 17.5, 0.45, 0.45, '#b83d20');

  // North-West tiled cooking wall, twin black steam cauldrons, chef stool & brushed exhaust hood (0:40-0:48, 3:46).
  box(7.8, 1.6, 16.8, 0.28, 3.2, 10.6, '#eceee9');
  for (let ty = 0.8; ty <= 2.4; ty += 0.8) box(7.64, ty, 16.8, 0.02, 0.03, 10.4, '#c7ccc8');
  box(7.2, 3.35, 16.8, 2.3, 1.05, 9.2, '#a7afb2', 0, -0.22);
  box(7.35, 2.84, 16.8, 1.75, 0.06, 8.6, '#505659', 0, -0.22);
  for (const ez of [14.2, 19.2]) box(7.7, 4.45, ez, 1.0, 1.4, 1.2, '#868e91');
  for (const cz of [14.4, 18.6]) {
    box(6.6, 0.48, cz, 1.75, 0.96, 1.75, '#25292b');
    t.put('smooth', 6.6, 1.02, cz, 1.65, 0.9, 1.65, '#191b1d');
    cyl(6.6, 1.48, cz, 1.25, 0.08, 1.25, '#f2eee0');
    box(6.4, 1.65, cz, 0.05, 0.55, 0.05, '#c9b38c', 0, -0.35);
  }
  box(5.2, 0.3, 16.5, 0.55, 0.6, 0.55, '#4c75a8');

  // Ceiling fans & glowing fluorescent tube lights down the 4 dining/kitchen aisles.
  for (const x of [-5.2, 0, 5.2])
    for (let j = -18; j <= 18; j += 9) {
      cyl(x, 6.07, j, 0.048, 1.23, 0.048, iron);
      cyl(x, 5.44, j, 0.23, 0.18, 0.23, cream);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + j;
        box(x + 0.47 * Math.cos(a), 5.47, j - 0.47 * Math.sin(a), 0.8, 0.046, 0.155, cream, a);
      }
      box(x, 6.24, j + 2.6, 2.2, 0.14, 0.2, iron);
      t.put('glow', x, 6.12, j + 2.6, 2.16, 0.095, 0.18, '#f3fff9');
    }
}

function buildMessEastCourtyard(t, w, d) {
  const { box, cyl, sign } = t;
  const hw = w / 2;

  // East Veranda (0:04-0:10, 1:20, 3:04): round teal pillars with tapered cone shoulders + iron upper pipes + fascia toranam.
  for (let z = -22; z <= 22; z += 5.5) {
    cyl(-hw - 2.35, 0.68, z, 0.3, 1.36, 0.3, teal);
    t.put('cone', -hw - 2.35, 1.44, z, 0.3, 0.16, 0.3, teal);
    cyl(-hw - 2.35, 2.36, z, 0.075, 1.8, 0.075, iron);
  }
  // Exposed brown steel purlins beneath East & North veranda overhangs.
  for (const px of [-hw - 0.85, -hw - 1.85]) box(px, 3.24, 1.65, 0.055, 0.08, d + 3.4, '#6b3e30');
  box(-hw - 2.35, 3.05, 5.8, 0.05, 0.26, 3.8, '#c85038');

  // Signs, Inauguration Plaque, Notice Boards & Tube Light above East Main Door (0:32, 3:18).
  sign('DINING HALL', 3.02, 5.8, 1.35, 0.4, '#fbfaf4', '#1a242b', -hw - 0.23, -Math.PI / 2);
  sign(drawInaugurationPlaque, 1.85, 7.2, 0.58, 0.78, teal, '#f2d37c', -hw - 0.23, -Math.PI / 2);
  box(-hw - 0.23, 1.9, 4.4, 0.08, 0.9, 0.52, '#b82c2c');
  box(-hw - 0.23, 2.54, 7.2, 0.02, 0.42, 0.3, '#f5f4ec');
  t.put('glow', -hw - 0.26, 3.25, 5.8, 0.08, 0.08, 1.25, '#f2fff9');

  // Detailed Steel Water Cooler + Twin Ribbed Black DRINKING WATER Sintex tanks with piping (0:06-0:08, 1:20).
  box(-hw - 0.88, 0.14, 2.1, 0.92, 0.28, 0.92, '#b2aca0');
  box(-hw - 0.88, 0.98, 2.1, 0.72, 1.4, 0.72, '#c5cdcf');
  box(-hw - 0.88, 1.72, 2.1, 0.76, 0.09, 0.76, '#dbe1e3');
  box(-hw - 1.24, 0.96, 2.1, 0.08, 0.38, 0.48, '#232b30');
  for (const ty of [2.0, 2.2]) cyl(-hw - 1.28, 0.95, ty, 0.04, 0.08, 0.04, '#d8e0e2');
  for (const tz of [-1.2, -3.3]) {
    cyl(-hw - 0.72, 0.48, tz, 1.26, 0.96, 1.26, '#dcd9cf');
    cyl(-hw - 0.72, 0.98, tz, 1.32, 0.08, 1.32, '#cbc6b8');
    cyl(-hw - 0.72, 1.56, tz, 1.08, 1.22, 1.08, '#1f2326');
    for (const ry of [1.18, 1.54, 1.92]) cyl(-hw - 0.72, ry, tz, 1.13, 0.06, 1.13, '#2d3236');
    cyl(-hw - 0.72, 2.2, tz, 0.46, 0.08, 0.46, '#15171a');
    cyl(-hw - 1.26, 1.0, tz + 0.32, 0.045, 1.4, 0.045, '#d4d9db');
    sign('DRINKING WATER', 1.58, tz, 0.62, 0.32, '#1f2326', '#eef3f2', -hw - 1.29, -Math.PI / 2);
  }
  box(-hw - 0.9, 0.46, -6.4, 0.72, 0.09, 2.3, '#8d8678');

  // North-East Wall Corner Tea & Milk Dispensers, Tea Bucket, Plates & Glasses (0:18-0:30, v = +20.8).
  box(-hw - 0.22, 1.3, 20.8, 0.04, 1.1, 2.4, '#b8ae99');
  box(-hw - 0.55, 0.9, 20.8, 0.78, 0.07, 2.6, '#c2cacc');
  box(-hw - 0.55, 0.28, 20.8, 0.66, 0.05, 2.4, '#9da5a8');
  for (const end of [-1, 1]) box(-hw - 0.55, 0.44, 20.8 + end * 1.15, 0.66, 0.88, 0.06, iron);
  for (const tz of [20.1, 21.4]) {
    cyl(-hw - 0.55, 1.24, tz, 0.36, 0.6, 0.36, '#cdd4d6');
    cyl(-hw - 0.55, 1.56, tz, 0.32, 0.05, 0.32, '#dce2e4');
    cyl(-hw - 0.76, 1.04, tz, 0.04, 0.07, 0.08, '#c5bd9a');
  }
  cyl(-hw - 0.55, 1.1, 20.75, 0.28, 0.34, 0.28, '#9fa8ab');
  cyl(-hw - 0.55, 0.96, 19.75, 0.34, 0.03, 0.34, '#dce2e4');
  cyl(-hw - 0.55, 0.975, 19.75, 0.24, 0.012, 0.24, '#c79a6b');
  cyl(-hw - 0.45, 1.05, 19.25, 0.09, 0.22, 0.09, '#d6dde0');
  // Exterior bench/table along North-East veranda wall (v = +10.8, 0:10, 1:41, 3:04).
  box(-hw - 0.65, 0.82, 10.8, 0.75, 0.07, 1.85, '#8c8376');
  for (const lz of [10.0, 11.6])
    for (const lx of [-hw - 0.34, -hw - 0.96]) box(lx, 0.4, lz, 0.055, 0.8, 0.055, iron);

  // Concrete courtyard drainage gutter, manholes, utility pole & blue plastic crates (0:10, 1:22, 3:04, 3:15).
  box(-12.25, 0.07, 13.5, 0.52, 0.14, 19.5, '#aba596');
  for (const mz of [6.9, 15.6]) box(-12.25, 0.22, mz, 1.05, 0.34, 1.05, '#c6bfb0');
  cyl(-14.2, 3.0, 10.5, 0.16, 6.0, 0.16, '#8f8b81');
  for (const [cx, cz] of [
    [-13.8, 17.5],
    [-13.8, 18.4],
  ])
    box(cx, 0.2, cz, 0.72, 0.36, 0.52, '#2d5fa8');

  // Right-Side Courtyard Handwash + Plates Shelter with rafters & glowing tube lights (0:12-0:16, 3:08-3:14).
  corrugatedRoof(box, -16.8, 3.12, 13.3, 3.8, 13.8, '#b5bdbf', '#98a1a4', 0, 0.1, 0, true, 0.75);
  box(-16.0, 2.94, 13.3, 0.06, 0.08, 13.4, '#595f61');
  box(-17.5, 2.94, 13.3, 0.06, 0.08, 13.4, '#595f61');
  for (const lz of [9.5, 14.5, 18.5]) t.put('glow', -16.5, 2.88, lz, 0.09, 0.07, 1.5, '#f2fff9');
  for (const pz of [6.7, 10.0, 13.3, 16.7, 19.9]) {
    cyl(-15.1, 0.32, pz, 0.2, 0.64, 0.2, teal);
    cyl(-15.1, 1.75, pz, 0.08, 2.55, 0.08, iron);
  }
  // Long Stainless-Steel Plates Table across from Main Door with stacks + spread plates (0:12-0:15, 3:08-3:09).
  box(-15.85, 0.88, 8.3, 0.95, 0.07, 3.3, '#bcc4c6');
  box(-15.85, 0.24, 8.3, 0.78, 0.04, 3.0, iron);
  for (const end of [-1, 1]) {
    box(-16.25, 0.44, 8.3 + end * 1.5, 0.06, 0.88, 0.06, iron);
    box(-15.45, 0.44, 8.3 + end * 1.5, 0.06, 0.88, 0.06, iron);
  }
  for (let p = 0; p < 5; p++) {
    const h = p === 0 ? 0.14 : 0.04;
    cyl(-15.85, 0.915 + h / 2, 7.0 + p * 0.62, 0.38, h, 0.38, '#cfd7d9');
    cyl(-15.85, 0.92 + h, 7.0 + p * 0.62, 0.3, 0.015, 0.3, '#e8eef0');
  }
  // Tiled Recessed Handwash Trough Row + 8 chrome taps + green damp streaks + HAND WASH signs (3:10-3:14).
  box(-17.85, 0.95, 15.0, 0.85, 1.9, 9.6, '#e6e3d8');
  box(-17.3, 0.8, 15.0, 0.28, 0.24, 9.5, '#d5d2c6');
  box(-17.6, 0.66, 15.0, 0.62, 0.12, 9.5, '#c7c5b8');
  for (let k = 0; k < 8; k++) {
    const tz = 10.8 + k * 1.18;
    cyl(-17.85, 1.16, tz, 0.045, 0.14, 0.045, '#c8d0d4');
    cyl(-17.75, 1.13, tz, 0.04, 0.04, 0.12, '#cfd6d8');
    box(-17.45, 0.36, tz, 0.56, 0.68, 0.16, '#6f8759');
  }
  for (const hz of [12.5, 16.8]) sign('HAND WASH', 1.62, hz, 0.95, 0.48, '#23569e', '#ffffff', -17.38, Math.PI / 2);

  // White Perimeter Compound Walls with damp skirt enclosing East Courtyard & North End (0:11, 0:16, 2:50, 3:16).
  box(-13.9, 1.05, 23.6, 9.4, 2.1, 0.35, '#ebe7da');
  box(-13.9, 0.15, 23.58, 9.4, 0.3, 0.4, '#9a9688');
  box(-18.6, 1.05, 13.8, 0.35, 2.1, 19.6, '#ebe7da');
  box(-18.6, 1.05, -11.9, 0.35, 2.1, 23.0, '#ebe7da');

  // Right-Side Middle Main Entrance Gate (1:04, 2:50-2:56, 4:20): Brick Pillars, Blue Hoods & Open Ornamental Swing Gates.
  for (const gz of [-0.4, 4.0]) {
    box(-18.6, 1.25, gz, 0.65, 2.5, 0.65, '#8c5344');
    box(-18.55, 2.65, gz, 1.15, 0.12, 1.45, '#3b9cd9', 0, gz > 0 ? 0.28 : -0.28);
  }
  for (const gz of [-0.35, 3.95]) {
    box(-17.75, 0.5, gz, 1.7, 0.92, 0.07, '#22354f');
    box(-17.75, 2.08, gz, 1.7, 0.07, 0.07, '#22354f');
    for (let gx = -18.5; gx <= -17.0; gx += 0.25) box(gx, 1.5, gz, 0.035, 1.15, 0.04, '#22354f');
  }

  // Blue-Tin-Roofed Token / Supervisor Counter Booth with back wall notices & ceiling fan (1:04, 1:06, 2:50, 4:20).
  box(-17.1, 0.72, -3.5, 2.7, 1.44, 0.28, '#e8d79b');
  box(-15.85, 0.72, -2.0, 0.28, 1.44, 3.2, '#e8d79b');
  for (const nx of [-17.8, -17.05, -16.3]) box(nx, 1.12, -3.33, 0.48, 0.36, 0.03, '#f7f5ee');
  for (const [bx, bz] of [
    [-15.85, -0.5],
    [-18.3, -0.5],
    [-15.85, -3.4],
  ])
    cyl(bx, 1.4, bz, 0.06, 2.8, 0.06, iron);
  box(-17.1, 2.82, -2.0, 3.4, 0.1, 3.9, '#3190cc', 0, -0.14);
  cyl(-17.1, 2.45, -1.9, 0.04, 0.6, 0.04, iron);
  cyl(-17.1, 2.15, -1.9, 0.18, 0.08, 0.18, '#f0ece0');
  box(-17.1, 0.45, -1.5, 0.6, 0.08, 1.9, '#8b8374');

  // Outside Main Gate bikes & cycles parked under trees (2:55, 4:20-4:24).
  for (const [bx, bz] of [
    [-20.6, -2.2],
    [-21.2, 5.2],
    [-22.2, 6.4],
  ])
    bike(t, bx, bz, 1.1);
}

function buildMessCompound(t, w, d, F, wall, accent) {
  const { box, cyl, sign, tree } = t;
  const hw = w / 2;

  // Stepped north front wall with kitchen rear doorway at u = -5.6 (keeping (-5.6, 45->5) clear).
  box(0, 4.99, F, w, 3.68, 0.46, '#ede7c7');
  box(-8.03, 1.61, F, 2.34, 3.22, 0.45, '#e7d9a3');
  box(2.47, 1.61, F, 13.46, 3.22, 0.45, '#e7d9a3');
  for (const x of [-8.03, -1.5, 2.5, 6.5]) {
    box(x, 1.96, F + 0.24, 1.85, 1.87, 0.16, shade);
    box(x, 3.04, F + 0.46, 2.3, 0.13, 0.72, '#ac6b4b');
    for (let j = -3; j <= 3; j++) box(x + j * 0.24, 1.96, F + 0.37, 0.032, 1.87, 0.042, '#696659');
    for (let j = -1; j <= 1; j++) box(x, 1.96 + j * 0.44, F + 0.38, 1.86, 0.041, 0.073, '#746c5b');
  }
  for (const x of [-6.86, -4.27]) {
    box(x, 1.57, F + 0.28, 0.15, 3.12, 0.22, '#81533a');
    box(x, 1.56, F - 0.55, 0.1, 3.1, 1.3, '#79513f');
  }
  for (const x of [-6.7, -3.65]) {
    box(x, 5.23, F + 0.27, 2.55, 0.81, 0.11, '#585744');
    box(x, 5.23, F + 0.35, 2.41, 0.67, 0.16, '#35465a');
  }

  // Dual-layer gable roof: dark weathered exterior coat + brighter indoor steel soffit, longitudinal purlins & gutter.
  for (const s of [-1, 1]) {
    box(s * 4.82, 7.6, 0, 9.76, 0.1, d + 1.0, '#524f47', 0, s * -0.145);
    box(s * 4.82, 7.49, 0, 9.6, 0.06, d + 0.6, '#747874', 0, s * -0.145);
    for (let r = 0.8; r <= 8.8; r += 1.6) {
      const yOff = (4.82 - r) * 0.145 + 0.07;
      box(s * r, 7.6 + yOff, 0, 0.075, 0.04, d + 1.0, '#615d53', 0, s * -0.145);
    }
    for (let r = 1.6; r <= 8.2; r += 2.2) {
      const yIn = (4.82 - r) * 0.145 - 0.05;
      box(s * r, 7.49 + yIn, 0, 0.06, 0.09, d + 0.5, '#595f5e', 0, s * -0.145);
    }
    box(s * 9.72, 6.78, 0, 0.14, 0.12, d + 1.0, '#5e6463');
    for (let j = -22; j <= 22; j += 4.4) {
      box(s * 4.82, 7.38, j, 9.72, 0.14, 0.1, '#686e6c', 0, s * -0.145);
      box(0, 6.64, j, w, 0.14, 0.1, '#686e6c');
      box(s * 3.7, 7.05, j, 0.1, 1.35, 0.1, '#686e6c', 0, s * 0.9);
    }
  }
  box(0, 8.33, 0, 0.34, 0.11, d + 1.04, '#6b675c');
  for (let j = -22; j <= 22; j += 4.4) {
    box(0, 7.58, j, 9.8, 0.035, 0.04, '#46443d');
    for (let i = -4; i <= 4; i++) {
      const h = 1.48 - 0.25 * Math.abs(i);
      box(i * 1.9, 6.64 + h * 0.48, j, 0.055, h, 0.06, '#686e6c');
      box(
        i * 1.9 + 0.94,
        6.64 + h * 0.45,
        j,
        Math.hypot(1.94, h),
        0.06,
        0.065,
        '#686e6c',
        0,
        (i % 2 ? 1 : -1) * Math.atan(h / 1.94),
      );
    }
  }

  // Stepped gables (North wall & South wall).
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const segW = 1.05;
      const cx = s * (3.1 + i * 0.96);
      const topY = 8.15 - 0.145 * (Math.abs(cx) + segW * 0.5);
      const botY = 6.82;
      if (topY > botY) {
        box(cx, (topY + botY) / 2, F, segW, topY - botY, 0.45, '#ede7c6');
        box(cx, (topY + botY) / 2, -F, segW, topY - botY, 0.38, wall);
      }
    }
  }
  box(0, 7.46, F, 5.4, 1.32, 0.45, '#ede7c6');
  box(0, 7.46, -F, 5.4, 1.32, 0.38, wall);

  // Satellite signature: Pale sage-olive L-shaped veranda across North front & full East flank.
  corrugatedRoof(box, -1.25, 3.45, F + 1.85, 21.1, 3.75, '#a8b082', '#97a072', 0, 0, 0.09, false, 0.65);
  corrugatedRoof(box, -hw - 1.32, 3.38, 1.65, 2.85, d + 3.9, '#a8b082', '#97a072', 0, 0.12, 0, true, 0.72);
  box(-hw - 1.3, 0.06, 0.1, 2.7, 0.12, d + 0.4, '#b8b099');
  box(-1.25, 0.06, F + 1.85, 21.1, 0.12, 3.8, '#bfb69c');
  for (const x of [-11.3, -7.25, -3.9, 0.4, 4.7, 8.95]) {
    cyl(x, 1.68, F + 3.45, 0.11, 3.35, 0.11, iron);
    cyl(x, 0.46, F + 3.45, 0.3, 0.92, 0.3, '#a6634c');
  }

  // Satellite NW Annex (matching bldg 49) & South grey service porch + compound wall.
  annexShed(box, hw + 1.55, 18.0, 3.1, 15.0, 3.08, -0.1, '#ced4ce', '#b8c0bf', '#9da5a5');
  corrugatedRoof(box, hw - 0.15, 3.56, F + 1.65, 6.4, 2.4, '#c2c8c7', '#a2aaaa', 0, 0, 0.07, false, 0.65);
  annexShed(box, -0.8, -F - 3.05, 6.2, 5.6, 3.15, 0, '#d2d5ce', '#b2b9bd', '#949ca0');
  box(-8.4, 1.0, -F - 3.1, 8.8, 2.0, 0.45, '#ccb994');
  box(-8.4, 2.04, -F - 3.1, 8.9, 0.12, 0.56, '#968466');
  box(5.75, 1.0, -F - 3.1, 6.8, 2.0, 0.45, '#ccb994');
  box(5.75, 2.04, -F - 3.1, 6.9, 0.12, 0.56, '#968466');
  box(11.1, 1.0, -F - 1.1, 5.6, 2.0, 0.45, '#ccb994', -0.78);

  // North courtyard shed (bldg 48) with open breezeway around u = -5.6.
  const shedZ = 36.4,
    shedX = 1.5;
  box(shedX, 0.06, shedZ, 18.8, 0.12, 5.3, '#c4b898');
  corrugatedRoof(box, shedX, 3.15, shedZ, 18.6, 5.1, '#b8ab86', '#9a8d69', 0, 0, 0.06, false, 0.62);
  for (const x of [-7.5, -3.6, 0.2, 4.0, 7.6, 10.4])
    for (const z of [shedZ - 2.35, shedZ + 2.35]) cyl(x, 1.55, z, 0.085, 3.1, 0.085, iron);
  box(5.4, 0.95, shedZ + 2.15, 9.6, 1.9, 0.42, '#cfd1c5');
  box(12.2, 1.2, 44.5, 3.4, 2.4, 5.8, '#8d9088');
  box(12.2, 2.52, 44.5, 3.8, 0.24, 6.2, '#4a4e4c');

  // Front signboard resized cleanly for 18.4m gable wall.
  box(2.6, 4.95, F + 0.34, 8.4, 2.85, 0.19, '#5c8aab');
  sign('COMMON MESS', 5.65, F + 0.45, 8.1, 1.08, '#e3eced', accent, 2.6);
  sign('UNIVERSITY HOSTELS', 4.64, F + 0.45, 8.1, 0.85, '#e3eced', accent, 2.6);
  sign('KAKATIYA UNIVERSITY, WGL', 3.98, F + 0.45, 8.1, 0.47, '#e3eced', accent, 2.6);

  buildMessEastCourtyard(t, w, d);
  buildMessInterior(t, w, d, F);

  for (const [tx, tz, ts] of [
    [17.5, 22.0, 1.15],
    [17.2, 3.0, 1.25],
    [16.8, -14.0, 1.15],
    [15.8, -26.5, 1.1],
    [-21.2, -16.0, 1.15],
    [-22.5, 22.0, 1.0],
    [-1.2, 44.2, 1.1],
    [-11.2, 43.2, 1.15],
  ])
    tree(tx, tz, ts);
}

export function dining(p, t) {
  const { box, cyl, c, sign, tree } = t;
  const mess = p.id === 'mess',
    w = p.w,
    d = p.d,
    F = d / 2;
  const wall = mess ? '#e6e2c6' : '#f6e4b8',
    accent = mess ? '#395b94' : '#2e6259';
  if (mess) {
    paintMessGround(c, w, d, F);
  } else {
    c.fillStyle = '#c5a57c';
    c.fillRect(-w / 2 - 2, -F - 3, w + 4, d + 16);
  }
  box(0, 0.065, 0, w + 0.6, 0.13, d + 0.52, '#9c937e');

  if (mess) {
    buildMessSideWalls(t, w, d);
    buildMessCompound(t, w, d, F, wall, accent);
  } else {
    box(0, 2, -F, w, 4, 0.38, wall);
    for (const s of [-1, 1]) {
      const side = local(t, (s * w) / 2, 0, (s * Math.PI) / 2);
      for (let j = 0; j < 4; j++) {
        const x = d * ((j + 0.5) / 4 - 0.5),
          bw = d / 4;
        if (j === (s > 0 ? 0 : 3)) continue;
        side.box(x, 1.89, 0, bw, 3.78, 0.4, wall);
        side.box(x, 0.5, 0.02, bw, 1, 0.51, '#bf926b');
        side.box(x, 2.05, 0, bw * 0.56, 1.89, 0.5, shade);
        for (let i = -3; i <= 3; i++) side.box(x + i * 0.32, 2.05, 0.3, 0.05, 1.9, 0.06, iron);
        side.box(x, 3.11, 0.36, bw * 0.67, 0.15, 1, wall);
      }
    }
    box(0, 4, 0, w + 0.56, 0.32, d + 0.5, '#b3a690');
    for (const s of [-1, 1]) {
      box(0, 4.38, s * F, w + 0.41, 0.58, 0.27, wall);
      box((s * w) / 2, 4.38, 0, 0.3, 0.58, d, wall);
    }
    box(0, 2.02, -F + 2.3, w - 0.2, 4, 4.58, wall);
    for (let i = 0; i < 5; i++) {
      const x = ((i - 2) * w) / 5;
      box(x, 2, -F + 4.62, w * 0.156, 1.95, 0.25, shade);
      box(x, 1, -F + 4.87, w * 0.17, 0.11, 0.7, '#77746c');
      box(x, 3, -F + 4.91, w * 0.17, 0.25, 0.7, accent);
      for (let j = -1; j < 2; j++)
        cyl(x + 0.45 * j, 1.28, -F + 4.95, 0.35, 0.43, 0.35, j ? '#a8abaa' : '#bb7147');
    }
    box(0, 3.55, F - 0.4, w + 0.45, 0.56, 1.5, accent);
    for (let i = 0; i <= 6; i++) {
      const x = (i / 6 - 0.5) * (w - 0.45);
      box(x, 1.86, F - 0.68, 0.36, 3.72, 0.38, cream);
      box(x, 0.52, F - 0.68, 0.42, 1.04, 0.44, '#b4694a');
      if (i !== 3) table(t, x * 0.91, F - 3.57, Math.min(3.45, w / 7));
    }
    sign('KU CANTEEN', 3.89, F + 0.41, 9, 1.18, accent);
    sign('TEA    •    TIFFINS    •    MEALS', 2.55, -F + 4.86, 4.2, 0.54, '#faf4de', iron);
    for (const s of [-1, 1]) table(t, s * w * 0.34, F + 3.4, 3.5);
    cyl(-w * 0.31, 5.1, -2, 1.93, 2, 1.93, '#464a46');
    for (const s of [-1, 1]) {
      tree(s * (w / 2 - 1), F + 8.8, 1.15);
      for (let k = 0; k < 3; k++) bike(t, s * (w * 0.22 + k * 1.21), F + 7, 0.32 * s);
    }
  }
}

export function shelter({ box, cyl, sign }) {
  box(0, 0.15, 0, 11.8, 0.3, 3.78, '#958c76');
  box(0, 1.65, -1.44, 10.72, 2.83, 0.31, '#eed6a1');
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = s * (1.34 + i * 1.95);
      box(x, 0.73, -0.6, 1.93, 0.15, 0.67, '#877060');
      box(x, 0.47, -0.6, 0.24, 0.56, 0.52, '#785e51');
      box(x, 1.19, -0.97, 1.93, 0.61, 0.16, '#a88971');
    }
    for (const z of [-1.38, 1.2]) {
      box(5.15 * s, 1.72, z, 0.44, 3.44, 0.51, '#bd764b');
      for (const y of [0.57, 2.86, 3.1]) box(5.15 * s, y, z, 0.69, 0.19, 0.72, cream);
    }
    box(s * 3.6, 2.1, -1.21, 2.5, 1.04, 0.11, '#d3a876');
    for (let j = 0; j < 3; j++)
      box(3.6 * s - 0.81 + j * 0.79, 2.09, -1.14, 0.62, 0.8, 0.04, j % 2 ? '#b3c3cd' : '#efe6c8');
    box(s * 3.1, 3.36, 0, 6.55, 0.24, 4.15, '#a85735', 0, -s * 0.1);
  }
  box(0, 3.07, 1.82, 11.65, 0.43, 0.39, '#f2d59b');
  sign('KAKATIYA UNIVERSITY   •   BUS STOP', 3.31, 2.18, 7.55, 0.82, '#224769');
  cyl(-6, 1.62, 0.58, 0.1, 3.24, 0.1, iron);
  sign('BUS', 3.02, 0.67, 1.18, 0.74, '#204a76', '#fff', -6);
}
