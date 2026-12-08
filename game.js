// game.js -- core game loop, state, DOM rendering, and boot sequence.
// Split from SATOSHI_v0.12_NO_IMAGES.html on 2026-08-01. No behavioural changes.
// Loaded last: its boot code (render() + setInterval(tick)) reads globals
// defined in characters.js, events.js and endings.js, all loaded before it.

// ============================================================
// SOUND
// ============================================================
// Short interface sounds only (click, good, bad, cameo). The background drone (three sine
// oscillators, their filter and an LFO) was removed on 2026-11-18: it was a continuous buzz.
// The Sound button turns the interface sounds on and off; the choice is remembered in one
// storage key, SETTINGS_KEY, read and written inside try/catch (default on).
const SETTINGS_KEY = 'satoshi.settings.v1';
// B39: the key holds both choices, { v: 1, sound, music } (music.js reads and writes music);
// B39: each save merges into what is stored, so neither choice wipes the other.
function loadSettings() {   // B39
  try {   // B39
    const raw = localStorage.getItem(SETTINGS_KEY);   // B39
    const v = raw ? JSON.parse(raw) : null;   // B39
    return { v: 1, sound: !(v && v.sound === false), music: !(v && v.music === false) };   // B39
  } catch (e) { return { v: 1, sound: true, music: true }; }   // B39
}   // B39
function saveSettings(patch) {   // B39
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(Object.assign(loadSettings(), patch))); } catch (e) { /* storage unavailable: the choice lasts this visit */ }   // B39
}   // B39
function loadSoundSetting() { return loadSettings().sound; }   // B39
function saveSoundSetting(on) { saveSettings({ sound: !!on }); }   // B39
const sound = {
  initialised: false,
  on: loadSoundSetting(),
  init() {
    if (this.initialised) return;
    this.initialised = true;
    // Called from a click (Begin), so the browser lets the audio context start.
    try { if (typeof Tone !== 'undefined' && Tone.start) Promise.resolve(Tone.start()).catch(() => {}); } catch (e) {}
  },
  syncButton() {
    const b = document.getElementById('soundBtn');
    b.classList.toggle('muted', !this.on);
    b.setAttribute('aria-pressed', String(this.on));
  },
  toggle() {
    this.on = !this.on;
    saveSoundSetting(this.on);
    this.syncButton();
  },
  blip(freq = 440) {
    if (!this.on || !this.initialised) return;
    try {
      const synth = new Tone.Synth({ oscillator: {type: "sine"}, envelope: {attack:0.005, decay:0.08, sustain:0, release:0.05} }).toDestination();
      synth.volume.value = -20;
      synth.triggerAttackRelease(freq, 0.05);
      setTimeout(() => synth.dispose(), 200);
    } catch(e) {}
  },
  good() { this.blip(659.25); },
  bad() { this.blip(174.61); },
  click() { this.blip(523.25); },
  cameo() { this.blip(783.99); }
};

// ============================================================
// REGIONS
// ============================================================
const baseRegions = [
  { id: 'na', name: 'N. America', type: 'developed', pop: 590, adoption: 0,
    cx: 182, cy: 366,
    zone: '67,266 287,266 297,316 287,406 257,466 207,476 137,466 87,446 57,406 47,336 57,296',
    desc: 'Reserve currency issuer. Hostile by default, pivotal by reality.' },
  { id: 'latam', name: 'Latin America', type: 'pioneer', pop: 670, adoption: 0,
    cx: 282, cy: 517,
    zone: '222,402 332,402 352,452 347,532 322,602 277,632 242,632 217,582 207,512 202,452',
    desc: 'Hyperinflation belt. The orange-pill writes itself here.' },
  { id: 'eu', name: 'Europe', type: 'developed', pop: 750, adoption: 0,
    cx: 441, cy: 329,
    zone: '361,249 521,244 536,294 536,364 491,404 421,409 381,374 361,319',
    desc: 'MiCA-heavy. Self-custody endangered, but plebs persist.' },
  { id: 'rus', name: 'Russia & C. Asia', type: 'authoritarian', pop: 290, adoption: 0,
    cx: 587, cy: 301,
    zone: '437,246 767,241 787,286 782,331 687,371 567,366 467,331 437,296',
    desc: 'Sanctions evasion. Mixed authoritarian stance. Some surprising allies.' },
  { id: 'mena', name: 'Middle East & N. Africa', type: 'petrostate', pop: 620, adoption: 0,
    cx: 504, cy: 399,
    zone: '389,362 549,362 614,362 614,424 584,464 494,474 404,454 379,394',
    desc: 'Petrostates quietly stacking. Officially confused.' },
  { id: 'africa', name: 'Africa', type: 'emerging', pop: 1200, adoption: 0,
    cx: 462, cy: 493,
    zone: '362,435 557,435 577,448 567,548 517,598 457,613 407,603 367,548 352,468',
    desc: 'Mobile-first. Weak fiat alternatives. Grassroots adoption surging.' },
  { id: 'asia', name: 'Asia', type: 'emerging', pop: 3300, adoption: 0,
    cx: 646, cy: 380,
    zone: '531,340 751,340 756,375 731,445 651,465 591,445 531,400',
    desc: 'China + India + Japan + Korea. The continent that decides the outcome.' },
  { id: 'seoc', name: 'SE Asia & Oceania', type: 'emerging', pop: 720, adoption: 0,
    cx: 704, cy: 503,
    zone: '614,413 794,408 799,483 779,553 704,598 634,593 609,513',
    desc: 'Crypto-curious markets + Australia. Mixed bag of plebs and surfers.' }
];

// ============================================================
// STATE
// ============================================================
let state = freshState();


function freshState() {
  return {
    // Two main stats, that's it
    adoption: 0,
    focus: 100,

    // Resources & meta
    conviction: 10,
    price: 0,         // B38: no market before October 2009 (was 0.001)
    priceShock: 1,    // B38: scripted pumps and crashes, relaxing to 1
    priceBase: 0,     // B38: the price before the shock (the curve, then adoption and Focus)
    price214: null,   // B38: { adoption, f } read at the present day
    fud: 0,           // FUD pressure 0-100
    nations: 0,       // count of nation-states holding BTC reserves
    month: 0,         // game month, 0 = Jan 2009
    block: 0,
    speed: 3,         // B38: was 2; the default speed is now 3x (DEFAULT_SPEED)
    running: false,
    gameEnded: false,

    // Modifiers (invisible, drive growth)
    vibesMomentum: 0,    // -1 to 1, decays toward 0, affects adoption growth
    vibesTimer: 0,       // months remaining of strong vibes effect
    pendingPenalty: 0,   // months of negative drag from a bad choice

    // Satoshi era
    satoshiActive: true,
    exposure: 0,        // B38: replaces doxxRisk and centralCritique
    exposureGains: [],  // B38: [{ m, n }] action gains, for the six-month trailing average
    stepAwayOpenMonth: null, // B39: the month step-away first became possible
    stepAwayMsgBand: null,   // B39: the Exposure band then (the step-away message shows until it changes)
    satoshiUnmasked: false,

    // Choice flags (drives loss conditions)
    flags: new Set(),
    unlocks: new Set(),  // protocol upgrades the player has built

    // Capture resistance modifiers (accumulated via upgrades)
    captureResist: 0,
    custodyResist: 0,
    miningResist: 0,
    spamResist: 0,

    // Cooldowns
    cooldowns: {},

    // Regions
    regions: baseRegions.map(r => ({ ...r })),
    selectedRegion: null,

    // Event tracking
    historicalFired: new Set(),
    firedVariants: {},  // { charId: Set<variantIndex> }: for no-repeat character event variants
    charEventCount: {}, // { charKey: n }: per-character cap of two events per run
    introducedChars: new Set(), // characters already introduced with a full-name line
    lastRandomFired: {}, // { eventId: month }: enforces minGap between repeats
    eventLog: [],

    // Tests (app/tests.js): momentum from resolved Tests, and per-Test lifecycle
    // keyed by Test id: { status: 'announced' | 'repelled' | 'passed', announcedAt, resolveAt, rallied }
    testMomentum: 0,
    tests: {},

    // B32: the menu, the living map and network drift (numbers in B32_TUNING, events.js)
    menuMods: {},          // { upgradeId: { discount, lockedMonths, unlockedEarly, reason, monthsLeft } }, counted down in tick()
    crackdowns: {},        // { regionId: game months left }, counted down in tick()
    crackdownHistory: [],  // [{ region, month }]: one entry per crackdown started (display and simulator counts)
    delayedEffects: [],    // [{ key, monthsLeft }]: game-time effects from scheduleDelayedEffect(), run by tick()
    freeLevels: new Set(), // menu levels granted free by drift (not counted as bought)
    drift: { nextAt: null, traits: {}, reversals: 0 }, // traits: { id: { kind, month, reversed } }

    // B27/B28: what the end of the run needs to know (achievements, the costliest choice); see freshRunStats()
    runStats: freshRunStats(),

    // B34: regulators' attention (0 to 100). B41: the movement chosen at step-away is gone (D7)
    capture: 0,                // B38: the Capture bar (0 to 100); replaces heat
    captureOn: false,          // B38: true from step-away
    capturePeak: 0,            // B38
    captureFilledMonth: null,  // B38
    captureMilestones: {},     // B38: { 25: month, 50: month, 75: month } once fired
    captureSurchargeMonths: 0, // B38: Spread levels 25% dearer while above 0 (the 75% milestone)
    histRatio: null,           // B38: the lead ratio R before the present (see HISTORY_BAND); B41: movement removed (D7)
    wildCutMonths: 0           // B41 (D6): months left of a harmful wild event's income cut
  
  };
}

// ============================================================
// CONSTANTS
// ============================================================
// B35: new speeds after the second playtest (1x was too slow, 6x too fast, 3x right).
// Keys are the button labels. 1x is the old 2x pace (was 0.07), 2x the old 3x pace and the
// new default (0.21), 3x the old 4.5x pace (0.315). Key 6 (0.42, the old 6x) is kept for the
// simulator only: no button uses it, and it is the reference step REF_MONTHS_PER_TICK below.
// B38: speeds after the third playtest are 1x, 3x and 5x (keys are the button labels): 1x 0.14,
// 3x 0.42 (the old simulator step, now the default) and 5x 0.70. Key 6 stays as a simulator alias of 3x.
// B40: every speed plays the same game: each tick advances GAME_STEP game months (the old 1x step) and the
// B40: faster speeds tick more often (TICK_MS_AT), so 3x and 5x keep the B38 real-time pace (0.7 and 1.17 months a second).
// B40: key 6 (0.42) is the simulator's look-ahead step only; no button and no played game uses it.
const GAME_STEP = 0.14;   // B40
const MONTHS_PER_TICK = {
  0: 0,
  1: GAME_STEP,   // B40: was 0.14 (B38)
  3: GAME_STEP,   // B40: was 0.42
  5: GAME_STEP,   // B40: was 0.70
  6: 0.42    // B40: the simulator's look-ahead step (was a simulator alias of 3x)
};
const TICK_MS_AT = { 1: 600, 3: 200, 5: 120 };   // B40: real milliseconds per tick at each speed
function tickMsOf(sp) { return TICK_MS_AT[sp] || 600; }   // B40
// B40: game months a real second at a speed (map streaks and the wire follow the game's real-time pace)
function gameMonthsPerSecond(sp) { return (MONTHS_PER_TICK[sp] || 0) / (tickMsOf(sp) / 1000); }   // B40
// B35: the game step every per-tick weight and the dispatch bucket were tuned on (the old 6x).
// Gameplay is tied to game months through this constant, never to a speed label.
const REF_MONTHS_PER_TICK = 0.42;
// B35: the speed used after Begin, and by Space when no speed has been chosen yet.
const DEFAULT_SPEED = 3;   // B38: was 2 (3x is the new default)
const TICK_MS = 600;   // B40: the 1x tick; each speed's own is TICK_MS_AT
// Hard present-day boundary. Month 215 = December 2026 (month 0 = Jan 2009).   // B45: was month 214, November 2026
// Before it: corrected real history. After it: escalation only.
const PRESENT_MONTH = 215;   // B45: was 214 (the present day moves to December 2026)

// B35: the real-world adoption curve (B32_TUNING.HISTORY_CURVE), log-linear between points.
// B37 speed: a pure function of (curve, m), called many times a tick with the same few months
// (the tick's midpoint and the present), so the last two answers are kept. Same numbers, fewer logs.
const _histCache = { c: null, m0: NaN, v0: 0, m1: NaN, v1: 0 };
function historyAdoption(m) {
  const c = B32_TUNING.HISTORY_CURVE;
  const hc = _histCache;
  if (hc.c === c) {
    if (m === hc.m0) return hc.v0;
    if (m === hc.m1) return hc.v1;
  } else { hc.c = c; hc.m0 = hc.m1 = NaN; }
  const v = historyAdoptionUncached(m, c);
  if (m !== PRESENT_MONTH) { hc.m0 = m; hc.v0 = v; } else { hc.m1 = m; hc.v1 = v; }
  return v;
}
function historyAdoptionUncached(m, c) {
  if (m <= c[0][0]) return c[0][1];
  for (let i = 1; i < c.length; i++) {
    if (m <= c[i][0]) {
      const [m0, a0] = c[i - 1], [m1, a1] = c[i];
      return Math.exp(Math.log(a0) + (Math.log(a1) - Math.log(a0)) * (m - m0) / (m1 - m0));
    }
  }
  return c[c.length - 1][1];
}
// B40: the highest real price reached by month m: the curve's January points so far, the curve at m, and the real peaks so far.
// B41 audit S8: the running high let the price show an old peak years later ($19,500 in August 2020, when the real
// B41: price was about $11,500). The ceiling is now the real price of that month (REAL_PRICE_MONTHLY, log-linear between
// B41: points) x REAL_PRICE_MARGIN; after its last point, the B40 running high as before.
function realPriceCeiling(m) {   // B40
  const C = B32_TUNING;   // B40
  const R = C.REAL_PRICE_MONTHLY;   // B41
  if (R && m >= R[0][0] && m <= R[R.length - 1][0]) return historyAdoptionUncached(m, R) * C.REAL_PRICE_MARGIN;   // B41
  let hi = priceCurve(m);   // B40
  C.PRICE_CURVE.forEach(([pm, v]) => { if (pm <= m && v > hi) hi = v; });   // B40
  (C.PRICE_REAL_PEAKS || []).forEach(([pm, v]) => { if (pm <= m && v > hi) hi = v; });   // B40
  return hi;   // B40
}   // B40
// B38: the real price curve (B32_TUNING.PRICE_CURVE), log-linear between points; 0 before the first point.
function priceCurve(m) {
  const c = B32_TUNING.PRICE_CURVE;   // B38
  if (m < c[0][0]) return 0;   // B38: no market yet
  return historyAdoptionUncached(m, c);   // B38: same log-linear reading as the adoption curve
}
// B38: a scripted pump or crash. Multiplies the decaying shock (kept within 0.6 to 1.6).
function priceShock(k) {
  if (!isFinite(k) || k <= 0) return;   // B38
  state.priceShock = Math.max(0.6, Math.min(1.6, (state.priceShock || 1) * k));   // B38: kept within 0.6 to 1.6
  if (state.priceBase > 0) state.price = state.priceBase * state.priceShock;   // B38
}
// B38: the Exposure meter. Actions add to it; tick() adds the passive rate.
// B39: the ceiling Exposure may reach right now: 80 before step-away is possible, just under 100 during the grace
// months after it first became possible, then 100.
function exposureCeiling() {
  if (!canStepAway()) return B32_TUNING.EXPOSURE_CAP_BEFORE_EXIT;   // B39
  const open = state.stepAwayOpenMonth;   // B39
  if (open !== null && open !== undefined && state.month < open + B32_TUNING.EXPOSURE_GRACE_MONTHS) return 99.9;   // B39
  return 100;   // B39
}
function addExposure(n) {
  state.exposure = Math.min(exposureCeiling(), (state.exposure || 0) + n);   // B39: was capped at 100 only
  (state.exposureGains = state.exposureGains || []).push({ m: state.month, n });   // B38
}
// B38: months until unmasked at this pace (passive rate plus the last six months' action gains a month).
function exposureMonthsLeft() {
  const recent = (state.exposureGains || []).filter(x => x.m > state.month - 6).reduce((s, x) => s + x.n, 0);   // B38
  const rate = canStepAway() ? B32_TUNING.EXPOSURE_PER_MONTH : B32_TUNING.EXPOSURE_PER_MONTH_EARLY;   // B39
  const open = state.stepAwayOpenMonth;   // B39
  const grace = (open !== null && open !== undefined) ? Math.max(0, open + B32_TUNING.EXPOSURE_GRACE_MONTHS - state.month) : B32_TUNING.EXPOSURE_GRACE_MONTHS;   // B39
  return Math.max(Math.ceil(grace), Math.ceil((100 - (state.exposure || 0)) / (rate + recent / 6)));   // B39: never sooner than the grace allows
}
// B39: the Exposure band index (0 below 40, 1 from 40, 2 from 70, 3 from 90), for the step-away message.
function exposureBand(x) { return x >= 90 ? 3 : x >= 70 ? 2 : x >= 40 ? 1 : 0; }
// B38: the Satoshi panel's warning line, by Exposure band.
function exposureWarning(x) {
  // B39: from the moment step-away is possible until Exposure next crosses a band
  if (state.satoshiActive && state.stepAwayMsgBand !== undefined && state.stepAwayMsgBand !== null && exposureBand(x) === state.stepAwayMsgBand) return 'You can step away now. Every month you stay makes the exit worse.';   // B39
  return x >= 90 ? 'Step away now, or someone else will decide when.'   // B38
    : x >= 70 ? 'A journalist has your timezone and your favourite British spellings. Step away soon.'   // B38
    : x >= 40 ? 'Forum posts are being archived. People are comparing writing styles.'   // B38
    : 'You are Satoshi. Every post leaves a trace.';   // B38
}
// B35: the scale on an adoption change made before the present. from: adoption before the change.
// B38: the soft band. R (the raw lead ratio) is shown as LO..HI, with the edges bending in over SOFT.
function bandRatio(R) {
  const B = B32_TUNING.HISTORY_BAND;
  const hiK = B.HI - B.SOFT, loK = B.LO + B.SOFT * 0.5;   // B38: the knees
  if (R > hiK) return hiK + B.SOFT * Math.tanh((R - hiK) / B.SOFT);   // B38: never above HI
  if (R < loK) return loK - (B.SOFT * 0.5) * Math.tanh((loK - R) / (B.SOFT * 0.5));   // B38: never below LO
  return R;
}
function histRatioNow() {   // B38
  if (state.histRatio === null || state.histRatio === undefined) state.histRatio = B32_TUNING.HISTORY_BAND.R_START;   // B38
  return state.histRatio;   // B38
}
// B38: kept for the regional blend's caller; the band now does all the scaling, so this is 1.
function pastAdoptionScale() { return 1; }   // B38
function adoptionSnap() {
  return { a: state.adoption, r: state.regions.map(r => r.adoption) };
}
// Scale every adoption change since the snapshot (global, and regions when asked) by the era.
// B38: before the present every adoption change d (in today's points) moves the lead ratio R by W x d / curve(214),
// and adoption becomes curve(month) x bandRatio(R). Regions take the same share of their own change.
function applyPastScale(snap, withRegions, w) {   // B38: w, the weight on R (default HISTORY_BAND.W)
  const m = state.month;   // B38: the month now (the band needs no midpoint)
  if (!snap || m >= PRESENT_MONTH) return;
  const d = state.adoption - snap.a;   // B38
  const B = B32_TUNING.HISTORY_BAND;   // B38
  state.histRatio = histRatioNow() + (w === undefined ? B.W : w) * d / historyAdoption(PRESENT_MONTH);   // B38
  state.adoption = Math.max(0, Math.min(100, historyAdoption(m) * bandRatio(state.histRatio)));   // B38
  const share = d ? (state.adoption - snap.a) / d : 0;   // B38: the share of the raw change that landed
  if (withRegions) state.regions.forEach((r, i) => {
    const dr = r.adoption - snap.r[i];
    if (dr && snap.r[i] !== undefined) r.adoption = Math.max(0, Math.min(100, snap.r[i] + dr * Math.max(0, Math.min(1, Math.abs(share)))));   // B38
  });
}
// FAILURE TO LAUNCH's line (app/endings.js): a share of the history curve, capped at the old 2.5%.
function failLine() {
  return Math.min(B32_TUNING.FAIL_LINE_MAX, B32_TUNING.FAIL_RATIO * historyAdoption(state.month));
}

// Post-present tiers (B24): Cracks to 2030, Carnage 2030-2036, Endgame 2036 on.
// Month 214 = Nov 2026, 252 = Jan 2030, 324 = Jan 2036. null before the present.
function futureTier(month) {
  if (month < PRESENT_MONTH) return null;
  if (month < 252) return 'cracks';
  if (month < 324) return 'carnage';
  return 'endgame';
}

// Focus band for two-sided random events (B23): high 65+, low under 35, else mid.
function focusBand() {
  if (state.focus >= 65) return 'high';
  if (state.focus < 35) return 'low';
  return 'mid';
}

// One modal per tick, whatever its source: true while a modal is already open.
function modalOpenNow() {
  return document.getElementById('modalOverlay').classList.contains('active');
}

// ============================================================
// HELPERS
// ============================================================
function randomRegion(filter) {
  let regions = state.regions;
  if (filter) regions = regions.filter(r => filter.includes(r.id));
  if (regions.length === 0) return null;
  return regions[Math.floor(Math.random() * regions.length)];
}

function formatDate(month) {
  const totalMonths = 12 * 2009 + month;
  const year = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m]} ${year}`;
}

// B41 audit S9: a dispatch choice's log line that repeats one already written this run says so ("again", "yet again"),
// B41: so the Timeline never shows the same line twice. Lines from the menu and the repeatable actions are left alone.
let _choiceLogging = false;   // B41: true while a dispatch choice's effect runs (modal() click handler)
function log(type, title, desc) {
  if (_choiceLogging) {   // B41
    const seen = state.logSeen || (state.logSeen = {});   // B41: per run (freshState has no logSeen, so a new run starts empty)
    const k = title + '|' + desc; seen[k] = (seen[k] || 0) + 1;   // B41
    if (seen[k] === 2) title += ' (again)'; else if (seen[k] > 2) title += ' (yet again)';   // B41
  }   // B41
  const entry = { type, title, desc, time: formatDate(Math.floor(state.month)) };
  state.eventLog.unshift(entry);
  if (state.eventLog.length > 30) state.eventLog.pop();
  renderLog();
}

function renderLog() {
  const logEl = document.getElementById('eventLog');
  logEl.innerHTML = state.eventLog.map(e => `
    <div class="log-entry ${e.type}">
      <div class="log-time">${e.time}</div>
      <div class="log-title">${e.title}</div>
      <div class="log-desc">${e.desc}</div>
    </div>
  `).join('');
}

// ============================================================
// PIXEL ICONS: small 16x16 sprites rendered at 48px
// ============================================================
const pixelIcons = {
  bitcoin: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="6" y="1" width="1" height="2" fill="#F7931A"/><rect x="9" y="1" width="1" height="2" fill="#F7931A"/><rect x="3" y="3" width="10" height="10" fill="#F7931A"/><rect x="5" y="5" width="6" height="1" fill="#0a0807"/><rect x="5" y="7" width="6" height="1" fill="#0a0807"/><rect x="5" y="9" width="6" height="1" fill="#0a0807"/><rect x="5" y="11" width="6" height="1" fill="#0a0807"/><rect x="5" y="5" width="1" height="7" fill="#F7931A"/><rect x="6" y="13" width="1" height="2" fill="#F7931A"/><rect x="9" y="13" width="1" height="2" fill="#F7931A"/></svg>`,
  warning: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="7" y="1" width="2" height="1" fill="#ef4444"/><rect x="6" y="2" width="4" height="1" fill="#ef4444"/><rect x="5" y="3" width="6" height="1" fill="#ef4444"/><rect x="4" y="4" width="8" height="1" fill="#ef4444"/><rect x="3" y="5" width="10" height="1" fill="#ef4444"/><rect x="2" y="6" width="12" height="1" fill="#ef4444"/><rect x="1" y="7" width="14" height="6" fill="#ef4444"/><rect x="0" y="13" width="16" height="1" fill="#ef4444"/><rect x="7" y="6" width="2" height="4" fill="#0a0807"/><rect x="7" y="11" width="2" height="1" fill="#0a0807"/></svg>`,
  bank: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="7" y="1" width="2" height="1" fill="#a78bfa"/><rect x="5" y="2" width="6" height="1" fill="#a78bfa"/><rect x="3" y="3" width="10" height="1" fill="#a78bfa"/><rect x="1" y="4" width="14" height="1" fill="#a78bfa"/><rect x="2" y="6" width="2" height="6" fill="#a78bfa"/><rect x="5" y="6" width="2" height="6" fill="#a78bfa"/><rect x="9" y="6" width="2" height="6" fill="#a78bfa"/><rect x="12" y="6" width="2" height="6" fill="#a78bfa"/><rect x="1" y="12" width="14" height="1" fill="#a78bfa"/><rect x="0" y="13" width="16" height="2" fill="#a78bfa"/></svg>`,
  globe: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="5" y="1" width="6" height="1" fill="#67e8f9"/><rect x="3" y="2" width="10" height="1" fill="#67e8f9"/><rect x="2" y="3" width="12" height="1" fill="#67e8f9"/><rect x="1" y="4" width="14" height="2" fill="#67e8f9"/><rect x="1" y="6" width="14" height="4" fill="#4ade80"/><rect x="1" y="10" width="14" height="2" fill="#67e8f9"/><rect x="2" y="12" width="12" height="1" fill="#67e8f9"/><rect x="3" y="13" width="10" height="1" fill="#67e8f9"/><rect x="5" y="14" width="6" height="1" fill="#67e8f9"/></svg>`,
  wizard: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="7" y="0" width="2" height="2" fill="#a78bfa"/><rect x="6" y="2" width="4" height="1" fill="#a78bfa"/><rect x="5" y="3" width="6" height="1" fill="#a78bfa"/><rect x="4" y="4" width="8" height="1" fill="#a78bfa"/><rect x="6" y="5" width="4" height="2" fill="#f5deb3"/><rect x="6" y="6" width="1" height="1" fill="#0a0807"/><rect x="9" y="6" width="1" height="1" fill="#0a0807"/><rect x="6" y="7" width="4" height="1" fill="#e8e0d4"/><rect x="5" y="8" width="6" height="1" fill="#e8e0d4"/><rect x="4" y="9" width="8" height="5" fill="#a78bfa"/><rect x="3" y="14" width="10" height="1" fill="#a78bfa"/></svg>`,
  pleb: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="6" y="2" width="4" height="4" fill="#f5deb3"/><rect x="5" y="3" width="1" height="2" fill="#f5deb3"/><rect x="10" y="3" width="1" height="2" fill="#f5deb3"/><rect x="6" y="4" width="1" height="1" fill="#0a0807"/><rect x="9" y="4" width="1" height="1" fill="#0a0807"/><rect x="4" y="6" width="8" height="6" fill="#F7931A"/><rect x="3" y="7" width="1" height="4" fill="#F7931A"/><rect x="12" y="7" width="1" height="4" fill="#F7931A"/><rect x="4" y="12" width="3" height="3" fill="#2a2520"/><rect x="9" y="12" width="3" height="3" fill="#2a2520"/><rect x="7" y="8" width="2" height="2" fill="#0a0807"/></svg>`,
  satoshi: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="5" y="2" width="6" height="6" fill="#2a2520"/><rect x="4" y="3" width="1" height="4" fill="#2a2520"/><rect x="11" y="3" width="1" height="4" fill="#2a2520"/><rect x="6" y="4" width="1" height="1" fill="#a78bfa"/><rect x="9" y="4" width="1" height="1" fill="#a78bfa"/><rect x="6" y="6" width="4" height="1" fill="#a78bfa"/><rect x="3" y="8" width="10" height="6" fill="#2a2520"/><rect x="6" y="10" width="4" height="3" fill="#F7931A"/></svg>`,
  rocket: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="7" y="1" width="2" height="2" fill="#F7931A"/><rect x="6" y="3" width="4" height="6" fill="#e8e0d4"/><rect x="7" y="5" width="2" height="2" fill="#67e8f9"/><rect x="5" y="9" width="6" height="2" fill="#e8e0d4"/><rect x="4" y="11" width="2" height="2" fill="#F7931A"/><rect x="10" y="11" width="2" height="2" fill="#F7931A"/><rect x="7" y="11" width="2" height="3" fill="#ef4444"/><rect x="6" y="14" width="1" height="1" fill="#facc15"/><rect x="9" y="14" width="1" height="1" fill="#facc15"/></svg>`,
  pizza: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="6" y="2" width="4" height="1" fill="#facc15"/><rect x="4" y="3" width="8" height="1" fill="#facc15"/><rect x="3" y="4" width="10" height="1" fill="#facc15"/><rect x="2" y="5" width="12" height="1" fill="#facc15"/><rect x="2" y="6" width="12" height="6" fill="#ef4444"/><rect x="1" y="12" width="14" height="1" fill="#8a5210"/><rect x="5" y="7" width="2" height="2" fill="#4ade80"/><rect x="9" y="8" width="2" height="2" fill="#4ade80"/><rect x="6" y="10" width="2" height="1" fill="#e8e0d4"/><rect x="10" y="6" width="1" height="1" fill="#e8e0d4"/></svg>`,
  chain: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="2" y="3" width="5" height="1" fill="#F7931A"/><rect x="2" y="3" width="1" height="5" fill="#F7931A"/><rect x="6" y="3" width="1" height="5" fill="#F7931A"/><rect x="2" y="7" width="5" height="1" fill="#F7931A"/><rect x="9" y="8" width="5" height="1" fill="#F7931A"/><rect x="9" y="8" width="1" height="5" fill="#F7931A"/><rect x="13" y="8" width="1" height="5" fill="#F7931A"/><rect x="9" y="12" width="5" height="1" fill="#F7931A"/><rect x="6" y="7" width="4" height="2" fill="#F7931A"/></svg>`,
  fork: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="7" y="2" width="2" height="3" fill="#F7931A"/><rect x="6" y="5" width="4" height="1" fill="#F7931A"/><rect x="3" y="6" width="2" height="2" fill="#F7931A"/><rect x="11" y="6" width="2" height="2" fill="#a78bfa"/><rect x="2" y="8" width="3" height="6" fill="#F7931A"/><rect x="11" y="8" width="3" height="6" fill="#a78bfa"/></svg>`,
  exchange: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="2" y="3" width="6" height="5" fill="#ef4444"/><rect x="8" y="8" width="6" height="5" fill="#a78bfa"/><rect x="4" y="5" width="1" height="1" fill="#0a0807"/><rect x="6" y="5" width="1" height="1" fill="#0a0807"/><rect x="3" y="7" width="4" height="1" fill="#0a0807"/></svg>`,
  flag: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="3" y="1" width="1" height="14" fill="#8a8175"/><rect x="4" y="2" width="9" height="6" fill="#4ade80"/><rect x="4" y="2" width="9" height="2" fill="#F7931A"/><rect x="6" y="4" width="2" height="2" fill="#0a0807"/><rect x="9" y="4" width="2" height="2" fill="#0a0807"/><rect x="7" y="5" width="1" height="1" fill="#F7931A"/></svg>`,
  scroll: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="2" y="2" width="12" height="1" fill="#8a5210"/><rect x="2" y="2" width="1" height="12" fill="#8a5210"/><rect x="13" y="2" width="1" height="12" fill="#8a5210"/><rect x="2" y="13" width="12" height="1" fill="#8a5210"/><rect x="3" y="3" width="10" height="10" fill="#f5deb3"/><rect x="5" y="5" width="6" height="1" fill="#2a2520"/><rect x="5" y="7" width="6" height="1" fill="#2a2520"/><rect x="5" y="9" width="4" height="1" fill="#2a2520"/></svg>`,
  miner: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="3" y="3" width="10" height="8" fill="#3d3530"/><rect x="4" y="4" width="3" height="2" fill="#F7931A"/><rect x="9" y="4" width="3" height="2" fill="#F7931A"/><rect x="4" y="7" width="3" height="2" fill="#F7931A"/><rect x="9" y="7" width="3" height="2" fill="#F7931A"/><rect x="2" y="11" width="12" height="1" fill="#2a2520"/><rect x="3" y="12" width="2" height="2" fill="#2a2520"/><rect x="11" y="12" width="2" height="2" fill="#2a2520"/><rect x="6" y="2" width="4" height="1" fill="#67e8f9"/></svg>`,
  shabooboo: `<svg viewBox="0 0 16 16" width="48" height="48" class="pixel-icon"><rect x="5" y="1" width="6" height="2" fill="#8a5210"/><rect x="4" y="3" width="8" height="3" fill="#8a5210"/><rect x="5" y="6" width="6" height="2" fill="#f5deb3"/><rect x="6" y="7" width="1" height="1" fill="#0a0807"/><rect x="9" y="7" width="1" height="1" fill="#0a0807"/><rect x="5" y="9" width="6" height="1" fill="#0a0807"/><rect x="6" y="9" width="4" height="1" fill="#ef4444"/><rect x="4" y="10" width="8" height="4" fill="#4ade80"/><rect x="3" y="11" width="1" height="3" fill="#4ade80"/><rect x="12" y="11" width="1" height="3" fill="#4ade80"/></svg>`
};

// Recolour the sprites into the v0.13 interface palette (display only). One
// dark orange shade (#8a5210) is kept as shading on the crust, scroll and hat.
(function recolourPixelIcons() {
  const map = {
    '#F7931A': '#f2931c', '#ef4444': '#d97a62', '#a78bfa': '#6e9a9e', '#67e8f9': '#6e9a9e',
    '#4ade80': '#8fb07a', '#facc15': '#d8a24a', '#f5deb3': '#e9e2d6', '#e8e0d4': '#e9e2d6',
    '#0a0807': '#1c1a17', '#2a2520': '#a69d90', '#3d3530': '#a69d90', '#8a8175': '#a69d90'
  };
  Object.keys(pixelIcons).forEach(k => {
    pixelIcons[k] = pixelIcons[k].replace(/fill="(#[0-9A-Fa-f]{6})"/g, (m, c) => `fill="${map[c] || c}"`);
  });
})();

