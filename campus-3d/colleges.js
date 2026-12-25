import { local, bike } from './parts.js';
const { PI, sin, cos, hypot } = Math;
const cream = '#f4e5bc',
  ivory = '#fff5d7',
  red = '#b55642',
  slate = '#55565a';

function windows(t, x, y, z, width = 1.64) {
  const { box } = t;
  box(x, y, z, width + 0.22, 1.97, 0.19, '#c3ac88');
  box(x, y, z + 0.11, width, 1.78, 0.13, '#35465a');
  for (let j = -3; j <= 3; j++) box(x + (j * width) / 7, y, z + 0.185, 0.036, 1.79, 0.032, '#342e29');
  for (let i = -2; i <= 2; i++) box(x, y + i * 0.31, z + 0.19, width, 0.038, 0.038, slate);
  box(x, y + 1.04, z + 0.22, width + 0.42, 0.12, 0.75, ivory);
  box(x, y - 0.94, z + 0.19, width + 0.2, 0.12, 0.42, cream);
}
function teachingWing(t, length, depth, floors) {
  const h = floors * 3.85 + 0.34;
  t.box(0, h / 2, 0, length, h, depth, cream);
  t.box(0, 0.36, 0, length + 0.13, 0.72, depth + 0.19, '#857f71');
  t.box(0, h, 0, length + 0.55, 0.32, depth + 0.63, ivory);
  for (let i = 0; i < 4; i++) {
    const L = i % 2 ? depth : length,
      D = i % 2 ? length : depth,
      a = (i * PI) / 2;
    const face = local(t, (sin(a) * D) / 2, (cos(a) * D) / 2, a);
    face.box(0, h + 0.36, 0, L, 0.81, 0.25, cream);
    const count = Math.floor(L / 4);
    for (let k = 0; k < count; k++) {
      const x = L * ((k + 0.5) / count - 0.5);
      for (let f = 0; f < floors; f++) windows(face, x, 2.32 + 3.85 * f, 0.045);
    }
  }
}

