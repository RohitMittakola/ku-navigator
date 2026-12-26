import { walkerShadows } from './shadows.js';
import { makeLife } from './life.js';
import { campusLens } from './lens.js';
import { community } from './social.js';
import { makeGps } from './gps.js';
import { viewpoints } from './interiors.js';
import { skyLight, simUniforms } from './surfaces.js';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeCollision, makeTravel, nearest } from './travel.js';
import { places } from './places.js';
import { makeCampus } from './model.js';

const $ = (s) => document.querySelector(s);
const icons = {
  day: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  evening: 'M3 18h18M6 21h12M2 14h2m16 0h2M12 4v2M5 7l1.5 1.5m11 0L19 7M7 14a5 5 0 0 1 10 0',
  dusk: 'M20 15A9 9 0 1 1 9 3a9 9 0 0 0 11 12ZM17 3v6m-3-3h6',
  gps: 'M12 1v4m0 14v4M1 12h4m14 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  walk: 'M14 5a1.6 1.6 0 1 1 0-3.2A1.6 1.6 0 1 1 14 5ZM6 13l1-4 5-2 4 5 4 1M12 7l-2 7 5 3 1 5M10 14l-2 5-4 2',
  orbit: 'M20 7c5 3-1 8-8 9S0 15 2 11l3-3M5 4v4H1M17 18a7 7 0 1 1 1-11M9 19a7 7 0 0 0 8-1',
  fly: 'M3 10 21 3l-7 18-3-8-8-3ZM11 13l10-10',
  up: 'm6 15 6-6 6 6',
  down: 'm6 9 6 6 6-6',
  reset: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  cube: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
  fast: 'm4 6 6 6-6 6m9-12 6 6-6 6',
  search: 'M19 19l-4-4 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  close: 'M6 6l12 12M18 6 6 18',
  left: 'M8 4 3 9l5 5M4 9h9a6 6 0 0 1 0 12',
  right: 'M16 4l5 5-5 5M20 9h-9a6 6 0 0 0 0 12',
  back: 'm15 6-6 6 6 6',
  forward: 'm9 6 6 6-6 6',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5M12 7.6v.2',
  fit: 'M9 3H3v6M15 3h6v6M3 15v6h6M15 21h6v-6M9 9h6v6H9z',
  map: 'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  school: 'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
  hall: 'M2 8l10-5 10 5H2ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
  cup: 'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
  bed: 'M3 5v15m18 0v-7H3m2-3h3m3 3V8h6q4 0 4 5',
  sport: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM5 6q10 5 14 12M6 19q3-8 12-14',
  gate: 'M2 5h20M4 9h16M6 9v11m3-11v11m6-11v11m3-11v11M4 20h6m4 0h6',
  eye: 'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
};
const icon = (name, size = 20) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  icons[name] +
  '"/></svg>';
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const categories = {
  Library: ['book', '#126750', '#d9efda'],
  Landmark: ['hall', '#96421f', '#ffe1c8'],
  Academic: ['school', '#315d9d', '#e0ecff'],
  Sports: ['sport', '#8a4b98', '#f2e0f8'],
  Entrance: ['gate', '#935024', '#ffeacb'],
  Food: ['cup', '#a94a28', '#ffe1c5'],
  Residence: ['bed', '#775299', '#ece3f7'],
  Services: ['hall', '#17667a', '#d9edf3'],
};
function decorate(el, p) {
  const [type, color, tint] = categories[p.category] || ['cube', '#4e6356', '#e4ebe1'];
  el.style.setProperty('--color', color);
  el.style.setProperty('--tint', tint);
  return type;
}
const photos = {
  library: 'PHOTO(library)',
  auditorium: 'PHOTO(auditorium)',
  cs: 'PHOTO(cs)',
  gate1: 'PHOTO(gate1)',
  pharmacy: 'PHOTO(pharmacy)',
  botany: 'PHOTO(botany)',
  uccbm: 'PHOTO(uccbm)',
  engineering: 'PHOTO(engineering)',
  vsoffice: 'PHOTO(vsoffice)',
  exam: 'PHOTO(exam)',
  guesthouse: 'PHOTO(guesthouse)',
  health: 'PHOTO(health)',
  pothana: 'PHOTO(pothana)',
  padmakshi: 'PHOTO(padmakshi)',
  sdlce: 'PHOTO(sdlce)',
  '2ndgate': 'PHOTO(2ndgate)',
};
let view = 'orbit',
  solo = false;
let selected = places[0],
  closeup = false,
  flat = false,
  filter = 'All';