// ============================================================
// ILLUSTRATIONS (v0.13): slots for the pixel-art illustrations
// ============================================================
// Optional illustrations that exist on disk. A missing file must never show as a
// broken image or log a console error, and the browser logs a 404 for any probe
// load (Image() and fetch() both, checked in Chromium on 2026-11-17), so the game
// only ever requests a file listed here. When an illustration lands in
// app/images/events/ or app/images/map/, add its path to this list.
// The full list of expected filenames is in temp/ILLUSTRATION_SLOTS_2026-11-17.md.
const ILLUSTRATIONS_PRESENT = new Set([
  // The eight ending images already in app/images/endings/
  'images/endings/hyperbitcoinisation.png',
  'images/endings/bitcoin-standard.png',
  'images/endings/pyrrhic.png',
  'images/endings/bitthereum.png',
  'images/endings/failure-to-launch.png',
  'images/endings/fud-victory.png',
  'images/endings/casino-capture.png',
  'images/endings/stalemate.png',
  // Ninth ending
  'images/endings/protocol-death.png',
  'images/endings/number-go-up.png',   // B17: the secret ending (key 'number-go-up')
  // Illustrated world map
  'images/map/world.png',
  // Tests (11)
  'images/events/test-cap-security-budget.png',
  'images/events/test-cap-tail-emission.png',
  'images/events/test-cap-monetary-committee.png',
  'images/events/test-cap-heritage-limit.png',
  'images/events/test-clean-block-second-attempt.png',
  'images/events/test-quantum-freeze.png',
  'images/events/test-licensed-nodes.png',
  'images/events/test-custodian-chain-choice.png',
  'images/events/test-cbdc-bridge.png',
  'images/events/test-ai-soft-fork.png',
  'images/events/test-satoshi-coins-move.png',
  // HISTORY categories (14)
  'images/events/history-cameo.png',
  'images/events/history-historic.png',
  'images/events/history-decision.png',
  'images/events/history-crisis.png',
  'images/events/history-casino.png',
  'images/events/history-macro.png',
  'images/events/history-geopolitics.png',
  'images/events/history-upgrade.png',
  'images/events/history-drift.png',
  'images/events/history-bullet-dodged.png',
  'images/events/history-wall-st.png',
  'images/events/history-politics.png',
  'images/events/history-present.png',
  'images/events/history-future.png',
  // Generic RANDOM_EVENTS pools (17)
  'images/events/re-fud.png',
  'images/events/re-exchange-hack.png',
  'images/events/re-regulatory.png',
  'images/events/re-hyperinflation.png',
  'images/events/re-influencer-orange.png',
  'images/events/re-influencer-shit.png',
  'images/events/re-apexorbital-moon.png',
  'images/events/re-thirsty-bish.png',
  'images/events/re-yellow-puppet.png',
  'images/events/re-pleb-meme.png',
  'images/events/re-corp-treasury.png',
  'images/events/re-bullion-bob-recurring.png',
  'images/events/re-quantum-fud.png',
  'images/events/re-future-weird.png',
  'images/events/re-future-sound.png',
  'images/events/re-future-captured.png',
  'images/events/re-test-echoes.png'
]);
// Paths that were listed but failed to load: fall back to the strip from then on.
const _illustrationFailed = new Set();

function illustrationExists(path) {
  return !!path && ILLUSTRATIONS_PRESENT.has(path) && !_illustrationFailed.has(path);
}

// "Politics // Jan 2025" -> "politics"; "Wall St // late 2023" -> "wall-st".
function categoryKey(cat) {
  return String(cat || '').split('//')[0]
    .replace(/[^A-Za-z0-9 -]/g, '').trim().toLowerCase().replace(/\s+/g, '-');
}

// The single resolver for every illustration slot. Returns a path, or null when
// the slot has no illustration yet (callers then use their fallback).
//   { testId }      -> images/events/test-<id>.png (all outcomes of a Test)
//   { poolId }      -> images/events/<pool id>.png (generic RANDOM_EVENTS pools only;
//                      character-tied pools in CHAR_OF keep their portraits)
//   { historyCat }  -> images/events/history-<category>.png
//   { map: true }   -> images/map/world.png
//   { ending: key } -> ENDING_IMAGES[key]
function illustrationFor(opts) {
  if (!opts) return null;
  let path = null;
  if (opts.testId) path = `images/events/test-${opts.testId}.png`;
  else if (opts.poolId) path = (typeof CHAR_OF !== 'undefined' && CHAR_OF[opts.poolId]) ? null : `images/events/${opts.poolId}.png`;
  else if (opts.historyCat) path = `images/events/history-${categoryKey(opts.historyCat)}.png`;
  else if (opts.map) path = 'images/map/world.png';
  else if (opts.ending) path = (typeof ENDING_IMAGES !== 'undefined' && ENDING_IMAGES[opts.ending]) || null;
  return illustrationExists(path) ? path : null;
}

// Category strings arrive as "Politics // Jan 2025" or "⚠ FUD Cycle": split into
// the category and its date (or sub-label), and drop the decorative symbols.
function splitCategory(cat) {
  const parts = String(cat || '').split('//')
    .map(s => s.replace(/^[\s⚠️◉◇▣⌬>]+/, '').trim())
    .filter(Boolean);
  return { label: parts[0] || '', detail: parts.slice(1).join(', ') };
}

