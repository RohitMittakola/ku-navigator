import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Tween, Easing } from '@tweenjs/tween.js';

const boxGeo = new T.BoxGeometry(),
  rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.15),
  sphere = new T.SphereGeometry(0.5, 14, 10),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 20);
const materials = new Map();
export function node(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function mesh(parent, geo, x, y, z, w, h, d, color) {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.82 }));
  const m = new T.Mesh(geo, materials.get(color));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.receiveShadow = m.castShadow = true;
  parent.add(m);
  return m;
}
export const box = (g, ...a) => mesh(g, boxGeo, ...a),
  soft = (g, ...a) => mesh(g, rounded, ...a),
  oval = (g, ...a) => mesh(g, sphere, ...a),
  tube = (g, ...a) => mesh(g, cylinder, ...a);
export function label(g, x, y, z, w, h, words, bg = '#12483e', color = '#fff8d4', size = 0.64) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = Math.max(68, Math.round((768 * h) / w));
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 ' + Math.floor(c.height * size) + 'px Segoe UI, Arial';
  ctx.fillText(words, 384, c.height * 0.5, 725);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const plate = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
  plate.position.set(x, y, z);
  g.add(plate);
  return plate;
}
export function pack(g, x, y, z) {
  const b = node(g, x, y, z);
  soft(b, 0, 0, 0, 0.41, 0.5, 0.18, 0x172c46);
  soft(b, 0, 0.01, 0.078, 0.38, 0.455, 0.076, 0x28506b);
  soft(b, 0, -0.081, 0.115, 0.334, 0.188, 0.072, 0xc56b38);
  soft(b, 0, -0.026, 0.154, 0.305, 0.016, 0.011, 0xf8cc77);
  soft(b, 0, 0.113, 0.12, 0.1, 0.061, 0.009, 0xe3b780);
  for (let s of [-1, 1]) soft(b, s * 0.056, 0.267, 0, 0.021, 0.08, 0.04, 0x131e29);
  soft(b, 0, 0.298, 0, 0.12, 0.019, 0.038, 0x131e29);
  return b;
}
export function student(parent, index = 0) {
  const root = node(parent),
    rig = node(root, 0, 0.91, 0),
    chest = node(rig),
    head = node(chest, 0, 0.742, 0.02);
  const skin = [0xb86c42, 0x8e5034, 0xd68a57][index],
    hair = 0x201d26,
    pants = [0x263551, 0x314643, 0x393144][index];
  const shirt = new T.MeshStandardMaterial({ color: [0x247e86, 0xd76642, 0x6b5ca3][index] });
  const dress = (m) => (m.material = shirt);
  const gear = node(chest),
    lanyard = node(chest),
    sides = [];
  soft(rig, 0, 0.02, 0, 0.402, 0.224, 0.29, pants);
  dress(soft(chest, 0, 0.33, 0, 0.48, 0.614, 0.304, 0xffffff));
  dress(oval(chest, 0, 0.547, 0, 0.551, 0.238, 0.34, 0xffffff));
  soft(chest, 0, 0.093, 0, 0.472, 0.038, 0.315, 0xffd471);
  tube(chest, 0, 0.657, 0, 0.178, 0.19, 0.165, skin);
  tube(chest, 0, 0.639, 0, 0.24, 0.039, 0.21, 0xfde7b7);
  // The face looks down local +Z. All rotation pivots are at joints.
  soft(head, 0, 0.093, 0.012, 0.329, 0.36, 0.304, skin);
  oval(head, 0, 0.027, 0.051, 0.308, 0.262, 0.258, skin);
  oval(head, 0, 0.062, 0.184, 0.055, 0.063, 0.046, skin);
  oval(head, 0, -0.007, 0.169, 0.091, 0.014, 0.01, 0x642f24);
  oval(head, 0, 0.223, -0.028, 0.406, 0.307, 0.382, hair);
  for (let k = 0; k < 9; k++) {
    const x = (k - 4) * 0.04;
    oval(
      head,
      x,
      0.247 + 0.033 * Math.cos(k * 1.4),
      0.092,
      0.11,
      0.125 + 0.018 * Math.sin(k),
      0.167,
      hair,
    ).rotation.z = -0.38;
  }
  if (index === 2) oval(head, 0, 0.18, -0.192, 0.215, 0.223, 0.197, hair);
  const bag = pack(gear, 0, 0.357, -0.202);
  bag.rotation.y = Math.PI;
  const book = soft(gear, 0.265, 0.163, 0.046, 0.066, 0.284, 0.21, 0xd74f3d);
  soft(book, 0, 0, 0.5, 0.78, 0.91, 0.035, 0xfef1ce);
  const pen = tube(gear, -0.143, 0.428, 0.166, 0.016, 0.127, 0.016, 0x12244c);
  soft(pen, 0, 0.39, 0, 1.16, 0.25, 1.2, 0xffe9b4);
  soft(lanyard, 0, 0.286, 0.191, 0.112, 0.145, 0.022, 0xfff6da);
  box(lanyard, 0, 0.33, 0.205, 0.111, 0.029, 0.004, 0x205497);
  box(lanyard, 0, 0.274, 0.205, 0.057, 0.05, 0.004, 0x668d9c);
  for (const s of [-1, 1]) {
    oval(head, s * 0.165, 0.078, 0.007, 0.074, 0.106, 0.08, skin);
    oval(head, s * 0.072, 0.103, 0.167, 0.031, 0.043, 0.018, 0x1a1923);
    oval(head, s * 0.072, 0.109, 0.177, 0.009, 0.01, 0.006, 0xfff5da);
    soft(head, s * 0.075, 0.154, 0.159, 0.077, 0.017, 0.016, hair).rotation.z = s * 0.08;
    oval(head, s * 0.154, 0.153, -0.042, 0.069, 0.2, 0.215, hair);
    if (index === 1) {
      const glasses = new T.Mesh(new T.TorusGeometry(0.055, 0.007, 6, 20), materials.get(hair));
      glasses.position.set(s * 0.072, 0.106, 0.189);
      head.add(glasses);
      box(head, 0, 0.114, 0.19, 0.042, 0.012, 0.01, hair);
    }
    soft(bag, s * 0.164, 0.018, -0.208, 0.064, 0.514, 0.4, 0x183348).rotation.z = -s * 0.055;
    soft(lanyard, s * 0.052, 0.487, 0.162, 0.018, 0.281, 0.019, 0x2255be).rotation.z = -s * 0.34;
    const thigh = node(rig, 0.109 * s, 0, 0),
      shin = node(thigh, 0, -0.404, 0),
      shoe = node(shin, 0, -0.397, 0.012);
    soft(thigh, 0, -0.182, 0, 0.192, 0.49, 0.229, pants);
    soft(shin, 0, -0.18, 0, 0.165, 0.447, 0.188, pants);
    soft(shoe, 0, -0.013, 0.052, 0.175, 0.134, 0.284, 0xede7cf);
    soft(shoe, 0, -0.082, 0.058, 0.185, 0.054, 0.316, 0xfff8ee);
    for (let j = -1; j <= 1; j++)
      box(shoe, 0.086 * s, 0.005, 0.036 + j * 0.036, 0.012, 0.061, 0.018, 0x214058).rotation.x = -0.32;
    const arm = node(chest, s * 0.257, 0.535, 0),
      elbow = node(arm, 0, -0.318, 0);
    arm.rotation.z = s * 0.087;
    dress(soft(arm, 0, -0.083, 0, 0.16, 0.274, 0.194, 0xffffff));
    soft(arm, 0, -0.184, 0, 0.16, 0.034, 0.196, 0xffd471);
    tube(arm, 0, -0.258, 0, 0.119, 0.157, 0.134, skin);
    oval(elbow, 0, -0.124, 0, 0.115, 0.356, 0.135, skin);
    oval(elbow, 0, -0.307, 0.015, 0.106, 0.177, 0.128, skin);
    sides.push({ s, arm, elbow, thigh, shin, shoe });
  }
  const cup = node(sides[0].elbow, 0, -0.346, 0.062);
  tube(cup, 0, 0, 0, 0.08, 0.105, 0.08, 0xe99c59);
  tube(cup, 0, 0.052, 0, 0.084, 0.012, 0.084, 0xffdfab);
  tube(cup, 0, 0.059, 0, 0.074, 0.005, 0.074, 0x814124);
  const blob = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({ color: 0x241823, transparent: true, opacity: 0.24, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.035;
  blob.scale.set(0.34, 0.28, 1);
  root.add(blob);
  const mix = { sit: 0, sleep: 0, sip: 0, study: 0, wave: 0 };
  let tween,
    phase = 0;
  function pose(name, instant = false) {
    const goal = {
      sit: +['sit', 'study', 'eat'].includes(name),
      study: +['study', 'eat'].includes(name),
      sleep: +(name === 'sleep'),
      sip: +(name === 'tea'),
      wave: +(name === 'wave'),
    };
    tween?.stop();
    if (instant) Object.assign(mix, goal);
    else tween = new Tween(mix).to(goal, 390).easing(Easing.Quadratic.InOut).start();
  }
  function tick(time, step = 0) {
    tween?.update(time);
    const { sin, cos } = Math,
      t = time * 0.001 + index;
    const moving = step > 0,
      { sit, sleep, study, sip } = mix;
    phase += step * 3.5;
    const bounce = moving ? 0.054 * Math.abs(sin(phase)) : 0.006 * sin(t * 2);
    rig.position.y = 0.91 + bounce - 0.372 * sit - 0.08 * sleep;
    rig.rotation.x = (-Math.PI / 2) * sleep;
    chest.rotation.x = (moving ? 0.12 : 0) + study * 0.105;
    chest.rotation.y = moving ? -0.105 * cos(phase) : 0.035 * sin(t * 0.9);
    head.rotation.x = 0.045 * sin(t * 1.8) + 0.075 * study - 0.126 * sip;
    head.rotation.y = moving ? 0 : 0.125 * sin(t * 0.86);
    blob.visible = sleep < 0.5;
    for (const { s, arm, elbow, thigh, shin, shoe } of sides) {
      const swing = moving ? s * cos(phase) : 0,
        flex = moving ? Math.max(0, -s * sin(phase)) * 0.81 : 0;
      thigh.rotation.x = -1.54 * sit + swing * 0.58 - flex * 0.37;
      shin.rotation.x = 1.53 * sit + flex;
      shoe.rotation.x = -thigh.rotation.x - shin.rotation.x;
      const drink = s < 0 ? sip : 0;
      const sipping = drink * (0.5 + 0.5 * cos(t * 2));
      arm.rotation.x = -swing * 0.58 - 0.29 * sit - 0.33 * study - 1.14 * drink;
      elbow.rotation.x =
        -0.12 -
        (moving ? 0.52 : 0) -
        0.98 * sit -
        0.43 * study -
        1.21 * drink +
        0.05 * study * sin(t * 9 + s);
      arm.rotation.z = s * (0.09 + 0.03 * sin(t * 2.1) - 0.13 * study - 0.37 * drink - 0.27 * sipping);
      elbow.rotation.x -= 0.38 * sipping;
      if (s === (index === 1 ? -1 : 1)) {
        arm.rotation.z += s * mix.wave * 1.93;
        elbow.rotation.z = s * mix.wave * (0.93 + 0.33 * sin(t * 5));
      }
      if (s < 0) cup.rotation.x = -arm.rotation.x - elbow.rotation.x - 0.37 * drink;
    }
    cup.visible = sip > 0.25;
  }
  function wear(ready, items = []) {
    lanyard.visible = ready;
    if (!index) shirt.color.set(ready ? 0x167a80 : 0x5269a2);
    bag.visible = items.includes('bag');
    book.visible = items.includes('book');
    pen.visible = items.includes('pen');
  }
  wear(!!index);
  tick(0);
  return { root, wear, pose, tick };
}
