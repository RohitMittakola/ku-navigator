import {availableSeat,seatControl} from './seating.js';
import { accounts } from './accounts.js';
import { batchBook } from './batch-book.js';
import * as T from 'three';
import { student } from './student.js';
import { doors, hangouts, interiors } from './hangouts.js';
import { voice } from './voice.js';
import { nearest } from './travel.js';
const $ = (s) => document.querySelector(s);
const { sin, cos, PI, atan2, hypot } = Math;
const clamp = T.MathUtils.clamp;

function portraits() {
  if ($('#choices img').src) return;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(246, 360, false);
  const camera = new T.PerspectiveCamera(32, 246 / 360, 0.1, 10);
  camera.position.set(0, 1.13, 3.85);
  camera.lookAt(0, 1.01, 0);
  const scene = new T.Scene(),
    sun = new T.DirectionalLight(0xffedd9, 2.05);
  sun.position.set(-3, 4, 5);
  scene.add(sun, new T.HemisphereLight(0xffffff, 0xffe2cc, 1.8));
  for (const card of document.querySelectorAll('#choices label')) {
    const actor = student(scene, card.querySelector('input').value);
    actor.root.rotation.y = card === $('#choices label') ? 0.23 : -0.23;
    renderer.render(scene, camera);
    card.querySelector('img').src = renderer.domElement.toDataURL();
    actor.root.removeFromParent();
  }
  renderer.dispose();
  renderer.forceContextLoss();
}

