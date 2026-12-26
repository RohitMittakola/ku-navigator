// Local-scale plant detail. Keep geometry shared, even on the long library avenue.
import * as T from 'three';
import { simUniforms } from './surfaces.js';

export function leafFan() {
  const positions = [],
    colours = [];
  const vertex = (x, y, z, shade) => {
    positions.push(x, y, z);
    colours.push(shade * 0.95, shade, shade * 0.82);
  };
  // Each six-section rachis carries pairs of swept, drooping leaflets.
  for (let i = 0; i < 8; i++) {
    for (const s of [-1, 1]) {
      const u = (i + 0.5) / 8 - 0.5;
      const len = 0.56 + 0.12 * Math.sin(i * 4.17 + s);
      const light = 0.92 + 0.21 * Math.sin(i * 7.25 + s);
      vertex(0, 0, u - 0.08, 0.44);
      vertex(0, 0, u + 0.09, 0.57);
      vertex(s * len, -0.24, u + 0.26, light);
      vertex(s * len, -0.24, u + 0.26, light);
      vertex(0, 0, u - 0.08, 0.44);
      vertex(s * len * 0.62, -0.073, u + 0.031, light * 1.2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
  g.computeVertexNormals();
  return g;
}

export function branchCloud() {
  const g = new T.PlaneGeometry(1, 1, 4, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    p.setXYZ(
      i,
      x + 0.045 * Math.sin(15 * y + x * 6),
      y + 0.032 * Math.sin(19 * x + y * 3),
      0.68 - 0.99 * (x * x + y * y) + 0.16 * Math.sin(x * 9 + y * 15),
    );
  }
  p.needsUpdate = true;
  return g;
}

// Seed one repeatable 64 m tile of grass. The vertex shader wraps it around
// the viewer, fades the outer ring and masks out concrete, paths and water.
export function meadow(ground, span) {
  let state = 8612;
  const rand = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const verts = [],
    colors = [];
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      x = Math.sin(a),
      z = Math.cos(a),
      r = rand() * 0.27;
    const h = 0.085 + 0.21 * rand(),
      w = 0.012 + rand() * 0.018;
    verts.push(
      x * r - z * w,
      0,
      z * r + x * w,
      x * r + z * w,
      0,
      z * r - x * w,
      x * (r + 0.11),
      h,
      z * (r + 0.11),
    );
    colors.push(0.21, 0.29, 0.08, 0.34, 0.37, 0.12, 1.3, 1.24, 0.89);
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.lawn = { value: ground };
    shader.uniforms.uTime = simUniforms.uTime;
    shader.vertexShader =
      'uniform sampler2D lawn; uniform float uTime;\n' +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      vec2 anchor=instanceMatrix[3].xz;
      vec2 wrap=64.*floor((cameraPosition.xz-anchor+32.)/64.);
      vec2 site=anchor+wrap;
      vec3 tint=textureLod(lawn,vec2(.5)+vec2(site.x,-site.y-160.)/${span.toFixed(1)},0.).rgb;
      // Water is also greener than red. Require a yellow-green turf hue.
      float grass=smoothstep(.018,.081,tint.g-tint.r)*smoothstep(.033,.09,tint.g-tint.b);
      float radius=distance(site,cameraPosition.xz);
      transformed.y*=grass*(1.-smoothstep(17.,31.,radius));
      transformed.x+=transformed.y*.24*sin(uTime*1.8+site.x+.62*site.y);
      transformed.xz+=wrap/vec2(instanceMatrix[0][0],instanceMatrix[2][2]);
      `,
        )
        .replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\n objectNormal=vec3(.0,1.,.0);',
        );
  };
  const count = 4100;
  const mesh = new T.InstancedMesh(geom, mat, count);
  const matrix = new T.Matrix4(),
    colour = new T.Color();
  for (let i = 0; i < count; i++) {
    const x = rand() * 64,
      z = rand() * 64;
    const size = 0.6 + rand() * 0.86;
    mesh.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(x, -0.025, z));
    mesh.setColorAt(i, colour.setHSL(0.18 + rand() * 0.069, 0.38 + rand() * 0.27, 0.31 + rand() * 0.17));
  }
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