// The Conviction glyph, used beside every cost.
const CV_GLYPH = '<svg class="cv-glyph" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="5" cy="5" r="1.7" fill="currentColor"/></svg>';
function costChip(cost, extraClass) {
  return `<span class="cost-chip ${extraClass || ''}"><span>${cost}</span>${CV_GLYPH}<span class="sr-only"> Conviction</span></span>`;
}
// A label may carry its own "(cost N)"; when a cost chip is shown, strip it so the
// cost never appears twice.
function stripCostText(text) {
  return String(text || '').replace(/\s*\(cost\s*\d+\)\s*/gi, ' ').trim();
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// True only in a real browser (the simulator's DOM stub has no Image or matchMedia).
const HAS_REAL_DOM = typeof Image !== 'undefined' && typeof window !== 'undefined' && typeof window.matchMedia === 'function';

// Map category prefix → icon
function iconForCategory(cat) {
  if (!cat) return null;
  const c = cat.toLowerCase();
  if (c.includes('satoshi')) return pixelIcons.satoshi;
  if (c.includes('cameo')) return pixelIcons.pleb;
  if (c.includes('historic')) return pixelIcons.chain;
  if (c.includes('casino') || c.includes('drift')) return pixelIcons.wizard;
  if (c.includes('macro') || c.includes('bank') || c.includes('fiat')) return pixelIcons.bank;
  if (c.includes('regulatory') || c.includes('decision')) return pixelIcons.scroll;
  if (c.includes('geopolitic') || c.includes('nation')) return pixelIcons.globe;
  if (c.includes('milestone') || c.includes('inflection') || c.includes('rocket')) return pixelIcons.rocket;
  if (c.includes('warning') || c.includes('threat')) return pixelIcons.warning;
  if (c.includes('exchange') || c.includes('mt. gox') || c.includes('ftx')) return pixelIcons.exchange;
  if (c.includes('fork') || c.includes('blocksize')) return pixelIcons.fork;
  if (c.includes('mining')) return pixelIcons.miner;
  if (c.includes('pleb') || c.includes('plebs')) return pixelIcons.pleb;
  if (c.includes('pizza')) return pixelIcons.pizza;
  if (c.includes('shabooboo') || c.includes('bayleaf') || c.includes('baghead') || c.includes('pullman')) return pixelIcons.shabooboo;
  return pixelIcons.bitcoin;
}

// Prattsworth (two phases) and Night Owl track CHAR_EVENT_CAP under
// phase-specific CHAR_OF values, but only have one portrait each, filed under
// their base CHAR_INTROS key. Normalise for portrait lookup only.
// B47: Night Owl's defender phase is gone; his journalist key still maps to his portrait.
function portraitKeyFor(charKey) {
  if (charKey === 'prattsworth-wiztard') return 'prattsworth-hero';
  if (charKey === 'nightowl-journalist') return 'nightowl'; // B36: was spacecat   // B47: the 'nightowl-defender' case removed
  return charKey;
}

// Set by tick() immediately before ev.fire() for character-tied RANDOM_EVENTS,
// consumed by modal() below. Lets the modal thumbnail know which character is
// firing without events.js needing to pass it through itself.
let _pendingCharKey = null;
// Same pattern for the illustration slot: tick() names the generic pool that is
// firing, consumed (and cleared) by modal(). Display only.
let _pendingSource = null;

// Shuffled choice order (balance rule, decided 2026-11-17): every modal with two
// or more actions shows them in a fresh random order (Fisher-Yates on Math.random),
// so reading matters and clicking the first button on autopilot is a gamble, not a
// strategy. Returns a shuffled copy; an event's own actions array is never reordered.
// A single action draws no random number. The simulator (tools/sim) calls this too.
function shuffleModalActions(actions) {
  const a = actions.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

// B35: a dispatch is no longer modal. While one is open game time is paused and the menu,
// the speed controls and Records stay usable; a second dispatch never opens on top. Anything
// that asks for one while one is open (for example a purchase whose effect opens a story)
// waits in this queue and opens when the first closes.
const _dispatchQueue = [];
let _dispatchActions = [];   // [{ a, b }] the open dispatch's actions and buttons (affordability is live)
// B39: the cause of the silent Test results. A dispatch that opens within DISPATCH_ARM_GAP_MS of the last one closing
// B39: (a queued one opens in the same click; the next tick's follows within 600 ms) appears under the cursor that
// B39: just clicked Continue, so a second click dismissed it unread. Its buttons now wait DISPATCH_ARM_MS first.
const DISPATCH_ARM_MS = 450, DISPATCH_ARM_GAP_MS = 1200;   // B39
let _dispatchClosedAt = -1e9, _dispatchArmTimer = null;   // B39
const nowMs = () => (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();   // B39
// B41 (D3): after step-away, a random event's or HISTORY beat's paid choice costs its listed cost x the player's monthly
// B41: income relative to its 2012 level (EVENT_COST_INCOME_REF), never below the listed cost and never above about
// B41: EVENT_COST_CAP_MONTHS months of current income. Rallies, drift reversals and menu prices are not scaled.
// B41: Each event's effect deducts its listed cost itself, so the wrapper deducts only the difference afterwards.
// B41: The simulator's modal bridge calls this too, so the simulator plays the same prices.
function eventCostScaled(listed) {   // B41
  if (!(listed > 0) || state.satoshiActive) return listed;   // B41
  const inc = Math.max(0, convictionIncomePerMonth());   // B41
  const k = Math.max(1, inc / B32_TUNING.EVENT_COST_INCOME_REF);   // B41
  const cap = Math.max(listed, B32_TUNING.EVENT_COST_CAP_MONTHS * inc);   // B41
  return Math.max(listed, Math.round(Math.min(listed * k, cap)));   // B41
}   // B41
function scaleEventCosts(opts) {   // B41
  const fromEvent = opts.scaleCosts || (_pendingSource && _pendingSource.poolId);   // B41: HISTORY (fireHistoricalEvent) or a random-event pool
  const top = opts.keepCostRatio && opts.actions ? Math.max(0, ...opts.actions.map(a => a.cost || 0)) : 0;   // B45: keepCostRatio
  const ratio = top > 0 && !state.satoshiActive ? eventCostScaled(top) / top : 0;   // B45: one factor for every choice
  if (!fromEvent || opts.__scaled || state.satoshiActive || !opts.actions) return opts;   // B41
  const actions = opts.actions.map(a => {   // B41
    const listed = a.cost || 0, now = ratio ? Math.max(listed, Math.round(listed * ratio)) : eventCostScaled(listed);   // B41   // B45: keepCostRatio
    if (now === listed) return a;   // B41
    return Object.assign({}, a, { cost: now, listedCost: listed, effect: () => {   // B41
      a.effect && a.effect();   // B41: deducts the listed cost
      state.conviction = Math.max(0, state.conviction - (now - listed));   // B41: and the rest
    } });   // B41
  });   // B41
  return Object.assign({}, opts, { actions, __scaled: true });   // B41
}   // B41
// B41 (D6): a wild event's effect (WEIRD_EFFECTS, CHAOS_HITS in events.js): stat deltas, a short crackdown in one
// B41: open region, or months of income cut. Logged with its own line.
function applyWildEffect(e) {   // B41
  // B42: helpful wild gains are scaled down (WILD_HELP_ADOPTION, WILD_HELP_FOCUS); harms are unchanged
  const gain = (v, k) => v > 0 ? v * B32_TUNING[k] : v;   // B42
  if (e.focus) state.focus = Math.max(0, Math.min(100, state.focus + gain(e.focus, 'WILD_HELP_FOCUS')));   // B41; B42: scaled when helpful
  if (e.adoption) state.adoption = Math.max(0, Math.min(100, state.adoption + gain(e.adoption, 'WILD_HELP_ADOPTION')));   // B41; B42: scaled when helpful
  if (e.fud) state.fud = Math.max(0, Math.min(100, (state.fud || 0) + e.fud));   // B41
  if (e.capture) addCapture(e.capture);   // B41
  if (e.cut) state.wildCutMonths = Math.max(state.wildCutMonths || 0, e.cut);   // B41
  if (e.crackdown) {   // B41
    const open = state.regions.filter(r => !(state.crackdowns[r.id] > 0));   // B41
    if (open.length) startCrackdown(open[Math.floor(Math.random() * open.length)], e.crackdown, e.cause || 'A nervous ministry');   // B41
  }   // B41
  if (e.log) log(e.log[0], e.log[1], e.log[2]);   // B41
}   // B41
// B41 audit S7: the header's block height (display only). Real heights at each January and at the halvings, from
// B41: memory and approximate, joined by straight lines; after the last point, 4,380 blocks a game month.
const BLOCK_HEIGHTS = [[0, 0], [12, 32500], [24, 100400], [36, 160000], [46.9, 210000], [48, 214500], [60, 278000], [72, 336900], [84, 391200], [90.3, 420000], [96, 446000], [108, 502000], [120, 556500], [132, 610700], [136.4, 630000], [144, 663900], [156, 716600], [168, 769800], [180, 823800], [183.6, 840000], [192, 877300], [204, 930000]];   // B41
function blockHeightAt(m) {   // B41
  const P = BLOCK_HEIGHTS, last = P[P.length - 1];   // B41
  if (m >= last[0]) return last[1] + (m - last[0]) * 4380;   // B41
  for (let i = 1; i < P.length; i++) if (m <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (m - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);   // B41
  return 0;   // B41
}   // B41
// B41: a region's adoption for pins and cards: whole numbers from 1%, one decimal below ("0.4%").
// B41 audit S5: rounded (was floored, so 0.04 showed "0.0%"), and "<0.1%" for a tiny non-zero figure.
function regionPctText(a) { if (!(a > 0)) return '0%'; if (a < 0.05) return '<0.1%'; return (a < 0.95 ? a.toFixed(1) : a.toFixed(0)) + '%'; }   // B41
function modal(opts) {
  opts = scaleEventCosts(opts);   // B41 (D3)
  if (modalOpenNow()) { _dispatchQueue.push(opts); return; }
  state.running = false;
  const m = document.getElementById('modal');
  m.classList.toggle('modal-cameo', !!opts.cameo);
  // Outcome rule: bad outcomes get a --bad top rule, good ones (opts.tone) a --good one.
  m.classList.toggle('tone-bad', !!opts.bad);
  m.classList.toggle('tone-good', !opts.bad && opts.tone === 'good');
  // Character portrait thumbnail takes priority over the derived category icon.
  const charKey = opts.charKey || _pendingCharKey || null;
  _pendingCharKey = null;
  // Illustration slot: explicit source from the caller, else the pool tick() named.
  const source = opts.illustration || _pendingSource || null;
  _pendingSource = null;
  const art = charKey ? null : illustrationFor(source);
  const artEl = document.getElementById('modalArt');
  const illEl = document.getElementById('modalIllustration');
  if (art) {
    illEl.onerror = () => { _illustrationFailed.add(art); illEl.hidden = true; artEl.classList.remove('has-art'); };
    illEl.src = art;
    illEl.hidden = false;
    artEl.classList.add('has-art');
  } else {
    illEl.hidden = true;
    artEl.classList.remove('has-art');
  }
  const modalIconEl = document.getElementById('modalIcon');
  // B39D: only a portrait listed in PORTRAITS_PRESENT is requested; an unlisted one uses its stand-in crop, or no thumbnail.
  const portraitKey = charKey ? portraitKeyFor(charKey) : null;   // B39D
  const thumbSrc = !portraitKey ? null : PORTRAITS_PRESENT.has(portraitKey) ? `images/characters/${portraitKey}.png` : (CHAR_PORTRAIT_FALLBACK[portraitKey] || null);   // B39D
  if (thumbSrc) {   // B39D: was if (charKey)
    modalIconEl.innerHTML = `<img src="${thumbSrc}" class="modal-char-thumb" alt="" style="object-fit: cover; object-position: center;" onerror="if (this.parentElement) this.parentElement.innerHTML='';">`;  // B31: guarded, a missing portrait can 404 after the modal has moved on. B39D: thumbSrc
  } else {
    // Pixel icon: explicit > derived from category
    const icon = opts.icon || iconForCategory(opts.cat);
    modalIconEl.innerHTML = icon || '';
  }
  // Category and date as two separate pieces: "Politics" and "Jan 2025".
  const cat = splitCategory(opts.cat);
  document.getElementById('modalCat').textContent = cat.label;
  document.getElementById('modalTitle').textContent = opts.title || '';
  document.getElementById('modalDate').textContent = cat.detail || formatDate(Math.floor(state.month));
  const bodyEl = document.getElementById('modalBody');
  // B34 leftover: Griftbeard is named in other characters' beats; his intro card shows the
  // first time he is named anywhere, not only in his own events.
  // B38: generalised to every roster character in CHAR_INTROS. When a dispatch names a character who
  // has not been introduced, that dossier is prepended. At most one dossier per dispatch, and the
  // firing character's own dossier (already in the body) takes priority.
  let bodyHtml = opts.body || '';
  // B40 audit finding 9: a dispatch that already shows its own character's dossier used to skip every other unintroduced
  // B40: name (a first dispatch could name a second, unmet character with no card). Now one more dossier may follow the first.
  // B47: the example above reworded (the character it named was removed).
  {   // B40: was if (!/char-dossier/.test(bodyHtml))
    const hasOwn = /char-dossier/.test(bodyHtml);   // B40
    const named = bodyHtml.replace(/<div class="char-intro-card[\s\S]*?<\/dl><\/div><\/div>/g, '') + ' ' + (opts.title || '');   // B38; B40: names inside a dossier card do not count
    const ownKey = charKey ? portraitKeyFor(charKey) : null;   // B38: two-phase keys map to their CHAR_INTROS key
    for (const k of Object.keys(CHAR_INTROS)) {   // B38
      if (k === ownKey || state.introducedChars.has(k)) continue;   // B38
      if (charNameRegex(k).test(named)) {   // B38 (B40)
        const card = charIntro(k);   // B40
        bodyHtml = hasOwn ? bodyHtml.replace(/(<\/dl><\/div><\/div>)/, m => m + card) : card + bodyHtml;   // B40: after the own card, else first
        break;   // B38: at most one added per dispatch (B40)
      }   // B38 (B40)
    }   // B38
  }   // B38
  bodyEl.innerHTML = bodyHtml;
  // B37: when the character's dossier is shown, its portrait is enough: the header thumbnail would
  // duplicate it. Later appearances (no dossier) keep the thumbnail.
  // Only the character's own dossier counts (another character's card, such as Griftbeard's when he is named, does not).
  if (charKey && /char-dossier/.test(bodyHtml) && bodyHtml.includes(`images/characters/${portraitKeyFor(charKey)}.png" class="char-intro-portrait dossier-portrait`)) modalIconEl.innerHTML = '';
  styleQuoteAttributions(bodyEl);
  const actionsEl = document.getElementById('modalActions');
  actionsEl.innerHTML = '';
  _dispatchActions = [];
  shuffleModalActions(opts.actions || [{ text: 'Continue', effect: () => {} }]).forEach(a => {
    const b = document.createElement('button');
    b.className = 'modal-btn';
    const cost = a.cost || 0;
    b.onclick = () => {
      // B35: affordability is checked at click time, since the menu can spend while a dispatch is open.
      if (state.conviction < cost) { sound.bad(); return; }
      sound.click();
      beginModalChoice();     // B27/B28 tracking hook: Focus and the Pullman marker before the choice
      _choiceLogging = true;   // B41 audit S9
      try { a.effect && a.effect(); } finally { _choiceLogging = false; }   // B41: was a.effect && a.effect();
      noteModalChoice(a);     // B27/B28 tracking hook: costliest choice, Pullman let slide
      closeDispatch();
    };
    actionsEl.appendChild(b);
    _dispatchActions.push({ a, b });
  });
  syncDispatchChoices();
  // B39: arm the buttons after a short wait when this dispatch follows another closely (see DISPATCH_ARM_MS)
  if (HAS_REAL_DOM && nowMs() - _dispatchClosedAt < DISPATCH_ARM_GAP_MS) {   // B39
    const btns = _dispatchActions.map(x => x.b);   // B39
    btns.forEach(b => { b.classList.add('arming'); });   // B39: pointer-events none (a scripted click still works; a real one waits)
    if (_dispatchArmTimer) clearTimeout(_dispatchArmTimer);   // B39
    _dispatchArmTimer = setTimeout(() => { btns.forEach(b => { b.classList.remove('arming'); }); _dispatchArmTimer = null; }, DISPATCH_ARM_MS);   // B39
  }   // B39
  placeDispatchOverlay();
  document.getElementById('modalOverlay').classList.remove('dispatch-away');
  document.getElementById('modalOverlay').classList.add('active');
  fitDispatchArt();   // B41 audit S4
  syncMenuBack();
  if (opts.cameo) sound.cameo();
  else sound.click();
}

// B41 audit S4: on a short desktop screen (820 px tall or less) a dispatch whose text would scroll under its pinned
// B41: choices drops the illustration band, so the story is read before the choices. Measured once the dispatch is open.
function fitDispatchArt() {   // B41
  if (!HAS_REAL_DOM) return;   // B41
  const m = document.getElementById('modal'), art = document.getElementById('modalArt');   // B41
  if (!m || !art) return;   // B41
  art.classList.remove('art-squeezed');   // B41
  if (window.innerWidth >= 900 && !phoneL() && art.classList.contains('has-art') && m.scrollHeight > m.clientHeight + 4) art.classList.add('art-squeezed');   // B41; B42 audit S3: any desktop height (was 820 px or less)   // B50: not on phones in landscape, where the art has its own column
}   // B41
// B35: close the open dispatch; open the next queued one, if any, or resume time.
function closeDispatch() {
  const ov = document.getElementById('modalOverlay');
  ov.classList.remove('active');
  ov.classList.remove('dispatch-away');
  _dispatchActions = [];
  _dispatchClosedAt = nowMs();   // B39: for the click guard in modal()
  state.running = !state.gameEnded && state.speed > 0 && !['introOverlay', 'endOverlay', 'howOverlay', 'recordsOverlay', 'shareOverlay'].some(id => document.getElementById(id).classList.contains('active'));   // B41: the movement dialog is gone
  syncMenuBack();
  if (_dispatchQueue.length && !state.gameEnded) modal(_dispatchQueue.shift());
  render();
  if (_openDefencesAfterClose) { _openDefencesAfterClose = false; if (HAS_REAL_DOM && (!modalOpenNow() || (window.innerWidth >= 900 && !phoneL()))) openDefencesTab(); }   // B39: "Prepare" on a Test announcement   // B50: phones in landscape wait for the last dispatch, as narrow screens do
}

// B35: what a costed choice leaves for the menu: lit (affordable now) levels that paying this
// cost would make unaffordable, by name. The Playwright check calls this too.
function choiceSqueezes(cost) {
  if (!(cost > 0) || state.satoshiActive) return [];
  const left = state.conviction - cost;
  return UPGRADES.map(classifyUpgrade).filter(c => c.status === 'available' && c.cost > left).map(c => c.u.name);
}
// "Costs 8. You have 23." B41: the "Leaves too little for ..." warning is gone (coordinator ruling); warn is always empty.
function choiceCostLines(cost) {   // B41
  if (!(cost > 0)) return null;
  const have = Math.floor(state.conviction);
  return { costLine: `Costs ${cost}. You have ${have}.`, warn: '' };   // B41
}
// Refresh each open choice's affordability, cost line and warning (on open and on every render).
function syncDispatchChoices() {
  _dispatchActions.forEach(({ a, b }) => {
    const cost = a.cost || 0;
    const canAfford = state.conviction >= cost;
    const label = cost > 0 ? stripCostText(a.text) : a.text;
    const lines = choiceCostLines(cost);
    // B41: the consequence line (a.means, words only) sits under the choice text; the cost line stays below it; no warning line
    const html = `<span class="choice-label">${label}${!canAfford ? '<span class="choice-reason">Not enough Conviction</span>' : ''}${a.means && _dispatchActions.length >= 2 ? `<span class="choice-means">${escapeHtml(a.means)}</span>` : ''}${lines ? `<span class="choice-costline">${escapeHtml(lines.costLine)}</span>` : ''}</span>${cost > 0 ? costChip(cost, canAfford ? '' : 'cant') : ''}`;   // B41   // B42: a lone button carries no consequence line
    if (b._html !== html) { b.innerHTML = html; b._html = html; }
    if (!canAfford) {
      // Kept focusable (aria-disabled, not disabled) so the reason can be read and hovered.
      b.setAttribute('aria-disabled', 'true');
      b.title = 'Not enough Conviction';
    } else {
      b.removeAttribute('aria-disabled');
      b.removeAttribute('title');
    }
  });
}
// B35: on desktop the dispatch covers only the left rail and the map, below the header, so
// the menu (right rail), the speed controls and Records stay usable beside it. On phones it
// covers the screen below the header; its Menu button steps aside to the menu.
function placeDispatchOverlay() {
  if (!HAS_REAL_DOM) return;
  const ov = document.getElementById('modalOverlay');
  if (phoneL()) { ov.style.top = '0px'; ov.style.bottom = '0px'; ov.style.left = '0px'; ov.style.right = '0px'; return; }   // B50: phones in landscape: a centred card over the whole screen
  // B38: the wire sits at the top now, so the dispatch starts below the whole top stack
  // (header, Capture bar, wire) and runs to the foot of the screen.
  const top = document.getElementById('topStack') || document.querySelector('.topbar');   // B38
  const t = top ? Math.max(0, top.getBoundingClientRect().bottom) : 0;
  ov.style.top = t + 'px';
  ov.style.bottom = '0px';   // B38: was the bottom wire's top edge
  if (window.innerWidth >= 900) {
    const lay = document.getElementById('layout').getBoundingClientRect();
    const rr = document.querySelector('.rail-right').getBoundingClientRect();
    ov.style.left = Math.max(0, lay.left) + 'px';
    ov.style.right = Math.max(0, window.innerWidth - rr.left) + 'px';
  } else {
    ov.style.left = '0px';
    ov.style.right = '0px';
  }
}
function dispatchOpenNotAway() {
  const ov = document.getElementById('modalOverlay');
  return ov.classList.contains('active') && !ov.classList.contains('dispatch-away');
}
// B37: the phone layout, where the menu's "Back to the story" button belongs.
const PHONE_MAX_WIDTH = 599;
const PHONE_MQ = '(max-width: 599px), (max-width: 899px) and (max-height: 500px), (pointer: coarse) and (max-height: 500px)';   // B44: phones in portrait and in landscape (never 900 px wide or more)   // B50: and every touch phone in landscape (never true with a mouse)
function phoneLayout() { return HAS_REAL_DOM && window.matchMedia(PHONE_MQ).matches; }   // B44: was window.innerWidth <= PHONE_MAX_WIDTH
// B50: phones in landscape (a touch screen 500 px tall or less) get the full-screen map layout; see the B50 block at the end
const PHONE_L_MQ = '(pointer: coarse) and (max-height: 500px)';   // B50: never true with a mouse, and never on a tablet
function phoneL() { return HAS_REAL_DOM && window.matchMedia(PHONE_L_MQ).matches; }   // B50
// B37: where Tab goes from the dispatch's last control: "Back to the story" on a phone, else the menu's open tab.
function menuEntryFromDispatch() {
  const back = document.getElementById('menuBackBtn');
  if (back && !back.hidden) return back;
  return document.getElementById('menuTab-' + _menuTab) || document.querySelector('#menuPanel button, #menuPanel [tabindex]');
}
// The menu's "Back to the story" button, and the phone's floating return button.
function syncMenuBack() {
  const ov = document.getElementById('modalOverlay');
  const open = ov.classList.contains('active');
  const away = ov.classList.contains('dispatch-away');
  const mb = document.getElementById('menuBackBtn');
  // B37: phone layout only (under 600px), and only while the dispatch has stepped aside to the menu.
  // On desktop and tablet the dispatch sits beside the menu (or the floating return button serves),
  // so the button never shows there.
  if (mb) mb.hidden = !(open && away && phoneLayout());
  const rb = document.getElementById('dispatchReturnBtn');
  if (rb) rb.hidden = !(open && away);
}
function dispatchToMenu() {
  const ov = document.getElementById('modalOverlay');
  if (!ov.classList.contains('active')) return;
  if (HAS_REAL_DOM && (window.innerWidth < 900 || phoneL())) {   // B50: or a phone in landscape, at any width
    // Phone: the dispatch steps aside (time stays paused) and the Menu pane comes up.
    ov.classList.add('dispatch-away');
    _paneBeforeAway = phoneLayout() ? document.body.dataset.pane : null;   // B44: the phone sheet closes again on the way back
    const sw = document.querySelector('.switch-btn[data-pane="menu"]');
    if (phoneL()) setPane('menu');   // B50: the menu panel opens (a click would close it if it were already open)
    else if (sw) sw.click();   // B50: was if (sw) sw.click();
    syncMenuBack();
    const mp = document.getElementById('menuPanel');
    if (mp && mp.scrollIntoView && !phoneLayout()) mp.scrollIntoView({ block: 'start' });   // B44: not on phones, where the menu is a fixed sheet
    const back = menuEntryFromDispatch();   // B37: the menu's open tab where the button is hidden (600 to 899px)
    if (back) back.focus({ preventScroll: true });
  } else {
    const tab = document.getElementById('menuTab-' + _menuTab);
    if (tab) tab.focus();
  }
}
function returnToDispatch() {
  const ov = document.getElementById('modalOverlay');
  if (!ov.classList.contains('active')) return;
  ov.classList.remove('dispatch-away');
  if (_paneBeforeAway && phoneLayout()) setPane(_paneBeforeAway);   // B44
  _paneBeforeAway = null;   // B44
  placeDispatchOverlay();
  syncMenuBack();
  const first = document.querySelector('#modalActions .modal-btn');
  (first || document.getElementById('modal')).focus({ preventScroll: true });
}
if (HAS_REAL_DOM) {
  document.getElementById('dispatchMenuBtn').addEventListener('click', () => { sound.click(); dispatchToMenu(); });
  document.getElementById('menuBackBtn').addEventListener('click', () => { sound.click(); returnToDispatch(); });
  document.getElementById('dispatchReturnBtn').addEventListener('click', () => { sound.click(); returnToDispatch(); });
  window.addEventListener('resize', () => { if (modalOpenNow()) placeDispatchOverlay(); syncMenuBack(); fitThreatBoard(); });   // B37: the back button follows the layout. B39D: and the board's cap
  window.addEventListener('scroll', () => { if (modalOpenNow() && window.innerWidth < 900) placeDispatchOverlay(); }, { passive: true });
}

// Quotes in content strings end with "<br>- attribution": set the attribution
// apart, beneath the quote, in --dim. Display only.
function styleQuoteAttributions(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  root.querySelectorAll('.modal-quote').forEach(q => {
    const brs = q.querySelectorAll('br');
    if (!brs.length) return;
    const last = brs[brs.length - 1];
    const span = document.createElement('span');
    span.className = 'quote-attrib';
    while (last.nextSibling) span.appendChild(last.nextSibling);
    if (!span.textContent.trim()) return;
    last.remove();
    q.appendChild(span);
  });
}

// Write HTML into a container only when it has changed, keeping keyboard focus
// on the same control (matched by data-fkey) when it does change.
const _lastHtml = {};
function setHtmlKeepFocus(el, key, html) {
  if (_lastHtml[key] === html) return;
  _lastHtml[key] = html;
  const active = document.activeElement;
  const fkey = active && typeof el.contains === 'function' && el.contains(active) && active.dataset ? active.dataset.fkey : null;
  el.innerHTML = html;
  if (fkey && typeof el.querySelector === 'function') {
    const next = el.querySelector(`[data-fkey="${fkey}"]`);
    if (next && typeof next.focus === 'function') next.focus({ preventScroll: true });
  }
}

// ============================================================
// MAP
// ============================================================
let _mapImageShown = null;
function renderMap() {
  // Base layer: the illustrated world map when it exists, else the SVG outline.
  const frame = document.getElementById('mapFrame');
  const img = document.getElementById('mapImage');
  const mapPath = illustrationFor({ map: true });
  if (mapPath !== _mapImageShown) {
    _mapImageShown = mapPath;
    if (mapPath) {
      img.onerror = () => { _illustrationFailed.add(mapPath); img.hidden = true; frame.classList.remove('has-image'); };
      img.src = mapPath;
      img.hidden = false;
      frame.classList.add('has-image');
    } else {
      img.hidden = true;
      frame.classList.remove('has-image');
    }
  }

  // Region pins: a dot on the region, its name and adoption above it. The compact
  // form (percentage only, larger) is what phones show.
  const pins = state.regions.map(r => {
    const pct = regionPctText(r.adoption);   // B41: one decimal below 1% (was toFixed(0), which showed 0% beside 0.5% global)
    const w = Math.max(64, Math.round(r.name.length * 7.4 + 22));
    const sel = state.selectedRegion === r.id ? ' selected' : '';   // B50 (B48): selectable from the start (was only after step-away)
    return `<g class="pin${sel}" data-region="${r.id}">` +   // B50 (B48): a pin opens its region
      `<g class="pin-full"><rect class="pin-bg" x="${r.cx - w / 2}" y="${r.cy - 22}" width="${w}" height="38" rx="2"/>` +
      `<text class="pin-name" x="${r.cx}" y="${r.cy - 6}">${escapeHtml(r.name)}</text>` +
      `<text class="pin-pct" x="${r.cx}" y="${r.cy + 10}">${pct}</text></g>` +
      `<g class="pin-compact"><rect class="pin-bg" x="${r.cx - 40}" y="${r.cy - 24}" width="80" height="40" rx="2"/>` +
      `<text class="pin-pct" x="${r.cx}" y="${r.cy + 5}">${pct}</text></g>` +
      `<circle class="pin-dot" cx="${r.cx}" cy="${r.cy + 24}" r="5"/>` +   // B50: was ...r="5"/></g>`;
      `<rect class="pin-hit" x="${r.cx - 42}" y="${r.cy - 38}" width="84" height="76"/></g>`;   // B50: an invisible 44 px tap area over the pin on phones in landscape (hidden elsewhere)
  }).join('');
  setHtmlKeepFocus(document.getElementById('labelsLayer'), 'pins', pins);
  b50MapZones();   // B50 (B48): each region's zone opens it too

  // B50 (B48): the region cards show and select from the start of the run (the Satoshi era's inert notice is gone)
  let cards;
  {   // B50: was if (state.satoshiActive) { the notice } else {
    // Post-Satoshi (B32): region cards show adoption, type and any crackdown. No buy buttons.
    cards = state.regions.map(r => {
      const sel = state.selectedRegion === r.id;
      const cd = regionCrackdown(r);
      const cdHtml = cd.active
        ? `<span class="rc-crackdown${cd.protectedBy.length ? ' protected' : ''}">${SLOWED_SVG}<span>${escapeHtml(crackdownText(cd, true))}</span></span>`
        : '';
      return `
      <button class="region-card${sel ? ' selected' : ''}${cd.active ? ' under-crackdown' : ''}" data-region="${r.id}" data-fkey="region-${r.id}" aria-pressed="${sel}">
        <span class="rc-name">${r.name}</span>
        <span class="rc-row num"><span>${REGION_TYPE_LABELS[r.type] || r.type}</span><span class="rc-pct">${regionPctText(r.adoption)}</span></span>   <!-- B41: one decimal below 1% -->
        ${cdHtml}
      </button>`;
    }).join('');
  }   // B50: the end of the block that was the else
  setHtmlKeepFocus(document.getElementById('regionCards'), 'cards', cards);

  const infoEl = document.getElementById('regionInfo');
  if (state.selectedRegion) {   // B50 (B48): was && !state.satoshiActive
    const r = state.regions.find(x => x.id === state.selectedRegion);
    const cd = regionCrackdown(r);
    const owned = ownedLevelsByTrack();
    const fits = TRACKS.filter(t => t.affinity && t.affinity[r.type]);
    const pull = regionAffinity(r, owned);
    const fitsHtml = fits.map(t => `${escapeHtml(t.name)}${owned[t.id] ? ` <b>(${owned[t.id]} owned)</b>` : ''}`).join(', ');
    infoEl.style.display = 'block';
    setHtmlKeepFocus(infoEl, 'info', `
      <h3 class="region-info-title">${r.name}</h3>
      <div class="region-info-stats num">
        <span>Population <b>${r.pop}M</b></span>
        <span>Adoption <b class="adopt">${r.adoption.toFixed(1)}%</b></span>
        <span>Type <b>${REGION_TYPE_LABELS[r.type] || r.type}</b></span>
        <span>Pull from your menu <b>+${Math.round(pull * 100)}%</b></span>
      </div>
      <p class="region-info-desc">${r.desc}</p>
      ${fits.length ? `<p class="region-info-fit">Grows fastest here with: ${fitsHtml}.</p>` : ''}
      ${cd.active ? `<p class="region-info-crackdown">${SLOWED_SVG}<span>${escapeHtml(crackdownText(cd, false))}</span></p>` : ''}
    `);
  } else {
    infoEl.style.display = 'none';
    setHtmlKeepFocus(infoEl, 'info', '');
  }
}

// Delegated clicks for the map wall: a region card selects its region (display only).
document.getElementById('regionCards').addEventListener('click', e => {
  const card = e.target.closest && e.target.closest('[data-region]');
  if (!card) return;   // B50 (B48): was if (!card || state.satoshiActive) return;
  const id = card.dataset.region;
  state.selectedRegion = state.selectedRegion === id ? null : id;
  sound.click();
  if (phoneL() && state.selectedRegion) setPane('map');   // B50: from the Log panel's region list, the panel closes so the region card shows over the map
  render();
});

// ============================================================
// ACTIONS RENDER
// ============================================================
function actionButton(kind, a, cd, enabled, canAfford, note) {   // B39: note, an optional reason it is disabled
  const ready = cd <= 0;
  const chip = note ? '<span class="cost-chip cooldown">Locked</span>' :   // B39
    !ready ? `<span class="cost-chip cooldown">${Math.ceil(cd)} mo<span class="sr-only"> cooldown</span></span>` :
    a.cost > 0 ? costChip(a.cost, canAfford ? '' : 'cant') : '<span class="cost-chip ready">Ready</span>';
  const why = note ? note : !ready ? 'Cooling down' : !canAfford ? 'Not enough Conviction' : '';   // B39: note first
  return `
    <button class="action" data-act="${kind}" data-id="${a.id}" data-fkey="act-${a.id}"${!enabled ? ` aria-disabled="true" title="${why}"` : ''}>
      <span class="action-info">
        <span class="action-name">${a.name}</span>
        <span class="action-desc">${a.desc}</span>
      </span>
      ${chip}
    </button>`;
}

// Satoshi's workbench: the Satoshi-era actions, in the Satoshi panel (B32: the
// left-rail actions column was removed; the pleb repeatables live in the menu).
function renderActions() {
  const list = document.getElementById('satoshiActions');
  if (!state.satoshiActive) {
    setHtmlKeepFocus(list, 'actions', '');
    return;
  }
  const html = SATOSHI_ACTIONS.map(a => {
    // B39: Step away forever is shown but disabled until step-away is possible (was hidden)
    if (a.id === 'sat-vanish' && !canStepAway()) return actionButton('sat', Object.assign({}, a, { desc: 'Available from November 2010' }), 0, false, true, 'Available from November 2010');   // B39
    const cd = state.cooldowns[a.id] || 0;
    const canAfford = state.conviction >= a.cost;
    return actionButton('sat', a, cd, cd <= 0 && canAfford, canAfford);
  }).join('');
  setHtmlKeepFocus(list, 'actions', html);
}

// Delegated clicks for Satoshi's workbench, checked at click time.
document.getElementById('satoshiActions').addEventListener('click', e => {
  const btn = e.target.closest && e.target.closest('button[data-act="sat"]');
  if (!btn || !state.satoshiActive) return;
  const a = SATOSHI_ACTIONS.find(x => x.id === btn.dataset.id);
  if (!a) return;
  if (a.id === 'sat-vanish' && !canStepAway()) return;
  const cd = state.cooldowns[a.id] || 0;
  if (!(cd <= 0 && state.conviction >= a.cost)) return;
  if (a.cost > 0) state.conviction -= a.cost;
  state.cooldowns[a.id] = a.cooldown;
  a.fire();
  sound.good();
  render();
});

// One pleb repeatable (ACTIONS), used by the menu's click handler and the simulator.
function useAction(id) {
  if (state.satoshiActive) return false;
  const a = ACTIONS.find(x => x.id === id);
  if (!a) return false;
  const cd = state.cooldowns[a.id] || 0;
  if (!(cd <= 0 && state.conviction >= a.cost)) return false;
  if (a.cost > 0) state.conviction -= a.cost;
  state.cooldowns[a.id] = a.cooldown;   // B40: the B39D cooldown credit is gone (every speed ticks the same game step)
  a.fire();
  return true;
}

// B39: passive Conviction a game month. In the Satoshi era the old small rate; after step-away a real income
// B39: from both dials: (base + a term growing with adoption) x a Focus multiplier (0.5 at 0, 1 at 50, 1.5 at 100).
function incomeFocusMult(f) {   // B39
  const C = B32_TUNING, F = Math.max(0, Math.min(100, isFinite(f) ? f : 50));   // B39
  return F <= 50 ? C.INCOME_FOCUS_AT_0 + (1 - C.INCOME_FOCUS_AT_0) * F / 50 : 1 + (C.INCOME_FOCUS_AT_100 - 1) * (F - 50) / 50;   // B39
}   // B39
function convictionIncomePerMonth() {   // B39
  const C = B32_TUNING;   // B39
  const incomeCut = DRIFT_TRAITS.reduce((s, t) => s + (t.incomeCut && driftActive(t.id) ? t.incomeCut : 0), 0);   // B39: moved from tick()
  const cut = Math.max(0, 1 - incomeCut);   // B39
  const a = Math.max(0, state.adoption || 0);   // B39
  if (state.satoshiActive) {   // B39: the Satoshi era keeps the B38 rate (its Exposure balance is unchanged)
    const era2020s = state.month >= 132 && state.month < PRESENT_MONTH ? C.CONVICTION_2020S_MULT : 1;   // B39: moved from tick()
    return (C.CONVICTION_BASE + a * C.CONVICTION_PER_ADOPTION) * era2020s * cut;   // B39
  }   // B39
  const wildCut = state.wildCutMonths > 0 ? 1 - C.WILD_INCOME_CUT : 1;   // B41 (D6)
  return (C.INCOME_BASE + C.INCOME_K * Math.pow(a, C.INCOME_EXP)) * incomeFocusMult(state.focus) * cut * passedTestIncomeMult() * wildCut;   // B39; B40: x the passed-Test income cut; B41: x a wild event's cut
}   // B39
// B39: a Test's rally cost, scaled by RALLY_COST_SCALE (the simulator reads this too).
// B39D: it also scales with how far behind you are: base x (1 + (repel line - effective Focus) / (repel line - pass line)),
// B39D: so a rally just under the repel line costs the base and one just above the pass line about double.
function rallyBaseCostOf(t) { return t.rallyCost * B32_TUNING.RALLY_COST_SCALE; }   // B39D
function rallyCostOf(t, eff) {   // B39D: eff defaults to the Test's effective Focus now
  const f = eff === undefined ? testEffectiveFocus(t) : eff;   // B39D
  const span = t.repelAt - t.passAt;   // B39D
  const behind = span > 0 ? Math.max(0, Math.min(1, (t.repelAt - f) / span)) : 0;   // B39D: 0 at the repel line, 1 at the pass line
  return Math.max(1, Math.round(rallyBaseCostOf(t) * (1 + behind)));   // B39D
}   // B39D

function canStepAway() {
  // Step away only after the August 2010 overflow event has fired AND a few months have passed
  return state.flags.has('overflow-resolved') && state.month >= 22;
}

// ============================================================
// RENDER
// ============================================================
function adoptionMessage() {
  const a = state.adoption;
  if (a < 5) return 'A peer-to-peer electronic cash system';
  if (a < 15) return 'A weird internet thing';
  if (a < 30) return 'Some plebs really believe this';
  if (a < 45) return 'Corporate treasuries are noticing';
  if (a < 60) return 'Mainstream financial topic';
  if (a < 75) return 'Reserve asset, contested';
  if (a < 85) return 'Reserve asset, accepted';
  return 'Hyperbitcoinisation imminent';
}

function focusMessage() {
  const s = state.focus;
  if (s >= 80) return 'Laser focus. Founding principles intact.';
  if (s >= 60) return 'Mostly focused. Some distractions.';
  if (s >= 40) return 'Distracted, but still recognisable.';
  if (s >= 20) return 'The casino has everyone\'s attention.';
  if (s > 0) return state.month < 54 ? 'Arguing on the forum about anything but the code.' : 'Staring at the price chart.';   // B38: no price-chart talk before mid 2013
  return 'Lost the plot entirely.';
}

// ============================================================
// THE MENU (B32): purchase rules, shared by the renderer, the click handler and
// the simulator, so what is shown, what a click does and what the simulator
// buys always agree. state.menuMods is read only here and in effectiveCost().
// ============================================================
// The Conviction an upgrade costs right now, after any event or drift discount.
// B34: the price you would pay now. Base cost (B41: no movement multiplier, D7), x the rising-cost
// factor (one step per menu level bought), then any event discount on top.
function costStepFactor() {
  const n = boughtCount();
  return B32_TUNING.COST_COMPOUND ? Math.pow(1 + B32_TUNING.COST_STEP, n) : 1 + B32_TUNING.COST_STEP * n;
}
function effectiveCost(u) {
  const m = state.menuMods[u.id];
  const d = (m && m.discount > 0 && m.monthsLeft > 0) ? m.discount : 0;
  const sur = (u.tab === 'spread' && state.captureSurchargeMonths > 0) ? 1 + B32_TUNING.CAPTURE.SURCHARGE : 1;   // B38: Capture at 75%
  return Math.max(1, Math.round(u.cost * B32_TUNING.MENU_COST_SCALE * costStepFactor() * (1 - d) * sur));   // B39: x MENU_COST_SCALE   // B41: no movement (D7)
}
// B38: the Capture bar replaces heat. Spread levels jump it; Lobby locally and Legal defence funds knock it back.
function addCapture(n) {   // B38
  if (!state.captureOn || state.gameEnded) return;   // B38: nothing before step-away
  state.capture = Math.max(0, Math.min(100, (state.capture || 0) + n));   // B38
  if (state.capture > (state.capturePeak || 0)) state.capturePeak = state.capture;   // B38
  if (state.capture >= 100 && state.captureFilledMonth === null) state.captureFilledMonth = state.month;   // B38
}
function ownedTabCount(tab) {   // B38: owned levels in one menu tab
  return UPGRADES.filter(u => state.unlocks.has(u.id) && (((TRACKS.find(t => t.id === u.track) || {}).tab) || u.tab) === tab).length;   // B38
}
function captureJumpScale() { const C = B32_TUNING.CAPTURE; return Math.max(C.DEFENCE_FLOOR, 1 - C.DEFENCE_SOFTEN * ownedTabCount('defences')); }   // B38
function captureFillScale() { const C = B32_TUNING.CAPTURE; return Math.max(C.PRINCIPLE_FLOOR, 1 - C.PRINCIPLE_SLOW * ownedTabCount('principles')); }   // B38
function captureOnPurchase(u) {   // B38: was heatOnPurchase
  const C = B32_TUNING.CAPTURE;   // B38
  const tr = TRACKS.find(t => t.id === u.track);
  if (tr && tr.tab === 'spread') addCapture(C.SPREAD_BUY * captureJumpScale());   // B38
  if (u.id === 'local-lobby') addCapture(-C.LOBBY_KNOCK);   // B38
  if (u.id === 'local-legal') addCapture(-C.LEGAL_KNOCK);   // B38
}
// B38: the per-month fill, run every tick once Satoshi has gone (whichever exit). a0: adoption at the tick's start.
function captureTick(dt, a0) {
  if (state.satoshiActive) return;   // B38
  state.captureOn = true;   // B38
  const C = B32_TUNING.CAPTURE;   // B38
  const per = state.month < PRESENT_MONTH ? C.PER_SOURCE_PRE_PRESENT : C.PER_SOURCE;   // B38: half the per-source fill before the present
  // B38B: passed Tests no longer count in this fill (captureFillSources)
  addCapture(((state.month < PRESENT_MONTH ? C.BASE_PRE_PRESENT : C.BASE) + C.PER_ADOPTION * state.adoption + per * captureFillSources() + (C.PASSED_FILL || 0) * passedTestsCount(C.PASSED_FILL_GROUPS)) * captureFillScale() * dt + C.ADOPTION_GAIN * Math.max(0, state.adoption - a0));   // B38; B40: + passed Tests in the fill groups
  if (state.captureSurchargeMonths > 0) state.captureSurchargeMonths = Math.max(0, state.captureSurchargeMonths - dt);   // B38
}
// B38: the 25, 50 and 75% milestones: once each, through the dispatch slot (the caller checks the slot).
const CAPTURE_MILESTONES = [
  { at: 25, cat: 'Capture // The old system notices', title: 'A committee is formed to understand Bitcoin',
    body: "<p>Somewhere, in a building with very good carpets, a committee meets to 'understand Bitcoin'. It has nine members, two of whom own some, quietly. Its first report recommends 'engagement'. Engagement means custody.</p><p>The Capture bar is a quarter full. The old system has stopped laughing. Principles and Defences slow it down. Every shortcut speeds it up.</p>",
    button: 'Noted. Keep the keys close.', line: 'Custodians gain a foothold. A region shuts.', crackdowns: 1, developedOnly: true },   // B38; B41: means, the consequence line; B42: now line, the body's closing sentence
  { at: 50, cat: 'Capture // Halfway', title: 'The banks would like to hold it for you',
    body: "<p>Every bank on the high street launches a Bitcoin account on the same morning, which is a coincidence nobody believes. The adverts show a smiling family who will never see a private key. Two regions pass laws requiring 'a responsible intermediary' for every wallet.</p><p>The Capture bar is half full. When it fills, the run ends, however high adoption is.</p>",
    button: 'Not your keys. Say it louder.', line: 'Banks hold more keys. Regions close their doors.', crackdowns: 2 },   // B38; B41: means   // B42: line is the closing sentence of the body
  { at: 75, cat: 'Capture // Three quarters', title: 'Self-custody is reclassified as a hobby with paperwork',
    body: "<p>Holding your own keys is still legal, technically, with a licence, a form, an annual inspection of your sock drawer and a fee payable in a currency that is not Bitcoin. Three regions close their doors to anything unlicensed. The adverts stop smiling.</p><p>Three quarters captured. This is where runs are lost. Repel the next Test, buy Principles, or it is over.</p>",
    button: 'Hold the line', line: 'Self-custody is boxed in; growth costs more.', crackdowns: 3, surcharge: true }   // B38; B41: means   // B42: line is the closing sentence of the body
];
function captureMilestoneEffect(ms) {   // B38
  const pool = state.regions.filter(r => (!ms.developedOnly || r.type === 'developed') && !(state.crackdowns[r.id] > 0) && r.type !== 'authoritarian')   // B38
    .sort((a, b) => b.adoption - a.adoption).slice(0, ms.crackdowns);   // B38: the highest-adoption regions not already under one
  pool.forEach(r => startCrackdown(r, B32_TUNING.CRACKDOWN_MONTHS, `Capture at ${ms.at}%: ${r.name} closes its doors to anything unlicensed`));   // B38
  if (ms.surcharge) state.captureSurchargeMonths = B32_TUNING.CAPTURE.SURCHARGE_MONTHS;   // B38
}
function maybeFireCaptureMilestone() {   // B38: returns true when a milestone dispatch opened
  if (!state.captureOn || state.gameEnded) return false;   // B38
  const ms = CAPTURE_MILESTONES.find(x => state.capture >= x.at && state.captureMilestones[x.at] === undefined);   // B38
  if (!ms || state.capture >= 100) return false;   // B38: a full bar ends the run instead
  state.captureMilestones[ms.at] = state.month;   // B38
  captureMilestoneEffect(ms);   // B38
  modal({ cat: ms.cat, bad: true, title: ms.title, body: ms.body + (ms.line ? `<p class="wild-hit">${ms.line}</p>` : ''),   // B38; B42: the effect closes the body, in the warning colour
    actions: [{ text: ms.button, effect: () => { log('bad', ms.title, `Capture at ${ms.at}%.`); } }] });   // B38; B42: lone button, no consequence line
  return true;   // B38
}
// B34: what a level costs you, stated as plainly as what it gives (detail panel).
function impactText(u) {
  const tr = TRACKS.find(t => t.id === u.track);
  const tab = tr ? tr.tab : u.tab;
  if (tab === 'defences') {
    const names = (tr && tr.helps || []).map(id => { const t = (typeof TESTS !== 'undefined') && TESTS.find(x => x.id === id); return t ? (t.boardTitle || t.title) : id; });
    return '+ Focus.' + (names.length ? ' Helps against: ' + names.join('; ') : '');
  }
  let s = String(u.impact || '').replace(/[.\s]+$/, '');
  if (tab === 'spread') {
    // B38: "+ Heat" removed (Heat is gone; Capture is shown in its own bar)
    if (u.id === 'mobile-revolution' || u.id === 'remit-corridors') s += ', compromise until level 2';   // B38: was capture (renamed)
  }
  if (tab === 'principles') s += ', slightly slower growth';
  return s;
}

// B38: after a big-block win Vital signs carries one permanent line saying what it cost. The element
// is created on first need, under the FUD and Reserve nations row (no index.html markup needed).
function renderBlocksizeVital() {   // B38
  if (!HAS_REAL_DOM) return;   // B38: the simulator's DOM stub has no insertAdjacentElement
  const won = state.flags.has('big-blocks-won');   // B38
  let el = document.getElementById('vBlocksize');   // B38
  if (!el && !won) return;   // B38
  if (!el) {   // B38
    const row = document.querySelector('.vitals .vital-row');   // B38
    if (!row) return;   // B38
    el = document.createElement('p');   // B38
    el.id = 'vBlocksize';   // B38
    el.className = 'gauge-note vital-blocksize';   // B38: reuses the gauge-note style (style.css is not touched)
    row.insertAdjacentElement('afterend', el);   // B38
  }   // B38
  el.hidden = !won;   // B38: a new run clears it
  el.textContent = won ? 'Big blocks won in 2017: no Lightning, no Taproot.' : '';   // B38
}   // B38

const yearOfMonth = m => 2009 + Math.floor(m / 12);
const monthsText = n => { const k = Math.max(1, Math.ceil(n)); return `${k} ${k === 1 ? 'month' : 'months'}`; };

// Why a level's time gate is still shut: the real year from its when(), never the era text.
function gateReason(u) {
  const g = u.when;
  if (u.needsLightning && state.month < 103 && !state.flags.has('big-blocks-won')) return 'Opens 2018 if SegWit wins the blocksize wars';   // B38: before the Aug 2017 decision
  if (g && g.fromMonth !== undefined && state.month < g.fromMonth) return `Opens ${yearOfMonth(g.fromMonth)}`;
  if (u.needsLightning && !state.flags.has('lightning')) return 'Waits for Lightning, which needs SegWit to win';
  return 'Not yet available';
}

function classifyUpgrade(u) {
  const m = state.menuMods[u.id] || null;
  const cost = effectiveCost(u);
  const owned = state.unlocks.has(u.id);
  const reqsMet = !u.requires || u.requires.every(r => state.unlocks.has(r));
  const closer = u.excludes ? UPGRADES.find(x => u.excludes.includes(x.id) && state.unlocks.has(x.id)) : null;
  const gate = u.when;
  // An early unlock ignores the month gate, never the extra condition.
  const timeOk = !gate || ((m && m.unlockedEarly)
    ? (!state.satoshiActive && (!gate.cond || gate.cond(state)))
    : gate(state));
  let status, reasonText = '';
  if (owned) {
    status = 'owned';
  } else if (closer) {
    status = 'path-closed'; reasonText = `Closed: you chose ${closer.name}`;
  } else if (state.satoshiActive) {
    status = 'satoshi-locked';
    reasonText = (gate && gate.fromMonth !== undefined) ? `Opens ${yearOfMonth(Math.max(gate.fromMonth, state.month))} at the earliest` : 'After Satoshi steps away';
  } else if (u.needsLightning && state.flags.has('big-blocks-won')) {
    status = 'closed'; reasonText = 'Closed: big blocks won the blocksize wars, so Lightning never arrived';
  } else if (m && m.lockedMonths > 0) {
    status = 'mod-locked'; reasonText = `Locked: ${m.reason}, ${monthsText(m.lockedMonths)} left`;
  } else if (!timeOk) {
    status = 'time-locked'; reasonText = gateReason(u);
  } else if (!reqsMet) {
    status = 'reqs-locked';
    const missingNames = u.requires.filter(r => !state.unlocks.has(r))
      .map(x => { const f = UPGRADES.find(y => y.id === x); return f ? f.name : x; });
    reasonText = `Needs: ${missingNames.join(', ')}`;
  } else if (state.conviction < cost) {
    status = 'cant-afford'; reasonText = `Need ${Math.ceil(cost - state.conviction)} more Conviction`;
  } else {
    status = 'available';
  }
  return { u, status, reasonText, cost, mod: m };
}

// Buy one menu item if, and only if, it is available right now. Used by the
// click handler and the simulator. Returns true when bought.
function buyUpgrade(id) {
  const u = UPGRADES.find(x => x.id === id);
  if (!u) return false;
  const c = classifyUpgrade(u);
  if (c.status !== 'available') return false;
  state.conviction -= c.cost;
  u.fire();
  captureOnPurchase(u);   // B38: was heatOnPurchase (B34)
  return true;
}

// Owned levels per track id, in one pass (used every tick by the map).
function ownedLevelsByTrack() {
  const out = {};
  UPGRADES.forEach(u => { if (u.track && state.unlocks.has(u.id)) out[u.track] = (out[u.track] || 0) + 1; });
  return out;
}
function trackLevelsOwned(trackId) {
  return UPGRADES.filter(u => u.track === trackId && state.unlocks.has(u.id)).length;
}
// Menu items bought (drift gifts and event-set ids such as embrace-etfs excluded).
function boughtCount() {
  return UPGRADES.filter(u => state.unlocks.has(u.id) && !state.freeLevels.has(u.id)).length;
}
// How many menu items one run can own: every level plus one side of each fork.
function buyableTotal() {
  const forkTracks = new Set(UPGRADES.filter(u => u.fork).map(u => u.track));
  return UPGRADES.filter(u => !u.fork).length + forkTracks.size;
}

// Events reshape the menu. Adds or refreshes a mod on each id not yet owned;
// returns how many ids it touched. Events before Satoshi steps away change nothing.
//   mod: { discount, months } and/or { lockedMonths } and/or { unlockedEarly }, plus reason
// B33: an event's discount or lock lands only on a level that is open right now (its month
// gate reached and its earlier levels owned), or, for an early unlock, on a level this same
// event opens early. Levels not yet open are skipped. Returns the ids it applied to.
function menuLevelOpen(id, mod) {
  const u = UPGRADES.find(x => x.id === id);
  if (!u) return false;
  const st = classifyUpgrade(u).status;
  if (st === 'available' || st === 'cant-afford' || st === 'mod-locked') return true;
  if (mod && mod.unlockedEarly && st === 'time-locked') {
    const reqsMet = !u.requires || u.requires.every(r => state.unlocks.has(r));
    return reqsMet && (!u.when || !u.when.cond || u.when.cond(state));
  }
  return false;
}
const menuNames = ids => orList(ids.map(upgradeName)).replace(/ or ([^ ]+)$/, ' and $1');
function applyMenuMod(ids, mod) {
  if (state.satoshiActive) return [];
  const applied = [];
  ids.forEach(id => {
    if (state.unlocks.has(id)) return;
    if (!menuLevelOpen(id, mod)) return;   // B33: not open yet, skipped
    const next = Object.assign({}, state.menuMods[id] || {});
    if (mod.discount) { next.discount = mod.discount; next.monthsLeft = mod.months; }
    if (mod.lockedMonths) next.lockedMonths = mod.lockedMonths;
    if (mod.unlockedEarly) next.unlockedEarly = true;
    next.reason = mod.reason;
    state.menuMods[id] = next;
    applied.push(id);
  });
  return applied;
}

// Count menu mods down in game months; a mod with nothing left is removed.
function tickMenuMods(dt) {
  Object.keys(state.menuMods).forEach(id => {
    const m = state.menuMods[id];
    if (m.monthsLeft > 0) { m.monthsLeft -= dt; if (m.monthsLeft <= 0) { m.monthsLeft = 0; m.discount = 0; } }
    if (m.lockedMonths > 0) { m.lockedMonths -= dt; if (m.lockedMonths <= 0) m.lockedMonths = 0; }
    if (!m.discount && !m.lockedMonths && !m.unlockedEarly) delete state.menuMods[id];
  });
}

// ---- the event hooks (called from events.js; see the read-and-report, section 6)
const HALF = () => B32_TUNING.MOD_HALF_PRICE;
function currencyCrisisMenuEffect(r) {
  const n = applyMenuMod(['remit-corridors', 'remit-family', 'mobile-revolution', 'mobile-offline'],
    { discount: HALF(), months: B32_TUNING.MOD_CURRENCY_CRISIS_MONTHS, reason: `currency crisis in ${r.name}` });
  if (n.length) log('neutral', 'Crisis prices', `Currency crisis in ${r.name}: ${menuNames(n)} ${n.length === 1 ? 'is' : 'are'} half price for ${B32_TUNING.MOD_CURRENCY_CRISIS_MONTHS} months.`);
}
function exchangeHackMenuEffect(r) {
  const reason = `exchange hack in ${r.name}`;
  const n = applyMenuMod(['make-custody-simple', 'hardware-wallets', 'multisig-everywhere'],
    { discount: HALF(), months: B32_TUNING.MOD_EXCHANGE_HACK_MONTHS, reason });
  const k = applyMenuMod(['onramp-p2p'], { lockedMonths: B32_TUNING.MOD_EXCHANGE_HACK_LOCK_MONTHS, reason });
  const parts = [];
  if (n.length) parts.push(`${menuNames(n)} ${n.length === 1 ? 'is' : 'are'} half price for ${B32_TUNING.MOD_EXCHANGE_HACK_MONTHS} months`);
  if (k.length) parts.push(`${menuNames(k)} ${k.length === 1 ? 'is' : 'are'} locked for ${B32_TUNING.MOD_EXCHANGE_HACK_LOCK_MONTHS} months`);
  if (parts.length) log('neutral', 'After the hack', `Exchange hack in ${r.name}: ${parts.join('; ')}.`);
}
function regulatoryStrikeMenuEffect(r) {
  if (state.satoshiActive) return;
  // One random non-authoritarian region: the strike's own region, unless that is the authoritarian one.
  const target = (r && r.type !== 'authoritarian') ? r
    : randomRegion(state.regions.filter(x => x.type !== 'authoritarian').map(x => x.id));
  if (!target) return;
  startCrackdown(target, B32_TUNING.CRACKDOWN_MONTHS, `A regulatory strike lands in ${target.name}`);
  const n = applyMenuMod(['local-lobby', 'local-legal'],
    { discount: HALF(), months: B32_TUNING.MOD_REGULATORY_MONTHS, reason: `regulatory strike in ${target.name}` });
  if (n.length) log('neutral', 'Lawyers wanted', `Regulatory strike in ${target.name}: ${menuNames(n)} ${n.length === 1 ? 'is' : 'are'} half price for ${B32_TUNING.MOD_REGULATORY_MONTHS} months.`);
}
function chinaBanMenuEffect() {
  const u = UPGRADES.find(x => x.id === 'mining-mobile');
  const m = state.menuMods['mining-mobile'];
  if (!u || (m && m.unlockedEarly) || state.month >= u.when.fromMonth) return;
  if (applyMenuMod(['mining-mobile'], { unlockedEarly: true, reason: 'China mining ban' }).length)
    log('neutral', 'Mining moves early', 'After the China ban, Mining moves with the energy is open now instead of in ' + yearOfMonth(u.when.fromMonth) + '.');
}
function quantumFudMenuEffect() {
  const u = UPGRADES.find(x => x.id === 'quantum-paths');
  const m = state.menuMods['quantum-paths'];
  if (!u || (m && m.unlockedEarly) || state.month >= u.when.fromMonth) return;
  if (applyMenuMod(['quantum-paths'], { unlockedEarly: true, reason: 'quantum FUD' }).length)
    log('neutral', 'Quantum homework starts early', 'The scare gets people reading: Upgrade paths is open now instead of in ' + yearOfMonth(u.when.fromMonth) + '.');
}
// B45: the careful quantum-safe choice (pq-signatures): Quantum readiness half price for PQ_CAREFUL_MONTHS months, open levels only.
const PQ_CAREFUL_MONTHS = 24;   // B45
function pqCarefulMenuEffect() {   // B45
  let n = applyMenuMod(['quantum-paths', 'quantum-move-own'], { discount: HALF(), months: PQ_CAREFUL_MONTHS, reason: 'quantum-safe addresses under review' });   // B45
  if (!n.length) n = applyMenuMod(['quantum-move-own'], { discount: HALF(), months: PQ_CAREFUL_MONTHS, unlockedEarly: true, reason: 'quantum-safe addresses under review' });   // B45: nothing open, so Move your own coins opens early
  if (n.length) log('neutral', 'Quantum readiness half price', `${menuNames(n)} ${n.length === 1 ? 'is' : 'are'} half price for ${PQ_CAREFUL_MONTHS} months.`);   // B45
}   // B45
function spamMenuEffect(cause) {
  const n = applyMenuMod(['filter-backing', 'spam-pushback'],
    { discount: HALF(), months: B32_TUNING.MOD_SPAM_MONTHS, reason: cause });
  if (n.length) log('neutral', 'Filters on sale', `After ${cause}, ${menuNames(n)} ${n.length === 1 ? 'is' : 'are'} half price for ${B32_TUNING.MOD_SPAM_MONTHS} months.`);
}

// ---- game-time delayed effects (B32: replaced real-time setTimeout)
function scheduleDelayedEffect(key, months) {
  state.delayedEffects.push({ key, monthsLeft: months });
}
function tickDelayedEffects(dt) {
  if (!state.delayedEffects.length) return;
  const due = [];
  state.delayedEffects.forEach(e => { e.monthsLeft -= dt; if (e.monthsLeft <= 0) due.push(e); });
  state.delayedEffects = state.delayedEffects.filter(e => e.monthsLeft > 0);
  due.forEach(e => { if (DELAYED_EFFECTS[e.key]) DELAYED_EFFECTS[e.key](); });
}

// Ongoing per-month effects of owned levels (B32_TUNING.LEVELS perMonth) and of active drift traits.
function menuOngoingPerMonth() {
  let focus = 0, adoption = 0;
  Object.keys(B32_TUNING.LEVELS).forEach(id => {
    const p = B32_TUNING.LEVELS[id].perMonth;
    if (p && state.unlocks.has(id)) { focus += p.focus || 0; adoption += p.adoption || 0; }
  });
  DRIFT_TRAITS.forEach(t => {
    if (t.perMonth && driftActive(t.id)) { focus += t.perMonth.focus || 0; adoption += t.perMonth.adoption || 0; }
  });
  return { focus, adoption };
}

// ============================================================
// THE LIVING MAP (B32): affinities and crackdowns
// ============================================================
const REGION_TYPE_LABELS = { pioneer: 'Pioneer', emerging: 'Emerging', developed: 'Developed', petrostate: 'Petrostate', authoritarian: 'Authoritarian', 'reserve-issuer': 'Reserve issuer' };
// B33: an hourglass for a region held back by a crackdown (it still grows, slowly).
const SLOWED_SVG = '<svg class="padlock slowed" viewBox="0 0 10 12" aria-hidden="true"><path d="M1.5 1h7M1.5 11h7M2.5 1.2c0 3 5 3.3 5 4.8s-5 1.8-5 4.8M7.5 1.2c0 3-5 3.3-5 4.8s5 1.8 5 4.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
const PADLOCK_SVG = '<svg class="padlock" viewBox="0 0 10 12" aria-hidden="true"><rect x="1" y="5" width="8" height="6.5" rx="1" fill="currentColor"/><path d="M3 5V3.5a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
// Owning any of these keeps a region under a temporary crackdown growing at full pace.
const CRACKDOWN_SHIELDS = ['privacy-tools', 'onramp-cash', 'local-lobby'];
// The authoritarian region's standing crackdown ends with privacy-tools; Cash-for-sats
// networks keep it growing meanwhile (lobbying does not work there: see the B32 report).
const AUTHORITARIAN_SHIELDS = ['onramp-cash'];
// B32 tuning: Mining moves with the energy keeps home-mining regions growing under any crackdown.
const HOME_MINING_TYPES = ['petrostate', 'authoritarian'];
const SHIELD_SHORT = { 'privacy-tools': 'Privacy tools', 'onramp-cash': 'Cash-for-sats', 'local-lobby': 'Lobby locally', 'mining-mobile': 'Mobile mining' };
// "a, b or c"
const orList = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' or ' + xs[xs.length - 1];
// Every upgrade that keeps this region growing under a crackdown of this kind.
function crackdownShields(r, permanent) {
  const base = permanent ? AUTHORITARIAN_SHIELDS : CRACKDOWN_SHIELDS;
  return HOME_MINING_TYPES.includes(r.type) ? base.concat(['mining-mobile']) : base.slice();
}
const upgradeName = id => { const u = UPGRADES.find(x => x.id === id); return u ? u.name : id; };

// The sum of affinity bonuses of owned levels whose track favours this region's type.
function regionAffinity(r, owned) {
  owned = owned || ownedLevelsByTrack();
  return TRACKS.reduce((s, t) => {
    const b = t.affinity && t.affinity[r.type];
    return b ? s + b * (owned[t.id] || 0) : s;
  }, 0);
}

// A region's crackdown, if any: { active, permanent, monthsLeft, protectedBy: [ids] }.
function regionCrackdown(r) {
  if (r.type === 'authoritarian' && !state.unlocks.has('privacy-tools')) {
    const shields = crackdownShields(r, true);
    return { active: true, permanent: true, monthsLeft: null, shields, protectedBy: shields.filter(id => state.unlocks.has(id)) };
  }
  const left = state.crackdowns[r.id] || 0;
  if (left > 0) {
    const shields = crackdownShields(r, false);
    return { active: true, permanent: false, monthsLeft: left, shields, protectedBy: shields.filter(id => state.unlocks.has(id)) };
  }
  return { active: false, permanent: false, monthsLeft: 0, shields: [], protectedBy: [] };
}

// Card and panel text for a crackdown: how long, and what would reopen it.
function crackdownText(cd, short) {
  const kept = cd.protectedBy.length ? `Still growing, thanks to ${cd.protectedBy.map(upgradeName).join(' and ')}` : '';
  if (cd.permanent) {
    // B33: a crackdown slows a region, it does not stop it, so the wording says held back.
    if (short) return kept ? `Held back. ${kept}` : 'Held back until Push privacy tools';
    return `Under a standing crackdown: growth here is held back. Push privacy tools lifts it; ${orList(cd.shields.map(upgradeName))} keep it growing meanwhile.${kept ? ' ' + kept + '.' : ''}`;
  }
  const when = monthsText(cd.monthsLeft);
  if (short) return kept ? `Crackdown, ${when}. ${kept}` : `Held back, ${when}. Eased by ${orList(cd.shields.map(id => SHIELD_SHORT[id]))}`;
  return `Crackdown: ${when} left. Growth here crawls unless you own ${orList(cd.shields.map(upgradeName))}.${kept ? ' ' + kept + '.' : ''}`;
}

function startCrackdown(r, months, cause) {
  // B38: Capture lengthens crackdowns (was heat). B41: the Cypherpunks' multiplier is gone (D7)
  months = Math.round(months * (1 + B32_TUNING.CAPTURE.CRACKDOWN_LENGTH_AT_100 * (state.capture || 0) / 100));   // B38; B41
  state.crackdowns[r.id] = Math.max(state.crackdowns[r.id] || 0, months);
  state.crackdownHistory.push({ region: r.id, month: state.month });
  log('bad', `Crackdown in ${r.name}`, `${cause}. Growth there crawls for ${months} months unless ${orList(crackdownShields(r, false).map(upgradeName))} keep it going.`);
}
function tickCrackdowns(dt) {
  Object.keys(state.crackdowns).forEach(id => {
    state.crackdowns[id] -= dt;
    if (state.crackdowns[id] <= 0) {
      delete state.crackdowns[id];
      const r = state.regions.find(x => x.id === id);
      if (r) log('good', `${r.name} reopens`, 'The crackdown lapses. Growth there picks up again.');
    }
  });
}

// ============================================================
// NETWORK DRIFT (B32): traits nobody chose (data: DRIFT_TRAITS in events.js)
// ============================================================
function driftActive(id, s) {
  s = s || state;
  const t = s.drift && s.drift.traits[id];
  return !!(t && !t.reversed);
}
function driftReverseCost() {
  // B42 (D8): the listed cost (base plus the rising step per reversal) is income-scaled like event costs (eventCostScaled)
  return eventCostScaled(B32_TUNING.DRIFT_REVERSE_BASE + B32_TUNING.DRIFT_REVERSE_STEP * state.drift.reversals);   // B42
}
function driftTrait(id) { return DRIFT_TRAITS.find(t => t.id === id); }
// Schedule the first drift once Satoshi has stepped away, 18 to 30 months on.
function ensureDriftScheduled() {
  if (state.satoshiActive || state.drift.nextAt !== null) return;
  state.drift.nextAt = state.month + B32_TUNING.DRIFT_FIRST_MIN + Math.random() * B32_TUNING.DRIFT_FIRST_SPAN;
}
// Chance the next drift is helpful: by Focus band, moved by owned Education levels.
function driftHelpfulChance() {
  const base = { high: B32_TUNING.DRIFT_HELPFUL_HIGH, mid: B32_TUNING.DRIFT_HELPFUL_MID, low: B32_TUNING.DRIFT_HELPFUL_LOW }[focusBand()];
  return Math.min(1, base + B32_TUNING.DRIFT_EDUCATION_SHIFT * trackLevelsOwned('education'));   // B41: the Educators' bias removed (D7)
}
// Fire a due drift as a dispatch. Returns true if a modal opened (tick() has
// already checked that no other modal opened this tick).
function maybeFireDrift() {
  if (state.satoshiActive || state.drift.nextAt === null || state.month < state.drift.nextAt) return false;
  const kind = Math.random() < driftHelpfulChance() ? 'helpful' : 'harmful';
  state.drift.nextAt = state.month + B32_TUNING.DRIFT_GAP_MIN + Math.random() * B32_TUNING.DRIFT_GAP_SPAN;
  const pool = DRIFT_TRAITS.filter(t => t.kind === kind && !state.drift.traits[t.id] && !(t.minMonth > state.month));   // B33: a trait may carry minMonth
  if (!pool.length) return false; // every trait of that kind has drifted already: skip
  const w = t => 1;   // B41: every trait weighs the same (the Hustlers' capture weight is gone, D7)
  let roll = Math.random() * pool.reduce((s, t) => s + w(t), 0);
  let pick = pool[pool.length - 1];
  for (const t of pool) { roll -= w(t); if (roll <= 0) { pick = t; break; } }
  fireDrift(pick);
  return true;
}

// The one-off "now" effects of a trait, and the helpful gifts.
function applyDriftArrival(t) {
  if (t.now) {
    if (t.now.adoption) state.adoption = Math.max(0, Math.min(100, state.adoption + t.now.adoption));
    if (t.now.focus) state.focus = Math.max(0, Math.min(100, state.focus + t.now.focus));
  }
  const reason = t.title.charAt(0).toLowerCase() + t.title.slice(1);
  const rec = state.drift.traits[t.id];   // B43: D12
  if (t.kind === 'helpful' && rec && rec.effectText === DRIFT_STEADY_TEXT) {   // B43: nothing open on the menu, so a small Focus gain
    state.focus = Math.max(0, Math.min(100, state.focus + DRIFT_STEADY_FOCUS));   // B43
    log('good', 'Focus steadied', `Nothing on the menu was open for it, so the good habit steadies the network's focus. Focus +${DRIFT_STEADY_FOCUS}.`);   // B43
    return;   // B43
  }   // B43
  if (t.kind === 'helpful' && rec && rec.effectText === DRIFT_ALL_OWNED_TEXT) {   // B45: every level of its track already owned, so the same small Focus gain
    state.focus = Math.max(0, Math.min(100, state.focus + DRIFT_STEADY_FOCUS));   // B45
    log('good', 'Focus steadied', `Every level of that track was already yours, so the good habit steadies the network's focus. Focus +${DRIFT_STEADY_FOCUS}.`);   // B45
    return;   // B45
  }   // B45
  if (t.freeTrack) grantFreeNextLevel(t.freeTrack, reason);
  if (t.discount) {
    const n = applyMenuMod(t.discount, { discount: HALF(), months: B32_TUNING.DRIFT_HELPFUL_DISCOUNT_MONTHS, reason });
    if (n.length) log('good', 'Half price', `${menuNames(n)} ${n.length === 1 ? 'is' : 'are'} half price for ${B32_TUNING.DRIFT_HELPFUL_DISCOUNT_MONTHS} months.`);
  }
}
// B43: D12. A helpful drift with nothing open on the menu steadies Focus instead of doing nothing.
const DRIFT_STEADY_FOCUS = 2;   // B43
const DRIFT_STEADY_TEXT = 'Nothing on the menu is open for it yet. The good habit steadies the network\'s focus.';   // B43
const DRIFT_ALL_OWNED_TEXT = 'Every level of that track is already yours. The good habit steadies the network\'s focus.';   // B45: 2a, was a plain note with no effect
// B33: what a helpful drift will actually do on the menu right now, for its dispatch card
// and its Drifted row (a gift that cannot land on an open level says so).
function driftGiftText(t) {
  if (t.freeTrack) {
    const next = UPGRADES.filter(u => u.track === t.freeTrack).sort((a, b) => a.level - b.level).find(u => !state.unlocks.has(u.id));
    if (!next) return DRIFT_ALL_OWNED_TEXT;   // B45: 2a
    const st = classifyUpgrade(next).status;
    if (st === 'available' || st === 'cant-afford') return `The menu level ${next.name} is yours, free.`;   // B42 audit S7: names the level as a level
    if (st === 'mod-locked') return `The menu level ${next.name} is half price for ${B32_TUNING.DRIFT_FREE_FALLBACK_MONTHS} months.`;   // B42 audit S7
    return DRIFT_STEADY_TEXT;   // B43: D12, was just a nice moment
  }
  if (t.discount) {
    const open = t.discount.filter(id => !state.unlocks.has(id) && menuLevelOpen(id, {}));
    return open.length ? `On the menu, ${menuNames(open)} ${open.length === 1 ? 'is' : 'are'} half price for ${B32_TUNING.DRIFT_HELPFUL_DISCOUNT_MONTHS} months.` : DRIFT_STEADY_TEXT;   // B42 audit S7   // B43: D12, was just a nice moment
  }
  return t.effect;
}

// B40 audit finding 15: a helpful trait's text was frozen in the present tense when it arrived ("Nothing on the menu is
// B40: open for it yet") and stayed in the Drifted row for years; the row now tells it in the past tense.
function driftRowText(t) {   // B40
  const rec = state.drift.traits[t.id], txt = (rec && rec.effectText) || t.effect;   // B40
  if (t.kind !== 'helpful' || !rec) return txt;   // B40
  if (/^Nothing on the menu is open for it yet/.test(txt)) return 'Nothing on the menu was open for it then, so the good habit steadied the network\'s focus.';   // B40   // B43: D12 wording
  if (/^Every level of that track is already yours/.test(txt)) return 'Every level of that track was already yours, so the good habit steadied the network\'s focus.';   // B40   // B45: 2a wording
  return 'When it arrived: ' + txt;   // B40
}   // B40
// "Free next level": the next unowned level of the track at no cost, unless it is
// locked or excluded, in which case a discount on it for a while instead.
function grantFreeNextLevel(trackId, reason) {
  const next = UPGRADES.filter(u => u.track === trackId).sort((a, b) => a.level - b.level).find(u => !state.unlocks.has(u.id));
  const tr = TRACKS.find(t => t.id === trackId);
  if (!next) { log('good', `${tr.name}: nothing left to give`, 'Every level is already yours. The craze is a lovely party, though.'); return; }
  const c = classifyUpgrade(next);
  if (c.status === 'available' || c.status === 'cant-afford') {
    next.fire();
    state.freeLevels.add(next.id);
    log('good', `${next.name}, free`, `The network gave itself ${next.name}. No Conviction spent.`);
  } else {
    // B33: the fallback discount lands only on an open level (one locked for now by an event); otherwise nothing.
    const n = applyMenuMod([next.id], { discount: B32_TUNING.DRIFT_FREE_FALLBACK_DISCOUNT, months: B32_TUNING.DRIFT_FREE_FALLBACK_MONTHS, reason });
    if (n.length) log('good', `${next.name} at half price`, `${next.name} cannot be given away right now, so the craze makes it half price for ${B32_TUNING.DRIFT_FREE_FALLBACK_MONTHS} months instead.`);
  }
}

function markDriftReversed(t, cost) {
  state.conviction -= cost;
  state.drift.traits[t.id].reversed = true;
  state.drift.reversals += 1;
  log('good', 'Drift reversed', `"${t.title}" is over. It cost ${cost} Conviction to talk everyone down.`);
}

// Reverse an active harmful trait from the menu's Drifted row (and the simulator).
function reverseDrift(id) {
  const t = driftTrait(id);
  if (!t || t.kind !== 'harmful' || !driftActive(id)) return false;
  const cost = driftReverseCost();
  if (state.conviction < cost) return false;
  markDriftReversed(t, cost);
  return true;
}

function fireDrift(t) {
  state.drift.traits[t.id] = { kind: t.kind, month: state.month, reversed: false };
  const captureNote = (t.capture && state.month < COMPROMISE_GROWTH_FROM_MONTH) ? ' (Compromise growth bites from December 2026.)' : ''; // B38: renamed from CAPTURE   // B45: was November 2026
  const effectText = t.kind === 'helpful' ? driftGiftText(t) : t.effect;   // B33: says what will really happen
  if (t.kind === 'helpful') state.drift.traits[t.id].effectText = effectText;
  const body = `<p>${t.body}</p><p class="drift-effect">${effectText}${captureNote}</p>`;
  if (t.kind === 'harmful') {
    const cost = driftReverseCost();
    modal({
      cat: 'Network drift', bad: true, illustration: { historyCat: 'Drift' },
      drift: { id: t.id, kind: 'harmful', cost },
      title: t.title, body,
      actions: [
        { text: 'Live with it', means: t.capture ? 'The habit settles in and custodians tighten their grip.' : 'The habit settles into the network.', cost: 0, effect: () => {   // B41: consequence line; B42 audit S8: a capture trait says so
          applyDriftArrival(t);
          log('bad', t.title, 'The network drifts, and you let it. It stays in the menu\'s Drifted row if you change your mind.');
        }},
        { text: 'Reverse it', means: 'Pulls the network back to its principles.', cost, effect: () => {   // B41: consequence line
          applyDriftArrival(t);
          markDriftReversed(t, cost);
        }}
      ]
    });
  } else {
    modal({
      cat: 'Network drift', tone: 'good', illustration: { historyCat: 'Drift' },
      drift: { id: t.id, kind: 'helpful' },
      title: t.title, body,
      actions: [{ text: 'Lovely', cost: 0, effect: () => {   // B42: lone button, no line (the body's drift-effect paragraph states the effect)
        log('good', t.title, 'The network drifts somewhere good, for once.');
        applyDriftArrival(t);
      }}]
    });
  }
}

// ============================================================
// THE MENU: rendering (right rail on desktop, its own pane on mobile)
// ============================================================
let _menuTab = 'spread';
const MENU_TABS = ['spread', 'principles', 'defences'];

// B33: the menu at a glance. Each tab shows every track as one row of small level tiles
// (level number, name, cost chip, state); selecting a tile (click, tap, or Enter) fills one
// detail panel under the grid with the full text and a Buy button. Lit tiles (orange border,
// glow and a dot) are the ones you can buy right now; the tab labels count them.
const _menuSel = {};   // tab -> upgrade id shown in the detail panel (display only)
const TILE_LOCK = '<svg class="tile-lock" viewBox="0 0 10 12" aria-hidden="true"><rect x="1" y="5" width="8" height="6.5" rx="1" fill="currentColor"/><path d="M3 5V3.5a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const TILE_TICK = '<svg class="tile-tick" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 5.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

function tabLevels(tab) {
  const ids = TRACKS.filter(t => t.tab === tab).map(t => t.id);
  return UPGRADES.filter(u => ids.includes(u.track));
}
// Buyable right now: the one rule the tiles, the badges and the Buy button share.
function buyableCount(tab) {
  if (state.satoshiActive) return 0;
  return tabLevels(tab).filter(u => classifyUpgrade(u).status === 'available').length;
}
// B35: open now, affordable or not (the second number on the tab badges).
function openCount(tab) {
  if (state.satoshiActive) return 0;
  return tabLevels(tab).filter(u => { const st = classifyUpgrade(u).status; return st === 'available' || st === 'cant-afford'; }).length;
}
// B35: the badge text and tooltip, shared with the Playwright check. null when nothing is open.
function badgeInfo(afford, open) {
  if (!open) return null;
  return { text: `${afford}/${open}`, title: `${afford} you can afford now, ${open} open` };
}
function tileState(c) {
  if (c.status === 'owned') return 'owned';
  if (c.status === 'available') return 'lit';
  if (c.status === 'cant-afford') return 'open';
  return 'locked';
}
function tileLockText(c) {
  const g = c.u.when;
  if (c.status === 'closed') return 'Closed: big blocks';   // B38: the reason at a glance (full reason in the title attribute)
  if (c.status === 'path-closed') return 'Closed';   // B38: split from the line above
  if (c.status === 'mod-locked') return 'Locked';
  if (g && g.fromMonth !== undefined && state.month < g.fromMonth && !(c.mod && c.mod.unlockedEarly)) return String(yearOfMonth(g.fromMonth));
  if (c.status === 'reqs-locked') return 'Next';
  if (c.status === 'satoshi-locked') return 'Later';
  return 'Locked';
}
function stateWords(c) {
  return { owned: 'Owned', lit: 'Can buy now', open: `Open, need ${Math.ceil(c.cost - state.conviction)} more Conviction`, locked: 'Locked' }[tileState(c)];   // B35: was 'Open, not enough Conviction'
}
function levelTile(c, total, selected) {
  const u = c.u, st = tileState(c);
  const deal = c.mod && c.mod.discount > 0 && c.mod.monthsLeft > 0 && st !== 'owned';
  const dearer = st !== 'owned' && u.tab === 'spread' && state.captureSurchargeMonths > 0;   // B38: Capture at 75%
  const chip = st === 'owned' ? `<span class="tile-owned">${TILE_TICK}</span>`
    : st === 'locked' ? `<span class="tile-when">${TILE_LOCK}${escapeHtml(tileLockText(c))}</span>`
    : `<span class="tile-cost${deal ? ' deal' : ''}"${dearer ? ' title="25% dearer: Capture at 75%"' : ''}>${c.cost}${CV_GLYPH}${dearer ? '<span class="tile-dearer"> +25%</span>' : ''}</span>`;   // B38: surcharge shown on the tile
  // B35: open but not affordable gets its own line, "need N more".
  // On the narrowest tiles (a container query in style.css) it shortens to "need N".
  const need = st === 'open' ? `<span class="tile-need" aria-hidden="true">need ${Math.ceil(c.cost - state.conviction)}<span class="need-more"> more</span></span>` : '';
  const label = `${u.name}. ${u.fork ? 'Fork side' : `Level ${u.level} of ${total}`}. ${stateWords(c)}${st === 'locked' ? ', ' + (c.reasonText || tileLockText(c)) : ''}.${st !== 'owned' ? ` Costs ${c.cost} Conviction${deal ? ', discounted' : ''}.` : ''}`;
  const tip = (st === 'locked' && u.needsLightning && c.reasonText) ? c.reasonText : u.name;   // B38: closed or pre-2017 Lightning tiles carry the full reason as their title
  return `<button class="tile t-${st}${selected ? ' selected' : ''}${deal ? ' t-deal' : ''}" data-upg="${u.id}" data-track="${u.track}" data-fkey="upg-${u.id}" aria-label="${escapeHtml(label)}" aria-pressed="${selected}"${tip !== u.name ? ` title="${escapeHtml(tip)}"` : ''}>${/* B38 */ ''}
      <span class="tile-top"><span class="tile-lvl" aria-hidden="true">${u.fork ? '' : u.level}</span>${st === 'lit' ? '<span class="tile-dot" aria-hidden="true"></span>' : ''}${need}${chip}</span>
      <span class="tile-name" aria-hidden="true" title="${escapeHtml(tip)}">${escapeHtml(u.name)}</span>${/* B38: title was always the name */ ''}
    </button>`;
}
function menuSelected(tab) {
  const levels = tabLevels(tab);
  const cur = _menuSel[tab];
  if (cur && levels.some(u => u.id === cur)) return cur;
  const cs = levels.map(classifyUpgrade);
  const pick = cs.find(c => c.status === 'available') || cs.find(c => c.status === 'cant-afford') || cs.find(c => c.status !== 'owned') || cs[0];
  return pick ? pick.u.id : null;
}
function trackTileRow(track, sel) {
  const levels = UPGRADES.filter(u => u.track === track.id).sort((a, b) => a.level - b.level);
  const owned = levels.filter(u => state.unlocks.has(u.id)).length;
  const cs = levels.map(classifyUpgrade);
  let tiles;
  if (track.fork) {
    tiles = cs.map(c => levelTile(c, 1, c.u.id === sel)).join('<span class="tile-or" aria-hidden="true">or</span>');
  } else {
    tiles = cs.map(c => levelTile(c, levels.length, c.u.id === sel)).join('');
  }
  const meta = track.fork ? (owned ? 'chosen' : 'pick one') : `${owned}/${levels.length}`;
  return `<div class="trk${track.fork ? ' trk-fork' : ''}" role="group" aria-labelledby="trk-${track.id}">
      <span class="trk-name" id="trk-${track.id}">${escapeHtml(track.name)}<span class="trk-meta num">${meta}</span></span>
      <span class="trk-tiles">${tiles}</span>
    </div>`;
}
function buyBlockedLabel(c) {
  const u = c.u, g = u.when;
  if (c.status === 'satoshi-locked') return 'After Satoshi steps away';
  if (c.status === 'path-closed' || c.status === 'closed') return 'Closed';
  if (c.status === 'mod-locked') return `Locked for ${monthsText(c.mod.lockedMonths)}`;
  if (c.status === 'time-locked' && g && g.fromMonth !== undefined && state.month < g.fromMonth) return `Opens ${yearOfMonth(g.fromMonth)}`;
  if (c.status === 'time-locked') return 'Not open yet';
  if (c.status === 'reqs-locked') return 'Needs ' + u.requires.filter(r => !state.unlocks.has(r)).map(upgradeName).join(' and ');
  if (c.status === 'cant-afford') return `Need ${Math.ceil(c.cost - state.conviction)} more`;
  return 'Not available';
}
function menuDetailPanel(id) {
  const u = id && UPGRADES.find(x => x.id === id);
  if (!u) return '<div class="menu-detail" id="menuDetail"><p class="md-desc">Select a level to see what it does.</p></div>';
  const c = classifyUpgrade(u), st = tileState(c);
  const track = TRACKS.find(t => t.id === u.track);
  const lines = [];
  if (c.mod && st !== 'owned') {
    if (c.mod.discount > 0 && c.mod.monthsLeft > 0) lines.push(`${c.mod.discount === 0.5 ? 'Half price' : Math.round(c.mod.discount * 100) + '% off'}: ${c.mod.reason}, ${monthsText(c.mod.monthsLeft)} left`);
    if (c.mod.unlockedEarly && c.status !== 'mod-locked') lines.push(`Unlocked early: ${c.mod.reason}`);
  }
  if (st !== 'owned' && u.tab === 'spread' && state.captureSurchargeMonths > 0) lines.push(`${Math.round(B32_TUNING.CAPTURE.SURCHARGE * 100)}% dearer: Capture at 75%, ${monthsText(state.captureSurchargeMonths)} left`);   // B38: the 75% milestone surcharge
  if (c.reasonText && st !== 'owned') lines.push(c.reasonText);
  if (state.freeLevels.has(u.id)) lines.push('Given free by the network');
  // B34 leftover: a Buy button that cannot buy says why, as its label, and is disabled
  // (aria-disabled, so it keeps keyboard focus after a purchase re-renders the panel; clicks are refused).
  const buy = st === 'owned' ? '<span class="md-owned">Owned</span>'
    : st === 'lit' ? `<button class="md-buy" data-buy="${u.id}" data-fkey="menu-buy">Buy ${c.cost}${CV_GLYPH}<span class="sr-only"> Conviction</span></button>`
    : `<button class="md-buy cant" data-buy="${u.id}" data-fkey="menu-buy" aria-disabled="true">${escapeHtml(buyBlockedLabel(c))}</button>`;
  const baseShown = Math.round(u.cost * B32_TUNING.MENU_COST_SCALE);   // B39: base price after the B39 price scale
  return `<div class="menu-detail" id="menuDetail" aria-live="polite">
      <div class="md-head"><span class="md-name">${escapeHtml(u.name)}</span><span class="md-track">${escapeHtml(track ? track.name : '')}${u.fork ? ', fork' : `, level ${u.level}`}</span></div>
      <p class="md-desc">${escapeHtml(u.desc)}</p>
      <p class="md-impact">${escapeHtml(impactText(u))}</p>
      ${st !== 'owned' ? `<p class="md-price">Price now ${c.cost}${CV_GLYPH}: base ${baseShown}${boughtCount() ? `, +${Math.round((costStepFactor() - 1) * 100)}% after ${boughtCount()} ${boughtCount() === 1 ? 'purchase' : 'purchases'}` : ''}${c.mod && c.mod.discount > 0 && c.mod.monthsLeft > 0 ? ', discounted' : ''}.</p>` : ''}<!-- B41: no movement multiplier text (D7). B39: the base shown includes MENU_COST_SCALE -->
      ${lines.map(l => `<p class="md-reason">${escapeHtml(l)}</p>`).join('')}
      <div class="md-actions">${buy}</div>
    </div>`;
}
function repeatablesRow() {
  const items = ACTIONS.map(a => {
    const cd = state.cooldowns[a.id] || 0;
    const canAfford = state.conviction >= a.cost;
    return actionButton('pleb', a, cd, !state.satoshiActive && cd <= 0 && canAfford, canAfford);
  }).join('');
  return `<div class="menu-instant slim"><span class="slim-label">Instant</span>${items}</div>`;
}
// B35: badges show two numbers, affordable now and open ("2/5"); no badge when nothing is open.
function setBadge(el, name, afford, open) {
  let badge = el.querySelector('.tab-badge');
  if (!badge) { badge = document.createElement('span'); badge.className = 'tab-badge num'; el.appendChild(badge); }
  const info = badgeInfo(afford, open);
  badge.textContent = info ? info.text : '';
  badge.hidden = !info;
  badge.classList.toggle('none-affordable', !!info && afford === 0);
  el.title = info ? info.title : '';
  el.setAttribute('aria-label', `${name}${info ? `, ${info.title}` : ''}`);
}
function syncMenuBadges() {
  let total = 0, totalOpen = 0;
  MENU_TABS.forEach(t => {
    const n = buyableCount(t), o = openCount(t);
    total += n; totalOpen += o;
    const b = document.getElementById('menuTab-' + t);
    if (!b) return;
    setBadge(b, t.charAt(0).toUpperCase() + t.slice(1), n, o);
  });
  const sw = document.querySelector('.switch-btn[data-pane="menu"]');
  if (sw) setBadge(sw, 'Menu', total, totalOpen);
}


// B33: the old tall level cards, per-track detail strips and the touch double-tap are
// replaced by the tile grid and one detail panel (see "the menu at a glance" above).

function driftedBlock() {
  const ids = Object.keys(state.drift.traits);
  let rows = '';
  if (!ids.length) {
    rows = '<p class="drift-empty">Nothing yet. The network has not wandered off. Yet.</p>';
  } else {
    const cost = driftReverseCost();
    rows = '<ul class="drift-list">' + ids.map(id => {
      const t = driftTrait(id), rec = state.drift.traits[id];
      const active = !rec.reversed;
      const statusText = t.kind === 'helpful' ? 'Helpful' : active ? 'Harmful, active' : 'Harmful, reversed';
      const canPay = state.conviction >= cost;
      const btn = (t.kind === 'harmful' && active)
        ? `<button class="drift-reverse" data-drift-reverse="${id}" data-fkey="drift-${id}"${canPay ? '' : ' aria-disabled="true" title="Not enough Conviction"'}>Reverse ${costChip(cost, canPay ? '' : 'cant')}</button>`
        : '';
      return `<li class="drift-item ${t.kind}${active ? '' : ' reversed'}"><span class="drift-text"><span class="drift-name">${escapeHtml(t.title)}</span><span class="drift-status" title="${escapeHtml(statusText + '. ' + driftRowText(t))}">${statusText}. ${escapeHtml(driftRowText(t))}</span></span>${btn}</li>`;   // B40   // B41 audit S10: full text on hover (clamped to two lines on short screens)
    }).join('') + '</ul>';
  }
  return `<div class="drifted"><h3 class="subhead">Drifted</h3>${rows}</div>`;
}

function renderMenu() {
  const body = document.getElementById('menuBody');
  if (!body) return;
  // Status line: the era, and menu items bought (B32: counts purchases only).
  const FUTURE_TIER_LABELS = { cracks: 'Cracks', carnage: 'Carnage', endgame: 'Endgame' };
  const phaseTitle = state.satoshiActive ? 'Satoshi era' :
                     state.month < 60 ? 'The wild years' :
                     state.month < 120 ? 'Building the stack' :
                     state.month < 168 ? 'The big money era' :
                     state.month < PRESENT_MONTH ? 'The reckoning' :
                     FUTURE_TIER_LABELS[futureTier(Math.floor(state.month))];
  document.getElementById('menuStatus').textContent = `${phaseTitle}. Bought ${boughtCount()} of ${buyableTotal()}.`;
  const step = document.getElementById('menuStep');   // B34
  if (step) step.textContent = `Each purchase raises later prices by ${+(B32_TUNING.COST_STEP * 100).toFixed(1)}%.`;
  let html = '';
  if (state.satoshiActive) {
    html += '<p class="menu-locked-msg">Bitcoin is still Satoshi\'s baby. Protocol changes come from him alone. Once he steps away, the network takes over.</p>';
  }
  // B33: one screen per tab. Tile grid, then the detail panel, then (Principles) the slim
  // repeatables and Drifted rows.
  const sel = menuSelected(_menuTab);
  html += '<div class="tile-grid">' + TRACKS.filter(t => t.tab === _menuTab).map(t => trackTileRow(t, sel)).join('') + '</div>';
  html += menuDetailPanel(sel);
  if (_menuTab === 'principles') html += repeatablesRow() + driftedBlock();
  setHtmlKeepFocus(body, 'menu', html);
  syncMenuBadges();
}

// Tabs: the WAI-ARIA tabs pattern (arrow keys, Home and End move between tabs).
function setMenuTab(tab, focus) {
  if (!MENU_TABS.includes(tab)) return;
  _menuTab = tab;
  MENU_TABS.forEach(t => {
    const b = document.getElementById('menuTab-' + t);
    if (!b) return;
    const on = t === tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1');
    if (on && focus && typeof b.focus === 'function') b.focus();
  });
  document.getElementById('menuBody').setAttribute('aria-labelledby', 'menuTab-' + tab);
  if (typeof fitThreatBoard === 'function') setTimeout(fitThreatBoard, 0);   // B39D: each tab needs a different height
  renderMenu();
}
document.querySelectorAll('.menu-tab').forEach(btn => {
  btn.addEventListener('click', () => { setMenuTab(btn.dataset.mtab, false); sound.click(); });
  btn.addEventListener('keydown', e => {
    const i = MENU_TABS.indexOf(_menuTab);
    let next = null;
    if (e.key === 'ArrowRight') next = MENU_TABS[(i + 1) % MENU_TABS.length];
    else if (e.key === 'ArrowLeft') next = MENU_TABS[(i + MENU_TABS.length - 1) % MENU_TABS.length];
    else if (e.key === 'Home') next = MENU_TABS[0];
    else if (e.key === 'End') next = MENU_TABS[MENU_TABS.length - 1];
    if (!next) return;
    e.preventDefault();
    setMenuTab(next, true);
  });
});

// Delegated clicks for the menu: buy a level, use a repeatable, reverse a drift.
// Every rule is re-checked at click time by the shared functions above.
// The detail strip follows hover and keyboard focus (display only).
document.getElementById('menuBody').addEventListener('click', e => {
  if (!e.target.closest) return;
  // B33: a tile selects (click, tap, or Enter on a focused tile); the detail panel's Buy button buys.
  const tile = e.target.closest('[data-upg]');
  if (tile) {
    _menuSel[_menuTab] = tile.dataset.upg;
    sound.click();
    renderMenu();
    if (phoneL()) b50ClearTile(tile.dataset.upg);   // B50: the chosen tile stays clear of the detail panel
    else if (phoneLayout() && window.innerHeight <= 500) { const md = document.querySelector('#menuBody .menu-detail'); if (md && md.scrollIntoView) md.scrollIntoView({ block: 'nearest' }); }   // B44: phones in landscape (B50: was if)
    return;
  }
  const buyBtn = e.target.closest('[data-buy]');
  if (buyBtn) {
    if (state.satoshiActive || buyBtn.getAttribute('aria-disabled') === 'true') { sound.bad(); return; }
    const id = buyBtn.dataset.buy;
    if (buyUpgrade(id)) {
      sound.good();
      // Move the panel on to the next level of the same track, if there is one.
      const u = UPGRADES.find(x => x.id === id);
      const next = u && !u.fork && UPGRADES.find(x => x.track === u.track && x.level === u.level + 1);
      if (next) _menuSel[_menuTab] = next.id;
    } else sound.bad();
    render();
    if (phoneL()) b50ClearTile(_menuSel[_menuTab]);   // B50: the next level's tile in view too
    return;
  }
  if (state.satoshiActive) return;
  const act = e.target.closest('button[data-act="pleb"]');
  if (act) {
    if (!useAction(act.dataset.id)) sound.bad();
    render();
    return;
  }
  const rev = e.target.closest('[data-drift-reverse]');
  if (rev) {
    if (reverseDrift(rev.dataset.driftReverse)) sound.good(); else sound.bad();
    render();
  }
});

// ============================================================
// THE WIRE (headline ticker, B29; headline data in app/ticker.js)
// ============================================================
// One slow pass at a time: each pass the track is refilled with the latest log
// titles and fresh pool lines, enters from the right and leaves to the left, so
// a refill never jumps visibly. With prefers-reduced-motion the wire is a static
// line that changes every 8 seconds. Screen readers get a polite live region
// announcing one headline at most once a minute. Display only.
const WIRE_SPEED_PX_PER_S = 45;
let _wireItems = [];
let _wireStaticIndex = 0;
let _wireAnim = null;
let _wireReduced = false;
let _wireLastAnnounced = '';

function wireBuildItems() {
  if (typeof wireHeadlines !== 'function') return [];
  return wireHeadlines(state, focusBand(), futureTier(Math.floor(state.month)));
}

function wireFill(items) {
  const track = document.getElementById('tickerTrack');
  track.innerHTML = items.map(i => `<span class="wire-item ${i.kind}">${escapeHtml(i.text)}</span>`).join('');
}

function wirePass() {
  const wire = document.getElementById('wire');
  const track = document.getElementById('tickerTrack');
  const win = track.parentElement;
  _wireItems = wireBuildItems();
  wireFill(_wireItems);
  const from = win.clientWidth;
  const to = -track.scrollWidth;
  const duration = ((from - to) / WIRE_SPEED_PX_PER_S) * 1000;
  wire.classList.remove('static');
  _wireAnim = track.animate(
    [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
    { duration, easing: 'linear' }
  );
  _wireAnim.onfinish = () => { if (!_wireReduced) wirePass(); };
}

function wireStaticStep() {
  if (!_wireReduced || (typeof _bd !== 'undefined' && _bd.active)) return;
  if (!_wireItems.length || _wireStaticIndex >= _wireItems.length) {
    _wireItems = wireBuildItems();
    _wireStaticIndex = 0;
  }
  const item = _wireItems[_wireStaticIndex++];
  if (item) wireFill([item]);
}

function wireSetMode(reduced) {
  _wireReduced = reduced;
  const wire = document.getElementById('wire');
  if (_wireAnim) { _wireAnim.onfinish = null; _wireAnim.cancel(); _wireAnim = null; }
  if (reduced) {
    wire.classList.add('static');
    _wireItems = [];
    wireStaticStep();
  } else {
    wirePass();
  }
}

function wireAnnounce() {
  const latest = (state.eventLog[0] && state.eventLog[0].title) || (_wireItems[0] && _wireItems[0].text) || '';
  if (!latest || latest === _wireLastAnnounced) return;
  _wireLastAnnounced = latest;
  document.getElementById('wireLive').textContent = latest;
}

function startWire() {
  if (!HAS_REAL_DOM || typeof wireHeadlines !== 'function') return;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  wireSetMode(mq.matches);
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', e => wireSetMode(e.matches));
  setInterval(wireStaticStep, 8000);
  setInterval(wireAnnounce, 60000);
  watchTopStack();   // B38
}

// B38: the top stack's height (header, Capture bar, wire) varies with the layout, so it is kept
// in the CSS variable --top-stack-h; the toast region sits just below it, clear of the wire.
function watchTopStack() {
  const stack = document.getElementById('topStack');
  if (!stack) return;
  const set = () => document.documentElement.style.setProperty('--top-stack-h', Math.ceil(stack.getBoundingClientRect().height) + 'px');
  set();
  if (typeof ResizeObserver === 'function') new ResizeObserver(set).observe(stack);
  else window.addEventListener('resize', set);
}

// Kept for render(): the wire refills itself each pass, so nothing to do per tick.
function updateTicker() {   // B38: refill the wire as soon as its eligible set changes, not only when a pass ends
  if (!HAS_REAL_DOM || typeof wireNeedsRefill !== 'function' || (!_wireAnim && !_wireReduced)) return;   // B38: only once startWire has run
  if (wireNeedsRefill(state, focusBand(), futureTier(Math.floor(state.month)), _wireItems)) wireSetMode(_wireReduced);   // B38
}

function formatPrice(p) {
  if (!isFinite(p) || p <= 0) p = 0.001;
  if (p < 1) return '$' + p.toFixed(4);
  if (p < 1000) return '$' + p.toFixed(2);
  if (p < 1000000) return '$' + Math.round(p).toLocaleString();
  return '$' + (p / 1000000).toFixed(2) + 'M';
}

// B38: the Capture bar under the header. Reads state.capture (0 to 100) and state.captureOn
// (true once Satoshi has stepped away); before then it shows the "not yet" line. Display only.
function renderCaptureBar() {
  const bar = document.getElementById('captureBar');
  if (!bar) return;
  const on = !!state.captureOn;
  const c = Math.max(0, Math.min(100, Number(state.capture) || 0));
  const pct = Math.floor(c);
  bar.classList.toggle('off', !on);
  bar.classList.toggle('warn', on && c >= 50 && c < 75);
  bar.classList.toggle('bad', on && c >= 75);
  document.getElementById('captureFill').style.width = (on ? c : 0) + '%';
  document.getElementById('captureVal').textContent = pct + '%';
  const meter = document.getElementById('captureMeter');
  meter.setAttribute('aria-valuenow', String(on ? pct : 0));
  meter.setAttribute('aria-valuetext', on ? 'Capture ' + pct + '%' : 'Capture: not yet. Nobody important has noticed.');
}

// Focus gauge markers: the soonest announced Test's repel and pass thresholds.
function renderFocusMarkers() {
  const el = document.getElementById('focusMarkers');
  const next = document.getElementById('focusNext');
  const t = soonestAnnouncedTest();
  if (!t) {
    el.classList.remove('has-markers');
    setHtmlKeepFocus(el, 'markers', '');
    next.textContent = '';
    return;
  }
  const months = Math.max(0, Math.round(state.tests[t.id].resolveAt - state.month));
  // B38: markers are labelled "passes" and "repels" and sit on the gauge's 0 to 100 scale (a
  // threshold above 100 sits at the right end, its label still shows the real number). When the
  // two are close their labels take a row each, so they never overlap.
  const pos = v => Math.max(0, Math.min(100, v));   // B38
  const pP = pos(t.passAt), pR = pos(t.repelAt);    // B38
  const marker = (cls, v, word) => {
    const at = pos(v);   // B38: was the raw value, which could fall off the gauge
    const edge = at <= 15 ? ' edge-left' : at >= 85 ? ' edge-right' : '';   // B38: wider labels (was 6 and 94)
    return `<span class="gauge-marker ${cls}${edge}" style="left:${at}%"><span class="gauge-marker-stem"></span><span class="gauge-marker-label num">${word} ${v}</span></span>`;   // B38: word label
  };
  el.classList.add('has-markers');
  el.classList.toggle('stacked', pR - pP < 40);   // B38
  setHtmlKeepFocus(el, 'markers', marker('pass', t.passAt, 'passes') + marker('repel', t.repelAt, 'repels'));   // B38
  // B38: the contested band, shaded on the gauge between the two markers.
  const band = document.getElementById('focusContested');
  if (band) {
    band.classList.toggle('on', pR > pP);
    band.style.left = pP + '%';
    band.style.width = Math.max(0, pR - pP) + '%';
  }
  // B38: the readout says what the middle band means: a Conviction rally, or the Test passes.
  const conv = Math.floor(state.conviction);
  let line = `Next Test in ${months} ${months === 1 ? 'month' : 'months'}: ${t.boardTitle || t.title}. Repel at ${t.repelAt}. Between ${t.passAt} and ${t.repelAt} it is contested: rally for ${rallyCostOf(t)} Conviction now (you have ${conv}), more the further below ${t.repelAt} you are, or it passes. Below ${t.passAt} it passes. ${testFocusText(t, false)}.`;   // B39D: the current scaled cost
  // B39: the rally cost is rallyCostOf(t) (scaled)
  if (months <= 6 && state.conviction < rallyCostOf(t)) line += " You can't afford the rally yet.";   // B38
  next.textContent = line;
}

// B39: the header's Conviction: rises smoothly towards the real value (spending shows at once), and the rate.
let _convShown = null, _convRaf = null;   // B39
function convRateNum() { const r = convictionIncomePerMonth(); return r >= 10 ? String(Math.round(r)) : r.toFixed(1); }   // B40
function convRateText() { return '(+' + convRateNum() + ' a month)'; }   // B39; B40: the number from convRateNum()
function convRateShort() { return '+' + convRateNum() + '/mo'; }   // B40: the tight-header form
function syncConvictionDisplay() {   // B39
  const el = document.getElementById('hConviction');   // B39
  const rateEl = document.getElementById('hConvRate');   // B39
  if (rateEl) {   // B39; B40: both forms are kept, the stylesheet shows the long one only where it fits
    const lg = rateEl.querySelector('.rate-long'), sh = rateEl.querySelector('.rate-short');   // B40
    if (lg && sh) { const t = convRateText(), u = convRateShort(); if (lg.textContent !== t) lg.textContent = t; if (sh.textContent !== u) sh.textContent = u; }   // B40
    else { const t = convRateText(); if (rateEl.textContent !== t) rateEl.textContent = t; }   // B39 (B40)
  }   // B40
  const target = state.conviction;   // B39
  const snap = !HAS_REAL_DOM || _convShown === null || target < _convShown || target - _convShown > 60 || reducedMotion() || typeof requestAnimationFrame !== 'function';   // B39
  if (snap) { _convShown = target; el.textContent = Math.floor(target); return; }   // B39
  if (_convRaf) return;   // B39: a rise is already being shown
  const step = () => {   // B39
    const goal = state.conviction;   // B39
    _convShown += Math.max(0.02, (goal - _convShown) * 0.12);   // B39: eases in over about half a second
    if (_convShown >= goal) _convShown = goal;   // B39
    el.textContent = Math.floor(_convShown);   // B39
    _convRaf = _convShown < goal ? requestAnimationFrame(step) : null;   // B39
  };   // B39
  _convRaf = requestAnimationFrame(step);   // B39
}   // B39
function render() {
  if (_bd.active) return;   // B17: the broken interface stays broken behind the end card until Restart
  updateTicker();
  syncDispatchChoices();    // B35: an open dispatch's costs follow what the menu has spent
  syncMenuBack();           // B35: "Back to the story" shows only while a dispatch is open
  syncConvictionDisplay();   // B39: the value ticks up smoothly, with the monthly rate beside it
  // Defensive price display: never show NaN. B38: before October 2009 there is no market.
  const displayPrice = (isFinite(state.price) && state.price > 0) ? state.price : 0.001;
  document.getElementById('hPrice').textContent = (state.month < 9 || !(state.price > 0)) ? 'No market yet' : formatPrice(displayPrice);   // B38: "$1.06M" from $1M
  document.getElementById('hBlock').textContent = Math.floor(state.block).toLocaleString();
  document.getElementById('hDate').textContent = formatDate(Math.floor(state.month));

  document.getElementById('adoptionVal').textContent = state.adoption.toFixed(1) + '%';
  document.getElementById('adoptionFill').style.width = state.adoption + '%';
  document.getElementById('adoptionMeter').setAttribute('aria-valuenow', state.adoption.toFixed(1));
  document.getElementById('adoptionNote').textContent = adoptionMessage();

  document.getElementById('focusVal').textContent = Math.floor(state.focus);
  document.getElementById('focusFill').style.width = state.focus + '%';
  document.getElementById('focusMeter').setAttribute('aria-valuenow', Math.floor(state.focus));
  document.getElementById('focusNote').textContent = focusMessage();
  renderFocusMarkers();

  document.getElementById('vFud').textContent = Math.floor(state.fud);
  renderCaptureBar();   // B38: the Capture bar replaces the Heat meter
  if (typeof window !== 'undefined' && window.mapStreaks) window.mapStreaks.wake();   // B38: map streaks (mapstreaks.js; absent in the simulator)
  document.getElementById('vNations').textContent = Math.floor(state.nations);
  renderBlocksizeVital();   // B38: permanent Vital signs line after a big-block win

  // Satoshi panel
  const satPanel = document.getElementById('satoshiPanel');
  if (state.satoshiActive) {
    satPanel.classList.remove('gone');
    document.getElementById('satoshiTitle').textContent = 'Satoshi (active)';
    document.getElementById('satoshiRisks').style.display = 'flex';
    const exEl = document.getElementById('exposureVal');   // B38: one meter (was doxx and critique)
    const ex = Math.floor(state.exposure || 0);   // B38
    exEl.textContent = ex + '%';   // B38
    exEl.classList.toggle('danger', ex >= 70);   // B38
    const exFill = document.getElementById('exposureFill');   // B38
    if (exFill) exFill.style.width = ex + '%';   // B38
    document.getElementById('satoshiMsg').textContent = exposureWarning(ex);   // B38
    const eta = document.getElementById('exposureEta');   // B38
    if (eta) eta.textContent = ex > 20 ? `At this pace you are unmasked in about ${exposureMonthsLeft()} months.` : '';   // B38
  } else {
    satPanel.classList.add('gone');
    document.getElementById('satoshiTitle').textContent = state.satoshiUnmasked ? 'Satoshi (unmasked)' : 'Satoshi (gone)';
    document.getElementById('satoshiRisks').style.display = 'none';
    document.getElementById('satoshiMsg').textContent = state.satoshiUnmasked
      ? 'Your identity was published. The narrative damage lingers.'
      : 'Bitcoin is properly leaderless. The pseudonym is dark forever.';
    const etaGone = document.getElementById('exposureEta');   // B40 audit finding 5: the unmasking estimate stayed on screen after step-away
    if (etaGone && (etaGone.textContent || !state._railTopDone)) {   // B40: runs once, the first render after Satoshi has gone
      etaGone.textContent = ''; state._railTopDone = true;   // B40
      // B40 audit finding 4: Step away sits at the foot of the left rail, so the rail was left scrolled down and hid Adoption
      if (HAS_REAL_DOM && window.innerWidth >= 900) { let el = document.getElementById('vitalsTitle'); while (el) { if (el.scrollTop > 0) el.scrollTop = 0; el = el.parentElement; } }   // B40
    }   // B40
  }

  renderActions();
  renderThreatBoard();
  renderMenu();
  fitThreatBoard();   // B39D: after the menu, whose height it measures
  renderMap();
  b50Sync();   // B50: the phone-landscape extras (the right column's buttons, the Threats count, the region card)
}

// ============================================================
// TESTS ENGINE (data in app/tests.js; see Master Reference section 8)
// ============================================================
// Effective Focus at resolution: state.focus plus an optional small bonus
// from a named resistance stat on state.
function testEffectiveFocus(t) {
  return testFocusParts(t).total;
}
// The parts of a Test's effective Focus (polish 2026-11-18): the threat board and the
// Next Test line show these, and resolution judges their total, so the two always agree.
function testFocusParts(t) {
  const bonus = t.focusBonusKey ? (state[t.focusBonusKey] || 0) * 20 : 0;
  // Optional per-Test bonus function (e.g. Test 6: +5 if the 2026 freeze idea was opposed)
  const extra = typeof t.bonus === 'function' ? (t.bonus(state) || 0) : 0;
  const defences = defenceBonus(t);
  return { focus: state.focus, defences, other: bonus + extra, total: state.focus + bonus + extra + defences };
}
// "Your Focus 98 + Defences 8 = 106", or plain "Your Focus 98" with no bonus. Whole numbers:
// the shown parts are floored Focus and the Defence bonus; any other preparation bonus is the
// rest of the floored total, so the parts always add up to the total shown.
function testFocusText(t, html) {
  const p = testFocusParts(t);
  const f = Math.floor(p.focus), total = Math.floor(p.total);
  const d = Math.round(p.defences), o = total - f - d;
  const b = v => html ? '<b>' + v + '</b>' : String(v);
  let text = 'Your Focus ' + b(f);
  if (d > 0) text += ' + Defences ' + b(d);
  // B41 audit S6: was "Preparation", never explained. It is the resistance earlier choices built for this Test (custody, mining, spam or capture resistance, and any Test bonus).
  if (o > 0) text += (html ? ' + <span class="prep-part" title="Resistance your earlier choices built against this Test">Earlier choices ' + b(o) + '</span>' : ' + Earlier choices ' + o);   // B41
  else if (o < 0) text += (html ? ' - <span class="prep-part" title="What your earlier choices cost you against this Test">Earlier choices ' + b(-o) + '</span>' : ' - Earlier choices ' + (-o));   // B45: a Test bonus can now be negative (pq-waited)
  if (total !== f) text += ' = ' + (html ? '<b class="threat-band ' + ({ repel: 'good', contest: 'neutral', pass: 'bad' }[testBand(t, p.total)]) + '">' + total + '</b>' : total);
  else if (html) text = 'Your Focus <b class="threat-band ' + ({ repel: 'good', contest: 'neutral', pass: 'bad' }[testBand(t, p.total)]) + '">' + f + '</b>';
  return text;
}

// B32 Defences: every owned level of a track whose helps list names this Test
// adds B32_TUNING.DEFENCE_BONUS_PER_LEVEL to its effective Focus.
function defenceTracksFor(t) {
  return (typeof TRACKS === 'undefined') ? [] : TRACKS.filter(tr => tr.helps && tr.helps.includes(t.id));
}
function defenceBonus(t) {
  return defenceTracksFor(t).reduce((s, tr) => s + B32_TUNING.DEFENCE_BONUS_PER_LEVEL * trackLevelsOwned(tr.id), 0);
}

// Outcome bodies may be strings or functions of state (for flag-dependent text).
function testText(x) {
  return typeof x === 'function' ? x(state) : (x || '');
}

// Which band the given Focus falls in for this Test: 'repel' | 'contest' | 'pass'.
function testBand(t, focus) {
  if (focus >= t.repelAt) return 'repel';
  if (focus < t.passAt) return 'pass';
  return 'contest';
}

// True while a passed Test's ongoing drift has been switched off by its
// group's restored flag (e.g. 'cap-restored' for the 21M chain).
function testPassDriftSuppressed(t) {
  const g = t.group && TEST_GROUPS[t.group];
  return !!(g && g.restoredFlag && state.flags.has(g.restoredFlag));
}

// Ongoing per-tick effects of resolved Tests, returned for tick() to fold
// into driftFocus / driftAdoption.
function testOngoingDrift(dt) {
  let focus = 0.015 * (state.testMomentum || 0) * dt;
  let adoption = 0;
  if (typeof TESTS === 'undefined') return { focus, adoption };
  TESTS.forEach(t => {
    const entry = state.tests[t.id];
    if (!entry) return;
    if (entry.status === 'repelled' && t.driftOnRepel && state.flags.has(`test-${t.id}-repelled`)) {
      focus += (t.driftOnRepel.focus || 0) * dt;
      adoption += (t.driftOnRepel.adoption || 0) * dt;
    } else if (entry.status === 'passed' && t.driftOnPass && state.flags.has(`test-${t.id}-passed`) && !testPassDriftSuppressed(t)) {
      focus += (t.driftOnPass.focus || 0) * dt;
      adoption += (t.driftOnPass.adoption || 0) * dt;
    }
  });
  return { focus, adoption };
}

function testRepel(t, rallied) {
  const entry = state.tests[t.id];
  t.repelled.effect();
  entry.status = 'repelled';
  entry.rallied = !!rallied;
  state.flags.add(`test-${t.id}-repelled`);
  if (rallied) state.flags.add(`test-${t.id}-rallied`);
  state.testMomentum += rallied ? 0.5 : 1;
  addCapture(B32_TUNING.CAPTURE.TEST_REPELLED * (rallied ? B32_TUNING.CAPTURE.RALLIED_SHARE : 1));   // B38: a repelled Test knocks Capture back
  sound.good();
}

// B37 (3a): Focus after a failed Test's loss, softened below B32_TUNING.TEST_LOSS_SOFT_BELOW (L). Raw loss
// is converted to a depth below L; Focus at depth d is L x exp(-d / L), so it approaches 0 but never reaches it.
function softTestFocus(before, after, line) {
  const L = line === undefined ? B32_TUNING.TEST_LOSS_SOFT_BELOW : line;   // B37: also used for choices (CHOICE_LOSS_SOFT_BELOW)
  if (!(L > 0) || after >= before || after >= L || before <= 0) return after;
  const depth0 = before >= L ? -(before - L) : -L * Math.log(before / L);   // negative: above the line
  const depth = depth0 + (before - after);
  return depth <= 0 ? L - depth : L * Math.exp(-depth / L);
}
// B40: what a passed Test costs the run beyond its own effect (B32_TUNING.CAPTURE, coordinator ruling: losing must hurt).
function testPassedGroupMult(t) { const G = B32_TUNING.CAPTURE.TEST_PASSED_GROUP || {}; return G[t.group] !== undefined ? G[t.group] : 1; }   // B40
function passedTestsCount(groups) {   // B40: passed Tests, optionally only those in the listed groups
  return TESTS.filter(t => state.tests[t.id] && state.tests[t.id].status === 'passed' && (!groups || groups.includes(t.group))).length;   // B40
}   // B40
function passedTestIncomeMult() { const C = B32_TUNING.CAPTURE; return Math.max(C.INCOME_CUT_FLOOR || 0, 1 - (C.INCOME_CUT_PER_PASSED || 0) * passedTestsCount()); }   // B40
function testPass(t) {
  const entry = state.tests[t.id];
  const focusBefore = state.focus;
  t.passed.effect();
  state.focus = softTestFocus(focusBefore, state.focus);   // B37 (3a)
  _testLossSoftened = true;   // B37: the dispatch's choice hook must not soften this loss a second time
  entry.status = 'passed';
  entry.rallied = false;
  state.flags.add(`test-${t.id}-passed`);
  state.testMomentum -= 1;
  addCapture(B32_TUNING.CAPTURE.TEST_PASSED * testPassedGroupMult(t) * captureJumpScale());   // B38: a passed Test jumps Capture; B40: x its group's weight
  sound.bad();
}

// B39: Tests are announced and resolved by dispatch. A repel or pass is applied the moment the Test resolves (it
// B39: used to wait for the Continue click, so a dispatch that never got its click left the Test hanging), then its
// B39: result dispatch opens through modal(), which queues it behind any open dispatch, so no result is ever dropped.
let _testResultThisTick = false;   // B39: tick() holds checkEndings() back for one tick so the result is seen first
function announceDueTests() {   // B39: step 1 of runTests (also run straight after a result, for follow-ups)
  const fresh = [];   // B39
  TESTS.forEach(t => {   // B39
    if (state.tests[t.id]) return;   // B39
    if (state.satoshiActive) return;   // B39
    if (state.month < t.earliest - t.warnMonths) return;   // B39
    if (!t.requires(state)) return;   // B39
    const g = t.group && TEST_GROUPS[t.group];   // B39
    if (g && g.restoredFlag && state.flags.has(g.restoredFlag)) return;   // B39
    state.tests[t.id] = {   // B39
      status: 'announced',   // B39
      announcedAt: state.month,   // B39
      resolveAt: Math.max(state.month + t.warnMonths, t.earliest),   // B39
      rallied: false,   // B39
      dispatched: false   // B39: true once its "Test announced" dispatch has opened
    };   // B39
    log('neutral', t.announce.title, t.announce.body);   // B39
    fresh.push(t);   // B39
  });   // B39
  return fresh;   // B39
}   // B39
// B39: the Defence names that help against a Test, owned or not ("Cap culture and Key ownership").
function testHelpsNames(t) {   // B39
  const names = defenceTracksFor(t).map(tr => tr.name);   // B39
  return names.length ? names.slice(0, -1).join(', ') + (names.length > 1 ? ' and ' : '') + names[names.length - 1] : 'no Defence, only Focus';   // B39
}   // B39
// B42 audit S5: the rally sentence for a Test announcement, by where effective Focus F stands now: at or above the repel
// B42: line R (no rally needed yet), below the pass line P (no rally offered yet), or contested (the cost now, and the most).
function testRallySentence(t, R, P, C, F) {   // B42
  const most = Math.round(2 * rallyBaseCostOf(t)), least = Math.round(rallyBaseCostOf(t));   // B42
  if (F >= R) return `Your Focus for this Test is ${F}, at or above the repel line, so as things stand it is repelled; if it slips into the contested band, a rally costs from about ${least} just under ${R} to about ${most} just above ${P}.`;   // B42
  if (F < P) return `Your Focus for this Test is ${F}, below the pass line, so as things stand it passes with no rally offered; lift it to ${P} or more and a rally costs about ${most} there, less the closer you get to ${R}.`;   // B42
  if (C >= most - 1) return `The rally costs ${C} Conviction at your Focus now (${F}), close to the most it can cost; it gets cheaper the closer you get to ${R}.`;   // B42
  return `The rally costs ${C} Conviction at your Focus now (${F}), and more the further below ${R} you are: up to about ${most} just above ${P}.`;   // B42: the B39D wording, when contested
}   // B42
// B39: the "Test announced" dispatch (Part 2, item 7).
function testAnnouncedDispatch(t) {   // B39
  const e = state.tests[t.id];   // B39
  e.dispatched = true;   // B39
  const n = Math.max(1, Math.round(e.resolveAt - state.month));   // B39
  const R = t.repelAt, P = t.passAt, C = rallyCostOf(t), F = Math.floor(testEffectiveFocus(t));   // B39D: the current scaled cost and the effective Focus it is judged on
  const body = t.announce.body   // B39
    + `<p>It is decided in ${longDate(e.resolveAt)}, ${n} ${n === 1 ? 'month' : 'months'} from now. Repel at ${R} Focus. Between ${P} and ${R} it is contested: rally or it passes. ${testRallySentence(t, R, P, C, F)} Below ${P} it passes.</p>`   // B39D; B42 audit S5: the rally sentence follows your Focus now
    + `<p>Helps: ${escapeHtml(testHelpsNames(t))}.</p>`   // B39 (B40)
    + testPassStakesLine(t);   // B40: what losing it costs
  modal({   // B39
    cat: 'Test announced',   // B39
    icon: pixelIcons.bitcoin,   // B39
    illustration: { testId: t.id },   // B39
    title: t.title,   // B39
    body,   // B39
    testAnnounce: t.id,   // B39: marks the dispatch for the checks (display only)
    actions: [{ text: 'Prepare', cost: 0, effect: () => { _openDefencesAfterClose = true; } }]   // B39: closes, then the menu opens on Defences; B41: means   // B42: lone button, no line
  });   // B39
}   // B39
// B40: the lasting cost of losing a Test, in one line for its announcement (the numbers come from B32_TUNING.CAPTURE).
function testPassStakesLine(t) {   // B40
  const C = B32_TUNING.CAPTURE, bits = [];   // B40
  if (state.captureOn) bits.push(`Capture jumps about ${Math.round(C.TEST_PASSED * testPassedGroupMult(t) * captureJumpScale())}% (Defences make the jump smaller)`);   // B40
  if (C.PASSED_FILL > 0 && (C.PASSED_FILL_GROUPS || []).includes(t.group)) bits.push('Capture fills faster every month after');   // B40
  if (C.INCOME_CUT_PER_PASSED > 0) bits.push(`your Conviction income falls ${Math.round(C.INCOME_CUT_PER_PASSED * 100)}% for the rest of the run`);   // B40
  return bits.length ? `<p class="test-stakes">If it passes: ${bits.join('; ')}.</p>` : '';   // B40
}   // B40
let _openDefencesAfterClose = false;   // B39: set by "Prepare"; closeDispatch() opens the Defences tab
function openDefencesTab() {   // B39
  if (!HAS_REAL_DOM) return;   // B39
  if (phoneL()) setPane('menu');   // B50: phones in landscape open the menu panel
  else if (window.innerWidth < 900) { const sw = document.querySelector('.switch-btn[data-pane="menu"]'); if (sw) sw.click(); }   // B39: phones and tablets show the menu pane   // B50: else
  setMenuTab('defences', true);   // B39
}   // B39
// B39: what a resolution changed, as the last paragraph of its result dispatch.
function testChangeLine(before, followUps) {   // B39
  const bits = [];   // B39
  const f0 = Math.floor(before.focus), f1 = Math.floor(state.focus);   // B39
  bits.push(f1 === f0 ? `Focus stays at ${f1}.` : `Focus ${f0} to ${f1}.`);   // B39
  const c0 = Math.round(before.capture), c1 = Math.round(state.capture || 0);   // B39
  if (state.captureOn) bits.push(c1 === c0 ? `Capture stays at ${c1}%.` : `Capture ${c0}% to ${c1}%.`);   // B39
  const paid = before.rallyCost || 0;   // B41 audit S11: the rally's cost is reported as shown on its button, not netted with the result
  const cv = Math.round(state.conviction - before.conviction + paid);   // B39; B41: + paid
  if (paid) bits.push(`Rally paid: ${paid} Conviction.`);   // B41
  if (cv !== 0) bits.push(`Conviction ${cv > 0 ? '+' : ''}${cv}${paid ? ' from the result' : ''}.`);   // B39; B41
  // B40: what a passed Test costs from now on, said in the result (the lasting costs are otherwise invisible)
  const fillN0 = before.fillN || 0, fillN1 = passedTestsCount(B32_TUNING.CAPTURE.PASSED_FILL_GROUPS);   // B40
  if (state.captureOn && B32_TUNING.CAPTURE.PASSED_FILL > 0 && fillN1 > fillN0) bits.push(`Capture now fills faster every month (${fillN1} passed ${fillN1 === 1 ? 'Test' : 'Tests'} feeding it).`);   // B40
  const im0 = before.incomeMult === undefined ? 1 : before.incomeMult, im1 = passedTestIncomeMult();   // B40
  if (im1 < im0 - 1e-9) bits.push(`Conviction income ${Math.round((1 - im1) * 100)}% lower for the rest of the run.`);   // B40
  followUps.forEach(x => bits.push(`New Test announced: ${escapeHtml(x.title)}.`));   // B39
  return `<p class="test-result-changes">${bits.join(' ')}</p>`;   // B39
}   // B39
function testSnapshot() { return { focus: state.focus, capture: state.capture || 0, conviction: state.conviction, fillN: passedTestsCount(B32_TUNING.CAPTURE.PASSED_FILL_GROUPS), incomeMult: passedTestIncomeMult() }; }   // B39; B40: fillN and incomeMult
// B39: apply a resolution now and open its result dispatch. kind: 'repelled' | 'rallied' | 'passed'.
function resolveTestNow(t, kind, before) {   // B39
  if (!state.tests[t.id] || state.tests[t.id].status !== 'announced') return;   // B39D: a Test resolves once (its effects and log lines run once)
  const b = before || testSnapshot();   // B39
  if (kind === 'passed') testPass(t); else testRepel(t, kind === 'rallied');   // B39
  const followUps = announceDueTests();   // B39: a passed Test can unlock its follow-up at once
  followUps.forEach(x => { state.tests[x.id].dispatched = true; });   // B39: the result names them; no second dispatch
  const out = kind === 'passed' ? t.passed : t.repelled;   // B39
  const first = { repelled: 'Result: repelled.', rallied: 'Result: rallied and repelled.', passed: 'Result: passed.' }[kind];   // B39
  modal({   // B39
    cat: kind === 'passed' ? '⚠ Threat passed // ' + t.title : '◇ Test repelled // ' + t.title,   // B39
    icon: kind === 'passed' ? undefined : pixelIcons.bitcoin,   // B39
    bad: kind === 'passed',   // B39
    tone: kind === 'passed' ? undefined : 'good',   // B39
    illustration: { testId: t.id },   // B39
    title: out.title,   // B39
    body: `<p class="test-result-line"><b>${first}</b></p>` + testText(out.body) + (out.quote || '') + testChangeLine(b, followUps),   // B39
    testResult: kind,   // B39: marks the dispatch for the checks (display only)
    actions: [{ text: 'Continue', cost: 0, effect: () => {} }]   // B39: the outcome is already applied; B41: means   // B42: lone button, no line
  });   // B39
  _testResultThisTick = true;   // B39
}   // B39

// Announce any Test whose window has opened, then resolve at most one Test.
// Returns true if a Test modal was opened this tick.
function runTests() {
  if (typeof TESTS === 'undefined') return false;
  announceDueTests();   // B39: 1. Announce (moved into announceDueTests)

  // 2. Resolve the first announced Test whose time has come
  const t = TESTS.find(x => {
    const e = state.tests[x.id];
    return e && e.status === 'announced' && state.month >= e.resolveAt;
  });
  if (!t) {   // B39: no resolution this tick, so the slot can carry one "Test announced" dispatch
    const due = TESTS.find(x => { const e = state.tests[x.id]; return e && e.status === 'announced' && !e.dispatched; });   // B39
    if (!due || modalOpenNow()) return false;   // B39
    testAnnouncedDispatch(due);   // B39
    return true;   // B39
  }   // B39
  state.tests[t.id].dispatched = true;   // B39: resolving now, so no announcement is still owed

  const band = testBand(t, testEffectiveFocus(t));
  if (band === 'repel') {
    resolveTestNow(t, 'repelled');   // B39: applied now, then the result dispatch
  } else if (band === 'pass') {
    beginModalChoice();   // B39: the same choice hooks the Continue click used to run (costliest choice)
    resolveTestNow(t, 'passed');   // B39
    noteModalChoice({ text: t.title + ' passed', cost: 0 });   // B39
  } else {
    const effNow = testEffectiveFocus(t);   // B39D
    const rc = rallyCostOf(t, effNow);   // B39D: fixed when the Test is decided, so a purchase while it is open cannot change it
    modal({
      cat: '⚠ Threat contested // ' + t.title,
      illustration: { testId: t.id },
      title: t.contested.title,
      body: testText(t.contested.body) + `<p class="test-rally-cost">Your Focus for this Test is ${Math.floor(effNow)}: ${t.repelAt - Math.floor(effNow)} below the repel line of ${t.repelAt}. The rally costs <b>${rc}</b> Conviction (${Math.round(rallyBaseCostOf(t))} just under the line, about ${Math.round(2 * rallyBaseCostOf(t))} at the pass line of ${t.passAt}).</p>`,   // B39D: the scaled cost, explained
      actions: [
        // B39D: the rally cost is the scaled rc above
        { text: t.contested.rallyText, means: t.contested.rallyMeans, cost: rc, isRally: true, effect: () => {   // B38B: isRally marks the rally for the simulator; B41: means
          const before = Object.assign(testSnapshot(), { rallyCost: rc });   // B39: before the rally is paid; B41 audit S11: the result names the rally cost on its own
          state.conviction -= rc;   // B39D: the cost shown
          resolveTestNow(t, 'rallied', before);   // B39: the result dispatch queues behind this one
        }},
        { text: t.contested.standAsideText, means: t.contested.standAsideMeans, cost: 0, effect: () => resolveTestNow(t, 'passed') }   // B39: result dispatch; B41: means
      ]
    });
  }
  return true;
}

// Threat board: every announced, unresolved Test, its countdown and thresholds,
// with the player's current (effective) Focus coloured by the band it sits in.
function announcedTests() {
  return (typeof TESTS === 'undefined') ? [] :
    TESTS.filter(t => state.tests[t.id] && state.tests[t.id].status === 'announced')
      // soonest to resolve first
      .sort((a, b) => state.tests[a.id].resolveAt - state.tests[b.id].resolveAt);
}
function soonestAnnouncedTest() {
  return announcedTests()[0] || null;
}

// "Helps: Cap culture" under each announced Test: the Defence tracks that add to its effective Focus.
function threatHelpsLine(t) {
  const tracks = defenceTracksFor(t);
  if (!tracks.length) return '';
  const bits = tracks.map(tr => {
    const n = trackLevelsOwned(tr.id);
    return escapeHtml(tr.name) + (n ? ` <span class="num">(you own ${n}: +${Math.round(n * B32_TUNING.DEFENCE_BONUS_PER_LEVEL)})</span>` : '');   // B42: rounded (the bonus may be fractional)
  });
  return `<span class="threat-helps">Helps: ${bits.join(', ')}</span>`;   // B39D: a span, on the Focus sum's row
}

// B39: the threat board is always expanded: every announced Test shows its full rows, with no collapse control
// B39: (the B33 details/summary toggle and its _threatOpen memory are gone).
function renderThreatBoard() {
  const el = document.getElementById('threatBoard');
  if (!el) return;
  const announced = announcedTests();
  if (announced.length === 0) {
    setHtmlKeepFocus(el, 'threats', '<p class="threat-empty">No threats on the horizon. Enjoy it while it lasts.</p>');
    return;
  }
  setHtmlKeepFocus(el, 'threats', announced.map(t => {
    const entry = state.tests[t.id];
    const months = Math.max(0, Math.round(entry.resolveAt - state.month));
    const eff = testEffectiveFocus(t);
    const band = testBand(t, eff);
    const bandWord = { repel: 'Repel', contest: 'Contested', pass: 'Passes' }[band];
    const bandClass = { repel: 'good', contest: 'neutral', pass: 'bad' }[band];
    const rc = rallyCostOf(t);   // B39: the scaled rally cost
    const short = months <= 6 && state.conviction < rc ? ` <span class="threat-band bad">You have ${Math.floor(state.conviction)}: not enough yet.</span>` : '';   // B39D: shorter, on the same row
    return `
      <div class="threat-item open" data-test-id="${t.id}">
        <div class="threat-row">
          <span class="threat-title">${t.boardTitle || t.title}</span>
          <span class="threat-band-chip ${bandClass}">${bandWord} ${Math.floor(eff)}</span>
          <span class="threat-months num">${months} mo</span>
        </div>
        <div class="threat-thresholds num"><span>Repel <b>${t.repelAt}+</b></span><span>Contested <b>${t.passAt} to ${t.repelAt - 1}</b></span><span>Passes <b>&lt;${t.passAt}</b></span><span class="threat-rally">Rally now <b>${rc}</b></span>${short}</div>
        <div class="threat-focusrow num"><span class="threat-focus">${testFocusText(t, true)}</span>${threatHelpsLine(t)}</div>
      </div>`;   // B39: a plain block (was a details element that opened on demand)
  }).join(''));
}   // B39
// B39D: on desktop the always-expanded board can push the menu below the fold. When the menu body would scroll, the
// B39D: board gets a maximum height with its own scroll, never less than the soonest Test's full block (its title, lines,
// B39D: rally, Focus sum and Helps stay visible). Phones and tablets stack the panes, so nothing is capped there.
function fitThreatBoard() {   // B39D
  if (!HAS_REAL_DOM) return;   // B39D
  const panel = document.getElementById('threatPanel'), body = document.getElementById('menuBody');   // B39D
  if (!panel || !body) return;   // B39D
  if (panel.style.maxHeight) panel.style.maxHeight = '';   // B39D: measure uncapped
  if (window.innerWidth < 900) return;   // B39D
  if (phoneL()) return;   // B50: the threat panel scrolls on its own
  const first = panel.querySelector('.threat-item');   // B39D
  const over = body.scrollHeight - body.clientHeight;   // B39D
  if (!first || over <= 0) return;   // B39D
  const pad = parseFloat(getComputedStyle(panel).paddingBottom) || 0;   // B39D
  const firstBlock = Math.ceil(first.getBoundingClientRect().bottom - panel.getBoundingClientRect().top + pad);   // B39D
  panel.style.maxHeight = Math.max(firstBlock, panel.offsetHeight - over) + 'px';   // B39D
}   // B39D

// ============================================================
// CAPTURED GROWTH (balance rule, decided 2026-11-17)
// ============================================================
// Capture choices push adoption up even as Focus falls, so a compromised run can
// win adoption while losing its principles (the route to PYRRHIC VICTORY). Each
// active source below adds COMPROMISE_GROWTH_PER_SOURCE adoption points a month,
// applied in tick() without the Focus growth drag, and costs COMPROMISE_FOCUS_COST_PER_SOURCE
// Focus a month. To add a capture choice, add one line here.
const COMPROMISE_SOURCES = [ // B38: renamed from CAPTURE
  { id: 'etf-embrace',    active: s => s.flags.has('etf-embraced') || s.flags.has('etfs-embraced') || s.unlocks.has('embrace-etfs') },
  { id: 'custodial-ln',   active: s => s.flags.has('custodial-ln-bet') || s.unlocks.has('custodial-ln') },
  { id: 'treasury-mania', active: s => s.flags.has('treasury-mania-cheered') },
  { id: 'nation-state',   active: s => s.flags.has('nation-state-bet') || s.unlocks.has('nation-state-game') },
  // Two further capture-shaped choices, added with the simulator on 2026-11-17 ("and similar"):
  // welcoming Rackblock's pivot without warning about capture (2023), and letting the
  // custodial mortgages rehypothecate the collateral (2028).
  { id: 'rackblock-welcomed', active: s => s.flags.has('funk-flipped') && !s.flags.has('corporate-capture-warned') },
  { id: 'mortgage-rehypothecation', active: s => s.flags.has('mortgage-rehypothecation') },
  // Every passed Test in the 21m, property and capture groups (app/tests.js)
  { id: 'test-cap-security-budget',       active: s => s.flags.has('test-cap-security-budget-passed') },
  { id: 'test-cap-tail-emission',         active: s => s.flags.has('test-cap-tail-emission-passed') },
  { id: 'test-cap-monetary-committee',    active: s => s.flags.has('test-cap-monetary-committee-passed') },
  { id: 'test-cap-heritage-limit',        active: s => s.flags.has('test-cap-heritage-limit-passed') },
  { id: 'test-quantum-freeze',            active: s => s.flags.has('test-quantum-freeze-passed') },
  { id: 'test-satoshi-coins-move',        active: s => s.flags.has('test-satoshi-coins-move-passed') },
  { id: 'test-licensed-nodes',            active: s => s.flags.has('test-licensed-nodes-passed') },
  { id: 'test-custodian-chain-choice',    active: s => s.flags.has('test-custodian-chain-choice-passed') },
  { id: 'test-cbdc-bridge',               active: s => s.flags.has('test-cbdc-bridge-passed') },
  // B34: custodial apps make it easy, and easy is how it starts. Mobile wallets 1 and Remittance 1
  // are capture sources while owned, until their level 2 (Offline and SMS payments, Family-to-family networks).
  // Mild: each counts as B32_TUNING.MILD_COMPROMISE_WEIGHT of a source (tuned: a full source cost skilled runs the Focus-97 win).
  { id: 'custodial-mobile', weight: () => B32_TUNING.MILD_COMPROMISE_WEIGHT, active: s => s.unlocks.has('mobile-revolution') && !s.unlocks.has('mobile-offline') }, // B38: renamed from CAPTURE
  { id: 'custodial-remit',  weight: () => B32_TUNING.MILD_COMPROMISE_WEIGHT, active: s => s.unlocks.has('remit-corridors') && !s.unlocks.has('remit-family') }, // B38: renamed from CAPTURE
  // B32: harmful drift traits that hand control to someone else, while not reversed.
  { id: 'drift-custodial-app',            active: s => driftActive('drift-custodial-app', s) },
  { id: 'drift-influencer-wallets',       active: s => driftActive('drift-influencer-wallets', s) }
];
// Adoption points per month per active source (tuned with the simulator on 2026-11-17).
const COMPROMISE_GROWTH_PER_SOURCE = 0.5; // B38: renamed from CAPTURE
// Focus points lost per month per active source (tuned with the simulator on 2026-11-17).
const COMPROMISE_FOCUS_COST_PER_SOURCE = 0.45; // B38: renamed from CAPTURE
// Captured growth applies from month 214 onwards (tuned with the simulator on 2026-11-17).
const COMPROMISE_GROWTH_FROM_MONTH = 215; // B38: renamed from CAPTURE   // B45: was 214, follows the present day to December 2026

// Number of capture sources active right now.
// B38B: the Capture bar's monthly fill counts compromise sources except passed Tests (which keep their one-off jump).
function captureFillSources() {
  return COMPROMISE_SOURCES.filter(c => !c.id.startsWith('test-') && c.active(state)).reduce((s, c) => s + (c.weight ? c.weight() : 1), 0);   // B38B
}
function activeCompromiseSources() { // B38: renamed from CAPTURE
  // B34: a source may count for less than one (weight); the rest count one each.
  return COMPROMISE_SOURCES.filter(c => c.active(state)).reduce((s, c) => s + (c.weight ? c.weight() : 1), 0); // B38: renamed from CAPTURE
}

// B35: menu levels, the repeatables and Satoshi's actions change adoption through fire(); before the
// present that change is scaled by the era too (global and regions). Wrapped once, at load.
[UPGRADES, ACTIONS, SATOSHI_ACTIONS].forEach(list => list.forEach(x => {
  const f = x.fire;
  if (typeof f !== 'function' || f._pastScaled) return;
  x.fire = function () { const snap = adoptionSnap(); const r = f.apply(this, arguments); applyPastScale(snap, true, state.month < B32_TUNING.HISTORY_BAND.EARLY_UNTIL ? B32_TUNING.HISTORY_BAND.W_MENU_EARLY : B32_TUNING.HISTORY_BAND.W_MENU); return r; };   // B38: menu weight (early levels count more)
  x.fire._pastScaled = true;
}));

// ============================================================
// TICK
// ============================================================
// B34: post-present merit growth, slowed by PRINCIPLES_DRAG for each owned Principles level.
function principlesOwnedCount() {
  return UPGRADES.filter(u => state.unlocks.has(u.id) && (TRACKS.find(t => t.id === u.track) || {}).tab === 'principles').length;
}
// B37 (3a): the scale on passive Focus drains (the post-present momentum pull, captured growth's Focus cost and the
// ongoing drift of flags, passed Tests and owned levels)
// below B32_TUNING.LOW_FOCUS_PULL_SOFT_BELOW: Focus / line, at least LOW_FOCUS_PULL_MIN; 1 above the line or when off.
function lowFocusDrainScale() {
  const L = B32_TUNING.LOW_FOCUS_PULL_SOFT_BELOW;
  if (!(L > 0) || state.focus >= L) return 1;
  return Math.max(B32_TUNING.LOW_FOCUS_PULL_MIN, state.focus / L);
}
function meritGrowthNow() {
  return Math.pow(state.focus / 100, 2) * B32_TUNING.MERIT_GROWTH * Math.max(0, 1 - B32_TUNING.PRINCIPLES_DRAG * principlesOwnedCount());   // B35: 0.22 moved to B32_TUNING.MERIT_GROWTH
}
function tick() {
  if (!state.running || state.gameEnded) return;

  const baseDt = MONTHS_PER_TICK[state.speed] || 0;
  let dt = baseDt;
  // Post-present time compression: past the boundary, months advance faster,
  // ramping to 4x by the mid-2030s, so the late game compresses toward an ending.
  if (state.month >= PRESENT_MONTH) {
    dt *= Math.min(4, 1 + (state.month - PRESENT_MONTH) / 36);
  }
  // B32 foundations: speed independence. Per-tick weights below were tuned as the
  // effect of one 6x tick (0.42 game months before compression). Raising them to
  // tickScale gives every game month, at any speed, exactly the effect a game month
  // had at 6x before B32 (compression is the same at every speed, so it cancels).
  const tickScale = baseDt / REF_MONTHS_PER_TICK;   // B35: was MONTHS_PER_TICK[6] (same value, 0.42); now a named constant so no speed label is assumed
  const pastSnap = state.month < PRESENT_MONTH ? adoptionSnap() : null;   // B35: adoption follows history
  const captureA0 = state.adoption;   // B38: for the Capture bar's adoption-growth term
  // B35B: the era scale is read at the middle of the tick (was its end), so every speed reads the same curve.
  const pastMid = state.month + (MONTHS_PER_TICK[state.speed] || 0) / 2;
  state.month += dt;
  state.block = blockHeightAt(state.month);   // B41 audit S7: the real height curve (was + 4,320 a month, which fell 30,000 behind by the 2016 halving)

  // B32: game-time delayed effects (were real-time setTimeout calls)
  tickDelayedEffects(dt);

  // Vibes decay (B32: was 0.95 per tick at any speed; now 0.95 per 6x tick's worth of months)
  if (state.vibesTimer > 0) state.vibesTimer -= dt;
  if (state.vibesTimer <= 0) state.vibesMomentum *= Math.pow(0.95, tickScale);

  // Passive growth, driven by current state, modulated by vibes
  // focusDrag: at focus<10, growth is zero. At focus<30 it's 10%. Climbs from there.
  const baseGrowth = 0.04;
  const vibesMod = 1 + (state.vibesMomentum * 0.5);
  const focusDrag = state.focus < 10 ? 0 :
                   state.focus < 20 ? 0.05 :
                   state.focus < 30 ? 0.15 :
                   state.focus < 50 ? 0.5 :
                   state.focus < 70 ? 0.85 : 1;
  const adoptionGrowth = baseGrowth * vibesMod * focusDrag * dt;   // B41: the Educators' slow start removed (D7)
  state.adoption = Math.max(0, Math.min(100, state.adoption + adoptionGrowth));

  // Casino pressure (tuned with the simulator on 2026-11-17): once adoption passes 30%,
  // Focus erodes by 1.6 a month (was 0.02). While adoption stays above 30%, Focus is
  // also held at 33 or more (was 0): a popular network keeps a core of believers, so
  // neglect leads to capture rather than straight to collapse. Resisting the ETFs now scales
  // the erosion by 0.7 instead of exempting the player entirely (tuned with the simulator on
  // 2026-11-17: rate 1.6, hold 33, ETF factor 0.7; the threshold of 30% is unchanged).
  // B35: the two thresholds (both were 30) are B32_TUNING.CASINO_PRESSURE_FROM and CASINO_HOLD_FROM.
  if (state.adoption > B32_TUNING.CASINO_PRESSURE_FROM) {
    const etfResisted = state.flags.has('etf-resisted') || state.flags.has('etfs-resisted');
    const casinoRate = 1.6 * (etfResisted ? 0.7 : 1);
    state.focus = state.focus - casinoRate * dt;
  }
  if (state.adoption > B32_TUNING.CASINO_HOLD_FROM) state.focus = Math.max(33, state.focus);

  // ============================================================
  // DRIFT: passive consequences of past choices, applied each tick
  // ============================================================
  // Each bad choice creates ongoing pressure. Stacks if multiple bad choices.
  let driftFocus = 0;
  let driftAdoption = 0;

  // Custodial Lightning bet: ongoing focus bleed
  if (state.flags.has('custodial-ln-bet') || state.unlocks.has('custodial-ln')) {
    driftFocus -= 0.05 * dt;
    driftAdoption -= 0.01 * dt;  // people get scammed, lose trust
  }
  // ETF embrace: gradual centralisation pressure
  if (state.flags.has('etfs-embraced') || state.flags.has('etf-embraced') || state.unlocks.has('embrace-etfs')) {
    driftFocus -= 0.08 * dt;
  }
  // Big-blocks won: node count drops, adoption suffers (centralised chain isn't sound money)
  if (state.flags.has('big-blocks-won')) {
    driftFocus -= 0.10 * dt;
    driftAdoption -= 0.04 * dt;  // it's just a worse currency now
  }
  // Ordinals stood: ongoing fee pressure, adoption drag
  if (state.flags.has('ordinals-stand')) {
    driftFocus -= 0.06 * dt;
    driftAdoption -= 0.04 * dt;  // high fees deter merchant use
  }
  // ICO mania endorsed: focus bleed from "crypto" brand confusion
  if (state.flags.has('ico-let-stand')) {
    driftFocus -= 0.06 * dt;
    driftAdoption -= 0.015 * dt;  // normies get scammed, leave the space entirely
  }
  // Stayed-on as Satoshi: ongoing centralisation critique
  if (state.flags.has('stayed-on') && !state.satoshiActive) {
    driftFocus -= 0.03 * dt;
  }
  // Nation state bet: capture-risk pressure
  if (state.flags.has('nation-state-bet') || state.unlocks.has('nation-state-game')) {
    if (state.focus < 50) driftFocus -= 0.04 * dt;
  }
  // Counter-balance: spam-pushback, resist-etfs, mining-pool-revolt give passive boosts
  if (state.flags.has('spam-pushback') || state.unlocks.has('spam-pushback')) {
    driftFocus += 0.03 * dt;
  }
  if (state.flags.has('etfs-resisted') || state.unlocks.has('resist-etfs')) {
    driftFocus += 0.035 * dt;
  }
  if (state.unlocks.has('mining-pool-revolt')) {
    driftFocus += 0.025 * dt;
  }
  if (state.unlocks.has('privacy-tools')) {
    driftFocus += 0.02 * dt;
  }

  // Compounding pressure: if focus is critically low, adoption also bleeds
  // (people realise the casino is rigged and walk away)
  if (state.focus < 20) {
    driftAdoption -= (20 - state.focus) * 0.005 * dt;  // up to -0.1/month at focus=0
  }
  // Compounding pressure: high FUD with weak focus accelerates the bleed
  if (state.fud > 60 && state.focus < 40) {
    driftAdoption -= 0.03 * dt;
  }

  // B32: ongoing per-month effects of owned menu levels and active drift traits
  const menuOngoing = menuOngoingPerMonth();
  driftFocus += menuOngoing.focus * dt;
  driftAdoption += menuOngoing.adoption * dt;

  // Tests: ongoing effects. Momentum from resolved Tests, plus each resolved
  // Test's own per-month drift, folded in here so they share the clamp below.
  const testDrift = testOngoingDrift(dt);
  driftFocus += testDrift.focus;
  driftAdoption += testDrift.adoption;

  if (driftFocus < 0) driftFocus *= lowFocusDrainScale();   // B37 (3a): passive drift (flags, Tests, menu) softened at low Focus
  state.focus = Math.max(0, Math.min(100, state.focus + driftFocus));
  state.adoption = Math.max(0, Math.min(100, state.adoption + driftAdoption));

  // Captured growth: every active capture choice pushes adoption up, with no Focus growth drag.
  if (state.month >= COMPROMISE_GROWTH_FROM_MONTH) { // B38: renamed from CAPTURE
    const captureSources = activeCompromiseSources(); // B38: renamed from CAPTURE
    state.adoption = Math.min(100, state.adoption + captureSources * COMPROMISE_GROWTH_PER_SOURCE * dt); // B38: renamed from CAPTURE
    state.focus = Math.max(0, state.focus - captureSources * COMPROMISE_FOCUS_COST_PER_SOURCE * dt * lowFocusDrainScale());   // B37 (3a): softened at low Focus B38: renamed from CAPTURE
  }

  // ============================================================
  // POST-PRESENT COMPOUNDING: after November 2026, trajectories feed on themselves.
  // Strong runs (high adoption + high focus) accelerate toward their conclusion.
  // Weak runs spiral. The gap widens rather than drifting flat.
  // ============================================================
  // B38B speed independence: the compounding below runs on a fixed grid of RECONCILE_STEP sub-steps per tick
  // (the same grid at 1x, 3x and 5x), each reading futureFactor, momentum, merit and the nation rule at its own
  // midpoint (was: once per tick at the tick's end, so a 5x tick of up to 2.8 game months compounded differently).
  if (state.month >= PRESENT_MONTH) {
    const ppN = Math.max(1, Math.round((baseDt || REF_MONTHS_PER_TICK) / B32_TUNING.RECONCILE_STEP));   // B38B
    const ppDt = dt / ppN, tickStart = state.month - dt;   // B38B
    let futureFactor = 0;   // B38B
    for (let k = 0; k < ppN; k++) {   // B38B
    const mid = tickStart + (k + 0.5) * ppDt;   // B38B: the sub-step's midpoint
    if (mid < PRESENT_MONTH) continue;   // B38B: only the part of the tick after the present compounds
    futureFactor = Math.min(3.5, (mid - PRESENT_MONTH) / 18);   // B38B: at the sub-step midpoint (was the tick's end)
    // Focus is measured against 0.95 (was 0.5): a universal post-present pull on Focus and on
    // adoption growth that no flag exempts (tuned with the simulator on 2026-11-17).
    const momentum = ((state.adoption / 100) - 0.5) + ((state.focus / 100) - 0.95) - (state.fud / 400);
    // A sound network grows on merit once history stops carrying it: the focus term
    // lets a healthy low-adoption network climb, while captured networks stall.
    const meritGrowth = meritGrowthNow();   // B34: includes the Principles drag
    state.adoption = Math.max(0, Math.min(100, state.adoption + (momentum * 0.5 + meritGrowth) * futureFactor * ppDt));   // B38B: per sub-step
    // Focus above 70 has to be earned through choices, not drift. Compounding alone
    // tops out: it can carry a healthy network, not canonise a complacent one.
    let focusGain = momentum * 0.22 * futureFactor * ppDt;   // B38B: per sub-step
    if (focusGain < 0) focusGain *= lowFocusDrainScale();
    if (focusGain > 0) {
      if (state.focus >= 70) focusGain *= 0.2;
      else if (state.focus + focusGain > 70) focusGain = (70 - state.focus) + (state.focus + focusGain - 70) * 0.2;
    }
    state.focus = Math.max(0, Math.min(100, state.focus + focusGain));
    // Reserve nations accumulate on strong trajectories, stall on weak ones (B38B: per sub-step)
    if (state.adoption > 55 && state.focus > 40) {
      state.nations += 0.2 * ppDt * (1 + futureFactor * 0.5);   // B38B
    } else if (state.adoption > 45) {
      state.nations += 0.04 * ppDt;   // B38B
    }
    }   // B38B: end of the sub-steps
    if (!state.flags.has('future-compounding-logged') && futureFactor > 0.2) {
      state.flags.add('future-compounding-logged');
      log('neutral', 'The future compounds', 'Past the present day, consequences feed on themselves. Strong networks strengthen. Weak ones spiral. Time itself moves faster now.');
    }
  }

  // ============================================================
  // TESTS: announce, then resolve at most one per tick. If a Test modal
  // fires, no HISTORY or random event modal may fire in this same tick.
  // ============================================================
  _testResultThisTick = false;   // B39
  const testModalFired = runTests();
  // B35B speed independence: the linear changes so far (growth, drift, Tests) are scaled here, step for
  // step exact; the regional blend below is a relaxation, so its era scale goes into its rate instead
  // (was: one scale on the tick's whole net change, which let finer ticks relax faster when the scale < 1).
  if (pastSnap) { const HB = B32_TUNING.HISTORY_BAND; state.histRatio = HB.R0 + (histRatioNow() - HB.R0) * Math.exp(-HB.DECAY * dt); }   // B38: neglect drifts towards R0
  applyPastScale(pastSnap, false);   // B38: the band (was the era scale at the midpoint)

  // RECONCILE: regions should track global adoption broadly, with type-based pace differences.
  // Without this, state.adoption (driven by scripted events) drifts away from regional view.
  // Approach: each region pulls toward state.adoption at a rate tuned to its type, then we
  // recompute state.adoption as a population-weighted average of regions blended with global drift.
  if (state.regions && state.regions.length) {
    const totalPop = state.regions.reduce((s, r) => s + r.pop, 0);
    const ownedByTrack = ownedLevelsByTrack(); // B32: for region affinities
    // B35B speed independence: regions chase global adoption and global adoption blends back towards
    // the regions, a coupled pair. Integrated once per tick, its error grew with the tick, so 1x and the
    // reference step drifted apart. It now runs in fixed sub-steps of B32_TUNING.RECONCILE_STEP game months
    // (0.035 divides every speed's step exactly: 1x 4, 3x 12, 5x 20; B38), so every speed
    // integrates on the same grid.
    const subN = Math.max(1, Math.round((baseDt || REF_MONTHS_PER_TICK) / B32_TUNING.RECONCILE_STEP));
    const subDt = dt / subN, subScale = tickScale / subN;
    // Per-region factors do not change within a tick: work them out once.
    const cdHarder = 1;   // B41: the Cypherpunks' crackdown multiplier is gone (D7)
    const facts = state.regions.map(r => {
      // Each region's "target" is state.adoption adjusted by its type
      // Pioneer/emerging adopt faster, authoritarian/reserve-issuer lag
      const typeMod = {
        'pioneer': 1.15,
        'emerging': 1.05,
        'developed': 1.0,
        'reserve-issuer': 0.75,
        'authoritarian': 0.55,
      }[r.type] || 1.0;
      // B32 affinities: owned levels whose track favours this region type raise its pull.
      const mult = typeMod * (1 + regionAffinity(r, ownedByTrack));
      // Hostility slows convergence
      const hostilityDrag = Math.max(0.3, 1 - (r.hostility || 0) / 100);
      // B32 crackdowns: a region under crackdown converges at CRACKDOWN_DRAG of the pace,
      // unless an owned shield (see regionCrackdown) keeps it growing.
      const cd = regionCrackdown(r);
      const crackdownDrag = (cd.active && !cd.protectedBy.length) ? B32_TUNING.CRACKDOWN_DRAG / cdHarder : 1;
      return { mult, rate: 0.04 * subDt * hostilityDrag * crackdownDrag };  // ~4%/month of the gap (B35B: per sub-step)
    });
    const regs = state.regions, nReg = regs.length;
    for (let sub = 0; sub < subN; sub++) {
    let weighted = 0;
    for (let i = 0; i < nReg; i++) {
      const r = regs[i];
      const target = Math.min(100, state.adoption * facts[i].mult);
      r.adoption = Math.max(0, Math.min(100, r.adoption + (target - r.adoption) * facts[i].rate));
      weighted += r.adoption * r.pop;
    }
    // Recompute state.adoption as weighted regional average, gently
    weighted /= totalPop;
    // Blend: events-driven adoption with the regional average, so they stay loosely coupled.
    // B32 foundations: was a fixed 80/20 per tick, so 1x (14 ticks a month) blended far
    // harder than 6x (2.4). Now 0.2 per 6x tick's worth of game months, at every speed.
    // B35B: before the present the blend's rate is scaled by the era (exact at every tick size).
    const preBlend = state.adoption;
    const blendScale = pastSnap ? 0 : 1;   // B38: before the present the band sets global adoption and the regions follow it
    const blendW = 1 - Math.pow(0.8, subScale * blendScale);
    state.adoption = state.adoption * (1 - blendW) + weighted * blendW;
    // B38: the 1.1x ceiling is gone (the band in applyPastScale holds adoption within 0.5x to 2x the curve)
    state.adoption = Math.max(0, Math.min(100, state.adoption));
    }   // B35B: end of the reconcile sub-steps
  }

  const pastSnapLate = pastSnap ? adoptionSnap() : null;   // B35B: changes after the blend are scaled at the end of the tick
  // Periodic "consequence" log messages so the player can see drift biting
  if (!state._lastDriftLog) state._lastDriftLog = state.month;
  if (state.month - state._lastDriftLog >= 12) {  // ~yearly
    state._lastDriftLog = state.month;
    if (driftFocus < -0.05 * dt) {
      const driftReasons = [];
      if (state.flags.has('custodial-ln-bet')) driftReasons.push('the custodial LN bet');
      if (state.flags.has('etfs-embraced') || state.flags.has('etf-embraced')) driftReasons.push('the ETF embrace');
      if (state.flags.has('big-blocks-won')) driftReasons.push('the big-blocks decision');
      if (state.flags.has('ordinals-stand')) driftReasons.push('letting Ordinals stand');
      if (state.flags.has('ico-let-stand')) driftReasons.push('the ICO-era complacency');
      // B40 audit finding 7: the same line was logged every year (up to 8 times a run), lower-case and joined with "+".
      // B40: now logged only when the set of reasons changes, as a sentence.
      const key = 'drift:' + driftReasons.join('|');   // B40
      if (driftReasons.length && state._lastDriftKey !== key) {   // B40
        state._lastDriftKey = key;   // B40
        const list = driftReasons.length === 1 ? driftReasons[0] : driftReasons.slice(0, -1).join(', ') + ' and ' + driftReasons[driftReasons.length - 1];   // B40
        log('bad', 'Focus drifts', list.charAt(0).toUpperCase() + list.slice(1) + (driftReasons.length === 1 ? ' still drags' : ' still drag') + ' on the network. Plebs grumble.');   // B40
      }
    } else if (driftFocus > 0.03 * dt && state._lastDriftKey !== 'heal') {   // B40: once per healing stretch
      state._lastDriftKey = 'heal';   // B40
      log('good', 'Network heals', 'The right choices compound. Focus slowly returns.');
    }
  }

  // Pending penalty drag
  if (state.pendingPenalty > 0) {
    state.adoption = Math.max(0, state.adoption - 0.08 * dt);
    state.pendingPenalty -= dt;
  }

  // Conviction generation: passive, scales with adoption
  // Slower in early game when there's nothing to spend it on; ramps with adoption.
  // 0.1 + 0.01 x adoption a month (was 0.3 + 0.04; tuned with the simulator on 2026-11-17).
  // B32: the "fees are a scam" drift trait cuts income by DRIFT_FEES_SCAM_INCOME_CUT while active.
  // B39: the rate itself lives in convictionIncomePerMonth() (the header shows the same number).
  const convGain = convictionIncomePerMonth() * dt;   // B39
  state.conviction += convGain;

  // B38: the price model (replaces adoption^2.4). No market before October 2009. Up to the present: the real
  // price curve x a decaying shock x a player term; after it, a drift towards a target set by adoption and Focus.
  {
    const C = B32_TUNING;   // B38
    const sd = (typeof dt === 'number' && isFinite(dt) && dt >= 0) ? dt : 0;   // B38
    const sh = (isFinite(state.priceShock) && state.priceShock > 0) ? state.priceShock : 1;   // B38
    state.priceShock = Math.exp(Math.log(sh) * Math.pow(1 - C.PRICE_SHOCK_DECAY, sd));   // B38: relaxes to 1 by 4% a month
    const fA = (typeof state.adoption === 'number' && isFinite(state.adoption)) ? Math.max(0.001, state.adoption) : 0.001;   // B38
    const fF = (typeof state.focus === 'number' && isFinite(state.focus)) ? state.focus : 50;   // B38
    const fud = (typeof state.fud === 'number' && isFinite(state.fud)) ? state.fud : 30;   // B38
    if (state.month < 9) state.priceBase = 0;   // B38: no market yet
    else if (state.month < PRESENT_MONTH) {   // B38
      const player = Math.max(C.PRICE_PLAYER_MIN, Math.min(C.PRICE_PLAYER_MAX, Math.pow(fA / historyAdoption(state.month), C.PRICE_PLAYER_EXP)));   // B38
      state.priceBase = priceCurve(state.month) * player;   // B38
    } else {   // B38
      if (!state.price214) state.price214 = { adoption: fA, f: C.PRICE_FOCUS_LO + (C.PRICE_FOCUS_HI - C.PRICE_FOCUS_LO) * fF / 100 };   // B39: the present-day anchor (Focus factor 0.6 to 1.2, was 0.4 to 1.6)
      const F = (C.PRICE_FOCUS_LO + (C.PRICE_FOCUS_HI - C.PRICE_FOCUS_LO) * fF / 100) / state.price214.f;   // B39: Focus factor, 1 at the present
      const target = C.PRICE_AT_PRESENT * Math.pow(fA / state.price214.adoption, C.PRICE_ADOPTION_EXP) * F * Math.max(0.5, 1 - fud / 200);   // B38
      const base = state.priceBase > 0 ? state.priceBase : target;   // B38
      state.priceBase = base + (target - base) * Math.min(1, C.PRICE_DRIFT * sd);   // B38: 1.5% a month
    }
    let p = state.priceBase * state.priceShock;   // B38; B40: let (capped below)
    if (state.month < PRESENT_MONTH && state.month >= 9) p = Math.min(p, realPriceCeiling(state.month));   // B40 audit finding 17: never ahead of history
    state.price = (isFinite(p) && p >= 0) ? p : state.price;   // B38
  }

  // Satoshi state if active
  if (state.satoshiActive) {
    // B39: note the month step-away first becomes possible, and the Exposure band then (for the panel's message).
    if (canStepAway() && (state.stepAwayOpenMonth === null || state.stepAwayOpenMonth === undefined)) { state.stepAwayOpenMonth = state.month; state.stepAwayMsgBand = exposureBand(state.exposure || 0); }
    const exRate = canStepAway() ? B32_TUNING.EXPOSURE_PER_MONTH : B32_TUNING.EXPOSURE_PER_MONTH_EARLY;   // B39
    state.exposure = Math.min(exposureCeiling(), (state.exposure || 0) + exRate * dt);   // B39: capped (was 100 at 2.4 a month)
    state.exposureGains = (state.exposureGains || []).filter(x => x.m > state.month - 6);   // B38: keep six months of action gains
    // Held back (re-checked next tick) if another modal is already open.
    if (state.exposure >= 100 && !state.flags.has('doxxed') && !modalOpenNow()) {
      state.flags.add('doxxed');
      state.satoshiActive = false;
      state.satoshiUnmasked = true;
      state.focus = Math.max(0, state.focus - 12);
      state.adoption = Math.max(0, state.adoption - 4);
      state.pendingPenalty = 8;
      modal({
        cat: '⚠ Satoshi unmasked',   // B40 audit finding 23: sentence case
        bad: true,
        title: 'A journalist publishes your identity',   // B39: sentence case
        body: '<p>You posted too long. The OPSEC failed. A persistent investigative journalist publishes your real name, address, and photo.</p><p>The "leaderless" narrative is damaged. Regulators have a target. Focus -12. Adoption -4. Sustained drag follows.</p>',
        actions: [{ text: 'The damage is done', effect: () => {   // B42: lone button, no line
          log('bad', 'Satoshi unmasked', 'Identity revealed. Narrative wound 8 months.');
        }}]
      });
    }
    // B38: the Critique trigger, its modal and the critique-fired flag are gone (Exposure has one outcome).
  }

  // Cooldowns
  // B40: the B39D cooldown credit is gone: every speed now ticks the same game step, so a cooldown expires at the same month at any speed.
  Object.keys(state.cooldowns).forEach(k => {
    state.cooldowns[k] -= dt;
    if (state.cooldowns[k] <= 0) delete state.cooldowns[k];   // B40
  });
  // B32: menu mods and crackdowns count down in game months
  tickMenuMods(dt);
  tickCrackdowns(dt);

  // Clamp
  state.adoption = Math.max(0, Math.min(100, state.adoption));
  state.focus = Math.max(0, Math.min(100, state.focus));
  state.conviction = Math.max(0, state.conviction);

  // One modal per tick, whatever its source. If a Test or Satoshi-era modal is
  // already open, HISTORY and random events are held back; at most one HISTORY
  // event fires per tick, and a random event never fires in the same tick as one.
  // Anything held back fires on the next running tick instead.
  // B32 follow-up (speed independence): the one-modal-per-tick rule was tuned at 6x, where
  // a tick is MONTHS_PER_TICK[6] game months (up to 1.68 after the present-day speed-up). At
  // 1x a tick is a sixth of that, so dispatches could come six times as close together and
  // a dispatch blocked six times less random-event time. Now game time is cut into buckets
  // one 6x tick long, at every speed: at most one dispatch per bucket, and the random-event
  // chance builds up inside a bucket so that its total equals one 6x roll. At 6x each tick
  // is its own bucket, so 6x plays exactly as before (same random draws).
  // B38: buckets sit on a fixed grid of REF_MONTHS_PER_TICK uncompressed game months (was: a bucket began at
  // whichever tick found the last one over, so a 0.315 tick made 0.63-month buckets). A tick that crosses k grid
  // lines earns k dispatch credits, capped at the most a tick of this speed can cross, so 5x keeps the same cap.
  state.dispatchClock = (state.dispatchClock || 0) + baseDt;   // B38
  const bucketIdx = Math.floor(state.dispatchClock / REF_MONTHS_PER_TICK + 1e-9);   // B38
  if (bucketIdx !== state.dispatchBucketIdx) {   // B38
    // B40: the B38 dispatch credits are gone: a tick (GAME_STEP) never crosses more than one grid line, so a new bucket is simply unused.
    state.dispatchBucketUsed = false;   // B40
    state.dispatchBucketIdx = bucketIdx;   // B38
    state.dispatchBucketChance = 0;
  }
  let modalFired = testModalFired || modalOpenNow() || state.dispatchBucketUsed;
  const heldBefore = modalFired;

  // Historical events
  HISTORY.forEach(he => {
    if (modalFired) return;
    if (state.historicalFired.has(he.id)) return;
    if (state.month < he.month) return;
    if (he.when && !he.when(state)) {
      // retry:true events wait for their condition instead of being discarded:
      // used for stat-gated future beats that fire when the trajectory earns them.
      if (!he.retry) state.historicalFired.add(he.id);
      if (!he.retry && typeof he.skipLog === 'function') he.skipLog(state);   // B38: a skipped beat can leave a one-line log entry
      return;
    }
    state.historicalFired.add(he.id);
    fireHistoricalEvent(he);
    modalFired = true;
  });

  // B32 network drift: scheduled once Satoshi has gone; a due drift is a dispatch,
  // held to a later tick if another modal opened this tick.
  ensureDriftScheduled();
  if (!modalFired && maybeFireDrift()) modalFired = true;
  if (!modalFired && maybeFireCaptureMilestone()) modalFired = true;   // B38: Capture milestones use the same slot

  // Random events
  // B36 (4a): at low Focus the low-Focus pools (B32_TUNING.LOW_FOCUS_POOLS) are real events at
  // LOW_FOCUS_RATE_MULT (1 = the full pre-cut rate); every other pool is thinned back to EVENT_RATE_MULT below.
  const lowBandFull = focusBand() === 'low' && B32_TUNING.LOW_FOCUS_POOLS.length > 0;
  const rateWin = (B32_TUNING.EVENT_RATE_WINDOWS || []).find(w => state.month >= w[0] && state.month < w[1]);   // B38B
  const eventRate = (rateWin ? rateWin[2] : 1) * 0.025 * dt * 14 * (state.month >= PRESENT_MONTH ? 1.7 : 1) * (lowBandFull ? B32_TUNING.LOW_FOCUS_RATE_MULT : B32_TUNING.EVENT_RATE_MULT);  // ~2/yr, denser post-2026; B35B: x EVENT_RATE_MULT (fewer interruptions)   // B38B: x the window rate (comment moved to the end of the line; it had cut off EVENT_RATE_MULT)
  let randomFired = false;
  // B32 follow-up: the chance this tick, given no event yet in this bucket (equals eventRate at 6x).
  const bucketLeft = Math.max(1e-9, 1 - state.dispatchBucketChance);
  const tickChance = eventRate / bucketLeft;
  state.dispatchBucketChance += eventRate;
  // B40: a forced wild event was tried and removed (it lifted user play). B41 (D6): with about half the wild variants now
  // B41: harmful, it is back on: once a wild event is due (wildEventDue), it takes the next free slot without the random roll,
  // B41: and the draw is among the two wild pools only.
  // B42: an overdue wild event (WILD_OVERDUE_MONTHS since the last) may also take a slot whose bucket is already used,
  // B42: but never over an open dispatch or a Test this tick (busy Test years had held it back for 8 months or more)
  const wildOverdue = !testModalFired && !modalOpenNow() && wildEventDue(B32_TUNING.WILD_OVERDUE_MONTHS);   // B42
  const wildForced = (!modalFired && wildEventDue()) || wildOverdue;   // B41; B42: or overdue
  if ((!modalFired || wildOverdue) && state.month > 30 && (wildForced || Math.random() < tickChance)) {   // B41: was Math.random() < tickChance only; B42: or overdue
    const candidates = RANDOM_EVENTS.filter(e => {
      if (wildForced && !WILD_EVENT_IDS.includes(e.id)) return false;   // B41
      if (e.when && !e.when(state)) return false;
      const charKey = CHAR_OF[e.id];
      if (charKey && (state.charEventCount[charKey] || 0) >= CHAR_EVENT_CAP) return false;
      // minGap: minimum months between repeats of the same generic event
      // B35B: the generic flavour pools take their gap from B32_TUNING.POOL_MIN_GAP
      const gap = B32_TUNING.POOL_MIN_GAP[e.id] !== undefined ? B32_TUNING.POOL_MIN_GAP[e.id] : e.minGap;
      if (gap && state.lastRandomFired[e.id] !== undefined &&
          (state.month - state.lastRandomFired[e.id]) < gap) return false;
      return true;
    });
    // B40: a pool with no variant left (spent, or not yet eligible) is dropped and the draw is made again among the rest,
    // B40: so spent pools do not thin the event rate. At most 4 draws a tick.
    for (let draw = 0; draw < 4 && !randomFired && candidates.length > 0; draw++) {   // B40
      let spent = null;   // B40
      const totalWeight = candidates.reduce((s, e) => s + eventWeight(e), 0);
      let roll = Math.random() * totalWeight;
      for (const ev of candidates) {
        roll -= eventWeight(ev);
        if (roll <= 0) {
          // B36 (4a): at the low-Focus rate, a pool outside LOW_FOCUS_POOLS fires with chance EVENT_RATE_MULT / LOW_FOCUS_RATE_MULT.
          if (!wildForced && lowBandFull && !B32_TUNING.LOW_FOCUS_POOLS.includes(ev.id) && Math.random() >= B32_TUNING.EVENT_RATE_MULT / B32_TUNING.LOW_FOCUS_RATE_MULT) break;   // B41: a due wild event is never thinned
          const charKey = CHAR_OF[ev.id];
          const prevCount = state.charEventCount[charKey], prevLast = state.lastRandomFired[ev.id];
          if (charKey) state.charEventCount[charKey] = (state.charEventCount[charKey] || 0) + 1;
          state.lastRandomFired[ev.id] = state.month;
          _pendingCharKey = charKey || null;
          _pendingSource = { poolId: ev.id }; // illustration slot only, no game effect
          try {
            ev.fire();
            randomFired = true;
          } catch (err) {
            if (!err || !err.noVariant) throw err;
            // B33: no variant of this pool is eligible yet; the pool does not fire this tick.
            if (charKey) { if (prevCount === undefined) delete state.charEventCount[charKey]; else state.charEventCount[charKey] = prevCount; }
            if (prevLast === undefined) delete state.lastRandomFired[ev.id]; else state.lastRandomFired[ev.id] = prevLast;
            _pendingCharKey = null;
            spent = ev;   // B40: draw again without it
          }
          _pendingSource = null;
          break;
        }
      }
      if (!spent) break;   // B40: a pool fired, or the low-Focus thinning skipped this tick
      candidates.splice(candidates.indexOf(spent), 1);   // B40
    }   // B40
  }
  // B32 follow-up: a dispatch this tick (a Test, a HISTORY beat, a drift or a random event,
  // which at 6x was capped at one per tick) uses up this bucket.
  if (testModalFired || (modalFired && !heldBefore) || randomFired) state.dispatchBucketUsed = true;   // B40: one dispatch per grid bucket (the B38 credit count is gone)

  // B38: the Capture bar fills (heat and its decay are gone). B41: the Hustlers' Focus slip and the movement choice are gone (D7).
  if (!state.satoshiActive) {
    captureTick(dt, captureA0);   // B38
  }
  if (state.wildCutMonths > 0) state.wildCutMonths = Math.max(0, state.wildCutMonths - dt);   // B41 (D6)
  applyPastScale(pastSnapLate, false);   // B38: the rest of this tick's adoption change, through the band
  const pastSnapBg = pastSnapLate ? adoptionSnap() : null;   // B38
  // B35C: the steady background that replaces the cut random events (B32_TUNING.CUT_BACKGROUND), per game month.
  // Measured after the era scale, so it is added unscaled; it does not apply in the Satoshi era's first months.
  {
    // by era and by Focus band (the cut pools are two-sided: they help at high Focus and hurt at low)
    const eraAll = B32_TUNING.CUT_BACKGROUND[state.month < 96 ? 'pre2017' : state.month < PRESENT_MONTH ? 'mid' : 'post'];
    const eraBg = eraAll && eraAll[state.focus >= 65 ? 'high' : state.focus < 35 ? 'low' : 'mid'];
    if (eraBg && state.month > 30) {
      state.adoption = Math.max(0, Math.min(100, state.adoption + (eraBg.adoption || 0) * dt));
      // B36: the drift never lifts Focus off 0. A run whose Focus has collapsed this tick reaches BITTHEREUM
      // (B35C: any positive low-band term added here after the clamp cancelled every BITTHEREUM).
      if (state.focus > 0) state.focus = Math.max(0, Math.min(100, state.focus + (eraBg.focus || 0) * dt));
      state.conviction = Math.max(0, state.conviction + (eraBg.conviction || 0) * dt);
      state.fud = Math.max(0, Math.min(100, (state.fud || 0) + (eraBg.fud || 0) * dt));
      state.nations = Math.max(0, state.nations + (eraBg.nations || 0) * dt);
    }
  }
  if (state.month < PRESENT_MONTH && pastSnapLate) applyPastScale(pastSnapBg, false);   // B38: the background's adoption also goes through the band
  trackRunStats();   // B27 tracking hook (state.runStats only)
  if (!_testResultThisTick && !modalOpenNow()) checkEndings();   // B39: a Test result opened this tick is seen before any ending (checked next tick); B40 audit finding 20: so is any dispatch (the ending card had opened over an unanswered one)
  render();
}

// A random event's draw weight. B32: the spam fad drift trait makes spam events more likely.
// B34: events that tempt the network towards capture. B41: no longer weighted by a movement (D7); kept for reference.
const COMPROMISE_EVENT_IDS = ['re-corp-treasury', 're-bayleaf-grift', 're-influencer-shit']; // B38: renamed from CAPTURE
// B40 audit finding 18: after the present, wild events came 26 to 41 months apart in the playtests. Once WILD_DUE_MONTHS
// B40: have passed since the last one (or the present), the two wild pools weigh WILD_DUE_BOOST times as much.
const WILD_EVENT_IDS = ['re-future-weird', 're-future-chaos'];   // B40
function wildEventDue(after) {   // B40; B42: after (months) defaults to WILD_DUE_MONTHS
  if (state.month < PRESENT_MONTH) return false;   // B40
  const last = Math.max(PRESENT_MONTH, ...WILD_EVENT_IDS.map(id => state.lastRandomFired[id] !== undefined ? state.lastRandomFired[id] : -1));   // B40
  return state.month - last >= (after === undefined ? B32_TUNING.WILD_DUE_MONTHS : after);   // B40; B42
}   // B40
function eventWeight(e) {
  if (WILD_EVENT_IDS.includes(e.id) && wildEventDue()) return eventWeightBase(e) * B32_TUNING.WILD_DUE_BOOST;   // B40
  const base = eventWeightBase(e);
  if (e.id === 're-regulatory') return base * (1 + B32_TUNING.CAPTURE.REG_WEIGHT_AT_100 * (state.capture || 0) / 100);   // B38: was heat
  return base;
}
function eventWeightBase(e) {
  // B32 tuning: On-ramps 1's "Risk: exchange hacks" is real while exchanges-emerge is owned.
  if (e.id === 're-exchange-hack' && state.unlocks.has('exchanges-emerge')) return (e.weight || 1) * B32_TUNING.EXCHANGE_HACK_WEIGHT;
  const w = e.weight || 1;
  if (!SPAM_EVENT_IDS.includes(e.id)) return w;
  return DRIFT_TRAITS.reduce((x, t) => x * (t.spamWeight && driftActive(t.id) ? t.spamWeight : 1), w);
}

function fireHistoricalEvent(he) {
  // B32: optional hook that runs when the event fires, whatever is chosen (the Ordinals menu discount).
  if (typeof he.onFire === 'function') he.onFire();
  // HISTORY ids don't currently appear in CHAR_OF (it maps RANDOM_EVENTS ids only),
  // so this resolves to no thumbnail today; kept consistent with the RANDOM_EVENTS
  // path in case a HISTORY beat is ever added to CHAR_OF later.
  // B41 audit B2: a dated future beat held back by its condition (retry) shows the year it actually fires, not its earliest year.
  const yearNow = 2009 + Math.floor(state.month / 12);   // B41
  const cat = String(he.cat || '').replace(/ \/\/ (\d{4})$/, (m, y) => ' // ' + Math.max(Number(y), yearNow));   // B41
  modal({
    cat,   // B41: was he.cat
    cameo: he.cameo,
    title: he.title,
    body: he.body,
    actions: he.actions,
    scaleCosts: true,   // B41 (D3): paid HISTORY choices scale with income after step-away
    keepCostRatio: !!he.keepCostRatio,   // B45
    charKey: CHAR_OF[he.id] || null,
    illustration: he.noArt ? { none: true } : { historyCat: he.cat }   // B41: the illustration still keys on the original category; B42: noArt shows none
  });
}

// ============================================================
// CONTROLS
// ============================================================
// B35: one place sets the speed (buttons, Begin and the Space bar). Time stays paused while
// any overlay is open, including a dispatch, whatever speed is chosen.
let _lastSpeed = null;   // the last non-zero speed the player used (Space returns to it)
// B40: one interval runs tick() at the chosen speed's rate (600, 200 or 120 ms); paused, it keeps the last rate.
let _tickTimer = null, _tickTimerMs = 0;   // B40
function scheduleTicks() {   // B40
  const ms = tickMsOf(state.speed > 0 ? state.speed : (_lastSpeed || DEFAULT_SPEED));   // B40
  if (_tickTimer !== null && ms === _tickTimerMs) return;   // B40
  if (_tickTimer !== null) clearInterval(_tickTimer);   // B40
  _tickTimer = setInterval(tick, ms); _tickTimerMs = ms;   // B40
}   // B40
function setSpeed(sp) {
  document.querySelectorAll('.ctrl-btn[data-speed]').forEach(b => b.classList.toggle('active', parseInt(b.dataset.speed) === sp));
  syncSpeedButtons();
  state.speed = sp;
  if (sp > 0) _lastSpeed = sp;
  scheduleTicks();   // B40: the tick rate follows the speed
  state.running = sp > 0 && !state.gameEnded && !['modalOverlay', 'introOverlay', 'endOverlay', 'howOverlay', 'recordsOverlay', 'shareOverlay'].some(id => document.getElementById(id).classList.contains('active'));   // B41: the movement dialog is gone
}
document.querySelectorAll('.ctrl-btn[data-speed]').forEach(btn => {
  btn.addEventListener('click', () => {
    setSpeed(parseInt(btn.dataset.speed));
    sound.click();
  });
});
// B35: Space toggles between pause and the last speed used (the default if none yet),
// whenever focus is not in a text input. Not while the intro or the end card is up.
function spaceToggleAllowed(e) {
  const t = e.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return false;
  if (['introOverlay', 'endOverlay'].some(id => document.getElementById(id).classList.contains('active'))) return false;
  return true;
}
if (HAS_REAL_DOM) {
  document.addEventListener('keydown', e => {
    if (e.key !== ' ' && e.code !== 'Space') return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!spaceToggleAllowed(e)) return;
    e.preventDefault();   // Space would otherwise also click the focused button or scroll
    setSpeed(state.speed > 0 ? 0 : (_lastSpeed || DEFAULT_SPEED));
    sound.click();
  });
}

document.getElementById('soundBtn').addEventListener('click', () => {
  sound.toggle();
  document.getElementById('soundBtn').setAttribute('aria-pressed', String(sound.on));
});

document.getElementById('resetBtn').addEventListener('click', () => {
  hardReset();
});

document.getElementById('startBtn').addEventListener('click', () => {
  sound.init();
  document.getElementById('introOverlay').classList.remove('active');
  state.running = true;
  // B35: the default after Begin is 2x (the old 3x pace; was 1x)
  setSpeed(DEFAULT_SPEED);
  _lastSpeed = null;   // Space uses the default until the player picks a speed
  render();
  // B32: the goal, one line, in the dispatch style, straight after the intro.
  modal({
    cat: 'Your goal',
    icon: pixelIcons.bitcoin,
    title: 'Spread Bitcoin. Don\'t lose sight of why it exists. The Tests are coming.',
    body: '',
    actions: [{ text: 'Begin', cost: 0, effect: () => {} }]   // B42: lone button, no line
  });
});

// B32: "How to win", a small card reachable any time from the header. The game
// pauses while it is open and resumes as it was.
function openHowToWin() {
  state.running = false;
  document.getElementById('howOverlay').classList.add('active');
}
function closeHowToWin() {
  document.getElementById('howOverlay').classList.remove('active');
  const blocked = ['modalOverlay', 'introOverlay', 'endOverlay', 'recordsOverlay', 'shareOverlay'].some(id => document.getElementById(id).classList.contains('active'));   // B41: the movement dialog is gone
  state.running = !state.gameEnded && state.speed > 0 && !blocked;
}
document.getElementById('howBtn').addEventListener('click', () => { sound.click(); openHowToWin(); });
document.getElementById('howClose').addEventListener('click', () => { sound.click(); closeHowToWin(); });
if (HAS_REAL_DOM) {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.getElementById('howOverlay').classList.contains('active')) closeHowToWin();
  });
}

document.getElementById('restartBtn').addEventListener('click', () => {
  hardReset();
});

function hardReset() {
  restoreBreakdown();   // B17: put the interface back together
  state = freshState();
  document.getElementById('endOverlay').classList.remove('active');
  document.getElementById('modalOverlay').classList.remove('active');
  document.getElementById('modalOverlay').classList.remove('dispatch-away');   // B35
  _dispatchQueue.length = 0; _dispatchActions = []; syncMenuBack();          // B35
  document.getElementById('recordsOverlay').classList.remove('active');
  document.getElementById('shareOverlay').classList.remove('active');
  document.getElementById('introOverlay').classList.add('active');
  renderLog(); // B32: the Timeline is always visible now, so clear the last run's entries
  render();
}

// Speed buttons announce which one is on (display only).
function syncSpeedButtons() {
  document.querySelectorAll('.ctrl-btn[data-speed]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.classList.contains('active')));
  });
}

// Mobile: the three-way switch between the Menu, Threats and the Timeline (B32).
document.querySelectorAll('.switch-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (phoneL() && document.body.dataset.pane === btn.dataset.pane && btn.dataset.pane !== 'map') { setPane('map'); sound.click(); return; }   // B50: on phones in landscape the open panel's own button closes it
    document.body.dataset.pane = btn.dataset.pane;
    document.querySelectorAll('.switch-btn').forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    sound.click();
  });
});