export function community({ scene, travel, campus, collision, walk, refresh }) {
  const dialog = $('#signIn'),
    panel = $('#social'),
    login = $('#credentials'),
    profile = $('#chooseStudent');
  const others = new Map(),
    actors = new Map();
  const world = hangouts(scene, campus, collision);
  let socket,
    self,
    first = false,
    lastSent = '',
    lastPose = null,
    nextSend = 0,
    visibleOthers = false,
    notice,
    tab = 'people',
    unread = 0,
    error = '',
    gesture = 'stand',
    until = 0,
    local,
    previousFrame = 0,
    pingMs = 0,
    jitterMs = 0,
    camRange = 4.12,
    camFov = 65,
    snapCam = true;
  const online = () => !!self;
  const inWalk = () => document.body.dataset.view === 'walk';
  function say(message) {
    const n = $('#socialNotice');
    n.textContent = message;
    n.hidden = false;
    clearTimeout(notice);
    notice = setTimeout(() => (n.hidden = true), 3500);
  }
  function send(payload) {
    if (socket?.readyState !== WebSocket.OPEN) return false;
    if (payload.type === 'audio' && socket.bufferedAmount > 65536) return false;
    socket.send(JSON.stringify(payload));
    return true;
  }
  const call = voice(send, say, voiceDisplay);
  function voiceDisplay() {
    const count = [...others.values()].filter((p) => p.voice).length + Number(call.joined);
    $('#voiceState').textContent = call.joined
      ? 'Voice · ' + call.connected + ' connected' + (call.muted ? ' · Muted' : ' · Mic live')
      : count
        ? count + ' in campus voice'
        : 'Campus voice';
    $('#voiceJoin').textContent = call.pending
      ? 'Requesting mic…'
      : call.joined
        ? 'Leave voice'
        : 'Join voice';
    $('#voiceJoin').disabled = call.pending;
    $('#listen').hidden = !call.joined;
    $('#panelMute').hidden = $('#micToggle').hidden = !call.joined;
    $('#panelMute').textContent = call.muted ? 'Unmute' : 'Mute';
    $('#micToggle').textContent = call.muted ? 'Unmute' : 'Mute';
    $('#micToggle').classList.toggle('live', !call.muted);
    $('#micToggle').title = call.muted ? 'Your microphone is muted' : 'Microphone live · Click to mute';
  }
  $('#voiceJoin').onclick = call.start;
  $('#listen').onclick = call.listen;
  $('#panelMute').onclick = $('#micToggle').onclick = call.toggle;
  function paintButton() {
    $('#friends span').textContent = self ? 'Friends · ' + (others.size + 1) : 'Join friends';
    $('#friends b').hidden = !unread;
    $('#friends b').textContent = unread;
    $('#friends').setAttribute('aria-expanded', String(!panel.hidden));
    $('#bookButton').setAttribute('aria-expanded', String(!panel.hidden && tab === 'batchBook'));
  }
  function openTab(name) {
    tab = name;
    panel.hidden = false;
    panel.scrollTop = 0;
    $('#actionsMenu').hidden = true;
    for (const button of document.querySelectorAll('#socialTabs button')) {
      const match = button.dataset.tab === tab;
      button.classList.toggle('active', match);
      $('#' + button.dataset.tab).hidden = !match;
    }
    if (tab === 'talk') {
      unread = 0;
      $('#messages').scrollTop = $('#messages').scrollHeight;
    }
    paintButton();
  }
  function closePanel() {
    panel.hidden = true;
    $('#actionsMenu').hidden = true;
    paintButton();
  }
  for (const b of document.querySelectorAll('#socialTabs button')) b.onclick = () => openTab(b.dataset.tab);
  $('#social .dismissSocial').onclick = closePanel;
  $('#bookButton').onclick = () => {
    if (!panel.hidden && tab === 'batchBook') closePanel();
    else {
      openTab('batchBook');
      if ($('#bookButton').classList.contains('invited'))
        $('#bookPages .invite')?.scrollIntoView({ block: 'nearest' });
    }
  };
  $('#signIn .dismissSocial').onclick = () => dialog.close();
  $('#friends').onclick = () => {
    if (!self) {
      travel.stop();
      error = '';
      login.hidden = false;
      profile.hidden = true;
      $('#loginError').textContent = '';
      $('#loginTitle').textContent = 'Meet on campus';
      dialog.showModal();
    } else if (panel.hidden) openTab('people');
    else closePanel();
  };
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && (!panel.hidden || !$('#actionsMenu').hidden)) {
        e.stopImmediatePropagation();
        closePanel();
      }
    },
    true,
  );
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#social,#socialBar,#moves,#actionsMenu')) closePanel();
  });
  function locationLabel(p) {
    if (interiors[p.zone]) return interiors[p.zone][0];
    for (const [key, r, label] of [
      ['privateGate', 19, 'Jasmine Hostel'],
      ['tea', 6, 'Gate 1 chai stall'],
    ]) {
      const [x, z] = doors[key];
      if (hypot(x - p.x, z - p.z) < r) return label;
    }
    return nearest(p).name;
  }
  function showRoster() {
    const pingText = pingMs > 0 ? ' · ' + Math.round(pingMs) + ' ms' : '';
    $('#rosterCount').textContent = others.size + 1 + ' online · Campus' + pingText;
    $('#roster').replaceChildren();
    if (!others.size) $('#roster').textContent = 'You’re first here. Friends will appear as they join.';
    for (const person of others.values()) {
      const row = document.createElement('div'),
        name = document.createElement('strong'),
        location = document.createElement('small');
      name.textContent = person.name;
      const p = person.pose;
      location.textContent =
        (p ? locationLabel(p) : 'Joining…') + (person.voice ? (person.muted ? ' · Muted' : ' · Mic on') : '');
      name.append(location);
      row.append(name);
      const meet = document.createElement('button');
      meet.textContent = 'Meet';
      meet.disabled = !p;
      meet.onclick = () => meetFriend(person.pose, person.pose?.floor ?? 0);
      row.append(meet);
      $('#roster').append(row);
    }
    voiceDisplay();
    paintButton();
  }
  function chat(person, body) {
    const line = document.createElement('div'),
      name = document.createElement('b');
    name.textContent = person.name;
    if (person === self) line.className = 'own';
    line.append(name, document.createTextNode(body));
    const list = $('#messages');
    list.append(line);
    while (list.childElementCount > 100) list.firstChild.remove();
    list.scrollTop = list.scrollHeight;
    if (person !== self && (panel.hidden || tab !== 'talk')) {
      unread++;
      paintButton();
      say(person.name + ' · ' + body.slice(0, 74));
    }
  }
  const chatInput = $('#chatForm input');
  const book = batchBook({
    visit: go,
    act: (action) => perform(action, true),
    say,
    photo() {
      // A photo should include the local student even when playing in first person.
      const restoreFirst = first;
      first = false;
      snapCam = true;
      try {
        savePhoto();
      } finally {
        first = restoreFirst;
        if (first) travel.draw();
      }
    },
    ask(question) {
      openTab('talk');
      if (!chatInput.value.trim()) chatInput.value = question;
      chatInput.focus();
    },
  });
  chatInput.onfocus = () => {
    travel.stop();
    travel.kick();
  };
  let lastChat = 0;
  $('#chatForm').onsubmit = (e) => {
    e.preventDefault();
    if (!self || !chatInput.value.trim()) return;
    if (Date.now() - lastChat < 450) return say('Give it a moment before sending again.');
    lastChat = Date.now();
    send({ type: 'chat', body: chatInput.value });
    chatInput.value = '';
  };
  const replies = {
    wave:'Wave back', namaste:'Namaste', dance:'Join dance', tea:'Sip chai',
    clap:'Clap along', heart:'Send a heart', selfie:'Pose together', laugh:'Laugh along',
  };
  function prepare(person) {
    const actor = student(scene, person.look);
    actor.root.visible = false;
    actor.root.traverse((obj) => {
      obj.castShadow = false;
      if (obj.isMesh && !obj.material.transparent) obj.layers.enable(2);
    });
    actor.gesture = 'stand';
    actor.person = person;
    if (person !== self) {
      const tag = document.createElement('span');
      tag.textContent = person.name;
      const reply = document.createElement('button');
      reply.hidden = true;
      reply.type = 'button';
      reply.onclick = () => {
        if (!actor.invite || !inWalk() || !online()) return;
        const action=actor.invite;
        actor.invite=null;
        reply.hidden=true;
        perform(action);
      };
      tag.append(reply);
      actor.reply=reply;
      tag.hidden = true;
      $('#nameTags').append(tag);
      actor.tag = tag;
    }
    actors.set(person.id, actor);
    return actor;
  }
  function forget(id) {
    const a = actors.get(id);
    a?.tag?.remove();
    a?.root.removeFromParent();
    actors.delete(id);
    others.delete(id);
    call.membership(id, false);
  }
  function add(person) {
    if (person.pose) person.buffer = [{ t: performance.now(), pose: person.pose }];
    others.set(person.id, person);
    prepare(person);
    if (person.voice) call.membership(person.id, true);
  }
  let ticket = '',
    attempt = 0,
    retry = 0,
    keepalive = 0,
    lastID = '';
  const access = accounts(send, connect);
  function disconnect() {
    clearTimeout(retry);
    retry = 0;
    clearInterval(keepalive);
    keepalive = 0;
    ticket = '';
    attempt = 0;
    access.reset();
    book.end();
    call.leave();
    if (socket) {
      const old = socket;
      socket = null;
      old.close();
    }
    const wasOnline = !!self;
    self = local = null;
    unread = 0;
    for (const id of actors.keys()) forget(id);
    first = false;
    $('#quickView span').textContent = '1st POV';
    changeItem(0);
    $('#perspective').textContent = 'First person';
    lastSent = '';
    lastPose = null;
    nextSend = 0;
    pingMs = 0;
    jitterMs = 0;
    snapCam = true;
    visibleOthers = false;
    $('#messages').replaceChildren();
    chatInput.value = '';
    $('#myName').textContent = '';
    document.body.classList.remove('signed');
    $('#moves').hidden = true;
    if (wasOnline) {
      if (document.body.classList.contains('indoors')) walk('babu', doors.babu);
      refresh();
      travel.resize();
    }
    closePanel();
    login.hidden = false;
    profile.hidden = true;
    login.querySelector('button').disabled = profile.querySelector('button').disabled = false;
    login.reset();
    profile.reset();
  }
  $('#signOut').onclick = () => {
    disconnect();
    say('Signed out');
  };
  window.addEventListener('pagehide', disconnect);
  dialog.addEventListener('close', () => {
    if (!self) disconnect();
  });
  function failure(message) {
    error = message;
    $('#loginError').textContent = message;
  }
  function onMessage(msg) {
    switch (msg.type) {
      case 'pong':
        if (Number.isFinite(msg.t)) {
          const rtt = clamp(performance.now() - msg.t, 1, 2000);
          jitterMs = jitterMs ? jitterMs * 0.72 + Math.abs(rtt - pingMs) * 0.28 : rtt * 0.15;
          pingMs = pingMs ? pingMs * 0.72 + rtt * 0.28 : rtt;
          if (!panel.hidden && tab === 'people') {
            $('#rosterCount').textContent = others.size + 1 + ' online · Campus · ' + Math.round(pingMs) + ' ms';
          }
        }
        break;
      case 'members':
        access.render(msg.users);
        break;
      case 'adminError':
        $('#adminNote').textContent = msg.message;
        break;
      case 'requested': {
        const id = lastID;
        disconnect();
        access.receipt(msg.code, id);
        break;
      }
      case 'verified':
        access.role(msg.admin);
        login.hidden = true;
        profile.hidden = false;
        $('#loginTitle').textContent = 'Choose your student';
        $('#nickname').value = msg.name;
        $('#nickname').readOnly = !!msg.name;
        $('#nameHelp').textContent = msg.name
          ? 'This name is reserved for your ID.'
          : 'Choose once. This name stays with your ID.';
        portraits();
        if (!msg.name) $('#nickname').focus();
        break;
      case 'nameError':
        profile.querySelector('button').disabled = false;
        $('#loginError').textContent = msg.message;
        break;
      case 'error':
        failure(msg.message);
        break;
      case 'welcome': {
        const previous = self?.pose;
        ticket = msg.ticket;
        attempt = 0;
        if (self) {
          for (const id of actors.keys()) forget(id);
        }
        self = msg.self;
        access.role(msg.admin);
        call.init(self.id, msg.iceServers);
        document.body.classList.add('signed');
        $('#myName').textContent = self.name;
        local = prepare(self);
        msg.others.forEach(add);
        book.start(self, others, lastID, msg.groups);
        if (dialog.open) dialog.close();
        showRoster();
        if (previous) {
          self.pose = previous;
          lastSent = '';
          lastPose = null;
          nextSend = 0;
          if (call.joined) call.reannounce();
          if (inWalk()) {
            travel.draw();
            travel.kick();
          } else send({ type: 'move', ...previous });
          say(call.joined ? 'Reconnected · Voice rejoined' : 'Reconnected to campus');
          return;
        }
        const female = self.look === 'kurti';
        go(female ? 'privateGate' : 'babu');
        say(
          'Welcome, ' +
            self.name +
            ' · ' +
            (female ? 'Jasmine Hostel · Outside Gate 1' : 'Babu Jagjeevan Ram Hostel'),
        );
        break;
      }
      case 'reunion':
        book.update(msg.stop, msg.ids);
        break;
      case 'arrive':
        add(msg.person);
        showRoster();
        say(msg.person.name + ' joined campus');
        break;
      case 'leave':
        book.track(msg.id, null);
        forget(msg.id);
        showRoster();
        break;
      case 'chat': {
        const sender = self.id === msg.id ? self : others.get(msg.id);
        if (sender) chat(sender, msg.body);
        break;
      }
      case 'move': {
        const person = others.get(msg.id);
        if (!person) break;
        const label = locationLabel(msg.pose);
        const changed = person.location !== label;
        person.location = label;
        const actor=actors.get(msg.id);
        if (actor && person.pose?.gesture !== msg.pose.gesture) {
          const action=msg.pose.gesture;
          if (replies[action] && self?.pose?.zone===msg.pose.zone &&
            hypot(self.pose.x-msg.pose.x,self.pose.z-msg.pose.z)<14 && gesture!==action) {
            actor.invite=action;
            actor.inviteUntil=performance.now()+6000;
            actor.reply.textContent=replies[action];
            actor.reply.setAttribute('aria-label',replies[action]+' · '+person.name);
          } else if (action!=='stand' || !['wave','namaste','heart','clap','laugh'].includes(actor.invite)) {
            actor.invite=null;
          }
        }
        person.pose = msg.pose;
        book.track(msg.id, msg.pose);
        const now = performance.now();
        const buf = (person.buffer ??= []);
        const last = buf[buf.length - 1]?.pose;
        if (
          !last ||
          last.zone !== msg.pose.zone ||
          hypot(last.x - msg.pose.x, last.z - msg.pose.z) > 6
        ) {
          buf.length = 0;
          person.playhead = now;
        }
        buf.push({ t: now, pose: msg.pose });
        if (buf.length > 10) buf.shift();
        if (changed) showRoster();
        travel.kick();
        break;
      }
      case 'voice': {
        const person = others.get(msg.id);
        if (person) {
          person.voice = msg.on;
          person.muted = msg.muted;
        }
        call.membership(msg.id, msg.on);
        showRoster();
        break;
      }
      case 'signal':
        call.receive(msg.id, msg.data);
        break;
      case 'audio':
        call.audio(msg.id, msg.data, msg.rate);
        break;
    }
  }
  function connect(msg) {
    clearTimeout(retry);
    retry = 0;
    clearInterval(keepalive);
    keepalive = 0;
    error = '';
    $('#loginError').textContent = '';
    if (!['https:', 'http:'].includes(location.protocol) || !window.isSecureContext) {
      disconnect();
      return failure('Open KU Navigator on HTTPS or localhost to join.');
    }
    if (msg.id) lastID = msg.id;
    const url = ['rohitmittakola.github.io', 'ku-campus-rohit.vercel.app'].includes(location.hostname)
      ? 'wss://ku-campus-rohit.vercel.app/api/live'
      : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/campus-3d/live';
    const ws = new WebSocket(url);
    socket = ws;
    ws.onopen = () => {
      if (socket === ws) {
        send(msg);
        send({ type: 'ping', t: performance.now() });
        keepalive = setInterval(() => send({ type: 'ping', t: performance.now() }), 10000);
      }
      msg.password = '';
    };
    ws.onmessage = (e) => {
      if (socket === ws) onMessage(JSON.parse(e.data));
    };
    ws.onclose = (e) => {
      if (socket !== ws) return;
      socket = null;
      clearInterval(keepalive);
      keepalive = 0;
      if (self && ticket && e.code !== 4001 && attempt < 12) {
        call.resetPeers();
        say('Reconnecting to campus…');
        retry = setTimeout(() => {
          retry = 0;
          connect({ type: 'resume', ticket });
        }, Math.min(8000, 400 * 2 ** attempt++));
        return;
      }
      const logged = !!self,
        requested = msg.type === 'request';
      disconnect();
      if (logged) say(error || 'Disconnected · Sign in again to rejoin');
      else {
        if (requested || msg.type === 'login') access.setLoginId(msg.id);
        if (requested) $('#register').click();
        failure(error || 'Shared campus is offline. Try again in a moment.');
      }
    };
  }
  function wakeReconnect() {
    if (self && ticket && !socket && retry && !document.hidden) {
      clearTimeout(retry);
      retry = 0;
      connect({ type: 'resume', ticket });
    }
  }
  window.addEventListener('online', wakeReconnect);
  document.addEventListener('visibilitychange', wakeReconnect);
  profile.onsubmit = (e) => {
    e.preventDefault();
    $('#loginError').textContent = '';
    profile.querySelector('button').disabled = true;
    send({ type: 'join', look: profile.elements.look.value, name: $('#nickname').value });
  };

  // Only virtual positions produced by Walk are sent. GPS, Orbit and Fly cameras never produce poses.
  const memories = {
    informatics: 'Informatics Hall · Back where MCA & M.Sc memories started',
    class: 'Informatics Classroom · Front bench, back bench, same memories',
    lab: 'Computer Lab 01 · Endless code, bugs & late evening labs',
    tea: 'Gate 1 Chai Stall · Irani chai & batch stories',
    hall: 'University Auditorium · Convocation & cultural stage',
    dorm: 'Babu Hostel · Room 107 & courtyard evenings',
    private: 'Jasmine Hostel · Room 204 & hostel nights',
  };
  // Everyone builds the same landing grid, even when all eight arrive in the same frame.
  function landing(zone, at, yaw, obstacles, floor = 0) {
    if (!self) return at;
    const [x, z] = obstacles.landing(at[0], at[1], floor);
    const choices = [];
    for (const depth of [0, -1.15, 1.15, -2.3, 2.3]) {
      for (const side of [0, -1.1, 1.1, -2.2, 2.2]) {
        const u = x + side * cos(yaw) + depth * sin(yaw);
        const v = z - side * sin(yaw) + depth * cos(yaw);
        if (obstacles.clear(u, v, floor) && obstacles.clear((u + x) / 2, (v + z) / 2, floor))
          choices.push([u, v]);
      }
    }
    const index = self.slot ?? others.size;
    const ordered = choices.slice(index).concat(choices.slice(0, index));
    return ordered.find(([u, v]) => unoccupied(zone, u, v, floor)) || ordered[0] || at;
  }
  function unoccupied(zone, x, z, floor) {
    for (const { pose: p } of others.values()) {
      if (p?.zone === zone && Math.abs((p.floor || 0) - floor) < 1 && hypot(x - p.x, z - p.z) < 0.85)
        return false;
    }
    return true;
  }
  function go(key, spawn, angle, spawnY = 0) {
    snapCam = true;
    closePanel();
    const room = interiors[key],
      dest = room ? room[1] : key.replace(/Door$/, '');
    const portal = doors[dest],
      loc = room ? portal : spawn ? [...spawn, angle]
        : [...landing('campus', portal, portal[2], collision), portal[2]];
    walk({ privateGate: 'gate1', tea: 'gate1', hall: 'auditorium' }[dest] || dest, loc);
    if (room) {
      const at = spawn || [
        0,
        key === 'informatics'
          ? self
            ? 6.6
            : 7.8
          : key === 'stacks'
            ? self
              ? 7.22
              : 8.6
            : key === 'wash'
              ? 1.65
              : ['private', 'dorm'].includes(key)
                ? 2.04
                : 3.46,
      ];
      const interior = world.room(key);
      travel.enterRoom(interior, spawn || landing(key, at, 0, interior.collision), angle, spawnY);
    }
    if (!spawn && memories[key]) say(memories[key]);
  }
  function meetFriend(p, floor = 0) {
    if (!p) return;
    const inside = !!interiors[p.zone],
      targetRoom = inside ? world.room(p.zone) : null,
      obstacles = inside ? targetRoom.collision : collision,
      py = inside ? (floor || (targetRoom.height?.(p.x, p.z, 0) ?? 0)) : 0;
    // Stand beside the other student so their body is visible in the follow camera.
    const turns = [PI / 2, -PI / 2, 0.68, -0.68, 2.46, -2.46, 0, PI];
    const start = self.slot || 0;
    for (const d of [innerWidth < 550 ? 1.25 : 1.48, 1.95, 0.92, 2.45])
      for (const turn of turns.slice(start).concat(turns.slice(0, start))) {
        const a = p.yaw + turn,
          x = p.x + sin(a) * d,
          z = p.z + cos(a) * d;
        const fy = inside ? (targetRoom.height?.(x, z, py) ?? 0) : 0;
        if (Math.abs(fy - py) > 0.45) continue;
        if (!unoccupied(p.zone, x, z, fy)) continue;
        if (!obstacles.clear(x, z, fy) || !obstacles.clear((x + p.x) / 2, (z + p.z) / 2, py)) continue;
        go(inside ? p.zone : 'campus', [x, z], first ? a : p.yaw + PI, fy);
        return;
      }
    go(p.zone, landing(p.zone, [p.x, p.z], p.yaw, obstacles, py), p.yaw, py);
  }
  const locations = [
    ['ground', 'Sports ground'],
    ['canal', 'Canal lookout'],
    ['tea', 'Gate 1 chai stall'],
    ['mess', 'Common Mess'],
    ['hall', 'Auditorium'],
    ['class', 'Classroom'],
    ['lab', 'Computer lab'],
    ['informatics', 'Informatics'],
    ['stacks', 'Central Library'],
    ['library', 'Reading room'],
    ['digital', 'Digital Library'],
    ['babu', 'Babu Hostel'],
    ['privateGate', 'Jasmine Hostel'],
    ['dorm', 'Room 107'],
    ['private', 'Room 204'],
    ['wash', 'Washroom'],
  ];
  for (const [id, text] of locations) {
    const b = document.createElement('button');
    b.textContent = text;
    b.onclick = () => go(id);
    $('#placesToMeet').append(b);
  }
  $('#meetMenu').onclick = () => openTab('spots');
  $('#leaveRoom').onclick = () => {
    const dest = interiors[travel.roomID]?.[1];
    if (dest) go(dest + 'Door');
  };
  $('#gestures').onclick = () => ($('#actionsMenu').hidden = !$('#actionsMenu').hidden);
  $('#perspective').onclick = () => {
    first = !first;
    $('#quickView span').textContent = first ? '3rd POV' : '1st POV';
    $('#perspective').textContent = first ? 'Third person' : 'First person';
    closePanel();
    travel.draw();
  };
  $('#quickView').onclick = () => $('#perspective').click();
  $('#quickChat').onclick = () => {
    openTab('talk');
    chatInput.focus();
  };
  $('#duck').onclick = () => {
    const crouching = gesture === 'crouch';
    stand();
    if (!crouching) {
      gesture = 'crouch';
      $('#duck').setAttribute('aria-pressed', 'true');
    }
    closePanel();
    travel.draw();
    travel.kick();
  };
  let nearbySeat, seatedAt, offsetX=0,offsetZ=0, lowering=0, gait=0, stride=0;
  $('#useSeat').onclick=()=>{
    if(seatedAt){stand()}
    else if(nearbySeat){
      travel.stop();
      stand();
      seatedAt=nearbySeat;
      travel.face(seatedAt.heading);
      gesture=seatedAt.action;
    }
    closePanel();travel.draw();travel.kick();
  };
  const stand = () => {
    seatedAt=null;
    if (gesture === 'crouch') $('#duck').setAttribute('aria-pressed', 'false');
    gesture = 'stand';
    until = 0;
  };
  const accessories = ['', 'bag', 'book', 'pen'];
  let item = 0;
  function changeItem(n) {
    item = n;
    $('#carry').textContent = ['Carry a bag', 'Carry a book', 'Carry a pen', 'Put away pen'][n];
  }
  $('#carry').onclick = () => {
    changeItem((item + 1) % accessories.length);
    closePanel();
    travel.draw();
    say(['Hands free', 'Backpack on', 'Carrying a book', 'Carrying a pen'][item]);
  };
  function perform(action, fromBook = false) {
    travel.stop();
    stand();
    if(nearbySeat&&['sit','study'].includes(action))return $('#useSeat').click();
    gesture = action;
    const duration={wave:2700,stretch:5300,namaste:2800,salute:2400,laugh:3600,clap:4400,heart:3200}[gesture];
    // Keep a book pose long enough for classmates to travel here and join.
    until = duration && !fromBook ? performance.now() + duration : 0;
    closePanel();
    travel.draw();
    travel.kick();
  }
  for (const b of document.querySelectorAll('[data-action]')) b.onclick = () => perform(b.dataset.action);
  $('#snapPhoto').onclick = savePhoto;
  function savePhoto() {
    closePanel();
    travel.draw();
    const c = document.querySelector('#map canvas');
    if (!c) return;
    const link = document.createElement('a');
    link.download = 'ku-campus-memory.png';
    link.href = c.toDataURL('image/png');
    link.click();
    say('Saved campus memory photo');
  }
  function nearby(pos, room) {
    const action = $('#enterRoom');
    let dest, second;
    if (room) {
      if (room.id === 'stacks') dest = 'library';
      if (room.id === 'library') dest = 'stacks';
      if (room.id === 'informatics') {
        dest = 'class';
        second = 'lab';
      }
      if (['class', 'lab'].includes(room.id)) second = 'informatics';
      if (room.id === 'class') dest = 'lab';
      if (room.id === 'lab') dest = 'class';
      if (room.id === 'dorm') dest = 'wash';
      if (room.id === 'wash') dest = 'dorm';
    } else {
      for (const [key, entry, d] of [
        ['babu', 'dorm', 24],
        ['privateGate', 'private', 17],
        ['mca', 'informatics', 35],
        ['library', 'stacks', 35],
        ['digital', 'digital', 23],
      ]) {
        const [x, z] = doors[key];
        if (hypot(pos.x - x, pos.z - z) < d) {
          dest = entry;
          break;
        }
      }
    }
    const other = $('#nextRoom');
    other.hidden = !second;
    if (second && other.dataset.dest !== second) {
      other.dataset.dest = second;
      other.textContent = locations.find(([k]) => k === second)[1];
      other.onclick = () => go(second);
    }
    action.hidden = !dest;
    if (dest && action.dataset.dest !== dest) {
      action.dataset.dest = dest;
      action.textContent = locations.find(([k]) => k === dest)[1];
      action.onclick = () => go(dest);
    }
  }
  const v = new T.Vector3();
  const round3 = (n) => Math.round(n * 1000) / 1000;
  function sampleRemote(a, dt) {
    const person = a.person;
    const buf = person.buffer;
    if (!buf?.length) return person.pose;
    if (buf.length === 1) {
      person.playhead = buf[0].t;
      return buf[0].pose;
    }
    const oldest = buf[0].t,
      newest = buf[buf.length - 1].t;
    // Idle players stop sending poses. Settle on their final position without extrapolating forever.
    if (performance.now() - newest > 250) {
      buf.splice(0, buf.length - 1);
      person.playhead = newest;
      return buf[0].pose;
    }
    const delay = clamp(85 + jitterMs * 1.35 + Math.max(0, pingMs - 100) * 0.15, 85, 220);
    const target = newest - delay;
    let head = (person.playhead ?? target) + dt * 1000;
    const drift = target - head;
    if (Math.abs(drift) > 260) head = target;
    else head += drift * (1 - Math.exp(-dt * 6));
    head = clamp(head, oldest, newest + 75);
    person.playhead = head;
    const latest = buf[buf.length - 1].pose;
    if (head >= newest) {
      const b = buf[buf.length - 1],
        prev = buf[buf.length - 2];
      const span = (b.t - prev.t) * 0.001;
      const extra = Math.min(0.075, (head - newest) * 0.001);
      if (span > 0.015 && span < 0.35 && extra > 0) {
        const vx = clamp((b.pose.x - prev.pose.x) / span, -8.5, 8.5);
        const vz = clamp((b.pose.z - prev.pose.z) / span, -8.5, 8.5);
        return { ...latest, x: b.pose.x + vx * extra, z: b.pose.z + vz * extra };
      }
      return latest;
    }
    let i = buf.length - 2;
    while (i > 0 && buf[i].t > head) i--;
    const s0 = buf[i],
      s1 = buf[i + 1];
    const t0 = Math.max(s0.t, s1.t - 120);
    const span = s1.t - t0;
    const u = span > 0 ? clamp((head - t0) / span, 0, 1) : 1;
    const p0 = s0.pose,
      p1 = s1.pose;
    const dyaw = atan2(sin(p1.yaw - p0.yaw), cos(p1.yaw - p0.yaw));
    return {
      ...latest,
      x: p0.x + (p1.x - p0.x) * u,
      z: p0.z + (p1.z - p0.z) * u,
      yaw: p0.yaw + dyaw * u,
      jump: p0.jump + (p1.jump - p0.jump) * u,
      floor: (p0.floor || 0) + ((p1.floor || 0) - (p0.floor || 0)) * u,
    };
  }
  function poseActor(a, p, parent, time, dt, mine, boosting = false) {
    const root = a.root;
    const snap =
      root.parent !== parent || a.zone !== p.zone || hypot(root.position.x - p.x, root.position.z - p.z) > 6;
    if (root.parent !== parent) parent.add(root);
    a.zone = p.zone;
    const mix = mine || snap ? 1 : 1 - Math.exp(-dt * 35);
    const dx = (p.x - root.position.x) * mix,
      dz = (p.z - root.position.z) * mix;
    root.position.x += dx;
    root.position.z += dz;
    a.jump = (a.jump || 0) + (p.jump - (a.jump || 0)) * mix;
    const baseY =
      p.zone === 'campus'
        ? world.height(root.position.x, root.position.z)
        : (p.floor ?? 0);
    root.position.y = baseY + a.jump;
    root.rotation.y += atan2(sin(p.yaw - root.rotation.y), cos(p.yaw - root.rotation.y)) * mix;
    if (a.item !== p.item) {
      a.item = p.item;
      a.wear(true, [p.item]);
    }
    if (a.gesture !== p.gesture) {
      a.gesture = p.gesture;
      a.pose(a.gesture);
    }
    let step = 0;
    if (mine) {
      const s = hypot(dx, dz);
      step = s > 0.002 ? s : 0;
    } else if (snap) {
      a.speed = 0;
    } else {
      const rawSpeed = hypot(dx, dz) / dt;
      a.speed = (a.speed || 0) + (rawSpeed - (a.speed || 0)) * (1 - Math.exp(-dt * 15));
      if (a.speed > 0.2) step = a.speed * dt;
    }
    if(mine){
      const moving=!seatedAt&&!snap&&!a.jump&&step>0;
      gait+=moving?Math.min(step,.45)*(boosting?3.25:4.5):0;
      stride+=((moving?1:0)-stride)*(1-Math.exp(-dt*12));
    }
    a.tick(time,snap||['study','sit','type'].includes(p.gesture)?0:step,a.jump);
    root.visible = true;
  }
  // Keep a matching group in the shot. In the classroom and lab the row starts
  // against the back wall, so look towards the students from above the desks.
  function groupShot(camera, p, room, yaw, pitch, groundY, baseFov) {
    if (first || p.gesture === 'stand' || !book.gathering.length) return false;
    let left = 0, right = 0, near = 0, far = 0;
    const faceGroup = room || p.gesture === 'dance' || p.gesture === 'selfie';
    const angle = yaw + (faceGroup ? PI : 0);
    const s = sin(angle), c = cos(angle);
    for (const id of book.gathering) {
      const other = others.get(id)?.pose;
      if (other?.zone !== p.zone || other.gesture !== p.gesture) continue;
      const dx = other.x - p.x, dz = other.z - p.z;
      if (hypot(dx, dz) > 7) continue;
      const side = dx * c - dz * s, depth = dx * s + dz * c;
      left = Math.min(left, side);
      right = Math.max(right, side);
      near = Math.max(near, depth);
      far = Math.min(far, depth);
    }
    if (right - left + near - far < 0.1) return false;
    const mid = (right + left) / 2;
    const x = p.x + mid * c, z = p.z - mid * s;
    const span = ((right - left) / 2 + 0.85) / camera.aspect;
    const distance = Math.min(9, Math.max(4.15, span / Math.tan(baseFov * PI / 360)));
    let range = near + distance;
    if (room) {
      while (range > near && (Math.abs(x + s * range) > room.w - 0.32 ||
        Math.abs(z + c * range) > room.d - 0.32)) range -= 0.15;
    } else {
      for (let d = near + 0.4; d < range; d += 0.2) {
        if (collision.clear(x + s * d, z + c * d)) continue;
        range = d - 0.2;
        break;
      }
    }
    if (range < near + 1.3) return false;
    const rise = clamp(range * (0.32 - pitch), 0.4, room ? 2.3 : 4);
    camera.position.set(x + s * range, groundY + 1.1 + rise, z + c * range);
    camera.lookAt(x + s * (far + near) / 2, groundY + 1.1, z + c * (far + near) / 2);
    return clamp(Math.atan(Math.max(span, 1.7) / (range - near)) * 360 / PI, baseFov, 112);
  }
  function render(camera, pos, room, yaw, pitch, jump, groundY, heading, boosting = false, aimYaw = yaw) {
    const now = performance.now(),
      dt = clamp((now - previousFrame) * 0.001, 0.001, 0.15);
    previousFrame = now;
    if (until && now >= until) stand();
    const zone = room?.id || 'campus',
      parent = room?.scene || scene;
    nearbySeat=jump>0?null:availableSeat(room,pos,groundY,others);
    seatControl(nearbySeat,seatedAt);
    if(snapCam)offsetX=offsetZ=lowering=stride=0;
    // The collision capsule stays in the aisle during a seated interaction.
    const settle=1-Math.exp(-dt*10);
    offsetX+=((seatedAt?seatedAt.x-pos.x:0)-offsetX)*settle;
    offsetZ+=((seatedAt?seatedAt.z-pos.z:0)-offsetZ)*settle;
    if(Math.abs(offsetX)+Math.abs(offsetZ)>.0005){
      pos={x:pos.x+offsetX,z:pos.z+offsetZ};
      camera.position.x=pos.x;camera.position.z=pos.z;
    }
    const facing=(seatedAt?.heading??(first?aimYaw:heading))+PI;
    const p = {
      x: round3(pos.x),
      z: round3(pos.z),
      yaw: round3(atan2(sin(facing), cos(facing))),
      jump: round3(jump),
      floor: room?.height ? round3(groundY) : 0,
      gesture,
      zone,
      item: accessories[item],
    };
    self.pose = p;
    const urgent =
      !lastPose ||
      lastPose.gesture !== p.gesture ||
      lastPose.item !== p.item ||
      lastPose.zone !== p.zone ||
      (lastPose.jump > 0) !== (p.jump > 0);
    if (urgent || now >= nextSend) {
      const value = JSON.stringify(p);
      if (value !== lastSent && send({ type: 'move', ...p })) {
        book.track(self.id, p);
        lastSent = value;
        lastPose = p;
        nextSend = now + 50;
      }
    }
    nearby(pos, room);
    if (room) room.fan.rotation.y = now * 0.003;
    poseActor(local, p, parent, now, dt, true, boosting);
    const seated=['sit','study','type','crouch'].includes(gesture);
    lowering+=((seated?1:0)-lowering)*settle;
    const baseFov = camera.aspect < 0.8 ? 81 : 65;
    let targetFov = baseFov + (boosting && !first ? 4.5 : 0);
    const groupFov = groupShot(camera, p, room, yaw, pitch, groundY, baseFov);
    if (groupFov) {
      targetFov = groupFov;
    } else if (!first) {
      // Leave space beside the player for a friend and the right-hand touch controls.
      const beside = camera.aspect < .7 && !room && [...others.values()].some(({pose}) =>
        pose?.zone === zone && hypot(pose.x - pos.x,pose.z - pos.z) < 2.6);
      const maxRange=room?(seatedAt?2.26:3.05):beside?4.7:3.62;
      let targetRange = maxRange;
      if (!room)
        for (let d = 0.36; d < maxRange; d += 0.16) {
          if (!collision.clear(pos.x + sin(yaw) * d, pos.z + cos(yaw) * d)) {
            targetRange = d;
            break;
          }
        }
      const bound = (n, limit) => (room ? clamp(n, -limit + 0.27, limit - 0.27) : n);
      if (snapCam) {
        camRange = targetRange;
      } else {
        const pullRate = targetRange < camRange ? 26 : 10;
        camRange += (targetRange - camRange) * (1 - Math.exp(-dt * pullRate));
      }
      const x = bound(pos.x + sin(yaw) * camRange, room?.w),
        z = bound(pos.z + cos(yaw) * camRange, room?.d);
      const dist = hypot(pos.x - x, pos.z - z);
      const target = groundY + (1.11-.28*lowering) + jump*.57;
      if (dist > 0.82) {
        // Widen the view gently near walls instead of zooming into the student's back.
        targetFov = Math.max(targetFov, Math.min(96, (2 * Math.atan(1.2 / dist) * 180) / PI));
        camera.position.set(
          x,
          clamp(target + dist * (0.32 - pitch), groundY + 0.26, groundY + (room ? 3.46 : 7)),
          z,
        );
        camera.lookAt(pos.x - sin(yaw) * 0.36, target, pos.z - cos(yaw) * 0.36);
      } else local.root.visible = false;
    } else local.root.visible = false;
    if (snapCam) {
      camFov = targetFov;
      snapCam = false;
    } else {
      camFov += (targetFov - camFov) * (1 - Math.exp(-dt * 14));
    }
    if (!local.root.visible){
      const sway=matchMedia('(prefers-reduced-motion: reduce)').matches?0:stride;
      camera.position.y=groundY+(self.look==='kurti'?1.56:1.66)+jump-.37*lowering+.024*Math.sin(gait*2)*sway;
      camera.translateX(.016*Math.cos(gait)*sway);
    }
    if (Math.abs(camera.fov - camFov) > 0.05) {
      camera.fov = camFov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    visibleOthers = false;
    for (const a of actors.values()) {
      if (a === local) continue;
      a.tag.hidden = true;
      const next = a.person.pose;
      if (!next || next.zone !== zone || hypot(next.x - pos.x, next.z - pos.z) > 125) {
        a.root.visible = false;
        continue;
      }
      visibleOthers = true;
      poseActor(a, sampleRemote(a, dt), parent, now, dt, false);
      v.copy(a.root.position);
      v.y += ['sit','study','type','crouch'].includes(next.gesture)?1.53:1.94;
      if (v.distanceTo(camera.position) > 43) continue;
      v.project(camera);
      if (Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && Math.abs(v.z) < 1) {
        const sx = Math.round(((v.x + 1) * innerWidth) / 2);
        const top = innerWidth <= 780 ? 128 : 94;
        const sy = Math.round(Math.max(top, ((1 - v.y) * innerHeight) / 2));
        a.tag.hidden = false;
        if (now>a.inviteUntil || gesture===a.invite || hypot(next.x-pos.x,next.z-pos.z)>14 ||
            Math.abs((next.floor??0)-p.floor)>1.5) a.invite=null;
        a.reply.hidden = !a.invite;
        if (sx !== a.tagX || sy !== a.tagY) {
          a.tagX = sx;
          a.tagY = sy;
          a.tag.style.transform = 'translate3d(' + sx + 'px,' + sy + 'px,0) translate(-50%,-100%)';
        }
      }
    }
  }
  function viewChanged(mode, solo) {
    const walking = mode === 'walk';
    $('#nameTags').hidden = !walking;
    $('#moves').hidden = !walking || !self;
    if (world) world.group.visible = !solo;
    if (!walking) {
      $('#actionsMenu').hidden = true;
      if (self?.pose && (self.pose.jump || self.pose.gesture !== 'stand')) {
        stand();
        self.pose = { ...self.pose, jump: 0, gesture: 'stand' };
        send({ type: 'move', ...self.pose });
        book.track(self.id, self.pose);
      }
    }
    visibleOthers = false;
    for (const a of actors.values()) a.root.visible = false;
  }
  // Resume after focus changes or a dismissed map dialog.
  setInterval(() => {
    if (
      online() &&
      inWalk() &&
      !document.hidden &&
      !document.querySelector('dialog[open]') &&
      $('#directory').hidden &&
      (others.size > 0 || gesture !== 'stand')
    )
      travel.kick();
  }, 500);
  function resume() {
    const p = self?.pose;
    if (!p) return false;
    go(p.zone, [p.x, p.z], travel.yaw, p.floor);

    travel.draw();
    return true;
  }
  return {
    get active() {
      return online();
    },
    get pose() {
      return self?.pose;
    },
    get animating() {
      return gesture !== 'stand' || visibleOthers;
    },
    resume,
    locationLabel,
    go,
    nearby,
    viewChanged,
    render,
    stand,
    resetView() {
      if (self) self.pose = null;
      lastSent = '';
      lastPose = null;
      nextSend = 0;
      snapCam = true;
    },
  };
}
