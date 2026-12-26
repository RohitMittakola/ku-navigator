import * as T from 'three';
import { local } from './parts.js';
import { canalWater } from './water.js';
const { hypot, sin, cos, atan2, PI } = Math;

// The existing bank road gives a continuous tangent around the northern bend.
// The crossing is on the extension of Engineering College Road.
export function engineeringRoads(roads) {
  roads.push(
    {
      type: 'service',
      w: 7,
      p: [
        [807.2, -684.4],
        [861, -725],
        [977, -758],
        [965, -829],
        [950, -927],
        [939, -992],
        [929, -1050],
      ],
    },
    {
      type: 'service',
      w: 6,
      p: [
        [950, -927],
        [1053, -949],
      ],
    },
    {
      type: 'service',
      w: 5,
      p: [
        [977, -758],
        [1049, -773],
      ],
    },
    {
      type: 'service',
      w: 5,
      p: [
        [965, -829],
        [854, -807],
      ],
    },
    {
      type: 'service',
      w: 5,
      p: [
        [939, -992],
        [854, -977],
      ],
    },
  );
}
export function waterway(roads) {
  const bank = roads[72].p;
  const spine = bank.map(([x, z], i) => {
    const a = bank[Math.max(0, i - 1)],
      b = bank[Math.min(bank.length - 1, i + 1)];
    const yaw = atan2(b[1] - a[1], b[0] - a[0]);
    return [x + 22 * sin(yaw), z - 22 * cos(yaw)];
  });
  spine.unshift([-1330, -980], [-910, -948], [-672, -928]);
  spine.push([1064, -337], [1126, -235], [1150, -89], [1153, 516], [1240, 1150]);
  return spine;
}
export function canal(t) {
  const { box, sign } = t;
  // Flush deck lets the player cross from the main campus.
  t.put('step', 0, 0.105, 0, 9, 0.12, 40, '#88847b');
  for (let i = -3; i <= 3; i++)
    t.put('step', 0, 0.17, 5.72 * i, 0.11, 0.01, 2.72, '#f1e5c4');
  for (const end of [-1, 1])
    t.put('step', 0, 0.17, end * 19.55, 8.04, 0.01, 0.12, '#47433c');
  for (const side of [-1, 1]) {
    const x = side * 4.2;
    t.put('step', side * 3.49, 0.17, 0, 0.13, 0.01, 38.95, '#eed18e');
    box(x, 0.32, 0, 0.46, 0.38, 40, '#e2d6be');
    box(x, 0.22, 0, 0.49, 0.13, 40, '#716953');
    for (let j = -10; j <= 10; j++) {
      box(x, 0.8, j * 1.96, 0.32, 1.32, 0.36, '#e5d9c4');
      box(x, 0.45, j * 1.96, 0.35, 0.55, 0.39, j % 2 ? '#473e34' : '#e1ad47');
      if (!(j % 3)) {
        box(x - side * 0.17, 1.12, j * 1.96, 0.05, 0.24, 0.18, '#393c3a');
        box(x - side * 0.2, 1.12, j * 1.96, 0.02, 0.16, 0.12, '#e58838');
      }
    }
    for (const h of [0.79, 1.37]) box(x, h, 0, 0.24, 0.16, 39.8, '#f1e6ce');
  }
  for (const s of [-1, 1]) {
    box(5.2 * s, 1.4, s * 20, 0.12, 2.8, 0.11, '#494e49');
    sign('KAKATIYA CANAL', 2.51, s * 20, 3.65, 0.72, '#215b54', '#fff', s * 5.2, s === 1 ? 0 : PI);
  }
}

