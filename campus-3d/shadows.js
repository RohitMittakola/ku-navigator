// Students move every frame. Project their silhouettes onto paths separately
// so walking doesn't require regenerating the entire campus shadow map.
import * as T from 'three';
import { animateClothes } from './life.js';

const uniforms = {
  silhouette: { value: null },
  lightMatrix: { value: new T.Matrix4() },
  strength: { value: 0 },
};
export function receiveFootShadows(shader) {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader =
    'uniform mat4 lightMatrix; varying vec2 footprint;\n' +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      `
      #include <project_vertex>
      footprint = .5+.5*(lightMatrix*modelMatrix*vec4(transformed,1.)).xy;
    `,
    );
  shader.fragmentShader =
    'uniform float strength; uniform sampler2D silhouette; varying vec2 footprint;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec2 extent=abs(footprint-.5);
      float footFade=1.-smoothstep(.39,.5,max(extent.x,extent.y));
      if(strength*footFade>0.) {
        float s=texture2D(silhouette,footprint).r;
        outgoingLight *= 1.-s*footFade*strength;
      }
      #include <opaque_fragment>
    `,
    );
}

export function walkerShadows(renderer, scene) {
  const target = new T.WebGLRenderTarget(768, 768, { depthBuffer: false });
  uniforms.silhouette.value = target.texture;
  const camera = new T.OrthographicCamera(-21, 21, 21, -21, 0.1, 150);
  camera.layers.set(2);
  const black = new T.Color(0);
  const focus = new T.Vector3();
  const silhouette = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      #include <common>
      void main() {
        #ifdef USE_INSTANCING
          #include <beginnormal_vertex>
          #include <begin_vertex>
        #else
          vec3 transformed=position;
        #endif
        #include <project_vertex>
      }`,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  });
  silhouette.onBeforeCompile = animateClothes;
  return (active, sun, on) => {
    uniforms.strength.value = on ? 0.49 : 0;
    if (!on) return;
    active.getWorldDirection(focus);
    focus.multiplyScalar(8).add(active.position);
    focus.y = 0;
    camera.position.copy(focus).addScaledVector(sun, 65);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    uniforms.lightMatrix.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const background = scene.background,
      update = renderer.shadowMap.needsUpdate;
    scene.overrideMaterial = silhouette;
    scene.background = black;
    renderer.shadowMap.needsUpdate = false;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    scene.background = background;
    scene.overrideMaterial = null;
    renderer.shadowMap.needsUpdate = update;
  };
}