// ============================================================
// OVERLAYS: focus trap, inert background, focus return (display only)
// ============================================================
// Whichever overlay is open (dispatch, intro or end screen) takes focus and
// keeps Tab inside itself; the page behind is inert; when the last overlay
// closes, focus goes back where it was.
const OVERLAY_IDS = ['modalOverlay', 'introOverlay', 'endOverlay', 'howOverlay', 'recordsOverlay', 'shareOverlay'];   // B41: the movement dialog is gone
let _overlayOpen = [];
let _returnFocus = null;

function topOverlay() {
  for (let i = OVERLAY_IDS.length - 1; i >= 0; i--) {
    const o = document.getElementById(OVERLAY_IDS[i]);
    if (o.classList.contains('active')) return o;
  }
  return null;
}

function focusablesIn(el) {
  return Array.from(el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
    .filter(x => !x.hidden && x.offsetParent !== null);
}

function syncOverlays() {
  const open = OVERLAY_IDS.filter(id => document.getElementById(id).classList.contains('active'));
  const opened = open.filter(id => !_overlayOpen.includes(id));
  const layout = document.getElementById('layout');
  if (open.length && !_overlayOpen.length) {
    const a = document.activeElement;
    _returnFocus = (a && layout.contains(a)) ? a : null;
  }
  // B35: a dispatch alone leaves the page usable (it is not modal); every other overlay still is.
  layout.inert = open.some(id => id !== 'modalOverlay');
  if (opened.length) {
    const o = topOverlay();
    const dialog = o.querySelector('[role="dialog"]');
    const target = o.id === 'introOverlay' ? document.getElementById('startBtn') : dialog;
    dialog.scrollTop = 0;
    target.focus({ preventScroll: true });
  }
  if (!open.length && _overlayOpen.length) {
    const back = (_returnFocus && _returnFocus.isConnected) ? _returnFocus : null;
    if (back) back.focus({ preventScroll: true });
    _returnFocus = null;
  }
  _overlayOpen = open;
}

if (HAS_REAL_DOM && typeof MutationObserver !== 'undefined') {
  const mo = new MutationObserver(syncOverlays);
  OVERLAY_IDS.forEach(id => mo.observe(document.getElementById(id), { attributes: true, attributeFilter: ['class'] }));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const o = topOverlay();
    if (!o) return;
    if (o.id === 'modalOverlay') {
      // B35: no trap. Tab past the dispatch's last control goes to the menu ("Back to the story"
      // at its head); Shift+Tab from that button comes back to the dispatch's last control.
      const f = focusablesIn(o);
      const back = menuEntryFromDispatch();   // B37: the menu's open tab where "Back to the story" is hidden
      if (!e.shiftKey && f.length && document.activeElement === f[f.length - 1] && back) { e.preventDefault(); back.focus(); }
      else if (e.shiftKey && document.activeElement === back && f.length && dispatchOpenNotAway()) { e.preventDefault(); f[f.length - 1].focus(); }
      return;
    }
    const f = focusablesIn(o);
    if (!f.length) { e.preventDefault(); return; }
    const first = f[0], last = f[f.length - 1];
    const inside = o.contains(document.activeElement);
    if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
  });
}

