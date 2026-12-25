import { bike, local } from './parts.js';

const iron = '#424744',
  shade = '#2a3537',
  cream = '#faf2d6';

function table(t, x, z, width) {
  const { box } = t;
  box(x, 0.88, z, width, 0.085, 0.9, '#b1baba');
  box(x, 0.81, z, width - 0.1, 0.061, 0.81, iron);
  for (const s of [-1, 1]) {
    for (const end of [-1, 1]) {
      box(x + end * (width / 2 - 0.27), 0.4, z + s * 0.32, 0.07, 0.8, 0.07, iron);
      box(x + end * (width / 2 - 0.27), 0.245, z + s * 0.88, 0.07, 0.49, 0.07, iron);
    }
    box(x, 0.49, z + s * 0.88, width, 0.09, 0.36, '#8e9999');
  }
}

// Draw a sloped sheet-metal roof panel with subtle standing ribs along u or v.
function corrugatedRoof(box, x, y, z, w, d, roofCol, ribCol, ry = 0, rz = 0, rx = 0, ribAlongX = false, ribStep = 0.72) {
  box(x, y, z, w, 0.12, d, roofCol, ry, rz, rx);
  const span = ribAlongX ? d : w;
  const count = Math.floor(span / ribStep);
  const sinX = Math.sin(rx),
    cosZ = Math.cos(rz),
    sinZ = Math.sin(rz);
  for (let i = 0; i <= count; i++) {
    const off = (i - count / 2) * ribStep;
    const ox = ribAlongX ? 0 : off * cosZ;
    const oz = ribAlongX ? off : 0;
    const oy = ribAlongX ? -off * sinX : -off * sinZ + 0.06;
    box(
      x + ox,
      y + oy + (ribAlongX ? 0.06 : 0),
      z + oz,
      ribAlongX ? w : 0.075,
      0.045,
      ribAlongX ? 0.075 : d,
      ribCol,
      ry,
      rz,
      rx,
    );
  }
}

// Enclosed pale-plaster utility annex with corrugated metal lean-to roof.
function annexShed(box, x, z, w, d, eaveY, slopeZ, wallCol, roofCol, ribCol) {
  box(x, 0.065, z, w + 0.4, 0.13, d + 0.4, '#a6a08b');
  box(x, eaveY / 2, z, w, eaveY, d, wallCol);
  corrugatedRoof(box, x, eaveY + 0.12, z, w + 0.45, d + 0.45, roofCol, ribCol, 0, slopeZ, 0, true, 0.9);
}

