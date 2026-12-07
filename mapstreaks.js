// mapstreaks.js -- B38: transactions as curved orange streaks between the map's region pins.
// Display only. Loaded after game.js by index.html; the headless simulator (tools/sim) never
// loads it. It reads game state (state, MONTHS_PER_TICK, _bd, PHONE_MAX_WIDTH) and never writes
// it, and it never calls Math.random: streak picks come from its own small generator, so the
// game's random sequence is untouched.
//
// One <canvas class="map-flow"> sits inside #mapFrame, above the map image and below the SVG
// pins. Rate follows global adoption (none below 0.5%), scaled by game speed; endpoints are
// weighted by regional adoption x sqrt(population) plus a small floor, so empty regions light up
// now and then. At most 24 streaks alive (10 on phones), each 1.4 s. Off during the Satoshi era,
// B39: superseded figures above. Streaks are now shooting stars: a bright warm-white head with a soft glow and a
// B39: thin tapering tail in Bitcoin orange about 0.27 of the arc long (three times the head's travel in 0.1 s),
// B39: from 0.05% adoption; rate log-interpolated through 0.4/s at 0.05%, 1.5 at 1%, 3.5 at 10%, 8 at 50% (held
// B39: above), at 3x and scaled by game speed. At most 40 alive (16 on phones), each 1.1 s. In the Satoshi era a
// B39: faint trickle (0.3/s, 40% alpha) once adoption passes 0.05%. Still off
// under prefers-reduced-motion (it follows changes), while the game is paused (live streaks
// finish first) and during the end-of-run breakdown. The animation frame loop is cancelled
// whenever nothing is alive and nothing may spawn; render() in game.js wakes it again.
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof window.matchMedia !== 'function') return;
  const frame = document.getElementById('mapFrame');
  if (!frame) return;

  const VB_X = 2, VB_Y = 240, VB_W = 836, VB_H = 470;   // the map SVG's viewBox
  const LIFE_S = 1.1;   // B39: was 1.4
  const HEAD = 0.27;   // B39: the lit tail as a share of the arc, three times the head's travel in 0.1 s (was 0.18)
  const MAX_DESKTOP = 40, MAX_PHONE = 16;   // B39: were 24 and 10
  const MIN_ADOPTION = 0.05;   // B39: adoption (%) from which stars show
  const RATE_PTS = [[0.05, 0.4], [1, 1.5], [10, 3.5], [50, 8]];   // B39: [adoption %, stars a second at 3x]
  const TRICKLE_RATE = 0.3, TRICKLE_ALPHA = 0.4;   // B39: the Satoshi-era trickle
  const TAIL_COLOUR = 'rgba(247,147,26,0)', MID_COLOUR = 'rgba(247,147,26,0.95)', HEAD_COLOUR = 'rgba(255,244,226,1)';   // B39
  const REF_PACE = 0.7;      // B40: game months a second at the default speed (3x): rate x1 there (was REF_STEP 0.42 a 600 ms tick)
  const SAMPLES = 6;   // B39: points per drawn tail (was 8)

  // Own random source (mulberry32), seeded from the clock, never Math.random.
  let seed = (Date.now() ^ 0x5a705b1) >>> 0;
  function rand() {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'map-flow';
  canvas.setAttribute('aria-hidden', 'true');
  const svg = document.getElementById('mapSvg');
  if (svg && svg.parentNode === frame) frame.insertBefore(canvas, svg); else frame.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let cssW = 0, cssH = 0, dpr = 1;
  function resize() {
    cssW = frame.clientWidth; cssH = frame.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
  }
  resize();
  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(frame);
  else window.addEventListener('resize', resize);

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = mq.matches;
  const onMotion = e => { reduced = e.matches; if (reduced) stop(); else wake(); };
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onMotion);
  else if (typeof mq.addListener === 'function') mq.addListener(onMotion);

  // B39: the --orange lookup is gone; the stars use the fixed Bitcoin-orange stops above

  const streaks = [];
  let raf = null, last = 0, acc = 0;
  let forcedRate = null;   // tests only: streaks per second, overriding the adoption curve
  const perf = { frames: 0, totalMs: 0, peakMs: 0, peakAlive: 0, recent: [], spawned: 0, draw: [] };   // B39: spawned, draw

  function st() { return (typeof state !== 'undefined') ? state : null; }
  function breakdownActive() { return (typeof _bd !== 'undefined') && _bd && _bd.active; }
  // May streaks show at all right now (a live one may finish even when spawning stops)?
  function visible() {
    const s = st();
    return !!s && !reduced && !breakdownActive() && !document.hidden;   // B39: the Satoshi era no longer hides them
  }
  // B39: stars a second at 3x for adoption A (%), straight lines between RATE_PTS in log(A), held above 50%
  function baseRate(A) {   // B39
    if (!(A >= MIN_ADOPTION)) return 0;   // B39
    const P = RATE_PTS;   // B39
    if (A >= P[P.length - 1][0]) return P[P.length - 1][1];   // B39
    for (let i = 1; i < P.length; i++) {   // B39
      if (A > P[i][0]) continue;   // B39
      const f = (Math.log(A) - Math.log(P[i - 1][0])) / (Math.log(P[i][0]) - Math.log(P[i - 1][0]));   // B39
      return P[i - 1][1] + f * (P[i][1] - P[i - 1][1]);   // B39
    }   // B39
    return P[P.length - 1][1];   // B39
  }   // B39
  function rate() {
    const s = st();
    if (!s) return 0;
    if (forcedRate != null) return forcedRate;
    const A = Number(s.adoption) || 0;
    if (A < MIN_ADOPTION) return 0;   // B39: was 0.5
    const base = s.satoshiActive ? TRICKLE_RATE : baseRate(A);   // B39: was a power curve from 0.25/s at 0.5%
    const pace = (typeof gameMonthsPerSecond === 'function') ? gameMonthsPerSecond(s.speed) : REF_PACE;   // B40: the game's real-time pace (ticks now vary in length, not in game months)
    return base * pace / REF_PACE;   // B40: was step / REF_STEP
  }
  function canSpawn() { const s = st(); return visible() && !!s.running && rate() > 0; }
  function cap() {
    const phoneW = (typeof PHONE_MAX_WIDTH !== 'undefined') ? PHONE_MAX_WIDTH : 599;
    return (typeof phoneLayout === 'function' ? phoneLayout() : window.innerWidth <= phoneW) ? MAX_PHONE : MAX_DESKTOP;   // B44: phones in landscape too (phoneLayout is never true at 900 px or wider)
  }

  // Map units to canvas CSS pixels, as the SVG's xMidYMid meet does.
  function toPx(x, y) {
    const sc = Math.min(cssW / VB_W, cssH / VB_H);
    const ox = (cssW - VB_W * sc) / 2, oy = (cssH - VB_H * sc) / 2;
    return [ox + (x - VB_X) * sc, oy + (y - VB_Y) * sc];
  }
  function pick(regions, weights, total, not) {
    let t = rand() * (total - (not >= 0 ? weights[not] : 0));
    for (let i = 0; i < regions.length; i++) {
      if (i === not) continue;
      t -= weights[i];
      if (t <= 0) return i;
    }
    for (let i = regions.length - 1; i >= 0; i--) if (i !== not) return i;
    return -1;
  }
  function spawn() {
    const s = st();
    const regions = (s && s.regions) || [];
    if (regions.length < 2) return;
    const weights = regions.map(r => ((Number(r.adoption) || 0) / 100) * Math.sqrt(Number(r.pop) || 0) + 0.02);
    const total = weights.reduce((a, b) => a + b, 0);
    const a = pick(regions, weights, total, -1);
    const b = pick(regions, weights, total, a);
    if (a < 0 || b < 0) return;
    const ra = regions[a], rb = regions[b];
    // Pin dots in map units (cx, cy + 24, as renderMap draws them).
    const x0 = ra.cx, y0 = ra.cy + 24, x2 = rb.cx, y2 = rb.cy + 24;
    const d = Math.hypot(x2 - x0, y2 - y0);
    const a0 = s.satoshiActive ? TRICKLE_ALPHA : 1;   // B39: faint in the Satoshi era
    streaks.push({ x0, y0, x1: (x0 + x2) / 2, y1: (y0 + y2) / 2 - 0.2 * d, x2, y2, age: 0, a0 });   // B39: a0 added
    perf.spawned++;   // B39
  }

  // B39: draw() rewritten for shooting stars. Per star: one gradient-filled tapering tail polygon along the arc
  // B39: (orange, transparent at the tail end, warm white at the head) and two plain arcs for the head and its glow.
  // B39: No shadowBlur and no radial gradients, so the cost stays at a few path fills per star.
  const LX = new Float64Array(SAMPLES + 1), LY = new Float64Array(SAMPLES + 1);   // B39: left edge of the tail
  const RX = new Float64Array(SAMPLES + 1), RY = new Float64Array(SAMPLES + 1);   // B39: right edge of the tail
  function draw() {
    const d0 = performance.now();   // B39: draw cost on its own
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    if (!streaks.length) { noteDraw(d0); return; }   // B39
    for (const k of streaks) {   // B39
      const u = Math.min(1, k.age / LIFE_S);   // B39
      const head = Math.min(1, u * (1 + HEAD)), tail = Math.max(0, head - HEAD);   // B39
      if (head <= tail) continue;   // B39
      const env = Math.min(1, u / 0.08) * (u > 0.72 ? Math.max(0, (1 - u) / 0.28) : 1);   // B39: quick in, soft out
      if (env <= 0) continue;   // B39
      const P = toPx(k.x0, k.y0), C = toPx(k.x1, k.y1), Q = toPx(k.x2, k.y2);   // B39
      let hx = 0, hy = 0, tx = 0, ty = 0;   // B39
      for (let i = 0; i <= SAMPLES; i++) {   // B39
        const t = tail + (head - tail) * i / SAMPLES, m = 1 - t;   // B39
        const x = m * m * P[0] + 2 * m * t * C[0] + t * t * Q[0];   // B39
        const y = m * m * P[1] + 2 * m * t * C[1] + t * t * Q[1];   // B39
        const dx = 2 * m * (C[0] - P[0]) + 2 * t * (Q[0] - C[0]), dy = 2 * m * (C[1] - P[1]) + 2 * t * (Q[1] - C[1]);   // B39: tangent
        const dl = Math.hypot(dx, dy) || 1;   // B39
        const w = 0.7 * i / SAMPLES;   // B39: half-width, 0 at the tail end to 0.7 px (about 1.4 px wide) at the head
        LX[i] = x - dy / dl * w; LY[i] = y + dx / dl * w; RX[i] = x + dy / dl * w; RY[i] = y - dx / dl * w;   // B39
        if (i === 0) { tx = x; ty = y; }   // B39
        hx = x; hy = y;   // B39
      }   // B39
      ctx.globalAlpha = 0.95 * env * k.a0;   // B39
      const g = ctx.createLinearGradient(tx, ty, hx, hy);   // B39
      g.addColorStop(0, TAIL_COLOUR); g.addColorStop(0.55, MID_COLOUR); g.addColorStop(1, HEAD_COLOUR);   // B39
      ctx.fillStyle = g;   // B39
      ctx.beginPath();   // B39
      ctx.moveTo(LX[0], LY[0]);   // B39
      for (let i = 1; i <= SAMPLES; i++) ctx.lineTo(LX[i], LY[i]);   // B39
      for (let i = SAMPLES; i >= 0; i--) ctx.lineTo(RX[i], RY[i]);   // B39
      ctx.closePath();   // B39
      ctx.fill();   // B39
      ctx.fillStyle = 'rgba(255,190,110,0.4)';   // B39: soft glow, 3 px
      ctx.beginPath(); ctx.arc(hx, hy, 3, 0, Math.PI * 2); ctx.fill();   // B39
      ctx.fillStyle = HEAD_COLOUR;   // B39: bright core
      ctx.beginPath(); ctx.arc(hx, hy, 1.5, 0, Math.PI * 2); ctx.fill();   // B39
    }
    ctx.globalAlpha = 1;
    noteDraw(d0);   // B39
  }
  function noteDraw(d0) {   // B39: keeps the last 600 draw times for stats()
    perf.draw.push(performance.now() - d0);   // B39
    if (perf.draw.length > 600) perf.draw.shift();   // B39
  }   // B39

  function step(now) {
    raf = null;
    const t0 = performance.now();
    const dt = last ? Math.min(0.1, Math.max(0, (now - last) / 1000)) : 0;
    last = now;
    if (!visible()) { stop(); return; }
    for (const k of streaks) k.age += dt;
    for (let i = streaks.length - 1; i >= 0; i--) if (streaks[i].age >= LIFE_S) streaks.splice(i, 1);
    if (canSpawn()) {
      acc += rate() * dt;
      const max = cap();
      while (acc >= 1) { if (streaks.length < max) spawn(); acc -= 1; }
    } else acc = 0;
    draw();
    const ms = performance.now() - t0;
    perf.frames++; perf.totalMs += ms;
    if (ms > perf.peakMs) perf.peakMs = ms;
    if (streaks.length > perf.peakAlive) perf.peakAlive = streaks.length;
    perf.recent.push(ms); if (perf.recent.length > 120) perf.recent.shift();
    if (streaks.length || canSpawn()) raf = requestAnimationFrame(step);
    else { last = 0; draw(); }   // idle: the loop stops; render() wakes it
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = null; last = 0; acc = 0;
    streaks.length = 0;
    draw();
  }
  function wake() {
    if (raf || !canSpawn()) return;
    last = 0;
    raf = requestAnimationFrame(step);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else wake(); });

  // Small API for tests and the coordinator's checks.
  window.mapStreaks = {
    wake,
    stop,
    stats() {
      const r = perf.recent;
      return {
        running: !!raf, alive: streaks.length, rate: rate(), canSpawn: canSpawn(), visible: visible(), reduced, cap: cap(),
        frames: perf.frames, avgMs: perf.frames ? perf.totalMs / perf.frames : 0, peakMs: perf.peakMs, peakAlive: perf.peakAlive,
        recentAvgMs: r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0,   // B39: comma added
        spawned: perf.spawned,   // B39
        drawAvgMs: perf.draw.length ? perf.draw.reduce((a, b) => a + b, 0) / perf.draw.length : 0,   // B39
        drawP95Ms: perf.draw.length ? perf.draw.slice().sort((a, b) => a - b)[Math.floor(perf.draw.length * 0.95)] : 0,   // B39
        drawFrames: perf.draw.length   // B39
      };
    },
    resetStats() { perf.frames = 0; perf.totalMs = 0; perf.peakMs = 0; perf.peakAlive = 0; perf.recent.length = 0; perf.spawned = 0; perf.draw.length = 0; },   // B39: spawned, draw
    forceRate(n) { forcedRate = (n == null) ? null : Number(n); wake(); },   // tests only
    canvas
  };
  wake();
})();
