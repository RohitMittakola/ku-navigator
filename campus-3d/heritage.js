const { sin, cos, PI } = Math;
const grey = '#555b5e',
  dark = '#373c3f',
  rim = '#7b7f7c';
export function secondGate({ put, box, cyl, palm, sign, c }) {
  c.fillStyle = '#8b8982';
  c.fillRect(-5, -16, 10, 30);
  for (const s of [-1, 1]) {
    for (const x of [5.43 * s, 7.51 * s]) {
      box(x, 1.19, 0, 1.85, 2.38, 1.97, dark);
      cyl(x, 5, 0, 1.85, 5.55, 1.98, grey);
      for (let i = 0; i < 16; i++) {
        const a = (i * PI) / 8;
        cyl(x + 0.85 * sin(a), 5.05, 0.91 * cos(a), 0.143, 5.06, 0.143, i % 2 ? grey : dark);
      }
      for (const y of [2.4, 4.21, 6.68, 7.82, 9.55]) {
        for (const [k, w] of [
          [-0.19, 1.94],
          [-0.08, 2.05],
          [0.07, 2.11],
          [0.22, 1.98],
        ])
          cyl(x, y + k, 0, w, 0.126, w + 0.18, k < 0 ? dark : rim);
      }
      for (let j = 0; j < 5; j++) {
        const w = 2.39 - j * 0.226;
        box(x, 8.29 + j * 0.48, 0, w, 0.48, w, grey);
        box(x, 8.38 + j * 0.48, 0, w + 0.11, 0.093, w + 0.15, rim);
        for (let k = -2; k <= 2; k++)
          for (const f of [-1, 1])
            box(x + k * w * 0.176, 8.21 + j * 0.48, w * 0.5 * f, w * 0.123, 0.21, 0.18, dark);
      }
      for (let j = -3; j <= 3; j++) cyl(x + j * 0.21, 10.56, 0, 0.173, 0.26, 0.95, grey);
    }
    // Pier banners and the silver pedestrian barriers stand clear of the roadway.
    const x = s * 5.42;
    box(x, 4.62, 1.136, 1.44, 4.74, 0.052, '#539ac3');
    for (const h of [2.66, 4.68, 6.52]) box(x, h, 1.19, 1.33, 0.27, 0.05, '#fff2cb');
    sign('KU', 5.57, 1.2, 1.22, 1.12, '#336aa1', '#ffefd6', x);
    for (const y of [3.37, 3.65, 3.92]) box(x, y, 1.2, 1, 0.094, 0.04, '#ffe6da');
    for (let i = 0; i <= 16; i++) cyl(s * (4.68 + 0.36 * i), 0.94, 1.81, 0.052, 1.85, 0.052, '#c0c6c5');
    for (const y of [0.16, 1.15, 1.68]) box(s * 7.55, y, 1.8, 5.87, 0.061, 0.056, '#bec7c9');
    box(s * 13.2, 0.81, 0, 9.46, 1.62, 0.71, '#b1a489');
    box(s * 13.2, 1.73, 0, 9.56, 0.21, 0.85, grey);
    palm(s * 12, -6, 0.82);
    // Stylised end birds on either end of the lintel.
    put('smooth', s * 9.06, 8.71, 0, 1.52, 0.84, 1.17, rim);
    put('smooth', s * 8.78, 9.16, 0, 0.57, 1.03, 0.62, rim, 0, s * 0.48);
    put('smooth', s * 8.61, 9.64, 0, 0.59, 0.51, 0.57, rim);
    put('cone', s * 8.37, 9.53, 0, 0.28, 0.44, 0.24, grey, 0, s * 1.37);
    put('smooth', s * 9.68, 8.87, 0, 0.98, 0.3, 0.7, grey, 0, s * 0.55);
  }
  box(0, 7.93, 0, 19.94, 0.57, 1.91, dark);
  for (let k = 0; k < 4; k++)
    box(0, 7.94 + 0.21 * k, 0, 19.93 - k * 0.32, 0.14, 2.09 - 0.17 * k, k % 2 ? rim : grey);
  box(0, 8.92, 0, 10, 1.35, 1.5, grey);
  for (let i = -20; i <= 20; i++)
    for (const s of [-1, 1]) box(i * 0.235, 8.91, s * 0.79, 0.12, 0.68, 0.14, i % 2 ? dark : rim);
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.297;
    cyl(x, 7.58, 0, 0.68, 0.39, 0.76, grey);
    put('smooth', x, 7.25, 0, 0.91, 0.94, 1.09, rim);
    put('cone', x, 6.87, 0, 0.53, 0.51, 0.57, grey, 0, PI);
    for (let j = 0; j < 11; j++) {
      const a = ((j + 0.5) * PI) / 11;
      box(x + 0.642 * cos(a), 9.81 + 0.68 * sin(a), 0, 0.24, 0.24, 1.17, grey, 0, a);
    }
    for (const s of [-1, 1]) box(x + s * 0.64, 9.65, 0, 0.27, 0.49, 1.13, grey);
  }
  for (const h of [9.36, 9.58, 10.54]) box(0, h, 0, 10.76, 0.15, 1.84, h === 10.54 ? grey : rim);
  for (const x of [-14.3, 14.3]) {
    box(x, 2.32, 0, 6.05, 1.19, 0.61, '#263552');
    box(x * 0.92, 1.45, -2.5, 3.6, 2.9, 2.4, '#e5dec8');
    box(x * 0.92, 2.95, -2.5, 3.9, 0.24, 2.7, '#224f86');
  }
  for (const x of [-14.3, 14.3]) sign('KAKATIYA UNIVERSITY', 2.35, 0.39, 5.75, 0.95, '#1d3150', '#faf6e2', x);
}

