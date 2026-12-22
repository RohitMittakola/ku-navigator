import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { places } from './places.js';
import { makeCampus } from './model.js';

const $ = (s) => document.querySelector(s);
const icons = {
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
  const [type, color, tint] = categories[p.category];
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
let selected = places[0],
  closeup = false,
  flat = false,
  filter = 'All';
function showDialog(title, body) {
  $('#caption').textContent = title;
  $('#notes').innerHTML = body;
  $('dialog').showModal();
}
$('#brand').onclick = $('#info').onclick = () =>
  showDialog(
    'KU Navigator',
    '<p>Explore Kakatiya University in Hanamkonda, Telangana. Select a label or search for a place. Use the arrows on the place card to visit the next landmark.</p><p>Drag to pan. Right-drag to tilt and rotate, or use two fingers to turn. Scroll or pinch to zoom. The compass resets north.</p><em>Design preview only. Building heights, gardens and some positions are estimates. This map is not intended for wayfinding.</em><p>Roads, site outline and building data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL). Reference photos from the KU Navigator project.</p>',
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
      (p.approx ? 'Approximate position' : 'Based on OpenStreetMap location') +
      ' · Estimated scale and landscaping</em>',
  );
};
function card() {
  const p = selected;
  $('#card').hidden = !p;
  if (!p) return;
  const type = decorate($('#card'), p);
  $('#category').innerHTML = '<i>' + icon(type, 16) + '</i>' + p.category;
  $('#counter').textContent = p.index + 1 + ' / ' + places.length;
  $('h1').textContent = p.name;
  $('#details').innerHTML = p.confidence + icon('info', 15);
  $('#photo').innerHTML = p.image
    ? '<img alt="' + p.name + ' reference" src="' + photos[p.image] + '">'
    : icon(type, 34);
  $('#focus').innerHTML = icon(closeup ? 'map' : 'eye', 18) + (closeup ? 'Map view' : 'Close-up');
}
function dismiss() {
  $('#directory').hidden = true;
  $('#search').blur();
}
function directory() {
  $('#directory').hidden = false;
  const q = $('#search')
    .value.toLowerCase()
    .replace(/\b(ku|kakatiya|university|dept|department|of|and)\b|[&.,-]/g, ' ')
    .trim()
    .split(/\s+/);
  const matches = places.filter(
    (p) =>
      (filter === 'All' || p.category === filter) &&
      q.every((s) => [p.name, p.keywords, p.category].join(' ').toLowerCase().includes(s)),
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
    $('#results').append(row);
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
  if ($('dialog').open) return;
  if (e.key === 'Escape') dismiss();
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
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
} catch (err) {
  $('#loading').textContent = '3D requires WebGL 2. Open this preview in a hardware-accelerated browser.';
  throw err;
}
$('#map').prepend(canvas);
scene.background = new T.Color('#dce8d7');
scene.fog = new T.FogExp2('#e2eddc', 0.0018);
scene.add(new T.HemisphereLight('#fffaff', '#f6d9bd', 1.82));
const sun = new T.DirectionalLight('#fff2dc', 2.04);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.00018;
sun.shadow.normalBias = 0.12;
sun.shadow.radius = 2;
scene.add(sun, sun.target);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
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
  lastSize = 0;
const small = () => innerWidth <= 770;
function limitPan() {
  const target = controls.target;
  vec.copy(target);
  target.x = T.MathUtils.clamp(target.x, -980, 1060);
  target.z = T.MathUtils.clamp(target.z, -945, 575);
  camera.position.add(vec.subVectors(target, vec));
}
function resize() {
  renderer.setPixelRatio(Math.min(1.8, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
function projectPins() {
  const used = [];
  const boxes = [$('header'), $('nav'), $('#card'), $('#info')]
    .filter((el) => el.offsetHeight)
    .map((el) => el.getBoundingClientRect());
  const points = places
    .map((p) => {
      if (p.id === 'ground' && p === selected && closeup) vec.set(p.x - 50, 10, p.z - 6);
      else vec.set(p.x, p.h + 2, p.z);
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
      z > -1 &&
      z < 1 &&
      l > 4 &&
      r < innerWidth - 4 &&
      t > 5 &&
      y < innerHeight - 20 &&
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
function draw() {
  if (!ready) return;
  limitPan();
  const d = camera.position.distanceTo(controls.target),
    size = Math.min(990, Math.max(70, d * 0.78));
  scene.fog.density = 0.34 / Math.max(135, d);
  if (shadowCenter.distanceTo(controls.target) > size * 0.21 || Math.abs(size - lastSize) > size * 0.24) {
    shadowCenter.copy(controls.target);
    lastSize = size;
    sun.target.position.copy(shadowCenter);
    sun.position.copy(shadowCenter).addScaledVector(vec.set(-0.62, 1, 0.6), size * 1.5);
    const cam = sun.shadow.camera;
    Object.assign(cam, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 4 * size });
    cam.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }
  $('#north svg').style.transform = 'rotate(' + controls.getAzimuthalAngle() + 'rad)';
  renderer.render(scene, camera);
  projectPins();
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
function move(to, instant = false) {
  cancelAnimationFrame(animation);
  const from = state(),
    end = { ...from, ...to };
  end.a = from.a + Math.atan2(Math.sin(end.a - from.a), Math.cos(end.a - from.a));
  const duration =
    instant || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : to.x !== undefined ? 850 : 380;
  let start;
  function tick(now) {
    start ??= now;
    const t = duration ? Math.min(1, (now - start) / duration) : 1;
    const u = t * t * (3 - 2 * t);
    const at = (k) => from[k] + (end[k] - from[k]) * u;
    const d = at('d') + Math.sin(u * Math.PI) * Math.hypot(end.x - from.x, end.z - from.z) * 0.29;
    controls.target.set(at('x'), at('y'), at('z'));
    camera.position.setFromSphericalCoords(d, at('tilt'), at('a')).add(controls.target);
    if (!controls.update()) draw();
    if (t < 1) animation = requestAnimationFrame(tick);
  }
  animation = requestAnimationFrame(tick);
}
function mode(value) {
  flat = value;
  $('#mode2').classList.toggle('active', flat);
  $('#mode3').classList.toggle('active', !flat);
  controls.minPolarAngle = flat ? 0.0001 : 0.04;
  controls.enableRotate = !flat;
  $('#mode2').setAttribute('aria-pressed', String(flat));
  $('#mode3').setAttribute('aria-pressed', String(!flat));
}
function focusPlace(p, instant = false) {
  const aspect = Math.min(1.8, camera.aspect);
  if (p.id === 'ground' && closeup) {
    move(
      {
        x: p.x - 50,
        z: p.z - 6,
        y: 4,
        d: Math.max(73, 88 / aspect),
        a: p.a + Math.PI / 2 + 0.31,
        tilt: 1.26,
      },
      instant,
    );
    return;
  }
  const distance = closeup
    ? Math.max(42, (p.w * 1.78) / aspect, p.h * 3.1) + p.d * 0.55
    : Math.max(
        120,
        (p.w * 1.9) / aspect,
        p.d * 1.6,
        p.id === 'library' ? 164 : 0,
        p.id === 'auditorium' ? 154 : 0,
      ) * (small() ? 1.15 : 1);
  const tilt = flat ? 0.0001 : closeup ? 1.33 : 1.01;
  const a = flat ? 0 : p.a + (closeup ? (p.id === 'library' ? 0.025 : 0.115) : 0.54);
  const offset = closeup ? p.h * 0.45 : 0;
  const slide = small() ? (distance * 0.047) / Math.cos(tilt) : 0;
  const forward = slide + (closeup ? p.d * 0.47 : 0);
  move(
    { x: p.x + Math.sin(a) * forward, z: p.z + Math.cos(a) * forward, y: offset, d: distance, tilt, a },
    instant,
  );
}
function select(p, detail = false) {
  selected = p;
  closeup = detail;
  if (detail) mode(false);
  $('#search').value = '';
  dismiss();
  card();
  focusPlace(p);
}
function overview() {
  selected = null;
  closeup = false;
  dismiss();
  card();
  move({
    x: 40,
    y: 0,
    z: -158,
    d: Math.min(9000, Math.max(2440, 3280 / camera.aspect)),
    tilt: flat ? 0.0001 : 0.45,
    a: 0,
  });
}
$('#mode2').onclick = () => {
  mode(true);
  closeup = false;
  card();
  move({ tilt: 0.0001, a: 0, y: 0 });
};
$('#mode3').onclick = () => {
  mode(false);
  move({ tilt: state().d > 1500 ? 0.45 : 0.97 });
};
$('#prev').onclick = () => select(places[(selected.index + places.length - 1) % places.length], closeup);
$('#next').onclick = () => select(places[(selected.index + 1) % places.length], closeup);
$('#hide').onclick = () => {
  selected = null;
  closeup = false;
  card();
  draw();
};
$('#focus').onclick = () => select(selected, !closeup);
$('#all').onclick = $('#overview').onclick = overview;
$('#north').onclick = () => move({ a: 0 });
$('#left').onclick = () => move({ a: state().a - 0.51 });
$('#right').onclick = () => move({ a: state().a + 0.51 });
$('#in').onclick = () => move({ d: Math.max(24, state().d * 0.66) });
$('#out').onclick = () => move({ d: Math.min(9000, state().d * 1.5) });
controls.addEventListener('start', () => {
  cancelAnimationFrame(animation);
  dismiss();
});
controls.addEventListener('change', draw);
let down;
canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
canvas.addEventListener('click', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  ray.setFromCamera({ x: (2 * e.clientX) / innerWidth - 1, y: 1 - (2 * e.clientY) / innerHeight }, camera);
  for (const p of places) {
    plane.constant = -p.h * 0.55;
    if (!ray.ray.intersectPlane(plane, vec)) continue;
    const x = vec.x - p.x,
      z = vec.z - p.z,
      C = Math.cos(p.a),
      S = Math.sin(p.a);
    if (Math.abs(C * x - S * z) < p.w / 2 + 1 && Math.abs(S * x + C * z) < p.d / 2 + 4) {
      select(p);
      break;
    }
  }
});
resize();
window.addEventListener('resize', () => {
  const wasSmall = camera.aspect < 1;
  resize();
  if (wasSmall !== camera.aspect < 1 && selected) focusPlace(selected, true);
  else draw();
});
camera.position.set(-75, 90, -250);
controls.target.set(-139, 0, -366);
controls.update();
makeCampus(scene);
mode(false);
ready = true;
card();
focusPlace(selected, true);
$('#loading').remove();