export function landscape(t, boundary, canalPath, nearRoad, clear, grain, collision, addObject, noiseTex = grain) {
  const { box, c, put, rand } = t;
  const bridge = (x, z) =>
    Math.abs((x - 815) * 0.602 + (z + 691) * 0.798) < 6.4 && hypot(x - 815, z + 691) < 33;
  // A continuous strip with shared joints, shallow banks and rippled water.
  const vertices = [],
    uv = [],
    flow = [],
    indices = [];
  const line = (points, width, color) => {
    c.beginPath();
    points.forEach(([x, z], j) => (j ? c.lineTo(x, z) : c.moveTo(x, z)));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  line(canalPath, 33, '#bbaa88');
  line(canalPath, 25, '#487876');
  let run = 0;
  canalPath.forEach(([x, z], i) => {
    const [ax, az] = canalPath[Math.max(0, i - 1)],
      [bx, bz] = canalPath[Math.min(i + 1, canalPath.length - 1)];
    const a = atan2(bz - az, bx - ax);
    if (i) {
      const len = hypot(x - ax, z - az),
        yaw = atan2(x - ax, z - az);
      run += len;
      const k = i * 2;
      indices.push(k - 2, k, k - 1, k, k + 1, k - 1);
      const n = Math.ceil(len / 2.8);
      for (let j = 0; j < n; j++) {
        const X = ax + ((x - ax) * (j + 0.5)) / n,
          Z = az + ((z - az) * (j + 0.5)) / n;
        if (bridge(X, Z) || nearRoad(X, Z, 1.6)) continue;
        // Solid banks keep the walker off the water. Leave road crossings open.
        if (!nearRoad(X, Z, 12.6)) collision.box(X, Z, 23.6, len / n + 0.12, yaw);
        for (const side of [-1, 1]) {
          const u = X + side * 14 * cos(yaw),
            v = Z - side * 14 * sin(yaw);
          if (nearRoad(u, v, 2.1) || bridge(u, v)) continue;
          put('step', u, 0.15, v, 3.7, 0.39, len / n + 0.12, '#a69778', yaw, side * 0.24);
          if (rand() < 0.35) put('leaves', u, 0.85, v, 3.3, 1.83, 1, '#6b8739', yaw);
          // Wet rocks and rushes close to the pedestrian crossing. Keep the
          // campus seed independent of the number of stones on the bank.
          if (hypot(u - 815, v + 691) < 125) {
            const phase = i * 9.3 + j * 3.72 + side;
            const offset = 12.3 + 0.49 * sin(phase);
            const bx = X + side * offset * cos(yaw), bz = Z - side * offset * sin(yaw);
            if (sin(phase * 0.49) > -0.1) {
              const r = 0.72 + 0.38 * cos(phase * 3);
              put('rock', bx, 0.04, bz, r, r * 0.71, r * 1.6, '#615a47', phase, 0.3);
              put('rock', bx + 0.57 * sin(yaw), 0.03, bz + 0.57 * cos(yaw),
                r * 0.6, r * 0.45, r, '#80735e', phase * 1.7);
            }
            if (cos(phase * 0.41) > -0.4)
              put('sedge', bx, 0.01, bz, 0.62, 2.8 + sin(phase), 0.75,
                cos(phase) > 0 ? '#929b4e' : '#688344', phase);
          }
        }
      }
    }
    for (const s of [-1, 1]) {
      vertices.push(x + s * 12.8 * sin(a), 0.045, z - s * 12.8 * cos(a));
      uv.push(s * 12.8, run);
      flow.push(cos(a), sin(a));
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('flow', new T.Float32BufferAttribute(flow, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const river = new T.Mesh(geo, canalWater(noiseTex));
  river.receiveShadow = true;
  addObject(river, t.canalPlace);

  // Retain the mapped south and west fence, include the new PG hostel and
  // follow the university side of the canal. Break every wall at real lanes.
  const ring = [
    ...boundary.slice(0, 6),
    ...t.bank.slice(3, -1).map(([x, z]) => [x - 7, z + 9]),
    [973, -378],
    [1015, -235],
    [925, -208],
    [882, -37],
    ...boundary.slice(13),
  ];
  const north = [
    [811, -984],
    [824, -1092],
    [1009, -1100],
    [1032, -960],
    [1014, -736],
    [895, -706],
    [866, -755],
    [823, -841],
    [811, -984],
  ];
  for (const poly of [ring, north]) {
    for (let i = 1; i < poly.length; i++) {
      const [x, z] = poly[i - 1],
        [u, v] = poly[i],
        len = hypot(u - x, v - z),
        a = atan2(z - v, u - x);
      const n = Math.ceil(len / 4.4),
        L = len / n;
      for (let j = 0; j < n; j++) {
        const X = x + ((u - x) * (j + 0.5)) / n,
          Z = z + ((v - z) * (j + 0.5)) / n;
        if (nearRoad(X, Z, L * 0.55 + 1) || !clear(X, Z, 0.22)) continue;
        const wall = local(t, X, Z, a);
        wall.box(0, 1.03, 0, L + 0.08, 2.06, 0.36, j % 5 ? '#e0cca6' : '#d9c59f');
        wall.box(0, 0.23, 0, L + 0.06, 0.46, 0.46, '#867d70');
        wall.box(0, 2.08, 0, L + 0.09, 0.12, 0.46, '#a65c43');
        wall.box(-L / 2, 1.16, 0, 0.52, 2.32, 0.55, '#cc9976');
        wall.box(-L / 2, 2.31, 0, 0.64, 0.16, 0.64, '#ede3c3');
        line(
          [
            [X - (L / 2) * cos(a), Z + (L / 2) * sin(a)],
            [X + (L / 2) * cos(a), Z - (L / 2) * sin(a)],
          ],
          1.55,
          '#876849',
        );
      }
    }
  }

  // A gridded height field spans the scrub and granite ridges. Taper down near
  // each road and building, then sample the same triangles for eye height.
  const heights = [];
  const granite = new T.MeshStandardMaterial({
    map: noiseTex,
    vertexColors: true,
    roughness: 0.93,
    metalness: 0.02,
  });
  granite.onBeforeCompile = (shader) => {
    shader.uniforms.rockMap = { value: noiseTex };
    shader.fragmentShader =
      'uniform sampler2D rockMap;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      vec3 g=texture2D(rockMap,vMapUv*24.).rgb;
      float scrub=texture2D(rockMap,vMapUv*2.1).r;
      diffuseColor.rgb*=.64+.44*scrub+.24*(g.b-.5);
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
      #include <normal_fragment_maps>
      vec2 rU=vMapUv*28.;
      float s0=texture2D(rockMap,rU).r;
      float sx=texture2D(rockMap,rU+vec2(.02,0.)).r;
      float sy=texture2D(rockMap,rU+vec2(0.,.02)).r;
      normal=normalize(normal+mat3(viewMatrix)*vec3(s0-sx,0.,s0-sy)*.65);
    `,
        );
  };

  for (const [cx, cz, rx, rz, peak] of [
    [622, -308, 113, 188, 36],
    [781, -482, 92, 142, 25],
    [233, -712, 222, 122, 27],
    [-86, -619, 171, 164, 25],
    [-208, 38, 181, 127, 19],
    [-54, 216, 126, 117, 15],
  ]) {
    const stride = 4,
      nx = Math.ceil(rx / 2),
      nz = Math.ceil(rz / 2),
      X = cx - nx * 2,
      Z = cz - nz * 2;
    const g = new T.PlaneGeometry(nx * stride, nz * stride, nx, nz);
    g.rotateX(-PI / 2);
    g.translate(cx, 0, cz);
    const pos = g.attributes.position,
      colors = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i);
      let h = peak * Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2) ** 1.5;
      h *=
        0.83 +
        0.13 * sin(0.05 * x + 0.021 * z) +
        0.15 * cos(0.065 * z - 0.01 * x) +
        0.07 * sin(0.17 * x) * cos(0.14 * z);
      if (!clear(x, z, 6)) h = 0;
      else if (!clear(x, z, 26)) h *= clear(x, z, 16) ? 0.65 : 0.2;
      pos.setY(i, h - 0.12);
      const col = new T.Color(h > peak * 0.47 ? '#9c8b70' : '#7a8648').multiplyScalar(0.78 + 0.4 * rand());
      colors.push(col.r, col.g, col.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    const ground = new T.Mesh(g, granite);
    ground.castShadow = ground.receiveShadow = true;
    addObject(ground, null);
    function elevation(x, z) {
      const u = (x - X) / stride,
        v = (z - Z) / stride,
        i = Math.floor(u),
        j = Math.floor(v);
      if (i < 0 || i >= nx || j < 0 || j >= nz) return 0;
      const k = j * (nx + 1) + i,
        a = u - i,
        b = v - j;
      const h = (off) => pos.getY(k + off);
      return Math.max(
        0,
        a + b < 1
          ? h(0) * (1 - a - b) + h(1) * a + h(nx + 1) * b
          : h(nx + 2) * (a + b - 1) + h(1) * (1 - b) + h(nx + 1) * (1 - a),
      );
    }
    heights.push(elevation);
    for (let i = 0; i < 520; i++) {
      const x = cx + (rand() - 0.5) * 2 * rx,
        z = cz + (rand() - 0.5) * 2 * rz,
        h = elevation(x, z);
      if (h < 1.6) continue;
      const r = 3 + rand() * 9,
        a = rand() * PI;
      if (i % 5 === 0 || h > peak * 0.48) {
        put(
          'rock',
          x,
          h - 0.63,
          z,
          r,
          r * 0.65,
          r * 0.8,
          ['#8c7867', '#b69d87', '#867565', '#ad927d'][i % 4],
          a,
          rand() * 0.38,
          rand() * 0.3,
        );
        collision.box(x, z, r * 0.69, r * 0.52, a);
      } else {
        for (let k = 0; k < 3; k++)
          put('leaves', x, h + 0.85, z, r, 3.8, 1, i % 2 ? '#476a37' : '#829442', a + k * 1.94, 0, -0.72);
      }
    }
  }
  return (x, z) => Math.max(0, ...heights.map((h) => h(x, z)));
}
