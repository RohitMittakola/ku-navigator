import { world } from './day-world.js';
import { distance } from './routing.js';
import { day, studies, at, mca, library, digital, newDay, maxXP } from './timetable.js';

const $ = (s) => document.querySelector(s);
const icons = {
  sun: 'M2 19h20M5 22h14M6 15a6 6 0 0 1 12 0M12 2v3M2 14h1M21 14h1M5 6l2 2M17 8l2-2',
  book: 'M12 6Q6 3 2 5v15q4-2 10 1 6-3 10-1V5q-4-2-10 1v15',
  clock: 'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  pause: 'M8 5v14M16 5v14',
  ride: 'M4 17V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1ZM4 12h16M7 15h1m8 0h1M6 18v3m12-3v3',
  run: 'M16 3a1.5 1.5 0 1 0 .01 0M5 11l3-4 6 1-4 6 5 2-2 6M14 8l3 4 4-1M10 14l-3 5H2',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
};
for (const i of document.querySelectorAll('[data-i]'))
  i.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[i.dataset.i] + '"/></svg>';
const key = 'ku.day.v1';
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(key + k));
  } catch {
    return null;
  }
}
function write(k, v) {
  try {
    localStorage.setItem(key + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
let record = read('.record') || { xp: 0, days: 0 },
  resume = read(''),
  muted = !!read('.mute'),
  audio;
let high = false,
  state,
  scene,
  playing = false,
  modal = false,
  back,
  toastTimer,
  finished = false,
  canSave = true,
  sprint = 0;
const active = () => playing && !modal && !finished;
const task = () => studies[state.side] || day[state.stage];
function sound() {
  if (muted || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    for (const [i, hz] of [523, 659, 784].entries()) {
      const tone = audio.createOscillator(),
        gain = audio.createGain(),
        t = audio.currentTime + 0.085 * i;
      tone.frequency.value = hz;
      tone.connect(gain).connect(audio.destination);
      gain.gain.setValueAtTime(0.032, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      tone.start(t);
      tone.stop(t + 0.3);
    }
  } catch {
    muted = true;
  }
}
function notify(text) {
  clearTimeout(toastTimer);
  $('#toast').textContent = text;
  $('#toast').classList.add('show');
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2500);
}
function save() {
  if (!playing || finished) return;
  canSave = write('', { ...state, pos: scene.position(), sprint });
}
function clock(t) {
  const [h, m] = t.split(':');
  return (Number(h) % 12 || 12) + ':' + m + (h >= 12 ? ' PM' : ' AM');
}
function close() {
  modal = false;
  back = null;
  $('#hud').inert = false;
  $('#shade').hidden = true;
  $('#hud').hidden = false;
  $('#toast').classList.remove('show');
}
function option(text, fn, cls = '') {
  const b = document.createElement('button');
  b.textContent = text;
  b.className = cls;
  b.onclick = fn;
  $('#options').append(b);
  return b;
}
function extra(tag, className, text = '') {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  $('#extra').append(el);
  return el;
}
function line(key, value) {
  const row = extra('div', 'line', value);
  const span = document.createElement('span');
  span.textContent = key;
  row.prepend(span);
}
function panel(kicker, title, text, dismiss = close, side = false) {
  $('#toast').classList.remove('show');
  scene.stop();
  modal = true;
  back = dismiss;
  $('#shade').hidden = false;
  $('#hud').hidden = side || finished;
  $('#hud').inert = true;
  $('#shade').classList.toggle('side', side);
  $('#eyebrow').textContent = kicker;
  $('#headline').textContent = title;
  $('#detail').textContent = text;
  $('#options').replaceChildren();
  $('#extra').replaceChildren();
  $('#feedback').textContent = '';
  $('#sheet').scrollTop = 0;
  queueMicrotask(() => $('#options button')?.focus({ preventScroll: true }));
}
function idCard() {
  const card = extra('div', 'badge');
  const name = document.createElement('b');
  name.textContent = state.name;
  const desc = document.createElement('small');
  desc.textContent = 'KU · Informatics / MCA \nBabu Hostel · 107';
  card.append(name, desc);
}
function current(spawn) {
  close();
  const q = task();
  scene.enter(state, spawn);
  $('#hud').dataset.stage = q.id;
  $('#task small').textContent = state.side
    ? 'Bonus study · 75 XP'
    : 'Activity ' + (state.stage + 1) + ' / ' + day.length;
  $('#task strong').textContent = q.title;
  $('.track div').style.width = (100 * state.stage) / day.length + '%';
  $('#clock span').textContent = clock(day[state.stage].time);
  $('#score b').textContent = state.xp;
  save();
}
function complete(spawn, detail = '', bonus = 0) {
  const q = task(),
    xp = q.xp + bonus;
  state.xp += xp;
  if (state.side) {
    if (q.id === 'read' || q.id === 'online') state.side = q.id;
    else {
      const book = state.side === 'read' ? 'library' : 'digital';
      state.bonus.push(book);
      state.side = null;
      spawn = book === 'library' ? library : digital;
    }
  } else state.stage++;
  if (state.stage === day.length) return finish();
  current(spawn);
  if (xp) {
    sound();
    notify((detail ? detail + '  ·  ' : '') + '+' + xp + ' XP');
  }
}
const stops = {
  cross: ['sdlce', 'KU Cross · SDLCE'],
  hall: ['auditorium', 'University Auditorium'],
  office: ['admin', 'Administration Office'],
  books: ['library', 'Central Library'],
  math: ['math', 'Mathematics'],
};
function collect() {
  const stop = stops[task().id];
  if (!stop) return;
  const [id, title] = stop;
  if (!state.photos.some((v) => v.id === id)) {
    state.photos.push({ id, title, time: clock(task().time), image: scene.snapshot(id) });
    save();
  }
}
function album() {
  let index = state.photos.length - 1;
  const leave = finished ? results : journal;
  function page() {
    const card = state.photos[index];
    panel(
      'Campus album · ' + (index + 1) + ' of ' + state.photos.length,
      card.title,
      card.time + ' · ' + state.name + ', Teja & Nikhil',
      leave,
    );
    const photo = extra('img', 'postcard');
    photo.alt = 'Group photo at ' + card.title;
    photo.src = card.image;
    if (state.photos.length > 1)
      option(
        'Next photo',
        () => {
          index = (index + 1) % state.photos.length;
          page();
        },
        'gold',
      );
    option('Save this postcard', () => {
      const c = document.createElement('canvas');
      c.width = 680;
      c.height = 520;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff8eb';
      ctx.fillRect(0, 0, 680, 520);
      ctx.drawImage(photo, 20, 20, 640, 400);
      ctx.fillStyle = '#112839';
      ctx.font = 'bold 27px sans-serif';
      ctx.fillText(card.title, 23, 462);
      ctx.font = '18px sans-serif';
      ctx.fillText(
        'A day at KU   /   ' + card.time + '   /   ' + state.name + ' · Teja · Nikhil',
        23,
        495,
        630,
      );
      const a = document.createElement('a');
      a.href = c.toDataURL();
      a.download = 'ku-' + card.id + '.png';
      a.click();
    });
    option('Back', leave);
  }
  page();
}
function photoButton() {
  if (state.photos.length) option('Photo album · ' + state.photos.length + ' / 5', album);
}
function studyNearby() {
  const button = $('#study'),
    pos = scene.position();
  const id =
    task().zone === 'ku' &&
    !state.side &&
    task().id !== 'sprint' &&
    !scene.going() &&
    ['library', 'digital'].find((id) => !state.bonus.includes(id) && distance(pos, studies[id].pos) < 12);
  button.hidden = !id;
  if (id && id !== button.dataset.place) {
    button.dataset.place = id;
    button.textContent =
      (id === 'library' ? 'Study in Central Library' : 'Study in Digital Library') + ' · +75 XP';
    button.onclick = () => {
      if (task().id === 'books' && scene.near()) {
        collect();
        complete();
      }
      state.side = studies[id].id;
      current([0, 3.89]);
    };
  }
}
function journal() {
  const q = task(),
    outside = q.zone === 'ku';
  panel('Student ID · ' + clock(day[state.stage].time), 'My day', q.title);
  idCard();
  if (record.sprint) line('Fastest', record.sprint.toFixed(1) + ' s · 62 m dash');
  line('Gear', state.gear.join(' · ') || (state.ready ? 'ID card' : 'Not packed yet'));
  line('Study', state.bonus.length + ' of 2 visits complete');
  line('Best', record.xp + ' XP · ' + record.days + ' days completed');
  if (state.side)
    option('Return to the main route', () => {
      const pos = q.zone === 'library' ? library : q.zone === 'digital' ? digital : scene.position();
      state.side = null;
      current(pos);
    });
  else if (outside && q.id !== 'sprint') {
    for (const [id, title] of [
      ['library', 'Central Library'],
      ['digital', 'Digital Library'],
    ]) {
      if (!state.bonus.includes(id))
        option(title + '   +75 XP', () => {
          state.side = id;
          current();
          notify('Study break · Your main route is saved');
        });
    }
  } else if (state.bonus.length < 2) line('Bonus', 'Choose a library visit outdoors between activities.');
  photoButton();
  option('View timetable', () => {
    panel('Informatics · MCA', 'Today’s timetable', 'The clock advances with each activity.', journal);
    day.forEach((v, i) => line(v.time, (i < state.stage ? '✓ ' : i === state.stage ? '▶ ' : '') + v.title));
    option('Back to my day', journal, 'gold');
  });
  option('Back to campus', close, 'gold');
}
function map() {
  panel(
    'KU campus · North up',
    'Your route',
    task().title + ' · Gold marks your destination. Blue shows your position. Dotted lines connect stops.',
  );
  const c = extra('canvas', '');
  c.width = 840;
  c.height = 716;
  scene.drawMap(c, true);
  option('Continue', close, 'gold');
  option('My day & study breaks', journal);
}
function restart() {
  panel(
    'New game',
    'Start a new day?',
    'This replaces your current progress. Your best score stays on this device.',
    pause,
  );
  option('Keep playing', close, 'gold');
  option('Start over', () => {
    playing = false;
    write('', null);
    location.reload();
  });
}
function pause() {
  save();
  panel(
    'Room 107 · ' + state.xp + ' XP',
    'Game paused',
    canSave ? 'Saved on this device.' : 'Storage is unavailable. Keep this tab open to continue.',
  );
  line('Move', 'WASD or arrows · Shift to run · Drag to look');
  line('Touch', 'Use the stick to walk and Run to change speed.');
  line('Action', 'E or the gold button follows the path or interacts. Move to stop.');
  line('Detours', 'Open My day outside for two bonus library visits.');
  option('Resume', close, 'gold');
  option('Sound · ' + (muted ? 'Off' : 'On'), () => {
    muted = !muted;
    write('.mute', muted);
    sound();
    pause();
  });
  option('Restart day', restart);
  option('Exit to 3D map', () => location.assign('./index.html'));
}
function finish() {
  finished = true;
  write('', null);
  high = state.xp > record.xp;
  record = { ...record, xp: Math.max(state.xp, record.xp), days: record.days + 1 };
  write('.record', record);
  scene.show('sleep');
  sound();
  results();
}
function results() {
  panel(
    'Day ' + record.days + ' complete · ' + (high ? 'New best!' : 'Lights out'),
    state.xp + ' / ' + maxXP + ' XP',
    'Good night, ' + state.name + '. From the track to KU Cross, you made every stop.',
    null,
    true,
  );
  line('Campus', day.length + ' / ' + day.length + ' activities');
  line('Studies', state.bonus.length + ' / 2 · ' + state.bonus.length * 75 + ' bonus XP');
  line('First try', state.perfect.length + ' / 2 · ' + state.perfect.length * 15 + ' bonus XP');
  line('Sprint', state.bestTime.toFixed(1) + ' seconds');
  line('Best', record.xp + ' XP');
  photoButton();
  option('Play another day', () => location.reload(), 'gold');
  option('Explore the 3D map', () => location.assign('./index.html'));
}

function gear() {
  panel(
    'Room 107 · Optional gear',
    'What are you taking?',
    'Your ID is on. Pick any combination, or leave everything on the desk.',
  );
  const items = new Set();
  for (const [id, text] of [
    ['bag', 'Backpack'],
    ['book', 'Notebook'],
    ['pen', 'Pen'],
  ]) {
    const b = option(text, () => {
      if (items.has(id)) items.delete(id);
      else items.add(id);
      b.classList.toggle('chosen', items.has(id));
      b.setAttribute('aria-pressed', items.has(id));
      b.textContent = (items.has(id) ? '✓  ' : '') + text;
      done.textContent = items.size ? 'Take selected items' : 'Just my ID';
    });
    b.setAttribute('aria-pressed', false);
  }
  const done = option(
    'Just my ID',
    () => {
      state.gear = [...items];
      complete();
    },
    'gold',
  );
}
function choices(title, words, list) {
  const q = task();
  scene.show(q.id);
  panel(
    q.id === 'tea' ? 'Gate 1 · Chai Point' : 'Common Mess · ' + clock(q.time),
    title,
    words,
    () => {
      scene.reset();
      close();
    },
    true,
  );
  list.forEach(([name, reply], i) =>
    option(
      name,
      () => {
        state.choices.push(name);
        panel('With Teja and Nikhil', name, reply, null, true);
        option('Continue', () => complete(undefined, name), 'gold');
      },
      i ? '' : 'gold',
    ),
  );
}
function challenge() {
  const id = task().id;
  scene.show(id);
  const stack = id === 'class' || id === 'computer',
    book = id === 'readDesk';
  const goBack = () => {
    scene.reset();
    close();
  };
  const n = (state.seed % 5) + 1;
  const values = [n, n + 5, n + 2];
  const correct =
    id === 'class'
      ? ['7']
      : id === 'computer'
        ? values.map(String).reverse()
        : book
          ? ['The first one in']
          : ['8 bits'];
  const answers =
    id === 'class'
      ? ['4', '7', '11']
      : id === 'computer'
        ? values.map(String)
        : book
          ? ['The last one in', 'The first one in', 'A random person']
          : ['4 bits', '8 bits', '16 bits'];
  const hint =
    id === 'class'
      ? 'Imagine a pile of plates. The last plate you put on top comes off first.'
      : id === 'computer'
        ? 'Read the push calls from right to left. The latest value comes off first.'
        : book
          ? 'A queue is first in, first out. Think of the mess line.'
          : 'A byte stores two groups of four bits.';
  const [title, question, example] = {
    class: [
      'Stacks with friends',
      'Teja whispers, “Last in, first out.” The teacher points to the board. Which number comes off first?',
      'push(4)   →   push(7)   →   pop()',
    ],
    computer: [
      'Run the stack',
      'Pop all three values in the correct order. Your output appears below.',
      values.map((x) => 'push(' + x + ');').join('  '),
    ],
    readDesk: [
      'A queue at the mess',
      'You read about first in, first out. If three people queue for lunch, who gets served first?',
      'Front   ←   Teja   ·   Nikhil   ·   You',
    ],
    onlineDesk: [
      'Digital flashcards',
      'The lab stores each character of a short ASCII name in one byte. How many bits are in one byte?',
      '0100 1011     →     K',
    ],
  }[id];
  panel((stack ? 'Informatics' : 'Bonus study') + ' · ' + task().xp + ' XP', title, question, goBack, true);
  const code = extra('code', '', example);
  const picked = [];
  for (const answer of answers) {
    const button = option(answer, () => {
      if (picked.length === correct.length) return;
      if (correct[picked.length] !== answer) {
        if (!state.misses.includes(id)) {
          state.misses.push(id);
          save();
        }
        $('#feedback').textContent = hint;
        return;
      }
      picked.push(answer);
      button.disabled = true;
      button.classList.add('chosen');
      $('#feedback').textContent = '';
      if (id === 'computer') code.textContent = example + '\nOutput   ' + picked.join('   →   ');
      if (picked.length !== correct.length) return;
      const bonus = stack && !state.misses.includes(id) ? 15 : 0;
      $('#headline').textContent = id === 'computer' ? 'All tests passed!' : 'Correct!';
      $('#detail').textContent =
        (id === 'computer' ? 'The stack is now empty.' : hint) + (bonus ? '  +15 XP for a first try.' : '');
      $('#options').replaceChildren();
      option(
        stack ? 'Leave Informatics' : 'Finish studying',
        () => {
          if (bonus) state.perfect.push(id);
          complete(stack ? mca : undefined, stack ? 'Lesson complete' : 'Study bonus', bonus);
        },
        'gold',
      ).focus();
    });
  }
}
function action() {
  if (!active()) return;
  if (scene.going() || !scene.near()) return scene.follow();
  collect();
  switch (task().id) {
    case 'wake':
    case 'leave':
      return complete(at('babu', 0, 8), 'Ready for campus');
    case 'track':
      panel(
        'KU ground · 62 m',
        'On your marks',
        'Use Shift or Run for your best time. Follow path can also take you to the finish.',
      );
      option(
        'Go!',
        () => {
          sprint = 0;
          complete(day[state.stage].pos);
        },
        'gold',
      );
      return;
    case 'sprint':
      state.bestTime = sprint;
      const place = sprint <= 62 / 6.83 ? '1st' : sprint <= 62 / 5.13 ? '2nd' : '3rd';
      const best = !record.sprint || sprint < record.sprint;
      if (best) {
        record.sprint = sprint;
        write('.record', record);
      }
      panel(
        'KU ground · ' + place + ' place',
        sprint.toFixed(1) + ' seconds',
        best ? 'New personal best!' : 'Your fastest sprint is ' + record.sprint.toFixed(1) + ' seconds.',
      );
      line('Teja', '9.1 s');
      line('Nikhil', '12.1 s');
      option('Head to breakfast', () => complete(undefined, place + ' place'), 'gold');
      return;
    case 'breakfast':
      return choices('First meal of the day', 'Nikhil saved a seat after the run. What’s on your plate?', [
        ['Idli & chutney', 'Teja is already on his third idli. “Same bench for class today?”'],
        [
          'Dosa & sambar',
          'Nikhil slides the sambar across. “You beat me on the track. I get the crispy edge.”',
        ],
      ]);
    case 'home':
    case 'return':
      return complete([0, 2.69], 'Room 107');
    case 'wash':
      return complete([0, 1.71]);
    case 'ready':
      state.ready = true;
      return complete([2.89, 1.04], 'Fresh shirt and ID on');
    case 'pack':
      return gear();
    case 'lecture':
    case 'lab':
    case 'read':
    case 'online':
      return complete([0, 3.89]);
    case 'class':
    case 'computer':
    case 'readDesk':
    case 'onlineDesk':
      return challenge();
    case 'lunch':
      return choices('Lunch break', 'Teja puts his notes away. “We’re in the ground floor lab after this.”', [
        [
          'Rice, dal & pickle',
          'You sketch a stack on the table with three spoons. Nikhil takes the top one.',
        ],
        ['Curd rice', 'Your friends race to guess the first value the computer will pop.'],
      ]);
    case 'tea':
      return choices(
        'Three cups of chai',
        'The kettle is steaming. Nikhil orders biscuits for the walk to KU Cross.',
        [
          ['Ginger chai', 'Teja raises his cup. “To passing the lab on our first day!”'],
          ['Masala chai', 'Nikhil breaks a biscuit in half. “Sunset at SDLCE?”'],
        ],
      );
    case 'books':
      panel(
        'Evening · Central Library',
        'A little time to spare',
        'Visit the reading room or digital library for extra points. You can also choose a study break from My day.',
      );
      option('Continue to Mathematics', () => complete(), 'gold');
      for (const [id, label] of [
        ['library', 'Central Library'],
        ['digital', 'Digital Library'],
      ])
        if (!state.bonus.includes(id))
          option(label + '  +75 XP', () => {
            complete();
            state.side = id;
            current();
          });
      return;
    default:
      return complete(undefined, stops[task().id] ? 'Photo added to My day' : '');
  }
}
function launch(fresh) {
  const name = $('#name').value.trim() || 'Ravi';
  state = fresh ? newDay(name) : resume;
  state.photos ??= [];
  state.name = name;
  sprint = state.sprint || 0;
  $('#title').hidden = true;
  playing = true;
  current(!fresh ? state.pos : [1.39, -1.02]);
  sound();
  notify(fresh ? 'Good morning, ' + name + '! · Follow the gold marker' : 'Welcome back, ' + name + '!');
}
function start() {
  try {
    scene = world(notify);
  } catch (error) {
    $('#loading').textContent = 'The game needs WebGL 2. Enable hardware acceleration and reload.';
    console.error(error);
    return;
  }
  scene.controls(active);
  $('#start').onsubmit = (e) => {
    e.preventDefault();
    launch(!resume);
  };
  if (resume && day[resume.stage] && Array.isArray(resume.pos)) {
    $('#name').value = resume.name;
    $('#startButton').firstChild.textContent = 'Continue · ' + resume.xp + ' XP ';
    $('#fresh').hidden = false;
    $('#fresh').onclick = () => {
      resume = null;
      $('#fresh').hidden = true;
      $('#startButton').firstChild.textContent = 'Wake up ';
    };
  } else resume = null;
  $('#act').onclick = action;
  $('#journal').onclick = journal;
  $('#pause').onclick = pause;
  $('#miniMap').onclick = map;
  $('#skip').onclick = () => scene.follow(true);
  window.addEventListener('keydown', (e) => {
    if (!playing || finished || e.repeat) return;
    if (e.code === 'Escape') {
      if (modal) back?.();
      else pause();
      return;
    }
    if (!active()) return;
    if (e.code === 'KeyE') action();
    if (e.code === 'KeyJ') journal();
    if (e.code === 'KeyM' && task().zone === 'ku') map();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && active()) pause();
  });
  window.addEventListener('pagehide', save);
  let last = 0,
    saved = 0;
  function frame(time) {
    requestAnimationFrame(frame);
    if (!active() && time - last < 65) return;
    const dt = Math.min(0.12, (time - last) * 0.001);
    last = time;
    if (active() && task().id === 'sprint') {
      if (!scene.near()) sprint += dt;
      $('#task small').textContent = '62 M DASH · ' + sprint.toFixed(1) + ' S';
    }
    scene.render(time, dt, active());
    if (active()) studyNearby();
    if (active() && time - saved > 4000) {
      save();
      saved = time;
    }
  }
  frame(performance.now());
  $('#loading').remove();
  $('#title').hidden = false;
}
requestAnimationFrame(start);
