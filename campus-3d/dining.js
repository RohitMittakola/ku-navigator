import { bike, local } from './parts.js';

const iron = '#424744',
  shade = '#2a3537',
  cream = '#faf2d6';
function table(t, x, z, width) {
  const { box } = t;
  box(x, 0.8, z, width, 0.085, 0.9, '#a0aaa8');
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
  const wall = mess ? '#e2e6c9' : '#f6e4b8',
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
      side.box(x, 0.5, 0.02, bw, 1, 0.51, mess ? '#bea985' : '#bf926b');
      side.box(x, 2.05, 0, bw * 0.56, 1.89, 0.5, shade);
      for (let i = -3; i <= 3; i++) side.box(x + i * 0.32, 2.05, 0.3, 0.05, 1.9, 0.06, iron);
      side.box(x, 3.11, 0.36, bw * 0.67, 0.15, 1, wall);
      if (mess) {
        side.box(x, 5.23, 0, bw, 3, 0.38, wall);
        side.box(x, 5.56, 0, 1.98, 0.77, 0.48, '#566566');
        side.box(x - bw / 2, 3.42, 0, 0.41, 6.84, 0.65, '#b87b69');
      }
    }
  }
  if (mess) {
    box(0, 4.98, F, w, 3.6, 0.43, wall);
    for (const x of [-8.7, 8.7]) {
      box(x, 1.68, F, 7.6, 3.36, 0.41, wall);
      box(x, 2, F, 2.1, 1.83, 0.55, shade);
      box(x, 5.3, F, 2.37, 0.71, 0.55, shade);
    }
    for (const s of [-1, 1]) {
      box(s * 6.49, 7.55, 0, 13.35, 0.18, d + 1, '#827e76', 0, s * -0.12);
      for (let j = -27; j <= 27; j += 4.5) {
        box(s * 6.49, 7.37, j, 13.35, 0.17, 0.12, iron, 0, s * -0.12);
        box(0, 6.64, j, w, 0.16, 0.12, iron);
        box(s * 4.9, 7.03, j, 0.12, 1.54, 0.12, iron, 0, s * 0.9);
      }
      for (let i = 0; i < 7; i++) box(s * (6 + i), 7.16, F, 1.1, 1.61 - i * 0.14, 0.45, wall);
    }
    box(0, 7.31, F, 12.4, 2.5, 0.45, wall);
    for (const x of [-8, -3, 3, 8])
      for (let j = -20; j <= 20; j += 5) table(local(t, x, j, Math.PI / 2), 0, 0, 4.6);
    box(0, 3.41, F + 2.2, w + 1.3, 0.15, 4.8, '#81776a', 0, 0, 0.082);
    for (let j = -12; j <= 12; j += 4) {
      cyl(j, 1.57, F + 4.25, 0.13, 3.14, 0.13, iron);
      cyl(j, 0.42, F + 4.25, 0.29, 0.84, 0.29, '#a6634c');
    }
    sign('COMMON MESS', 5.36, F + 0.33, 8.85, 1.37, '#ebeddd', accent);
    sign('UNIVERSITY HOSTELS', 4.26, F + 0.33, 8.85, 0.86, '#ebeddd', accent);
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
    for (let k = 0; k < 3; k++) bike(t, s * (w * 0.22 + k * 1.21), F + 7, 0.32 * s);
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
