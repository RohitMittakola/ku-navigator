import { Vector3 } from 'three';
import { createNetwork, directions, distance, projectFix, approach } from './routing.js';
import { nearest } from './travel.js';
import { places } from './places.js';
import plan from './plan.json';

const $ = (s) => document.querySelector(s);
const meters = (d) => (d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(2) + ' km');
const gate = places.find((p) => p.id === 'gate1');
const maxAge = 30000;

// Keep the actual fix separate from the projection onto the nearest road.
// The route stops at the access road, never crossing open space to a doorway.
export function makeGps(campus, { camera, draw, move, state, choose, exit }) {
  const network = createNetwork(campus.roads, plan.roads.length, campus.canalPath);
  const panel = $('#navigation'),
    layer = $('#routeLayer');
  let watch = null,
    generation = 0,
    timer,
    lastTime = 0;
  let fix, destination, routeFrom, route, status, following, preview, overview;
  let width, height;
  function clearWatch() {
    generation++;
    clearTimeout(timer);
    if (watch !== null) navigator.geolocation.clearWatch(watch);
    watch = null;
    lastTime = 0;
  }
  function stop() {
    clearWatch();
    fix = route = destination = routeFrom = null;
    panel.hidden = true;
    layer.setAttribute('hidden', '');
    camera.clearViewOffset();
    project();
    $('#userPoint').removeAttribute('transform');
    $('#signal').textContent = $('#nextStep').textContent = $('#distanceLeft').textContent = '';
  }
  function report(title, description) {
    $('#nextStep').textContent = title;
    $('#distanceLeft').textContent = description;
  }
  function renderPanel() {
    const weak = fix?.accuracy > 50;
    $('#destination span').textContent = destination?.name || 'Choose destination';
    $('#endGps').lastChild.textContent = preview ? 'Exit preview' : 'Stop GPS';
    $('#recenter').hidden = !fix || preview;
    $('#fitRoute').hidden = !route;
    $('#retryGps').hidden = !(preview || status || weak);
    $('#retryGps').textContent = preview ? 'Use GPS' : 'Retry';
    $('#fromGate').hidden = preview || !(status || weak);
    $('#signal').textContent = preview
      ? 'Preview · Main Gate'
      : fix
        ? (weak ? 'Weak GPS' : 'Live GPS') + ' · ±' + Math.ceil(fix.accuracy) + ' m'
        : status
          ? 'GPS unavailable'
          : 'Finding your location…';
    panel.dataset.state = preview ? 'preview' : status || weak ? 'warning' : fix ? 'live' : 'pending';
    $('#routeNote').textContent =
      route?.estimated || destination?.approx
        ? 'Estimated road or destination. Check campus signs.'
        : 'Approximate routes to nearby roads. Follow campus signs.';
    if (!fix) {
      if (status) report(...status);
      else report('Waiting for GPS', 'Allow location access. Your position stays in this tab.');
      return;
    }
    if (weak) return report('Waiting for a clearer signal', 'Try outdoors. Guidance pauses above ±50 m.');
    if (!destination)
      return report(
        preview ? 'Preview a campus route' : 'Near ' + nearest({ x: fix.at[0], z: fix.at[1] }).name,
        'Search or tap a building to get walking directions.',
      );
    if (!route) return report('No nearby campus road', 'Move closer to a mapped road to start guidance.');
    const { points, length, startGap, endGap } = route;
    const accuracy = Math.min(20, Math.max(9, fix.accuracy));
    const info = meters(length) + ' left on route · ~' + Math.max(1, Math.round(length / 75)) + ' min';
    if (!preview && distance(fix.at, approach(destination)) < accuracy)
      return report('Near your destination', 'Check signs for the entrance.');
    if (!preview && startGap > accuracy + 4 && length <= accuracy)
      return report('Near the same road', 'No connecting path is mapped. Check signs for access.');
    if (!preview && startGap > accuracy + 4)
      return report(
        'Route starts ' + meters(startGap) + ' away',
        'Find the blue route on a marked path. ' + info,
      );
    const turn = directions(points);
    if (!turn || length <= accuracy)
      return report(
        'End of mapped route',
        endGap >= 10
          ? 'About ' + meters(endGap) + ' from road to destination area. Check signs.'
          : 'Look for the entrance nearby.',
      );
    const step = turn.turn ? 'Turn ' + turn.turn + ' in ' + meters(turn.meters) : 'Follow the blue line';
    report(
      'Head ' + turn.heading + ' · ' + step,
      info + (endGap >= 20 ? ' · Ends ~' + meters(endGap) + ' away' : ''),
    );
  }
  function refresh() {
    route = null;
    if (fix && fix.accuracy <= 50 && routeFrom) {
      const candidate = routeFrom(fix.at);
      if (candidate?.startGap <= 90) route = candidate;
    }
    renderPanel();
    layout();
  }
  // Keep the location dot and the entire fitted route in the free portion
  // of the viewport, including on short landscape screens.
  function layout() {
    const panelRect = panel.getBoundingClientRect();
    const side = innerHeight <= 555;
    const left = side ? panelRect.right + 8 : 0;
    const right = side ? $('nav').getBoundingClientRect().left - 8 : innerWidth;
    const top = $('header').getBoundingClientRect().bottom + 8;
    const bottom = side ? innerHeight - 22 : panelRect.top - 8;
    width = Math.max(120, right - left - (side ? 54 : 138));
    height = Math.max(84, bottom - top - 80);
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      (innerWidth - right - left) / 2,
      (innerHeight - bottom - top) / 2,
      innerWidth,
      innerHeight,
    );
  }
  function resize() {
    layout();
    if (overview && route) fit();
    else draw();
  }
  function center(reset = false) {
    if (!fix) return;
    following = true;
    overview = false;
    const { d, a, tilt } = state();
    move(
      {
        x: fix.at[0],
        z: fix.at[1],
        y: 0,
        d: reset ? Math.max(195, Math.min(500, fix.accuracy * 5)) : d,
        a: reset ? 0 : a,
        tilt: reset ? 0.52 : tilt,
      },
      true,
    );
  }
  function fit() {
    if (!route) return;
    following = false;
    overview = true;
    const points = [...route.points, fix.at, [destination.x, destination.z]];
    const xs = points.map((p) => p[0]),
      zs = points.map((p) => p[1]);
    const minX = Math.min(...xs),
      maxX = Math.max(...xs),
      minZ = Math.min(...zs),
      maxZ = Math.max(...zs);
    // Near-vertical, north-up overview. Leave space for the bottom sheet.
    const d = Math.max(195, 1.55 * innerHeight * Math.max((maxX - minX) / width, (maxZ - minZ) / height));
    move({ x: (minX + maxX) / 2, y: 0, z: (minZ + maxZ) / 2, d, a: 0, tilt: 0.11 }, true);
  }
  function select(place) {
    destination = place;
    routeFrom = place ? network.to(place) : null;
    refresh();
    if (route && preview) fit();
    else if (fix) center(true);
    else draw();
  }
  function unavailable(title, detail) {
    fix = null;
    status = [title, detail];
    refresh();
    draw();
  }
  function locate() {
    clearWatch();
    preview = false;
    fix = status = null;
    following = true;
    overview = false;
    refresh();
    draw();
    if (!navigator.geolocation || !window.isSecureContext) {
      unavailable('Location is unavailable', 'Use HTTPS in a browser with location services.');
      return;
    }
    const ticket = generation;
    function failed(error) {
      if (ticket !== generation) return;
      if (error.code === 1) {
        clearWatch();
        unavailable('Location blocked', 'Allow location for this site in browser settings, then retry.');
      } else
        unavailable(
          error.code === 3 ? 'GPS timed out' : 'Location unavailable',
          'Check location services or try outdoors.',
        );
    }
    function update({ coords, timestamp }) {
      if (ticket !== generation || timestamp < lastTime) return;
      clearTimeout(timer);
      lastTime = timestamp;
      const remaining = maxAge - (Date.now() - timestamp);
      const stale = () => {
        if (ticket === generation)
          unavailable('GPS signal is stale', 'Waiting for a fresh location. Retry to reconnect.');
      };
      if (!(remaining > 0)) return stale();
      if (![coords.latitude, coords.longitude, coords.accuracy].every(Number.isFinite) || coords.accuracy < 0)
        return failed({ code: 2 });
      const at = projectFix(coords);
      if (at[0] < -980 || at[0] > 1060 || at[1] < -1130 || at[1] > 575) {
        unavailable(
          'Outside the KU map',
          'Live guidance is available on campus. Preview a route from Main Gate.',
        );
        return;
      }
      const first = !fix || (fix.accuracy > 50 && coords.accuracy <= 50);
      fix = { at, accuracy: coords.accuracy };
      timer = setTimeout(stale, remaining);
      status = null;
      refresh();
      if (following) center(first);
      else draw();
    }
    try {
      watch = navigator.geolocation.watchPosition(update, failed, {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 16000,
      });
    } catch {
      failed({ code: 1 });
    }
  }
  function start(place) {
    panel.hidden = false;
    layer.removeAttribute('hidden');
    destination = place;
    routeFrom = place ? network.to(place) : null;
    locate();
  }
  $('#fromGate').onclick = () => {
    clearWatch();
    status = null;
    preview = true;
    fix = { at: [gate.x, gate.z], accuracy: 0 };
    refresh();
    if (route) fit();
    else {
      center(true);
      choose();
    }
  };
  $('#destination').onclick = choose;
  $('#endGps').onclick = exit;
  $('#recenter').onclick = () => center(true);
  $('#fitRoute').onclick = fit;
  $('#retryGps').onclick = locate;
  window.addEventListener('pagehide', () => {
    if (!panel.hidden) exit();
  });

  // Project at draw time so routes stay registered while panning, zooming
  // and tilting. Clip the route against the camera near plane before division.
  const v = new Vector3();
  const segments = [];
  function overlapsRoute(left, right, top, bottom) {
    // Test each label rectangle against the projected line and markers.
    return segments.some(([x, y, u, v]) => {
      const dx = u - x,
        dz = v - y;
      const w = (right - left) / 2 + 13,
        h = (bottom - top) / 2 + 13;
      const a = (x + u - left - right) / 2,
        b = (y + v - top - bottom) / 2;
      return (
        Math.abs(a) <= w + Math.abs(dx) / 2 &&
        Math.abs(b) <= h + Math.abs(dz) / 2 &&
        Math.abs(a * dz - b * dx) <= w * Math.abs(dz) + h * Math.abs(dx)
      );
    });
  }
  function project() {
    segments.length = 0;
    const screen = ([x, z], height = 0.3) =>
      v.set(x, height, z).applyMatrix4(camera.matrixWorldInverse).clone();
    function pixel(point) {
      v.copy(point).applyMatrix4(camera.projectionMatrix);
      return [Math.round(((v.x + 1) * innerWidth) / 2), Math.round(((1 - v.y) * innerHeight) / 2)];
    }
    function path(points, height) {
      let result = '',
        last = null;
      for (const p of points) {
        const next = screen(p, height);
        if (last && Math.min(last.z, next.z) < -camera.near) {
          const clip = (a, b) =>
            a.z <= -camera.near ? a : a.clone().lerp(b, (-camera.near - a.z) / (b.z - a.z));
          const from = pixel(clip(last, next)),
            to = pixel(clip(next, last));
          segments.push([...from, ...to]);
          result += 'M' + from + 'L' + to;
        }
        last = next;
      }
      return result;
    }
    function mark(id, at, y) {
      const point = at && screen(at, y);
      const visible = point && point.z < -camera.near;
      $(id).style.display = visible ? '' : 'none';
      if (visible) {
        const [x, z] = pixel(point);
        segments.push([x, z, x, z - (id === '#finishPin' ? 34 : 0)]);
        $(id).setAttribute('transform', 'translate(' + x + ',' + z + ')');
      }
    }
    const line = route ? path(route.points) : '';
    $('#routeLine').setAttribute('d', line);
    $('#routeEdge').setAttribute('d', line);
    mark('#roadStart', route?.points[0]);
    mark('#roadEnd', route?.points.at(-1));
    mark('#finishPin', destination && [destination.x, destination.z], destination?.h);
    mark('#userPoint', fix && !preview && fix.at);
    let ring = '';
    if (fix && !preview && fix.accuracy > 0 && fix.accuracy <= 100) {
      const points = Array.from({ length: 48 }, (_, i) => {
        const a = (i * Math.PI) / 24;
        return screen([fix.at[0] + Math.cos(a) * fix.accuracy, fix.at[1] + Math.sin(a) * fix.accuracy]);
      });
      if (points.every((p) => p.z < -camera.near)) ring = 'M' + points.map(pixel).join('L') + 'Z';
    }
    $('#accuracyRing').setAttribute('d', ring);
  }
  return {
    start,
    stop,
    select,
    project,
    overlapsRoute,
    resize,
    pan() {
      following = false;
      overview = false;
    },
  };
}
