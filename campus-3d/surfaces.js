import * as T from 'three';

export const simUniforms = { uTime: { value: 0 } };

// Use a separate seed for surface detail so changing it never moves a campus tree.
export function roadsidePlanting() {
  let seed = 2026;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const trunk = new T.CylinderGeometry(0.36, 0.48, 1, 8, 2, true);
  const p = trunk.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      t = p.getY(i) + 0.5;
    const root = Math.max(0, 1 - t * 3);
    const radial =
      1 + root * (0.13 + 0.16 * Math.sin(5 * Math.atan2(x, z))) + 0.04 * Math.sin(14 * x + 8 * z);
    p.setXYZ(i, x * radial + 0.12 * t * t, t * t - 0.5, z * radial);
  }
  trunk.computeVertexNormals();
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 512;
  const c = canvas.getContext('2d');
  c.fillStyle = '#efe9df';
  c.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 2000; i++) {
    const x = rand() * 192,
      y = rand() * 620 - 108,
      len = 5 + rand() ** 3 * 123;
    c.strokeStyle = i % 4 ? '#432d2442' : '#fffff7ad';
    c.lineWidth = 0.6 + rand() * 1.9;
    c.beginPath();
    for (let j = 0; j < 8; j++) {
      const v = y + (j * len) / 7;
      c.lineTo(x + Math.sin(v * 0.053 + x * 0.27) * 2.4 + rand(), v);
    }
    c.stroke();
  }
  const bark = new T.MeshLambertMaterial({ map: new T.CanvasTexture(canvas) });
  // A few clumps of grass emerge from the dirt around each roadside trunk.
  const triangles = [],
    colors = [];
  for (let i = 0; i < 7; i++) {
    const theta = i * 2.4,
      r = 0.41 + rand() * 1.2;
    const cx = Math.cos(theta) * r,
      cz = Math.sin(theta) * r;
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4,
        x = Math.cos(a),
        z = Math.sin(a);
      const h = 0.09 + 0.26 * rand(),
        reach = 0.13 + rand() * 0.27;
      const u = cx + x * 0.09,
        v = cz + z * 0.09;
      triangles.push(
        u - z * 0.03,
        0,
        v + x * 0.03,
        u + z * 0.03,
        0,
        v - x * 0.03,
        cx + x * reach,
        h,
        cz + z * reach,
      );
      colors.push(0.22, 0.3, 0.16, 0.44, 0.43, 0.3, 1.3, 1.16, 0.94);
    }
  }
  const sedge = new T.BufferGeometry();
  sedge.setAttribute('position', new T.Float32BufferAttribute(triangles, 3));
  sedge.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  sedge.computeVertexNormals();
  const grass = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  return { trunk, sedge, bark, grass };
}

