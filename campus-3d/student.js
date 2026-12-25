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
// Both the character cards and the online scene use this exact rig.
let checks;
function plaid() {
  if (checks) return checks;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b94735';
  ctx.fillRect(0, 0, 128, 128);
  for (let j = 0; j < 2; j++) {
    ctx.fillStyle = '#112134cb';
    ctx.fillRect(12, 0, 50, 128);
    ctx.fillStyle = '#ffdb9bc5';
    ctx.fillRect(29, 0, 5, 128);
    ctx.fillRect(39, 0, 3, 128);
    ctx.fillStyle = '#341e33';
    ctx.fillRect(90, 0, 5, 128);
    ctx.translate(128, 0);
    ctx.rotate(Math.PI / 2);
  }
  checks = new T.CanvasTexture(c);
  checks.colorSpace = T.SRGBColorSpace;
  checks.wrapS = checks.wrapT = T.RepeatWrapping;
  checks.repeat.set(3.5, 4.5);
  checks.anisotropy = 4;
  return checks;
}
const hemGeo = new T.CylinderGeometry(0.46, 0.64, 1, 26);
const fabrics = new Map(),
  shadowGeometry = new T.CircleGeometry(1, 32);
const shadowMaterial = new T.MeshBasicMaterial({
  color: 0x241823,
  transparent: true,
  opacity: 0.24,
  depthWrite: false,
});
// Shape the front of the chunni as a folded strip from shoulder to shoulder.
function drape() {
  const vertices = [],
    colors = [],
    indices = [],
    coral = new T.Color(0xe95247),
    gold = new T.Color(0xffca69);
  const rows = 15;
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36 - 0.5) * Math.PI;
    for (let j = 0; j < rows; j++) {
      const t = j / (rows - 1),
        fold = Math.sin(t * 15 + Math.cos(a) * 0.8) * 0.008;
      const depth = 0.11 + (0.086 + 0.044 * t + fold) * Math.cos(a);
      vertices.push(
        (0.165 + t * 0.094) * Math.sin(a),
        0.65 - 0.04 * t - (0.13 + 0.102 * t) * Math.cos(a),
        depth,
      );
      colors.push(...(j >= rows - 2 ? gold : coral).toArray());
      if (i && j) {
        const k = i * rows + j;
        indices.push(k - rows - 1, k - rows, k, k - rows - 1, k, k - 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return new T.Mesh(
    g,
    new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.9 }),
  );
}
const drapedFabric = drape();
export function student(parent, look = 'checks') {
  const female = look === 'kurti',
    index = female ? 2 : 0;
  const root = node(parent),
    rig = node(root, 0, 0.91, 0),
    chest = node(rig),
    head = node(chest, 0, 0.742, 0.02);
  const skin = female ? 0xf3b78a : 0xbe774e,
    hair = 0x201d26,
    pants = female ? 0xffe5be : 0x263551;
  if (!fabrics.has(look))
    fabrics.set(look, new T.MeshStandardMaterial(female ? { color: 0x007773 } : { map: plaid() }));
  const shirt = fabrics.get(look);
  const dress = (m) => (m.material = shirt);
  const gear = node(chest),
    lanyard = node(chest),
    sides = [];
  soft(rig, 0, 0.02, 0, 0.402, 0.224, 0.29, female ? 0x007773 : pants);
  dress(soft(chest, 0, 0.33, 0, 0.48, 0.614, 0.304, 0xffffff));
  dress(oval(chest, 0, 0.547, 0, 0.551, 0.238, 0.34, 0xffffff));
  const braid = node(head, 0, 0.1, -0.12),
    scarf = node(chest),
    skirt = node(rig, 0, 0.115, 0);
  if (female) {
    // A flared kurti, woven gold border, and two lengths of contrasting chunni.
    const teal = 0x007773,
      gold = 0xffca69,
      cloth = 0xe95247;
    mesh(skirt, hemGeo, 0, -0.231, 0, 0.532, 0.5, 0.374, teal);
    tube(skirt, 0, -0.475, 0, 0.702, 0.027, 0.492, gold);
    tube(skirt, 0, -0.429, 0, 0.68, 0.011, 0.476, gold);
    for (let i = 0; i < 6; i++) oval(chest, 0, 0.53 - i * 0.066, 0.16, 0.027, 0.027, 0.018, gold);
    chest.add(drapedFabric.clone());
    scarf.position.y = 0.61;
    for (const s of [-1, 1]) {
      oval(chest, 0.198 * s, 0.606, -0.002, 0.149, 0.112, 0.375, cloth);
      const tail = node(scarf, 0.181 * s, 0, -0.178);
      tail.rotation.z = s * 0.061;
      const len = s > 0 ? 1.07 : 0.83;
      soft(tail, 0, -len / 2, 0, 0.144, len, 0.054, cloth);
      for (let j = 0; j < 2; j++) box(tail, 0, -len + 0.032 + j * 0.045, 0, 0.15, 0.015, 0.056, gold);
      box(tail, 0.063 * s, -len / 2, -0.026, 0.011, len, 0.01, gold);
      oval(head, 0.182 * s, 0.035, 0.042, 0.027, 0.051, 0.031, gold);
      oval(head, 0.185 * s, 0.005, 0.042, 0.056, 0.03, 0.053, gold);
      oval(head, 0.185 * s, -0.012, 0.042, 0.021, 0.024, 0.023, 0xfff5dc);
    }
    oval(head, 0, 0.152, 0.169, 0.014, 0.015, 0.012, 0xab233a);
    oval(head, 0, 0.164, -0.12, 0.392, 0.45, 0.202, hair);
    for (let i = 0; i < 9; i++) {
      const width = 0.174 - i * 0.009;
      oval(braid, i % 2 ? 0.015 : -0.015, -i * 0.076, -0.12, width, 0.154, width, hair);
    }
    tube(braid, 0, -0.58, -0.12, 0.105, 0.044, 0.1, cloth);
  } else {
    soft(chest, 0, 0.12, 0.155, 0.47, 0.03, 0.024, 0x452f30);
    for (let i = 0; i < 5; i++) oval(chest, 0, 0.55 - i * 0.089, 0.167, 0.023, 0.023, 0.017, 0xfff1d9);
    for (const s of [-1, 1])
      soft(chest, s * 0.086, 0.589, 0.142, 0.138, 0.093, 0.05, 0x273448).rotation.z = s * 0.49;
  }
  tube(chest, 0, 0.657, 0, 0.178, 0.19, 0.165, skin);
  tube(chest, 0, 0.639, 0, 0.24, 0.039, 0.21, 0xfde7b7);
  // The face looks down local +Z. All rotation pivots are at joints.
  soft(head, 0, 0.093, 0.012, 0.329, 0.36, 0.304, skin);
  oval(head, 0, 0.027, 0.051, 0.308, 0.262, 0.258, skin);
  oval(head, 0, 0.062, 0.184, 0.055, 0.063, 0.046, skin);
  oval(head, 0, -0.007, 0.169, 0.091, 0.014, 0.01, 0x642f24);
  oval(head, 0, 0.223, -0.028, 0.406, 0.307, 0.382, hair);
  if (female) {
    for (const s of [-1, 1]) {
      oval(head, s * 0.095, 0.246, 0.109, 0.211, 0.14, 0.149, hair).rotation.z = -s * 0.32;
      oval(head, s * 0.165, 0.151, 0.065, 0.055, 0.176, 0.119, hair).rotation.z = -s * 0.08;
    }
  } else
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

  const bag = pack(gear, 0, 0.357, -0.202);
  bag.rotation.y = Math.PI;
  const book = soft(gear, 0.218, 0.146, 0.153, 0.066, 0.284, 0.21, 0xd74f3d);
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
    dress(soft(arm, 0, -0.224, 0, 0.155, 0.2, 0.185, 0xffffff));
    soft(arm, 0, -0.313, 0, 0.158, 0.035, 0.19, female ? 0xffcd68 : 0x223551);
    if (female) tube(elbow, 0, -0.243, 0, 0.12, 0.029, 0.14, 0xeaa742);
    tube(arm, 0, -0.258, 0, 0.119, 0.157, 0.134, skin);
    oval(elbow, 0, -0.124, 0, 0.115, 0.356, 0.135, skin);
    oval(elbow, 0, -0.307, 0.015, 0.106, 0.177, 0.128, skin);
    sides.push({ s, arm, elbow, thigh, shin, shoe });
  }
  const cup = node(sides[0].elbow, 0, -0.346, 0.062);
  tube(cup, 0, 0, 0, 0.08, 0.105, 0.08, 0xe99c59);
  tube(cup, 0, 0.052, 0, 0.084, 0.012, 0.084, 0xffdfab);
  tube(cup, 0, 0.059, 0, 0.074, 0.005, 0.074, 0x814124);
  const phone = node(sides[1].elbow, 0, -0.335, 0.06);
  box(phone, 0, 0, 0, 0.082, 0.155, 0.016, 0x161c24);
  box(phone, 0, 0, 0.01, 0.07, 0.132, 0.005, 0x85d4ff);
  const blob = new T.Mesh(shadowGeometry, shadowMaterial);
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.035;
  blob.scale.set(0.34, 0.28, 1);
  root.add(blob);
  const mix = {
    sit: 0,
    sleep: 0,
    sip: 0,
    study: 0,
    wave: 0,
    crouch: 0,
    dance: 0,
    namaste: 0,
    salute: 0,
    clap: 0,
    selfie: 0,
    laugh: 0,
    heart: 0,
  };
  let tween,
    phase = 0,
    walk = 0,
    lastTime = 0;
  function pose(name, instant = false) {
    const goal = {
      sit: +['sit', 'study', 'eat'].includes(name),
      study: +['study', 'eat'].includes(name),
      sleep: +(name === 'sleep'),
      sip: +(name === 'tea'),
      wave: +(name === 'wave'),
      crouch: +(name === 'crouch'),
      dance: +(name === 'dance'),
      namaste: +(name === 'namaste'),
      salute: +(name === 'salute'),
      clap: +(name === 'clap'),
      selfie: +(name === 'selfie'),
      laugh: +(name === 'laugh'),
      heart: +(name === 'heart'),
    };
    tween?.stop();
    if (instant) Object.assign(mix, goal);
    else tween = new Tween(mix).to(goal, 260).easing(Easing.Quadratic.InOut).start();
  }
  function tick(time, step = 0, jump = 0) {
    tween?.update(time);
    const dt = lastTime && time > lastTime ? Math.min(0.1, (time - lastTime) * 0.001) : 0;
    lastTime = time;
    const { sin, cos, abs } = Math,
      t = time * 0.001 + index;
    const moving = step > 0,
      { sit, sleep, study, sip, namaste, salute, clap, selfie, laugh, heart } = mix;
    walk += ((moving ? 1 : 0) - walk) * (dt ? 1 - Math.exp(-dt * 14) : 1);
    phase += step * 3.5;
    const bounce = 0.054 * abs(sin(phase)) * walk + 0.006 * sin(t * 2) * (1 - walk);
    rig.position.y = 0.91 + bounce - 0.372 * sit - 0.08 * sleep;
    rig.rotation.x = (-Math.PI / 2) * sleep;
    chest.rotation.x = 0.12 * walk + study * 0.105 + namaste * 0.14 - laugh * (0.12 + 0.07 * sin(t * 11));
    rig.position.y -= 0.33 * mix.crouch + 0.068 * mix.dance * abs(sin(t * 6));
    chest.rotation.x += 0.36 * mix.crouch;
    chest.rotation.z = 0.21 * mix.dance * sin(t * 6) - 0.08 * selfie;
    chest.rotation.y = -0.105 * cos(phase) * walk + 0.035 * sin(t * 0.9) * (1 - walk);
    head.rotation.x =
      0.045 * sin(t * 1.8) +
      0.075 * study -
      0.126 * sip +
      0.18 * namaste -
      0.06 * salute +
      0.06 * sin(t * 9) * clap -
      (0.16 + 0.08 * sin(t * 11)) * laugh;
    head.rotation.y = 0.125 * sin(t * 0.86) * (1 - walk);
    head.rotation.z = -0.14 * selfie;
    const air = Math.min(1, jump * 2.7);
    blob.position.y = 0.035 - jump;
    blob.visible = sleep < 0.5;
    scarf.rotation.x = (0.18 + 0.08 * sin(phase)) * walk + (0.028 + 0.026 * sin(t * 2)) * (1 - walk);
    braid.rotation.z = 0.12 * sin(phase) * walk + 0.04 * sin(t) * (1 - walk);
    skirt.rotation.x = -1.47 * sit - 0.29 * air;
    skirt.scale.z = 1 + 0.56 * walk + air * 0.4;
    for (const { s, arm, elbow, thigh, shin, shoe } of sides) {
      const swing = s * cos(phase) * walk,
        flex = Math.max(0, -s * sin(phase)) * 0.81 * walk;
      thigh.rotation.x = -1.54 * sit + swing * 0.58 - flex * 0.37;
      thigh.rotation.x -= air * (s > 0 ? 0.98 : 0.29);
      shin.rotation.x = 1.53 * sit + flex + air * 0.81;
      thigh.rotation.x -= 0.93 * mix.crouch;
      shin.rotation.x += 1.86 * mix.crouch;
      shoe.rotation.x = -thigh.rotation.x - shin.rotation.x;
      const drink = s < 0 ? sip : 0;
      const sipping = drink * (0.5 + 0.5 * cos(t * 2));
      arm.rotation.x =
        -swing * 0.58 -
        0.29 * sit -
        0.33 * study -
        1.14 * drink -
        0.65 * namaste -
        (s > 0 ? 1.48 * salute : 0) -
        0.72 * clap -
        (s > 0 ? 1.42 : 0.95) * selfie -
        0.58 * laugh -
        0.22 * heart;
      elbow.rotation.x =
        -0.12 -
        0.52 * walk -
        0.98 * sit -
        0.43 * study -
        1.21 * drink -
        0.95 * namaste -
        (s > 0 ? 1.42 * salute : 0) -
        0.95 * clap -
        (s > 0 ? 0.32 : 0.72) * selfie -
        (0.95 + 0.18 * sin(t * 11)) * laugh +
        0.12 * heart +
        0.05 * study * sin(t * 9 + s);
      arm.rotation.z =
        s *
        (0.09 +
          0.03 * sin(t * 2.1) -
          0.13 * study -
          0.37 * drink -
          0.27 * sipping +
          0.25 * namaste +
          0.22 * clap +
          (s > 0 ? 0.42 * salute : 0) +
          (s > 0 ? 0.22 : -0.22) * selfie +
          2.35 * heart);
      elbow.rotation.x -= 0.38 * sipping;
      arm.rotation.z += air * 0.77 * s + mix.dance * s * (1.85 + 0.52 * sin(t * 6 + s));
      arm.rotation.x -= 0.7 * mix.crouch;
      elbow.rotation.x -= 0.65 * mix.dance;
      elbow.rotation.z =
        s *
        (1.12 * heart -
          0.95 * namaste -
          (0.78 + 0.22 * sin(t * 10)) * clap +
          (s === 1 ? mix.wave * (0.93 + 0.33 * sin(t * 5)) : 0));
      if (s < 0) cup.rotation.x = -arm.rotation.x - elbow.rotation.x - 0.37 * drink;
      if (s > 0) phone.rotation.x = -0.35;
    }
    cup.visible = sip > 0.25;
    phone.visible = selfie > 0.25;
  }
  function wear(ready, items = []) {
    lanyard.visible = ready;

    bag.visible = items.includes('bag');
    if (female) scarf.position.z = bag.visible ? -0.125 : 0;
    book.visible = items.includes('book');
    pen.visible = items.includes('pen');
  }
  wear(true);
  tick(0);
  return { root, wear, pose, tick };
}
