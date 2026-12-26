import { floorHeight } from './interiors.js';
import * as T from 'three';
import { places } from './places.js';
const $ = (s) => document.querySelector(s);
const { sin, cos, hypot, PI } = Math;
const clamp = T.MathUtils.clamp;
const eye = 1.67;
const unit = 16;
const cell = (x) => Math.floor(x / unit);

// Only nearby ground-level obstacles need testing on each step.
export function makeCollision() {
  const grid = new Map();
  const key = (x, z) => x * 1000 + z;
  function add(x, z, w, d, test) {
    for (let a = cell(x - w); a <= cell(x + w); a++)
      for (let b = cell(z - d); b <= cell(z + d); b++) {
        const id = key(a, b);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(test);
      }
  }
  function box(x, z, w, d, yaw, minY = -Infinity, maxY = Infinity) {
    const C = cos(yaw),
      S = sin(yaw),
      u = w / 2 + 0.36,
      v = d / 2 + 0.36;
    add(
      x,
      z,
      Math.abs(u * C) + Math.abs(v * S),
      Math.abs(v * C) + Math.abs(u * S),
      (X, Z, Y = 0) =>
        Y >= minY &&
        Y <= maxY &&
        Math.abs((X - x) * C - (Z - z) * S) < u &&
        Math.abs((X - x) * S + (Z - z) * C) < v,
    );
  }
  function polygon(poly) {
    const xs = poly.map((p) => p[0]),
      zs = poly.map((p) => p[1]);
    const w = (Math.max(...xs) - Math.min(...xs)) / 2,
      d = (Math.max(...zs) - Math.min(...zs)) / 2;
    add(Math.min(...xs) + w, Math.min(...zs) + d, w, d, (x, z) => {
      let inside = false;
      for (let j = 0, k = poly.length - 1; j < poly.length; k = j++) {
        const [a, b] = poly[j],
          [c, d] = poly[k];
        if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside;
      }
      return inside;
    });
    // Give the walker a shoulder-width margin along the exterior.
    poly.forEach(([a, b], i) => {
      const [c, d] = poly[(i + 1) % poly.length];
      box((a + c) / 2, (b + d) / 2, hypot(c - a, d - b), 0.1, Math.atan2(b - d, c - a));
    });
  }
  function clear(x, z, y = 0) {
    return (
      Math.abs(x - 40) <= 1020 &&
      z >= -1130 &&
      z <= 575 &&
      !grid.get(key(cell(x), cell(z)))?.some((test) => test(x, z, y))
    );
  }
  function landing(x, z, y = 0) {
    x = clamp(x, -980, 1060);
    z = clamp(z, -1130, 575);
    if (clear(x, z, y)) return [x, z];
    for (let r = 1; r < 120; r++)
      for (let a = 0; a < 2 * PI; a += 1 / r) {
        const u = x + r * sin(a),
          v = z + r * cos(a);
        if (clear(u, v, y)) return [u, v];
      }
    return [-145, -325];
  }
  return { box, polygon, clear, landing };
}

export function nearest({ x, z }) {
  return places.reduce((prev, p) => (hypot(p.x - x, p.z - z) < hypot(prev.x - x, prev.z - z) ? p : prev));
}