// Tileable 3-channel procedural noise: R = smooth fBm, G = wave/ridge noise, B = fine mineral grit.
export function makeNoise(rand) {
  const size = 256;
  const grid = (res) => {
    const g = new Float32Array(res * res);
    for (let i = 0; i < g.length; i++) g[i] = rand();
    return g;
  };
  const sample = (g, res, u, v) => {
    const x = u * res,
      y = v * res;
    const x0 = Math.floor(x) % res,
      y0 = Math.floor(y) % res;
    const x1 = (x0 + 1) % res,
      y1 = (y0 + 1) % res;
    const fx = x - Math.floor(x),
      fy = y - Math.floor(y);
    const sx = fx * fx * (3 - 2 * fx),
      sy = fy * fy * (3 - 2 * fy);
    const a = g[y0 * res + x0],
      b = g[y0 * res + x1];
    const c = g[y1 * res + x0],
      d = g[y1 * res + x1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  const g8 = grid(8),
    g16 = grid(16),
    g32 = grid(32),
    g64 = grid(64);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = sample(g8, 8, u, v);
      const n2 = sample(g16, 16, u, v);
      const n3 = sample(g32, 32, u, v);
      const n4 = sample(g64, 64, u, v);
      const fbm = n1 * 0.45 + n2 * 0.28 + n3 * 0.17 + n4 * 0.1;
      const ridge = 1 - Math.abs(n2 * 2 - 1) * 0.65 - Math.abs(n3 * 2 - 1) * 0.35;
      const grit = n4 * 0.55 + rand() * 0.45;
      const idx = (y * size + x) * 4;
      data[idx] = Math.round(fbm * 255);
      data[idx + 1] = Math.round(Math.max(0, Math.min(1, ridge)) * 255);
      data[idx + 2] = Math.round(grit * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

// A leaf cluster is drawn once, then shared by every tree. Inner AO and crisp leaf
// silhouettes give volumetric depth without extra triangles.
export function canopy(rand) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 384;
  const c = canvas.getContext('2d');
  for (let n = 0; n < 126; n++) {
    const a = rand() * Math.PI * 2,
      radFrac = Math.sqrt(rand()),
      r = 148 * radFrac,
      x = 192 + Math.cos(a) * r,
      y = 192 + Math.sin(a) * r;
    const coreAo = 0.53 + 0.47 * radFrac;
    const tone = (1.03 - y / 560 + rand() * 0.2) * coreAo;
    for (let i = 0; i < 84; i++) {
      const b = rand() * 6.28,
        l = Math.sqrt(rand()) * (20 + rand() * 26),
        v = Math.min(255, Math.round(tone * (120 + rand() * 135)));
      const lit = 1 - Math.cos(b) * 0.17;
      c.fillStyle = 'rgb(' + Math.floor(v * lit) + ',' + v + ',' + Math.floor(v * (1.85 - lit)) + ')';
      c.beginPath();
      c.ellipse(x + l * Math.sin(b), y + l * Math.cos(b), 1.8 + rand() * 3.8, 4.2 + rand() * 5.2, b, 0, 6.29);
      c.fill();
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.anisotropy = 4;
  const foliage = new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.48,
    shadowSide: T.DoubleSide,
  });
  // Gentle GPU breeze sway, volumetric vertical canopy AO, and warm sun backlighting.
  foliage.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = simUniforms.uTime;
    shader.vertexShader =
      'uniform float uTime; varying float vLeafHeight;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    vLeafHeight = clamp(position.y + 0.5, 0.0, 1.0);
    #ifdef USE_INSTANCING
      float phase = instanceMatrix[3].x * 0.17 + instanceMatrix[3].z * 0.13;
      float sway = (0.5 + position.y) * 0.05;
      transformed.x += sin(uTime * 1.35 + phase) * sway;
      transformed.z += cos(uTime * 1.1 + phase * 1.3) * sway * 0.7;
    #endif
   `,
      );
    shader.fragmentShader =
      'varying float vLeafHeight;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
    #include <color_fragment>
    diffuseColor.rgb *= mix(0.62, 1.10, vLeafHeight);
   `,
        )
        .replace(
          '#include <normal_fragment_begin>',
          `
    #include <normal_fragment_begin>
    normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.)+.28*normal);
   `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    vec3 sunV = normalize(mat3(viewMatrix) * vec3(-0.96, 1.0, 0.46));
    float sss = pow(max(0.0, dot(normalize(-vViewPosition), -sunV)), 3.0);
    outgoingLight += diffuseColor.rgb * vec3(0.36, 0.44, 0.14) * sss;
    #include <opaque_fragment>
   `,
        );
  };
  return foliage;
}

// Shared world-space noise keeps plaster, bark, stone and granite realistic at any scale.
export function finish(material, noiseTex, rock = false) {
  material.customProgramCacheKey = () => (rock ? 'granite-pbr2' : 'render-pbr2');
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: noiseTex };
    shader.vertexShader =
      'varying vec3 vSite; varying vec3 vWorldN;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
   #ifdef USE_INSTANCING
     vSite = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
     vWorldN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
   #else
     vSite = (modelMatrix * vec4(transformed,1.)).xyz;
     vWorldN = normalize(mat3(modelMatrix) * objectNormal);
   #endif
   #include <project_vertex>`,
      );
    shader.fragmentShader =
      'uniform sampler2D grain; varying vec3 vSite; varying vec3 vWorldN;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   vec2 coord=vec2(vSite.x+.49*vSite.z,vSite.y+.18*vSite.z);
   vec3 nA=texture2D(grain,coord*${rock ? '.16' : '.21'}).rgb-.5;
   vec3 nB=texture2D(grain,coord*${rock ? '.035' : '.022'}).rgb-.5;
   float streak=texture2D(grain,coord*vec2(.045,.006)).r-.5;
   float grade=smoothstep(0.,1.7,vSite.y);
   float roofMask=smoothstep(0.68,0.95,vWorldN.y);
   diffuseColor.rgb*=mix(.66,1.,grade)*(1.+nA.r*${rock ? '.26' : '.095'}+nB.r*${rock ? '.32' : '.09'}+streak*.06);
   ${
     rock
       ? 'float fissure=smoothstep(0.18,0.48,abs(nA.g)); diffuseColor.rgb*=0.72+0.34*fissure; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.38,0.43,0.22),smoothstep(0.55,0.9,vWorldN.y)*smoothstep(0.05,0.35,nB.r)*0.34);'
       : 'diffuseColor.rgb*=mix(1.0, 0.90 + 0.12 * nB.r, roofMask);'
   }
  `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
   #include <roughnessmap_fragment>
   vec2 rCoord=vec2(vSite.x+.49*vSite.z,vSite.y+.18*vSite.z);
   vec3 rN=texture2D(grain,rCoord*${rock ? '.16' : '.21'}).rgb-.5;
   roughnessFactor=clamp(roughnessFactor+rN.b*${rock ? '.14' : '.12'}-rN.r*.07,0.45,0.98);
  `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
   #include <normal_fragment_maps>
   vec2 bCoord=vec2(vSite.x+.49*vSite.z,vSite.y+.18*vSite.z)*${rock ? '.22' : '.38'};
   float b0=texture2D(grain,bCoord).r;
   float bx=texture2D(grain,bCoord+vec2(.025,0.)).r;
   float by=texture2D(grain,bCoord+vec2(0.,.025)).r;
   vec3 wBump=vec3(b0-bx, b0-by, (b0-bx)*.5)*${rock ? '1.35' : '.42'};
   normal=normalize(normal + mat3(viewMatrix)*wBump);
  `,
        );
  };
}

// Architectural tinted glazing with subtle per-pane wobble, sky gradient, tree line & sun glint.
export function glazing(noiseTex) {
  const glass = new T.MeshPhysicalMaterial({
    color: '#0e1d26',
    roughness: 0.05,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.045,
    reflectivity: 0.98,
  });
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: noiseTex };
    shader.vertexShader =
      'varying vec3 vGlassPos;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
   #ifdef USE_INSTANCING
     vGlassPos = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
   #else
     vGlassPos = (modelMatrix * vec4(transformed,1.)).xyz;
   #endif
   #include <project_vertex>`,
      );
    shader.fragmentShader =
      'uniform sampler2D grain; varying vec3 vGlassPos;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 paneJitter=(texture2D(grain,floor(vGlassPos.xy*.85)*.17).rgb-.5)*.025;
    vec3 nG=normalize(normal + mat3(viewMatrix)*paneJitter);
    vec3 look=normalize(reflect(-normalize(vViewPosition),nG)*mat3(viewMatrix));
    vec2 q=look.xz*.038;
    float leaves=texture2D(grain,q).r*.6+texture2D(grain,q*3.5).r*.4;
    float line=smoothstep(.08,.15,look.y+.24*(leaves-.5));
    float fresnel=pow(1.-abs(dot(nG,normalize(vViewPosition))),2.6);
    float sunSpec=pow(max(0.,dot(look,normalize(vec3(-.96,1.,.46)))),42.);
    vec3 reflSky=mix(vec3(.28,.49,.70),vec3(.12,.27,.48),clamp(look.y*1.2,0.,1.));
    vec3 refl=mix(vec3(.025,.058,.035)*(.45+leaves),reflSky,line);
    outgoingLight=outgoingLight*.68+refl*(.22+.58*fresnel)+vec3(.9,.84,.72)*sunSpec*.55;
    #include <opaque_fragment>
  `,
      );
  };
  return glass;
}

// Joined strips preserve metre-wide shoulders and centimetre-wide paint without
// allocating an aerial texture at street resolution. Junctions share one surface.
export function asphalt(scene, roads, noiseTex, box) {
  const positions = [],
    uv = [],
    indices = [];
  for (const { p, w } of roads) {
    if (w <= 3) continue;
    let length = 0;
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i],
        len = Math.hypot(u - x, v - z);
      if (len < 0.02) continue;
      const a = Math.atan2(u - x, v - z),
        dx = Math.cos(a),
        dz = -Math.sin(a);
      const base = positions.length / 3;
      for (const end of [0, 1])
        for (const s of [-1, 1]) {
          const extra = (end ? 1 : -1) * Math.min(0.72, len * 0.2);
          positions.push(
            (end ? u : x) + dx * s * w * 0.5 - dz * extra,
            0.023,
            (end ? v : z) + dz * s * w * 0.5 + dx * extra,
          );
          uv.push(s * 0.5 + 0.5, (length + len * end + extra) / 8);
        }
      indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
      if (w >= 7 && len > 15) {
        for (let l = 6; l < len - 5; l += 8)
          box(x - dz * l, 0.035, z + dx * l, 0.106, 0.014, 2.7, '#e3dcc0', a);
        // Alternating kerbstones on the central avenue, with gaps at intersections.
        if (z < -140 && z > -326 && Math.abs(x) < 510 && Math.abs(dx) < 0.5) {
          for (let l = 4; l < len - 4; l += 1.45)
            for (const s of [-1, 1]) {
              const offset = s * (w / 2 + 0.64);
              box(
                x - dz * l + dx * offset,
                0.097,
                z + dx * l + dz * offset,
                0.23,
                0.19,
                1.44,
                Math.round(l / 1.45) % 2 ? '#e9e5d8' : '#424342',
                a,
              );
            }
        }
      }
      length += len;
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({
    map: noiseTex,
    color: '#5f6266',
    roughness: 0.87,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -0.4,
    polygonOffsetUnits: -1,
  });
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
    float edge=abs(vMapUv.x-.5)*2.;
    vec3 weather=texture2D(map,vMapUv*vec2(.24,.14)).rgb-.5;
    vec3 asphaltStone=texture2D(map,vMapUv*vec2(2.6,3.8)).rgb-.5;
    float agg=texture2D(map,vMapUv*vec2(6.8,8.0)).b;
    float lane=edge+.026*weather.x+.013*asphaltStone.r;
    float tire=2. - smoothstep(.02,.15,abs(lane-.66)) - smoothstep(.01,.11,abs(lane-.26));
    float shoulder=smoothstep(.87,1.05,edge+.17*weather.x+.09*asphaltStone.g);
    float grains=smoothstep(.64,.93,agg);
    diffuseColor.rgb*=.92+.5*asphaltStone.b+.44*weather.x+.3*(agg-.5)-.095*tire;
    diffuseColor.rgb+=vec3(.035,.033,.027)*grains;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.248,.153)*(.66+.6*agg),shoulder*.83);
  `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor-.11*tire+.14*asphaltStone.b+.06*shoulder,0.56,0.97);
  `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
    #include <normal_fragment_maps>
    normal=normalize(normal+mat3(viewMatrix)*vec3(asphaltStone.g,0.,agg-.5)*.18);
  `,
      );
  };
  const mesh = new T.Mesh(geometry, mat);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

