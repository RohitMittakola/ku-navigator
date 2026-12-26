import { moments, atStop, momentAt } from './reunion.mjs';

const $ = (s) => document.querySelector(s);
// Line drawings are shared by the little ink stamps and the full-size postcard.
const ink = {
  tea: 'M4 10H17V14Q17 20 11 20H10Q4 20 4 14ZM17 11H19A3 3 0 0 1 19 17H17M3 22H20M8 7C5 4 10 4 8 1M13 7C10 4 15 4 13 1',
  class: 'M2 4H22V15H2ZM6 8H12M6 11H10M15 13H19M4 18H20M6 18V22M18 18V22',
  lab: 'M2 4H22V17H2ZM8 8L5 11L8 14M16 8L19 11L16 14M13 7L11 15M12 17V21M7 21H17',
  mess: 'M1 12A11 11 0 1 0 23 12A11 11 0 1 0 1 12ZM5 10H19V13A7 7 0 0 1 5 13ZM12 10V19M9 5V7M15 5V7',
  hall: 'M8 17V5L21 2V15M8 9L21 6M8 17A3 3 0 1 0 2 17A3 3 0 1 0 8 17M21 15A3 3 0 1 0 15 15A3 3 0 1 0 21 15',
};

export function batchBook({ visit, act, say, ask, photo }) {
  const pages = new Map();
  let legacy;
  let me, others, storageKey, saved, groups, postcards, gathering;
  for (const stop of moments) {
    const page = document.createElement('article');
    page.dataset.stop = stop.key;
    // Only fixed artwork and labels go into this template. Player names use textContent.
    page.innerHTML = `
      <button class="visitStamp">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ink[stop.key]}"/></svg>
        <span><small>${stop.place}</small><strong>${stop.title}</strong></span>
        <span class="stampVerb">${stop.verb}</span>
      </button>
      <small class="attendance"></small>
      <div class="story" hidden>
        <p>${stop.question}</p>
        <button class="askBatch">Ask in chat</button>
        <button class="postcard" hidden>Save postcard</button>
        <button class="groupPhoto" hidden>Save group photo</button>
      </div>`;
    const { key } = stop;
    page.querySelector('.visitStamp').onclick = () => {
      if (!atStop(me.pose, key) || document.body.dataset.view !== 'walk') visit(key);
      act(stop.action);
    };
    page.querySelector('.askBatch').onclick = () => ask(stop.question);
    page.querySelector('.postcard').onclick = () => download(stop, postcards[key]);
    page.querySelector('.groupPhoto').onclick = photo;
    $('#bookPages').append(page);
    pages.set(key, page);
  }

  function paint() {
    let total = 0, gold = 0, invite = '';
    gathering = [];
    for (const { key, place } of moments) {
      const page = pages.get(key);
      const best = saved[key] || 0;
      if (best >= 2) total++;
      if (best >= 5) gold++;
      const ids = groups[key] || [];
      const here = ids.includes(me.id);
      if (here && ids.length > 1) gathering = ids.filter((id) => id !== me.id);
      const names = ids.map((id) => id === me.id ? 'You' : others.get(id)?.name).filter(Boolean);
      if (ids.length && !here && !invite) invite = place;
      page.classList.toggle('live', !!ids.length);
      page.classList.toggle('invite', !!ids.length && !here);
      page.classList.toggle('stamped', best >= 2);
      page.classList.toggle('gold', best >= 5);
      const record = best >= 5 ? '★ Gold · ' + best : best >= 2 ? '✓ Stamped · ' + best : '';
      const live = names.length ? 'Now · ' + names.join(', ') : '';
      const line = page.querySelector('.attendance');
      line.textContent = [record, live].filter(Boolean).join('   /   ');
      line.hidden = !line.textContent;
      page.querySelector('.story').hidden = !here && !postcards[key];
      page.querySelector('.postcard').hidden = !postcards[key];
      page.querySelector('.groupPhoto').hidden = !here || ids.length < 2;
    }
    $('#stampCount').textContent = total + ' of ' + moments.length + ' stamped  /  ' + gold + ' gold';
    $('#bookButton span').textContent = invite ? 'Join · ' + invite : 'Batch book ' + total + '/' + moments.length;
    $('#bookButton').classList.toggle('invited', !!invite);
    document.body.classList.toggle('gathered', gathering.length > 0);
  }
  function start(self, roster, account, snapshot) {
    me = self;
    others = roster;
    groups = snapshot || {};
    if (storageKey !== 'ku.book.v1.' + account) {
      storageKey = 'ku.book.v1.' + account;
      saved = {};
      postcards = {};
      try {
        const previous = JSON.parse(localStorage.getItem(storageKey));
        for (const { key } of moments) {
          const n = previous?.[key];
          if (Number.isInteger(n) && n >= 2 && n <= 8) saved[key] = n;
        }
      } catch {
        // Browser storage is optional.
      }
    }
    // During a rolling update, older rooms still relay the same Walk poses.
    legacy = snapshot == null;
    if (legacy) for (const person of others.values()) track(person.id, person.pose);
    $('#bookButton').hidden = false;
    paint();
  }
  function track(id, pose) {
    if (!legacy || !me) return;
    const stop = pose && momentAt(pose);
    for (const { key } of moments) {
      const ids = groups[key] || [];
      if (ids.includes(id) === (stop === key)) continue;
      update(key, stop === key ? [...ids, id] : ids.filter((other) => other !== id));
    }
  }
  function update(key, ids) {
    const stop = moments.find((m) => m.key === key);
    if (!me || !stop) return;
    const last = groups[key] || [];
    groups[key] = ids;
    if (ids.includes(me.id)) {
      if (ids.length >= 2) {
        const names = ids.map((id) => id === me.id ? me.name : others.get(id)?.name);
        if (!postcards[key] || names.length >= postcards[key].names.length)
          postcards[key] = { names, date: new Date() };
        if (ids.length > (saved[key] || 0)) {
          saved[key] = ids.length;
          try {
            localStorage.setItem(storageKey, JSON.stringify(saved));
          } catch {
            $('#bookStorage').textContent = 'Storage unavailable. Save your postcards before signing out.';
          }
        }
        if (!last.includes(me.id) || last.length < 2 || (last.length < 5 && ids.length >= 5))
          say((ids.length >= 5 ? '★ Gold stamp' : 'Stamp earned') + ' · ' + stop.title + ' · Open your batch book');
      } else if (!last.length) say(stop.question + ' Open your batch book to ask in chat.');
    } else if (!last.length && ids.length) {
      say((others.get(ids[0])?.name || 'A friend') + ' started “' + stop.title + '” · Join from the batch book');
    }
    paint();
  }
  function end() {
    me = storageKey = postcards = null;
    document.body.classList.remove('gathered');
    $('#bookButton').hidden = true;
    for (const page of pages.values()) page.querySelector('.attendance').textContent = '';
  }
  return { start, update, track, end, get gathering() { return gathering; } };
}

