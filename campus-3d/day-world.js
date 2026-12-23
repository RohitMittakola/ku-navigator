import * as T from 'three';
import { makeCampus } from './model.js';
import { makeCollision } from './travel.js';
import { floorHeight } from './interiors.js';
import { distance } from './routing.js';
import { paths } from './footpaths.js';
import { makeRoom, chai, thali } from './sets.js';
import { student, node } from './student.js';
import { at, spot, stall, day, studies } from './timetable.js';
import { skyLight } from './surfaces.js';
const { PI, sin, cos, hypot, atan2, min, max } = Math,
  clamp = T.MathUtils.clamp;
const $ = (s) => document.querySelector(s);
const lowMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function outdoors() {
  const scene = new T.Scene(),
    collision = makeCollision(),
    campus = makeCampus(scene, collision);
  const height = (x, z) => floorHeight(x, z, campus.terrain);
  const kiosk = chai(scene);
  kiosk.position.set(stall[0], height(...stall), stall[1]);
  kiosk.rotation.y = spot.gate1.a;
  collision.box(...stall, 5, 2.52, kiosk.rotation.y);
  const meals = [false, true].map((lunch) => {
    const tray = thali(scene, lunch),
      [x, z] = at('mess', -3.2, 20);
    tray.position.set(x, 0.948, z);
    tray.rotation.y = spot.mess.a;
    return tray;
  });
  const skyGeo = new T.SphereGeometry(700, 40, 48),
    pos = skyGeo.attributes.position;
  const colors = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  skyGeo.setAttribute('color', colors);
  const sky = new T.Mesh(
    skyGeo,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false }),
  );
  skyLight(sky.material, campus.grainMap);
  sky.renderOrder = -1;
  const sun = new T.DirectionalLight(),
    ambient = new T.HemisphereLight(0xf0f5ff, 0xf0d9b4, 1.6);
  const fill = new T.DirectionalLight(0xebf8ff, 0.77);
  fill.position.set(-4, 4, 5);
  const pool = new T.PointLight(0xffdd9d, 0, 19);
  const points = [];
  for (let i = 0; i < 1100; i++) {
    const a = i * 2.39996,
      b = 0.03 + ((i * 47) % 797) / 510;
    points.push(610 * cos(a) * cos(b), 610 * sin(b), 610 * sin(a) * cos(b));
  }
  const stars = new T.Points(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(points, 3)),
    new T.PointsMaterial({ color: 0xfff6dc, size: 1.7, sizeAttenuation: false, fog: false }),
  );
  sky.add(stars);
  scene.add(sky, sun, ambient, fill, pool);
  function light(time) {
    const h = Number(time.slice(0, 2)) + Number(time.slice(3)) / 60;
    const dawn = h < 7,
      dusk = h >= 17.3,
      dark = h >= 18.4;
    const [ground, blue, color, intensity] = dark
      ? [0x566286, 0x101633, 0xbad6ff, 0.36]
      : dusk
        ? [0xffb680, 0x68689d, 0xff984f, 2.4]
        : dawn
          ? [0xffdbab, 0x729ece, 0xffbf76, 2.54]
          : [0xe1ebec, 0x488eca, 0xfff3db, 2.42];
    ambient.intensity = dark ? 0.64 : dusk ? 1.17 : 1.62;
    ambient.color.set(dark ? 0xadc4ff : 0xf1f6ff);
    fill.intensity = dark ? 0.28 : 0.8;
    pool.intensity = dark ? 38 : dusk ? 12 : 0;
    sun.color.set(color);
    sun.intensity = intensity;
    sun.position.set(h > 13 ? -1 : 1, dawn || dusk ? 0.43 : 1.4, 0.62);
    scene.fog = new T.FogExp2(ground, dark ? 0.006 : 0.0033);
    const c = new T.Color(),
      top = new T.Color(blue);
    for (let i = 0; i < colors.count; i++) {
      c.set(ground).lerp(top, clamp(pos.getY(i) / 390, 0, 1) ** 0.72);
      colors.setXYZ(i, c.r, c.g, c.b);
    }
    colors.needsUpdate = true;
    stars.visible = dark;
  }
  return { scene, collision, campus, height, light, sky, pool, meals };
}