// ============================================================
// END OF RUN (B19 score and leaderboard, B27 endings gallery and achievements,
// B28 shareable run card, B17 the breakdown before the secret ending)
// ============================================================
// Everything here is local to this browser by design. Storage is one key,
// RECORDS_KEY; every read and write is wrapped in try/catch and the game plays
// the same when storage is missing or throws (an in-memory copy is used instead).
const RECORDS_KEY = 'satoshi.records.v1';
const GAME_URL = '';           // B28: the game's public address once published; the card and post leave it off while empty
const TOP_SCORES = 10;
const CUSTODY_LEVELS = ['make-custody-simple', 'hardware-wallets', 'multisig-everywhere'];
const MONTH_NAMES_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
let _recordsMem = null;        // the records in memory (also the fallback when storage is unavailable)
let _lastRun = null;           // the run that just ended: { type, headline, key, score, month, played, costliest }
let _highlightPlayed = null;   // the Top scores entry made this session, highlighted in the table

function freshRunStats() {
  return {
    left1x: false,          // B27 "Every minute": speed ever above 1x (pausing does not count)
    hadLightning: false,    // B27 "Lightning, schmightning": lightning-channels ever owned
    earlyCustody: false,    // B27 "Early custody": all three Self-custody levels owned before 2020
    orangePlanet: false,    // B27 "Orange planet": every region above 50% at once
    sockDrawer: false,      // B27 "Sock drawer": the sock-drawer stackhausen-legacy seen
    pullmanSlides: 0,       // B27 "Exit liquidity": times Pullman was let slide
    truehodlSeen: [],       // B27 "Unequivocally": Truehodl variant indices seen this run
    costliest: null         // B28: { text, delta } the player choice that lowered Focus most
  };
}