export function skyLight(material, noiseTex) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.field = { value: noiseTex };
    shader.uniforms.uTime = simUniforms.uTime;
    shader.vertexShader =
      'varying vec3 vSky;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSky=position;');
    shader.fragmentShader =
      'varying vec3 vSky; uniform sampler2D field; uniform float uTime;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
     #include <color_fragment>
     vec3 dir=normalize(vSky);
     vec2 drift=vec2(uTime*0.00032, uTime*0.00014);
     vec2 c=dir.xz/(.2+max(.0,dir.y))*.018 + drift;
     float c1=texture2D(field,c).r;
     float c2=texture2D(field,c*2.3 - drift*.5).r;
     float c3=texture2D(field,c*5.2).r;
     float cloud=c1*.55+c2*.30+c3*.15;
     float sunDot=max(.0,dot(dir,normalize(vec3(-.96,1.,.46))));
     float glow=pow(sunDot,10.);
     float disc=smoothstep(.9972,.9994,sunDot);
     float horizonWarm=pow(1.-clamp(abs(dir.y),0.,1.),4.);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.91,.87),horizonWarm*.38);
     float cloudMask=smoothstep(.52,.76,cloud)*.82*smoothstep(.02,.25,dir.y);
     vec3 cloudCol=mix(vec3(.82,.86,.92),vec3(1.,.98,.94),smoothstep(.45,.75,c1)+pow(sunDot,3.)*.35);
     diffuseColor.rgb=mix(diffuseColor.rgb,cloudCol,cloudMask);
     diffuseColor.rgb+=vec3(.32,.24,.14)*glow + vec3(1.,.92,.76)*disc;
   `,
      );
  };
}
