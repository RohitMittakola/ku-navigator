import * as T from 'three';
import { simUniforms } from './surfaces.js';

// Tileable surface slopes. Integer wave vectors meet at the tile boundary.
// Bake once so a phone can filter out tiny ripples with ordinary mipmaps.
function waveSlopes() {
  const n = 128;
  const data = new Uint8Array(n * n * 2);
  const cosine = Float32Array.from({ length: n }, (_, i) => Math.cos((i * 2 * Math.PI) / n));
  const waves = [
    [1, 4],
    [-2, 5],
    [3, 7],
    [-1, 9],
    [4, 11],
    [-6, 12],
    [7, 14],
    [-3, 16],
    [11, 19],
    [-9, 21],
    [5, 24],
    [-15, 27],
  ].map(([x, y], i) => {
    const amplitude = 31 / (Math.hypot(x, y) * (1 + i * 0.09));
    return { x, y, phase: i * i * 13, dx: amplitude * x, dy: amplitude * y };
  });
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let dx = 128,
        dy = 128;
      for (const wave of waves) {
        const c = cosine[(wave.x * x + wave.y * y + wave.phase) & (n - 1)];
        dx += c * wave.dx;
        dy += c * wave.dy;
      }
      const index = (x + n * y) * 2;
      data[index] = Math.min(255, Math.max(0, dx));
      data[index + 1] = Math.min(255, Math.max(0, dy));
    }
  }
  const texture = new T.DataTexture(data, n, n, T.RGFormat);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function canalWater(noise) {
  const waves = waveSlopes();
  const water = new T.MeshStandardMaterial({
    color: '#236565',
    roughness: 0.2,
    map: noise,
  });
  water.onBeforeCompile = (shader) => {
    for (const name of ['uTime', 'uSun', 'uSunset', 'uDusk', 'uHaze', 'uZenith'])
      shader.uniforms[name] = simUniforms[name];
    shader.uniforms.waveSlope = { value: waves };
    shader.vertexShader =
      'attribute vec2 flow; varying vec2 vCurrent;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCurrent = flow;');
    shader.fragmentShader =
      `uniform float uTime, uSunset, uDusk;
       uniform vec3 uSun, uHaze, uZenith;
       uniform sampler2D waveSlope;
       varying vec2 vCurrent;
       ` +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
          // Signed distance across the channel and distance downstream, in metres.
          vec2 channel = vMapUv;
          vec2 downstream = normalize(vCurrent);
          vec2 across = vec2(downstream.y, -downstream.x);
          vec2 currentUV = channel - vec2(0., uTime * .38);
          vec3 flowNoise = texture2D(map, currentUV * vec2(.062, .025)).rgb;
          vec2 swell = texture2D(waveSlope, currentUV * .081).rg - .5;
          vec2 rippleUV = channel.yx * vec2(.153, .208) + vec2(-.031, .048) * uTime;
          vec2 ripple = texture2D(waveSlope, rippleUV + .041 * flowNoise.rg).gr - .5;
          vec2 slope = .38 * swell + .29 * ripple;
          float edgeDistance = 12.8 - abs(channel.x);
          float shoal = 1. - smoothstep(.3, 4., edgeDistance + flowNoise.r - .5);
          vec3 gravel = texture2D(map, channel * .28 + slope * .09).rgb;
          vec3 shallows = vec3(.158, .187, .102) * (.58 + .56 * gravel.r + .27 * gravel.b);
          diffuseColor.rgb *= .78 + .45 * flowNoise.r;
          diffuseColor.rgb = mix(diffuseColor.rgb, shallows, shoal);
          // Short, broken crests ride the current where it grazes the stone banks.
          float surf = abs(edgeDistance - .62 - .54 * flowNoise.g - .53 * swell.y);
          float foam = (1. - smoothstep(.03, .22, surf)) * smoothstep(.43, .72, flowNoise.r);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .73, .66), foam * .65);
          `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
          vec2 tilt = (across * slope.x + downstream * slope.y) * (1. - .3 * shoal);
          vec3 surfaceNormal = normalize(vec3(tilt.x, 1., tilt.y));
          normal = mat3(viewMatrix) * surfaceNormal;
          `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
          // Reflect the campus sky and a soft tree line without another scene pass.
          vec3 eye = transformDirectionByInverseViewMatrix(vViewPosition, viewMatrix);
          vec3 reflection = reflect(-eye, surfaceNormal);
          float elevation = max(0., reflection.y);
          vec3 sky = mix(uHaze, uZenith, smoothstep(.0, .68, elevation));
          vec2 cloudUV = reflection.xz / (.2 + elevation) * .018 + vec2(.00032, .00014) * uTime;
          float cloud = smoothstep(.52, .76, texture2D(map, cloudUV).r);
          vec3 cloudColor = mix(vec3(.9, .93, .97), vec3(1., .65, .37), uSunset);
          sky = mix(sky, mix(cloudColor, uHaze, uDusk), cloud * .76);
          float glow = pow(max(0., dot(reflection, uSun)), 18.);
          sky += mix(vec3(.32, .24, .14), vec3(1., .42, .08), uSunset) * glow * (1. - uDusk);
          float bank = .035 + flowNoise.r * .072 + shoal * .45;
          vec3 foliage = vec3(.07, .126, .058) * (.63 + .65 * gravel.r);
          sky = mix(foliage * (1. - .87 * uDusk), sky, smoothstep(bank - .08, bank + .08, elevation));
          float grazing = 1. - clamp(dot(eye, surfaceNormal), 0., 1.);
          float fresnel = .024 + .90 * pow(grazing, 5.);
          outgoingLight = mix(outgoingLight, sky, fresnel * (1. - .65 * foam));
          #include <opaque_fragment>
          `,
        );
  };
  water.addEventListener('dispose', () => waves.dispose());
  return water;
}
