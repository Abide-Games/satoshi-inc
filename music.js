// music.js -- B39: a quiet generative music bed that tracks Capture. Loaded after game.js.
// B39: warm low-passed pad chords every 8 to 16 seconds (calm when Capture is off or 0, more
// B39: minor and suspended as it rises), a muffled heartbeat from 25% (56 to 88 bpm), a swell at
// B39: each Capture milestone and a faint beating pair of low sines near 90%. The Music button
// B39: is separate from Sound; both live in satoshi.settings.v1. Driven by one 500 ms poll that
// B39: reads game globals lazily; notes are scheduled on the Tone.js clock (no Transport).
// B39: Inert without a real DOM and Tone.js (the vm harness and the simulator never load it).
(function () {   // B39
  'use strict';   // B39
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof Tone === 'undefined') return;   // B39
  if (typeof HAS_REAL_DOM !== 'undefined' && !HAS_REAL_DOM) return;   // B39

  const LEVEL_DB = -24;          // B39: music master level when playing
  const PAD_DB = -7;             // B39: pad level inside the music bus
  const PAD_SWELL_DB = -2;       // B39: pad level at the top of a milestone swell
  const CUT_LOW = 650;           // B39: low-pass cutoff (Hz) at Capture 0
  const CUT_HIGH = 1150;         // B39: low-pass cutoff (Hz) at Capture 100
  const SWELL_UP = 2, SWELL_DOWN = 3;   // B39: swell rise and fall (seconds)
  const FADE_IN = 3, FADE_OUT = 2;      // B39: resume and pause fades (seconds)
  const PULSE_RELEASE = 0.2;            // B47: the heartbeat's envelope release (seconds), used for pulseLastAt
  const MILESTONES = [25, 50, 75];      // B39: as CAPTURE_MILESTONES in game.js
  const UNEASE_ON = 88, UNEASE_OFF = 85; // B39: unease pair fades in at 88%, out below 85%

  // B39: chords as a root and pitch classes (0 = C). Calm: major, add9 and maj7. Tense: minor and suspended.
  const CALM = [   // B39
    { name: 'Cmaj7', root: 0, pcs: [4, 7, 11] },   // B39
    { name: 'Cadd9', root: 0, pcs: [4, 7, 2] },    // B39
    { name: 'Fmaj7', root: 5, pcs: [9, 0, 4] },    // B39
    { name: 'Fadd9', root: 5, pcs: [9, 0, 7] },    // B39
    { name: 'Gadd9', root: 7, pcs: [11, 2, 9] },   // B39
    { name: 'Bbmaj7', root: 10, pcs: [2, 5, 9] },  // B39
    { name: 'Ebmaj7', root: 3, pcs: [7, 10, 2] }   // B39
  ];   // B39
  const TENSE = [   // B39
    { name: 'Am(add9)', root: 9, pcs: [0, 4, 11] },  // B39
    { name: 'Dm7', root: 2, pcs: [5, 9, 0] },        // B39
    { name: 'E7sus4', root: 4, pcs: [9, 11, 2] },    // B39
    { name: 'Fm(add9)', root: 5, pcs: [8, 0, 7] },   // B39
    { name: 'Cm7', root: 0, pcs: [3, 7, 10] },       // B39
    { name: 'Gsus4', root: 7, pcs: [0, 2, 7] },      // B39
    { name: 'Bbsus2', root: 10, pcs: [0, 5, 10] },   // B39
    { name: 'Csus2', root: 0, pcs: [2, 7, 0] }       // B39
  ];   // B39
  const CLOSING = ['C3', 'G3', 'D4', 'E4'];   // B39: one soft closing chord at the end screen

  // B39: settings (merged with Sound in game.js's saveSettings; a local fallback if it is missing)
  function readMusicSetting() {   // B39
    try {   // B39
      if (typeof loadSettings === 'function') return loadSettings().music !== false;   // B39
      const raw = localStorage.getItem('satoshi.settings.v1');   // B39
      const v = raw ? JSON.parse(raw) : null;   // B39
      return !(v && v.music === false);   // B39
    } catch (e) { return true; }   // B39
  }   // B39
  function writeMusicSetting(on) {   // B39
    if (typeof saveSettings === 'function') { saveSettings({ music: !!on }); return; }   // B39
    try {   // B39
      const raw = localStorage.getItem('satoshi.settings.v1');   // B39
      const v = (raw && JSON.parse(raw)) || {};   // B39
      localStorage.setItem('satoshi.settings.v1', JSON.stringify(Object.assign({ v: 1 }, v, { music: !!on })));   // B39
    } catch (e) { /* storage unavailable: the choice lasts this visit */ }   // B39
  }   // B39

  let musicOn = readMusicSetting();   // B39
  let g = null;                  // B39: the audio graph, built once on first start
  let nodeCount = 0;             // B39: Tone nodes created by this file (pad voices counted separately)
  let phase = 'idle';            // B39: idle | playing | paused | off | ended
  let targetGain = 0;            // B39: the music bus gain last ramped to
  let held = [];                 // B39: notes of the chord now sounding
  let prevUpper = [55, 59, 64];  // B39: upper voices of the last chord (MIDI), for voice-leading
  let prevBass = 45;             // B39: bass of the last chord (MIDI)
  let lastChord = null;          // B39: { name, kind, notes }
  let chordCount = 0, calmCount = 0, tenseCount = 0;   // B39
  let nextChordAt = 0, nextBeatAt = 0;   // B39: Tone clock times
  // B47: the latest time already handed to the heartbeat synth. Tone keeps each oscillator's start and stop times in
  // B47: order and throws "The time must be greater than or equal to the last scheduled time" when a new beat lands
  // B47: before beats queued earlier. A pause and resume within about a second (Space tapped twice) used to do that,
  // B47: because the beats queued up to 1.2 s ahead were still pending when the restart put the next beat at now + 0.1.
  let pulseLastAt = 0;   // B47
  let bpm = 0, beats = 0;        // B39
  let swellCount = 0, swellUntil = 0, lastSwellAt = null;   // B39
  let uneaseOn = false, uneaseRunning = false, uneaseStopAt = 0;   // B39
  let startCount = 0, closingPlayed = false;   // B39
  let stateRef = null, prevCapture = 0, firedMs = {};   // B39: per-run milestone tracking
  let endHandled = false;        // B39

  const now = () => Tone.now();   // B39
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));   // B39
  const note = m => Tone.Frequency(m, 'midi').toNote();   // B39
  const level = () => Tone.dbToGain(LEVEL_DB);   // B39
  const overlay = id => { const el = document.getElementById(id); return !!(el && el.classList.contains('active')); };   // B39

  function build() {   // B39: 8 Tone nodes: bus, filter, reverb, pad, pulse, unease gain, two sines
    if (g) return g;   // B39
    const bus = new Tone.Gain(0).toDestination();   // B39: own bus; never touches Tone.Destination.mute
    const reverb = new Tone.Reverb({ decay: 3.5, preDelay: 0.05, wet: 0.5 }).connect(bus);   // B39: impulse generated once
    const filter = new Tone.Filter({ type: 'lowpass', frequency: CUT_LOW, rolloff: -12, Q: 0.4 }).connect(reverb);   // B39
    const pad = new Tone.PolySynth(Tone.Synth, {   // B39
      oscillator: { type: 'triangle' },   // B39
      envelope: { attack: 3.5, decay: 2, sustain: 0.75, release: 6 }   // B39
    }).connect(filter);   // B39
    pad.maxPolyphony = 12;   // B39: a held chord plus one releasing, with room for a quick pause and resume
    pad.volume.value = PAD_DB;   // B39
    const pulse = new Tone.MembraneSynth({   // B39: a distant heartbeat, muffled by the shared low-pass
      pitchDecay: 0.06, octaves: 2,   // B39
      oscillator: { type: 'sine' },   // B39
      envelope: { attack: 0.006, decay: 0.38, sustain: 0, release: PULSE_RELEASE }   // B39   // B47: release named (was 0.2)
    }).connect(filter);   // B39
    pulse.volume.value = -3;   // B39
    const uneaseGain = new Tone.Gain(0).connect(bus);   // B39
    const u1 = new Tone.Oscillator(55, 'sine').connect(uneaseGain);   // B39: A1
    const u2 = new Tone.Oscillator(55.7, 'sine').connect(uneaseGain);   // B39: 0.7 Hz above, a slow beat
    nodeCount = 8;   // B39
    g = { bus, reverb, filter, pad, pulse, uneaseGain, u1, u2 };   // B39
    return g;   // B39
  }   // B39

  function rampParam(p, v, secs) {   // B39
    const t = now();   // B39
    p.cancelAndHoldAtTime(t);   // B39
    p.linearRampToValueAtTime(v, t + secs);   // B39
  }   // B39
  function fadeTo(v, secs) { targetGain = v; rampParam(g.bus.gain, v, secs); }   // B39

  function captureNow(st) { return st && st.captureOn ? clamp(+st.capture || 0, 0, 100) : 0; }   // B39
  function tenseWeight(c) { return c <= 0 ? 0 : clamp(0.15 + c / 100 * 0.8, 0, 0.92); }   // B39
  function cutoffFor(c) { return CUT_LOW + (CUT_HIGH - CUT_LOW) * c / 100; }   // B39
  function bpmFor(c) { return c < 25 ? 0 : c >= 75 ? 88 : 56 + (c - 25) * 32 / 50; }   // B39

  function voiceLead(ch) {   // B39: nearest placement of the three upper tones to the last chord
    const opts = ch.pcs.map(pc => { const o = []; for (let m = 52; m <= 69; m++) if (m % 12 === pc) o.push(m); return o; });   // B39
    let best = null, bestCost = Infinity;   // B39
    for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) {   // B39
      const v = [a, b, c].sort((x, y) => x - y);   // B39
      let cost = v.reduce((s, m, i) => s + Math.abs(m - prevUpper[i]), 0);   // B39
      if (v[1] - v[0] < 2 || v[2] - v[1] < 2) cost += 3;   // B39: avoid semitone clusters
      if (v.every((m, i) => m === prevUpper[i])) cost += 50;   // B39: pitches must move
      cost += Math.random() * 0.8;   // B39: a little variety between equal moves
      if (cost < bestCost) { bestCost = cost; best = v; }   // B39
    }   // B39
    let bass = 40 + ((ch.root - 40) % 12 + 12) % 12;   // B39: root in E2 to D#3
    if (Math.abs(bass + 12 - prevBass) < Math.abs(bass - prevBass) && bass + 12 <= 51) bass += 12;   // B39
    prevUpper = best; prevBass = bass;   // B39
    return [bass].concat(best).map(note);   // B39
  }   // B39

  function pickChord(c) {   // B39
    const tense = Math.random() < tenseWeight(c);   // B39
    const pool = (tense ? TENSE : CALM).filter(x => !lastChord || x.name !== lastChord.name);   // B39
    const ch = pool[Math.floor(Math.random() * pool.length)];   // B39
    return { ch, kind: tense ? 'tense' : 'calm' };   // B39
  }   // B39

  function playChord(t, c) {   // B39
    const { ch, kind } = pickChord(c);   // B39
    const notes = voiceLead(ch);   // B39
    if (held.length) g.pad.triggerRelease(held, t);   // B39
    g.pad.triggerAttack(notes, t + 0.05, 0.5);   // B39
    held = notes;   // B39
    // B40 audit finding 21: the unease pair was two sines held at 55 and 55.7 Hz until the run ended, a constant-pitch
    // B40: drone. It now follows each chord's root (an octave under the bass) and breathes in and out with every chord.
    if (uneaseOn && uneaseRunning) {   // B40
      const f = Tone.Frequency(notes[0]).toFrequency() / 2;   // B40
      g.u1.frequency.rampTo(f, 1.5, t); g.u2.frequency.rampTo(f * 1.0127, 1.5, t);   // B40: about 0.7 Hz of beating, as before
      const ug = g.uneaseGain.gain; ug.cancelAndHoldAtTime(t); ug.linearRampToValueAtTime(0.35, t + 2.5); ug.linearRampToValueAtTime(0.05, t + 7);   // B40
    }   // B40
    lastChord = { name: ch.name, kind, notes };   // B39
    chordCount++; if (kind === 'calm') calmCount++; else tenseCount++;   // B39
  }   // B39

  function releaseHeld(t) {   // B39
    if (held.length) g.pad.triggerRelease(held, t);   // B39
    held = [];   // B39
  }   // B39

  function scheduleBeats(c) {   // B39: lub-dub, scheduled up to 1.2 s ahead of the clock
    bpm = bpmFor(c);   // B39
    if (!bpm) return;   // B39
    const period = 60 / bpm, gap = Math.min(0.3, period * 0.3), t0 = now();   // B39
    if (nextBeatAt < t0 + 0.05) nextBeatAt = Math.max(t0 + 0.1, pulseLastAt + 0.05);   // B39   // B47: never before a beat already queued
    while (nextBeatAt < t0 + 1.2) {   // B39
      g.pulse.triggerAttack('G1', nextBeatAt, 0.55);   // B39: lub
      g.pulse.triggerAttack('G1', nextBeatAt + gap, 0.32);   // B39: dub
      g.pulse.triggerRelease(nextBeatAt + gap + 0.4);   // B39: let the oscillator stop between beats
      pulseLastAt = nextBeatAt + gap + 0.4 + PULSE_RELEASE;   // B47: the oscillator's last stop (release end)
      nextBeatAt += period; beats++;   // B39
    }   // B39
  }   // B39

  function swell(at) {   // B39: filter and pad rise over 2 s and back over 3 s
    const t = now(), c = captureNow(stateRef);   // B39
    const f = g.filter.frequency;   // B39
    f.cancelAndHoldAtTime(t);   // B39
    f.linearRampToValueAtTime(cutoffFor(c) + 900, t + SWELL_UP);   // B39
    f.linearRampToValueAtTime(cutoffFor(c), t + SWELL_UP + SWELL_DOWN);   // B39
    const v = g.pad.volume;   // B39
    v.cancelAndHoldAtTime(t);   // B39
    v.linearRampToValueAtTime(PAD_SWELL_DB, t + SWELL_UP);   // B39
    v.linearRampToValueAtTime(PAD_DB, t + SWELL_UP + SWELL_DOWN);   // B39
    swellUntil = t + SWELL_UP + SWELL_DOWN; swellCount++; lastSwellAt = at;   // B39
  }   // B39

  function setUnease(on) {   // B39: the beating pair runs only while near 90%
    const t = now();   // B39
    if (on && !uneaseOn) {   // B39
      if (!uneaseRunning) { g.u1.start(t); g.u2.start(t); uneaseRunning = true; }   // B39
      uneaseStopAt = 0;   // B39
      rampParam(g.uneaseGain.gain, 0.35, 6);   // B39: slow fade in
    } else if (!on && uneaseOn) {   // B39
      rampParam(g.uneaseGain.gain, 0, 4);   // B39
      uneaseStopAt = t + 4.2;   // B39
    }   // B39
    uneaseOn = on;   // B39
  }   // B39
  function stopUneaseNow() {   // B39
    if (!g) return;   // B39
    if (uneaseOn) setUnease(false);   // B39
  }   // B39
  function reapUnease() {   // B39: stop the sines once their fade-out has finished
    if (uneaseRunning && !uneaseOn && uneaseStopAt && now() >= uneaseStopAt) {   // B39
      g.u1.stop(); g.u2.stop(); uneaseRunning = false; uneaseStopAt = 0;   // B39
    }   // B39
  }   // B39

  function stopAll(secs) {   // B39: fade out and release everything (pause, Music off, restart)
    if (!g) return;   // B39
    fadeTo(0, secs);   // B39
    releaseHeld(now() + secs);   // B39
    stopUneaseNow();   // B39
    nextBeatAt = 0; bpm = 0;   // B39
  }   // B39

  function closeOut() {   // B39: one soft closing chord, then silence
    const t = now();   // B39
    releaseHeld(t);   // B39
    g.pad.triggerAttack(CLOSING, t + 0.1, 0.45);   // B39
    g.pad.triggerRelease(CLOSING, t + 3.5);   // B39
    rampParam(g.bus.gain, level(), 1);   // B39: back to normal level if paused
    g.bus.gain.linearRampToValueAtTime(0, t + 10);   // B39: then fade away under the release
    targetGain = 0;   // B39
    stopUneaseNow();   // B39
    nextBeatAt = 0; bpm = 0; closingPlayed = true;   // B39
    lastChord = { name: 'Cadd9 (closing)', kind: 'closing', notes: CLOSING.slice() };   // B39
  }   // B39

  function start() {   // B39: from idle, off or paused
    const t = now();   // B39
    fadeTo(level(), FADE_IN);   // B39
    nextChordAt = t + 0.05;   // B39: a chord straight away
    nextBeatAt = 0;   // B39
    if (phase !== 'paused') startCount++;   // B39
  }   // B39

  function poll() {   // B39: the only loop; every 500 ms
    const st = typeof state !== 'undefined' ? state : null;   // B39
    if (!st) return;   // B39
    if (st !== stateRef) { stateRef = st; prevCapture = captureNow(st); firedMs = {}; endHandled = false; closingPlayed = false; }   // B39: a new run
    const c = captureNow(st);   // B39
    const crossed = MILESTONES.filter(m => !firedMs[m] && ((prevCapture < m && c >= m) || (st.captureMilestones && st.captureMilestones[m] !== undefined)));   // B39
    crossed.forEach(m => { firedMs[m] = true; });   // B39
    prevCapture = c;   // B39
    if (g) reapUnease();   // B39
    if (st.gameEnded) {   // B39
      if (!endHandled) { endHandled = true; if (g && (phase === 'playing' || phase === 'paused')) closeOut(); else if (g) stopAll(0.5); }   // B39
      phase = 'ended';   // B39
      return;   // B39
    }   // B39
    if (!musicOn) { if (phase === 'playing' || phase === 'paused') stopAll(1.5); phase = 'off'; return; }   // B39
    const begun = typeof sound !== 'undefined' && sound.initialised && !overlay('introOverlay');   // B39
    const running = Tone.context && Tone.context.state === 'running';   // B39
    if (!begun || !running) { if (phase === 'playing' || phase === 'paused') stopAll(1.5); phase = 'idle'; return; }   // B39
    build();   // B39
    if (st.speed === 0) { if (phase === 'playing') stopAll(FADE_OUT); phase = 'paused'; return; }   // B39: player pause only; dispatches keep the music
    if (phase !== 'playing') { start(); phase = 'playing'; }   // B39
    const t = now();   // B39
    if (t >= swellUntil) rampParam(g.filter.frequency, cutoffFor(c), 2);   // B39
    if (crossed.length) swell(crossed[crossed.length - 1]);   // B39
    if (t + 0.3 >= nextChordAt) {   // B39
      playChord(Math.max(nextChordAt, t + 0.05), c);   // B39
      nextChordAt = Math.max(nextChordAt, t) + 8 + Math.random() * 8;   // B39: 8 to 16 s
    }   // B39
    scheduleBeats(c);   // B39
    if (c >= UNEASE_ON) setUnease(true);   // B39
    else if (c < UNEASE_OFF) setUnease(false);   // B39
  }   // B39

  function syncButton() {   // B39
    const b = document.getElementById('musicBtn');   // B39
    if (!b) return;   // B39
    b.classList.toggle('muted', !musicOn);   // B39
    b.setAttribute('aria-pressed', String(musicOn));   // B39
  }   // B39
  const btn = document.getElementById('musicBtn');   // B39
  if (btn) btn.addEventListener('click', () => {   // B39
    musicOn = !musicOn;   // B39
    writeMusicSetting(musicOn);   // B39
    syncButton();   // B39
    try { if (musicOn && Tone.start) Promise.resolve(Tone.start()).catch(() => {}); } catch (e) {}   // B39: a click is a user gesture
    poll();   // B39: respond at once
  });   // B39
  syncButton();   // B39
  setInterval(poll, 500);   // B39

  // B39: read-only view for the Playwright check (temp/endrun_tests/b39cmusic.js)
  window.__music = Object.freeze({   // B39
    state() {   // B39
      return {   // B39
        on: musicOn, phase, built: !!g, startCount, targetGain, level: level(),   // B39
        gain: g ? g.bus.gain.value : 0,   // B39
        cutoff: g ? g.filter.frequency.value : 0,   // B39
        lastChord, chordCount, calmCount, tenseCount, tenseWeight: tenseWeight(captureNow(stateRef)),   // B39
        bpm, beats, pulseOn: bpm > 0,   // B39
        swellCount, lastSwellAt, uneaseOn, uneaseRunning, closingPlayed,   // B39
        nodeCount, padVoices: g && g.pad._voices ? g.pad._voices.length : 0,   // B39
        contextState: Tone.context ? Tone.context.state : null   // B39
      };   // B39
    },   // B39
    get nodeCount() { return nodeCount; }   // B39
  });   // B39
})();   // B39
