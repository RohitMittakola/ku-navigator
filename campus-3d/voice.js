// One opt-in audio call per pair. The lower session ID offers, including on simultaneous joins.
export function voice(send, report, paint) {
  const peers = new Map(),
    allowed = new Set();
  let local,
    me,
    iceServers = [],
    waiting = false,
    generation = 0;
  function close(id) {
    const link = peers.get(id);
    if (!link) return;
    peers.delete(id);
    link.pc.close();
    link.audio.srcObject = null;
    link.audio.remove();
    paint();
  }
  function leave() {
    generation++;
    waiting = false;
    if (local) {
      local.getTracks().forEach((t) => t.stop());
      local = null;
      send({ type: 'voice', on: false });
    }
    for (const id of peers.keys()) close(id);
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
    waiting = true;
    paint();
    const run = ++generation;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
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
    audio.hidden = true;
    document.body.append(audio);
    const link = { pc, audio, pending: [], work: Promise.resolve() };
    peers.set(id, link);
    const signal = (data) => {
      if (peers.get(id) === link) send({ type: 'signal', to: id, data });
    };
    pc.onicecandidate = (e) => {
      if (e.candidate) signal({ candidate: e.candidate.toJSON() });
    };
    pc.ontrack = (e) => {
      audio.srcObject = new MediaStream([e.track]);
      audio.play().catch(() => {
        if (peers.get(id) === link) report('Tap Enable audio to hear the call.');
      });
    };
    pc.onconnectionstatechange = () => {
      if (peers.get(id) !== link) return;
      if (pc.connectionState === 'failed')
        report('Voice connection failed. Leave voice and rejoin, or use chat.');
      paint();
    };
    pc.addTrack(local.getAudioTracks()[0], local);
    if (me < id)
      link.work = pc
        .setLocalDescription()
        .then(() => signal({ description: pc.localDescription }))
        .catch(() => report('Could not start the call.'));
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
        if (peers.get(id) === link) report('Voice interrupted. Leave voice and rejoin.');
      });
  }
  return {
    start,
    leave,
    receive,
    membership,
    init(self, servers) {
      me = self;
      iceServers = servers;
      allowed.clear();
    },
    toggle() {
      if (!local) return;
      const t = local.getAudioTracks()[0];
      t.enabled = !t.enabled;
      announce();
    },
    listen() {
      for (const { audio } of peers.values())
        if (audio.srcObject)
          audio.play().catch(() => report('Audio playback blocked. Check browser permissions.'));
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
      return [...peers.values()].filter((v) => v.pc.connectionState === 'connected').length;
    },
  };
}
