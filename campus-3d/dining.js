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

export function dining(p, t) {
  const { box, cyl, c, sign, tree } = t;
  const mess = p.id === 'mess',
    w = p.w,
    d = p.d,
    F = d / 2;
  const wall = mess ? '#d4e6cd' : '#f6e4b8',
    accent = mess ? '#395b94' : '#2e6259';
  c.fillStyle = '#c5a57c';
  c.fillRect(-w / 2 - 2, -F - 3, w + 4, d + 16);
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
      for (let i = -3; i <= 3; i++) side.box(x + i * 0.32, 2.05, 0.3, 0.05, 1.9, 0.06, iron);
      side.box(x, 3.11, 0.36, bw * 0.67, 0.15, 1, wall);
      if (mess) {
        side.box(x, 5.23, 0, bw, 3, 0.38, wall);
        side.box(x, 5.56, 0, 1.98, 0.77, 0.48, '#566566');
        side.put('glow', x, 5.56, -0.252, 1.81, 0.63, 0.042, '#e9f4ed');
        side.put('glow', x, 2.05, -0.264, bw * 0.55, 1.81, 0.04, '#d2dfc4');
        for (let k = -3; k <= 3; k++) side.box(x + 0.31 * k, 2.05, -0.31, 0.031, 1.85, 0.043, iron);
        for (let k = -1; k <= 1; k++) side.box(x, 2.05 + 0.45 * k, -0.31, bw * 0.57, 0.041, 0.04, iron);
        side.box(x - bw / 2, 3.42, 0, 0.41, 6.84, 0.65, '#62a99e');
      }
    }
  }
  if (mess) {
    // Stepped gable behind an off-centre door and a continuous lean-to awning.
    box(0, 4.99, F, w, 3.68, 0.46, '#efe8bd');
    box(-9.68, 1.61, F, 5.64, 3.22, 0.45, '#e7d9a3');
    box(4.1, 1.61, F, 16.8, 3.22, 0.45, '#e7d9a3');
    for (const x of [-9.7, -1.23, 3.46, 8.15]) {
      box(x, 1.96, F + 0.24, 2.06, 1.87, 0.16, shade);
      box(x, 3.04, F + 0.49, 2.67, 0.13, 0.79, '#ac6b4b');
      for (let j = -3; j <= 3; j++) box(x + j * 0.28, 1.96, F + 0.37, 0.033, 1.87, 0.042, '#696659');
      for (let j = -1; j <= 1; j++) box(x, 1.96 + j * 0.44, F + 0.38, 2.08, 0.041, 0.073, '#746c5b');
      box(x + 0.37, 1.96, F + 0.64, 0.84, 1.87, 0.082, '#465050', -0.96);
    }
    for (const x of [-6.86, -4.27]) {
      box(x, 1.57, F + 0.28, 0.15, 3.12, 0.22, '#81533a');
      box(x, 1.56, F - 0.55, 0.1, 3.1, 1.3, '#79513f');
    }
    for (const x of [-9.8, -5.8]) {
      box(x, 5.23, F + 0.27, 3.41, 0.81, 0.11, '#585744');
      box(x, 5.23, F + 0.35, 3.27, 0.67, 0.16, '#35465a');
      box(x, 5.23, F + 0.45, 3.25, 0.04, 0.05, '#948a73');
    }
    for (const s of [-1, 1]) {
      box(s * 6.49, 7.55, 0, 13.35, 0.18, d + 1, '#827e76', 0, s * -0.12);
      for (let j = -27; j <= 27; j += 4.5) {
        box(s * 6.49, 7.37, j, 13.35, 0.17, 0.12, iron, 0, s * -0.12);
        box(0, 6.64, j, w, 0.16, 0.12, iron);
        box(s * 4.9, 7.03, j, 0.12, 1.54, 0.12, iron, 0, s * 0.9);
      }
      for (let i = 0; i < 7; i++) box(s * (6 + i), 7.16, F, 1.1, 1.61 - i * 0.14, 0.45, '#ede7c6');
    }
    box(0, 7.31, F, 12.4, 2.5, 0.45, '#ede7c6');
    for (const x of [-9.2, -3.2, 3.2, 9.2])
      for (let j = -20; j <= 20; j += 5) table(local(t, x, j, Math.PI / 2), 0, 0, 4.6);
    for (let j = -24; j <= 24; j += 4.5) {
      for (let i = -5; i <= 5; i++) {
        const h = 1.53 - 0.24 * Math.abs(i);
        box(i * 2.13, 6.64 + h * 0.49, j, 0.057, h, 0.065, iron);
        box(
          i * 2.13 + 1.05,
          6.64 + h * 0.46,
          j,
          Math.hypot(2.18, h),
          0.064,
          0.069,
          iron,
          0,
          (i % 2 ? 1 : -1) * Math.atan(h / 2.18),
        );
      }
    }
    for (const x of [-6, 0, 6])
      for (let j = -18; j <= 19; j += 9) {
        cyl(x, 6.07, j, 0.048, 1.23, 0.048, iron);
        cyl(x, 5.44, j, 0.23, 0.18, 0.23, cream);
        for (let k = 0; k < 3; k++) {
          const a = k * 2.094 + j;
          box(x + 0.47 * Math.cos(a), 5.47, j - 0.47 * Math.sin(a), 0.8, 0.046, 0.155, cream, a);
        }
        box(x, 6.24, j + 3.11, 2.41, 0.15, 0.21, iron);
        t.put('glow', x, 6.12, j + 3.11, 2.38, 0.097, 0.19, '#f3fff9');
      }
    box(0, 3.47, F + 2.21, w + 1.3, 0.1, 4.82, '#8c897d', 0, 0, 0.082);
    for (let i = -46; i <= 46; i++)
      box(i * 0.278, 3.55, F + 2.21, 0.094, 0.074, 4.82, '#adaca3', 0, 0, 0.082);
    for (const x of [-9.4, -1.3, 3.4, 8.1]) table(t, x, F + 1.1, 3.57);
    for (let i = 0; i < 6; i++)
      t.put(
        'smooth',
        -3.57,
        0.24 + 0.37 * i,
        F + 1.17,
        1.38,
        0.46,
        1.02,
        i % 2 ? '#b69356' : '#d5b063',
        0.14 * i,
      );
    for (const x of [2.4, 4.02, 8.73]) {
      cyl(x, 1.13, F + 1.1, 0.56, 0.47, 0.56, '#9fa7ac');
      cyl(x, 1.38, F + 1.1, 0.61, 0.056, 0.61, '#d4dad9');
    }
    box(0, 1.12, -25.46, 16, 1.99, 1.42, '#d8d7c8');
    box(0, 2.19, -25.46, 16.57, 0.11, 1.78, '#848e8b');
    for (let j = -12; j <= 12; j += 4) {
      cyl(j, 1.57, F + 4.25, 0.13, 3.14, 0.13, iron);
      cyl(j, 0.52, F + 4.25, 0.37, 1.04, 0.37, '#a6634c');
    }
    box(3.1, 4.95, F + 0.34, 10.55, 2.91, 0.19, '#5c8aab');
    sign('COMMON MESS', 5.65, F + 0.45, 10.21, 1.14, '#e3eced', accent, 3.1);
    sign('UNIVERSITY HOSTELS', 4.64, F + 0.45, 10.21, 0.9, '#e3eced', accent, 3.1);
    sign('KAKATIYA UNIVERSITY, WGL', 3.98, F + 0.45, 10.21, 0.49, '#e3eced', accent, 3.1);
    box(-w / 2 - 3.4, 1.74, -7, 6.4, 3.48, 31, '#d5cfb3');
    box(-w / 2 - 3.4, 3.56, -7, 6.8, 0.22, 32, '#a8a395');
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
  }
  for (const s of [-1, 1]) {
    tree(s * (w / 2 - 1), F + 8.8, 1.15);
    for (let k = 0; k < 3; k++) bike(t, s * (w * (mess ? 0.326 : 0.22) + k * 1.21), F + 7, 0.32 * s);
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