function longDate(month) {
  const t = 12 * 2009 + Math.floor(month);
  return `${MONTH_NAMES_LONG[t % 12]} ${Math.floor(t / 12)}`;
}
function realDateText(iso) {
  try { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch (e) { return String(iso || '').slice(0, 10); }
}
function scoreText(score) {
  return isFinite(score) ? Math.floor(score).toLocaleString('en-GB') : '∞';
}

// ---------- storage ----------
function emptyRecords() { return { v: 1, scores: [], endings: {}, achievements: {}, truehodl: [] }; }
function loadRecords() {
  if (_recordsMem) return _recordsMem;
  let r = null;
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (raw) r = JSON.parse(raw);
  } catch (e) { r = null; }
  if (!r || typeof r !== 'object') r = emptyRecords();
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  r = {
    v: 1,
    scores: (Array.isArray(r.scores) ? r.scores : []).filter(e => e && typeof e === 'object')
      .map(e => ({ initials: String(e.initials || '???').slice(0, 3), score: Number(e.score), headline: String(e.headline || ''), key: e.key || null, month: Number(e.month) || 0, played: String(e.played || '') }))   // B41: an old record's movement field is read past and dropped (D7)
      .filter(e => !isNaN(e.score)),
    endings: obj(r.endings),
    achievements: obj(r.achievements),
    truehodl: Array.isArray(r.truehodl) ? r.truehodl.filter(n => typeof n === 'number') : []
  };
  r.scores.sort(compareScores);
  _recordsMem = r;
  return r;
}
function saveRecords() {
  const r = loadRecords();
  try {
    // Infinity does not survive JSON, so the secret ending's score is stored as the string "Infinity".
    const out = Object.assign({}, r, { scores: r.scores.map(e => Object.assign({}, e, { score: isFinite(e.score) ? e.score : 'Infinity' })) });
    localStorage.setItem(RECORDS_KEY, JSON.stringify(out));
    return true;
  } catch (e) { return false; }
}
function clearRecords() {
  _recordsMem = emptyRecords();
  _highlightPlayed = null;
  try { localStorage.removeItem(RECORDS_KEY); } catch (e) { /* storage unavailable: memory is cleared */ }
}