function showDialog(title, body) {
  stopMotion();
  travel.stop();
  $('#caption').textContent = title;
  $('#notes').innerHTML = body;
  $('dialog').showModal();
}
$('#brand').onclick = $('#info').onclick = () =>
  showDialog(
    'KU Navigator',
    '<p>Explore Kakatiya University in Hanamkonda, Telangana. Select a label, tap an unnamed building or search for a place. Use the arrows on the place card to visit the next landmark.</p><p>In Orbit, drag to rotate or tilt. Pinch or scroll to zoom. Isolate hides surrounding objects. Switch to Map to pan or see the plan.</p><p>In Walk and Fly, drag to look around. Use WASD, arrow keys or the on-screen stick to move. Hold Shift to speed up. Tap open ground to walk straight there. A wall stops you. In Walk, Q and E turn you left and right. In Fly, E raises the camera and Q lowers it. Choose a place to start there. In Walk, choose Direction beside a search result to keep walking from your current spot. The arrow points straight at the destination. Tap it to turn. It does not plan a route around walls. Use the sun button to cycle through daylight, golden hour and dusk. Use Join friends to explore together with demo1 and demo2 or request access. Send your code to Rohit and return in this browser after approval. With a student, use W/S to move, A/D to steer, and Space or Jump to jump. Drag the scene or Look to glance around. Release to face forward. Use the POV control to switch camera. Use Friends to meet up, visit hangouts or join voice muted. You can walk freely without a schedule. Enter opens walkable interpretations of Central Library and Informatics. You can visit the reading room, classroom and computer lab from their halls. Enter also takes you inside the auditorium, Phule Hostel, Babu Jagjeevan Ram Hostel or Common Mess. Use the same button to cycle through interior viewpoints. Reset returns you to the entrance.</p><em>GPS uses your device location only while GPS mode is open. The blue dot shows your fix and the circle shows its accuracy. Choose a destination to follow the blue line to a nearby road. The flag marks the building. Tap Recenter to follow your location again after panning. Stop GPS ends tracking. KU Navigator calculates routes on this device without saving or sending your location. Building positions and access roads are estimates. Check campus signs and use permitted paths.</em><p>Roads, site outline and building data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL). References include KU Navigator photos and Google Maps satellite and place views. Estimated details are described on the place cards.</p>',
  );
