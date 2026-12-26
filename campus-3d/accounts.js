const $ = (s) => document.querySelector(s);
export function accounts(send, connect) {
  const login = $('#credentials'),
    request = $('#requestForm'),
    profile = $('#chooseStudent'),
    admin = $('#memberAccess');
  let allowed = false;
  function device(id) {
    const key = 'ku.approval.' + id;
    try {
      let d = localStorage.getItem(key);
      if (!d) {
        d = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
          b.toString(16).padStart(2, '0'),
        ).join('');
        localStorage.setItem(key, d);
      }
      return d;
    } catch {
      return '';
    }
  }
  function form(on) {
    request.hidden = !on;
    login.hidden = on;
    if (on) $('#requestReceipt').hidden = true;
    $('#loginTitle').textContent = on ? 'Request access' : 'Meet on campus';
    $('#loginError').textContent = '';
    (on ? request : login).elements.id.focus();
  }
  const loginTip = $('#loginTip');
  const defaultTip = loginTip.textContent;
  const localPreview = ['localhost', '127.0.0.1'].includes(location.hostname);
  const demoId = /^demo([1-9]\d{0,4})$/i;
  const directDemo = (number) => localPreview ? number.length <= 4 : ['1', '2'].includes(number);
  function setLoginId(id) {
    login.elements.id.value = id;
    const demo = demoId.exec(id.trim());
    loginTip.textContent = demo && !directDemo(demo[1])
      ? 'Demo IDs need browser approval. Tap Request access, then send your code privately to Rohit.'
      : defaultTip;
  }
  login.elements.id.oninput = () => setLoginId(login.elements.id.value);
  $('#register').onclick = () => {
    choose.value = login.elements.id.value.trim().toLowerCase();
    choose.oninput();
    form(true);
  };
  $('#backLogin').onclick = () => {
    setLoginId(choose.value);
    form(false);
  };
  $('#ownerButton').onclick = () => openOwner();
  $('#ownerProfile').onclick = () => openOwner();
  $('#refreshMembers').onclick = () => send({ type: 'admin', action: 'list' });
  $('#closeOwner').onclick = () => admin.close();
  function openOwner() {
    if (!allowed) return;
    $('#adminNote').textContent = '';
    admin.showModal();
    $('#refreshMembers').click();
  }
  function role(on) {
    allowed = !!on;
    $('#ownerButton').hidden = $('#ownerProfile').hidden = !allowed;
    if (!allowed) {
      admin.close();
      $('#memberList').replaceChildren();
    }
  }
  const choose = request.elements.id;
  choose.oninput = () => {
    const m = demoId.exec(choose.value.trim());
    $('#requestTip').textContent = m
      ? directDemo(m[1])
        ? 'No request needed — sign in directly with ' + m[0].toLowerCase() + ' and password' + m[1] + '.'
        : 'Password for this ID is password' + m[1] + '. This browser will also need approval.'
      : 'Choose a password of at least 10 characters.';
  };
  for (const f of [login, request]) {
    f.onsubmit = (e) => {
      e.preventDefault();
      const id = f.elements.id.value.trim().toLowerCase();
      const msg = {
        type: f === login ? 'login' : 'request',
        id,
        password: f.elements.password.value,
        device: device(id),
      };
      if (f === request) msg.name = f.elements.campusName.value;
      f.elements.password.value = '';
      f.querySelector('button').disabled = true;
      connect(msg);
    };
  }
  function reset() {
    loginTip.textContent = defaultTip;
    role(false);
    request.hidden = true;
    request.reset();
    choose.oninput();
    request.querySelector('button').disabled = false;
    $('#requestReceipt').hidden = true;
  }
  function receipt(code, id) {
    form(false);
    login.elements.id.value = id;
    $('#requestReceipt').hidden = false;
    $('#pairCode').textContent = code;
  }
  function render(users) {
    if (!allowed) return;
    const list = $('#memberList');
    list.replaceChildren();
    $('#adminNote').textContent = '';
    for (const state of ['pending', 'approved']) {
      const members = users.filter((u) => u.state === state).sort((a, b) => b.created - a.created);
      const header = document.createElement('h3');
      header.textContent = (state === 'pending' ? 'Waiting' : 'Approved') + ' · ' + members.length;
      list.append(header);
      for (const user of members) {
        const row = document.createElement('form'),
          title = document.createElement('strong'),
          info = document.createElement('small');
        title.textContent = user.name;
        info.textContent = user.id + ' · ' + new Date(user.created).toLocaleDateString();
        row.append(title, info);
        function change(action, code) {
          send({ type: 'admin', action, id: user.id, ref: user.created, code });
        }
        if (state === 'pending') {
          const input = document.createElement('input'),
            yes = document.createElement('button');
          Object.assign(input, {
            required: true,
            placeholder: '8-char code',
            maxLength: 8,
            minLength: 8,
            pattern: '[0-9a-fA-F]{8}',
            autocomplete: 'off',
          });
          input.setAttribute('aria-label', 'Request code for ' + user.id);
          yes.textContent = 'Approve';
          row.append(input, yes);
          row.onsubmit = (e) => {
            e.preventDefault();
            change('approve', input.value);
          };
        }
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'removeMember';
        const verb = state === 'pending' ? 'Decline' : 'Revoke';
        remove.textContent = verb;
        remove.onclick = () => {
          if (remove.textContent === verb) {
            remove.textContent = 'Confirm';
            setTimeout(() => (remove.textContent = verb), 5000);
          } else change('remove');
        };
        row.append(remove);
        list.append(row);
      }
    }
  }
  return { role, reset, receipt, render, setLoginId };
}
