import { local, bike } from './parts.js';
const { PI, cos, sin, abs } = Math;
export function phuleCourt(t) {
  const { put, box, cyl, c, disc, sign } = t;
  const shell = '#f9ebcf',
    rail = '#60605d',
    trim = '#caa783',
    tile = '#dbc8a7';
  c.fillStyle = '#987959';
  c.fillRect(-10.7, -10.7, 21.4, 21.4);
  for (let i = 0; i < 152; i++) {
    const x = 9.84 * sin(24.34 * i),
      z = 9.8 * cos(i * 20.38);
    if (abs(x) < 1.8 || abs(z - 0.5 * x) < 1.07 || abs(x + 0.85 * z) < 0.91) continue;
    disc(x, z, 1.27, 1.12, i % 2 ? '#6a813a98' : '#928959aa');
    put('leaves', x, 0.088, z, 0.85, 0.41, 1, '#889147', i, 0, -1);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      r = i % 2 ? 11.34 : 10.42,
      width = i % 2 ? 7 : 11.32;
    const g = local(t, sin(a) * r, cos(a) * r, a + PI);
    const passage = i === 0,
      stairs = i === 3 || i === 5;
    for (let f = 0; f < 3; f++) {
      const y = 0.49 + 3.46 * f;
      g.box(0, y - 0.12, -1.08, width + 0.36, 0.24, 2.56, tile);
      g.box(0, y + 3.26, -1.08, width + 0.53, 0.46, 2.63, shell);
      for (const s of [-1, 1]) {
        const gap = passage && !f ? 1.84 : !f && stairs ? 1.13 : 0;
        const w = width / 2 - gap,
          x = s * (gap + w / 2);
        if (w > 0) {
          g.box(x, y + 0.37, 0.06, w, 0.76, 0.21, shell);
          g.box(x, y + 0.92, 0.06, w, 0.045, 0.06, rail);
          for (let j = 0; j < 4; j++) g.box(x + w * (j / 4 - 0.38), y + 0.84, 0.06, 0.035, 0.16, 0.038, rail);
        }
        for (const pos of [width / 2 - 0.07, width * 0.17])
          g.box(s * pos, y + 1.69, 0, 0.29, 3.39, 0.34, shell);
        if (!stairs) {
          const dz = i % 2 ? -3.25 : -1.6;
          g.box(s * width * 0.315, y + 1.07, dz, 0.98, 2.18, 0.12, '#704b33');
          g.box(s * width * 0.315, y + 1.07, dz + 0.07, 0.84, 2.05, 0.06, '#9f7851');
          if (!passage || f) g.box(s * width * 0.148, y + 1.49, dz, 1.18, 1.37, 0.23, '#40505a');
        }
      }
      if (stairs && f < 2) {
        for (let j = 0; j < 16; j++) {
          const x = -2.47 + 0.325 * j;
          g.box(x, y + 0.108 * (j + 1), -1.96, 0.35, 0.216 * (j + 1), 1.46, tile);
          if (j % 3 === 0) g.box(x, y + 0.216 * (j + 1) + 0.43, -1.21, 0.044, 0.86, 0.045, rail);
        }
        g.box(0, y + 2.64, -1.21, 6.22, 0.061, 0.066, rail, 0, 0.587);
      }
      if (i === 7 || i === 2)
        for (let j = 0; j < 3; j++)
          g.box(
            j * 0.74 - 1.3,
            y + 1,
            0.21,
            0.61,
            0.64,
            0.09,
            ['#948879', '#4b5262', '#b16651'][(j + f) % 3],
          );
    }
    g.box(0, 11.05, -0.1, width + 0.32, 0.86, 0.46, shell);
    if (stairs) {
      g.box(0, 11.65, -2.16, 4.16, 2.81, 3.1, shell);
      g.box(0, 11.91, -0.56, 1.96, 1.66, 0.19, '#435466');
      g.box(0, 11.91, -0.47, 0.115, 1.72, 0.07, shell);
      g.put('step', 0, 0.23, 0.98, 2.3, 0.1, 2.26, trim, 0, 0, 0.21);
    }
  }
  // Half-round platform along the gallery, backed by a plaster screen.
  put('stage', -4, 0.23, -8.92, 9, 0.46, 7.13, '#ada698');
  put('stage', -4, 0.48, -8.92, 9.12, 0.065, 7.29, '#d3cebf');
  box(-4, 1.19, -8.94, 7.81, 1.44, 0.26, shell);
  for (const [x, z, a] of [
    [6.7, -5.41, -0.76],
    [-6.44, 5.82, 2.26],
    [7.72, 2.23, -1.42],
  ]) {
    const b = local(t, x, z, a);
    for (const s of [-1, 1]) b.box(s * 0.91, 0.26, 0, 0.16, 0.52, 0.54, '#85827c');
    b.box(0, 0.47, 0, 2.5, 0.16, 0.62, '#b7b8b6');
    b.box(0, 0.89, -0.34, 2.5, 0.55, 0.12, '#9fa8ab');
  }
  box(0, 0.32, 18.36, 4.3, 0.64, 13.04, tile);
  put('step', 0, 0.31, 10.82, 3.22, 0.092, 2.42, trim, 0, 0, -0.25);
  for (let j = 0; j < 10; j++) box(0, 0.646, 12.17 + j * 1.32, 4.27, 0.01, 0.018, '#9a8873');
  for (let j = 0; j < 3; j++) put('glow', 0, 3.46, 14 + j * 4, 1.03, 0.048, 0.13, '#fff9cf');
  for (const s of [-1, 1]) {
    box(s * 1.91, 2.06, 26.08, 0.5, 2.81, 0.21, '#57301f');
    box(s * 1.79, 2.04, 26.94, 0.14, 2.75, 1.73, '#925a3b');
    for (let j = 0; j < 3; j++)
      box(s * 2.56, 1.44 + j * 0.8, 26.02, 0.54, 0.65, 0.07, j % 2 ? '#ac6c45' : '#dcd4c5');
    for (let i = 0; i < 3; i++) bike(t, s * (6.2 + i * 1.27), 30.16, s * 0.27);
    for (let j = 0; j < 4; j++) cyl(s * (5.14 + j * 0.075), 3.36, 34.19, 0.071, 6.56, 0.063, trim);
  }
  box(0, 3.5, 26.22, 4.35, 0.42, 0.21, '#86523b');
  sign('MAHATMA JYOTIRAO PHULE', 4.32, 26.37, 6.33, 0.72, '#254b7c');
  sign('BOYS PG HOSTEL', 3.68, 26.37, 6.33, 0.63, '#254b7c');
}