$('#close').onclick = () => $('dialog').close();
$('#details').onclick = $('#photo').onclick = () => {
  const p = selected;
  showDialog(
    p.name,
    (p.image ? '<img alt="' + p.name + ' reference" src="' + photos[p.image] + '">' : '') +
      '<p><b>' +
      p.confidence +
      '</b></p><p>' +
      p.note +
      '</p><em>' +
      (p.reference
        ? 'Approximate location from satellite view'
        : p.approx
          ? 'Approximate position'
          : 'Based on OpenStreetMap location') +
      ' · Estimated scale and landscaping</em>' +
      (p.mapsName
        ? '<p><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' +
          encodeURIComponent(p.mapsName + ', Kakatiya University, Hanamkonda') +
          '">Check the named place on Google Maps ↗</a></p>'
        : ''),
  );
};
function card() {
  const p = selected;
  $('#card').hidden = !p;
  if (!p) return;
  $('#visit').textContent = 'Enter';
  const detailed = !!hallFor(p.id);
  $('#inside').hidden = !viewpoints[p.id] && !detailed;
  $('#visit').hidden = !viewpoints[p.id] && (!detailed || shared.active);
  const type = decorate($('#card'), p);
  $('#category').innerHTML = '<i>' + icon(type, 16) + '</i>' + p.category;
  $('#counter').textContent = p.index + 1 + ' / ' + (p.outline ? campus.outlines.length : places.length);
  $('h1').textContent = p.name;
  $('#details').innerHTML = p.confidence + icon('info', 15);
  $('#photo').innerHTML = p.image
    ? '<img alt="' + p.name + ' reference" src="' + photos[p.image] + '">'
    : icon(type, 34);
  $('#focus').innerHTML =
    view === 'map'
      ? icon('orbit') + 'Orbit 360°'
      : icon(closeup ? 'map' : 'eye', 18) + (closeup ? 'Zoom out' : 'Close-up');
}
function dismiss() {
  $('#directory').hidden = true;
  $('#search').blur();
}
function directory() {
  stopMotion();
  travel.stop();
  $('#directory').hidden = false;
  const q = $('#search')
    .value.toLowerCase()
    .replace(/\b(ku|kakatiya|university|dept|department|of|and)\b|[&.,-]/g, ' ')
    .trim()
    .split(/\s+/);
  const results = view === 'gps' ? [...places, ...campus.outlines] : places;
  const matches = results.filter(
    (p) =>
      (filter === 'All' || p.category === filter) &&
      q.every((s) => [p.name, p.keywords, p.category].join(' ').toLowerCase().includes(s)),
  );
  // Prefer the requested place over a nearby landmark which mentions it.
  matches.sort(
    (a, b) =>
      Number(q.every((word) => b.name.toLowerCase().includes(word))) -
      Number(q.every((word) => a.name.toLowerCase().includes(word))),
  );
  $('#filters').replaceChildren();
  for (const key of ['All', ...Object.keys(categories)]) {
    const tag = document.createElement('button');
    tag.textContent = key;
    tag.className = filter === key ? 'active' : '';
    tag.onclick = () => {
      filter = key;
      directory();
    };
    $('#filters').append(tag);
  }
  $('#results').replaceChildren();
  for (const p of matches) {
    const row = document.createElement('button'),
      type = decorate(row, p);
    row.innerHTML =
      '<i class="marker">' +
      icon(type, 18) +
      '</i><span>' +
      p.name +
      '<small>' +
      p.category +
      ' · ' +
      p.confidence +
      '</small></span>' +
      icon('forward', 17);
    row.onclick = () => select(p);
    if (view === 'walk') {
      const pair = document.createElement('div');
      pair.className = 'resultPair';
      const guide = document.createElement('button');
      guide.className = 'guide';
      guide.textContent = 'Direction';
      guide.setAttribute('aria-label', 'Show direction to ' + p.name);
      guide.onclick = () => {
        $('#search').value = '';
        dismiss();
        travel.pointTo(p);
      };
      pair.append(row, guide);
      $('#results').append(pair);
    } else $('#results').append(row);
  }
  if (!matches.length) $('#results').textContent = 'No matches. Try a different name or category.';
  $('#results').scrollTop = 0;
}
$('#browse').onclick = () => {
  if (!$('#directory').hidden) return dismiss();
  filter = 'All';
  $('#search').value = '';
  directory();
};
$('#search').oninput = $('#search').onfocus = () => {
  filter = 'All';
  directory();
};
$('#search').onkeydown = (e) => {
  if (e.key === 'Enter') $('#results button')?.click();
  if (e.key === 'ArrowDown') $('#results button')?.focus();
};
$('#dismiss').onclick = dismiss;
document.addEventListener('keydown', (e) => {
  if (!ready || document.querySelector('dialog[open]') || e.target.closest('#social')) return;
  if (e.key === 'Escape') {
    stopMotion();
    if ($('#directory').hidden && isTravel()) changeView('map');
    else dismiss();
  }
  if (e.key === '/' && e.target !== $('#search')) {
    e.preventDefault();
    $('#search').focus();
  }
});
for (const p of places) {
  const pin = (p.pin = document.createElement('button'));
  const type = decorate(pin, p);
  pin.innerHTML = '<i>' + icon(type, 16) + '</i>' + p.name;
  pin.className = 'pin';
  pin.onclick = () => select(p);
  $('#labels').append(pin);
}
const canvas = document.createElement('canvas'),
  scene = new T.Scene();