export function college(p, t) {
  const women = p.id === 'women',
    { box, c, sign, cyl } = t;
  const floors = women ? 3 : 2,
    H = 3.85 * floors + 0.34,
    F = p.d / 2;
  const colour = women ? '#e4d888' : '#e8d6c2',
    accent = women ? red : '#ae5a4a',
    side = p.w / 2;
  // Both plans are open on the rear side. Use the footprint rather than the sign pin.
  c.fillStyle = women ? '#d8b890' : '#bfa57d';
  c.fillRect(-side - 1, -F - 1, 2 * side + 2, p.d + 2);
  c.fillStyle = '#c4b9a3';
  c.fillRect(-side - 1, F, p.w + 2, 18);
  c.fillStyle = '#a59369';
  c.fillRect(-side + 12, -F + 3, p.w - 24, p.d - 29);
  for (const s of [-1, 1]) {
    teachingWing(
      local(t, s * (side - 5.3), women ? -3.2 : -5.2, PI / 2),
      p.d - (women ? 14.5 : 10.5),
      10.55,
      floors,
    );
    for (let j = 0; j < 3; j++) t.tree(s * (side - 12.4), -F + 11 + (j * (p.d - 27)) / 3, 0.79);
    box(s * (side / 2 + 1.36), H / 2, F - 5.24, side - 2.72, H, 10.48, cream);
    box(s * (side / 2 + 1.35), 0.33, F, side - 2.61, 0.66, 0.24, '#74746d');
    box(s * side, H / 2, F - 5.2, 0.48, H + 0.95, 10.7, ivory);
    for (let j = 0; j < 2; j++)
      for (let f = 0; f < floors; f++)
        windows(local(t, s * side, F - 5.2, (s * PI) / 2), j * 4 - 2, 2.26 + f * 3.85, 0.21);
  }
  box(0, H / 2 + 1.9, F - 5.24, 5.46, H - 3.8, 10.48, cream);
  box(0, H + 0.12, F - 5.26, p.w + 0.65, 0.32, 11, '#d9caa6');
  box(0, H + 0.56, F, p.w, 1.14, 0.4, ivory);
  const bay = (side - 4.8) / 6;
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = s * (4.8 + (j + 0.5) * bay);
      box(x, H / 2 + 0.35, F + 0.01, bay, H - 0.67, 0.22, j === 0 || j === 4 || j === 5 ? colour : cream);
      box(x + s * bay * 0.5, H / 2 + 0.53, F + 0.26, 0.37, H + 1.06, 0.56, ivory);
      for (let f = 0; f < floors; f++) {
        windows(t, x, 2.32 + f * 3.85, F + 0.14);
        windows(local(t, 0, F - 10.49, PI), x, 2.32 + f * 3.85, 0.025);
      }
      if (women)
        for (let k = -2; k < 3; k++) box(x + 0.52 * k, H + 0.53, F + 0.22, 0.13, 0.61, 0.06, '#8f775c');
    }
    for (const k of [1.42, 3.61]) {
      const x = s * (4.8 + k * bay);
      box(x, H / 2 + 2.66, F + 0.38, 1.21, H - 3.27, 0.72, accent);
      box(x, H + 1.03, F + 0.39, 1.36, 0.19, 0.92, ivory);
    }
    const x = s * (4.8 + 2.52 * bay);
    box(x, 4.17, F + 0.45, 2.18 * bay, 0.36, 0.85, ivory);
    if (women) {
      box(x, H + 0.58, F + 0.41, 2.5, 2.64, 0.63, red);
      box(x, H + 1.08, F + 0.76, 1.69, 2.3, 0.12, cream);
      cyl(x, H + 0.58, F + 0.86, 1.28, 0.18, 1.28, red, 0, 0, PI / 2);
      for (let j = -1; j <= 1; j++) box(x + 1.94 * j, H + 1.9, F + 0.52, 2, 0.13, 0.24, slate);
    }
    for (const z of [F + 0.2, F + 5.65]) {
      const x = s * 4.87;
      box(x, 2.54, z, 0.81, 5.08, 0.83, ivory);
      box(x, 1.14, z, 0.87, 2.28, 0.89, '#746d64');
      box(x, 4.82, z, 1.18, 0.5, 1.19, cream);
    }
    for (let j = 0; j < 4; j++) bike(t, s * (7.72 + j * 1.46), F + 3.4, 0.5 * s);
  }
  box(0, 5.28, F + 2.7, 12.1, 0.62, 7.37, ivory);
  box(0, 5.64, F + 6.34, 12.03, 0.16, 0.13, red);
  for (let i = 0; i < 4; i++)
    box(0, 0.067 * (4 - i), F + 6.3 + 0.31 * i, 8.25, 0.134 * (4 - i), 0.32, '#ac9a7c');
  box(0, 0.28, F + 3, 10, 0.53, 6.24, '#b29470');
  if (women) {
    box(0, 9.41, F + 0.76, 8.08, 7.8, 1.68, '#ded588');
    for (const s of [-1, 1]) box(s * 4.04, 9.44, F + 1.62, 0.43, 7.97, 0.47, ivory);
    for (let i = -1; i < 2; i++) windows(t, 1.54 * i, 10.5, F + 1.67, 1.16);
    // Shallow barrel roof with visible steel ribs.
    for (let k = -10; k <= 10; k++) {
      const a = k * 0.055,
        x = 10 * sin(a),
        y = 4.81 + 10 * cos(a);
      box(x, y, F, 0.6, 0.15, 7.33, '#474647', 0, -a);
      for (const z of [F + 3.54, F + 2.07]) box(x, y - 0.37, z, 0.58, 0.086, 0.12, '#67523d', 0, -a);
      if (k % 2 === 0) box(x, y - 0.19, F + 3.54, 0.062, 0.43, 0.07, '#443d34');
    }
    for (const x of [-2.85, 2.85]) box(x, 9.42, F + 1.62, 0.32, 7.89, 0.31, cream);
    // Low planted oval and freestanding blue sign beside the approach road.
    for (const s of [-1, 1]) {
      const x = s * 14.7;
      t.disc(x, F + 14, 8.9, 3.77, '#ad815a');
      t.tree(x, F + 14, 1.13);
      for (let j = 0; j < 36; j++) {
        const a = (j * PI) / 18;
        box(
          x + 8.87 * sin(a),
          0.24,
          F + 14 + 3.7 * cos(a),
          hypot(1.58 * cos(a), 0.68 * sin(a)),
          0.48,
          0.26,
          ivory,
          atan(a),
        );
      }
    }
    function atan(a) {
      return Math.atan2(3.7 * sin(a), 8.87 * cos(a));
    }
    for (const x of [-12.9, -6.1]) box(x, 1.23, F + 18, 0.086, 2.46, 0.086, slate);
    sign('UNIVERSITY COLLEGE OF ENGINEERING', 2.15, F + 18.12, 7.13, 0.62, '#233651', '#fff', -9.5);
    sign('& TECHNOLOGY FOR WOMEN', 1.52, F + 18.12, 7.13, 0.66, '#233651', '#fff', -9.5);
    sign('KAKATIYA UNIVERSITY', 0.98, F + 18.12, 7.13, 0.44, '#233651', '#e7d2a4', -9.5);
    sign('ENGINEERING & TECHNOLOGY FOR WOMEN', 5.24, F + 6.49, 11.7, 0.61, '#ecdfbd', '#543529');
  } else {
    box(0, H + 1, F + 0.09, 19.6, 2.4, 0.64, red);
    box(0, H + 0.55, F + 0.48, 13.44, 1.8, 0.32, ivory);
    for (const x of [-8, 8]) cyl(x, H + 1.28, F + 0.47, 0.73, 0.17, 0.73, cream, 0, 0, PI / 2);
    for (const x of [-1.65, 1.65]) cyl(x, 2.52, F + 5.9, 0.48, 5.04, 0.48, ivory);
    box(0, 2.1, F - 1.2, 5.5, 4.2, 0.35, '#24303b');
    box(0, 1.55, F - 0.98, 2.9, 3.1, 0.16, '#5a3a2a');
    for (const s of [-1, 1]) box(s * 1.45, 2.1, F - 0.96, 0.16, 4.2, 0.22, ivory);
    sign('KU COLLEGE OF ENGINEERING & TECHNOLOGY', 6.13, F + 6.45, 10.77, 1.08, '#25564e');
    sign('KAKATIYA UNIVERSITY', 5.33, F + 6.45, 10.77, 0.55, '#25564e');
    for (const x of [-19, 18]) t.tree(x, F + 13);
    for (let i = 0; i < 2; i++) {
      const shed = local(t, -59 - i * 16, -12, 0);
      shed.box(0, 2.7, 0, 13, 5.4, 58, '#c3b9a2');
      for (const s of [-1, 1]) shed.box(s * 3.46, 5.99, 0, 7.23, 0.28, 59, '#a4a6a0', 0, -s * 0.18);
      shed.box(0, 2.15, 29, 8, 4.3, 0.3, slate);
    }
  }
}