export function buddha({ box, cyl, put, tree, c, sign }) {
  const marble = '#eee7dc',
    edge = '#d3cfc6',
    stone = '#34373c',
    fold = '#535351',
    steel = '#ababab';
  c.fillStyle = '#ad8368';
  c.fillRect(-3.8, -3, 7.6, 7.2);
  for (let i = -4; i <= 4; i++)
    for (let j = -3; j <= 5; j++)
      box(0.8 * i, 0.025, 0.8 * j, 0.791, 0.05, 0.79, (i + j) % 2 ? '#a76d58' : '#a3715b');
  for (let i = 0; i < 3; i++) box(0, 0.14 + 0.155 * i, 0, 4.7 - 0.43 * i, 0.17, 4.46 - 0.4 * i, marble);
  for (const x of [-1.67, 1.67])
    for (const z of [-1.53, 1.53]) {
      cyl(x, 1.97, z, 0.238, 3.12, 0.24, marble);
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        cyl(x + 0.12 * sin(a), 2, 0.12 * cos(a) + z, 0.032, 2.35, 0.032, edge);
      }
      for (const h of [0.6, 3.38])
        for (let j = 0; j < 4; j++)
          cyl(
            x,
            h + (h > 1 ? 1 : -1) * j * 0.044,
            z,
            0.35 + j * 0.04,
            0.046,
            0.35 + j * 0.04,
            j % 2 ? edge : marble,
          );
    }
  for (let i = 0; i < 4; i++)
    box(0, 3.54 + 0.11 * i, 0, 4.43 + 0.22 * i, 0.116, 4.36 + 0.22 * i, i % 2 ? marble : edge);
  for (let i = 0; i < 14; i++) {
    const w = 0.77 + 0.78 * ((13 - i) / 13) ** 2;
    box(0, 3.96 + 0.052 * i, 0, w, 0.063, w, marble);
  }
  box(0, 4.72, 0, 0.99, 0.13, 0.99, edge);
  box(0, 0.79, 0, 1.69, 0.54, 1.52, edge);
  box(0, 1.1, 0, 1.87, 0.13, 1.67, marble);
  sign('GAUTAMA BUDDHA', 0.84, 0.769, 1.38, 0.135, '#d3cfc6', '#615849');
  const oval = (x, y, z, w, h, d, col = stone, rz = 0) => put('smooth', x, y, z, w, h, d, col, 0, rz);
  for (let i = 0; i < 3; i++)
    cyl(0, 1.18 + 0.095 * i, 0, 1.28 - 0.098 * i, 0.11, 1.06 - 0.1 * i, i % 2 ? fold : stone);
  for (let i = 0; i < 40; i++) {
    const a = (i * PI) / 20;
    oval(0.35 * sin(a), 2.36 + 0.39 * cos(a), -0.2, 0.062, 0.113, 0.061, fold, -a);
  }
  oval(0, 1.92, 0, 0.51, 0.83, 0.36);
  oval(0, 2.05, 0, 0.65, 0.41, 0.36);
  oval(0, 2.37, 0, 0.18, 0.23, 0.16);
  oval(0, 2.55, 0.035, 0.338, 0.447, 0.324);
  oval(0, 2.68, -0.015, 0.375, 0.28, 0.37, fold);
  oval(0, 2.837, 0, 0.162, 0.14, 0.151);
  for (const s of [-1, 1]) {
    oval(s * 0.18, 2.51, 0.012, 0.067, 0.204, 0.07, fold);
    oval(s * 0.066, 2.56, 0.181, 0.083, 0.017, 0.024, fold);
    oval(s * 0.273, 1.54, 0.065, 0.635, 0.233, 0.49, stone, s * 0.105);
    oval(s * 0.152, 1.62, 0.251, 0.625, 0.142, 0.139, fold, s * 0.232);
    oval(s * 0.318, 1.936, 0.004, 0.159, 0.493, 0.176, stone, s * 0.32);
    oval(s * 0.212, 1.769, 0.184, 0.139, 0.418, 0.153, fold, -s * 1.09);
    oval(0.055 * s, 1.812, 0.282, 0.231, 0.087, 0.128);
  }
  oval(0, 2.514, 0.193, 0.041, 0.084, 0.05);
  oval(0, 2.45, 0.176, 0.1, 0.015, 0.027, fold);
  for (let j = 0; j < 5; j++) oval(-0.042, 1.9 + 0.057 * j, 0.152, 0.44, 0.041, 0.038, fold, 0.45);
  for (const s of [-1, 1]) {
    for (let j = -2; j <= 3; j++) {
      const x = 2.72 * s,
        z = 1.1 * j;
      cyl(x, 0.248, z, 0.39, 0.41, 0.39, j % 2 ? '#ac5534' : '#b27545');
      cyl(x, 0.46, z, 0.47, 0.086, 0.47, '#cb6a40');
      for (let k = 0; k < 9; k++)
        put(
          'smooth',
          x + 0.14 * sin(k * 2.4),
          0.66 + 0.1 * sin(k),
          z + 0.14 * cos(k * 2.4),
          0.114,
          0.49,
          0.084,
          k % 2 ? '#557c34' : '#66933b',
          k * 2.4,
          0.6,
        );
    }
    for (let j = -2; j <= 4; j++) cyl(3.32 * s, 0.57, j, 0.056, 1.14, 0.056, steel);
    for (const y of [0.44, 0.81, 1.14]) {
      box(s * 3.32, y, 1, 0.065, 0.061, 6.1, steel);
      box(2.16 * s, y, 4, 2.35, 0.061, 0.064, steel);
    }
    cyl(s, 0.6, 4, 0.061, 1.18, 0.061, steel);
  }
  tree(0, -3.7, 1.85);
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4;
    cyl(1.04 * sin(a), 4.36, -3.7 + 1.04 * cos(a), 0.39, 5.24, 0.42, '#645142', a, 0, 0.48);
  }
}