const camera = new T.PerspectiveCamera(39, 1, 1, 12000);
let renderer;
try {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
} catch (err) {
  document.body.replaceChildren($('#map'));
  $('#labels').remove();
  $('#loading').innerHTML =
    'This browser could not start WebGL 2.<br><a href="../">Return to KU Navigator for the 2D map</a>';
  throw err;
}
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
$('#map').prepend(canvas);
scene.background = new T.Color('#dce8d7');
scene.fog = new T.FogExp2('#e2eddc', 0.0018);
{
  const envCanvas = document.createElement('canvas');
  envCanvas.width = 64;
  envCanvas.height = 32;
  const ectx = envCanvas.getContext('2d');
  const grad = ectx.createLinearGradient(0, 0, 0, 32);
  grad.addColorStop(0, '#4487c4');
  grad.addColorStop(0.46, '#c3dceb');
  grad.addColorStop(0.52, '#a7a585');
  grad.addColorStop(1, '#4b5038');
  ectx.fillStyle = grad;
  ectx.fillRect(0, 0, 64, 32);
  const envTex = new T.CanvasTexture(envCanvas);
  envTex.mapping = T.EquirectangularReflectionMapping;
  envTex.colorSpace = T.SRGBColorSpace;
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(envTex).texture;
  scene.environmentIntensity = 0.32;
  envTex.dispose();
  pmrem.dispose();
}
const hemisphere = new T.HemisphereLight('#cde3ff', '#997659', 1.05);
scene.add(hemisphere);
const bounce = new T.DirectionalLight('#a6c8f5', 0.38);
bounce.position.set(0.55, 0.55, -1);
scene.add(bounce);
const sun = new T.DirectionalLight('#fff0d2', 3.15);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.00018;
sun.shadow.normalBias = 0.044;
sun.shadow.radius = 1.55;
scene.add(sun, sun.target);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
const lens = campusLens(renderer);
const shadows = walkerShadows(renderer, scene);
const lighting = [
  {
    id: 'day',
    label: 'Daylight',
    dir: [-0.96, 1, 0.46],
    sun: '#fff0d7',
    power: 3.4,
    haze: '#d7e7ed',
    sky: '#2473bd',
    fill: '#cde5ff',
    ambient: 1.07,
    env: 0.32,
  },
  {
    id: 'evening',
    label: 'Golden hour',
    dir: [-0.97, 0.38, 0.38],
    sun: '#ffb767',
    power: 4.8,
    haze: '#ffd0a1',
    sky: '#4879ac',
    fill: '#c0d9ff',
    ambient: 0.96,
    env: 0.27,
  },
  {
    id: 'dusk',
    label: 'Dusk',
    dir: [-0.68, 0.58, 0.62],
    sun: '#9cbbff',
    power: 0.86,
    haze: '#bc8294',
    sky: '#122555',
    fill: '#759de9',
    ambient: 0.74,
    env: 0.13,
  },
];
let lightIndex = 0;
function applyLighting() {
  const l = lighting[lightIndex];
  simUniforms.uSun.value.set(...l.dir).normalize();
  simUniforms.uDusk.value = Number(l.id === 'dusk');
  simUniforms.uSunset.value = Number(l.id === 'evening');
  simUniforms.uZenith.value.set(l.sky);
  simUniforms.uHaze.value.set(l.haze);
  scene.fog.color.copy(simUniforms.uHaze.value);
  scene.environmentIntensity = l.env;
  sun.color.set(l.sun);
  sun.intensity = l.power;
  hemisphere.color.set(l.fill);
  hemisphere.intensity = l.ambient;
  bounce.intensity = l.id === 'dusk' ? 0.12 : 0.33;
  campus.lighting(simUniforms.uDusk.value);
  lastSize = 0;
  const button = $('#lightMode');
  button.dataset.light = l.id;
  button.innerHTML = icon(l.id, 22);
  button.title = l.label + '. Switch to ' + lighting[(lightIndex + 1) % lighting.length].label.toLowerCase();
  button.setAttribute('aria-label', button.title);
}
$('#lightMode').onclick = () => {
  if (!ready) return;
  lightIndex = (lightIndex + 1) % lighting.length;
  applyLighting();
  if (isTravel()) travel.draw();
  else draw();
};
const controls = new OrbitControls(camera, canvas);
controls.mouseButtons = { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.ROTATE };
controls.touches = { ONE: T.TOUCH.PAN, TWO: T.TOUCH.DOLLY_ROTATE };
controls.screenSpacePanning = false;
controls.minDistance = 24;
controls.maxDistance = 9000;
controls.maxPolarAngle = 1.38;
controls.minPolarAngle = 0.04;
const rad = Math.PI / 180,
  vec = new T.Vector3(),
  ray = new T.Raycaster(),
  plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
let animation = 0,
  ready = false,
  shadowCenter = new T.Vector3(Infinity, 0, Infinity),
  lastSize = 0,
  lastInterior = null;
