import { court, finish } from './surfaces.js';
import { makeHall } from './halls.js';
import { at } from './reunion.mjs';
export { doors } from './reunion.mjs';
import { node, box, tube, oval, label, batch } from './student.js';
import { chai, makeRoom } from './sets.js';
import { floorHeight } from './interiors.js';

export const interiors = {
  informatics: ['Informatics hall', 'mca'],
  stacks: ['Central Library', 'library'],
  dorm: ['Babu · Room 107', 'babu'],
  private: ['Private hostel · Room 204', 'privateGate'],
  wash: ['Washroom', 'babu'],
  class: ['Informatics classroom', 'mca'],
  lab: ['Computer lab', 'mca'],
  library: ['Reading room', 'library'],
  digital: ['Digital Library', 'digital'],
};
export function hangouts(scene, campus, collision) {
  const group = node(scene),
    rooms = new Map();
  const height = (x, z) => floorHeight(x, z, campus.terrain);
  const [tx, tz, ta] = at('gate1', -11, -11),
    t = chai(group);
  t.position.set(tx, height(tx, tz), tz);
  t.rotation.y = ta;
  collision.box(tx, tz, 5, 2.52, ta);
  const h = node(group, 459, height(459, 548), 548);
  h.rotation.y = Math.PI;
  collision.box(459, 548, 24, 14, 0);
  box(h, 0, 5.52, 0, 24, 11.04, 11, 0xffe2ba);
  box(h, 0, 0.29, 0, 24.3, 0.58, 13.92, 0x846c64);
  for (let floor = 0; floor < 3; floor++) {
    const y = 0.56 + 3.48 * floor;
    box(h, 0, y, 0, 24.6, 0.22, 14.3, 0xfff8e8);
    for (let i = -4; i <= 4; i++) {
      const x = 2.52 * i;
      if (!i && !floor) continue;
      box(h, x, y + 1.69, 5.57, 1.57, 1.86, 0.14, 0x254852);
      box(h, x, y + 1.69, 5.69, 0.06, 1.85, 0.06, 0xfffceb);
      box(h, x, y + 2.72, 5.77, 1.88, 0.11, 0.62, 0xc26046);
      if (floor) {
        for (let k = -3; k <= 3; k++) box(h, x + k * 0.36, y + 0.57, 6.72, 0.035, 0.94, 0.038, 0x305057);
      }
    }
    if (floor) box(h, 0, y + 1.04, 6.72, 23, 0.075, 0.08, 0x305057);
  }
  for (let i = -3; i <= 2; i++) {
    box(h, i * 5.04 + 2.52, 5.68, 6.67, 0.38, 10.62, 0.39, 0x198379);
  }
  box(h, 0, 1.77, 5.6, 2.48, 2.45, 0.18, 0x26484b);
  box(h, 0, 1.77, 5.73, 0.055, 2.45, 0.06, 0xf3ca8c);
  box(h, 0, 11, 0, 24.9, 0.49, 14.94, 0x15756c);
  box(h, 0, 3.41, 7.23, 8.37, 0.25, 2.67, 0xffffff);
  box(h, 0, 3.97, 8.41, 8.37, 1.06, 0.23, 0x154e49);
  label(h, 0, 3.97, 8.54, 8.24, 0.99, 'JASMINE   •   WOMEN’S HOSTEL', '#154e49', '#ffecc7', 0.48);
  for (let i = 0; i < 3; i++) box(h, 0, 0.1 + i * 0.176, 7.92 - 0.36 * i, 4.36, 0.2, 0.4, 0xb7927a);
  for (let side of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const x = side * (4 + j * 2);
      tube(h, x, 0.36, 7.66, 0.81, 0.72, 0.81, 0xa45136);
      tube(h, x, 0.675, 7.66, 0.88, 0.105, 0.88, 0xc56c48);
      for (let k = 0; k < 17; k++) {
        const a = k * 2.39996 + j;
        const leaf = oval(
          h,
          x + 0.25 * Math.sin(a),
          1.06 + 0.14 * Math.cos(k * 5),
          7.66 + 0.25 * Math.cos(a),
          0.19,
          0.91,
          0.14,
          [0x377442, 0x86a942, 0x2b5536, 0x659346][k % 4],
        );
        leaf.rotation.set(0.35 + 0.51 * Math.sin(a), a, 0, 'YXZ');
        if (k % 4 === 0)
          oval(
            h,
            x + 0.34 * Math.sin(a),
            1.43 + 0.11 * Math.cos(k),
            7.66 + 0.34 * Math.cos(a),
            0.135,
            0.14,
            0.14,
            j % 2 ? 0xed8345 : 0xe65e75,
          );
      }
    }
  for (const s of [-1, 1]) {
    box(h, s * 0.16, 1.76, 5.76, 0.038, 0.59, 0.052, 0xf2d1ac);
    for (let k = 0; k < 4; k++) {
      const x = s * (k + 1) * 2.52;
      for (let n = -2; n <= 2; n++) box(h, x + n * 0.31, 2.24, 5.72, 0.022, 1.86, 0.032, 0x485256);
      box(h, x, 2.41, 5.71, 1.58, 0.042, 0.03, 0xe1c3a2);
    }
  }
  const wall = batch(h, 'jasmine-front');
  wall.material = wall.material.clone();
  finish(wall.material, campus.noiseMap);
  court(h, campus.noiseMap, 0, 13, 0, 23.5, 12);
  return {
    group,
    height,
    room(id) {
      if (!rooms.has(id)) {
        const r = ['stacks', 'informatics'].includes(id) ? makeHall(id) : makeRoom(id);
        r.id = id;
        if (r.setTime) r.setTime('09:30');
        rooms.set(id, r);
      }
      return rooms.get(id);
    },
  };
}
