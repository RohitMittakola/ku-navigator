import { local } from './parts.js';
import { places } from './places.js';
const { sin, cos, PI, abs, min, max } = Math;
const steel = '#a6a6a1',
  ivory = '#f6e8cd',
  maroon = '#742d38',
  wood = '#99623e';

// Interior views and exterior approaches share one model, collision grid and walking surface.
const interiors = {
  auditorium: [0, 8.2, 0, -0.081],
  babu: [-16, -5.32, -PI / 2, -0.06],
  phule: [1.1, 7.35, 0.34, 0.105],
  mess: [-4.5, 4.2, 0.25, 0.06],
};
export const viewpoints = {
  auditorium: [
    ['Aisle', ...interiors.auditorium],
    ['Stage', 0, -18.76, PI, 0.076],
  ],
  babu: [
    ['Corridor', ...interiors.babu],
    ['Room', -9.29, -2.93, PI - 0.17, -0.19],
    ['Yard', -1, -10.45, -0.55, -0.092],
  ],
  phule: [
    ['Court', ...interiors.phule],
    ['Porch', 0, 32, 0, 0.08],
  ],
  mess: [
    ['Dining hall', ...interiors.mess],
    ['Kitchen & Serving', -4.2, 14.8, -2.05, 0.05],
    ['Main gate & courtyard', -16.8, 2.2, -PI / 2, 0.05],
  ],
};
const indoors = places.filter((p) => interiors[p.id] || p.id === 'canal');
export function floorHeight(x, z, terrain) {
  for (const p of indoors) {
    const X = x - p.x,
      Z = z - p.z;
    if (abs(X) > 80 || abs(Z) > 80) continue;
    const u = abs(X * cos(p.a) - Z * sin(p.a)),
      v = Z * cos(p.a) + X * sin(p.a);
    if (p.id === 'auditorium' && u < 16.2 && v > -28.5 && v < 34.8) {
      if (v > 28.4) return max(0, min(0.62, (34.8 - v) * 0.35));
      if (v > 17) return 4.51 - min(1, (v - 17) / 11.36) * 3.89;
      if (v < -14.75) return 0.22 + min(1, (-v - 14.75) * 0.46);
      if (v < -10.5) return 0.22;
      return 0.22 + min(v + 10.5, 25.3) * 0.169;
    }
    if (p.id === 'phule' && v > 9.8 && v < 36 && u < 5.5) return min(0.64, (36 - v) * 0.38, (v - 9.8) * 0.28);
    if (p.id === 'babu' && u < 36) {
      if (v > 9 && v < 11.9 && u < 3.1) return (11.9 - v) * 0.32;
      if (v < -6.56 && v > -9.5 && u < 2.27) return (9.5 + v) * 0.316;
      if ((v >= -6.56 && v <= 6.58) || (v > 6.58 && v <= 9 && u < 6.31)) return 0.93;
      if (v < -6.56 && v > -24 && u > 23.4) return 0.93;
    }
    if (p.id === 'mess') {
      const eu = X * cos(p.a) - Z * sin(p.a);
      if (abs(v) < 28.4 && eu > -19.2 && eu < 12.9) return 0.13;
    }
    if (p.id === 'canal' && u < 4.6 && abs(v) < 20) return 0.165;
  }
  return terrain(x, z);
}