const small = () => innerWidth <= 770;
function limitPan() {
  const target = controls.target;
  vec.copy(target);
  target.x = T.MathUtils.clamp(target.x, -980, 1060);
  target.z = T.MathUtils.clamp(target.z, -1130, 575);
  camera.position.add(vec.subVectors(target, vec));
}
function resize() {
  renderer.setPixelRatio(
    Math.min(small() ? 1.5 : 1.75, devicePixelRatio, Math.sqrt(2700000 / (innerWidth * innerHeight))),
  );
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
function projectPins() {
  const used = [];
  const boxes = [$('header'), $('nav'), $('#navigation'), $('#card'), $('#info'), $('#angles')]
    .filter((el) => el.offsetHeight)
    .map((el) => el.getBoundingClientRect());
  const points = places
    .map((p) => {
      vec.set(p.x, p.h + 2, p.z);
      vec.project(camera);
      return {
        p,
        x: ((vec.x + 1) * innerWidth) / 2,
        y: ((1 - vec.y) * innerHeight) / 2,
        z: vec.z,
        rank: p === selected ? -10 : p.index < 6 ? p.index : 8,
      };
    })
    .sort((a, b) => a.rank - b.rank || a.z - b.z);
  for (const { p, x, y, z } of points) {
    const pin = p.pin,
      active = p === selected;
    pin.classList.toggle('selected', active);
    const width = pin.offsetWidth,
      height = pin.offsetHeight;
    const l = x - width / 2,
      r = x + width / 2,
      t = y - height - 19;
    const space = active ? 3 : small() ? 10 : 12;
    const visible =
      !(view === 'gps' && active) &&
      z > -1 &&
      z < 1 &&
      l > 4 &&
      r < innerWidth - 4 &&
      t > 5 &&
      y < innerHeight - 20 &&
      (view !== 'gps' || !gps.overlapsRoute(l, r, t, y)) &&
      !boxes.some((b) => l < b.right + 5 && r > b.left - 5 && t < b.bottom + 5 && y > b.top - 5) &&
      !used.some((b) => l < b.r + space && r > b.l - space && t < b.y + space && y > b.t - space) &&
      used.length < (small() ? 7 : 13);
    pin.style.visibility = visible ? 'visible' : 'hidden';
    if (visible) {
      pin.style.transform = 'translate(' + Math.round(l) + 'px,' + Math.round(t) + 'px)';
      used.push({ l, r, t, y });
    }
  }
}
function isTravel() {
  return view === 'walk' || view === 'fly';
}
function draw() {
  if (!ready || isTravel()) return;
  limitPan();
  const d = controls.getDistance();
  $('#degrees').textContent = Math.round(90 - controls.getPolarAngle() / rad) + '°';
  $('#elevation').value = Math.round(90 - controls.getPolarAngle() / rad);
  paint(camera, controls.getAzimuthalAngle(), controls.target, d);
  if (view === 'gps') gps.project();
  if (!solo) projectPins();
}
function paint(active, yaw, center = active.position, d = 75, interior) {
  simUniforms.uTime.value = performance.now() * 0.001;
  if (interior) {
    if (lastInterior !== interior) {
      lastInterior = interior;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(interior, active);
    return;
  }
  if (lastInterior) {
    lastInterior = null;
    renderer.shadowMap.needsUpdate = true;
  }
  if (view === 'fly') d = Math.max(d, active.position.y * 1.8);
  const size = Math.min(1050, Math.max(54, d * 0.74));
  scene.fog.density = 0.27 / Math.max(95, d);
  if (
    Math.hypot(shadowCenter.x - center.x, shadowCenter.z - center.z) > size * 0.28 ||
    Math.abs(size - lastSize) > size * 0.24
  ) {
    const step = (2 * size) / 2048;
    shadowCenter.set(Math.round(center.x / step) * step, 0, Math.round(center.z / step) * step);
    lastSize = size;
    sun.target.position.copy(shadowCenter);
    sun.position.copy(shadowCenter).addScaledVector(simUniforms.uSun.value, size * 2.1);
    sun.shadow.normalBias = Math.min(0.42, size * 0.00083);
    const cam = sun.shadow.camera;
    Object.assign(cam, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 4 * size });
    cam.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }
  $('#north svg').style.transform = 'rotate(' + yaw + 'rad)';
  sky.position.copy(active.position);
  campus.detailAt(active.position, d);
  campus.grass.visible = isTravel() && active.position.y < 18;
  life(
    active,
    simUniforms.uTime.value,
    solo || view === 'gps' || view === 'map',
    view === 'walk' ? shared.pose : null,
  );
  shadows(active, simUniforms.uSun.value, isTravel() && active.position.y < 16 && !simUniforms.uDusk.value);
  if (view === 'map' || view === 'gps') renderer.render(scene, active);
  else lens(scene, active, simUniforms.uDusk.value);
}
function state() {
  return {
    x: controls.target.x,
    y: controls.target.y,
    z: controls.target.z,
    d: controls.getDistance(),
    a: controls.getAzimuthalAngle(),
    tilt: controls.getPolarAngle(),
  };
}
function setCamera({ x, y, z, d, a, tilt }) {
  controls.target.set(x, y, z);
  camera.position.setFromSphericalCoords(d, tilt, a).add(controls.target);
  if (!controls.update()) draw();
}
function move(to, instant = false) {
  stopMotion();
  const from = state(),
    end = { ...from, ...to };
  end.a = from.a + Math.atan2(Math.sin(end.a - from.a), Math.cos(end.a - from.a));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setCamera(end);
    return;
  }
  const duration = to.x !== undefined ? 750 : 350;
  let start;
  function tick(now) {
    start ??= now;
    const t = Math.min(1, (now - start) / duration),
      u = t * t * (3 - 2 * t);
    const at = (k) => from[k] + (end[k] - from[k]) * u;
    const d = at('d') + Math.sin(u * Math.PI) * Math.hypot(end.x - from.x, end.z - from.z) * 0.29;
    setCamera({ x: at('x'), y: at('y'), z: at('z'), d, a: at('a'), tilt: at('tilt') });
    if (t < 1) animation = requestAnimationFrame(tick);
  }
  animation = requestAnimationFrame(tick);
}
function pressed(button, enabled) {
  button.classList.toggle('active', enabled);
  button.setAttribute('aria-pressed', String(enabled));
}
function stopMotion() {
  cancelAnimationFrame(animation);
  pressed($('#spin'), false);
}
function isolate(value) {
  solo = value;
  pressed($('#solo'), value);
  campus.isolate(solo ? selected : null);
  shared.viewChanged(view, solo);
  renderer.shadowMap.needsUpdate = true;
}
let walkSelection;
function setView(next, plan = false) {
  if (view === 'walk' && next !== 'walk') walkSelection = selected;
  stopMotion();
  dismiss();
  if (view === 'gps' && next !== 'gps') gps.stop();
  view = next;
  flat = plan;
  const orbit = view === 'orbit';
  document.body.dataset.view = view;
  document.body.classList.toggle('flat', flat);
  for (const b of document.querySelectorAll('button[data-view]')) pressed(b, b.dataset.view === view);
  pressed($('#mode2'), flat);
  pressed($('#mode3'), !flat);
  $('#angles').hidden = !orbit;
  $('#travel').hidden = !isTravel();
  $('#labels').hidden = isTravel() || (solo && orbit);
  $('#orbitTip').textContent = matchMedia('(pointer:coarse)').matches
    ? 'Drag to rotate and tilt · Pinch to zoom'
    : 'Drag to rotate and tilt · Scroll to zoom';
  if (!isTravel()) travel.exit();
  controls.enabled = !isTravel();
  controls.enablePan = !orbit;
  controls.mouseButtons.LEFT = orbit ? T.MOUSE.ROTATE : T.MOUSE.PAN;
  controls.touches.ONE = orbit ? T.TOUCH.ROTATE : T.TOUCH.PAN;
  controls.touches.TWO = orbit ? T.TOUCH.DOLLY_ROTATE : T.TOUCH.DOLLY_PAN;
  controls.minPolarAngle = flat ? 0.0001 : 0.014;
  controls.maxPolarAngle = orbit ? Math.PI / 2 : 1.49;
  controls.enableRotate = !flat;
  controls.minDistance = orbit ? Math.hypot(selected.w, selected.d) * 0.5 + 9 : 24;
  controls.maxDistance = orbit ? Math.max(600, selected.w * 12) : 9000;
  isolate(orbit && solo);
  card();
}
function focusPlace(p, instant = false) {
  const aspect = Math.min(1.8, camera.aspect);
  if (isTravel()) {
    travel.start(view, p);
    return;
  }
  const orbit = view === 'orbit';
  const d = closeup
    ? Math.max(42, (p.w * 1.61) / aspect, p.h * 3.1) + p.d * 0.55
    : Math.max(
        114,
        (p.w * 1.88) / aspect,
        p.d * 1.56,
        p.id === 'phule' ? 167 : 0,
        p.id === 'library' ? 152 : 0,
        p.id === 'auditorium' ? 150 : 0,
      ) *
      (Math.max(p.w, p.d, p.h) < 15 ? 0.3 : 1) *
      (small() ? 1.12 : 1);
  move(
    {
      x: p.x,
      y: orbit ? p.h * 0.41 : 0,
      z: p.z,
      d,
      tilt: flat ? 0.0001 : closeup ? 1.36 : 1.01,
      a: flat ? 0 : p.a + (closeup ? 0 : 0.54),
    },
    instant,
  );
}
function select(p, detail = false) {
  if (view === 'gps') {
    selected = p;
    $('#search').value = '';
    dismiss();
    gps.select(p);
    return;
  }
  const different = p !== selected;
  selected = p;
  closeup = detail;
  $('#search').value = '';
  setView(detail ? 'orbit' : view, detail ? false : flat);
  focusPlace(p, different && view === 'orbit' && solo);
}
function overview() {
  const instant = isTravel();
  selected = null;
  closeup = false;
  setView('map', flat);
  move(
    {
      x: 40,
      y: 0,
      z: -235,
      d: Math.min(9000, Math.max(2670, 3450 / camera.aspect)),
      tilt: flat ? 0.0001 : 0.45,
      a: 0,
    },
    instant,
  );
}
function startGps(place) {
  selected = place;
  closeup = false;
  setView('gps');
  move(
    { x: 40, y: 0, z: -235, d: Math.min(9000, Math.max(2670, 3450 / camera.aspect)), a: 0, tilt: 0.35 },
    true,
  );
  gps.start(place);
}
function changeView(next) {
  if (
    next === 'walk' &&
    shared.active &&
    (view === 'gps' || (view !== 'fly' && selected === walkSelection)) &&
    shared.resume()
  )
    return;
  if (next === 'gps') return startGps(null);
  const roaming = isTravel();
  const origin = roaming ? travel.position.clone() : controls.target.clone();
  const yaw = roaming ? travel.yaw : controls.getAzimuthalAngle();
  const focus = selected || (shared.active && view === 'gps' ? places[0] : nearest(origin));
  closeup = false;
  if (next === 'orbit') {
    selected =
      (roaming && !travel.atStart) ||
      (view === 'map' && state().d < 800 && Math.hypot(focus.x - origin.x, focus.z - origin.z) > 10)
        ? nearest(origin)
        : focus;
    setView('orbit');
    focusPlace(selected, roaming || state().d > 500);
  } else if (next === 'map') {
    setView('map');
    if (roaming) {
      if (!travel.atStart) selected = nearest(origin);
      if (shared.active && view === 'map') walkSelection = selected;
      card();
      move({ x: origin.x, y: 0, z: origin.z, d: Math.max(155, origin.y * 2), a: yaw, tilt: 0.84 }, true);
    } else move({ tilt: 0.84, y: 0, d: Math.max(152, state().d) });
  } else {
    const fromMap =
      !shared.active &&
      view === 'map' &&
      state().d < 800 &&
      (!selected || Math.hypot(origin.x - selected.x, origin.z - selected.z) > 10);
    selected = fromMap ? nearest(origin) : focus;
    setView(next);
    if (roaming) travel.start(next);
    else if (fromMap) travel.start(next, null, { position: origin, yaw });
    else travel.start(next, focus);
  }
}
for (const b of document.querySelectorAll('button[data-view]')) {
  const choose = () => {
    if (b.dataset.view !== view) changeView(b.dataset.view);
  };
  b.onclick = choose;
  // Mobile browsers can suppress a synthetic click just after an orbit gesture.
  b.onpointerup = (e) => {
    if (e.pointerType === 'touch' && b.contains(document.elementFromPoint(e.clientX, e.clientY))) choose();
  };
}
$('#mode2').onclick = () => {
  setView('map', true);
  move({ tilt: 0.0001, a: 0, y: 0 });
};
$('#mode3').onclick = () => {
  setView('map');
  move({ tilt: state().d > 1500 ? 0.45 : 0.97 });
};
function cycle(step) {
  const list = selected.outline ? campus.outlines : places;
  select(list[(selected.index + list.length + step) % list.length], closeup);
}
$('#prev').onclick = () => cycle(-1);
$('#next').onclick = () => cycle(1);
$('#hide').onclick = () => {
  selected = null;
  closeup = false;
  setView('map', flat);
  draw();
};
$('#focus').onclick = () => {
  if (view === 'map') {
    changeView('orbit');
    return;
  }
  select(selected, !closeup);
};
$('#routeHere').onclick = () => startGps(selected);
$('#overview').onclick = overview;
$('#north').onclick = () => (isTravel() ? travel.north() : move({ a: 0 }));
$('#left').onclick = () => move({ a: state().a - 0.51 });
$('#right').onclick = () => move({ a: state().a + 0.51 });
$('#in').onclick = () => move({ d: Math.max(controls.minDistance, state().d * 0.72) });
$('#out').onclick = () => move({ d: Math.min(controls.maxDistance, state().d * 1.42) });
$('#elevation').oninput = (e) => move({ tilt: (90 - Number(e.target.value)) * rad }, true);
$('#front').onclick = () => move({ a: selected.a, tilt: 1.36 });
function hallFor(id) {
  return id === 'mca' ? 'informatics' : id === 'library' ? 'stacks' : null;
}
function visit() {
  const hall = hallFor(selected?.id);
  if (hall) return shared.go(hall);
  const stops = viewpoints[selected?.id];
  if (!stops) return;
  const index = Math.max(
    0,
    stops.findIndex(([label]) => label === $('#visit').textContent),
  );
  setView('walk');
  travel.start('walk', selected, null, stops[index].slice(1));
  $('#visit').textContent = stops[(index + 1) % stops.length][0];
}
$('#inside').onclick = $('#visit').onclick = visit;
$('#restart').onclick = () => {
  $('#visit').textContent = 'Enter';
  travel.start(view, selected);
};
$('#solo').onclick = () => {
  isolate(!solo);
  $('#labels').hidden = solo;
  draw();
};
$('#spin').onclick = () => {
  const running = $('#spin').classList.contains('active');
  stopMotion();
  if (running) return;
  pressed($('#spin'), true);
  let previous = performance.now();
  function spin(now) {
    const s = state();
    s.a += Math.min(now - previous, 120) * rad * 0.021;
    previous = now;
    setCamera(s);
    animation = requestAnimationFrame(spin);
  }
  animation = requestAnimationFrame(spin);
};
controls.addEventListener('start', () => {
  stopMotion();
  dismiss();
  // A drag can interrupt a flight between two landmarks. Keep the new orbit centred.
  if (view === 'gps') gps.pan();
  if (view === 'orbit' && Math.hypot(controls.target.x - selected.x, controls.target.z - selected.z) > 0.1)
    focusPlace(selected, true);
});
controls.addEventListener('change', draw);
let down;
canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
canvas.addEventListener('click', (e) => {
  if (!ready || isTravel() || solo || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5)
    return;
  ray.setFromCamera({ x: (2 * e.clientX) / innerWidth - 1, y: 1 - (2 * e.clientY) / innerHeight }, camera);
  const hit = ray.intersectObjects(campus.selectable, false)[0];
  if (hit) {
    const place = hit.object.userData.place;
    if (place.outline && view !== 'gps') {
      selected = place;
      closeup = false;
      setView('orbit');
      focusPlace(place);
    } else select(place);
    return;
  }
  // The playing surface of the ground is painted on the terrain.
  const ground = places.find((p) => p.id === 'ground');
  if (ray.ray.intersectPlane(plane, vec)) {
    const x = vec.x - ground.x,
      z = vec.z - ground.z,
      C = Math.cos(ground.a),
      S = Math.sin(ground.a);
    if (Math.hypot(C * x - S * z, Math.max(0, Math.abs(S * x + C * z) - 39)) < 49) select(ground);
  }
});
window.addEventListener('resize', () => {
  if (!ready) return;
  const portrait = camera.aspect < 1;
  resize();
  if (view === 'gps') return gps.resize();
  if (isTravel()) travel.resize();
  else if (portrait !== camera.aspect < 1 && selected && view === 'orbit') focusPlace(selected, true);
  else draw();
});
document.addEventListener('visibilitychange', stopMotion);
let campus, travel, shared, gps, sky, life;
const tickFrame = () =>
  Promise.race([
    new Promise((resolve) => requestAnimationFrame(resolve)),
    new Promise((resolve) => setTimeout(resolve, 45)),
  ]);