function download(stop, { names, date }) {
  const card = document.createElement('canvas');
  card.width = 1200;
  card.height = 800;
  const c = card.getContext('2d');
  const pine = '#10483f', paper = '#fff6db', accent = names.length >= 5 ? '#ffce62' : '#ade5cd';
  function text(value, x, y, font, color, width) {
    c.fillStyle = color;
    c.font = font;
    c.fillText(value, x, y, width);
  }
  c.fillStyle = pine;
  c.fillRect(0, 0, 1200, 800);
  c.fillStyle = paper;
  c.fillRect(22, 312, 1156, 466);
  c.strokeStyle = accent;
  c.lineWidth = 2;
  c.strokeRect(22, 22, 1156, 756);
  text('K A K A T I Y A   U N I V E R S I T Y     /     W A R A N G A L', 72, 93, 'bold 23px Arial', accent, 800);
  text(stop.title, 66, 196, 'bold 82px Georgia', paper, 790);
  const day = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  text(stop.place + '    /    ' + day, 72, 261, '32px Arial', paper, 780);
  c.save();
  c.translate(1020, 167);
  c.rotate(-0.16);
  for (const r of [94, 103]) {
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.stroke();
  }
  c.scale(5, 5);
  c.translate(-12, -12);
  c.lineWidth = 1.35;
  c.lineCap = c.lineJoin = 'round';
  c.stroke(new Path2D(ink[stop.key]));
  c.restore();
  text(stop.question, 72, 396, 'italic 38px Georgia', pine, 1050);
  c.strokeStyle = '#d3c7a9';
  c.setLineDash([8, 7]);
  c.beginPath();
  c.moveTo(72, 440);
  c.lineTo(1128, 440);
  c.stroke();
  names.forEach((name, i) => text(name, 72 + (i % 2) * 544, 500 + Math.floor(i / 2) * 57,
    'italic bold 39px Georgia', '#22447a', 495));
  text('OUR BATCH BOOK     /     ' + names.length + ' TOGETHER', 72, 740, 'bold 23px Arial', pine, 700);
  if (names.length >= 5) text('★   GOLD STAMP', 922, 740, 'bold 23px Arial', '#975207', 210);
  const a = document.createElement('a');
  a.download = 'KU-' + stop.key + '-postcard.png';
  a.href = card.toDataURL('image/png');
  a.click();
}
