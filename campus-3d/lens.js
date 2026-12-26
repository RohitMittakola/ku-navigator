import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// Keep colour linear until the final pass. Bloom is extracted before tone mapping,
// so sun glints and lanterns can spill light without lifting the entire image.
export function campusLens(renderer) {
  const gl = renderer.getContext();
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType;
  const samples = gl.getInternalformatParameter(gl.RENDERBUFFER, hdr ? gl.RGBA16F : gl.RGBA8, gl.SAMPLES);
  const sceneTarget = new T.WebGLRenderTarget(1, 1, {
    type,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  sceneTarget.depthTexture.minFilter = sceneTarget.depthTexture.magFilter = T.NearestFilter;
  const ping = new T.WebGLRenderTarget(1, 1, { type, depthBuffer: false });
  const pong = ping.clone();
  const screen = new T.Vector2();
  const quad = new FullScreenQuad();
  const uniforms = {
    source: { value: sceneTarget.texture },
    depth: { value: sceneTarget.depthTexture },
    glow: { value: ping.texture },
    inputImage: { value: null },
    stepUV: { value: new T.Vector2() },
    clip: { value: new T.Vector2() },
    pixel: { value: new T.Vector2() },
    radius: { value: 0 },
    twilight: { value: 0 },
    threshold: { value: hdr ? 1.05 : 0.78 },
  };
  function pass(fragmentShader) {
    return new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'varying vec2 vUv;\n' + fragmentShader,
    });
  }
  const extract = pass(`
    uniform sampler2D source;
    uniform vec2 pixel;
    uniform float threshold;
    vec3 bright(vec2 p) {
      vec3 c = min(texture2D(source,p).rgb, vec3(10.));
      float y = max(max(c.r,c.g),c.b);
      return c * smoothstep(threshold*.65, threshold*1.8,y);
    }
    void main(){
      vec2 d = pixel;
      gl_FragColor = vec4(.25*(bright(vUv+d)+bright(vUv-d)+bright(vUv+vec2(d.x,-d.y))+bright(vUv+vec2(-d.x,d.y))),1.);
    }`);
  const blur = pass(`
    uniform sampler2D inputImage;
    uniform vec2 stepUV;
    void main() {
      vec2 a=stepUV, b=vec2(a.x,-a.y);
      gl_FragColor = .25*(texture2D(inputImage,vUv+a)+texture2D(inputImage,vUv-a)
                        + texture2D(inputImage,vUv+b)+texture2D(inputImage,vUv-b));
    }`);
  const composite = pass(`
    uniform sampler2D source, depth, glow;
    uniform vec2 clip, pixel;
    uniform float radius, twilight;
    float distanceAt(vec2 uv) {
      return clip.x*clip.y / (clip.y - texture2D(depth,uv).r*(clip.y-clip.x));
    }
    // Opposing depth samples cancel the slope of an unoccluded plane.
    float contact(vec2 delta, float z, float scale) {
      vec2 h=(z-vec2(distanceAt(vUv+delta),distanceAt(vUv-delta)))/scale;
      vec2 w=1.-smoothstep(vec2(.7),vec2(2.4),abs(h));
      vec2 k=h*inversesqrt(1.+h*h)*w;
      return max(0., k.x+k.y-.075);
    }
    void main() {
      vec3 c=texture2D(source,vUv).rgb;
      float z=distanceAt(vUv);
      if(z<240.){
        float r=clamp(radius/z,2.,20.);
        vec2 d=r*pixel;
        float scale=.65*r*z/radius;
        float ao=contact(vec2(d.x,0.),z,scale)+contact(vec2(0.,d.y),z,scale)
          +contact(d*.38,z,scale*.54)+contact(vec2(d.x,-d.y)*.38,z,scale*.54);
        c*=1.-min(.36,.16*ao)*(1.-smoothstep(100.,240.,z));
      }
      c+=texture2D(glow,vUv).rgb*mix(.16,.32,twilight);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      c=gl_FragColor.rgb;
      float luma=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(luma),c,1.065);
      c+=vec3(-.003,.002,.009)*(1.-smoothstep(.0,.42,luma));
      c*=mix(vec3(1.),vec3(1.035,1.005,.965),smoothstep(.35,.9,luma));
      vec2 uv=vUv-.5;
      c*=1.-.30*pow(2.*dot(uv,uv),2.);
      gl_FragColor.rgb=max(c,vec3(0.));
      #include <colorspace_fragment>
    }`);
  function run(material, target) {
    quad.material = material;
    renderer.setRenderTarget(target);
    quad.render(renderer);
  }
  return (scene, camera, dusk) => {
    renderer.getDrawingBufferSize(screen);
    const { x: w, y: h } = screen;
    if (sceneTarget.width !== w || sceneTarget.height !== h) {
      sceneTarget.samples =
        w * h < 2400000 && !matchMedia('(pointer:coarse)').matches && samples.includes(4) ? 4 : 0;
      sceneTarget.setSize(w, h);
      ping.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
      pong.setSize(ping.width, ping.height);
      uniforms.pixel.value.set(1 / w, 1 / h);
    }
    uniforms.clip.value.set(camera.near, camera.far);
    uniforms.radius.value = 0.325 * h * camera.projectionMatrix.elements[5];
    uniforms.twilight.value = dusk;
    renderer.setRenderTarget(sceneTarget);
    renderer.render(scene, camera);
    run(extract, ping);
    for (let i = 0; i < 4; i++) {
      uniforms.inputImage.value = (i % 2 ? pong : ping).texture;
      uniforms.stepUV.value.set((0.5 + i) / ping.width, (0.5 + i) / ping.height);
      run(blur, i % 2 ? ping : pong);
    }
    run(composite, null);
  };
}
