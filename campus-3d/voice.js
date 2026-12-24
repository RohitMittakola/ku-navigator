// One opt-in audio call per pair. Uses WebRTC P2P first and falls back to WebSocket audio relay when NAT blocks P2P.
const RELAY_RATE = 16000;
const CHUNK_SAMPLES = 2560;
const muLawTable = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const u = ~i & 0xff;
  const sign = u & 0x80;
  const exp = (u >> 4) & 0x07;
  const mantissa = u & 0x0f;
  const mag = (((mantissa << 3) + 0x84) << exp) - 0x84;
  muLawTable[i] = (sign ? -mag : mag) / 32768;
}

function encodeMuLaw(sample) {
  let s = Math.max(-32635, Math.min(32635, (sample * 32767) | 0));
  const sign = s < 0 ? 0x80 : 0;
  if (s < 0) s = -s;
  s += 0x84;
  let exp = 7;
  for (let mask = 0x4000; (s & mask) === 0 && exp > 0; mask >>= 1) exp--;
  return (~(sign | (exp << 4) | ((s >> (exp + 3)) & 0x0f))) & 0xff;
}

function toBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

export function voice(send, report, paint) {
  const peers = new Map(),
    allowed = new Set();
  let local,
    me,
    iceServers = [],
    waiting = false,
    generation = 0,
    ctx,
    sourceNode,
    processor,
    zeroGain,
    phase = 0,
    bufLen = 0,
    blocked = false;
  const outBuf = new Uint8Array(CHUNK_SAMPLES);

  function ensureContext() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) ctx = new Ctx();
    }
    if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function needsRelay() {
    for (const link of peers.values()) if (link.relay && link.pc.connectionState !== 'connected') return true;
    return false;
  }

  function teardownCapture() {
    phase = 0;
    bufLen = 0;
    sourceNode?.disconnect();
    processor?.disconnect();
    zeroGain?.disconnect();
    if (processor) processor.onaudioprocess = null;
    sourceNode = processor = zeroGain = null;
  }

  function setupCapture(stream) {
    teardownCapture();
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    sourceNode = audioCtx.createMediaStreamSource(stream);
    processor = audioCtx.createScriptProcessor(2048, 1, 1);
    zeroGain = audioCtx.createGain();
    zeroGain.gain.value = 0;
    const ratio = audioCtx.sampleRate / RELAY_RATE;
    processor.onaudioprocess = (e) => {
      if (!local || local !== stream || !local.getAudioTracks()[0]?.enabled || !needsRelay()) {
        phase = 0;
        bufLen = 0;
        return;
      }
      const input = e.inputBuffer.getChannelData(0);
      while (phase < input.length) {
        const idx = phase | 0;
        const frac = phase - idx;
        const a = input[idx];
        const b = idx + 1 < input.length ? input[idx + 1] : a;
        outBuf[bufLen++] = encodeMuLaw(a + (b - a) * frac);
        if (bufLen === CHUNK_SAMPLES) {
          send({ type: 'audio', data: toBase64(outBuf), rate: RELAY_RATE });
          bufLen = 0;
        }
        phase += ratio;
      }
      phase -= input.length;
    };
    sourceNode.connect(processor);
    processor.connect(zeroGain);
    zeroGain.connect(audioCtx.destination);
  }

  function close(id) {
    const link = peers.get(id);
    if (!link) return;
    peers.delete(id);
    clearTimeout(link.timer);
    link.pc.close();
    link.audio.srcObject = null;
    link.audio.remove();
    paint();
  }

  function resetPeers() {
    blocked = false;
    for (const id of [...peers.keys()]) close(id);
    allowed.clear();
    paint();
  }

  function leave() {
    generation++;
    waiting = false;
    blocked = false;
    teardownCapture();
    if (local) {
      local.getTracks().forEach((t) => t.stop());
      local = null;
      send({ type: 'voice', on: false });
    }
    for (const id of [...peers.keys()]) close(id);
    paint();
  }

  function announce() {
    send({ type: 'voice', on: true, muted: !local.getAudioTracks()[0].enabled });
    paint();
  }

  async function start() {
    if (local) return leave();
    if (waiting) return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection)
      return report('Voice needs HTTPS or localhost and microphone access.');
    ensureContext();
    waiting = true;
    paint();
    const run = ++generation;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false,
      });
      if (run !== generation) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      local = stream;
      const track = stream.getAudioTracks()[0];
      track.enabled = false;
      track.onended = () => {
        if (local === stream) leave();
      };
      setupCapture(stream);
      announce();
      // Wait for the server to confirm voice membership before making offers.
    } catch {
      if (run === generation) report('Microphone unavailable. Check site permissions or use text chat.');
    } finally {
      if (run === generation) {
        waiting = false;
        paint();
      }
    }
  }

  function ensure(id) {
    if (peers.has(id)) return peers.get(id);
    const pc = new RTCPeerConnection({ iceServers }),
      audio = document.createElement('audio');
    audio.autoplay = true;
    audio.playsInline = true;
    audio.style.cssText = 'position:fixed;width:0;height:0;opacity:0;pointer-events:none';
    document.body.append(audio);
    const link = { pc, audio, pending: [], work: Promise.resolve(), relay: false, timer: 0, nextTime: 0 };
    peers.set(id, link);
    link.timer = setTimeout(() => {
      if (peers.get(id) === link && pc.connectionState !== 'connected') {
        link.relay = true;
        paint();
      }
    }, 2500);
    const signal = (data) => {
      if (peers.get(id) === link) send({ type: 'signal', to: id, data });
    };
    pc.onicecandidate = (e) => {
      if (e.candidate) signal({ candidate: e.candidate.toJSON() });
    };
    pc.ontrack = (e) => {
      audio.srcObject = e.streams?.[0] || new MediaStream([e.track]);
      audio.play().catch(() => {
        if (peers.get(id) === link) report('Tap Enable audio to hear the call.');
      });
    };
    const syncState = () => {
      if (peers.get(id) !== link) return;
      if (pc.connectionState === 'connected') {
        clearTimeout(link.timer);
        link.relay = false;
      } else if (pc.connectionState === 'failed' || pc.iceConnectionState === 'failed') {
        clearTimeout(link.timer);
        link.relay = true;
      }
      paint();
    };
    pc.onconnectionstatechange = syncState;
    pc.oniceconnectionstatechange = syncState;
    pc.addTrack(local.getAudioTracks()[0], local);
    if (me < id)
      link.work = pc
        .setLocalDescription()
        .then(() => signal({ description: pc.localDescription }))
        .catch(() => {
          if (peers.get(id) === link) link.relay = true;
        });
    return link;
  }

  function membership(id, on) {
    if (id === me) {
      if (on && local) for (const other of allowed) ensure(other);
      return;
    }
    if (!on) {
      allowed.delete(id);
      close(id);
      return;
    }
    allowed.add(id);
    if (local) ensure(id);
  }

  function receive(id, data) {
    if (!local || !allowed.has(id) || !data) return;
    const link = ensure(id),
      { pc, pending } = link;
    link.work = link.work
      .then(async () => {
        if (peers.get(id) !== link) return;
        if (data.description) {
          if (data.description.type !== (id < me ? 'offer' : 'answer')) return;
          await pc.setRemoteDescription(data.description);
          if (data.description.type === 'offer') {
            await pc.setLocalDescription();
            if (peers.get(id) === link)
              send({ type: 'signal', to: id, data: { description: pc.localDescription } });
          }
          for (const c of pending.splice(0)) await pc.addIceCandidate(c);
        } else if (data.candidate) {
          if (pc.remoteDescription) await pc.addIceCandidate(data.candidate);
          else if (pending.length < 64) pending.push(data.candidate);
        }
      })
      .catch(() => {
        if (peers.get(id) === link) {
          link.relay = true;
          paint();
        }
      });
  }

  function audio(id, data, rate) {
    if (
      !local ||
      !allowed.has(id) ||
      typeof data !== 'string' ||
      !Number.isFinite(rate) ||
      rate < 8000 ||
      rate > 48000
    )
      return;
    const link = peers.get(id);
    if (!link || link.pc.connectionState === 'connected') return;
    if (!link.relay) {
      clearTimeout(link.timer);
      link.relay = true;
      paint();
    }
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      if (!blocked) {
        blocked = true;
        report('Tap Enable audio to hear the call.');
      }
      return;
    }
    let raw;
    try {
      raw = atob(data);
    } catch {
      return;
    }
    if (!raw.length) return;
    const abuf = audioCtx.createBuffer(1, raw.length, rate);
    const ch = abuf.getChannelData(0);
    for (let i = 0; i < raw.length; i++) ch[i] = muLawTable[raw.charCodeAt(i)];
    const now = audioCtx.currentTime;
    if (!link.nextTime || link.nextTime < now - 0.05 || link.nextTime > now + 0.5)
      link.nextTime = now + 0.04;
    const src = audioCtx.createBufferSource();
    src.buffer = abuf;
    src.connect(audioCtx.destination);
    src.start(link.nextTime);
    link.nextTime += abuf.duration;
  }

  return {
    start,
    leave,
    resetPeers,
    reannounce() {
      if (local) announce();
    },
    receive,
    audio,
    membership,
    init(self, servers) {
      me = self;
      iceServers = servers;
      allowed.clear();
    },
    toggle() {
      if (!local) return;
      ensureContext();
      bufLen = 0;
      const t = local.getAudioTracks()[0];
      t.enabled = !t.enabled;
      announce();
    },
    listen() {
      blocked = false;
      ensureContext();
      for (const { audio: el } of peers.values())
        if (el.srcObject)
          el.play().catch(() => report('Audio playback blocked. Check browser permissions.'));
    },
    get joined() {
      return !!local;
    },
    get pending() {
      return waiting;
    },
    get muted() {
      return !local?.getAudioTracks()[0]?.enabled;
    },
    get connected() {
      return [...peers.values()].filter((v) => v.pc.connectionState === 'connected' || v.relay).length;
    },
  };
}
