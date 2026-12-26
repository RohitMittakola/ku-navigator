import * as T from 'three';
import { places } from './places.js';
import { at } from './reunion.mjs';
import { floorHeight } from './interiors.js';

const { sin, cos, hypot, atan2, PI } = Math;
const tau = 2 * PI;
const cap = 60;
const skin = 1,
  shirt = 2,
  bag = 3,
  pants = 4;

// Profiles are in metres, +Z forward. Each vertex carries a joint and a fabric slot.
// The two cuts share the same rig, so a detail change never restarts a stride.
function figurine(kurti, close) {
  const pos = [],
    colours = [],
    parts = [],
    index = [];
  const hair = '#241b20',
    shoe = '#243042',
    trim = '#ffdf92';
  const N = close ? 12 : 6;
  function shape(joint, dye, x, z, rows, n = N, folds = 0) {
    const colour = new T.Color(typeof dye === 'number' ? '#ffffff' : dye);
    const start = pos.length / 3;
    for (const [j, [y, rx, rz, dz = 0, dx = 0]] of rows.entries()) {
      for (let i = 0; i < n; i++) {
        const t = (tau * i) / n,
          r = 1 + folds * cos(6 * t);
        pos.push(x + dx + rx * sin(t) * r, y, z + dz + rz * cos(t) * r);
        colours.push(colour.r, colour.g, colour.b);
        parts.push(joint, typeof dye === 'number' ? dye : 0);
        if (j) {
          const a = start + (j - 1) * n + i,
            b = a - i + ((i + 1) % n);
          index.push(a, b, a + n, b, b + n, a + n);
        }
      }
    }
    const top = start + (rows.length - 1) * n;
    for (let i = 1; i < n - 1; i++) index.push(start, start + i + 1, start + i, top, top + i, top + i + 1);
  }
  function oval(joint, dye, x, y, z, w, h, d, n = N) {
    shape(
      joint,
      dye,
      x,
      z,
      [
        [y - h, 0.18 * w, 0.18 * d],
        [y - 0.56 * h, 0.83 * w, 0.83 * d],
        [y, w, d],
        [y + 0.56 * h, 0.83 * w, 0.83 * d],
        [y + h, 0.18 * w, 0.18 * d],
      ],
      n,
    );
  }

  // Tunic, embroidered hem or tucked shirt, collar, neck and hair.
  const width = kurti ? 0.18 : 0.203;
  shape(
    0,
    shirt,
    0,
    0,
    [
      [kurti ? 0.654 : 0.819, kurti ? 0.242 : 0.219, kurti ? 0.185 : 0.15],
      [0.92, 0.207, 0.147],
      [1.12, 0.168, 0.12],
      [1.31, width, 0.134, 0.008],
      [1.415, width, 0.115],
      [1.46, 0.149, 0.086],
      [1.49, 0.065, 0.067],
    ],
    N,
    close ? 0.022 : 0,
  );
  shape(
    0,
    skin,
    0,
    0.007,
    [
      [1.45, 0.064, 0.061],
      [1.57, 0.056, 0.057],
    ],
    close ? 8 : 5,
  );
  if (kurti) {
    shape(
      0,
      trim,
      0,
      0,
      [
        [0.649, 0.245, 0.19],
        [0.67, 0.244, 0.189],
      ],
      N,
      close ? 0.022 : 0,
    );
    shape(0, bag, 0, 0.014, [
      [1.311, 0.15, 0.143, 0.013],
      [1.402, 0.19, 0.149],
      [1.473, 0.121, 0.09],
    ]);
    shape(0, bag, -0.14, 0.122, [
      [0.713, 0.053, 0.021, 0.056],
      [0.93, 0.045, 0.021, 0.008],
      [1.19, 0.052, 0.023],
      [1.45, 0.059, 0.041, -0.034],
    ]);
    if (close) {
      shape(0, trim, -0.14, 0.122, [
        [0.734, 0.055, 0.023, 0.051],
        [0.75, 0.055, 0.023, 0.047],
      ]);
      shape(
        0,
        trim,
        0,
        0,
        [
          [0.689, 0.242, 0.183],
          [0.696, 0.24, 0.182],
        ],
        N,
        0.022,
      );
      for (let j = 0; j < 5; j++)
        oval(0, trim, 0, 1.135 + j * 0.035, 0.126 + j * 0.005, 0.009, 0.009, 0.006, 6);
    }
  } else {
    shape(0, '#263751', 0, 0.008, [
      [1.455, 0.101, 0.09],
      [1.494, 0.079, 0.076],
    ]);
    if (close) {
      for (const s of [-1, 1])
        shape(
          0,
          '#205898',
          0,
          0,
          [
            [1.187, 0.01, 0.005, 0.14],
            [1.31, 0.01, 0.006, 0.146, 0.036 * s],
            [1.452, 0.012, 0.007, 0.091, 0.082 * s],
          ],
          6,
        );
      shape(
        0,
        '#f4efd9',
        0,
        0.14,
        [
          [1.085, 0.056, 0.005],
          [1.182, 0.056, 0.005],
        ],
        4,
      );
      shape(
        0,
        '#205898',
        0,
        0.145,
        [
          [1.165, 0.056, 0.005],
          [1.188, 0.056, 0.005],
        ],
        4,
      );
      oval(0, '#658893', 0, 1.13, 0.146, 0.015, 0.02, 0.005, 6);
    }
  }
  shape(1, skin, 0, 0.025, [
    [1.53, 0.05, 0.047, 0.027],
    [1.562, 0.08, 0.081, 0.015],
    [1.635, 0.102, 0.111],
    [1.71, 0.107, 0.106],
    [1.765, 0.087, 0.08],
  ]);
  oval(1, hair, 0, 1.688, -0.026, 0.118, 0.132, 0.11);
  oval(1, hair, kurti ? 0 : -0.012, 1.75, 0.03, 0.116, 0.08, 0.106);
  if (kurti) {
    oval(1, hair, 0, 1.625, -0.132, 0.082, 0.095, 0.079);
    shape(1, hair, 0, -0.16, [
      [1.285, 0.029, 0.025, -0.052],
      [1.445, 0.05, 0.05, -0.042],
      [1.638, 0.056, 0.047],
    ]);
  }
  if (close) {
    if (!kurti) oval(1, hair, 0.068, 1.732, 0.083, 0.054, 0.043, 0.047);
    oval(1, skin, 0, 1.623, 0.135, 0.014, 0.024, 0.014, 7);
    oval(1, '#863e35', 0, 1.588, 0.121, 0.026, 0.005, 0.006, 7);
    if (kurti) oval(1, '#bc3335', 0, 1.69, 0.135, 0.004, 0.004, 0.004, 6);
    for (const s of [-1, 1]) {
      oval(1, skin, s * 0.104, 1.62, 0.004, 0.018, 0.036, 0.019, 7);
      if (kurti) oval(1, trim, s * 0.109, 1.58, 0.014, 0.011, 0.016, 0.01, 6);
      oval(1, '#eedfc6', s * 0.043, 1.646, 0.124, 0.018, 0.009, 0.008, 8);
      oval(1, hair, s * 0.041, 1.646, 0.13, 0.009, 0.01, 0.006, 8);
      oval(1, hair, s * 0.044, 1.669, 0.12, 0.024, 0.005, 0.009, 8);
    }
  }

  // A canvas day pack with a front pocket and a contrasting zip.
  shape(0, bag, 0, -0.15, [
    [0.944, 0.125, 0.065],
    [1, 0.172, 0.101],
    [1.297, 0.17, 0.096],
    [1.398, 0.113, 0.064],
  ]);
  if (close) {
    oval(0, '#25313d', 0, 1.084, -0.238, 0.129, 0.103, 0.041);
    shape(0, trim, 0, -0.23, [
      [1.115, 0.127, 0.049],
      [1.125, 0.126, 0.048],
    ]);
    shape(
      0,
      '#f0dfc4',
      0,
      -0.246,
      [
        [1.232, 0.035, 0.007],
        [1.284, 0.035, 0.007],
      ],
      4,
    );
  }
  for (const s of [-1, 1]) {
    const x = 0.094 * s,
      arm = (width + 0.032) * s;
    shape(2 * s, pants, x, 0, [
      [0.455, 0.066, 0.072],
      [0.75, 0.082, 0.091],
      [0.928, 0.078, 0.083],
    ]);
    shape(3 * s, pants, x, 0, [
      [0.087, 0.059, 0.064],
      [0.324, 0.066, 0.075],
      [0.49, 0.068, 0.075],
    ]);
    shape(3 * s, shoe, x, 0.055, [
      [0.01, 0.063, 0.136],
      [0.064, 0.07, 0.139],
      [0.116, 0.057, 0.083, -0.047],
    ]);
    if (close) {
      shape(3 * s, '#f3eee0', x, 0.055, [
        [0, 0.068, 0.14],
        [0.026, 0.07, 0.143],
      ]);
      shape(
        0,
        '#272e3c',
        0.152 * s,
        0,
        [
          [1.064, 0.021, 0.012, 0, -s * 0.028],
          [1.234, 0.021, 0.016, 0.085, -s * 0.025],
          [1.348, 0.021, 0.018, 0.111, -s * 0.029],
          [1.421, 0.022, 0.03, 0.081, -s * 0.02],
          [1.452, 0.022, 0.043, 0.04, -s * 0.02],
          [1.464, 0.022, 0.043, -0.02, -s * 0.027],
        ],
        7,
      );
      shape(
        0,
        '#272e3c',
        0.13 * s,
        0,
        [
          [1.351, 0.022, 0.025, -0.117],
          [1.434, 0.022, 0.022, -0.087],
          [1.464, 0.022, 0.032, -0.041, -s * 0.005],
        ],
        7,
      );
    }
    shape(4 * s, shirt, arm, 0, [
      [1.12, 0.053, 0.057],
      [1.27, 0.065, 0.073],
      [1.389, 0.075, 0.076],
      [1.45, 0.038, 0.041, 0, -0.022 * s],
    ]);
    shape(5 * s, skin, arm, 0, [
      [0.891, 0.031, 0.033],
      [1.048, 0.046, 0.051],
      [1.148, 0.047, 0.046],
    ]);
    oval(5 * s, skin, arm, 0.847, 0.006, 0.038, 0.076, 0.047, close ? 8 : 5);
    if (close) {
      shape(4 * s, kurti ? trim : '#eee7ce', arm, 0, [
        [1.118, 0.056, 0.06],
        [1.136, 0.058, 0.061],
      ]);
      if (s === -1)
        shape(
          5 * s,
          kurti ? trim : hair,
          arm,
          0,
          [
            [0.913, 0.038, 0.041],
            [0.942, 0.039, 0.042],
          ],
          8,
        );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
  g.setAttribute('part', new T.Float32BufferAttribute(parts, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// Rigid segments use the same pivot for positions and normals. Independent elbow
// and knee rotations prevent the pendulum gait of a single-piece leg or arm.
function clothing() {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
  material.onBeforeCompile = animateClothes;
  return material;
}

export function animateClothes(shader) {
  shader.vertexShader = shader.vertexShader
    .replace(
      '#include <common>',
      `
      #include <common>
      attribute vec2 part;
      attribute vec3 complexion, topDye, packDye, jeans;
      attribute vec4 stride, glance;
      attribute vec2 greeting;
      mat2 rotateJoint(float a) {
        float c=cos(a), s=sin(a);
        return mat2(c,s,-s,c);
      }
    `,
    )
    .replace(
      '#include <color_vertex>',
      `
      #include <color_vertex>
      if (part.y==1.) vColor.rgb *= complexion;
      if (part.y==2.) vColor.rgb *= topDye;
      if (part.y==3.) vColor.rgb *= packDye;
      if (part.y==4.) vColor.rgb *= jeans;
    `,
    )
    .replace(
      '#include <beginnormal_vertex>',
      `
      #include <beginnormal_vertex>
      vec3 p=position;
      float joint=abs(part.x), side=sign(part.x);
      if (joint==1.) {
        mat2 look=rotateJoint(glance.x), nod=rotateJoint(glance.y);
        p.yz=nod*(p.yz-vec2(1.5,0.))+vec2(1.5,0.);
        p.zx=look*p.zx;
        objectNormal.yz=nod*objectNormal.yz;
        objectNormal.zx=look*objectNormal.zx;
      } else if (joint>=2.) {
        bool leg=joint<4.;
        if (joint==3. || joint==5.) {
          float pivot=leg ? .469 : 1.135;
          float bend=leg ? (side>0. ? stride.y : stride.z) : -.24-(side>0. ? glance.w : 0.);
          if (part.x==5.) bend=mix(bend,-1.34,greeting.x);
          mat2 hinge=rotateJoint(bend);
          p.yz=hinge*(p.yz-vec2(pivot,0.))+vec2(pivot,0.);
          objectNormal.yz=hinge*objectNormal.yz;
        }
        float height=leg ? .90 : 1.40;
        float angle=leg ? side*stride.x : -.78*side*stride.x + .04;
        if (part.x>=4.) angle=mix(angle,-1.37,greeting.x);
        mat2 swing=rotateJoint(angle);
        p.yz=swing*(p.yz-vec2(height,0.))+vec2(height,0.);
        objectNormal.yz=swing*objectNormal.yz;
        if (part.x==5.) {
          mat2 wave=rotateJoint(greeting.y);
          vec2 elbow=vec2(.225,height-.265*cos(angle));
          p.xy=wave*(p.xy-elbow)+elbow;
          objectNormal.xy=wave*objectNormal.xy;
        }
      }
      if (joint<2. || joint>=4.) p.y+=glance.z;
      p.y-=stride.w;
    `,
    )
    .replace('#include <begin_vertex>', 'vec3 transformed = p;');
}

// Do not register these actors as users, GPS markers or fixed colliders.
function population(campus, collision) {
  let seed = 96714;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (list) => new T.Color(list[Math.floor(rand() * list.length)]);
  const actors = [];
  function person(x, z, yaw, walk) {
    const kurti = rand() < 0.47;
    actors.push({
      x,
      z,
      yaw,
      walk,
      kurti,
      size: (kurti ? 0.865 : 0.922) + rand() * 0.087,
      offset: rand() * 157,
      replyAt: -Infinity,
      complexion: pick(['#b3704d', '#df966b', '#b9744e', '#935737', '#e1a17b', '#c98359']),
      topDye: pick(
        kurti
          ? ['#c53947', '#008894', '#e69416', '#c63577', '#6c529d', '#159772', '#ed784b']
          : ['#e7e1d7', '#a63d33', '#15628b', '#379186', '#3663ad', '#df9a30', '#4e5370', '#86bad0'],
      ),
      packDye: pick(
        kurti
          ? ['#fed575', '#2b4461', '#ff9984', '#f4e0ce', '#b02a5c']
          : ['#99452b', '#cf9233', '#4d6d68', '#284367', '#302f36', '#711c2e'],
      ),
      jeans: pick(kurti ? ['#fbebcb', '#352737', '#293341'] : ['#394b5a', '#3a373d', '#766858', '#274572']),
    });
  }
  const flat = (x, z) => collision.clear(x, z) && Math.abs(floorHeight(x, z, campus.terrain)) < 0.03;
  function conversation(x, z, count = 3) {
    const start = rand() * tau;
    for (let i = 0; i < count; i++) {
      const angle = start + (tau * i) / count + rand() * 0.17;
      const r = 0.74 + rand() * 0.16;
      const u = x + sin(angle) * r,
        v = z + cos(angle) * r;
      if (!flat(u, v) || actors.some((p) => (p.x - u) ** 2 + (p.z - v) ** 2 < 0.95)) continue;
      person(u, v, angle + PI);
    }
  }
  // Chai stop, food carts, Mess side entry, arrival courts and hostels.
  for (const [id, u, v, n] of [
    ['gate1', 10, 9, 2],
    ['gate1', -13, -7, 3],
    ['gate2', -11, 9, 3],
    ['canteen', 4, 14, 3],
    ['stop', -10, 3, 2],
    ['stop', 2, 4, 3],
    ['mess', -19, 4, 3],
    ['library', -2.84, 39.75, 2],
    ['library', 2.8, 31.5, 3],
    ['mca', -4, 16, 2],
    ['babu', 4.5, 14, 3],
    ['ground', 43, -24, 3],
    ['garden', 1, 3, 2],
  ]) {
    const [x, z] = at(id, u, v);
    conversation(x, z, n);
  }
  conversation(453, 528, 3);
  for (const p of places) {
    if (['garden', 'mast', 'stop', 'canal', 'rocks', 'statue', 'ground', 'gate1', 'gate2'].includes(p.id))
      continue;
    const [x, z] = at(p.id, (rand() > 0.5 ? -1 : 1) * (6 + rand() * 5), p.d / 2 + 7 + rand() * 6);
    conversation(x, z, rand() > 0.67 ? 3 : 2);
  }
  function route(x, z, a, b, road = false) {
    const length = hypot(a - x, b - z);
    if (length < 9) return;
    const dx = (a - x) / length,
      dz = (b - z) / length;
    for (let i = 0; i <= length; i += 0.72) {
      const u = x + i * dx,
        v = z + i * dz;
      if (!flat(u, v) || actors.some((p) => !p.walk && (p.x - u) ** 2 + (p.z - v) ** 2 < 1)) return;
    }
    person(x, z, atan2(dx, dz), { dx, dz, length, speed: 1.13 + rand() * 0.35, road });
  }
  const [lx, lz] = at('library', 0.76, 22),
    [ex, ez] = at('library', 0.76, 40.5);
  route(lx, lz, ex, ez);
  for (const pair of [
    [-98, -323, -91, -352],
    [175, -178, 182, -206],
    [324, -138, 335, -163],
    [455, 514, 454, 495],
    [123, -530, 126, -564],
    [183, -85, 195, -82],
    [-350, 239, -316, 233],
    [-348, 281, -309, 282],
    [-297, -331, -297, -308],
    [163, -209, 154, -179],
    [491, -313, 549, -298],
    [150, -110, 144, -148],
  ])
    route(...pair);
  for (const { p, w, type } of campus.roads) {
    if (type === 'trunk' || w < 3.5) continue;
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [a, b] = p[i],
        len = hypot(a - x, b - z);
      if (len < 21 || (len < 55 && rand() < 0.55)) continue;
      for (const s of len > 90 ? [1, -1] : [rand() < 0.5 ? -1 : 1]) {
        const dx = (a - x) / len,
          dz = (b - z) / len;
        const edge = s * (w / 2 - 0.61);
        const u = x + edge * dz,
          v = z - edge * dx;
        route(u + 3 * dx, v + 3 * dz, u + (len - 3) * dx, v + (len - 3) * dz, true);
      }
    }
  }
  return actors;
}

function contactShadow() {
  const pixels = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < 1024; i++) {
    const r2 = (((i % 32) - 15.5) ** 2 + (Math.floor(i / 32) - 15.5) ** 2) / 245;
    pixels[4 * i + 3] = Math.round(142 * Math.max(0, 1 - r2) ** 3);
  }
  const map = new T.DataTexture(pixels, 32, 32);
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
}

export function makeLife(scene, campus, collision) {
  const people = population(campus, collision);
  const cloth = clothing();
  const batch = (geo, mat) => {
    const mesh = new T.InstancedMesh(geo, mat, cap);
    mesh.count = 0;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.receiveShadow = mat === cloth;
    if (mat === cloth) mesh.layers.enable(2);
    mesh.name = mat === cloth ? 'Students' : 'Contact shadows';
    scene.add(mesh);
    return mesh;
  };
  const colours = ['complexion', 'topDye', 'packDye', 'jeans'];
  const models = [0, 1, 2, 3].map((i) => {
    const geo = figurine(i % 2 === 1, i < 2);
    for (const key of [...colours, 'stride', 'glance', 'greeting']) {
      const n = key === 'greeting' ? 2 : colours.includes(key) ? 3 : 4;
      geo.setAttribute(
        key,
        new T.InstancedBufferAttribute(new Float32Array(cap * n), n).setUsage(T.DynamicDrawUsage),
      );
    }
    return batch(geo, cloth);
  });
  const shadows = batch(new T.PlaneGeometry(1.24, 1.52).rotateX(-PI / 2), contactShadow());
  const all = [...models, shadows];
  const transform = new T.Matrix4(),
    frustum = new T.Frustum(),
    bound = new T.Sphere(new T.Vector3(), 1.1);
  let previousGesture;
  return function update(camera, time, solo, player) {
    const eye = camera.position;
    for (const mesh of all) mesh.visible = false;
    if (solo || eye.y > 220) return;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      transform.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    for (const mesh of all) mesh.count = 0;
    // Keep independent clients in step without sending NPC traffic over the socket.
    const seconds = performance.timeOrigin * 0.001 + time;
    const gesture = player?.gesture;
    const listeners =
      (gesture === 'wave' || gesture === 'namaste') && gesture !== previousGesture ? [] : null;
    previousGesture = gesture;
    for (const p of people) {
      const { walk, size } = p;
      let { x, z, yaw } = p;
      if (Math.abs(x - eye.x) > 220 + (walk?.length || 0) || Math.abs(z - eye.z) > 220 + (walk?.length || 0))
        continue;
      const t = seconds + p.offset;
      const age = time - p.replyAt;
      const reply = T.MathUtils.smoothstep(Math.min(age, 2 - age), 0, 0.4);
      let pace = 0,
        swing = 0,
        lift = 0;
      if (walk) {
        const duration = walk.length / walk.speed,
          half = duration + 1.8;
        // Pause to respond, then catch up smoothly to the shared walking cycle.
        const pause = (walk.delay || 0) + T.MathUtils.clamp(age, 0, 2);
        walk.paused = pause * (1 - T.MathUtils.smoothstep(age, 2, 3 + 3 * pause));
        const phase = (t - walk.paused) % (2 * half),
          reverse = phase > half,
          step = phase % half;
        const distance = Math.min(walk.length, step * walk.speed);
        x += walk.dx * (reverse ? walk.length - distance : distance);
        z += walk.dz * (reverse ? walk.length - distance : distance);
        yaw += PI * ((reverse ? 1 : 0) + T.MathUtils.smoothstep(step, duration + 0.25, duration + 1.55));
        pace = T.MathUtils.smoothstep(Math.min(step, duration - step), 0, 0.45) * (1 - reply);
        const cycle = (distance * tau) / (1.37 * size);
        swing = 0.385 * sin(cycle) * pace;
        lift = 0.58 * cos(cycle) * pace;
      }
      if (listeners && age > 2) {
        const dist = (x - player.x) ** 2 + (z - player.z) ** 2;
        if (dist <= 81) listeners.push({ p, dist });
      }
      const d2 = (x - eye.x) ** 2 + (z - eye.z) ** 2 + (eye.y - 0.9) ** 2;
      if (d2 > 220 ** 2 || d2 < 0.38) continue;
      bound.center.set(x, 0.94, z);
      if (!frustum.intersectsSphere(bound)) continue;
      const mesh = models[(d2 > 25 ** 2 ? 2 : 0) + Number(p.kurti)];
      const i = mesh.count++,
        a = mesh.geometry.attributes;
      const y = walk?.road ? 0.025 : 0.005;
      let turn = 0;
      if (reply) {
        const delta = atan2(p.replyX - x, p.replyZ - z) - yaw;
        turn = atan2(sin(delta), cos(delta)) * reply;
        yaw += turn * 0.82;
      }
      transform.makeRotationY(yaw).scale(bound.center.setScalar(size)).setPosition(x, y, z);
      mesh.setMatrixAt(i, transform);
      transform.elements[13] = y + 0.008;
      shadows.setMatrixAt(shadows.count++, transform);
      for (const key of colours) p[key].toArray(a[key].array, i * 3);
      const breathe = 0.006 * sin(t * 2.34);
      const bend = 0.022 + 0.04 * pace;
      a.stride.setXYZW(i, swing, bend + Math.max(0, -lift), bend + Math.max(0, lift), 0.414 * swing * swing);
      const talk = Math.max(0, sin(t * 1.03)) * (1 - pace);
      // Friends chatting outside turn and greet a passer-by who approaches in view.
      const toward = atan2(eye.x - x, eye.z - z) - yaw;
      const attention = walk
        ? 0
        : (1 - T.MathUtils.smoothstep(d2, 9, 42)) * T.MathUtils.smoothstep(cos(toward), 0.22, 0.76);
      const look =
        (0.19 * sin(t * 0.84) * (1 - attention) + 0.85 * attention * sin(toward)) * (1 - reply) + 0.18 * turn;
      a.greeting.setXY(i, reply, reply * (0.42 * sin(t * 10) - 0.14));
      a.glance.setXYZW(i, look, 0.079 * sin(t * 2.1), breathe, talk * (1.18 + 0.22 * sin(t * 5.3)));
      if (shadows.count === cap) break;
    }
    if (listeners) {
      listeners.sort((a, b) => a.dist - b.dist);
      for (const { p } of listeners.slice(0, 3)) {
        if (p.walk) p.walk.delay = p.walk.paused;
        p.replyAt = time + 0.4;
        p.replyX = player.x;
        p.replyZ = player.z;
      }
    }
    for (const mesh of all) {
      if (!mesh.count) continue;
      mesh.visible = true;
      mesh.instanceMatrix.needsUpdate = true;
      for (const attr of Object.values(mesh.geometry.attributes))
        if (attr.isInstancedBufferAttribute) attr.needsUpdate = true;
    }
  };
}
