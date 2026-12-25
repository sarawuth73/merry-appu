/* Shared synthesized background-music player (no audio files).
   BGM.create({ bpm, label, volume, lowpass, reverb, build(I) -> { loop, events, play(e, t, I) } })
   Starts on load if the browser allows, else on the first tap/key. Follows the shared 🔔 toggle (Sound.on)
   and writes the song name into #song. */
const BGM = (() => {
  const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const fq = n => { const m = n.match(/^([A-G]#?)(-?\d)$/); return 440 * Math.pow(2, (N[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
  const seq = str => str.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [n, +d]; });

  function create(cfg) {
    let ac, out, noise, song, evIx = 0, t0 = 0, round = 0, started = false, playing = false;
    const SPB = 60 / cfg.bpm;
    const I = { fq, seq, SPB, get ac() { return ac; }, get out() { return out; }, get round() { return round; } };

    /* ---- instruments ---- */
    I.env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0005, t + a + dec); };
    I.osc = (type, f, t, a, v, dec, dest = out) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      I.env(g, t, a, v, dec); o.connect(g).connect(dest); o.start(t); o.stop(t + a + dec + .05); return o;
    };
    I.harp = (f, t, v = .1) => { I.osc('triangle', f, t, .004, v, 1.6); I.osc('sine', f * 2, t, .004, v * .35, .6); };
    I.piano = (f, t, v = .12, d = 1.8) => { I.osc('sine', f, t, .006, v, d); I.osc('triangle', f * 2, t, .006, v * .22, d * .4); I.osc('sine', f * 3, t, .004, v * .08, .25); };
    I.bell = (f, t, v = .05) => { I.osc('sine', f, t, .002, v, 1.4); I.osc('sine', f * 2.76, t, .002, v * .4, .5); };
    I.flute = (f, t, d, v = .09) => {
      const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .008, t + .35);
      lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .08); g.gain.setValueAtTime(v * .85, t + Math.max(.1, d - .08)); g.gain.exponentialRampToValueAtTime(.0005, t + d + .35);
      o.connect(g).connect(out); o.start(t); lfo.start(t); o.stop(t + d + .4); lfo.stop(t + d + .4);
      const b = ac.createBufferSource(), bf = ac.createBiquadFilter(), bg = ac.createGain();   // breath
      b.buffer = noise; bf.type = 'bandpass'; bf.frequency.value = f * 2; bf.Q.value = 3;
      I.env(bg, t, .03, v * .25, .15); b.connect(bf).connect(bg).connect(out); b.start(t, Math.random(), .3);
    };
    I.pad = (fs, t, d, v = .03, cut = 900) => {
      const fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = 'lowpass'; fl.frequency.value = cut;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(v * .8, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d + .4);
      fl.connect(g).connect(out);
      fs.forEach(f => [-6, 6].forEach(c => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(fl); o.start(t); o.stop(t + d + .5); }));
    };
    I.noise = (t, v, d, type, f, q = 1) => {
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      I.env(g, t, .005, v, d); s.connect(fl).connect(g).connect(out); s.start(t, Math.random(), d + .05);
    };
    I.chirp = (t, v = .03) => {                 // a little songbird
      const n = 2 + (Math.random() * 3 | 0), base = 2600 + Math.random() * 1400;
      for (let i = 0; i < n; i++) {
        const o = ac.createOscillator(), g = ac.createGain(), tt = t + i * .11;
        o.frequency.setValueAtTime(base, tt); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * .4), tt + .06);
        I.env(g, tt, .005, v, .07); o.connect(g).connect(out); o.start(tt); o.stop(tt + .1);
      }
    };
    I.thump = (t, v = .15) => {
      [0, .2].forEach((off, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(i ? 58 : 70, t + off); o.frequency.exponentialRampToValueAtTime(40, t + off + .2); I.env(g, t + off, .01, i ? v * .7 : v, .22); o.connect(g).connect(out); o.start(t + off); o.stop(t + off + .3); });
    };

    function init() {
      ac = Sound.ensure(); if (!ac) return false;
      out = ac.createGain(); out.gain.value = 0;
      const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = cfg.lowpass || 6000;
      const conv = ac.createConvolver(), len = ac.sampleRate * 2.4, ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2); }
      conv.buffer = ir; const wet = ac.createGain(); wet.gain.value = cfg.reverb ?? .3;
      out.connect(warm); warm.connect(ac.destination); warm.connect(conv); conv.connect(wet); wet.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      song = cfg.build(I);
      song.events.sort((a, b) => a.b - b.b);
      return true;
    }
    function tick() {
      if (!Sound.on) { if (playing) { playing = false; out.gain.setTargetAtTime(0, ac.currentTime, .15); } return; }
      if (!playing) { playing = true; out.gain.setTargetAtTime(cfg.volume || .5, ac.currentTime, .8); t0 = ac.currentTime + .15; evIx = 0; round = 0; }
      const horizon = ac.currentTime + .25;
      for (;;) {
        if (evIx >= song.events.length) { evIx = 0; t0 += song.loop * SPB; round++; }
        const e = song.events[evIx], t = t0 + e.b * SPB;
        if (t > horizon) break;
        evIx++;
        if (t < ac.currentTime - .05) continue;
        song.play(e, t, I);
      }
    }
    function start() {
      if (started) { if (ac && ac.state === 'suspended' && Sound.on) ac.resume(); return; }
      if (!Sound.on || !init()) return;
      started = true; setInterval(tick, 50);
      const el = document.getElementById('song');
      const show = () => { if (el) el.textContent = ac.state === 'running' ? cfg.label : 'แตะจอเพื่อเปิดเพลง'; };
      setTimeout(show, 300); ac.addEventListener && ac.addEventListener('statechange', show);
    }
    start();
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => setTimeout(start, 0), true));
    return { start };
  }
  return { create, fq, seq };
})();