export function makeTravel(canvas, collision, campus, paint, dismiss, scene) {
  const camera = new T.PerspectiveCamera(65, 1, 0.075, 1800);
  const pos = new T.Vector3();
  let glance = 0,
    tilt = 0;
  const following = () => mode === 'walk' && shared?.active;
  let shared,
    room = null,
    outside = null,
    floorY = 0,
    jump = 0,
    velocity = 0,
    driftX=0,driftZ=0,
    lastDraw = 0;
  const obstacles = () => room?.collision || collision;
  const height = (x, z, y = floorY) => (room ? room.height?.(x, z, y) ?? 0 : floorHeight(x, z, campus.terrain));
  function jumpNow() {
    if (mode !== 'walk' || jump > 0 || velocity || !shared?.active || document.querySelector('dialog[open]'))
      return;
    velocity = 4.05;
    shared.stand();
    kick();
  }
  $('#jump').onclick = jumpNow;
  function exitRoom() {
    if (!room) return;
    pos.copy(outside);
    room = null;
    floorY = floorHeight(pos.x, pos.z, campus.terrain);
    document.body.classList.remove('indoors');
    $('#leaveRoom').hidden = true;
    if (!shared.active) $('#moves').hidden = true;
  }
  function enterRoom(next, at, heading = 0, spawnY = 0) {
    stop();
    pointTo(null);
    if (!room) outside = pos.clone();
    room = next;
    floorY = next.height?.(at[0], at[1], spawnY) ?? 0;
    const [x, z] = room.collision.landing(...at, floorY);
    floorY = next.height?.(x, z, floorY) ?? 0;
    pos.set(x, eye + floorY, z);
    yaw = heading;
    bodyHeading = heading;
    pitch = 0;
    glance = tilt = 0;
    jump = velocity = 0;
    document.body.classList.add('indoors');
    $('#leaveRoom').hidden = false;
    $('#moves').hidden = false;
    shared.nearby(pos, room);
    shared.stand();
    draw();
    kick();
  }
  const pointer = new T.Raycaster(),
    floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const goal = new T.Mesh(
    new T.RingGeometry(0.39, 0.65, 36),
    new T.MeshBasicMaterial({ color: '#068562', side: T.DoubleSide }),
  );
  const rim = new T.Mesh(
    new T.RingGeometry(0.64, 0.76, 36),
    new T.MeshBasicMaterial({ color: '#fff9e1', side: T.DoubleSide }),
  );
  goal.rotation.x = -Math.PI / 2;
  goal.visible = false;
  goal.add(rim);
  scene.add(goal);
  let notice;
  function message(text) {
    clearTimeout(notice);
    $('#instructions').textContent =
      text ||
      (following()
        ? 'Drag to aim · Hold Eye or Alt to free-look'
        : mode === 'walk'
          ? 'Tap the ground to walk · Drag to look'
          : 'Drag to look around');
    if (text && !goal.visible) notice = setTimeout(() => message(), 2100);
  }
  function cancelGoal(note) {
    goal.visible = false;
    $('#halt').hidden = true;
    message(note);
  }
  function walkTo(event) {
    pointer.setFromCamera(
      { x: (2 * event.clientX) / innerWidth - 1, y: 1 - (2 * event.clientY) / innerHeight },
      camera,
    );
    floor.constant = -height(pos.x, pos.z);
    const dest = pointer.ray.intersectPlane(floor, new T.Vector3());
    if (!dest || dest.distanceTo(pos) > 100) {
      cancelGoal('Choose nearby ground to walk there');
      draw();
      return;
    }
    const parent = room?.scene || scene;
    if (goal.parent !== parent) parent.add(goal);
    goal.position.set(dest.x, 0.06 + height(dest.x, dest.z), dest.z);
    goal.visible = true;
    $('#halt').hidden = false;
    message('Walking · Tap another spot to redirect');
    draw();
    kick();
  }
  $('#halt').onclick = () => {
    cancelGoal();
    draw();
  };
  let mode = '',
    yaw = 0,
    bodyHeading = 0,
    pitch = 0,
    fast = false,
    joySprint = false,
    boosting = false,
    altFreeLook = false,
    frame = 0,
    previous = 0,
    drag = null;
  const stick = $('#joystick'),
    knob = $('#joystick span');
  const axes = { side: 0, ahead: 0, lift: 0 };
  const keys = new Set();
  const mini = $('#mini').getContext('2d');
  const hint = $('#nearby');
  let target = null;
  // Bearings point to the approach rather than through the centre of the building.
  const guide = $('#direction');
  const needle = $('#needle');
  const range = $('#turnTo small');
  const directionAngle = () => Math.atan2(target.x - pos.x, pos.z - target.z);
  $('#turnTo').onclick = () => {
    if (!target) return;
    stop();
    yaw = -directionAngle();
    pitch = 0.02;
    draw();
  };
  function pointTo(p) {
    const distance = p
      ? ({ phule: 41, newgirls: 29, ground: 0, rocks: 21, garden: 9, statue: 5, mast: 4 }[p.id] ??
        p.d / 2 + 7)
      : 0;
    target = p ? { x: p.x + distance * sin(p.a), z: p.z + distance * cos(p.a) } : null;
    guide.hidden = !p;
    if (p) {
      $('#turnTo strong').textContent = p.name;
      draw();
    }
  }
  $('#endGuide').onclick = () => {
    pointTo(null);
    draw();
  };
  let lastLabel = '',
    lastBearing = '',
    startPlace = null,
    origin = new T.Vector3(),
    miniBase = null,
    drawQueued = 0;
  const atStart = () => startPlace && hypot(pos.x - origin.x, pos.z - origin.z) < 8;
  function drawPlaceFootprint(ctx, p, fillStyle) {
    ctx.save();
    ctx.translate(p.x, p.z);
    ctx.rotate(-p.a);
    ctx.fillStyle = fillStyle;
    ctx.strokeStyle = '#617362';
    ctx.lineWidth = 0.8;
    if (p.id === 'women' || p.id === 'engineering') {
      for (const s of [-1, 1]) ctx.fillRect((s * p.w) / 2 - (s > 0 ? 10.5 : 0), -p.d / 2, 10.5, p.d);
      ctx.fillRect(-p.w / 2, p.d / 2 - 10.5, p.w, 10.5);
    } else if (p.id === 'babu') {
      ctx.fillRect(-36, -6.5, 72, 13);
      for (const s of [-1, 1]) ctx.fillRect(s * 30 - 5, -24, 10, 18);
    } else if (p.id === 'engboys' || p.id === 'enggirls') {
      for (const s of [-1, 1]) ctx.fillRect(s * 23 - 6, -p.d / 2, 12, p.d);
      if (p.id === 'engboys') ctx.fillRect(-17, -18, 34, 11);
    } else if (['phule', 'newgirls'].includes(p.id)) {
      ctx.scale(p.w / 83, p.w / 83);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(20.9, 20.9);
        ctx.rotate(PI / 4);
        ctx.beginPath();
        ctx.rect(-14.8, -14.8, 29.6, 29.6);
        ctx.rect(-6.6, -6.6, 13.2, 13.2);
        ctx.fill('evenodd');
        ctx.stroke();
        ctx.restore();
        ctx.fillRect(-6, 12, 12, 14);
        ctx.rotate(PI / 2);
      }
      ctx.fillRect(-5.5, 25, 11, 9);
    } else if (p.id === 'canal') {
      ctx.fillStyle = '#999588';
      ctx.fillRect(-4.5, -20, 9, 40);
      ctx.strokeRect(-4.5, -20, 9, 40);
    } else if (p.id === 'rocks' || p.id === 'garden') {
      ctx.strokeStyle = '#596d44';
      ctx.strokeRect(-p.w / 2, -p.d / 2, p.w, p.d);
    } else if (p.id !== 'ground') {
      ctx.fillRect(-p.w / 2, -p.d / 2, p.w, p.d);
      ctx.strokeRect(-p.w / 2, -p.d / 2, p.w, p.d);
      if (p.id === 'pothana') ctx.fillRect(-24, -33, 12, 27);
    }
    if (!['ground', 'garden', 'canal', 'rocks', 'mast', 'statue'].includes(p.id)) {
      ctx.fillStyle = '#d77b22';
      ctx.fillRect(-2.4, p.d / 2 - 1.1, 4.8, 2.2);
    }
    ctx.restore();
  }
  function buildMinimap() {
    const base = document.createElement('canvas');
    base.width = base.height = 1024;
    const ctx = base.getContext('2d');
    const span = campus.span;
    ctx.drawImage(campus.ground, 0, 0, 1024, 1024);
    ctx.save();
    ctx.scale(1024 / span, 1024 / span);
    ctx.translate(span / 2, span / 2 + 160);
    for (const p of places) drawPlaceFootprint(ctx, p, '#fff9df');
    ctx.restore();
    return base;
  }
  function locator() {
    miniBase ??= buildMinimap();
    const size = mode === 'fly' ? Math.max(230, pos.y * 2.4) : 175;
    const scale = 360 / size;
    mini.save();
    mini.fillStyle = '#e6e3ca';
    mini.fillRect(0, 0, 360, 240);
    mini.translate(180, 120);
    mini.scale(scale, scale);
    mini.translate(-pos.x, -pos.z);
    const span = campus.span;
    mini.drawImage(miniBase, -span / 2, -span / 2 - 160, span, span);
    const place = atStart() ? startPlace : nearest(pos);
    drawPlaceFootprint(mini, place, '#176755');
    if (target) {
      const angle = directionAngle();
      const meters = Math.round(hypot(target.x - pos.x, target.z - pos.z));
      needle.style.transform = 'rotate(' + (angle + yaw) + 'rad)';
      const cardinal = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][(Math.round((angle * 4) / PI) + 8) % 8];
      range.textContent = meters < 4 ? 'At destination' : cardinal + ' · ' + meters + ' m straight line';
      mini.beginPath();
      mini.moveTo(pos.x, pos.z);
      mini.lineTo(target.x, target.z);
      mini.setLineDash([3, 2]);
      mini.lineWidth = 1.6;
      mini.strokeStyle = '#b74928';
      mini.stroke();
      mini.setLineDash([]);
      mini.beginPath();
      mini.arc(target.x, target.z, 3.4, 0, 2 * PI);
      mini.fillStyle = '#b74928';
      mini.fill();
    }
    if (goal.visible) {
      mini.strokeStyle = '#1d5b47';
      mini.lineWidth = 2 / scale;
      mini.beginPath();
      mini.moveTo(pos.x, pos.z);
      mini.lineTo(goal.position.x, goal.position.z);
      mini.stroke();
    }
    mini.restore();
    mini.save();
    mini.translate(180, 120);
    mini.rotate(-yaw);
    mini.fillStyle = '#1561de33';
    mini.beginPath();
    mini.moveTo(0, 0);
    mini.arc(0, 0, 76, -2.2, -0.94);
    mini.fill();
    mini.beginPath();
    mini.moveTo(0, -20);
    mini.lineTo(14, 15);
    mini.lineTo(0, 10);
    mini.lineTo(-14, 15);
    mini.closePath();
    mini.strokeStyle = 'white';
    mini.lineJoin = 'round';
    mini.lineWidth = 6;
    mini.stroke();
    mini.fillStyle = '#175dc6';
    mini.fill();
    mini.restore();
    const degrees = ((Math.round((-yaw * 180) / PI) % 360) + 360) % 360;
    const bearingText =
      ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8] + ' · ' + degrees + '°';
    if (bearingText !== lastBearing) {
      $('#bearing').textContent = bearingText;
      lastBearing = bearingText;
    }
    const label =
      mode === 'fly'
        ? Math.round(pos.y) + ' m high'
        : 'Near ' + (shared?.active ? shared.locationLabel(pos) : place.name);
    if (label !== lastLabel) {
      hint.textContent = label;
      lastLabel = label;
    }
  }
  function draw() {
    if (!mode) return;
    const groundY = height(pos.x, pos.z, floorY);
    floorY = groundY;
    pos.y = mode === 'walk' ? eye + groundY : Math.max(eye + groundY, pos.y);
    camera.position.copy(pos);
    const azimuth = yaw + glance,
      elevation = pitch + tilt;
    camera.rotation.set(elevation, azimuth, 0, 'YXZ');
    if (mode === 'walk' && shared?.active)
      shared.render(camera, pos, room, azimuth, elevation, jump, groundY, bodyHeading, boosting, yaw);
    paint(camera, azimuth, undefined, undefined, room?.scene);
    if (!room) locator();
    lastDraw = performance.now();
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 0.8 ? 81 : 65;
    camera.updateProjectionMatrix();
    draw();
  }
  function scheduleDraw() {
    if (drawQueued || !mode) return;
    drawQueued = requestAnimationFrame(() => {
      drawQueued = 0;
      if (!frame) draw();
    });
  }
  function stop() {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(drawQueued);
    frame = drawQueued = previous = 0;
    if (goal.visible) {
      cancelGoal();
      draw();
    }
    keys.clear();
    drag = null;
    glance = tilt = 0;
    joySprint = boosting = altFreeLook = false;
    driftX=driftZ=0;
    axes.side = axes.ahead = axes.lift = 0;
    knob.style.transform = '';
    stick.classList.remove('held', 'sprinting');
  }
  function switchSpeed(value) {
    fast = value;
    $('#sprint').setAttribute('aria-pressed', String(fast));
    $('#speed').classList.toggle('active', fast);
    $('#speed').setAttribute('aria-pressed', String(fast));
  }
  function start(next, place, from, inside = null) {
    stop();
    exitRoom();
    jump = velocity = 0;
    shared?.stand();
    if (shared?.active && next === 'walk') shared.resetView();
    switchSpeed(false);
    pointTo(null);
    const flying = next === 'fly';
    if (place) {
      yaw = place.a;
      const lateral =
        { admin: 11, guest: -6, canteen: 3, statue: 2, stop: 2, mess: -5.6, vidya: -3, ambedkar: 1 }[
          place.id
        ] ?? 0;
      const ground = place.id === 'ground';
      const distance = ground
        ? 0
        : place.d / 2 +
          ({
            buddha: 3.7,
            canal: 12,
            engineering: 18,
            women: 33,
            library: 32,
            auditorium: 37,
            vidya: 26,
            babu: 17,
            ambedkar: 17,
            phule: 12,
            canteen: 19,
            mess: 9.2,
            garden: 2,
            rocks: -2,
            stop: 11,
            statue: 10,
            mast: 35,
            gate1: 23,
            gate2: 23,
            admin: 34,
            pothana: 20,
            padmakshi: 19,
            vivekananda: 19,
            newgirls: 8,
          }[place.id] ?? Math.min(26, place.w * 0.55 + 4));
      pos.set(
        place.x + sin(yaw) * distance + cos(yaw) * lateral,
        eye,
        place.z + cos(yaw) * distance - sin(yaw) * lateral,
      );
      if (place.id !== 'mess') yaw += Math.atan2(lateral, distance);
      if (ground) yaw += PI / 2;
      pitch = ground
        ? 0.065
        : ({
            buddha: 0.085,
            canal: 0.005,
            women: 0.16,
            engineering: 0.12,
            phule: 0.175,
            newgirls: 0.23,
            rocks: 0.24,
            garden: -0.045,
            mast: 0.31,
            stop: 0.05,
            canteen: 0.042,
            mess: 0.09,
            admin: 0.075,
          }[place.id] ?? 0.135);
      if (inside) {
        const [u, v, turn, look] = inside;
        pos.set(
          place.x + u * cos(place.a) + v * sin(place.a),
          eye,
          place.z + v * cos(place.a) - u * sin(place.a),
        );
        yaw = place.a + turn;
        pitch = look;
      }
      if (flying) {
        pos.y = ground ? 50 : place.h + 32;
        pos.x += sin(yaw) * 24;
        pos.z += cos(yaw) * 24;
        pitch = -0.58;
      }
    } else if (from) {
      pos.copy(from.position);
      yaw = from.yaw;
      pitch = flying ? -0.6 : 0;
      if (flying) pos.y = 45;
    } else if (flying) {
      pos.y = Math.max(22, pos.y);
      pitch = -0.6;
    } else pitch = 0;
    if (!flying) {
      const [x, z] = collision.landing(pos.x, pos.z);
      floorY = floorHeight(x, z, campus.terrain);
      pos.set(x, eye + floorY, z);
    }
    if (place || from) {
      startPlace = place;
      origin.copy(pos);
    }
    mode = next;
    bodyHeading = yaw;
    if (following()) pitch = 0;
    message();
    $('#speedHint').textContent = matchMedia('(pointer: coarse)').matches
      ? flying
        ? 'Move with the stick · Arrows change height'
        : 'Move with the stick · Tap Fast to run'
      : flying
        ? 'WASD to move · Q / E for height · Shift to boost'
        : 'WASD to move · Q / E to turn · Shift to run';
    if (shared?.active && !flying)
      $('#speedHint').textContent = matchMedia('(pointer:coarse)').matches
        ? 'Push top of stick to Sprint · Jump · Crouch'
        : 'WASD move · Shift sprint · Space jump · C crouch · V POV';
    resize();
    kick();
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function tick(time) {
    frame = 0;
    if (!mode) return;
    const dt = Math.min(0.1, Math.max(0.001, (time - previous) / 1000));
    previous = time;
    const held = (...codes) => Number(codes.some((k) => keys.has(k)));
    const ahead = axes.ahead + held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown');
    let side = axes.side + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft');
    const lift = axes.lift + held('KeyE') - held('KeyQ');
    const flying = mode === 'fly';
    const peeking = (drag?.free || altFreeLook) && following();
    if (following() && !peeking && (glance || tilt)) {
      const decay = Math.exp(-dt * 12);
      glance *= decay;
      tilt *= decay;
      if (Math.abs(glance) + Math.abs(tilt) < 0.001) glance = tilt = 0;
    }
    const coasting=following()&&hypot(driftX,driftZ)>.03;
    if (!ahead && !side && !lift && !goal.visible && !velocity && !jump&&!coasting) {
      boosting = false;
      if (!flying && shared?.active) {
        if (shared.animating || time - lastDraw > 45) draw();
        frame = requestAnimationFrame(tick);
      } else if (!room && !reducedMotion.matches) {
        if (time-lastDraw > 55) draw();
        frame = requestAnimationFrame(tick);
      } else previous = 0;
      return;
    }
    if (!flying && shared?.active) {
      if (ahead || side || goal.visible) shared.stand();
      if (velocity || jump) {
        jump += velocity * dt - 6.5 * dt * dt;
        velocity -= 13 * dt;
        if (jump <= 0) jump = velocity = 0;
      }
    }
    if (!flying) yaw -= lift * dt * 1.85;
    if (following() && goal.visible) yaw = Math.atan2(pos.x - goal.position.x, pos.z - goal.position.z);
    const boost = fast || joySprint || held('ShiftLeft', 'ShiftRight');
    boosting = !flying && boost && !!(ahead || side || goal.visible);
    const speed = flying ? (boost ? 64 : 18) : following() ? (boost ? 5.65 : 1.86) : (boost ? 7.8 : 2.65);
    const step = (speed * dt) / Math.max(1, hypot(side, ahead, flying ? lift : 0));
    let dx = (side * cos(yaw) - ahead * sin(yaw)) * step;
    let dz = (-side * sin(yaw) - ahead * cos(yaw)) * step;
    if (goal.visible) {
      const vx = goal.position.x - pos.x,
        vz = goal.position.z - pos.z;
      const distance = hypot(vx, vz);
      if (distance < 0.2) {
        cancelGoal();
        draw();
        kick();
        return;
      }
      dx = vx * Math.min(step / distance, 1);
      dz = vz * Math.min(step / distance, 1);
    }
    if(following()&&!goal.visible){
      // Ease into a stride, brake faster on release and keep momentum while airborne.
      const response=1-Math.exp(-dt*(jump>.04?4.4:(!ahead&&!side)?17:boost?6.8:10.5));
      driftX+=(dx/dt-driftX)*response;driftZ+=(dz/dt-driftZ)*response;
      dx=driftX*dt;dz=driftZ*dt;
    }
    if (following() && hypot(dx, dz) > 0.0005) {
      const targetHeading = Math.atan2(-dx, -dz);
      const diff = Math.atan2(sin(targetHeading - bodyHeading), cos(targetHeading - bodyHeading));
      bodyHeading += diff * (1 - Math.exp(-dt * 15));
    }
    if (flying) {
      pos.x = clamp(pos.x + dx, -980, 1060);
      pos.z = clamp(pos.z + dz, -1130, 575);
      pos.y = clamp(pos.y + lift * step, eye, 580);
    } else {
      // Subdivide long frames, keep floor transitions smooth along steps, and slide along walls.
      const n = Math.ceil(hypot(dx, dz) / 0.18);
      for (let i = 0; i < n; i++) {
        const curY = height(pos.x, pos.z, floorY);
        const nx = height(pos.x + dx / n, pos.z, curY);
        if (
          goal.visible &&
          (Math.abs(height(pos.x + dx / n, pos.z + dz / n, curY) - curY) > 0.45 ||
            !obstacles().clear(pos.x + dx / n, pos.z + dz / n, curY))
        ) {
          cancelGoal('Path blocked · Choose a spot to the side');
          break;
        }
        if (Math.abs(nx - curY) <= 0.45 && obstacles().clear(pos.x + dx / n, pos.z, nx)) {
          pos.x += dx / n;
          floorY = nx;
        }
        const midY = height(pos.x, pos.z, floorY);
        const nz = height(pos.x, pos.z + dz / n, midY);
        if (Math.abs(nz - midY) <= 0.45 && obstacles().clear(pos.x, pos.z + dz / n, nz)) {
          pos.z += dz / n;
          floorY = nz;
        }
      }
    }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function kick() {
    if (frame || !mode) return;
    previous = performance.now() - 16;
    frame = requestAnimationFrame(tick);
  }
  const movement = [
    'KeyW',
    'KeyS',
    'KeyA',
    'KeyD',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'KeyE',
    'KeyQ',
    'ShiftLeft',
    'ShiftRight',
  ];
  document.addEventListener('keydown', (e) => {
    if (e.code === 'AltLeft' || e.code === 'AltRight') {
      altFreeLook = true;
      return;
    }
    const readyWalk =
      shared?.active &&
      mode === 'walk' &&
      !e.target.matches('input,textarea') &&
      !document.querySelector('dialog[open]') &&
      $('#directory').hidden;
    if (readyWalk && !e.repeat) {
      if (e.code === 'Space') {
        if (e.target.matches('button:focus-visible') && e.target.id !== 'jump') return;
        e.preventDefault();
        jumpNow();
        return;
      }
      if (e.code === 'KeyC') {
        e.preventDefault();
        $('#duck').click();
        return;
      }
      if (e.code === 'KeyV') {
        e.preventDefault();
        $('#quickView').click();
        return;
      }
      if(e.code==='KeyR'&&!$('#useSeat').hidden){e.preventDefault();$('#useSeat').click();return}
      if (e.code === 'KeyF') {
        const portal = $('#enterRoom:not([hidden]), #leaveRoom:not([hidden])');
        if (portal) {
          e.preventDefault();
          portal.click();
          return;
        }
      }
    }
    if (
      !mode ||
      !movement.includes(e.code) ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target.matches('input') ||
      document.querySelector('dialog[open]') ||
      !$('#directory').hidden
    )
      return;
    if (goal.visible && !e.code.startsWith('Shift')) cancelGoal();
    e.preventDefault();
    keys.add(e.code);
    kick();
  });
  document.addEventListener('keyup', (e) => {
    if (e.code === 'AltLeft' || e.code === 'AltRight') {
      altFreeLook = false;
      kick();
      return;
    }
    keys.delete(e.code);
  });
  window.addEventListener('blur', stop);
  window.addEventListener('focus', kick);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : kick()));
  for (const surface of [canvas, $('#freeLook')]) {
    surface.addEventListener('pointerdown', (e) => {
      if (!mode || drag) return;
      dismiss();
      surface.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, travel: 0, free: surface !== canvas };
    });
    surface.addEventListener('pointermove', (e) => {
      if (!mode || drag?.id !== e.pointerId) return;
      const factor = 3.8 / Math.max(460, Math.min(innerWidth, innerHeight));
      drag.travel += hypot(e.clientX - drag.x, e.clientY - drag.y);
      if (following() && (drag.free || altFreeLook)) {
        glance = clamp(glance - (e.clientX - drag.x) * factor, -PI, PI);
        tilt = clamp(tilt - (e.clientY - drag.y) * factor, -1.18, 1.1);
      } else {
        yaw -= (e.clientX - drag.x) * factor;
        pitch = clamp(pitch - (e.clientY - drag.y) * factor, following() ? -0.95 : -1.55, following() ? 0.95 : 1.55);
      }
      drag.x = e.clientX;
      drag.y = e.clientY;
      scheduleDraw();
    });
    surface.addEventListener('pointerup', (e) => {
      if (
        mode === 'walk' &&
        !following() &&
        drag?.id === e.pointerId &&
        surface === canvas &&
        drag.travel < 6 &&
        e.button === 0 &&
        !axes.side &&
        !axes.ahead &&
        !keys.size
      )
        walkTo(e);
    });
    surface.addEventListener('lostpointercapture', (e) => {
      if (drag?.id === e.pointerId) {
        drag = null;
        kick();
      }
    });
  }
  $('#sprint').onclick = () => switchSpeed(!fast);
  const axis = (e) => {
    const b = stick.getBoundingClientRect(),
      r = b.width * 0.34;
    const x = e.clientX - b.x - b.width / 2,
      y = e.clientY - b.y - b.height / 2;
    const rawDist = hypot(x, y);
    const dist = Math.max(r, rawDist);
    axes.side = x / dist;
    axes.ahead = -y / dist;
    joySprint = following() && axes.ahead > 0.82 && rawDist > r * 1.18;
    stick.classList.toggle('sprinting', joySprint);
    knob.style.transform = 'translate(' + axes.side * r + 'px,' + -axes.ahead * r + 'px)';
    kick();
  };
  stick.onpointerdown = (e) => {
    if (goal.visible) cancelGoal();
    stick.setPointerCapture(e.pointerId);
    stick.classList.add('held');
    axis(e);
  };
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) axis(e);
  };
  stick.onlostpointercapture = () => {
    axes.side = axes.ahead = 0;
    joySprint = false;
    knob.style.transform = '';
    stick.classList.remove('held', 'sprinting');
  };
  document.querySelectorAll('[data-lift]').forEach((button) => {
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId);
      axes.lift = Number(button.dataset.lift);
      kick();
    };
    button.onlostpointercapture = () => {
      axes.lift = 0;
    };
    button.onclick = (e) => {
      if (!e.detail) {
        pos.y = clamp(pos.y + Number(button.dataset.lift) * 4, eye, 580);
        draw();
      }
    };
  });
  $('#speed').onclick = () => switchSpeed(!fast);
  return {
    start,
    attach(client) {
      shared = client;
    },
    enterRoom,
    kick,
    pointTo,
    stop,
    resize,
    draw,
    exit() {
      pointTo(null);
      stop();
      exitRoom();
      jump = velocity = 0;
      mode = '';
    },
    face(angle){yaw=bodyHeading=angle; pitch=glance=tilt=0;},
    north() {
      yaw = 0;
      bodyHeading = 0;
      glance = tilt = 0;
      draw();
    },
    get atStart() {
      return !!atStart();
    },
    get position() {
      return room ? outside : pos;
    },
    get roomID() {
      return room?.id;
    },
    get yaw() {
      return yaw;
    },
  };
}
