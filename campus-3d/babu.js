import { local, bike } from './parts.js';
const { PI, sin, cos, abs } = Math;
const ivory = '#ebe6db',
  wood = '#956842';
const wall = '#f7e6c0',
  band = '#678ca1',
  steel = '#623f31',
  blue = '#d3e2e7',
  concrete = '#696f73';
function bay(t, x, y, z, open = false) {
  const { box } = t;
  if (!open) {
    box(x - 1, y + 1.15, z, 1.25, 2.3, 0.11, '#70584c');
    box(x - 1, y + 1.09, z + 0.073, 1.08, 2.18, 0.085, '#aca194');
    box(x - 0.64, y + 1, z + 0.15, 0.19, 0.035, 0.086, steel);
  }
  box(x + 0.94, y + 1.51, z, 1.43, 1.42, 0.17, '#47372e');
  box(x + 0.94, y + 1.51, z + 0.1, 1.29, 1.29, 0.064, '#35465a');
  for (let j = -2; j < 3; j++) box(x + 0.94 + j * 0.25, y + 1.51, z + 0.15, 0.03, 1.32, 0.035, '#252628');
  box(x + 0.94, y + 1.51, z + 0.17, 1.31, 0.041, 0.04, '#847f75');
  box(x + 0.94, y + 0.77, z + 0.09, 1.58, 0.13, 0.38, '#dfd5bd');
}
function gallery(t, count, skip, room) {
  const { box, cyl } = t,
    width = count * 4;
  t.put('step', 0, 0.46, 1.22, width, 0.92, 2.48, concrete);
  for (let j = 0; j < count; j++) {
    const x = (j + 0.5) * 4 - width / 2;
    for (let level = 0; level < 2; level++) {
      const y = 0.93 + level * 3.55,
        gap = skip && abs(x) < 4 && level === 0;
      if (!gap) bay(t, x, y, 0.02, room && x === 10 && !level);
      if (!gap) {
        box(x, y + 0.42, 2.36, 4, 0.82, 0.18, wall);
        box(x, y + 0.86, 2.36, 4, 0.075, 0.22, '#e9e8de');
        box(x, y + 1.16, 2.36, 4, 0.055, 0.064, steel);
        for (let i = -1; i <= 1; i++) box(x + i, y + 1.01, 2.36, 0.033, 0.28, 0.034, steel);
      }
      if (gap && x < 0) continue;
      box(x + 2, y + 1.77, 2.31, 0.31, 3.55, 0.34, blue);
      if (j % 3 === 0) cyl(x + 2.2, y + 1.77, 2.48, 0.115, 3.56, 0.115, '#e3ded2');
      if (!gap && (j * 3 + level) % 4 !== 0) {
        box(x, y + 1.93, 2.42, 4, 0.016, 0.017, '#554335');
        const palette = ['#f1eddf', '#86594f', '#363b4c', '#9aadb3', '#a54339', '#45637a'];
        for (let k = 0; k < (j % 3) + 1; k++) {
          const u = x - 0.88 + k * 0.86,
            col = palette[(j + 3 * k + level) % 6];
          for (let r = 0; r < 5; r++)
            box(
              u + r * 0.12,
              y + 1.54,
              2.47 + 0.024 * (r % 2),
              0.128,
              0.78 + 0.03 * cos(r),
              0.035,
              col,
              0,
              0,
              0.045 * sin(r),
            );
          if ((j + k) % 3 === 1)
            for (let r = 0; r < 4; r++) box(u + 0.24, y + 1.29 + 0.12 * r, 2.51, 0.6, 0.026, 0.022, blue);
        }
      }
    }
  }
  for (let k = 0; k < 3; k++) {
    const y = 0.93 + k * 3.55;
    t.put('step', 0, y - 0.116, 1.24, width, 0.23, 2.65, '#dcc9b1');
    t.put('step', 0, y - 0.09, 2.53, width, 0.18, 0.18, band);
  }
  for (let x = -width / 2; x <= width / 2; x += 0.8)
    t.put('step', x, 0.935, 1.23, 0.011, 0.012, 2.45, '#b5a18c');
  for (let z = 0.6; z <= 2.4; z += 0.6) t.put('step', 0, 0.936, z, width, 0.012, 0.013, '#b5a18c');
  box(0, 8.4, 2.43, width, 0.72, 0.22, band);
  box(0, 8.81, 2.43, width, 0.12, 0.3, ivory);
}