function setLoad(pct, step, tag) {
  const fill = $('#introFill'),
    st = $('#introStep'),
    tg = $('#introTag');
  if (fill) fill.style.width = pct + '%';
  if (st) st.textContent = step;
  if (tg && tag) tg.textContent = tag;
}
async function boot() {
  const collision = makeCollision();
  setLoad(26, 'Mapping roads, canal & terrain…', 'Walking the avenues from Main Gate to Informatics…');
  await tickFrame();
  campus = makeCampus(scene, collision);
  setLoad(64, 'Raising 44 landmarks & woodland…', 'Central Library, Auditorium, Hostels & Gate 1 Chai…');
  await tickFrame();
  travel = makeTravel(canvas, collision, campus, paint, dismiss, scene);
  shared = community({
    scene,
    travel,
    campus,
    collision,
    refresh: () => (isTravel() ? travel.draw() : draw()),
    walk(id, [x, z, yaw]) {
      selected = places.find((p) => p.id === id) || nearest({ x, z });
      setView('walk');
      travel.start('walk', null, { position: new T.Vector3(x, 0, z), yaw });
    },
  });
  life = makeLife(scene, campus, collision);
  travel.attach(shared);
  gps = makeGps(campus, {
    camera,
    draw,
    move,
    state,
    choose: () => {
      filter = 'All';
      $('#search').value = '';
      directory();
    },
    exit: () => {
      setView('map');
      if (shared.active) overview();
      else draw();
    },
  });
  setLoad(86, 'Lighting sky, reflections & shadows…', 'Department of Informatics · Memories never log out');
  await tickFrame();
  applyLighting();
  sky = new T.Mesh(
    new T.SphereGeometry(1400, 32, 18),
    new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false }),
  );
  skyLight(sky.material, campus.noiseMap);
  sky.renderOrder = -1;
  scene.add(sky);
  resize();
  camera.position.set(-75, 90, -250);
  controls.target.set(-139, 0, -366);
  controls.update();
  renderer.compile(scene, camera);
  ready = true;
  const [modeId, placeId] = location.hash.slice(1).split('/');
  selected = places.find((p) => p.id === placeId) ?? selected;
  setView(modeId === 'walk' ? 'walk' : 'orbit');
  focusPlace(selected, true);
  if (modeId === 'inside') visit();
  if (modeId === 'friends') $('#friends').click();
  setLoad(100, 'Welcome back to Kakatiya University', 'Campus ready');
  const loader = $('#loading');
  if (!loader) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    loader.remove();
  } else {
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 350);
  }
}
boot();
// Orbit still has running water and pedestrians when the camera is idle.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
setInterval(() => {
  if (
    !ready ||
    document.hidden ||
    reducedMotion.matches ||
    view !== 'orbit' ||
    controls.getDistance() > 310 ||
    performance.now() * 0.001 - simUniforms.uTime.value < 0.075 ||
    document.querySelector('dialog[open]')
  )
    return;
  paint(camera, controls.getAzimuthalAngle(), controls.target, controls.getDistance());
}, 100);