export function informatics(t, F) {
  const { box, put, cyl, sign } = t,
    z = F + 6.35,
    trim = '#b79273',
    cream = '#fff3da',
    iron = '#343334';
  box(0, 5.07, z - 3.03, 11.93, 0.54, 7.17, trim);
  box(0, 10.95, z - 3, 12.21, 0.87, 7.41, cream);
  box(0, 11.57, z - 3, 12.36, 0.42, 7.57, '#ebdfc7');
  for (const s of [-1, 1]) {
    const x = s * 4.86;
    box(x, 5.42, z - 0.56, 0.86, 10.84, 0.86, trim);
    box(x, 5.49, F + 0.58, 0.85, 10.98, 1.21, trim);
    for (const y of [0.67, 4.65, 5.35, 10.53]) box(x, y, z - 0.56, 1.01, 0.29, 1.06, cream);
    box(x, 8.11, F + 2.6, 0.66, 5.38, 4.76, cream);
    box(s * 2.18, 7.92, F + 0.21, 2.42, 3.63, 0.34, '#24303b');
    put('arch', s * 2.18, 9.66, F + 0.1, 2.42, 0.47, 0.3, iron);
    for (let j = -3; j <= 3; j++) box(s * 2.18 + 0.3 * j, 7.89, F + 0.42, 0.054, 3.61, 0.07, iron);
    box(s * 3, 5.89, z + 0.12, 4.1, 1.12, 0.45, trim);
    for (let j = 0; j < 3; j++) box(s * (2.06 + 1.34 * j), 5.93, z + 0.37, 0.91, 0.75, 0.07, cream);
    box(s * 4.9, 5.93, z - 2.9, 0.32, 1.15, 6.11, trim);
    for (let i = 0; i < 3; i++) box(s * 5.08, 5.93, z - 1.21 - i * 1.77, 0.21, 0.78, 1.17, cream);
    box(s * 4.22, 1.1, z + 0.97, 0.23, 0.98, 2.8, cream, 0, 0, 0.22);
  }
  for (let i = 0; i < 5; i++)
    box(0, 0.082 * (5 - i), z + 0.42 + i * 0.37, 8.55, (5 - i) * 0.164, 0.39, '#ceb89b');
  box(0, 5.89, z + 0.42, 3.01, 1.64, 0.28, cream);
  put('arch', 0, 6.69, z + 0.27, 3.04, 0.6, 0.33, cream);
  for (let j = 0; j < 21; j++) {
    const a = (PI * j) / 20;
    box(1.54 * cos(a), 6.7 + 0.6 * sin(a), z + 0.61, 0.105, 0.247, 0.116, trim, 0, a);
  }
  for (const w of [0.91, 0.69]) cyl(0, 6.36, z + 0.66, w, 0.064, w, w > 0.8 ? trim : cream, 0, 0, PI / 2);
  for (const i of [-1, 0, 1])
    for (const s of [-1, 1]) box(0.71 * s, 6.4 + i * 0.19, z + 0.67, 0.47, 0.055, 0.072, trim);
  sign('INFORMATICS', 11.17, z + 0.83, 11.71, 1.29, cream, '#343436');
}