function room(t) {
  const { box, cyl } = t;
  for (const s of [-1, 1]) {
    const x = s * 1.98;
    for (const r of [-1, 1])
      for (const k of [-1, 1]) box(x + r * 0.41, 1.2, 0.4 + k * 0.94, 0.048, 0.54, 0.05, steel);
    box(x, 1.44, 0.4, 0.97, 0.085, 2.07, steel);
    box(x, 1.56, 0.4, 0.95, 0.17, 2.04, s === 1 ? '#668697' : '#a97058');
    box(x, 1.68, 1.09, 0.74, 0.13, 0.45, '#e6dec5');
    box(x, 1.74, 1.42, 0.99, 0.58, 0.047, '#454b49');
    box(x, 2.12, 3.59, 1.4, 2.38, 0.72, '#cfc5ac');
    for (const r of [-1, 1]) {
      box(x + 0.335 * r, 2.12, 3.19, 0.641, 2.33, 0.065, '#deceb4');
      box(x + 0.09 * r, 2.17, 3.12, 0.036, 0.22, 0.04, steel);
    }
  }
  box(0, 2.68, 3.97, 2.53, 1.85, 0.14, '#72959d');
  for (let i = -4; i <= 4; i++) box(i * 0.26, 2.68, 3.85, 0.042, 1.88, 0.036, steel);
  box(0, 2.68, 3.85, 2.54, 0.045, 0.05, steel);
  box(0, 3.32, 3.52, 3.68, 0.019, 0.019, steel);
  for (let k = 0; k < 8; k++) {
    box(-0.45 + 0.105 * k, 2.94, 3.47 + 0.026 * (k % 2), 0.114, 0.79, 0.047, k % 2 ? '#a78d9f' : '#b29aae');
  }
  for (let j = -3; j <= 3; j++) box(0.28 * j, 1.24, 2.67, 0.04, 0.45, 0.35, '#ceba99');
  for (let j = 0; j < 6; j++) t.put('step', j - 2.5, 0.941, 0, 0.015, 0.007, 7.93, '#a79b89');
  for (let j = 0; j < 8; j++) t.put('step', 0, 0.941, j - 3.5, 5.9, 0.008, 0.015, '#a79b89');
  cyl(0, 4.06, 0, 0.05, 0.63, 0.05, steel);
  cyl(0, 3.76, 0, 0.31, 0.18, 0.31, '#d6d1bd');
  for (let i = 0; i < 3; i++)
    box(0.48 * cos(i * 2.094), 3.76, -0.48 * sin(i * 2.094), 0.79, 0.034, 0.146, ivory, i * 2.094);
  box(0, 1.45, 2.66, 1.76, 0.08, 0.72, wood);
  for (const s of [-1, 1]) box(0.8 * s, 1.2, 2.66, 0.05, 0.55, 0.66, steel);
  for (let i = 0; i < 4; i++)
    box(0.43, 1.515 + i * 0.045, 2.66, 0.3, 0.04, 0.41, i % 2 ? blue : '#8d4037', i * 0.25);
}

