import { local } from './parts.js';
const { sin, cos, PI } = Math;
const stone = '#353337',
  gold = '#f4bd42',
  bronze = '#ae6b21',
  highlight = '#ffde73';

export function monument({ box, sign, put, cyl, disc }) {
  disc(0, 0, 6, 5, '#749443');
  box(0, 0.15, 0, 5.5, 0.3, 3.63, '#908576');
  box(0, 0.38, 0, 4.85, 0.27, 3.17, '#5d5552');
  box(0, 1.3, 0, 4.38, 1.72, 2.63, stone);
  box(0, 2.19, 0, 4.68, 0.2, 2.95, '#24262a');
  box(0, 2.34, 0, 4.31, 0.14, 2.58, '#514540');
  sign('RANI RUDRAMADEVI', 1.34, 1.329, 3.17, 0.63, '#302627', highlight);
  for (const y of [0.6, 2.03]) box(0, y, 0, 4.4, 0.06, 2.66, '#967340');
  function oval(x, y, z, w, h, d, a = 0, color = gold) {
    put('smooth', -x, y + 2.4, z, w, h, d, color, 0, -a);
  }
  function link(x, y, u, v, z, r, color = gold) {
    oval(
      (x + u) / 2,
      (y + v) / 2,
      z,
      r,
      Math.hypot(u - x, v - y) + r * 0.67,
      r,
      -Math.atan2(u - x, v - y),
      color,
    );
  }
  // The horse is in profile with one foreleg raised.
  oval(0, 1.78, 0, 2.95, 1.26, 1.09, 0.09);
  oval(-0.96, 1.75, 0, 1.26, 1.32, 1.03);
  oval(0.94, 1.9, 0, 1.1, 1.38, 0.97);
  for (const s of [-1, 1]) {
    const z = s * 0.36,
      dx = s * 0.31;
    link(-1 + dx, 1.78, -0.96 + dx, 0.97, z, 0.45);
    link(-0.96 + dx, 0.97, -1.22 + dx, 0.66, z, 0.24);
    link(-1.22 + dx, 0.66, -1.19 + dx, 0.18, z, 0.18);
    oval(-1.13 + dx, 0.12, z, 0.36, 0.24, 0.27, 0, bronze);
    link(0.84, 1.95, 1.16 + dx, 1.09 + s * 0.32, z, 0.38);
    link(1.16 + dx, 1.12 + s * 0.32, 0.88 + s * 0.17, 0.15 + (s + 1) * 0.27, z, 0.19);
    oval(0.92 + s * 0.17, 0.12 + (s + 1) * 0.27, z, 0.31, 0.24, 0.25, 0.21, bronze);
  }
  oval(1.24, 2.47, 0, 0.87, 1.86, 0.81, -0.43);
  oval(1.81, 3.11, 0, 0.61, 1.19, 0.64, 0.89);
  oval(2.22, 2.81, 0, 0.41, 0.47, 0.53);
  for (const s of [-1, 1]) {
    oval(1.49, 3.61, s * 0.18, 0.18, 0.46, 0.16, -0.19);
    oval(1.87, 3.24, s * 0.297, 0.109, 0.124, 0.068, 0, bronze);
    link(0.41, 2.68, 2.12, 2.79, s * 0.32, 0.048, bronze);
  }
  for (let j = 0; j < 8; j++) {
    oval(1.32 - j * 0.082, 3.4 - j * 0.16, 0, 0.45, 0.23, 0.76, 0.43, bronze);
    oval(-1.42 - 0.58 * sin(j * 0.34), 2.05 - j * 0.176, 0, 0.41, 0.53, 0.42, -0.48, bronze);
  }
  oval(-0.15, 2.28, 0, 1.35, 0.58, 1.24, 0, bronze);
  // Armoured rider, reins, crown, raised sword and buckler.
  oval(-0.13, 2.89, 0, 0.75, 1.17, 0.73, 0.1);
  oval(-0.15, 3.62, 0, 0.51, 0.61, 0.51);
  cyl(0.16, 6.3, 0, 0.58, 0.21, 0.57, highlight);
  put('cone', 0.17, 6.56, 0, 0.53, 0.43, 0.53, gold);
  oval(-0.96, 2.91, -0.21, 1.51, 0.69, 0.35, 0.32, bronze);
  for (const s of [-1, 1]) {
    link(-0.14, 2.51, 0.39, 2.01, s * 0.52, 0.31);
    link(0.39, 2.01, 0.24, 1.46, s * 0.57, 0.24);
    oval(0.35, 1.44, s * 0.58, 0.44, 0.19, 0.27, 0, bronze);
  }
  link(-0.03, 3.19, 0.78, 3.48, -0.22, 0.234);
  link(0.77, 3.48, 1.18, 4.07, -0.22, 0.18);
  oval(1.17, 4.12, -0.22, 0.22, 0.26, 0.27);
  link(1.32, 4.18, 0.96, 4.28, -0.22, 0.08, bronze);
  for (let i = 0; i < 17; i++) {
    const a = i / 17;
    oval(
      1.15 - 0.19 * a - 0.37 * a * a,
      4.21 + a * 1.43,
      -0.22,
      0.133 - 0.085 * a,
      0.177,
      0.076,
      -0.17 - a * 0.46,
      highlight,
    );
  }
  link(-0.39, 3.17, -0.65, 2.83, 0.33, 0.23);
  link(-0.65, 2.83, 0.18, 2.63, 0.35, 0.16);
  for (let i = 0; i < 4; i++)
    oval(-0.16, 3.98 + i * 0.089, 0, 0.54 - 0.084 * i, 0.094, 0.48 - i * 0.056, 0, highlight);
  for (let i = 0; i < 16; i++)
    for (const s of [-1, 1]) {
      const a = (i * PI) / 15;
      oval(1.2 + 0.48 * cos(a), 2.52 + 0.18 * cos(a), s * 0.41 * sin(a), 0.083, 0.095, 0.089, 0, highlight);
      oval(-0.32 + 0.65 * cos(a), 2.03 - 0.18 * sin(a), s * 0.592, 0.11, 0.12, 0.1, 0, highlight);
    }
}
export function highMast({ box, cyl, put, disc }) {
  disc(0, 0, 4, 4, '#bfa889');
  cyl(0, 0.54, 0, 2.15, 1.08, 2.15, '#88847a');
  cyl(0, 1.13, 0, 1, 0.11, 1, stone);
  cyl(0, 11.9, 0, 0.41, 21.6, 0.41, '#868f93');
  for (const y of [21.6, 22.3]) cyl(0, y, 0, 3.24, 0.11, 3.24, '#596468');
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    box(1.46 * sin(a), 22, 1.46 * cos(a), 0.07, 0.83, 0.08, stone, a);
    box(1.85 * sin(a), 21.91, 1.85 * cos(a), 0.81, 0.62, 0.24, stone, a, 0, 0.57);
    box(1.98 * sin(a), 21.82, 1.98 * cos(a), 0.7, 0.49, 0.08, '#fff6cc', a, 0, 0.57);
  }
  cyl(0, 23.33, 0, 0.07, 1.44, 0.07, stone);
  put('smooth', 0, 24.1, 0, 0.24, 0.31, 0.24, '#be4b35');
}
export function adminLawn(t) {
  const { box, palm, put, c, rand } = t;
  c.fillStyle = '#5e833d';
  c.beginPath();
  c.moveTo(-26, 43);
  c.quadraticCurveTo(0, -1, 26, 43);
  c.fill();
  for (const s of [-1, 1]) {
    for (const [x, z] of [
      [11.6, 28],
      [17, 37],
      [22, 15],
      [30, 18],
    ])
      palm(s * x, z, 1.15);
    for (let i = 0; i < 24; i++) {
      const x = s * (0.5 + i),
        z = 43;
      box(x, 0.31, z, 1, 0.62, 0.33, i % 2 ? '#f4f0dc' : '#2d2d30');
      for (let m = 0; m < 4; m++) box(x + m * 0.25 * s, 0.96, z, 0.038, 0.87, 0.04, stone);
      box(x, 1.28, z, 1, 0.06, 0.06, stone);
      if (i % 4 === 0) box(x, 0.96, z, 0.31, 1.57, 0.37, '#e8dac0');
      if (i % 3 === 1) put('crown', x, 0.65, z - 1.47, 2.3, 1.48, 1.9, '#446f32');
    }
    for (let i = 0; i < 17; i++) {
      const z = 20 + i * 1.32,
        x = s * (4 + Math.sqrt(i) * 3 + i * 0.49);
      box(x, 0.21, z, 1.82, 0.43, 0.28, i % 2 ? '#2e2d2a' : '#f7f1df', -s * 0.8);
      for (let j = 0; j < 6; j++) {
        const X = x - s * (0.54 + rand()),
          Y = 0.21 + rand() * 0.28,
          Z = z + rand();
        put('leaves', X, Y, Z, 1.38, 1.15, 1, j % 2 ? '#7d2838' : '#4e752c', j, 0, -0.28);
        for (let n = 0; n < 3; n++)
          put(
            'smooth',
            X + 0.2 * cos(n * 2),
            Y + 0.29,
            Z + 0.21 * sin(n * 2),
            0.127,
            0.14,
            0.13,
            j % 2 ? '#ec5860' : '#ffe194',
          );
      }
    }
  }
}
export function garden(t) {
  const { box, c, tree, put, rand } = t;
  c.fillStyle = '#b88e65';
  c.fillRect(-22, -13, 44, 26);
  for (const s of [-1, 1])
    for (const q of [-1, 1]) {
      const x = 11 * s,
        z = 6.6 * q;
      c.fillStyle = '#739340';
      c.fillRect(x - 10, z - 5.8, 20, 11.6);
      for (const side of [-1, 1]) {
        box(x, 0.1, z + side * 5.59, 20, 0.2, 0.2, '#b96d48');
        box(x + side * 9.88, 0.1, z, 0.2, 0.2, 11.1, '#d88b60');
      }
      for (let j = 0; j < 4; j++) tree(x - 7.5 + j * 5, z + q * 1.7, 0.36 + 0.09 * rand(), j === 1);
      for (let j = 0; j < 45; j++) {
        const X = x - 9 + j * 0.41,
          Z = z - q * (3.81 + 0.45 * sin(j * 0.36));
        put('crown', X, 0.33, Z, 0.97, 0.74, 1.62, '#497331');
        for (let n = 0; n < 7; n++)
          put(
            'tree',
            X + rand() * 0.46,
            0.51 + rand() * 0.24,
            Z + rand() - 0.5,
            0.19,
            0.19,
            0.21,
            ['#d4324e', '#ff9f30', '#fff1a0', '#e269a2'][Math.floor(j / 9) % 4],
          );
      }
    }
  for (const s of [-1, 1]) {
    box(s * 2.3, 0.49, 0.6, 2.45, 0.15, 0.5, '#bc7842');
    box(s * 2.3, 0.86, 0.39, 2.45, 0.47, 0.15, '#bc7842');
    for (const i of [-1, 1]) box(s * 2.3 + i * 0.95, 0.24, 0.6, 0.12, 0.48, 0.43, stone);
  }
}
function peacock(t, x, y, z, a, k, fan) {
  const { put, cyl } = local(t, x, z, a, k);
  const teal = '#007b87',
    blue = '#1349aa',
    dark = '#103948';
  function oval(x, h, z, w, H, d, col, rz = 0, rx = 0) {
    put('smooth', x, y + h * k, z, w, H * k, d, col, 0, rz, rx);
  }
  for (const s of [-1, 1]) {
    cyl(s * 0.093, y + 0.18 * k, 0, 0.036, 0.37 * k, 0.035, '#b69c65');
    oval(s * 0.09, 0.04, 0.05, 0.07, 0.045, 0.24, '#bea061');
  }
  oval(0, 0.48, 0, 0.54, 0.57, 0.9, teal);
  oval(0, 0.83, 0.27, 0.234, 0.93, 0.25, blue, 0, 0.32);
  oval(0, 1.29, 0.42, 0.26, 0.23, 0.35, blue);
  oval(0, 1.27, 0.62, 0.118, 0.108, 0.22, '#ba9645');
  for (const s of [-1, 1]) {
    oval(0.12 * s, 1.3, 0.47, 0.045, 0.075, 0.145, '#f2ead4');
    oval(0.14 * s, 1.31, 0.49, 0.036, 0.045, 0.05, dark);
    oval(0.22 * s, 0.53, -0.04, 0.18, 0.39, 0.71, '#26846d');
  }
  for (let j = -2; j <= 2; j++) {
    oval(j * 0.022, 1.46, 0.38, 0.013, 0.21, 0.019, blue, -j * 0.23);
    oval(j * 0.044, 1.56, 0.38, 0.055, 0.065, 0.05, teal);
  }
  if (fan) {
    for (let i = -19; i <= 19; i++) {
      const b = i * 0.09,
        r = 1.74 - 0.21 * Math.abs(b);
      oval(
        r * 0.5 * sin(b),
        0.58 + r * 0.5 * cos(b),
        -0.44,
        0.19,
        r + 0.12,
        0.08,
        i % 2 ? '#188367' : '#52944c',
        -b,
      );
      for (const [sz, col, depth] of [
        [0.156, '#e2ab45', -0.385],
        [0.12, '#24b6ac', -0.359],
        [0.075, '#122b65', -0.33],
      ]) {
        oval(r * sin(b), 0.58 + r * cos(b), depth, sz, sz * 1.37, 0.03, col, -b);
      }
    }
  } else oval(0, 0.28, -0.93, 0.42, 0.24, 1.9, '#167158', 0, -0.26);
}
export function outcrop(t) {
  const { put, disc, rand, block } = t;
  disc(0, 0, 29, 32, '#8b735544');
  disc(0, 0, 25, 28, '#93795b88');
  disc(0, 0, 20, 22, '#997f60cc');
  for (let i = 0; i < 54; i++) {
    const a = i * 2.4,
      r = 5 + rand() * 18,
      x = r * cos(a),
      z = r * sin(a) - 4;
    if (Math.abs(x) < 10 && z > 3) continue;
    const w = 5 + rand() * 9,
      h = (27 - r) * 0.47 + rand() * 2;
    put(
      'rock',
      x,
      h * 0.28,
      z,
      w,
      h,
      w * 0.78,
      ['#7e7166', '#948678', '#6f645b', '#9c8c7c'][i % 4],
      a,
      rand() * 0.53,
      rand() * 0.25,
    );
    block(x, z, w * 0.69, w * 0.65, a);
  }
  // Irregular low outcrops and native scrub at the foot of the ridge.
  for (let i = 0; i < 76; i++) {
    const a = 2.4 * i,
      r = 18 + 8 * rand(),
      x = r * cos(a),
      z = r * sin(a);
    if (z > 4 && Math.abs(x) < 8) continue;
    const w = 1 + rand() * 2.7;
    put('rock', x, 0.11, z, w, 0.45 + rand(), w * 0.76, i % 2 ? '#847261' : '#968574', a);
    put('leaves', x - 0.5, 0.42, z - 0.26, w * 1.15, 1.35, 0.9, i % 3 ? '#556f32' : '#738238', a, 0, -0.58);
    for (let j = 0; j < 6; j++) {
      put(
        'tree',
        x + sin(j) * 0.94,
        0.24,
        z + cos(j) * 0.94,
        0.15,
        rand() * 0.7 + 0.2,
        0.2,
        '#9f8d4a',
        a + j,
        0.22,
      );
    }
  }
  for (const [x, y, z, k] of [
    [-3.7, 6, 7, 10],
    [4.4, 4.6, 8, 8],
    [0.3, 3, 12, 6],
  ]) {
    put('rock', x, 0, z, k, y * 1.86, k * 0.86, '#7e6e5f');
    put('rock', x, y - 0.75, z, k * 0.91, 1.72, k * 0.91, '#988675');
    block(x, z, k * 0.85, k * 0.82, 0);
  }
  for (let j = 0; j < 32; j++) {
    const side = j % 2 ? 1 : -1,
      x = side * (4 + Math.abs(8 * sin(j * 1.32))),
      z = 14 + 5 * cos(j * 2.1);
    put('leaves', x, 0.36, z, 2.1, 1.25, 0.6, j % 3 ? '#5d7334' : '#7b8038', j, 0, -0.55);
    put('rock', x, 0.14, z - 1.6, 1.8, 0.78, 1.51, '#7e7366', j);
  }
  peacock(t, -3.62, 6.01, 8.75, -0.12, 1.25, true);
  peacock(t, 4.61, 4.64, 9.5, -1.18, 1.26, false);
  peacock(t, 0.46, 3.05, 12.85, 0.52, 1.09, true);
}