// Surroundings and satellite-matched courtyard structures for Common Mess.
function buildMessCompound(t, w, d, F, wall, accent) {
  const { box, cyl, sign, tree } = t;
  const hw = w / 2;

  // Stepped north front wall with off-centre entrance doorway around u = -5.6.
  box(0, 4.99, F, w, 3.68, 0.46, '#efe8bd');
  box(-8.03, 1.61, F, 2.34, 3.22, 0.45, '#e7d9a3');
  box(2.47, 1.61, F, 13.46, 3.22, 0.45, '#e7d9a3');
  for (const x of [-8.03, -1.5, 2.5, 6.5]) {
    box(x, 1.96, F + 0.24, 1.85, 1.87, 0.16, shade);
    box(x, 3.04, F + 0.46, 2.3, 0.13, 0.72, '#ac6b4b');
    for (let j = -3; j <= 3; j++) box(x + j * 0.24, 1.96, F + 0.37, 0.032, 1.87, 0.042, '#696659');
    for (let j = -1; j <= 1; j++) box(x, 1.96 + j * 0.44, F + 0.38, 1.86, 0.041, 0.073, '#746c5b');
    box(x + 0.32, 1.96, F + 0.62, 0.76, 1.87, 0.082, '#465050', -0.96);
  }
  for (const x of [-6.86, -4.27]) {
    box(x, 1.57, F + 0.28, 0.15, 3.12, 0.22, '#81533a');
    box(x, 1.56, F - 0.55, 0.1, 3.1, 1.3, '#79513f');
  }
  for (const x of [-6.7, -3.65]) {
    box(x, 5.23, F + 0.27, 2.55, 0.81, 0.11, '#585744');
    box(x, 5.23, F + 0.35, 2.41, 0.67, 0.16, '#35465a');
    box(x, 5.23, F + 0.45, 2.39, 0.04, 0.05, '#948a73');
  }

  // Main weathered charcoal corrugated pitched roof, ridge cap and steel trusses.
  for (const s of [-1, 1]) {
    box(s * 4.82, 7.55, 0, 9.76, 0.16, d + 1.0, '#524f47', 0, s * -0.145);
    for (let r = 0.8; r <= 8.8; r += 1.6) {
      const yOff = (4.82 - r) * 0.145 + 0.095;
      box(s * r, 7.55 + yOff, 0, 0.075, 0.045, d + 1.0, '#615d53', 0, s * -0.145);
    }
    for (let j = -22; j <= 22; j += 4.4) {
      box(s * 4.82, 7.38, j, 9.72, 0.15, 0.11, iron, 0, s * -0.145);
      box(0, 6.64, j, w, 0.15, 0.11, iron);
      box(s * 3.7, 7.05, j, 0.11, 1.35, 0.11, iron, 0, s * 0.9);
    }
  }
  box(0, 8.31, 0, 0.34, 0.11, d + 1.04, '#6b675c');
  for (let j = -22; j <= 22; j += 4.4) {
    box(0, 7.58, j, 9.8, 0.035, 0.04, '#46443d');
    for (let i = -4; i <= 4; i++) {
      const h = 1.48 - 0.25 * Math.abs(i);
      box(i * 1.9, 6.64 + h * 0.48, j, 0.055, h, 0.06, iron);
      box(
        i * 1.9 + 0.94,
        6.64 + h * 0.45,
        j,
        Math.hypot(1.94, h),
        0.06,
        0.065,
        iron,
        0,
        (i % 2 ? 1 : -1) * Math.atan(h / 1.94),
      );
    }
  }

  // Stepped north gable kept cleanly beneath roof soffit.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const segW = 1.05;
      const cx = s * (3.1 + i * 0.96);
      const topY = 8.15 - 0.145 * (Math.abs(cx) + segW * 0.5);
      const botY = 6.82;
      if (topY > botY) box(cx, (topY + botY) / 2, F, segW, topY - botY, 0.45, '#ede7c6');
    }
  }
  box(0, 7.46, F, 5.4, 1.32, 0.45, '#ede7c6');

  // Four rows of dining benches, keeping u = -5.6 doorway aisle unobstructed.
  for (const x of [-7.65, -3.1, 1.5, 6.1])
    for (let j = -19; j <= 19; j += 5) table(local(t, x, j, Math.PI / 2), 0, 0, 4.3);

  // Ceiling fans and strip lights above the four dining aisles.
  for (const x of [-5.2, 0, 5.2])
    for (let j = -16; j <= 16; j += 8) {
      cyl(x, 6.07, j, 0.048, 1.23, 0.048, iron);
      cyl(x, 5.44, j, 0.23, 0.18, 0.23, cream);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + j;
        box(x + 0.47 * Math.cos(a), 5.47, j - 0.47 * Math.sin(a), 0.8, 0.046, 0.155, cream, a);
      }
      box(x, 6.24, j + 2.6, 2.2, 0.14, 0.2, iron);
      t.put('glow', x, 6.12, j + 2.6, 2.16, 0.095, 0.18, '#f3fff9');
    }

  // Satellite signature #1: Continuous pale sage-olive L-shaped veranda across North front & full East flank.
  corrugatedRoof(box, -1.25, 3.45, F + 1.85, 21.1, 3.75, '#a8b082', '#97a072', 0, 0, 0.09, false, 0.65);
  corrugatedRoof(box, -hw - 1.32, 3.38, 1.65, 2.85, d + 3.9, '#a8b082', '#97a072', 0, 0.12, 0, true, 0.72);
  box(-hw - 1.3, 0.06, 0.1, 2.7, 0.12, d + 0.4, '#b8b099');
  box(-1.25, 0.06, F + 1.85, 21.1, 0.12, 3.8, '#bfb69c');

  // Front veranda posts (skipping u = -5.6 doorway corridor).
  for (const x of [-11.3, -7.25, -3.9, 0.4, 4.7, 8.95]) {
    cyl(x, 1.68, F + 3.45, 0.11, 3.35, 0.11, iron);
    cyl(x, 0.46, F + 3.45, 0.3, 0.92, 0.3, '#a6634c');
  }
  for (let z = -22; z <= 22; z += 5.5) cyl(-hw - 2.45, 1.62, z, 0.09, 3.24, 0.09, iron);

  // Exterior entrance steps beside door, tables and wash basins (outside u = -5.6 corridor).
  for (const x of [-8.0, -1.5, 2.5, 6.5]) table(t, x, F + 1.25, 2.95);
  for (let i = 0; i < 6; i++)
    t.put(
      'smooth',
      -3.75,
      0.22 + 0.34 * i,
      F + 0.68,
      1.05,
      0.42,
      0.85,
      i % 2 ? '#b69356' : '#d5b063',
      0.14 * i,
    );
  for (const x of [-10.7, 0.6, 8.6]) {
    cyl(x, 1.13, F + 2.85, 0.48, 0.44, 0.48, '#9fa7ac');
    cyl(x, 1.37, F + 2.85, 0.53, 0.056, 0.53, '#d4dad9');
  }

  // Satellite signature #2: Silvery-grey NW side annex & upper corner return (matching photo & plan bldg 49).
  annexShed(box, hw + 1.55, 18.0, 3.1, 15.0, 3.08, -0.1, '#ced4ce', '#b8c0bf', '#9da5a5');
  corrugatedRoof(box, hw - 0.15, 3.56, F + 1.65, 6.4, 2.4, '#c2c8c7', '#a2aaaa', 0, 0, 0.07, false, 0.65);

  // Satellite signature #3: Silvery-grey East mid-flank annex separated from veranda by recessed bay.
  annexShed(box, -hw - 4.35, 10.2, 3.5, 9.6, 2.98, 0.1, '#ccd1cb', '#b5bdbf', '#98a1a4');
  box(-hw - 3.0, 1.2, 15.6, 0.4, 2.4, 1.8, '#8d897c');

  // Rear serving counter & Satellite signature #4: South grey-roofed service porch + angled compound wall.
  box(0, 1.12, -F + 2.54, 14.2, 1.99, 1.42, '#d8d7c8');
  box(0, 2.19, -F + 2.54, 14.7, 0.11, 1.78, '#848e8b');
  annexShed(box, -0.8, -F - 2.8, 6.2, 5.6, 3.15, 0, '#d2d5ce', '#b2b9bd', '#949ca0');
  box(-8.4, 1.0, -F - 3.1, 8.8, 2.0, 0.45, '#ccb994');
  box(-8.4, 2.04, -F - 3.1, 8.9, 0.12, 0.56, '#968466');
  box(5.75, 1.0, -F - 3.1, 6.8, 2.0, 0.45, '#ccb994');
  box(5.75, 2.04, -F - 3.1, 6.9, 0.12, 0.56, '#968466');
  box(11.1, 1.0, -F - 1.1, 5.6, 2.0, 0.45, '#ccb994', -0.78);

  // Satellite signature #5: North open-breezeway corrugated dining/wash shed (bldg 48) + compound walls.
  const shedZ = 36.4,
    shedX = 1.5;
  box(shedX, 0.06, shedZ, 18.8, 0.12, 5.3, '#c4b898');
  corrugatedRoof(box, shedX, 3.15, shedZ, 18.6, 5.1, '#b8ab86', '#9a8d69', 0, 0, 0.06, false, 0.62);
  // Posts frame u = -5.6 cleanly between x = -7.5 and -3.6 so walk corridor remains open.
  for (const x of [-7.5, -3.6, 0.2, 4.0, 7.6, 10.4])
    for (const z of [shedZ - 2.35, shedZ + 2.35]) cyl(x, 1.55, z, 0.085, 3.1, 0.085, iron);
  // Utility sink / counter along West half of north shed (leaving East breezeway clear).
  box(5.4, 0.95, shedZ + 2.15, 9.6, 1.9, 0.42, '#cfd1c5');
  box(5.4, 0.65, shedZ + 1.35, 9.2, 0.7, 0.75, '#b6bcbc');
  // Compound fence walls framing the North courtyard & East gate path.
  box(-10.5, 0.95, 33.7, 5.8, 1.9, 0.4, '#ccb994');
  box(-12.9, 1.0, 31.3, 0.55, 2.0, 0.55, '#d8cfb2');
  box(-12.9, 1.0, 27.6, 0.55, 2.0, 0.55, '#d8cfb2');
  box(11.9, 0.95, 33.8, 0.42, 1.9, 13.5, '#ccb994');
  // Small dark-grey NW yard canopy near courtyard entrance toward Informatics.
  box(12.2, 1.2, 44.5, 3.4, 2.4, 5.8, '#8d9088');
  box(12.2, 2.52, 44.5, 3.8, 0.24, 6.2, '#4a4e4c');

  // Front signboard resized cleanly for 18.4m gable wall.
  box(2.6, 4.95, F + 0.34, 8.4, 2.85, 0.19, '#5c8aab');
  sign('COMMON MESS', 5.65, F + 0.45, 8.1, 1.08, '#e3eced', accent, 2.6);
  sign('UNIVERSITY HOSTELS', 4.64, F + 0.45, 8.1, 0.85, '#e3eced', accent, 2.6);
  sign('KAKATIYA UNIVERSITY, WGL', 3.98, F + 0.45, 8.1, 0.47, '#e3eced', accent, 2.6);

  // Parked motorbikes tucked near East & West courtyard edges (clear of u = -5.6 path).
  for (const x of [-11.5, -10.1, -8.7, 5.2, 6.6, 8.0]) bike(t, x, F + 6.3, x < 0 ? -0.32 : 0.32);

  // Dense perimeter trees matching the satellite canopy around West, East and North edges.
  for (const [tx, tz, ts] of [
    [17.5, 22.0, 1.15],
    [17.2, 3.0, 1.25],
    [16.8, -14.0, 1.15],
    [15.8, -26.5, 1.1],
    [-17.8, -16.0, 1.2],
    [-18.8, -1.0, 1.15],
    [-17.6, 20.5, 1.05],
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
  const wall = mess ? '#d4e6cd' : '#f6e4b8',
    accent = mess ? '#395b94' : '#2e6259';
  c.fillStyle = mess ? '#c4b493' : '#c5a57c';
  if (mess) {
    c.fillRect(-w / 2 - 4, -F - 4.5, w + 8, d + 22);
    c.fillStyle = '#d3c8ad';
    c.fillRect(-w / 2 - 3.6, F + 0.5, w + 7, 13.5);
  } else {
    c.fillRect(-w / 2 - 2, -F - 3, w + 4, d + 16);
  }
  box(0, 0.065, 0, w + 0.6, 0.13, d + 0.52, '#9c937e');
  // Open-front dining area. Only walls and furniture stop the walker.
  box(0, mess ? 3.3 : 2, -F, w, mess ? 6.6 : 4, 0.38, wall);
  for (const s of [-1, 1]) {
    const side = local(t, (s * w) / 2, 0, (s * Math.PI) / 2);
    const bays = mess ? 12 : 4;
    for (let j = 0; j < bays; j++) {
      const x = d * ((j + 0.5) / bays - 0.5),
        bw = d / bays;
      if (!mess && j === (s > 0 ? 0 : bays - 1)) continue;
      side.box(x, 1.89, 0, bw, 3.78, 0.4, wall);
      side.box(x, 0.5, 0.02, bw, 1, 0.51, mess ? '#d3c7af' : '#bf926b');
      side.box(x, 2.05, 0, bw * 0.56, 1.89, 0.5, shade);
      for (let i = -3; i <= 3; i++) side.box(x + i * (mess ? 0.28 : 0.32), 2.05, 0.3, 0.05, 1.9, 0.06, iron);
      side.box(x, 3.11, 0.36, bw * 0.67, 0.15, 1, wall);
      if (mess) {
        side.box(x, 5.23, 0, bw, 3, 0.38, wall);
        side.box(x, 5.56, 0, 1.98, 0.77, 0.48, '#566566');
        side.put('glow', x, 5.56, -0.252, 1.81, 0.63, 0.042, '#e9f4ed');
        side.put('glow', x, 2.05, -0.264, bw * 0.55, 1.81, 0.04, '#d2dfc4');
        for (let k = -3; k <= 3; k++) side.box(x + 0.27 * k, 2.05, -0.31, 0.031, 1.85, 0.043, iron);
        for (let k = -1; k <= 1; k++) side.box(x, 2.05 + 0.45 * k, -0.31, bw * 0.57, 0.041, 0.04, iron);
        side.box(x - bw / 2, 3.42, 0, 0.41, 6.84, 0.65, '#62a99e');
      }
    }
  }
  if (mess) {
    buildMessCompound(t, w, d, F, wall, accent);
  } else {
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