// ---------- score and leaderboard (B19) ----------
function runScore(key) {
  if (typeof SECRET_ENDING !== 'undefined' && key === SECRET_ENDING.key) return Infinity;
  return Math.max(0, Math.min(10000, Math.floor(state.adoption * state.focus)));
}
// Higher score first (Infinity always first); then the earlier game month; then the earlier real date.
function compareScores(a, b) {
  if (a.score !== b.score) return a.score > b.score ? -1 : 1;
  if (a.month !== b.month) return a.month < b.month ? -1 : 1;
  return a.played < b.played ? -1 : a.played > b.played ? 1 : 0;
}
function scoreQualifies(entry) {
  const s = loadRecords().scores;
  return s.length < TOP_SCORES || compareScores(entry, s[TOP_SCORES - 1]) < 0;
}
function addScore(entry) {
  const r = loadRecords();
  r.scores.push(entry);
  r.scores.sort(compareScores);
  r.scores = r.scores.slice(0, TOP_SCORES);
  saveRecords();
  return r.scores.indexOf(entry) + 1;   // 0 if it fell off
}

// ---------- achievements (B27) ----------
// Per-run achievements are judged by runAchievementsEarned() from state alone (the
// simulator calls it too); the two counted across runs are judged from the records.
const ACHIEVEMENTS = [
  { id: 'not-today', name: 'Not today', desc: 'Every Test, repelled. The barbarians went home.' },
  { id: 'lightning-schmightning', name: 'Lightning, schmightning', desc: 'Won it on the base layer. The purists are insufferable about it.' },
  { id: 'live-with-it', name: 'Live with it', desc: 'Whatever the network turned into, you let it.' },
  { id: 'sock-drawer', name: 'Sock drawer', desc: 'Keys in the sock drawer. Like a pleb.' },
  { id: 'early-custody', name: 'Early custody', desc: 'Your keys, your coins, before it was cool.' },
  { id: 'ninety-nine', name: 'Ninety-nine problems', desc: 'Focus is one thing you never lacked.' },
  { id: 'exit-liquidity', name: 'Exit liquidity', desc: 'Somebody had to pay for those yachts. It was you.' },
  { id: 'unequivocally', name: 'Unequivocally', desc: 'You have now heard every correct thing he has ever said, at full volume.', crossRun: true },
  { id: 'full-set', name: 'The full set', desc: 'Every ending. Every world. You may rest.', crossRun: true },
  { id: 'hyper', name: 'Hyper', desc: 'The clean win. The plebs were right.' },
  { id: 'speedrun', name: 'Speedrun', desc: 'Faster than the four-year cycle.' },
  { id: 'orange-planet', name: 'Orange planet', desc: 'There is nowhere left to orange-pill. They are all here.' },
  { id: 'every-minute', name: 'Every minute', desc: 'You watched every block. The simulator played 5,000 runs at 6x. You are not the simulator.' },
  { id: 'number-go-up', secret: true, hidden: true }   // name and description: SECRET_ENDING (app/endings.js)
];
function achName(a) { return a.secret ? secretText('achName') : a.name; }
function achDesc(a) { return a.secret ? secretText('achDesc') : a.desc; }

function runAchievementsEarned(type, headline) {
  const s = state, rs = s.runStats || freshRunStats();
  const key = typeof endingKeyFor === 'function' ? endingKeyFor(headline) : null;
  const out = [];
  const resolved = Object.values(s.tests || {}).filter(e => e.status === 'repelled' || e.status === 'passed');
  if (resolved.length >= 4 && resolved.every(e => e.status === 'repelled')) out.push('not-today');
  if ((key === 'bitcoin-standard' || key === 'hyperbitcoinisation') && !rs.hadLightning && !s.unlocks.has('lightning-channels')) out.push('lightning-schmightning');
  if ((type === 'good' || type === 'mixed') && !(s.drift && s.drift.reversals > 0)) out.push('live-with-it');
  if (rs.sockDrawer) out.push('sock-drawer');
  if (rs.earlyCustody) out.push('early-custody');
  if (s.focus >= 99 && s.month >= PRESENT_MONTH) out.push('ninety-nine');   // polish: not the 2010 trap
  if (rs.pullmanSlides >= 2 && !s.flags.has('bayleaf-called-out')) out.push('exit-liquidity');
  if (key === 'hyperbitcoinisation') out.push('hyper');
  if (type === 'good' && s.month < B32_TUNING.SPEEDRUN_BEFORE_MONTH) out.push('speedrun');   // B35: was s.month < 252
  if (rs.orangePlanet) out.push('orange-planet');
  if (!rs.left1x && s.speed <= 1) out.push('every-minute');
  if (typeof SECRET_ENDING !== 'undefined' && key === SECRET_ENDING.key) out.push('number-go-up');
  return out;
}

// Tracking hook, once per tick (light: a few Set lookups). Never changes game state
// outside state.runStats, and draws no random numbers.
function trackRunStats() {
  const rs = state.runStats;
  if (!rs) return;
  if (state.speed > 1) rs.left1x = true;
  if (state.unlocks.has('lightning-channels')) rs.hadLightning = true;
  if (!rs.earlyCustody && state.month < 132 && CUSTODY_LEVELS.every(id => state.unlocks.has(id))) rs.earlyCustody = true;
  if (!rs.orangePlanet && state.regions.every(r => r.adoption > 50)) rs.orangePlanet = true;
  if (!rs.sockDrawer && state.historicalFired.has('stackhausen-legacy') && state.flags.has('stackhausen-confiscated')) rs.sockDrawer = true;
  const tv = state.firedVariants && state.firedVariants.truehodl;
  if (tv) tv.forEach(i => { if (!rs.truehodlSeen.includes(i)) rs.truehodlSeen.push(i); });
  if (HAS_REAL_DOM) checkMidRunAchievements();
}
function checkMidRunAchievements() {
  const rs = state.runStats;
  if (rs.sockDrawer) earnAchievement('sock-drawer');
  if (rs.earlyCustody) earnAchievement('early-custody');
  if (rs.orangePlanet) earnAchievement('orange-planet');
  if (rs.truehodlSeen.length) {
    const r = loadRecords();
    const all = new Set(r.truehodl.concat(rs.truehodlSeen));
    if (all.size >= 5) earnAchievement('unequivocally');
  }
}
function earnAchievement(id) {
  const r = loadRecords();
  if (r.achievements[id]) return false;
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (!a) return false;
  r.achievements[id] = { date: new Date().toISOString() };
  saveRecords();
  showToast(achName(a), achDesc(a));
  return true;
}

// Choice hooks, called by modal()'s click handler around the chosen action's effect
// (and by the simulator's bridge): the costliest choice (B28) and Pullman let slide (B27).
let _choiceBefore = null;
function beginModalChoice() {
  _testLossSoftened = false;   // B37: a Test resolved outside a choice (a dry run, a check) must not leave this set
  _choiceBefore = { focus: state.focus, slid: state._bayleafLastSlid, adopt: adoptionSnap() };   // B35: adopt (era scale)
}
let _testLossSoftened = false;
function noteModalChoice(a) {
  const before = _choiceBefore;
  _choiceBefore = null;
  if (before) applyPastScale(before.adopt, true);   // B35: a choice's adoption change, scaled by the era
  // B37 (3a): a dispatch choice's Focus loss is softened below CHOICE_LOSS_SOFT_BELOW (Tests are softened in testPass).
  if (before && !_testLossSoftened) state.focus = softTestFocus(before.focus, state.focus, B32_TUNING.CHOICE_LOSS_SOFT_BELOW);
  _testLossSoftened = false;
  const rs = state.runStats;
  if (!before || !rs || !a) return;
  const delta = state.focus - before.focus;
  if (delta < 0 && (!rs.costliest || delta < rs.costliest.delta)) {
    const raw = (a.cost || 0) > 0 ? stripCostText(a.text) : a.text;
    rs.costliest = { text: String(raw).replace(/<[^>]*>/g, '').trim(), delta };
  }
  if (state._bayleafLastSlid !== undefined && state._bayleafLastSlid !== before.slid) rs.pullmanSlides++;
}
function focusChangeText(delta) {
  const r = Math.round(delta);
  const v = r !== 0 ? r : Math.round(delta * 10) / 10;
  return `Focus ${v < 0 ? '-' : '+'}${Math.abs(v)}`;
}
function costliestLine(run) {
  return run.costliest ? `${run.costliest.text} (${focusChangeText(run.costliest.delta)})` : 'none. Suspiciously clean.';
}

