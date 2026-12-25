// Walkable interpretations of the two entrances. The rooms share the map's metre scale.
import * as T from 'three';
import { node, box, tube, oval, label } from './student.js';
import { makeCollision } from './travel.js';

export function makeHall(id) {
  const library = id === 'stacks',
    g = new T.Scene(),
    collision = makeCollision(),
    w = 9.4,
    d = 10.8;
  const green = library ? 0x124940 : 0x183949,
    wood = library ? 0x905235 : 0x824438,
    trim = 0xf5c066,
    cream = 0xffefd4;
  const b = (...a) => box(g, ...a);
  function solid(x, z, width, depth, height, color) {
    collision.box(x, z, width, depth, 0);
    return b(x, height / 2, z, width, height, depth, color);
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
  b(0, -0.1, 0, 2 * w, 0.2, 2 * d, library ? 0xd5b790 : 0xc6c7b9);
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
      for (const side of [-1, 1]) {
        const glass = b(s * (w - 0.2), 2.53, z + side * 0.78, 0.04, 2.32, 1.48, 0xa6d8de);
        glass.material = new T.MeshBasicMaterial({ color: 0xc6e4e6 });
      }
      b(s * (w - 0.24), 2.91, z, 0.07, 0.05, 3.14, green);
      b(s * (w - 0.25), 1.28, z, 0.36, 0.11, 3.36, wood);
      b(0, 4.28, z, 2 * w, 0.35, 0.3, cream);
      b(s * 2.14, 4.08, z, 1.6, 0.115, 0.43, 0x768687);
      b(s * 2.14, 4, z, 1.46, 0.06, 0.35, 0xfff9d9).material = new T.MeshBasicMaterial({ color: 0xfffdea });
    }
  }
  function plant(x, z) {
    collision.box(x, z, 0.6, 0.6, 0);
    tube(g, x, 0.31, z, 0.64, 0.62, 0.64, 0xb45237);
    tube(g, x, 0.62, z, 0.71, 0.108, 0.71, 0xd47b56);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4;
      oval(
        g,
        x + Math.cos(a) * 0.18,
        0.95 + j * 0.051,
        z + Math.sin(a) * 0.18,
        0.21,
        0.92,
        0.29,
        j % 2 ? 0x356f45 : 0x72994d,
      ).rotation.z = 0.66 * Math.cos(a);
    }
  }
  function doors(x, z, words) {
    solid(x, z, 2.97, 0.3, 3.15, wood);
    for (const side of [-1, 1]) {
      b(x + side * 0.68, 1.44, z + 0.19, 1.27, 2.68, 0.11, 0x3c524e);
      b(x + side * 0.68, 1.8, z + 0.26, 1.08, 1.66, 0.045, 0x86adb0);
      b(x + side * 0.16, 1.32, z + 0.34, 0.045, 0.5, 0.07, trim);
    }
    plaque(x, 3.38, z + 0.21, 3.64, 0.49, words);
  }
  function monitor(x, z) {
    b(x, 1.39, z, 0.82, 0.49, 0.09, 0x24353a);
    b(x, 1.1, z, 0.09, 0.25, 0.09, green);
    b(x, 1, z + 0.18, 0.74, 0.044, 0.26, green);
    for (let n = 0; n < 4; n++)
      b(
        x - 0.12 + n * 0.021,
        1.5 - n * 0.063,
        z + 0.05,
        0.41 - n * 0.04,
        0.02,
        0.016,
        n % 2 ? trim : 0x60c5b8,
      );
  }
  function bench(x, z) {
    solid(x, z, 3.45, 0.64, 0.47, wood);
    b(x, 0.75, z - 0.31, 3.45, 0.65, 0.103, wood);
    for (let j = 0; j < 3; j++) b(x - 1.11 + j * 1.11, 0.52, z, 1.04, 0.1, 0.55, green);
  }
  const exit = plaque(0, 2.88, d - 0.22, 2.9, 0.54, 'EXIT   /   CAMPUS');
  exit.rotation.y = Math.PI;
  b(0, 1.28, d - 0.19, 2.5, 2.55, 0.18, wood);
  for (const s of [-1, 1]) b(0.57 * s, 1.52, d - 0.3, 1.03, 1.62, 0.1, 0x94b6b2);
  const fan = node(g, 0, 3.88, 1.6);
  tube(fan, 0, 0.23, 0, 0.085, 0.63, 0.085, green);
  for (let i = 0; i < 3; i++) {
    const arm = node(fan);
    arm.rotation.y = (i * 2 * Math.PI) / 3;
    box(arm, 0.69, 0, 0, 1.4, 0.07, 0.218, 0xa8997e);
  }
  for (const s of [-1, 1]) {
    plant(3.08 * s, 6.2);
    for (const z of [-6, 0, 5]) {
      solid(s * 3.88, z, 0.48, 0.48, 4.25, cream);
      b(s * 3.88, 0.64, z, 0.56, 1.28, 0.56, wood);
      b(s * 3.88, 1.31, z, 0.58, 0.065, 0.58, trim);
    }
  }
  if (library) {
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
  } else {
    plaque(0, 3.63, 0.19, 7.28, 0.65, 'DEPARTMENT OF INFORMATICS');
    for (const s of [-1, 1]) {
      b(s * 3.29, 4.09, 0, 0.041, 0.69, 0.04, green);
      solid(s * 5.95, -6.94, 6.81, 0.23, 4.37, cream);
      doors(s * 5.87, -6.64, s < 0 ? 'MCA    /    CLASSROOM' : 'COMPUTER LAB   01');
      bench(s * 6.31, 1.8);
      plant(8.63, 4.96);
      const x = s * 6.36;
      solid(x, -0.49, 4.86, 0.21, 2.96, wood);
      b(x, 1.91, -0.357, 4.6, 1.75, 0.071, green);
      plaque(x, 2.62, -0.303, 4.36, 0.3, s < 0 ? 'DEPARTMENT NOTICES' : 'STUDENT PROJECTS');
      for (let j = -2; j <= 2; j++) {
        b(x + j * 0.78, 1.8, -0.28, 0.68, 0.95, 0.029, j % 2 ? 0xffdb99 : 0xfff3db);
        for (let k = 0; k < 6; k++)
          b(x + j * 0.78, 2.12 - k * 0.098, -0.26, 0.49, 0.024, 0.016, k === 0 ? wood : green);
      }
    }
    solid(0, -8.03, 4.1, 1.04, 1, wood);
    b(0, 1.02, -8.03, 4.25, 0.09, 1.18, green);
    plaque(0, 0.6, -7.49, 3.69, 0.4, 'DEPARTMENT OFFICE');
    monitor(-0.97, -8);
    plaque(0, 2.7, -10.63, 4.13, 1.1, 'INFORMATICS   /   KU');
    plaque(0, 2, -10.63, 4.1, 0.32, 'KAKATIYA UNIVERSITY');
    plaque(0, 1.48, -10.63, 4.1, 0.28, 'ALUMNI  •  MEMORIES NEVER LOG OUT', '#824438');
    for (const s of [-1, 1]) plant(2.03 * s, -6.39);
  }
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
