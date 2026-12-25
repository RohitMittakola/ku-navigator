import * as T from 'three';

export const simUniforms = { uTime: { value: 0 } };

// A leaf cluster is drawn once, then shared by every tree. Cutouts leave real
// gaps between branches and cast the same silhouette onto the road below.
export function canopy(rand) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 384;
  const c = canvas.getContext('2d');
  for (let n = 0; n < 94; n++) {
    const a = rand() * Math.PI * 2,
      r = 145 * Math.sqrt(rand()),
      x = 192 + Math.cos(a) * r,
      y = 192 + Math.sin(a) * r;
    const tone = 0.87 - y / 640 + rand() * 0.23;
    for (let i = 0; i < 98; i++) {
      const b = rand() * 6.28,
        l = Math.sqrt(rand()) * (22 + rand() * 30),
        v = Math.min(255, Math.round(tone * (120 + rand() * 135)));
      c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      c.beginPath();
      c.ellipse(x + l * Math.sin(b), y + l * Math.cos(b), 2 + rand() * 5, 1 + rand() * 3, b, 0, 6.29);
      c.fill();
    }
  }
  const map = new T.CanvasTexture(canvas);
  const foliage = new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.49,
    shadowSide: T.DoubleSide,
  });
  // Gentle GPU breeze sway and upward-biased normals to blend intersecting leaf clusters.
  foliage.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = simUniforms.uTime;
    shader.vertexShader =
      'uniform float uTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      float phase = instanceMatrix[3].x * 0.17 + instanceMatrix[3].z * 0.13;
      float sway = (0.5 + position.y) * 0.055;
      transformed.x += sin(uTime * 1.35 + phase) * sway;
      transformed.z += cos(uTime * 1.1 + phase * 1.3) * sway * 0.7;
    #endif
   `,
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `
    #include <normal_fragment_begin>
    normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.)+.22*normal);
   `,
    );
  };
  return foliage;
}

// Shared world-space noise keeps plaster, bark, stone and glass from stretching
// with the size or orientation of the individual instanced boxes.
export function finish(material, grain, rock = false) {
  material.customProgramCacheKey = () => (rock ? 'granite-pbr' : 'render-pbr');
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain };
    shader.vertexShader =
      'varying vec3 vSite;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
   #ifdef USE_INSTANCING
     vSite = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
   #else
     vSite = (modelMatrix * vec4(transformed,1.)).xyz;
   #endif
   #include <project_vertex>`,
      );
    shader.fragmentShader =
      'uniform sampler2D grain; varying vec3 vSite;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   vec2 coord=vec2(vSite.x+.49*vSite.z,vSite.y+.18*vSite.z);
   float grit=texture2D(grain,coord*.27).r-.5;
   float wear=texture2D(grain,coord*.009).r-.5;
   float streak=texture2D(grain,coord*vec2(.036,.003)).r-.5;
   float grade=smoothstep(0.,1.95,vSite.y);
   diffuseColor.rgb*=mix(.66,1.,grade)*(1.+grit*${rock ? '.44' : '.16'}+wear*${rock ? '.48' : '.09'}+streak*.065);
   ${rock ? 'diffuseColor.rgb*=.92+.16*sin(vSite.y*3.4+wear*2.+vSite.x*.73+vSite.z*.15);' : ''}
  `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
   #include <roughnessmap_fragment>
   vec2 rCoord=vec2(vSite.x+.49*vSite.z,vSite.y+.18*vSite.z);
   float rGrit=texture2D(grain,rCoord*.27).r-.5;
   float rWear=texture2D(grain,rCoord*.009).r-.5;
   roughnessFactor=clamp(roughnessFactor+rGrit*${rock ? '.16' : '.14'}-rWear*.08,0.42,0.98);
  `,
        );
  };
}

// Reflection colour changes with eye height and angle. A broken tree line
// transitions into pale sky instead of a solid blue window.
export function glazing(grain) {
  const glass = new T.MeshPhysicalMaterial({
    color: '#1b2d37',
    roughness: 0.08,
    metalness: 0.14,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    reflectivity: 0.95,
  });
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain };
    shader.fragmentShader =
      'uniform sampler2D grain;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 look=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
    vec2 q=look.xz*.029;
    float leaves=texture2D(grain,q).r*.45+texture2D(grain,q*4.).r*.32+texture2D(grain,q*12.).r*.23;
    float line=smoothstep(.1,.148,look.y+.23*(leaves-.5));
    float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    vec3 sky=mix(vec3(.035,.075,.045)*(.4+leaves),vec3(.38,.58,.78),line);
    outgoingLight=outgoingLight*.75+sky*(.22+.44*fresnel);
    #include <opaque_fragment>
  `,
      );
  };
  return glass;
}

// Joined strips preserve metre-wide shoulders and centimetre-wide paint without
// allocating an aerial texture at street resolution. Junctions share one surface.
export function asphalt(scene, roads, grain, box) {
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
    map: grain,
    color: '#5a5c5e',
    roughness: 0.88,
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
    float wear=texture2D(map,vMapUv*vec2(.23,.12)).r;
    float grain=texture2D(map,vMapUv*vec2(2.6,3.8)).r;
    float tire=2. - smoothstep(.02,.13,abs(edge-.66)) - smoothstep(.02,.12,abs(edge-.26));
    diffuseColor.rgb*=.74+.48*grain+.22*(wear-.5)-.08*tire;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.294,.204),smoothstep(.87,1.03,edge+.065*wear)*.57);
  `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `
    #include <roughnessmap_fragment>
    float rEdge=abs(vMapUv.x-.5)*2.;
    float rGrain=texture2D(map,vMapUv*vec2(2.6,3.8)).r;
    float rTire=2. - smoothstep(.02,.13,abs(rEdge-.66)) - smoothstep(.02,.12,abs(rEdge-.26));
    roughnessFactor=clamp(roughnessFactor-.1*rTire+.1*(rGrain-.5),0.56,0.97);
  `,
      );
  };
  const mesh = new T.Mesh(geometry, mat);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

export function skyLight(material, grain) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.field = { value: grain };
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
     vec2 drift=vec2(uTime*0.00028, uTime*0.00012);
     vec2 c=dir.xz/(.18+max(.0,dir.y))*.009 + drift;
     float cloud=texture2D(field,c).r*.5+texture2D(field,c*2.43 - drift*.6).r*.27+texture2D(field,c*5.77).r*.15+texture2D(field,c*13.8).r*.08;
     float sunDot=max(.0,dot(dir,normalize(vec3(-.96,1.,.46))));
     float glow=pow(sunDot,12.);
     float disc=smoothstep(.9975,.9995,sunDot);
     float cloudMask=smoothstep(.505,.77,cloud)*.78*smoothstep(.01,.23,dir.y);
     vec3 cloudCol=mix(vec3(.88,.91,.96),vec3(1.,.98,.94),pow(sunDot,2.));
     diffuseColor.rgb=mix(diffuseColor.rgb,cloudCol,cloudMask);
     diffuseColor.rgb+=vec3(.34,.25,.14)*glow + vec3(.95,.88,.72)*disc;
   `,
      );
  };
}