function yard(t) {
  const { put, disc, c, box } = t;
  c.fillStyle = '#bc835d';
  c.fillRect(-24, -33, 48, 26);
  for (let i = 0; i < 140; i++)
    disc(23 * sin(i * 3.8), -33 + (25 * (i % 17)) / 17, 1.2, 0.45, i % 2 ? '#ad633d39' : '#efb48038');
  for (const x of [-19, 18]) {
    t.tree(x, -20.4, 1.24);
    for (let i = 0; i < 2; i++) {
      const bench = local(t, x + (i ? 2 : -2), -20, 0);
      bench.box(0, 0.53, 0, 2.41, 0.12, 0.5, band);
      for (const s of [-1, 1]) bench.box(s * 0.84, 0.26, 0, 0.15, 0.52, 0.51, blue);
      bench.box(0, 0.97, -0.28, 2.41, 0.56, 0.11, band);
    }
  }
  // A small marbles circle, with anonymous figures in seated and crouched poses.
  for (let i = 0; i < 28; i++)
    put(
      'step',
      4 + 0.71 * cos((i * PI) / 14),
      0.018,
      -16 + 0.71 * sin((i * PI) / 14),
      0.16,
      0.013,
      0.026,
      '#f0d3ab',
      PI / 2 - (i * PI) / 14,
    );
  for (let i = 0; i < 13; i++)
    put(
      'smooth',
      4 + 0.41 * sin(i * 28),
      0.042,
      -16 + 0.5 * cos(i * 1.94),
      0.075,
      0.077,
      0.075,
      ['#296d61', '#bfd5b0', '#8a372a'][i % 3],
    );
  for (let j = 0; j < 3; j++) {
    const a = 0.47 + 2.27 * j,
      b = local(t, 4 + 1.38 * sin(a), -16 + 1.38 * cos(a), a + PI);
    const skin = '#955d40',
      pants = '#2c3b4a',
      shirt = ['#9d5040', '#35576a', '#e9c884'][j],
      lift = j === 2 ? 0.51 : 0;
    b.put('smooth', 0, 0.51 + lift * 0.85, 0.021, 0.405, 0.31, 0.32, shirt);
    b.put('smooth', 0, 0.69 + lift, 0.09, 0.48, 0.65, 0.36, shirt, 0, 0, lift ? 0.04 : 0.42);
    b.put('smooth', 0, 1.11 + lift, lift ? 0.11 : 0.31, 0.25, 0.34, 0.27, skin, 0, 0, 0.37);
    b.put('smooth', 0, 1.2 + lift, lift ? 0.09 : 0.26, 0.28, 0.24, 0.29, '#27201c');
    for (const s of [-1, 1]) {
      b.put('smooth', s * 0.22, 0.72 + lift, 0.19, 0.14, 0.45, 0.16, shirt, 0, s * 0.21, 0.07);
      b.put('smooth', s * 0.225, 0.39 + lift, 0.32, 0.11, 0.47, 0.12, skin, 0, 0, lift ? 0.02 : -0.65);
      b.put('smooth', s * 0.135, 0.39 + lift * 0.76, 0.14, 0.22, 0.55, 0.22, pants, 0, 0, lift ? 0.09 : 1.35);
      b.put(
        'smooth',
        s * 0.15,
        0.247 + lift * 0.14,
        lift ? 0.1 : 0.32,
        0.18,
        0.665,
        0.19,
        pants,
        0,
        0,
        lift ? 0.04 : 0.24,
      );
      b.put('smooth', s * 0.15, 0.07, lift ? 0.13 : 0.35, 0.164, 0.11, 0.3, '#302c2b');
    }
  }
  for (let j = 0; j < 9; j++) box(4.2 * j - 17, 0.48, -32, 0.21, 0.96, 1.04, concrete);
  box(0, 0.97, -32, 34, 0.08, 1.04, concrete);
}
export function babu(t) {
  const { box, put, sign } = t,
    slab = (...a) => put('step', ...a);
  yard(t);
  // Cut the open passage and a single furnished room out of the ground floor.
  slab(0, 0.46, 0, 72, 0.92, 8, concrete);
  slab(0, 0.927, 0, 72, 0.015, 8, '#d6c3aa');
  box(0, 6.24, 0, 72, 3.55, 8, wall);
  for (const [l, r] of [
    [-36, -13],
    [-7, -2.14],
    [2.14, 36],
  ])
    box((l + r) / 2, 2.68, 0, r - l, 3.57, 8, wall);
  box(-10, 2.68, 3.97, 6, 3.57, 0.12, wall);
  for (const [l, r] of [
    [-13, -9.65],
    [-8.35, -7],
  ])
    box((l + r) / 2, 2.68, -3.98, r - l, 3.57, 0.16, wall);
  box(-9, 3.85, -3.97, 1.4, 1.22, 0.17, wall);
  box(-8.39, 2.05, -3.41, 0.09, 2.25, 1.13, '#876854');
  room(local(t, -10, 0, 0));
  box(0, 8.02, 0, 72.6, 0.25, 8.6, ivory);
  gallery(local(t, 0, 4, 0), 18, true, false);
  gallery(local(t, 0, -4, PI), 18, true, true);
  for (const s of [-1, 1]) {
    const wing = local(t, s * 30, -15.25, (-s * PI) / 2);
    wing.box(0, 4, 0, 17.5, 8, 8, wall);
    wing.box(0, 0.43, 0, 17.6, 0.86, 8.17, concrete);
    wing.box(0, 8.12, 0, 17.89, 0.25, 8.4, band);
    gallery(local(wing, 0, 4, 0), 4, false, false);
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 2; j++) bay(local(wing, 0, -4, PI), i * 4, 0.93 + j * 3.55, 0);
    box(s * 5.42, 2.7, 8.61, 0.48, 3.56, 0.49, ivory);
    box(s * 5.42, 4.36, 8.61, 0.52, 0.33, 0.57, band);
    for (const z of [9.5, -6.7]) box(3 * s, 1.28, z, 0.068, 0.9, 0.065, steel);
    for (let i = 0; i < 2; i++) bike(t, s * (4.3 + i * 1.14), 11.13, s * 0.35);
    t.tree(s * 11, 12, 1.12);
    for (let j = 0; j < 3; j++) {
      const x = s * (6 + 4 * j);
      for (const u of [-0.09, 0.09]) put('smooth', x + u, 0.976, -4.52, 0.13, 0.08, 0.29, '#362e2a', 0.2 * j);
    }
    t.cyl(s * 18, 1.13, -4.54, 0.37, 0.39, 0.37, '#77b6c9');
  }
  slab(0, 0.465, 7.6, 12, 0.93, 2.83, '#bdaf9d');
  box(0, 4.53, 7.34, 13.11, 0.34, 3.82, ivory);
  sign('BABU JAGJEEVAN RAM HOSTEL', 4.57, 9.3, 13.1, 0.84, band, '#fff');
  for (let i = 0; i < 8; i++)
    for (const s of [-1, 1]) {
      const h = 0.93 * (1 - i / 8);
      slab(0, h / 2, s * ((s === 1 ? 9.17 : 6.74) + i * 0.36), s === 1 ? 6.19 : 4.14, h, 0.37, '#d1b799');
    }
}