export function engineeringHostel(p, t) {
  const boys = p.id === 'engboys';
  const { box, sign } = t;
  for (const s of [-1, 1]) {
    const wing = local(t, s * 23, 0, PI / 2);
    teachingWing(wing, boys ? 36 : 43, 12, 3);
    for (let level = 0; level < 3; level++) {
      const y = level * 3.85 + 0.35;
      wing.box(0, y, -7 * s, boys ? 36 : 43, 0.25, 2.9, '#c58461');
      wing.box(0, y + 1, -8.21 * s, boys ? 36 : 43, 0.12, 0.13, slate);
      for (let j = -8; j <= 8; j++) wing.box(j * 2, y + 0.55, -8.2 * s, 0.08, 0.94, 0.08, slate);
    }
    for (let i = -4; i <= 4; i++) wing.box(i * 4, 6, -8.15 * s, 0.38, 12, 0.38, ivory);
    if (!boys) sign('BLOCK ' + (s < 0 ? 'C' : 'D'), 4.39, 21.95, 6.7, 0.89, '#493963', '#fff', 23 * s);
    t.tree(s * 11, 6, 1.1);
    t.tree(s * 12, -8, 0.83);
    box(s * 5, 1.71, 18, 0.5, 3.42, 0.5, red);
    t.shrub(s * 9.43, 17, 7.81, 0.94);
  }
  if (boys) teachingWing(local(t, 0, -12, 0), 34, 11, 3);
  box(0, 3.59, 18, 11, 0.61, 1.36, cream);
  sign(boys ? 'KUCET  •  BOYS HOSTEL' : 'KUCET  •  GIRLS HOSTEL', 3.52, 18.74, 10, 0.93, '#244857');
  t.c.fillStyle = '#cab593';
  t.c.fillRect(-3, -6, 6, 39);
}
export function gym(t) {
  const { box, sign } = t;
  box(0, 3, 0, 24, 6, 20, '#cec5b2');
  for (const s of [-1, 1]) {
    box(0, 6.78, s * 5.13, 25, 0.26, 10.61, '#979797', 0, 0, s * 0.16);
    for (let j = -11; j <= 11; j++) box(j, 6.93, s * 5.13, 0.056, 0.085, 10.64, '#b4b4b3', 0, 0, s * 0.16);
    for (let j = -2; j <= 2; j++) box(12 * s, 4.12, 3.5 * j, 0.32, 1.5, 2.61, '#324e5c');
    for (let j = 0; j < 6; j++) box(s * (4.4 + 1.32 * j), 4.85, 10, 0.98, 1.15, 0.25, '#435466');
  }
  box(-2, 2.08, -11.86, 11, 4.16, 4, '#b39275');
  box(-2, 4.26, -11.86, 11.6, 0.25, 4.57, '#925942');
  box(0, 1.74, 10, 5.21, 3.48, 0.32, slate);
  box(0, 3.61, 11.16, 7.81, 0.27, 2.84, cream);
  sign('GYMNASIUM', 4.38, 12.48, 7.48, 1.28, '#24455e');
}