export function auditorium(t) {
  const { box, put, sign, cyl, block } = t;
  // Walkable surfaces have separate geometry from solid walls and seat blocks.
  const slab = (...v) => put('step', ...v);
  const glow = (...v) => put('glow', ...v);
  box(0, 7, -28.21, 34, 14, 0.55, ivory);
  box(0, 12.86, 23.5, 30, 10.4, 10, ivory);
  for (const s of [-1, 1]) {
    box(s * 9.44, 2.06, 27.91, 13.3, 4.12, 0.93, '#36466a');
    box(s * 4.77, 2.21, 28.46, 4.16, 4.42, 0.19, '#514041');
    box(s * 2.62, 2.19, 27.16, 0.17, 4.28, 2.71, wood);
    for (const y of [1.13, 3.87]) box(s * 2.48, y, 27.14, 0.11, 0.06, 2.34, '#dab677');
    box(s * 9.36, 2.1, 18.73, 13.58, 4.2, 0.62, '#e6cda6');
    box(s * 2.58, 2.08, 18.1, 0.18, 4.15, 1.3, wood);
    for (let i = 0; i < 5; i++) box(s * (3.4 + i * 2.7), 2.45, 19.08, 1.78, 2.33, 0.07, '#a28360');
    for (let j = -10; j <= 10; j++) {
      const z = j * 2.05;
      box(s * 16.18, 6.83, z, 0.22, 13.65, 2.033, j % 2 ? '#e0c192' : '#efdab4');
      box(
        s * 15.98,
        7.41 + min(3.1, max(0, (z + 8) * 0.185)),
        z,
        0.31,
        2.22,
        2.13,
        maroon,
        0,
        0,
        z >= -8 && z < 9 ? -0.182 : 0,
      );
      box(
        s * 15.75,
        6.64 + min(3.1, max(0, (z + 8) * 0.185)),
        z,
        0.23,
        0.14,
        2.13,
        ivory,
        0,
        0,
        z >= -8 && z < 9 ? -0.182 : 0,
      );
      if (j % 3 === 0) {
        box(s * 15.75, 4.29, z, 0.26, 8.4, 0.12, wood);
        box(s * 15.37, 6.95, z, 0.55, 1.29, 0.77, '#242528');
      }
    }
    for (const z of [-13, -1, 10]) {
      box(s * 15.76, 1.85 + max(0, z + 10.5) * 0.169, z, 0.29, 3.18, 2.56, wood);
      box(s * 15.56, 3.59 + max(0, z + 10.5) * 0.169, z, 0.17, 0.48, 1.34, '#166043');
    }
  }
  slab(0, 0.09, 1, 32, 0.26, 59, '#ab4341');
  for (let i = 0; i < 22; i++) {
    const y = 0.62 + (3.89 * (i + 1)) / 22;
    slab(0, y / 2, 28.11 - i * 0.517, 8.21, y, 0.521, '#97333b');
    slab(0, y + 0.008, 28.34 - i * 0.517, 8.21, 0.016, 0.035, '#efcea0');
    if (i % 5 === 1) glow(0, 7.61, 28.11 - i * 0.517, 1.45, 0.08, 0.25, '#fff3d7');
  }
  for (const s of [-1, 1]) box(8.79 * s, 3.8, 22.31, 9.16, 7.65, 9.51, '#e6cba6');
  slab(0, 0.31, 30.6, 10, 0.62, 5, '#c8b08d');
  for (let i = 0; i < 5; i++) slab(0, 0.062 * (5 - i), 33.1 + i * 0.33, 10, 0.124 * (5 - i), 0.36, '#d3b28c');
  box(0, 4.68, 28.33, 5.59, 1.14, 0.24, '#392e31');
  sign('AUDITORIUM', 4.65, 28.48, 4.5, 0.63, '#392e31', '#ecd9a8');
  // Lit ceiling coffers and the back wall above the entrance.
  box(0, 13.39, -4.7, 32.51, 0.33, 47.1, '#f2e6d6');
  for (let i = -3; i <= 3; i++) {
    box(i * 4.4, 13.05, -4, 0.42, 0.48, 45, '#f8f1e9');
    for (let j = -4; j <= 4; j++) {
      cyl(i * 4.37, 12.887, j * 4.8 - 3.12, 0.7, 0.048, 0.7, '#fffbe6');
      box(i * 4.37, 13.08, j * 4.8 - 3.12, 3.56, 0.29, 0.34, ivory);
      glow(i * 4.37, 12.826, j * 4.8 - 3.12, 0.56, 0.09, 0.43, (i + j) % 3 ? '#fff6d3' : '#effbff');
    }
  }
  box(0, 10.51, 17.86, 32.3, 5.74, 1.52, '#dbbf96');
  for (let i = -49; i <= 49; i++) box(i * 0.318, 10.42, 17.02, 0.074, 5.19, 0.11, '#bfa178');
  // A central carpeted aisle rises towards the rear, with gaps at cross aisles.
  const rise = 0.178;
  for (let j = 0; j < 24; j++) {
    const z = -10 + j * 1.054,
      y = 0.22 + (j + 0.5) * rise;
    slab(0, y / 2, z, 31.8, y, 1.06, maroon);
    slab(0, y + 0.008, z - 0.505, 2.22, 0.018, 0.04, '#e3b584');
    if (j === 10 || j === 11) continue;
    for (const s of [-1, 1]) {
      block(s * 7.91, z, 12.92, 0.53, 0);
      for (let i = 0; i < 17; i++) {
        const x = s * (1.91 + i * 0.75),
          col = j < 4 ? '#953c38' : (i + j) % 4 ? '#303b49' : '#364454';
        slab(x, y + 0.26, z, 0.26, 0.52, 0.3, '#272833');
        slab(x, y + 0.47, z - 0.06, 0.65, 0.16, 0.53, col);
        slab(x, y + 0.77, z + 0.21, 0.655, 0.86, 0.154, col, 0, 0, -0.1);
        slab(x, y + 1.072, z + 0.137, 0.601, 0.244, 0.09, j < 4 ? '#aa4c43' : '#3a4758');
        slab(x, y + 1.19, z + 0.25, 0.56, 0.059, 0.128, col);
        slab(x - s * 0.335, y + 0.69, z - 0.03, 0.083, 0.081, 0.523, '#c9995c');
        slab(x - s * 0.335, y + 0.42, z - 0.04, 0.066, 0.47, 0.15, '#303138');
      }
    }
  }
  slab(0, 2.255, 15.92, 32, 4.51, 2.47, maroon);
  for (const s of [-1, 1]) {
    block(s * 8.98, -17.05, 14.68, 0.13, 0);
    block(s * 8.53, -14.83, 13.97, 0.08, 0);
  }
  for (const s of [-1, 1]) {
    box(s * 1.29, 3.4, 12.17, 0.23, 4.51, 5.4, ivory);
    box(s * 1.29, 5.75, 12.17, 0.28, 0.13, 5.4, wood);
    for (const x of [2.3, 5.5, 8.7, 11.9, 14.8]) cyl(s * x, 0.81, -14.83, 0.045, 1.22, 0.045, steel);
    for (const y of [0.84, 1.39]) box(s * 8.42, y, -14.83, 13.5, 0.063, 0.064, steel);
  }
  // Stage, central stairs, curtains, display, dais and lectern.
  slab(0, 0.65, -22.54, 32.5, 1.14, 10.99, wood);
  for (let i = 0; i < 6; i++)
    slab(0, 0.22 + 0.082 * (i + 1), -14.96 - 0.38 * i, 3.1, 0.166 * (i + 1), 0.391, '#b98455');
  slab(0, 1.236, -21.1, 22, 0.036, 6.01, '#ac3630');
  box(0, 6.22, -26.24, 31, 11.93, 0.31, '#452229');
  for (let i = -27; i <= 27; i++) cyl(i * 0.56, 6.38, -25.9, 0.62, 10.6, 0.58, i % 2 ? '#7e2333' : '#932e32');
  box(0, 6.3, -25.42, 16.6, 7.35, 0.36, '#583634');
  glow(0, 6.3, -25.19, 16.1, 6.99, 0.12, '#f6eacc');
  sign('KAKATIYA UNIVERSITY', 6.63, -25.09, 13.4, 1.74, '#f6eacc', '#782b37');
  sign('HANAMKONDA   •   TELANGANA', 5.28, -25.08, 7.03, 0.65, '#f6eacc', '#865131');
  for (let i = -4; i <= 4; i++) {
    box(i * 1.32, 1.98, -22.09, 0.76, 1.23, 0.19, '#862b36');
    box(i * 1.32, 1.66, -21.87, 0.82, 0.13, 0.63, '#ae3937');
  }
  box(0, 1.69, -21.06, 12.32, 0.9, 0.87, '#f4f2ed');
  box(-9.6, 1.84, -18.37, 1.33, 1.34, 0.85, '#693e2c');
  box(-9.6, 2.54, -18.37, 1.52, 0.13, 1.03, wood);
  sign('KU', 2.03, -17.927, 0.74, 0.43, '#693e2c', '#f8e6bc', -9.6);
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++) box(s * 12.8, 7.92 - j * 0.91, -18, 0.92, 0.85, 1.2, '#232a32');
}