// ---------- the toast (B27) ----------
let _pendingToasts = [];
function showToast(title, text) {
  if (!HAS_REAL_DOM) return;
  if (_bd.running) { _pendingToasts.push([title, text]); return; }   // held until the breakdown ends
  const region = document.getElementById('toastRegion');
  if (!region) return;
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="toast-kicker">Achievement</span><span class="toast-title">${escapeHtml(title)}</span><span class="toast-text">${escapeHtml(text)}</span>`;
  region.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

// ---------- the run ends (called from endGame, app/endings.js) ----------
function onRunEnded(type, headline, key) {
  const month = Math.floor(state.month);
  const played = new Date().toISOString();
  const score = runScore(key);
  const rs = state.runStats || freshRunStats();
  _lastRun = { type, headline, key, score, month, played, costliest: rs.costliest, capturePeak: Math.round(state.capturePeak || 0) };   // B38: Capture peak   // B41: no movement (D7)
  const r = loadRecords();
  if (key) {
    const e = r.endings[key] || { count: 0, firstMonth: month, firstPlayed: played };
    e.count = (e.count || 0) + 1;
    r.endings[key] = e;
  }
  rs.truehodlSeen.forEach(i => { if (!r.truehodl.includes(i)) r.truehodl.push(i); });
  saveRecords();
  runAchievementsEarned(type, headline).forEach(earnAchievement);
  if (new Set(r.truehodl).size >= 5) earnAchievement('unequivocally');
  if (typeof STANDARD_ENDINGS !== 'undefined' && STANDARD_ENDINGS.every(e => r.endings[e[0]])) earnAchievement('full-set');
  if (!HAS_REAL_DOM) return;
  document.getElementById('endScore').textContent = scoreText(score);
  // Initials entry, only when the run makes the top 10.
  const form = document.getElementById('endInitials');
  const input = document.getElementById('initialsInput');
  const status = document.getElementById('initialsStatus');
  input.value = '';
  status.textContent = '';
  const q = scoreQualifies({ score, month, played });
  form.hidden = !q;
  document.getElementById('initialsForm').hidden = !q;
}
function saveInitials() {
  const input = document.getElementById('initialsInput');
  const status = document.getElementById('initialsStatus');
  const v = input.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  input.value = v;
  if (v.length !== 3 || !_lastRun) { status.textContent = 'Three letters, A to Z, please.'; input.focus(); return; }
  const entry = { initials: v, score: _lastRun.score, headline: _lastRun.headline, key: _lastRun.key, month: _lastRun.month, played: _lastRun.played };   // B41: no movement recorded (D7)
  const rank = addScore(entry);
  _highlightPlayed = entry.played;
  document.getElementById('initialsForm').hidden = true;
  status.textContent = rank ? `Saved. ${v} is number ${rank} in this browser.` : 'Saved.';
  document.getElementById('endRecordsBtn').focus();
}
function skipInitials() {
  document.getElementById('initialsForm').hidden = true;
  document.getElementById('initialsStatus').textContent = 'Skipped. This run is not on the table.';
  document.getElementById('restartBtn').focus();
}

// ---------- the Records dialog (B19, B27) ----------
const RECORD_TABS = ['scores', 'endings', 'achievements'];
let _recordsTab = 'scores';
function recordsPanelHtml(tab) {
  const r = loadRecords();
  if (tab === 'scores') {
    if (!r.scores.length) return '<p class="records-empty">No scores yet. Finish a run to set one.</p>';
    const rows = r.scores.map((e, i) => {
      const mine = _highlightPlayed && e.played === _highlightPlayed;
      return `<tr${mine ? ' class="just-made"' : ''}><td class="num">${i + 1}</td><td class="rec-initials">${escapeHtml(e.initials)}${mine ? '<span class="sr-only"> (this run)</span>' : ''}</td><td class="num rec-score">${scoreText(e.score)}</td><td>${escapeHtml(e.headline)}</td><td class="num">${formatDate(e.month)}</td></tr>`;   // B41: the movement column is gone (D7)
    }).join('');
    return `<table class="records-table"><caption class="sr-only">Top ${TOP_SCORES} scores in this browser</caption><thead><tr><th scope="col">Rank</th><th scope="col">Initials</th><th scope="col">Score</th><th scope="col">Ending</th><th scope="col">Reached</th></tr></thead><tbody>${rows}</tbody></table>`;   // B41: the movement column is gone (D7)
  }
  if (tab === 'endings') {
    const keys = STANDARD_ENDINGS.map(e => e[0]).concat([SECRET_ENDING.key]);
    const tiles = keys.map(k => {
      const e = r.endings[k];
      if (!e) return '<li class="ending-tile locked"><span class="ending-tile-art" aria-hidden="true"></span><span class="ending-tile-name">???</span><span class="ending-tile-meta">Not reached</span></li>';
      const path = ENDING_IMAGES[k];
      const art = path && illustrationExists(path) ? `<img src="${path}" alt="">` : '';
      const n = e.count || 1;
      return `<li class="ending-tile"><span class="ending-tile-art">${art}</span><span class="ending-tile-name">${escapeHtml(endingHeadlineFor(k))}</span><span class="ending-tile-meta">Reached ${n} ${n === 1 ? 'time' : 'times'}. First in ${formatDate(e.firstMonth)}.</span></li>`;
    }).join('');
    const got = keys.filter(k => r.endings[k]).length;
    return `<p class="records-sub">${got} of ${keys.length} reached.</p><ul class="ending-grid">${tiles}</ul>`;
  }
  const items = ACHIEVEMENTS.map(a => {
    const got = r.achievements[a.id];
    if (got) return `<li class="ach earned"><span class="ach-name">${escapeHtml(achName(a))}</span><span class="ach-desc">${escapeHtml(achDesc(a))}</span><span class="ach-date">Earned ${realDateText(got.date)}</span></li>`;
    if (a.hidden) return '<li class="ach locked"><span class="ach-name">???</span><span class="ach-desc">???</span></li>';
    return `<li class="ach locked"><span class="ach-name">${escapeHtml(a.name)}</span><span class="ach-desc ach-notyet">Not yet</span></li>`;
  }).join('');
  const got = ACHIEVEMENTS.filter(a => r.achievements[a.id]).length;
  return `<p class="records-sub">${got} of ${ACHIEVEMENTS.length} earned.</p><ul class="ach-list">${items}</ul>`;
}
function setRecordsTab(tab, focus) {
  _recordsTab = tab;
  RECORD_TABS.forEach(t => {
    const b = document.getElementById('recTab-' + t);
    const on = t === tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
  const panel = document.getElementById('recPanel');
  panel.setAttribute('aria-labelledby', 'recTab-' + tab);
  panel.innerHTML = recordsPanelHtml(tab);
}
function openRecords(tab) {
  state.running = false;
  document.getElementById('clearConfirm').hidden = true;
  document.getElementById('clearRecordsBtn').hidden = false;
  setRecordsTab(tab || 'scores');
  document.getElementById('recordsOverlay').classList.add('active');
}
function resumeIfClear() {
  const blocked = ['modalOverlay', 'introOverlay', 'endOverlay', 'howOverlay', 'recordsOverlay', 'shareOverlay'].some(id => document.getElementById(id).classList.contains('active'));   // B41: the movement dialog is gone
  state.running = !state.gameEnded && state.speed > 0 && !blocked;
}
function closeRecords() {
  document.getElementById('recordsOverlay').classList.remove('active');
  resumeIfClear();
}

// ---------- the run card (B28) ----------
function runPostText(run) {
  const choice = run.costliest ? run.costliest.text : 'none. Suspiciously clean.';
  const stop = /[.!?]$/.test(choice) ? '' : '.';
  return `I reached ${run.headline} in ${longDate(run.month)} playing SATOSHI INC. Score: ${scoreText(run.score)}. Costliest choice: ${choice}${stop}` + (GAME_URL ? ' ' + GAME_URL : '');   // B41: no movement (D7)
}
function loadImageEl(src) {
  return new Promise(res => {
    if (!src) { res(null); return; }
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });
}
// Wraps text into at most maxLines lines of maxWidth; the last line ends in an ellipsis if cut.
function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  let i = 0;
  for (; i < words.length; i++) {
    const tryLine = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(tryLine).width <= maxWidth) { line = tryLine; continue; }
    if (line) lines.push(line);
    line = words[i];
    while (ctx.measureText(line).width > maxWidth && line.length > 1) line = line.slice(0, -1);   // one very long word
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && line) { lines.push(line); line = ''; i = words.length; }
  if (i < words.length || lines.length > maxLines) {
    lines.length = Math.min(lines.length, maxLines);
    let last = lines[lines.length - 1];
    while (last.length && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
    lines[lines.length - 1] = last.replace(/[\s,.;:]+$/, '') + '…';
  }
  return lines;
}
async function drawRunCard(canvas, run) {
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.all([
        document.fonts.load('700 60px "Zilla Slab"'), document.fonts.load('500 30px "Zilla Slab"'),
        document.fonts.load('400 28px "Alegreya Sans"'), document.fonts.load('700 28px "Alegreya Sans"')
      ]);
      await document.fonts.ready;
    }
  } catch (e) { /* fonts unavailable: the fallbacks below draw instead */ }
  const css = getComputedStyle(document.documentElement);
  const tok = (n, d) => (css.getPropertyValue(n) || '').trim() || d;
  const C = { graphite: tok('--graphite', '#1c1a17'), panel: tok('--panel', '#24211d'), line: tok('--line', '#3b362f'), paper: tok('--paper', '#e9e2d6'), dim: tok('--dim', '#a69d90'), teal: tok('--teal', '#6e9a9e'), orange: tok('--orange', '#f2931c'), good: tok('--good', '#8fb07a'), bad: tok('--bad', '#d97a62'), warn: tok('--warn', '#d8a24a') };
  const HEAD = '"Zilla Slab", Georgia, serif', UI = '"Alegreya Sans", "Segoe UI", sans-serif';
  const W = 1200, H = 675;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = C.graphite; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.teal; ctx.fillRect(0, 0, W, 6);
  // Ending art, a square on the left
  const art = 579, ax = 48, ay = 48;
  ctx.fillStyle = C.panel; ctx.fillRect(ax, ay, art, art);
  const path = run.key ? ENDING_IMAGES[run.key] : null;
  const img = await loadImageEl(path && illustrationExists(path) ? path : null);
  if (img) { ctx.imageSmoothingEnabled = false; ctx.drawImage(img, ax, ay, art, art); }
  ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.strokeRect(ax + 1, ay + 1, art - 2, art - 2);
  // Right-hand column
  const x = 675, w = W - x - 56;
  let y = 58;
  ctx.textBaseline = 'top';
  ctx.fillStyle = C.dim; ctx.font = `500 22px ${UI}`;
  ctx.fillText('Final result', x, y); y += 34;
  let size = 60;
  ctx.font = `700 ${size}px ${HEAD}`;
  while (size > 34 && ctx.measureText(run.headline).width > w) { size -= 2; ctx.font = `700 ${size}px ${HEAD}`; }
  ctx.fillStyle = run.type === 'good' ? C.good : run.type === 'bad' ? C.bad : C.warn;
  const hl = wrapLines(ctx, run.headline, w, 2);
  hl.forEach(l => { ctx.fillText(l, x, y); y += size * 1.08; });
  y += 6;
  ctx.fillStyle = C.paper; ctx.font = `400 28px ${UI}`;
  ctx.fillText(`Reached ${longDate(run.month)}`, x, y); y += 36;
  y += 8;   // B41: the movement line is gone (D7); its space is kept small
  // Stats row: adoption, Focus, score
  ctx.strokeStyle = C.line; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  y += 14;
  const stats = [[run.adoptionText, 'Adoption', C.orange], [run.focusText, 'Focus', C.teal], [(run.capturePeak || 0) + '%', 'Capture peak', C.bad], [scoreText(run.score), 'Score', C.paper]];   // B38: Capture peak added
  const colW = w / stats.length;   // B38: was w / 3
  stats.forEach((s, i) => {
    ctx.fillStyle = s[2]; ctx.font = `700 40px ${UI}`;
    ctx.fillText(s[0], x + i * colW, y);
    ctx.fillStyle = C.dim; ctx.font = `400 20px ${UI}`;
    ctx.fillText(s[1], x + i * colW, y + 46);
  });
  y += 82;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  y += 20;
  // Costliest choice
  ctx.fillStyle = C.teal; ctx.font = `700 24px ${UI}`;
  ctx.fillText('Costliest choice:', x, y); y += 34;
  ctx.fillStyle = C.paper; ctx.font = `400 26px ${UI}`;
  const foot = H - 48 - 34;
  const maxLines = Math.max(1, Math.floor((foot - 16 - y) / 32));
  wrapLines(ctx, costliestLine(run), w, Math.min(4, maxLines)).forEach(l => { ctx.fillText(l, x, y); y += 32; });
  // Foot: the game's name, SATOSHI INC., and the address, when there is one
  ctx.fillStyle = C.paper; ctx.font = `700 32px ${HEAD}`;
  ctx.fillText('SATOSHI INC.', x, foot);
  if (GAME_URL) { ctx.fillStyle = C.dim; ctx.font = `400 22px ${UI}`; ctx.fillText(GAME_URL, x + ctx.measureText('SATOSHI INC.').width + 40, foot + 8); }
  return canvas;
}
async function openShareCard() {
  if (!_lastRun) return;
  const run = Object.assign({}, _lastRun, {
    adoptionText: document.getElementById('endAdoption').textContent,
    focusText: document.getElementById('endFocus').textContent
  });
  _lastRun.card = run;
  document.getElementById('shareFallback').hidden = true;
  document.getElementById('shareStatus').textContent = 'Drawing the card...';
  document.getElementById('shareText').value = runPostText(run);
  const canvas = document.getElementById('shareCanvas');
  canvas.setAttribute('aria-label', `Run card: ${run.headline}, reached ${longDate(run.month)}, score ${scoreText(run.score)}. Costliest choice: ${costliestLine(run)}`);
  document.getElementById('shareOverlay').classList.add('active');
  await drawRunCard(canvas, run);
  canvas.dataset.ready = '1';
  document.getElementById('shareStatus').textContent = '';
}
function closeShareCard() {
  document.getElementById('shareOverlay').classList.remove('active');
  document.getElementById('shareCanvas').dataset.ready = '';
  resumeIfClear();
}
function downloadShareCard() {
  const canvas = document.getElementById('shareCanvas');
  const status = document.getElementById('shareStatus');
  const name = `satoshi-run-${(_lastRun && _lastRun.key) || 'run'}.png`;
  try {
    canvas.toBlob(b => {
      if (!b) { status.textContent = 'The image could not be made in this browser.'; return; }
      const url = URL.createObjectURL(b);
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      status.textContent = `Saved as ${name}.`;
    }, 'image/png');
  } catch (e) {
    status.textContent = 'The image could not be saved here (opened from a file?). Try a screenshot instead.';
  }
}
async function copyPostText() {
  const text = runPostText((_lastRun && _lastRun.card) || _lastRun);
  const ta = document.getElementById('shareText');
  const status = document.getElementById('shareStatus');
  ta.value = text;
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('no clipboard');
    await navigator.clipboard.writeText(text);
    status.textContent = 'Post text copied.';
  } catch (e) {
    document.getElementById('shareFallback').hidden = false;
    status.textContent = 'Copying was blocked. Select the text below and copy it.';
    ta.focus();
    ta.select();
  }
}

// ---------- the breakdown before the secret ending (B17) ----------
// About 7 seconds, skippable with any key or click; reduced motion holds one static
// "corrupted" frame for 2 seconds instead. CSS transforms and filters only. The
// interface stays broken behind the end card and is restored by Restart (hardReset).
const _bd = { active: false, running: false, timers: [], raf: null, done: null, onSkip: null };
function reducedMotion() {
  return HAS_REAL_DOM && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function bdAt(ms, fn) { _bd.timers.push(setTimeout(fn, ms)); }
function bdTicker() {
  if (_wireAnim) { _wireAnim.onfinish = null; _wireAnim.cancel(); _wireAnim = null; }
  const head = escapeHtml(secretText('headline'));
  document.getElementById('tickerTrack').innerHTML = Array(30).fill(`<span class="wire-item ngu-item">${head}</span>`).join('');
}
function bdCorruptedFrame() {
  document.body.classList.add('ngu', 'ngu-final');
  document.getElementById('hPrice').textContent = '$Infinity';
  document.getElementById('adoptionVal').textContent = 'NaN%';
  document.getElementById('adoptionFill').style.width = '100%';
  document.getElementById('focusVal').textContent = 'NaN';
  document.getElementById('focusFill').style.width = '420%';
  document.getElementById('regionCards').classList.add('ngu-jitter');
  document.querySelectorAll('#regionCards .region-card').forEach(c => c.classList.add('ngu-fall'));
  document.getElementById('mapFrame').classList.add('ngu-smear');
  bdTicker();
  document.getElementById('nguError').hidden = false;
}
function runBreakdown(done) {
  if (!HAS_REAL_DOM) { done(); return; }
  // The run is over: a dispatch opened earlier in the same tick would hide the breakdown.
  ['modalOverlay', 'howOverlay'].forEach(id => document.getElementById(id).classList.remove('active'));
  render();   // one last true frame (the run ended inside tick(), before its render), then rendering stops
  _bd.active = true; _bd.running = true; _bd.done = done;
  _bd.onSkip = e => { if (e && e.type === 'keydown') e.preventDefault(); finishBreakdown(); };
  document.addEventListener('keydown', _bd.onSkip, true);
  document.addEventListener('pointerdown', _bd.onSkip, true);
  if (reducedMotion()) {
    document.body.classList.add('ngu-static');
    bdCorruptedFrame();
    bdAt(2000, finishBreakdown);
    return;
  }
  document.body.classList.add('ngu');
  bdTicker();
  const priceEl = document.getElementById('hPrice');
  const start = performance.now();
  const climb = now => {
    const t = (now - start) / 1000;
    if (t >= 2.4) return;
    const v = Math.pow(10, 2 + t * 2.4);
    priceEl.textContent = '$' + Math.floor(v).toLocaleString('en-US');
    _bd.raf = requestAnimationFrame(climb);
  };
  _bd.raf = requestAnimationFrame(climb);
  bdAt(2500, () => { priceEl.textContent = '$99,999,999'; });
  bdAt(3300, () => { priceEl.textContent = '$1e+21'; });
  bdAt(4100, () => { priceEl.textContent = '$Infinity'; });
  const ad = document.getElementById('adoptionVal');
  bdAt(800, () => { ad.textContent = '100.0%'; document.getElementById('adoptionFill').style.width = '100%'; });
  bdAt(2500, () => { ad.textContent = '100.0000001%'; });
  bdAt(4100, () => { ad.textContent = 'NaN%'; });
  const ff = document.getElementById('focusFill');
  bdAt(300, () => { document.body.classList.add('ngu-focus'); ff.style.width = '100%'; document.getElementById('focusVal').textContent = '100'; });
  bdAt(1600, () => { ff.style.width = '170%'; document.getElementById('focusVal').textContent = '170'; });
  bdAt(3000, () => { ff.style.width = '420%'; document.getElementById('focusVal').textContent = 'NaN'; });
  bdAt(700, () => document.getElementById('regionCards').classList.add('ngu-jitter'));
  bdAt(2000, () => document.getElementById('mapFrame').classList.add('ngu-smear'));
  document.querySelectorAll('#regionCards .region-card').forEach((c, i) => bdAt(3200 + i * 220, () => c.classList.add('ngu-fall')));
  bdAt(5400, () => { document.getElementById('nguError').hidden = false; });
  bdAt(7000, finishBreakdown);
}
function bdStopTimers() {
  _bd.timers.forEach(clearTimeout); _bd.timers = [];
  if (_bd.raf) { cancelAnimationFrame(_bd.raf); _bd.raf = null; }
  if (_bd.onSkip) {
    document.removeEventListener('keydown', _bd.onSkip, true);
    document.removeEventListener('pointerdown', _bd.onSkip, true);
    _bd.onSkip = null;
  }
}
function finishBreakdown() {
  if (!_bd.running) return;
  bdStopTimers();
  _bd.running = false;
  bdCorruptedFrame();   // a skip lands on the same broken interface the full sequence ends on
  const d = _bd.done; _bd.done = null;
  if (d) d();
  const held = _pendingToasts; _pendingToasts = [];
  held.forEach(t => showToast(t[0], t[1]));
}
function restoreBreakdown() {
  if (!HAS_REAL_DOM) return;
  const was = _bd.active;
  bdStopTimers();
  _bd.active = false; _bd.running = false; _bd.done = null;
  document.body.classList.remove('ngu', 'ngu-final', 'ngu-focus', 'ngu-static');
  document.getElementById('regionCards').classList.remove('ngu-jitter');
  document.querySelectorAll('#regionCards .ngu-fall').forEach(c => c.classList.remove('ngu-fall'));
  document.getElementById('mapFrame').classList.remove('ngu-smear');
  document.getElementById('nguError').hidden = true;
  document.getElementById('focusFill').style.width = '';
  document.getElementById('adoptionFill').style.width = '';
  if (was && typeof wireSetMode === 'function') wireSetMode(_wireReduced);
}

// ---------- wiring ----------
if (HAS_REAL_DOM) {
  document.getElementById('recordsBtn').addEventListener('click', () => { sound.click(); openRecords('scores'); });
  document.getElementById('endRecordsBtn').addEventListener('click', () => { sound.click(); openRecords('scores'); });
  document.getElementById('recordsClose').addEventListener('click', () => { sound.click(); closeRecords(); });
  RECORD_TABS.forEach(t => document.getElementById('recTab-' + t).addEventListener('click', () => setRecordsTab(t)));
  document.querySelector('.records-tabs').addEventListener('keydown', e => {
    const i = RECORD_TABS.indexOf(_recordsTab);
    let n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % RECORD_TABS.length;
    else if (e.key === 'ArrowLeft') n = (i + RECORD_TABS.length - 1) % RECORD_TABS.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = RECORD_TABS.length - 1;
    if (n === null) return;
    e.preventDefault();
    setRecordsTab(RECORD_TABS[n], true);
  });
  document.getElementById('clearRecordsBtn').addEventListener('click', () => {
    document.getElementById('clearRecordsBtn').hidden = true;
    document.getElementById('clearConfirm').hidden = false;
    document.getElementById('clearNo').focus();
  });
  document.getElementById('clearNo').addEventListener('click', () => {
    document.getElementById('clearConfirm').hidden = true;
    document.getElementById('clearRecordsBtn').hidden = false;
    document.getElementById('clearRecordsBtn').focus();
  });
  document.getElementById('clearYes').addEventListener('click', () => {
    clearRecords();
    document.getElementById('clearConfirm').hidden = true;
    document.getElementById('clearRecordsBtn').hidden = false;
    setRecordsTab(_recordsTab);
    document.getElementById('recordsStatus').textContent = 'Records cleared.';
    document.getElementById('clearRecordsBtn').focus();
  });
  const ini = document.getElementById('initialsInput');
  ini.addEventListener('input', () => {
    const v = ini.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
    if (v !== ini.value) ini.value = v;
  });
  ini.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveInitials(); } });
  document.getElementById('initialsSave').addEventListener('click', saveInitials);
  document.getElementById('initialsSkip').addEventListener('click', skipInitials);
  document.getElementById('shareBtn').addEventListener('click', () => { sound.click(); openShareCard(); });
  document.getElementById('shareClose').addEventListener('click', () => { sound.click(); closeShareCard(); });
  document.getElementById('shareDownload').addEventListener('click', downloadShareCard);
  document.getElementById('shareCopy').addEventListener('click', copyPostText);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('shareOverlay').classList.contains('active')) closeShareCard();
    else if (document.getElementById('recordsOverlay').classList.contains('active')) closeRecords();
  });
}

// B41: the B34 movement choice (MOVEMENT_INFO, chooseMovement, requestMovement, the header chip and dialog) is removed (D7).

// ============================================================   // B44
// B44: PHONES AND TABLETS BY TOUCH (display only; the simulator's DOM stub skips all of it)
// ============================================================   // B44
// B44: on phones the bottom bar's Map button closes the sheet; Menu, Threats and Timeline open it as a full-height sheet.
let _paneBeforeAway = null;   // B44: the pane shown before the dispatch's Menu button opened the menu sheet
function setPane(name) {   // B44
  if (!HAS_REAL_DOM) return;   // B44
  document.body.dataset.pane = name;   // B44
  document.querySelectorAll('.switch-btn').forEach(b => { const on = b.dataset.pane === name; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); });   // B44
}   // B44
// B44: under 900 px a swipe on an open card (dispatch, intro, How to win, Records, Share, end) or on the phone sheet scrolls
// B44: that card or sheet only: at its ends, or where nothing scrolls, the swipe stops instead of moving the page behind (F9).
// B44: (Locking the page's overflow instead made the body the scroller, and the sticky header then scrolled away.)
let _touchY = 0;   // B44
function touchScroller(t) {   // B44: the card or sheet a touch is on, if any
  const ov = t.closest && t.closest('.modal-overlay.active:not(.dispatch-away)');   // B44
  if (ov) return ov;   // B44
  const pane = t.closest && t.closest('.pane');   // B44
  return pane && phoneLayout() && document.body.dataset.pane !== 'map' ? pane : null;   // B44
}   // B44
if (HAS_REAL_DOM) {   // B44
  document.addEventListener('touchstart', e => { if (e.touches.length) _touchY = e.touches[0].clientY; }, { passive: true });   // B44
  document.addEventListener('touchmove', e => {   // B44
    if ((window.innerWidth >= 900 && !phoneL()) || e.touches.length !== 1 || !e.cancelable) return;   // B44   // B50: phones in landscape at any width
    const box = touchScroller(e.target);   // B44
    if (!box) return;   // B44
    const y = e.touches[0].clientY, dy = y - _touchY; _touchY = y;   // B44
    let sc = e.target;   // B44: the nearest element inside the card that can scroll
    while (sc && sc !== box.parentElement && !(sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;   // B44
    if (!sc || sc === box.parentElement) { e.preventDefault(); return; }   // B44: nothing to scroll here
    if ((dy > 0 && sc.scrollTop <= 0) || (dy < 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1)) e.preventDefault();   // B44: at an end
  }, { passive: false });   // B44
}   // B44
const TOUCH_MQ = '(hover: none), (pointer: coarse)';   // B44: never true with a mouse
function touchScreen() { return HAS_REAL_DOM && window.matchMedia(TOUCH_MQ).matches; }   // B44
// B44: text a mouse sees in a title tooltip is shown on a tap instead (F7): anything with a title that is not, or is not inside,
// B44: an enabled button (an enabled button's own label already says what it does).
let _tipEl = null, _tipTimer = null;   // B44
function hideTouchTip() { if (_tipEl) _tipEl.hidden = true; }   // B44
function showTouchTip(text, anchor) {   // B44
  if (!_tipEl) { _tipEl = document.createElement('div'); _tipEl.className = 'touch-tip'; _tipEl.setAttribute('role', 'status'); document.body.appendChild(_tipEl); }   // B44
  _tipEl.textContent = text; _tipEl.hidden = false;   // B44
  const r = anchor.getBoundingClientRect(), w = _tipEl.offsetWidth, h = _tipEl.offsetHeight;   // B44
  _tipEl.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';   // B44
  _tipEl.style.top = (r.bottom + 8 + h <= window.innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px';   // B44
  clearTimeout(_tipTimer); _tipTimer = setTimeout(hideTouchTip, 4500);   // B44
}   // B44
if (HAS_REAL_DOM) {   // B44
  document.addEventListener('click', e => {   // B44
    hideTouchTip();   // B44
    if (!touchScreen() || !e.target.closest) return;   // B44
    const el = e.target.closest('[title]'), btn = e.target.closest('button');   // B44
    if (!el || !el.title || (btn && btn.getAttribute('aria-disabled') !== 'true')) return;   // B44
    showTouchTip(el.title, el);   // B44
  }, true);   // B44
  // B44: More (phones): opens and closes the row with How to win, Records, Sound, Music and Restart (F3)
  const more = document.getElementById('moreBtn');   // B44
  if (more) more.addEventListener('click', () => {   // B44
    const ctl = more.parentElement, open = !ctl.classList.contains('more-open');   // B44
    ctl.classList.toggle('more-open', open);   // B44
    more.setAttribute('aria-expanded', String(open));   // B44
    sound.click();   // B44
    if (modalOpenNow()) placeDispatchOverlay();   // B44: the header changed height
  });   // B44
  // B44: leaving the phone layout (a resized window) never leaves every pane hidden
  window.addEventListener('resize', () => { if (!phoneLayout() && document.body.dataset.pane === 'map') setPane('menu'); });   // B44
  // B44: the initials input stays in view above the on-screen keyboard (F10); the hint says tap, not Enter, on touch (F8)
  const ini = document.getElementById('initialsInput');   // B44
  const keepIni = () => { if (document.activeElement === ini && touchScreen()) ini.scrollIntoView({ block: 'center' }); };   // B44
  ini.addEventListener('focus', () => { setTimeout(keepIni, 350); });   // B44
  if (window.visualViewport) window.visualViewport.addEventListener('resize', keepIni);   // B44
  window.addEventListener('resize', keepIni);   // B44
  if (touchScreen()) document.getElementById('initialsHint').textContent = 'Three letters, A to Z. Then tap Save.';   // B44
  if (phoneLayout()) setPane('map');   // B44: phones open on the map; the menu is behind its button
}   // B44
// ============================================================
// BOOT
// ============================================================
render();
scheduleTicks();   // B40: was setInterval(tick, TICK_MS)
if (HAS_REAL_DOM) {
  sound.syncButton();   // the remembered Sound choice
  syncOverlays();
  startWire();
}

// ============================================================   // B50
// B50: PHONES IN LANDSCAPE (display only; the simulator's DOM stub skips all of it)
// ============================================================   // B50
// B50: a touch screen 500 px tall or less (PHONE_L_MQ) gets a full-screen map with everything on one screen: a slim top bar,
// B50: the gauges in a left column, the buttons the moment needs in a right column, the wire with Menu, Threats and Log along
// B50: the foot, and panels that slide in over the right half. The existing elements are moved into those places (and put
// B50: back when the layout is left), so every render function and handler keeps working on the same nodes.
// B50: phones held upright see the rotate card instead (CSS); the game waits paused under it and resumes at its old speed.
var _b50Ready = false, _b50On = false, _b50Moves = [], _b50Held = null;   // B50
const PHONE_P_MQ = '(pointer: coarse) and (max-width: 599px) and (orientation: portrait)';   // B50: the same query shows the rotate card
const B50_CLOSE_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';   // B50
function b50Div(id, cls, html) { const e = document.createElement('div'); e.id = id; e.className = cls; if (html) e.innerHTML = html; return e; }   // B50
// B50 (B48): each region's zone, an invisible polygon under the pins, opens the region (desktop and phones alike)
function b50MapZones() {   // B50
  if (!HAS_REAL_DOM || document.getElementById('zonesLayer')) return;   // B50: built once
  const svg = document.getElementById('mapSvg'), labels = document.getElementById('labelsLayer');   // B50
  if (!svg || !labels) return;   // B50
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');   // B50
  g.id = 'zonesLayer';   // B50
  g.innerHTML = baseRegions.map(r => `<polygon class="zone" data-region="${r.id}" points="${r.zone}"/>`).join('');   // B50
  svg.insertBefore(g, labels);   // B50
}   // B50
function b50Build() {   // B50: the phone-landscape containers, made the first time the layout is needed
  const lay = document.getElementById('layout');   // B50
  lay.appendChild(b50Div('b50Left', 'b50-col b50-left'));   // B50: gauges
  lay.appendChild(b50Div('b50Right', 'b50-col b50-right', '<div class="b50-acts" id="b50Acts"></div>'));   // B50: the buttons the moment needs
  lay.appendChild(b50Div('b50Bottom', 'b50-bottom'));   // B50: the wire, then Menu, Threats and Log
  lay.appendChild(b50Div('b50Sheet', 'b50-sheet', `<button class="b50-close" id="b50SheetClose" type="button" aria-label="Close the panel">${B50_CLOSE_SVG}</button>`));   // B50: the half-screen panel
  lay.appendChild(b50Div('b50Region', 'b50-region', `<button class="b50-close" id="b50RegionClose" type="button" aria-label="Close the region card">${B50_CLOSE_SVG}</button>`));   // B50: the region card
  lay.appendChild(b50Div('b50MorePop', 'b50-more-pop'));   // B50: More's popover
  document.getElementById('b50Region').hidden = true;   // B50
  document.getElementById('b50MorePop').hidden = true;   // B50
  document.getElementById('b50MorePop').setAttribute('role', 'group');   // B50
  document.getElementById('b50MorePop').setAttribute('aria-label', 'More');   // B50
  document.getElementById('b50SheetClose').addEventListener('click', () => { setPane('map'); sound.click(); });   // B50
  document.getElementById('b50RegionClose').addEventListener('click', () => { state.selectedRegion = null; sound.click(); render(); });   // B50
  document.getElementById('b50Acts').addEventListener('click', e => {   // B50: Defend the protocol and Counter FUD, as the menu's own buttons do
    const act = e.target.closest && e.target.closest('button[data-act="pleb"]');   // B50
    if (!act || state.satoshiActive) return;   // B50
    if (!useAction(act.dataset.id)) sound.bad();   // B50
    render();   // B50
  });   // B50
  _b50Ready = true;   // B50
}   // B50
function b50Moves() {   // B50: [element, where it goes]; the order inside each container is the order here
  const q = s => document.querySelector(s), L = q('#b50Left'), R = q('#b50Right'), B = q('#b50Bottom'), S = q('#b50Sheet'), P = q('#b50MorePop');   // B50
  return [[q('.gauge-adoption'), L], [q('.gauge-focus'), L], [q('#captureBar'), L], [q('#satoshiRisks'), L], [q('#satoshiMsg'), L], [q('#exposureEta'), L], [q('.vital-row'), L],   // B50
    [q('#satoshiActions'), R],   // B50: before the pleb buttons
    [q('#wire'), B], [q('.mobile-switch'), B],   // B50
    [q('#menuPanel'), S], [q('#threatPanel'), S], [q('#paneTimeline'), S],   // B50
    [q('#regionInfo'), q('#b50Region')],   // B50
    [q('#howBtn'), P], [q('#recordsBtn'), P], [q('#soundBtn'), P], [q('#musicBtn'), P], [q('#resetBtn'), P],   // B50
    [q('#regionCards'), q('#eventLog'), 'before']];   // B50: the compact region list heads the Log panel
}   // B50
function b50Enter() {   // B50
  if (!_b50Ready) b50Build();   // B50
  _b50Moves = b50Moves().filter(m => m[0] && m[1]).map(([el, to, how]) => {   // B50
    const ph = document.createComment('b50');   // B50: marks where the element goes back to
    el.parentNode.insertBefore(ph, el);   // B50
    if (how === 'before') to.parentNode.insertBefore(el, to); else if (to.id === 'b50Right') to.insertBefore(el, to.firstChild); else to.appendChild(el);   // B50
    return { el, ph };   // B50
  });   // B50
  const log = document.querySelector('.switch-btn[data-pane="timeline"]');   // B50
  if (log) log.firstChild.nodeValue = 'Log';   // B50: a short label in the bottom bar
  const ctl = document.querySelector('.header-controls');   // B50
  if (ctl) { ctl.classList.remove('more-open'); document.getElementById('moreBtn').setAttribute('aria-expanded', 'false'); }   // B50
  setPane('map');   // B50: the panels start closed
}   // B50
function b50Exit() {   // B50
  _b50Moves.slice().reverse().forEach(({ el, ph }) => { if (ph.parentNode) { ph.parentNode.insertBefore(el, ph); ph.remove(); } });   // B50
  _b50Moves = [];   // B50
  const log = document.querySelector('.switch-btn[data-pane="timeline"]');   // B50
  if (log) log.firstChild.nodeValue = 'Timeline';   // B50
  b50ClosePop();   // B50
  const tb = document.querySelector('.switch-btn[data-pane="threats"] .b50-count');   // B50
  if (tb) tb.hidden = true;   // B50
  if (!phoneLayout() && document.body.dataset.pane === 'map') setPane('menu');   // B50: never leave every pane hidden
}   // B50
function b50Layout() {   // B50: switch the layout on or off as the screen changes
  if (!HAS_REAL_DOM) return;   // B50
  const on = phoneL();   // B50
  document.documentElement.classList.toggle('phone-l', on);   // B50
  if (on === _b50On) return;   // B50
  _b50On = on;   // B50
  if (on) b50Enter(); else b50Exit();   // B50
  if (modalOpenNow()) placeDispatchOverlay();   // B50
  render();   // B50
}   // B50
// B50: the menu panel's tiles scroll under its sticky detail panel: scroll just enough that the chosen tile shows above it
function b50ClearTile(id) {   // B50
  const body = document.getElementById('menuBody'), md = body && body.querySelector('.menu-detail');   // B50
  const t = id && body && body.querySelector('[data-upg="' + id + '"]');   // B50
  if (!t || !md) return;   // B50
  const tb = t.getBoundingClientRect(), mb = md.getBoundingClientRect(), bb = body.getBoundingClientRect();   // B50
  if (tb.bottom > mb.top - 6) body.scrollTop += tb.bottom - mb.top + 6;   // B50
  else if (tb.top < bb.top) body.scrollTop -= bb.top - tb.top + 6;   // B50
}   // B50
function b50ClosePop() {   // B50
  const pop = document.getElementById('b50MorePop'), ctl = document.querySelector('.header-controls'), more = document.getElementById('moreBtn');   // B50
  if (pop) pop.hidden = true;   // B50
  if (ctl) ctl.classList.remove('more-open');   // B50
  if (more) more.setAttribute('aria-expanded', 'false');   // B50
}   // B50
// B50: what render() refreshes in the phone-landscape layout: the pleb buttons in the right column, the Threats count, the region card
function b50Sync() {   // B50
  if (!_b50Ready || !_b50On) return;   // B50
  const acts = document.getElementById('b50Acts');   // B50
  setHtmlKeepFocus(acts, 'b50acts', state.satoshiActive ? '' : ACTIONS.map(a => {   // B50: the same buttons and rules as the menu's Instant row
    const cd = state.cooldowns[a.id] || 0, canAfford = state.conviction >= a.cost;   // B50
    return actionButton('pleb', a, cd, cd <= 0 && canAfford, canAfford);   // B50
  }).join(''));   // B50
  const sw = document.querySelector('.switch-btn[data-pane="threats"]');   // B50
  if (sw) {   // B50: Threats shows how many Tests are announced
    let b = sw.querySelector('.b50-count');   // B50
    if (!b) { b = document.createElement('span'); b.className = 'tab-badge num b50-count'; sw.appendChild(b); }   // B50
    const n = announcedTests().length;   // B50
    if (b.textContent !== String(n)) b.textContent = String(n);   // B50
    b.hidden = n === 0;   // B50
    sw.setAttribute('aria-label', n ? `Threats, ${n} announced` : 'Threats');   // B50
  }   // B50
  document.getElementById('b50Region').hidden = !state.selectedRegion;   // B50
  document.getElementById('b50Left').classList.toggle('sat-on', !!state.satoshiActive);   // B50: Exposure and its lines show only while Satoshi is active
}   // B50
function b50Rotate(upright) {   // B50: the rotate card pauses the game and gives back the speed it had
  if (upright && !_b50Held) { _b50Held = { speed: state.speed, last: _lastSpeed }; if (state.speed > 0) setSpeed(0); }   // B50
  else if (!upright && _b50Held) { const h = _b50Held; _b50Held = null; if (h.speed > 0) setSpeed(h.speed); _lastSpeed = h.last; }   // B50
}   // B50
if (HAS_REAL_DOM) {   // B50
  b50MapZones();   // B50
  // B50 (B48): a pin or a zone opens its region (on desktop the panel under the cards, on phones the region card); on phones in
  // B50: landscape a tap on the map first closes an open panel, and a tap on open sea closes the region card
  document.getElementById('mapWall').addEventListener('click', e => {   // B50
    if (!e.target.closest) return;   // B50
    if (phoneL() && document.body.dataset.pane !== 'map') { setPane('map'); sound.click(); return; }   // B50
    const hit = e.target.closest('#mapSvg [data-region]');   // B50
    if (!hit) { if (phoneL() && state.selectedRegion && e.target.closest('#mapFrame')) { state.selectedRegion = null; render(); } return; }   // B50
    const id = hit.dataset.region;   // B50
    state.selectedRegion = state.selectedRegion === id ? null : id;   // B50
    sound.click();   // B50
    render();   // B50
    const info = document.getElementById('regionInfo');   // B50
    if (state.selectedRegion && !phoneL() && info && info.scrollIntoView) info.scrollIntoView({ block: 'nearest' });   // B50 (B48): the panel scrolls into view when opened
  });   // B50
  // B50: More's popover on phones in landscape (B44's More still shows the row on the other phone layouts)
  document.getElementById('moreBtn').addEventListener('click', () => {   // B50: runs after B44's handler, which has toggled more-open
    if (!_b50On) return;   // B50
    const open = document.querySelector('.header-controls').classList.contains('more-open');   // B50
    document.getElementById('b50MorePop').hidden = !open;   // B50
  });   // B50
  document.addEventListener('click', e => {   // B50: a tap outside the popover closes it; so does choosing How to win, Records or Restart
    if (!_b50On || !e.target.closest) return;   // B50
    const pop = document.getElementById('b50MorePop');   // B50
    if (!pop || pop.hidden) return;   // B50
    if (e.target.closest('#moreBtn')) return;   // B50
    if (!e.target.closest('#b50MorePop') || e.target.closest('#howBtn, #recordsBtn, #resetBtn')) b50ClosePop();   // B50
  }, true);   // B50
  const mqL = window.matchMedia(PHONE_L_MQ), mqP = window.matchMedia(PHONE_P_MQ);   // B50
  const onL = () => b50Layout(), onP = () => b50Rotate(mqP.matches);   // B50
  if (typeof mqL.addEventListener === 'function') { mqL.addEventListener('change', onL); mqP.addEventListener('change', onP); } else { mqL.addListener(onL); mqP.addListener(onP); }   // B50
  window.addEventListener('resize', () => { b50Layout(); b50Rotate(mqP.matches); });   // B50: some browsers send only the resize
  b50Layout();   // B50
  b50Rotate(mqP.matches);   // B50
}   // B50
