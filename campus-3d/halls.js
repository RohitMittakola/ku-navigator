// Walkable interpretations of the two entrances. The rooms share the map's metre scale.
import * as T from 'three';
import { node, box, tube, oval, soft, label } from './student.js';
import { makeCollision } from './travel.js';

export function makeHall(id) {
  const library = id === 'stacks',
    g = new T.Scene(),
    collision = makeCollision(),
    w = library ? 9.4 : 12.6,
    d = library ? 10.8 : 9.2;
  const green = library ? 0x124940 : 0x183949,
    wood = library ? 0x905235 : 0x824438,
    trim = 0xf5c066,
    cream = 0xffefd4;
  const b = (...a) => box(g, ...a);

  function solid(x, z, width, depth, height, color, y0 = 0, c0 = -0.5, c1 = 3.75) {
    collision.box(x, z, width, depth, 0, c0, c1);
    return b(x, y0 + height / 2, z, width, height, depth, color);
  }
  function plaque(x, y, z, width, h, words, bg = green) {
    return label(
      g,
      x,
      y,
      z,
      width,
      h,
      words,
      bg === green ? (library ? '#174a42' : '#16384b') : bg,
      '#fff7dd',
    );
  }
  function plant(x, z, y0 = 0) {
    collision.box(x, z, 0.6, 0.6, 0, y0 - 0.5, y0 + 3.7);
    tube(g, x, y0 + 0.31, z, 0.64, 0.62, 0.64, 0xb45237);
    tube(g, x, y0 + 0.62, z, 0.71, 0.108, 0.71, 0xd47b56);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4;
      oval(
        g,
        x + Math.cos(a) * 0.18,
        y0 + 0.95 + j * 0.051,
        z + Math.sin(a) * 0.18,
        0.21,
        0.92,
        0.29,
        j % 2 ? 0x356f45 : 0x72994d,
      ).rotation.z = 0.66 * Math.cos(a);
    }
  }
  function monitor(x, z, ry = 0, y0 = 0) {
    const m = node(g, x, y0, z);
    m.rotation.y = ry;
    box(m, 0, 0.81, 0, 0.38, 0.045, 0.24, 0x384659);
    box(m, 0, 0.98, 0, 0.055, 0.3, 0.05, 0x384659);
    box(m, 0, 1.18, 0, 0.74, 0.44, 0.06, 0x24353a);
    box(m, 0, 1.18, 0.036, 0.66, 0.37, 0.01, 0x183553);
    for (let n = 0; n < 4; n++)
      box(m, -0.1 + n * 0.02, 1.29 - n * 0.06, 0.043, 0.36 - n * 0.04, 0.018, 0.012, n % 2 ? trim : 0x60c5b8);
    box(m, 0, 0.8, 0.28, 0.46, 0.025, 0.17, 0x21344b);
    box(m, 0.31, 0.8, 0.26, 0.07, 0.03, 0.1, 0x384659);
  }
  const fans = [];
  function ceilingFan(x, y, z) {
    const f = node(g, x, y, z);
    tube(f, 0, 0.23, 0, 0.075, 0.56, 0.075, green);
    for (let i = 0; i < 3; i++) {
      const arm = node(f);
      arm.rotation.y = (i * 2 * Math.PI) / 3;
      box(arm, 0.65, 0, 0, 1.32, 0.06, 0.2, 0xa8997e);
    }
    fans.push(f);
    return f;
  }

  let fan;
  if (library) {
    b(0, -0.1, 0, 2 * w, 0.2, 2 * d, 0xd5b790);
    b(0, 4.58, 0, w * 2, 0.16, d * 2, 0xfff6dc);
    for (let i = -10; i <= 10; i++) b(0, 0.002, i, 2 * w, 0.004, 0.012, 0x948775);
    for (let i = -9; i <= 9; i++) b(i, 0.003, 0, 0.012, 0.005, d * 2, 0x948775);
    for (const s of [-1, 1]) {
      solid(0, s * d, 2 * w, 0.17, 4.55, cream);
      solid(s * w, 0, 0.17, 2 * d, 4.55, cream);
      b(s * 2, 0.01, 0, 0.12, 0.012, d * 2, green);
      b(s * 2.18, 0.01, 0, 0.035, 0.012, d * 2, wood);
      b(0, 0.5, s * (d - 0.1), w * 2, 1, 0.08, wood);
      b(s * (w - 0.1), 0.5, 0, 0.08, 1, 2 * d, wood);
      b(s * (w - 0.1), 1.04, 0, 0.1, 0.06, 2 * d, trim);
      for (let j = -2; j <= 2; j++) {
        const z = 4.06 * j;
        b(s * (w - 0.13), 2.53, z, 0.1, 2.48, 3.26, green);
        for (const side of [-1, 1])
          b(s * (w - 0.2), 2.53, z + side * 0.78, 0.04, 2.32, 1.48, 0xa6d8de).material =
            new T.MeshBasicMaterial({ color: 0xc6e4e6 });
        b(s * (w - 0.24), 2.91, z, 0.07, 0.05, 3.14, green);
        b(s * (w - 0.25), 1.28, z, 0.36, 0.11, 3.36, wood);
        b(0, 4.28, z, 2 * w, 0.35, 0.3, cream);
        b(s * 2.14, 4.08, z, 1.6, 0.115, 0.43, 0x768687);
        b(s * 2.14, 4, z, 1.46, 0.06, 0.35, 0xfff9d9).material = new T.MeshBasicMaterial({ color: 0xfffdea });
      }
    }
    const doors = (x, z, words) => {
      solid(x, z, 2.97, 0.3, 3.15, wood);
      for (const side of [-1, 1]) {
        b(x + side * 0.68, 1.44, z + 0.19, 1.27, 2.68, 0.11, 0x3c524e);
        b(x + side * 0.68, 1.8, z + 0.26, 1.08, 1.66, 0.045, 0x86adb0);
        b(x + side * 0.16, 1.32, z + 0.34, 0.045, 0.5, 0.07, trim);
      }
      plaque(x, 3.38, z + 0.21, 3.64, 0.49, words);
    };
    const bench = (x, z) => {
      solid(x, z, 3.45, 0.64, 0.47, wood);
      b(x, 0.75, z - 0.31, 3.45, 0.65, 0.103, wood);
      for (let j = 0; j < 3; j++) b(x - 1.11 + j * 1.11, 0.52, z, 1.04, 0.1, 0.55, green);
    };
    const exit = plaque(0, 2.88, d - 0.22, 2.9, 0.54, 'EXIT   /   CAMPUS');
    exit.rotation.y = Math.PI;
    b(0, 1.28, d - 0.19, 2.5, 2.55, 0.18, wood);
    for (const s of [-1, 1]) b(0.57 * s, 1.52, d - 0.3, 1.03, 1.62, 0.1, 0x94b6b2);
    fan = ceilingFan(0, 3.88, 1.6);
    for (const s of [-1, 1]) {
      plant(3.08 * s, 6.2);
      for (const z of [-6, 0, 5]) {
        solid(s * 3.88, z, 0.48, 0.48, 4.25, cream);
        b(s * 3.88, 0.64, z, 0.56, 1.28, 0.56, wood);
        b(s * 3.88, 1.31, z, 0.58, 0.065, 0.58, trim);
      }
    }
    doors(0, -10.48, 'READING ROOM');
    plaque(0, 3.67, 0.11, 6.97, 0.68, 'CENTRAL LIBRARY');
    for (const s of [-1, 1]) b(s * 3.15, 4.07, 0, 0.032, 0.66, 0.035, green);
    const books = [],
      palette = [0xc16541, 0x223b53, 0xc59c53, 0x388178, 0x813e3a, 0x406548, 0xe3c68d];
    function stack(x, z, category) {
      solid(x, z, 3.56, 0.51, 2.73, wood);
      for (let j = 0; j < 5; j++) {
        b(x, 0.18 + j * 0.459, z + 0.32, 3.54, 0.073, 0.43, 0x713924);
        for (let k = 0; k < 26; k++) {
          const h = 0.25 + 0.13 * Math.abs(Math.cos(x + j * 8 + k));
          books.push([
            x - 1.57 + 0.125 * k,
            0.218 + j * 0.459 + h / 2,
            z + 0.345,
            h,
            palette[(j * 7 + k * 3 + Math.abs(Math.round(z))) % 7],
          ]);
        }
      }
      plaque(x, 2.49, z + 0.27, 3.23, 0.34, category);
    }
    for (const s of [-1, 1]) {
      stack(s * 6.27, -8.97, s < 0 ? 'HISTORY' : 'LITERATURE');
      stack(s * 6.27, -4.74, s < 0 ? 'SCIENCES' : 'ECONOMICS');
      stack(s * 6.27, -0.58, s < 0 ? 'COMPUTING' : 'MATHEMATICS');
    }
    const inst = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial(), books.length);
    books.forEach(([x, y, z, h, c], i) => {
      inst.setMatrixAt(i, new T.Matrix4().makeScale(0.114, h, 0.29).setPosition(x, y, z));
      inst.setColorAt(i, new T.Color(c));
    });
    g.add(inst);
    solid(-5.82, 4.33, 4.37, 1.08, 0.95, green);
    b(-5.82, 0.96, 4.33, 4.5, 0.087, 1.2, wood);
    plaque(-5.82, 0.58, 4.89, 3.57, 0.38, 'ISSUE   /   RETURN');
    monitor(-5.38, 4.22);
    for (let j = 0; j < 4; j++) b(-7, 0.99 + j * 0.072, 4.39, 0.59, 0.066, 0.42, palette[j]);
    for (const z of [3.4, 6.15]) bench(6.26, z);
    plant(8.28, 7.33);
    g.add(new T.HemisphereLight(0xfff5e9, 0xffe2bc, 1.63));
    const sun = new T.DirectionalLight(0xffefd4, 1.78);
    sun.position.set(-4, 7, 4);
    g.add(sun);
    for (const z of [-6, 1, 6]) {
      const lamp = new T.PointLight(0xffe6b5, 21, 11);
      lamp.position.set(0, 3.78, z);
      g.add(lamp);
    }
    return { scene: g, fan, collision, w, d };
  }

  // Two-floor Department of Informatics:
  // Ground Left = White Computer Lab (perimeter wall desks + large center faculty table)
  // Middle = Central Staircase Hall rising 0 -> 2.1m -> 4.2m
  // Ground Right = Seminar Hall | 1st Floor Left = Light Yellow w/ Wooden Benches | 1st Floor Right = Light Blue w/ Wooden Chairs
  const midX = 3.5,
    stairZ = 2.0,
    landingZ = -4.4,
    F1 = 4.2;
  const whiteWall = 0xf6f7f5,
    yellowWall = 0xf6eba4,
    blueWall = 0xc6e2f5,
    seminarWall = 0xf4ecdb,
    warmWood = 0xa96234,
    oakWood = 0xb57242;

  function height(x, z, curY = 0) {
    if (Math.abs(x) <= midX && z <= stairZ) {
      if (z <= landingZ) return 2.1;
      if (Math.abs(x) <= 1.62) return Math.max(0, Math.min(2.1, ((stairZ - z) / (stairZ - landingZ)) * 2.1));
      if (curY >= 1.65) return 2.1 + Math.max(0, Math.min(2.1, ((z - landingZ) / (stairZ - landingZ)) * 2.1));
      return 0;
    }
    return curY >= 2.8 ? F1 : 0;
  }

  // Helper to paint an interior room liner cleanly at floor y0 without colliding twice.
  function roomWalls(xMin, xMax, zMin, zMax, y0, col, dadoCol, skipEastDoor = false, skipWestDoor = false) {
    const rw = xMax - xMin,
      rd = zMax - zMin,
      cx = (xMin + xMax) / 2,
      cz = (zMin + zMax) / 2;
    b(cx, y0 + 2.02, zMin + 0.1, rw, 3.95, 0.06, col);
    b(cx, y0 + 2.02, zMax - 0.1, rw, 3.95, 0.06, col);
    b(cx, y0 + 0.48, zMin + 0.11, rw, 0.96, 0.07, dadoCol);
    b(cx, y0 + 0.48, zMax - 0.11, rw, 0.96, 0.07, dadoCol);
    if (!skipWestDoor) {
      b(xMin + 0.1, y0 + 2.02, cz, 0.06, 3.95, rd, col);
      b(xMin + 0.11, y0 + 0.48, cz, 0.07, 0.96, rd, dadoCol);
    }
    if (!skipEastDoor) {
      b(xMax - 0.1, y0 + 2.02, cz, 0.06, 3.95, rd, col);
      b(xMax - 0.11, y0 + 0.48, cz, 0.07, 0.96, rd, dadoCol);
    }
  }

  // Outer Perimeter Structural Walls (y = 0..8.45) & Roof.
  b(0, -0.1, 0, 2 * w, 0.2, 2 * d, 0xcfcfc8);
  b(0, 8.5, 0, 2 * w, 0.2, 2 * d, 0xfff6dc);
  for (const s of [-1, 1]) {
    solid(0, s * d, 2 * w, 0.18, 8.5, cream, 0, -0.5, 8.6);
    solid(s * w, 0, 0.18, 2 * d, 8.5, cream, 0, -0.5, 8.6);
  }
  // 1st Floor Structural Slabs (with wide open Central Stairwell void at |x| <= midX, z <= stairZ).
  b(-(w + midX) / 2, F1 - 0.125, 0, w - midX, 0.25, 2 * d, 0xd8cdb6);
  b((w + midX) / 2, F1 - 0.125, 0, w - midX, 0.25, 2 * d, 0xd8cdb6);
  b(0, F1 - 0.125, (stairZ + d) / 2, midX * 2, 0.25, d - stairZ, 0xd8cdb6);
  b(0, F1 + 0.004, (stairZ + d) / 2, midX * 2, 0.01, d - stairZ, 0xf2e49e);

  // Exterior daylight window bays on East/West walls (proud inside wall liner across ground & 1st floor) and North stairwell window.
  for (const y0 of [0, F1]) {
    for (const s of [-1, 1]) {
      for (const wz of [-5.2, 0, 5.2]) {
        const glass = b(s * (w - 0.14), y0 + 2.2, wz, 0.04, 1.9, 2.4, 0x99d2dc);
        glass.material = new T.MeshBasicMaterial({ color: 0xc2e7ea });
        b(s * (w - 0.15), y0 + 2.2, wz, 0.07, 1.94, 0.06, green);
        b(s * (w - 0.17), y0 + 1.24, wz, 0.24, 0.08, 2.55, wood);
      }
    }
  }
  // Tall stairwell glazed window behind the mid-landing (lighting steps across both floors).
  b(0, 4.4, -d + 0.15, 4.4, 4.6, 0.06, 0x99d2dc).material = new T.MeshBasicMaterial({ color: 0xc9ebed });
  for (let i = -2; i <= 2; i++) b(i * 1.05, 4.4, -d + 0.18, 0.06, 4.6, 0.08, green);

  // Front Ground Floor Entrance Door + EXIT/CAMPUS & Center Hall Signage (flush against south wall so follow-cam never clips).
  const exit = plaque(0, 2.88, d - 0.13, 2.9, 0.54, 'EXIT   /   CAMPUS');
  exit.rotation.y = Math.PI;
  b(0, 1.28, d - 0.11, 2.5, 2.55, 0.08, wood);
  for (const s of [-1, 1]) b(0.57 * s, 1.52, d - 0.16, 1.03, 1.62, 0.04, 0x94b6b2);
  plaque(0, 3.48, d - 0.13, 4.6, 0.42, 'DEPARTMENT OF INFORMATICS').rotation.y = Math.PI;
  plaque(0, 3.48, stairZ + 0.05, 4.5, 0.4, 'FIRST FLOOR  ·  CLASSROOMS');

  // MIDDLE SECTION: Wide Central Staircase (0 -> 2.1m -> 4.2m) + Balustrade Railings.
  // 1) Center flight rising South->North (z = +2.0 -> -4.4, x in [-1.55, +1.55])
  const steps1 = 10;
  for (let i = 0; i < steps1; i++) {
    const sy = ((i + 0.5) * 2.1) / steps1;
    const sz = stairZ - ((i + 0.5) * (stairZ - landingZ)) / steps1;
    b(0, sy / 2, sz, 3.1, sy, (stairZ - landingZ) / steps1 + 0.04, 0xd8d2c3);
    b(0, sy + 0.015, sz, 3.12, 0.03, (stairZ - landingZ) / steps1 + 0.05, warmWood);
  }
  // 2) Mid-Landing (y = 2.1m, z = -4.4 .. -9.0) & enclosed under-landing storage wall on ground floor (kept back at z=-7.1 so top step at z=-4.4 is 100% clear).
  b(0, 2.0, (landingZ - d) / 2, midX * 2, 0.2, d + landingZ, 0xd4cebe);
  solid(0, -7.1, midX * 2 - 0.2, 4.0, 2.0, 0xdfd8c5, 0, -0.5, 1.85);
  // 3) Side return flights rising North->South (z = -4.4 -> +2.0, |x| in [1.7, 3.45])
  const steps2 = 10;
  for (const s of [-1, 1]) {
    const rx = s * 2.57;
    for (let i = 0; i < steps2; i++) {
      const sy = 2.1 + ((i + 0.5) * 2.1) / steps2;
      const sz = landingZ + ((i + 0.5) * (stairZ - landingZ)) / steps2;
      b(rx, sy - 0.14, sz, 1.72, 0.28, (stairZ - landingZ) / steps2 + 0.05, 0xd8d2c3);
      b(rx, sy + 0.015, sz, 1.74, 0.03, (stairZ - landingZ) / steps2 + 0.05, warmWood);
    }
    // Steel center divider balustrades between lower flight & return flights (wide walkable margins).
    solid(s * 1.64, -1.2, 0.08, 6.4, 5.2, 0x3b4852, 0, -0.5, 5.5);
    b(s * 1.64, 3.05, -1.2, 0.06, 0.07, 6.5, warmWood, 0, 0, -0.32);
    b(s * 3.3, 1.75, 7.8, 0.1, 1.3, 1.6, green);
    plant(s * 2.9, 7.9, 0);
  }
  // 1st Floor Center Stairwell Balustrade Railing looking down at lower steps (x in [-1.62, +1.62], z = stairZ).
  solid(0, stairZ, 3.24, 0.1, 1.05, 0xd6cdb8, F1, 3.6, 8.6);
  b(0, F1 + 1.05, stairZ, 3.3, 0.08, 0.14, warmWood);
  for (let i = -4; i <= 4; i++) b(i * 0.36, F1 + 0.52, stairZ, 0.04, 1.0, 0.04, 0x3a464e);

  // Partition Walls at x = ±midX for Ground Floor (0..4.0) & 1st Floor (4.2..8.4), leaving open doors at z = +4.2..+7.0.
  for (const s of [-1, 1]) {
    const px = s * midX;
    for (const [y0, c0, c1, wingCol] of [
      [0, -0.5, 3.7, s < 0 ? whiteWall : seminarWall],
      [F1, 3.7, 8.6, yellowWall],
    ]) {
      // North wall segment z = -9.2 .. +4.1 (length 13.3, centered z = -2.55)
      solid(px, -2.55, 0.22, 13.3, 3.95, wingCol, y0, c0, c1);
      // South wall segment z = +7.1 .. +9.2 (length 2.1, centered z = +8.15)
      solid(px, 8.15, 0.22, 2.1, 3.95, wingCol, y0, c0, c1);
      // Door lintel & wood trim over z = +4.1 .. +7.1
      b(px, y0 + 3.45, 5.6, 0.24, 1.15, 3.0, wingCol);
      b(px, y0 + 2.88, 5.6, 0.28, 0.12, 3.1, wood);
    }
    // Wayfinding signs centered cleanly above doorway trim from Center Lobby & 1st Floor Gallery.
    const sg = label(
      g,
      px - s * 0.14,
      3.15,
      5.6,
      2.1,
      0.34,
      s < 0 ? 'LABS  ·  COMPUTING' : 'SEMINAR HALL',
      '#16384b',
      '#fff7dd',
    );
    sg.rotation.y = (s < 0 ? 1 : -1) * (Math.PI / 2);
    const sf = label(
      g,
      px - s * 0.14,
      F1 + 3.15,
      5.6,
      2.1,
      0.34,
      s < 0 ? 'CLASSROOM  ·  BENCHES' : 'LECTURE ROOM  ·  CHAIRS',
      s < 0 ? '#6e5210' : '#1b5075',
      '#fff9e2',
    );
    sf.rotation.y = (s < 0 ? 1 : -1) * (Math.PI / 2);
  }
  // Light yellow corridor paint on 1st floor center gallery front & back walls (never spanning z = 4.1..7.1 doorways!).
  b(0, F1 + 2.02, d - 0.11, midX * 2, 3.95, 0.05, yellowWall);
  for (const s of [-1, 1]) {
    b(s * (midX - 0.14), F1 + 0.48, -2.55, 0.06, 0.96, 13.3, 0xe8dca6);
    b(s * (midX - 0.14), F1 + 0.48, 8.15, 0.06, 0.96, 2.1, 0xe8dca6);
  }

  // GROUND FLOOR LEFT SIDE (x in [-12.6, -3.5]): WHITE-WALLED COMPUTER LABS
  // Computers NOT in rows/cols: desks stick to the walls + large central Professor & Lab Incharge table.
  roomWalls(-w, -midX, -d, d, 0, whiteWall, 0xd8dde0, true, false);
  b(-(w + midX) / 2, 0.004, 0, w - midX, 0.01, 2 * d, 0xe0e2dd);
  label(g, -8.05, 2.55, -d + 0.16, 5.2, 0.56, 'COMPUTER LAB  ·  INFORMATICS', '#17485e', '#ffffff');

  // Wall-stuck perimeter desks around North, West, South & East-divider walls (zero central grid rows!).
  const deskDepth = 0.78,
    deskCol = 0xd9c29e;
  // North wall table (-12.4 .. -3.7, z = -8.7) + 5 monitors facing North wall
  solid(-8.05, -8.7, 8.7, deskDepth, 0.74, deskCol, 0, -0.5, 3.7);
  b(-8.05, 0.73, -8.7, 8.7, 0.06, deskDepth, 0xe8d9bc);
  for (const mx of [-11.4, -9.7, -8.0, -6.3, -4.6]) {
    monitor(mx, -8.85, 0, 0);
    solid(mx, -7.85, 0.48, 0.48, 0.46, 0x2a3946, 0, -0.5, 3.7);
  }
  // South wall table (-12.4 .. -3.7, z = +8.7) + 5 monitors facing South wall
  solid(-8.05, 8.7, 8.7, deskDepth, 0.74, deskCol, 0, -0.5, 3.7);
  b(-8.05, 0.73, 8.7, 8.7, 0.06, deskDepth, 0xe8d9bc);
  for (const mx of [-11.4, -9.7, -8.0, -6.3, -4.6]) {
    monitor(mx, 8.85, Math.PI, 0);
    solid(mx, 7.85, 0.48, 0.48, 0.46, 0x2a3946, 0, -0.5, 3.7);
  }
  // Outer West wall table (x = -12.15, z = -8.1 .. +8.1) + 6 monitors facing West wall
  solid(-12.15, 0, deskDepth, 16.0, 0.74, deskCol, 0, -0.5, 3.7);
  b(-12.15, 0.73, 0, deskDepth, 0.06, 16.0, 0xe8d9bc);
  for (const mz of [-6.4, -3.8, -1.2, 1.4, 4.0, 6.6]) {
    monitor(-12.3, mz, Math.PI / 2, 0);
    solid(-11.3, mz, 0.48, 0.48, 0.46, 0x2a3946, 0, -0.5, 3.7);
  }
  // Partition back-half wall table (x = -3.95, z = -8.1 .. +2.2, keeps doorway z=+4..+7 clear) + 3 monitors
  solid(-3.95, -2.95, deskDepth, 10.2, 0.74, deskCol, 0, -0.5, 3.7);
  b(-3.95, 0.73, -2.95, deskDepth, 0.06, 10.2, 0xe8d9bc);
  for (const mz of [-6.0, -3.0, 0.0]) {
    monitor(-3.8, mz, -Math.PI / 2, 0);
    solid(-4.8, mz, 0.48, 0.48, 0.46, 0x2a3946, 0, -0.5, 3.7);
  }

  // Big central table for Professors & Lab In-charges (x = -8.05, z = 0, width 2.0, depth 4.2).
  solid(-8.05, 0, 2.0, 4.2, 0.76, 0x733c23, 0, -0.5, 3.7);
  b(-8.05, 0.78, 0, 2.14, 0.08, 4.34, 0x8d4c2c);
  b(-8.05, 0.825, 0, 1.7, 0.015, 3.9, 0x2e454b);
  label(g, -8.05, 0.48, 2.13, 1.85, 0.3, 'PROFESSORS & LAB IN-CHARGE', '#173e52', '#fff7d4');
  monitor(-7.95, -0.9, Math.PI / 2, 0);
  // Registers & books on faculty desk + 4 high-back executive chairs.
  for (let k = 0; k < 4; k++) b(-8.2, 0.86 + k * 0.05, 0.9 + k * 0.04, 0.48, 0.045, 0.36, [0x912c2c, 0x1e5c52, 0x223b5e, 0xd8b25a][k]);
  for (const s of [-1, 1]) {
    for (const cz of [-1.05, 1.05]) {
      solid(-8.05 + s * 1.42, cz, 0.62, 0.62, 0.5, 0x27323c, 0, -0.5, 3.7);
      b(-8.05 + s * 1.66, 0.92, cz, 0.1, 0.74, 0.54, 0x1e272f);
    }
  }
  for (const [lx, lz] of [
    [-8.05, -4],
    [-8.05, 4],
  ]) {
    b(lx, 3.85, lz, 0.16, 0.06, 2.2, 0xffffff);
    ceilingFan(lx, 3.5, lz);
  }

  // GROUND FLOOR RIGHT SIDE (x in [+3.5, +12.6]): SEMINAR HALL
  roomWalls(midX, w, -d, d, 0, seminarWall, 0x7c4530, false, true);
  // North Raised Seminar Stage, Screen, Lectern & VIP Table (z = -9.0 .. -5.6).
  b(8.05, 0.18, -7.25, 8.6, 0.36, 3.3, 0x723d28);
  solid(8.05, -7.25, 8.6, 3.3, 0.36, 0x723d28, 0, -0.5, 3.7);
  b(8.05, 2.45, -8.98, 5.4, 2.6, 0.08, 0x222930);
  label(g, 8.05, 2.45, -8.9, 5.0, 2.3, 'INFORMATICS  ·  SEMINAR HALL', '#f7f8f5', '#17384b', 0.25);
  // Faculty stage table + podium lectern + ceiling projector.
  b(8.5, 0.85, -7.2, 3.0, 0.75, 0.95, 0x8d2b36);
  b(8.5, 1.24, -7.2, 3.1, 0.06, 1.02, 0xfbf4e4);
  b(5.1, 0.95, -6.2, 0.72, 1.2, 0.56, 0x7d452d);
  b(8.05, 3.35, -1.8, 0.55, 0.22, 0.55, 0x262d34);
  // Burgundy plush seminar seating (5 rows x 6 seats with central red-carpet aisle).
  b(8.05, 0.005, 0, 1.25, 0.01, 14.0, 0x8e2c36);
  for (let r = 0; r < 5; r++) {
    const rz = -3.8 + r * 1.65;
    for (const grp of [-1, 1]) {
      for (let c = 0; c < 3; c++) {
        const cx = 8.05 + grp * (1.18 + c * 1.02);
        solid(cx, rz, 0.62, 0.58, 0.48, 0x7a2630, 0, -0.5, 3.7);
        b(cx, 0.78, rz + 0.24, 0.6, 0.58, 0.1, 0x7a2630);
        b(cx + 0.31, 0.62, rz - 0.05, 0.24, 0.04, 0.36, warmWood);
      }
    }
  }
  for (const lz of [-3, 3]) {
    b(8.05, 3.85, lz, 0.16, 0.06, 2.2, 0xffffff);
    ceilingFan(8.05, 3.5, lz);
  }

  // 1ST FLOOR LEFT ROOM (y = F1 = 4.2m): LIGHT YELLOW WALLS + WOODEN-COLORED BENCHES
  roomWalls(-w, -midX, -d, d, F1, yellowWall, 0xeadc9c, true, false);
  b(-8.05, F1 + 2.35, -d + 0.18, 5.2, 2.0, 0.08, wood);
  label(g, -8.05, F1 + 2.35, -d + 0.24, 4.9, 1.75, 'CLASSROOM  ·  1ST FLOOR', '#1b4f3e', '#fff7d4', 0.28);
  solid(-8.05, -7.5, 5.0, 1.8, 0.22, warmWood, F1, 3.7, 8.6);
  solid(-9.1, -6.9, 1.6, 0.75, 0.76, warmWood, F1, 3.7, 8.6);
  // 4 rows x 2 columns of traditional wooden-colored desks & attached wooden benches (wood seats & backrests).
  for (const bx of [-10.2, -5.9]) {
    for (let r = 0; r < 4; r++) {
      const bz = -3.8 + r * 2.25;
      solid(bx, bz, 3.0, 0.56, 0.74, warmWood, F1, 3.7, 8.6);
      b(bx, F1 + 0.74, bz, 3.05, 0.065, 0.62, oakWood);
      solid(bx, bz + 0.7, 2.9, 0.42, 0.45, warmWood, F1, 3.7, 8.6);
      b(bx, F1 + 0.44, bz + 0.7, 2.95, 0.065, 0.42, oakWood);
      b(bx, F1 + 0.8, bz + 0.88, 2.95, 0.25, 0.06, warmWood);
    }
  }
  for (const lz of [-3.5, 3.5]) {
    b(-8.05, F1 + 4.12, lz, 0.16, 0.06, 2.2, 0xffffff);
    ceilingFan(-8.05, F1 + 3.7, lz);
  }

  // 1ST FLOOR RIGHT ROOM (y = F1 = 4.2m): LIGHT BLUE WALLS + INDIVIDUAL WOODEN CHAIRS
  roomWalls(midX, w, -d, d, F1, blueWall, 0xdbeaf4, false, true);
  // Inner light-blue West partition segments framing the open doorway (z = 4.1..7.1).
  b(midX + 0.14, F1 + 2.02, -2.55, 0.05, 3.95, 13.3, blueWall);
  b(midX + 0.15, F1 + 0.48, -2.55, 0.06, 0.96, 13.3, 0xdbeaf4);
  b(midX + 0.14, F1 + 2.02, 8.15, 0.05, 3.95, 2.1, blueWall);
  b(midX + 0.15, F1 + 0.48, 8.15, 0.06, 0.96, 2.1, 0xdbeaf4);
  b(midX + 0.14, F1 + 3.45, 5.6, 0.05, 1.15, 3.0, blueWall);
  b(8.05, F1 + 2.35, -d + 0.18, 5.2, 2.0, 0.08, 0x3b6380);
  label(g, 8.05, F1 + 2.35, -d + 0.24, 4.9, 1.75, 'INFORMATICS  ·  LECTURE ROOM', '#f5f8fa', '#1a4263', 0.27);
  solid(8.05, -7.5, 5.0, 1.8, 0.22, warmWood, F1, 3.7, 8.6);
  solid(6.2, -6.9, 1.5, 0.75, 0.76, warmWood, F1, 3.7, 8.6);
  // 4 rows x 6 separate individual wooden tablet chairs (distinct honey oak chairs, NOT benches!).
  for (let r = 0; r < 4; r++) {
    const cz = -3.8 + r * 2.25;
    for (const grp of [-1, 1]) {
      for (let c = 0; c < 3; c++) {
        const cx = 8.05 + grp * (1.15 + c * 1.05);
        solid(cx, cz, 0.56, 0.56, 0.45, warmWood, F1, 3.7, 8.6);
        b(cx, F1 + 0.45, cz, 0.54, 0.06, 0.52, oakWood);
        b(cx, F1 + 0.78, cz + 0.23, 0.52, 0.52, 0.055, warmWood);
        b(cx + 0.28, F1 + 0.65, cz - 0.06, 0.26, 0.045, 0.42, oakWood);
        for (const lx of [-0.22, 0.22])
          for (const lz of [-0.2, 0.2]) b(cx + lx, F1 + 0.22, cz + lz, 0.05, 0.44, 0.05, warmWood);
      }
    }
  }
  for (const lz of [-3.5, 3.5]) {
    b(8.05, F1 + 4.12, lz, 0.16, 0.06, 2.2, 0xffffff);
    ceilingFan(8.05, F1 + 3.7, lz);
  }

  // Lighting tuned softly for both floors so white, cream, yellow and blue walls render naturally.
  g.add(new T.HemisphereLight(0xfffaf0, 0xf2dfc2, 1.72));
  const sun = new T.DirectionalLight(0xfff2dc, 1.45);
  sun.position.set(-4, 12, 6);
  g.add(sun);
  for (const [lx, ly, lz] of [
    [-8.05, 3.55, 0],
    [8.05, 3.55, 0],
    [0, 5.8, 0],
    [-8.05, 7.65, 0],
    [8.05, 7.65, 0],
  ]) {
    const lamp = new T.PointLight(0xfff4dd, 26, 18);
    lamp.position.set(lx, ly, lz);
    g.add(lamp);
  }
  const infoFan = {
    rotation: {
      get y() {
        return fans[0]?.rotation.y ?? 0;
      },
      set y(v) {
        for (const f of fans) f.rotation.y = v;
      },
    },
  };
  return { scene: g, fan: infoFan, collision, w, d, height };
}