export function world(notify) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const canvas = renderer.domElement,
    cam = new T.PerspectiveCamera(54, 1, 0.045, 810);
  $('#world').append(canvas);
  function resize() {
    cam.aspect = innerWidth / innerHeight;
    cam.fov = cam.aspect < 0.8 ? 68 : 54;
    cam.updateProjectionMatrix();
    renderer.setPixelRatio(min(devicePixelRatio, 1.55, Math.sqrt(2050000 / (innerWidth * innerHeight))));
    renderer.setSize(innerWidth, innerHeight);
  }
  resize();
  window.addEventListener('resize', resize);
  const rooms = { dorm: makeRoom('dorm') };
  let room = rooms.dorm,
    zone = 'dorm',
    player = [0, 0],
    goal = [0, 0],
    yaw = 0,
    lift = 0.31,
    shot = 'title',
    quest;
  const hero = student(room.scene),
    friends = [student(room.scene, 1), student(room.scene, 2)];
  let auto = [],
    running = false,
    travel = paths(),
    walk = [],
    drag,
    elapsed = 0;
  const raceAngle = spot.ground.a;
  function race(seconds) {
    friends.forEach((a, i) => {
      const run = min(64, seconds * (i ? 5.13 : 6.83));
      const p = at('ground', 43 + (i ? 1 : -1) * 1.55, -30 + run);
      seat(a, p, raceAngle, 'stand');
    });
  }
  const keys = new Set(),
    joy = [0, 0];
  const marker = node(room.scene),
    gold = new T.MeshBasicMaterial({ color: 0xffcf43, side: T.DoubleSide });
  const ring = new T.Mesh(new T.RingGeometry(0.62, 0.72, 40), gold);
  ring.rotation.x = -PI / 2;
  const jewel = new T.Mesh(new T.OctahedronGeometry(0.23), gold);
  marker.add(ring, jewel);
  const lightRing = new T.Mesh(
    new T.CircleGeometry(0.62, 40),
    new T.MeshBasicMaterial({ color: 0xffca40, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  lightRing.rotation.x = -PI / 2;
  marker.add(lightRing);
  const height = (x, z) => (zone === 'ku' ? room.height(x, z) : 0);
  const ground = (object, [x, z], angle) => {
    room.scene.add(object);
    object.position.set(x, height(x, z), z);
    object.rotation.y = angle;
  };
  function face([x, z]) {
    yaw = atan2(player[0] - x, player[1] - z);
    hero.root.rotation.y = yaw + PI;
  }
  function locate(p) {
    player = p;
    ground(hero.root, p, hero.root.rotation.y);
  }
  function seat(actor, i, angle, pose) {
    actor.root.visible = true;
    ground(actor.root, i, angle);
    actor.pose(pose, true);
  }
  function reset() {
    shot = '';
    locate(player);
    hero.pose('stand', true);
    for (const friend of friends) friend.root.visible = false;
    if (rooms.ku) for (const tray of rooms.ku.meals) tray.visible = false;
    if (quest.id === 'track' || quest.id === 'sprint') race(elapsed);
    if (zone === 'class' || zone === 'lab') {
      friends.forEach((a, i) => seat(a, [2.5 + i, -1.518], PI, zone === 'lab' ? 'study' : 'sit'));
    } else if (zone === 'ku' && quest.id === 'tea') {
      friends.forEach((a, i) =>
        seat(a, at('gate1', -11 + (i ? 1 : -1) * 1.05, -8.73), spot.gate1.a + (i ? -1.25 : 1.25), 'stand'),
      );
    }
  }
  function show(kind) {
    shot = kind;
    if (kind === 'title' || kind === 'sleep') {
      seat(hero, [2.71, -1.92], 0, 'sleep');
    } else if (kind === 'tea') {
      seat(hero, at('gate1', -11, -8.88), spot.gate1.a, 'stand');
      for (const a of [hero, ...friends]) a.pose('tea');
    } else if (kind === 'breakfast' || kind === 'lunch') {
      room.meals[+(kind === 'lunch')].visible = true;
      seat(hero, at('mess', -4.08, 20), spot.mess.a + PI / 2, 'sit');
      friends.forEach((a, i) =>
        seat(a, at('mess', i ? -4.08 : -2.32, i ? 19.11 : 20), spot.mess.a + ((i ? 1 : -1) * PI) / 2, 'eat'),
      );
      hero.pose('eat');
    } else {
      seat(hero, [1.5, -1.518], PI, 'stand');
      hero.pose(kind === 'class' ? 'sit' : 'study');
    }
  }
  function enter(state, spawn) {
    stop();
    quest = studies[state.side] || day[state.stage];
    zone = quest.zone;
    elapsed = quest.id === 'sprint' ? state.sprint || 0 : 0;
    const key = zone === 'dorm' && quest.id === 'sleep' ? 'night' : zone;
    if (!rooms[key]) {
      rooms[key] = zone === 'ku' ? outdoors() : makeRoom(zone, key === 'night');
      if (zone === 'ku') travel = paths(rooms.ku.campus);
    }
    room = rooms[key];
    if (zone === 'ku') room.light(day[state.stage].time);
    if (zone === 'dorm') {
      room.bag.visible = !state.gear.includes('bag') || key === 'night';
      room.setTime(day[state.stage].time);
      room.ambient.intensity = key === 'night' ? 0.57 : 1.36;
      room.lamp.intensity = key === 'night' ? 7 : 13;
    }
    hero.wear(state.ready && key !== 'night', key === 'night' ? [] : state.gear);
    player = room.collision.landing(...(spawn || player));
    goal = room.collision.landing(...quest.pos);
    reset();
    face(goal);
    lift = 0.31;
    ground(marker, goal, 0);
    marker.position.y += 0.08;
    walk = [];
    refresh();
  }
  function stop() {
    auto = [];
    keys.clear();
    joy.fill(0);
    $('#stick span').style.transform = '';
    drag = null;
  }
  function gap() {
    return distance(player, goal);
  }
  function near() {
    return gap() < (zone === 'ku' ? (quest.id === 'sprint' ? 1.7 : 2.6) : 1.28);
  }
  function follow(ride = false) {
    if (auto.length && !ride) {
      auto = [];
      refresh();
      return;
    }

    auto = travel(player, goal, room.collision, zone !== 'ku') || [];
    if (!auto.length) {
      if (zone !== 'ku') return notify('Move into the aisle and try again.');
      if (!ride) return notify('No clear path here. Try a nearby campus road.');
      // An isolated point may be unreachable on the campus road graph.
      // Place the rider on an unobstructed approach on the destination side.
      for (let r = 12; r > 0; r -= 2)
        for (let k = 0; k < 12; k++) {
          const p = [goal[0] + r * sin(k * 0.524), goal[1] + r * cos(k * 0.524)];
          if (!room.collision.clear(...p)) continue;
          const path = travel(p, goal, room.collision, false);
          if (path) {
            locate(p);
            auto = path;
            face(auto[0]);
            notify('Campus shuttle · Walk the last few metres');
            refresh();
            return;
          }
        }
      return notify('No clear path here. Move onto a road and try again.');
    }
    if (ride) {
      let total = 0;
      for (let i = auto.length - 1; i >= 0; i--) {
        const a = auto[i - 1] || player,
          b = auto[i],
          length = distance(a, b);
        if (total + length >= 9) {
          const f = (9 - total) / length;
          locate([b[0] + (a[0] - b[0]) * f, b[1] + (a[1] - b[1]) * f]);
          auto = auto.slice(i);
          face(b);
          notify('Campus shuttle · Last stop');
          break;
        }
        total += length;
      }
    }
    refresh();
  }
  function refresh() {
    $('#skip').hidden = zone !== 'ku' || gap() < 80 || quest.id === 'sprint';
    $('#act').classList.toggle('travelling', auto.length > 0);
    const text = auto.length ? 'Stop walking' : near() ? quest.action : 'Follow path';
    if ($('#act span').textContent !== text) $('#act span').textContent = text;
    $('#miniMap').hidden = zone !== 'ku';
    marker.visible = !shot;
    $('#aim').hidden = !!shot || near();
  }

  function move(dt) {
    let side =
      joy[0] +
      Number(keys.has('KeyD') || keys.has('ArrowRight')) -
      Number(keys.has('KeyA') || keys.has('ArrowLeft'));
    let forward =
      joy[1] +
      Number(keys.has('KeyW') || keys.has('ArrowUp')) -
      Number(keys.has('KeyS') || keys.has('ArrowDown'));
    const old = player,
      [x, z] = player;
    let facing;
    if (side || forward) {
      auto = [];
      const fast = running || keys.has('ShiftLeft') || keys.has('ShiftRight');
      const step =
        ((zone === 'ku' ? (fast ? 7.8 : 3.85) : fast ? 4 : 2.4) * dt) / max(1, hypot(side, forward));
      const dx = (side * cos(yaw) - forward * sin(yaw)) * step,
        dz = (-side * sin(yaw) - forward * cos(yaw)) * step;
      let X = x,
        Z = z;
      const n = Math.ceil(hypot(dx, dz) / 0.13);
      for (let i = 0; i < n; i++) {
        if (room.collision.clear(X + dx / n, Z)) X += dx / n;
        if (room.collision.clear(X, Z + dz / n)) Z += dz / n;
      }
      locate([X, Z]);
    } else if (auto.length) {
      let left = dt * (zone === 'ku' ? (quest.id === 'sprint' ? 5.6 : running ? 9 : 6.6) : 2.8);
      while (left > 0 && auto.length) {
        const p = auto[0],
          d = distance(player, p);
        if (d <= left) {
          locate(auto.shift());
          left -= d;
        } else {
          locate(player.map((v, i) => v + ((p[i] - v) * left) / d));
          left = 0;
        }
      }
      const landmark = {
        lecture: 'mca',
        lab: 'mca',
        cross: 'sdlce',
        office: 'admin',
        hall: 'auditorium',
        home: 'babu',
        return: 'babu',
        books: 'library',
        math: 'math',
        tea: 'gate1',
        read: 'library',
        online: 'digital',
      }[quest.id];
      if (!drag && !auto.length && landmark) {
        yaw = spot[landmark].a;
        facing = yaw + PI;
      } else if (!drag) {
        const angle = atan2(x - player[0], z - player[1]) - yaw;
        yaw += atan2(sin(angle), cos(angle)) * min(1, dt * 8);
      }
    }
    const length = distance(old, player);
    if (length > 0.0001) {
      hero.root.rotation.y = facing ?? atan2(player[0] - x, player[1] - z);
      if (!walk.length || distance(player, walk.at(-1)) > 4) walk.push(player);
      if (walk.length > 480) walk.shift();
    }
    return length;
  }
  function drawMap(c, full = false) {
    const ctx = c.getContext('2d'),
      { ground, span } = room.campus;
    const w = c.width,
      h = c.height,
      scale = full ? w / 1820 : w / 172;
    const [x, z] = full ? [90, -105] : player;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);
    ctx.translate(-x, -z);
    ctx.drawImage(ground, -span / 2, -span / 2 - 160, span, span);
    ctx.fillStyle = '#18354c26';
    ctx.fillRect(-1300, -1300, 2600, 2600);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    function route(vertices, color, dash = []) {
      ctx.beginPath();
      ctx.setLineDash(dash.map((d) => d / scale));
      vertices.forEach((p) => ctx.lineTo(...p));
      ctx.strokeStyle = color;
      ctx.lineWidth = 5 / scale;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (full)
      route(
        day.filter((t) => t.zone === 'ku').map((t) => t.pos),
        '#11263980',
        [6, 11],
      );
    route([...walk, player], '#147b76');
    route([player, ...(auto.length ? auto : [goal])], '#fff4a1', [9, 9]);
    function dot([x, z], color, r) {
      ctx.beginPath();
      ctx.arc(x, z, r / scale, 0, PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 4 / scale;
      ctx.strokeStyle = '#162e40';
      ctx.stroke();
    }
    if (full) {
      const labels = {
        babu: 'Babu Hostel',
        mca: 'Informatics',
        mess: 'Mess',
        ground: 'Ground',
        admin: 'Admin',
        library: 'Library',
        digital: 'Digital',
        math: 'Maths',
        gate1: 'Chai',
        sdlce: 'KU Cross',
        auditorium: 'Auditorium',
      };
      ctx.font = 'bold ' + 23 / scale + 'px Arial';
      ctx.lineWidth = 7 / scale;
      for (const [key, text] of Object.entries(labels)) {
        let p = spot[key];
        const dx = ({ admin: -90, library: -66, digital: 18, math: 22 }[key] ?? 18) / scale;
        const dz = ({ admin: 13, library: 62, digital: -12, math: 19 }[key] ?? 6) / scale;
        ctx.strokeStyle = '#fff9e8';
        ctx.fillStyle = '#162e40';
        ctx.strokeText(text, p.x + dx, p.z + dz);
        ctx.fillText(text, p.x + dx, p.z + dz);
        dot([p.x, p.z], '#fff5b1', 6);
      }
    }
    dot(goal, '#ffbf31', 13);
    ctx.translate(...player);
    ctx.rotate(-yaw);
    ctx.scale(1 / scale, 1 / scale);
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.lineTo(15, 16);
    ctx.lineTo(0, 10);
    ctx.lineTo(-15, 16);
    ctx.closePath();
    ctx.fillStyle = '#167afe';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'white';
    ctx.stroke();
  }
  let lastMap = 0;
  const pin = new T.Vector3();
  function render(time, dt, play) {
    const moved = play ? move(dt) : 0;
    const [x, z] = player,
      y = height(x, z),
      portrait = cam.aspect < 0.82;
    hero.tick(time, moved);
    const sprint = quest?.id === 'sprint';
    if (sprint && play) {
      elapsed += dt;
      race(elapsed);
    }
    friends.forEach((a, i) =>
      a.tick(time, sprint && play && elapsed * (i ? 5.13 : 6.83) < 64 ? dt * (i ? 5.13 : 6.83) : 0),
    );
    if (room.fan && !lowMotion) room.fan.rotation.y = time * 0.003;
    marker.visible = !shot;
    jewel.visible = !near();
    jewel.position.y = 1.46 + (lowMotion ? 0 : sin(time * 0.003) * 0.095);
    jewel.rotation.y = time * 0.001;
    function frame(p, q) {
      cam.position.set(...p);
      cam.lookAt(...q);
    }
    function outsideFrame(id, u, h, v, a, b, c) {
      const [X, Z] = at(id, u, v),
        [U, V] = at(id, a, c);
      frame([X, h, Z], [U, b, V]);
    }
    if (shot === 'title' || shot === 'sleep') {
      if (portrait) frame([0.65, 2.65, 0.68], [2.59, 0.35, -1.4]);
      else if (shot === 'sleep') frame([0.74, 2.14, 1.42], [3.48, 1.04, -1.96]);
      else frame([-0.13, 2.19, 1.2], [1.37, 1.22, -1.93]);
    } else if (shot === 'tea') {
      outsideFrame(
        'gate1',
        -10,
        1.99,
        portrait ? -3.8 : -3.83,
        portrait ? -11 : -9.81,
        portrait ? 0.56 : 1.65,
        -9.55,
      );
    } else if (shot === 'breakfast' || shot === 'lunch') {
      outsideFrame(
        'mess',
        -4.14,
        1.91,
        portrait ? 22.92 : 22.37,
        portrait ? -3.35 : -2.67,
        portrait ? 0.54 : 1.12,
        19.93,
      );
    } else if (shot)
      frame(
        [portrait ? -0.17 : -0.69, 2.28, portrait ? 1.96 : 2.17],
        [portrait ? 2.41 : 3.06, portrait ? 0.24 : 1.43, -2.43],
      );
    else {
      const outside = zone === 'ku',
        r = (outside ? 4.55 : 3.01) * (portrait ? 1.13 : 1);
      let d = r;
      if (outside) {
        for (let i = 0.32; i < r; i += 0.18)
          if (!room.collision.clear(x + sin(yaw) * i, z + cos(yaw) * i)) {
            d = max(0.55, i - 0.12);
            break;
          }
      }
      const bound = (v, w) => (outside ? v : clamp(v, -w + 0.32, w - 0.32));
      const cx = bound(x + sin(yaw) * d, room.w),
        cz = bound(z + cos(yaw) * d, room.d);
      const actual = hypot(cx - x, cz - z);
      hero.root.visible = actual > 0.93;
      const eye = actual < 1.2 ? 1.61 : 1.12;
      frame(
        [cx, min(y + (outside ? 9 : 3.34), y + eye + lift * actual), cz],
        [x - sin(yaw) * 0.58, y + eye, z - cos(yaw) * 0.58],
      );
    }
    if (shot) hero.root.visible = true;
    if (zone === 'ku') {
      room.sky.position.copy(cam.position);
      room.pool.position.set(x, y + 3, z);
    }
    if (play) {
      refresh();
      if (zone === 'ku' && time - lastMap > 125) {
        drawMap($('#miniMap canvas'));
        lastMap = time;
      }
      if (!$('#aim').hidden) {
        cam.updateMatrixWorld();
        pin.copy(marker.position);
        pin.y += 1.86;
        pin.project(cam);
        const a = atan2(goal[0] - x, z - goal[1]) + yaw;
        const off = pin.z > 1 || Math.abs(pin.x) > 0.9;
        $('#aim span').textContent = off ? (sin(a) > 0 ? '▶' : '◀') : '◆';
        $('#aim b').textContent = Math.ceil(gap()) + ' m';
        $('#aim').style.left =
          clamp((off ? (sin(a) > 0 ? 0.94 : 0.06) : pin.x / 2 + 0.5) * innerWidth, 48, innerWidth - 48) +
          'px';
        $('#aim').style.top =
          clamp(
            (off ? 0.51 : 0.46 - pin.y * 0.5) * innerHeight,
            min(188, innerHeight * 0.44),
            innerHeight - 125,
          ) + 'px';
      }
    }
    renderer.render(room.scene, cam);
  }
  // Render only the game world. No device camera or personal photos are used.
  function snapshot(landmark) {
    const p = spot[landmark],
      [x, z] = goal,
      y = height(x, z);
    const pos = (u, v) => [x + u * cos(p.a) + v * sin(p.a), z + v * cos(p.a) - u * sin(p.a)];
    const [cx, cz] = pos(0, 3.37);
    const lens = new T.PerspectiveCamera(49, 1.6, 0.08, 810);
    lens.position.set(cx, y + 1.31, cz);
    lens.lookAt(x, y + 1.9, z);
    const oldYaw = hero.root.rotation.y,
      wasVisible = hero.root.visible;
    seat(hero, goal, p.a, 'stand');
    friends.forEach((a, i) => seat(a, pos(i ? 0.89 : -0.89, 0.13), p.a + (i ? -0.21 : 0.21), 'wave'));
    for (const actor of [hero, ...friends]) actor.tick(performance.now());
    marker.visible = false;
    room.sky.position.copy(lens.position);
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 400;
    const ctx = c.getContext('2d');
    renderer.render(room.scene, lens);
    ctx.drawImage(canvas, 0, 0, c.width, c.height);
    hero.root.rotation.y = oldYaw;
    hero.root.visible = wasVisible;
    reset();
    return c.toDataURL('image/jpeg', 0.88);
  }
  function controls(active) {
    const stick = $('#stick');
    let finger;
    stick.onpointerdown = (e) => {
      if (!active()) return;
      stick.setPointerCapture(e.pointerId);
      finger = e.pointerId;
      stick.onpointermove(e);
    };
    stick.onpointermove = (e) => {
      if (e.pointerId !== finger) return;
      const b = stick.getBoundingClientRect(),
        x = e.clientX - b.x - b.width / 2,
        y = e.clientY - b.y - b.height / 2;
      const r = b.width * 0.3,
        l = max(r, hypot(x, y));
      joy[0] = x / l;
      joy[1] = -y / l;
      $('#stick span').style.transform = 'translate(' + (x * r) / l + 'px,' + (y * r) / l + 'px)';
    };
    stick.onlostpointercapture = () => {
      finger = null;
      joy.fill(0);
      $('#stick span').style.transform = '';
    };
    canvas.onpointerdown = (e) => {
      if (!active()) return;
      canvas.setPointerCapture(e.pointerId);
      drag = [e.pointerId, e.clientX, e.clientY];
    };
    canvas.onpointermove = (e) => {
      if (drag?.[0] !== e.pointerId) return;
      yaw -= (e.clientX - drag[1]) * 0.006;
      lift = clamp(lift + (e.clientY - drag[2]) * 0.004, -0.09, 0.94);
      drag = [e.pointerId, e.clientX, e.clientY];
    };
    canvas.onlostpointercapture = () => (drag = null);
    $('#run').onclick = () => {
      running = !running;
      $('#run').classList.toggle('active', running);
      $('#run').setAttribute('aria-pressed', running);
    };
    window.addEventListener('keydown', (e) => {
      if (active()) keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));
    window.addEventListener('blur', stop);
  }
  for (const friend of friends) friend.root.visible = false;
  show('title');
  return {
    snapshot,
    enter,
    controls,
    show,
    reset,
    drawMap,
    stop,
    render,
    follow,
    near,
    going: () => !!auto.length,
    position: () => player,
  };
}
