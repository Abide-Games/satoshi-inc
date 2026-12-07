// events.js -- ACTIONS, HISTORY, RANDOM_EVENTS, UPGRADES (the menu), TRACKS, DRIFT_TRAITS, SATOSHI_ACTIONS.
// Split from SATOSHI_v0.12_NO_IMAGES.html on 2026-08-01. No behavioural changes.
// Loaded after characters.js (RANDOM_EVENTS entries call charIntro() at runtime).
// B32 (2026-11-17): REGIONAL_ACTIONS and four of the six ACTIONS removed; the
// menu (UPGRADES as tracks and levels), TRACKS and DRIFT_TRAITS added. The
// mechanics live in game.js; every new number lives in B32_TUNING below.

// ============================================================
// B32 TUNING CONSTANTS: provisional numbers for the menu, the living map and
// network drift (B32, 2026-11-17). Every new B32 number lives here so the
// balance prompt can find and change it in one place.
// ============================================================
const B32_TUNING = {
  // Defences: effective Focus added per owned level of a track whose helps list names the Test.
  DEFENCE_BONUS_PER_LEVEL: 5.5,      // provisional; B41 tuning pass 4 (c4b): was 4 (income-scaled event costs cut skilled Tests won to 69 to 73%); B42 pass 3 (p3b): was 5 (D8's scaled drift reversals cut skilled Tests won to 83%)
  // Crackdowns
  CRACKDOWN_DRAG: 0.2,               // a region's convergence rate is multiplied by this while under crackdown (provisional)
  CRACKDOWN_MONTHS: 12,              // a landing regulatory strike closes one region for this many game months
  // Events reshaping the menu (game months each mod lasts; discounts are fractions of the cost)
  MOD_HALF_PRICE: 0.5,               // "half price"
  MOD_CURRENCY_CRISIS_MONTHS: 24,    // remittance and mobile levels half price
  MOD_EXCHANGE_HACK_MONTHS: 12,      // self-custody levels half price
  MOD_EXCHANGE_HACK_LOCK_MONTHS: 6,  // peer-to-peer markets cannot be bought
  MOD_REGULATORY_MONTHS: 12,         // local defence levels half price
  MOD_SPAM_MONTHS: 24,               // filter discipline levels half price
  // Network drift
  DRIFT_FIRST_MIN: 18,               // first drift 18 to 30 months after Satoshi steps away
  DRIFT_FIRST_SPAN: 12,
  DRIFT_GAP_MIN: 18,                 // each next drift 18 to 30 months after the last
  DRIFT_GAP_SPAN: 12,
  DRIFT_HELPFUL_HIGH: 0.70,          // chance a drift is helpful at high Focus
  DRIFT_HELPFUL_MID: 0.50,           // at mid Focus
  DRIFT_HELPFUL_LOW: 0.25,           // at low Focus
  DRIFT_EDUCATION_SHIFT: 0.05,       // each owned Education level moves the chance this far towards helpful
  DRIFT_REVERSE_BASE: 10,            // Conviction to reverse the first harmful trait
  DRIFT_REVERSE_STEP: 5,             // added for each reversal already made this run
  DRIFT_FREE_FALLBACK_DISCOUNT: 0.5, // "free next level" when that level is locked: this discount instead
  DRIFT_FREE_FALLBACK_MONTHS: 24,    // for this many months
  DRIFT_HELPFUL_DISCOUNT_MONTHS: 24, // privacy push and corner shops: half price for this long
  DRIFT_CUSTODIAL_APP_ADOPTION: 3,   // harmful trait 1: adoption now
  DRIFT_SPAM_FAD_FOCUS: 4,           // harmful trait 2: Focus lost now
  DRIFT_SPAM_FAD_WEIGHT: 2,          // harmful trait 2: spam events this many times as likely while active
  DRIFT_PRICE_ONLY_FOCUS_PER_MONTH: 0.3, // harmful trait 3: Focus lost each game month while active
  DRIFT_MEME_CULT_ADOPTION: 2,       // harmful trait 4: adoption now
  DRIFT_MEME_CULT_FOCUS_PER_MONTH: 0.2,  // harmful trait 4: Focus lost each game month while active
  DRIFT_INFLUENCER_ADOPTION: 2,      // harmful trait 5: adoption now
  DRIFT_FEES_SCAM_FOCUS: 3,          // harmful trait 6: Focus lost now
  DRIFT_FEES_SCAM_INCOME_CUT: 0.10,  // harmful trait 6: Conviction income cut while active
  // On-ramps 1's exchange-hack risk: the exchange hack pool's draw weight is multiplied by
  // this while exchanges-emerge is owned (B32 tuning prompt, provisional).
  EXCHANGE_HACK_WEIGHT: 1.5,
  // Ending gates (B32 tuning prompt): at 80% adoption with Focus at or above
  // ENDING_HOLLOW_FOCUS the run waits for nations; below it, PYRRHIC VICTORY. A run that has
  // waited ends at ENDING_FALLBACK_MONTH as BITCOIN STANDARD (Focus at or above the line) or PYRRHIC.
  ENDING_HOLLOW_FOCUS: 50,           // same line as BITCOIN STANDARD's Focus gate
  ENDING_FALLBACK_MONTH: 336,        // end of 2036 (provisional)
  STANDARD_NATIONS: 10,              // reserve nations BITCOIN STANDARD needs (was a literal 6 in endings.js; B32 follow-up: with faster Spread, careless runs reached 80% early and won)
  HYPER_NATIONS: 20,                 // B35 p8: was 12 (longer futures give skilled runs more nations; at 12 skilled HYPERBITCOINISATION was 65%). Before: was 16 (B32 follow-up: Spread brings 80% adoption sooner, with fewer nations by then)                 // reserve nations HYPERBITCOINISATION needs (was 10; B32 tuning pass p10: at 10 skilled play won HYPERBITCOINISATION 75-96% of the time once nations kept pace)
  // Conviction income per game month: CONVICTION_BASE + CONVICTION_PER_ADOPTION x adoption
  // (moved here from game.js; values unchanged from the 2026-11-17 tuning: 0.1 and 0.01)
  CONVICTION_BASE: 0.04,              // B34 tuning p9: was 0.1 (the early-game surplus: at most 15 above what is open in 2012 and 2013)
  CONVICTION_PER_ADOPTION: 0.016,   // B38: was 0.018 (adoption before 2026 now runs higher)
  CONVICTION_PER_ADOPTION_B35: 0.018,    // B35 p3: was 0.012 (adoption before 2026 is now about half, so income fell and skilled Tests won dropped to 84%). B34 tuning p9: was 0.008 (rising costs need more mid-game income); kept history below:    // was 0.01; B32 tuning pass p5, kept to the final set (p10): a little less income at high adoption
  CONVICTION_2020S_MULT: 1,          // B36 (4d, lever 2): Conviction income x this from Jan 2020 to Nov 2026 (new; 1 is neutral)
  // B39: after step-away, monthly income = (INCOME_BASE + INCOME_K x adoption ^ INCOME_EXP) x a Focus multiplier
  // B39: running from INCOME_FOCUS_AT_0 at Focus 0 through 1 at Focus 50 to INCOME_FOCUS_AT_100 at Focus 100.
  INCOME_BASE: 0.27, INCOME_K: 2.0, INCOME_EXP: 0.4,   // B39: K 2.0 (first guess 2.43 left skilled runs with a large surplus)
  INCOME_FOCUS_AT_0: 0.5, INCOME_FOCUS_AT_100: 1.5,   // B39
  MENU_COST_SCALE: 4,      // B39: every menu price x this (prices grew with the income)
  RALLY_COST_SCALE: 4,     // B39: every Test's rally cost x this
  // Repeatables
  COUNTER_FUD_FUD_DROP: 15,          // Counter FUD lowers the FUD meter by this (floor 0)
  COUNTER_FUD_VIBES: 0.2,            // and lifts vibes a little (cap 1)
  COUNTER_FUD_VIBES_MONTHS: 3,       // for at least this many months
  // B31: stackhausen-6102 (the confiscation), adoption lost the moment it fires, by version.
  STACKHAUSEN_6102_WARNED_ADOPTION: 0,   // plebs amplified the 6102 warning: the order finds one treasury and little else
  STACKHAUSEN_6102_UNWARNED_ADOPTION: 3, // nobody moved: trust in Bitcoin as property takes a knock
  // Game-time delays that replaced the real-time setTimeout effects (game months; equal to
  // the old 3 s and 4 s at 6x, where a 600 ms tick is 0.42 game months)
  DELAY_LN_FORCE_CLOSE_MONTHS: 2.1,   // lightning-channels force-close drama (was 3000 ms)
  DELAY_PRIVACY_PUSHBACK_MONTHS: 2.8, // privacy-tools surveillance pushback (was 4000 ms)
  // Region affinities: added to a region's reconcile target multiplier, per owned level of the track
  AFFINITY: {
    // B32 follow-up: an affinity is the only lasting effect of a Spread level (its one-off adoption is
    // averaged back into the regions), so all six were raised. Old values: word of mouth 0.01,
    // on-ramps 0.03, mobile 0.04, merchants 0.03, remittance 0.04, home mining 0.04.
    'word-of-mouth': { pioneer: 0.02, emerging: 0.02, developed: 0.02, petrostate: 0.02, authoritarian: 0.02 },
    'on-ramps': { developed: 0.06, emerging: 0.06 },
    'mobile': { emerging: 0.06, pioneer: 0.06 },
    'merchants': { pioneer: 0.06, developed: 0.06 },
    'remittance': { emerging: 0.06, pioneer: 0.06 },
    'home-mining': { petrostate: 0.08, authoritarian: 0.08 },
    'privacy': { authoritarian: 0.05 }
  },
  // New menu levels (kept upgrade ids keep their own numbers in UPGRADES below).
  //   cost: Conviction; from: first game month it can be bought (24 = Jan 2011);
  //   adoption / focus: one-off change when bought; regions: one-off change to regions of
  //   those types; perMonth: ongoing change each game month while owned; resist: one-off
  //   additions to resistance stats.
  LEVELS: {
    // Spread
    'wom-meetups':     { cost: 10, from: 32,  adoption: 2, focus: 1, perMonth: { adoption: 0.01 } }, // cost was 16 (B32 follow-up: bought in under 2% of skilled runs); B33: from was 60; city meetups ran from 2011
    'wom-media':       { cost: 12, from: 64, adoption: 3, focus: 2, perMonth: { adoption: 0.015 } }, // cost was 10 (B31 ladder: level 3 above level 2's 10); 30 before the B32 follow-up; B33: from was 132; the book-and-long-podcast era starts in 2018 B38: from was 108 (podcasts from 2013 to 2014; fills the 2014 to 2017 gap)
    'onramp-p2p':      { cost: 12, from: 42,  adoption: 6, focus: 1 }, // cost was 18 (B32 follow-up: bought in under 2% of skilled runs); B33: from was 96; peer-to-peer markets from mid-2012
    'onramp-cash':     { cost: 14, from: 76, adoption: 5, focus: 1 }, // cost was 10 (B31 ladder: level 3 above level 2's 12); 30 before the B32 follow-up; B33: from was 160; cash-for-sats around bank bans, Feb 2021 B38: from was 145 (cash-for-sats trading was common by 2015; fills the 2014 to 2017 gap)
    'mobile-offline':  { cost: 22, from: 170, adoption: 5, focus: 1, regions: { types: ['emerging', 'pioneer'], amount: 5 } },
    'merchant-sats':   { cost: 24, from: 160, adoption: 6, focus: 3 }, // cost was 14 (B31 ladder: level 3 above level 2's 22); 32 before the B32 follow-up; B33: from was 190; pricing in sats from 2021 to 2023
    'remit-corridors': { cost: 12, from: 72,  adoption: 4, focus: 1, regions: { types: ['emerging', 'pioneer'], amount: 3 } }, // B33: from was 84; send-home services from 2014 to 2015
    'remit-family':    { cost: 20, from: 88, adoption: 5, focus: 1, regions: { types: ['emerging', 'pioneer'], amount: 4 } }, // B38: from was 144 (app-based family remittance from 2015 to 2016; fills the 2014 to 2017 gap)
    'mining-hobby':    { cost: 10, from: 22,  adoption: 1, focus: 3 }, // B33: from was 60; home GPU mining was the 2010 to 2011 norm
    'mining-stranded': { cost: 12, from: 120, adoption: 2, focus: 4 }, // cost was 18 (B32 follow-up: bought in under 2% of skilled runs); B33: from was 132; flare-gas mining from 2018 to 2019
    'mining-mobile':   { cost: 14, from: 150, adoption: 2, focus: 5 }, // cost was 10 (B31 ladder: level 3 above level 2's 12); 28 before the B32 follow-up; B33: from was 180; container migration after the China ban, Jul 2021
    // Principles
    'nodes-box':       { cost: 12, from: 80, focus: 5, resist: { captureResist: 0.1 } }, // cost was 18 (B32 follow-up: bought in under 2% of skilled runs); B33: from was 120; node-in-a-box kits from 2018 B38: from was 114 (node-in-a-box kits from 2015)
    'nodes-street':    { cost: 22, from: 200, focus: 6, resist: { captureResist: 0.15 }, perMonth: { focus: 0.02 } }, // cost was 32 (B32 follow-up: bought in under 2% of skilled runs)
    'edu-whitepaper':  { cost: 8,  from: 22,  focus: 2, perMonth: { focus: 0.01 } }, // B35: from was 36; opens as soon as Satoshi can step away (month 22)
    'edu-courses':     { cost: 10, from: 72, focus: 3, perMonth: { focus: 0.015 } }, // cost was 18 (B32 follow-up: bought in under 2% of skilled runs) B38: from was 108 (university Bitcoin courses from late 2014)
    'edu-schools':     { cost: 20, from: 166, focus: 4, perMonth: { focus: 0.02 } }, // cost was 30 (B32 follow-up: bought in under 2% of skilled runs); B33: from was 196; school programmes from 2022
    'privacy-default': { cost: 24, from: 186, focus: 6, perMonth: { focus: 0.015 } }, // cost was 18 (B31 ladder: level 2 above level 1's 22); 26 before the B32 follow-up
    // Defences
    'cap-know':            { cost: 10, from: 120, focus: 2 },
    'cap-festivals':       { cost: 20, from: 200, focus: 3 },
    'cap-not-one-more':    { cost: 22, from: 240, focus: 4 }, // cost was 32 (B32 follow-up: bought in under 2% of skilled runs)
    'filter-backing':      { cost: 10, from: 168, focus: 2, resist: { spamResist: 0.1 } }, // B33: from was 150; nothing to filter before Ordinals, Jan 2023
    'keys-not-yours':      { cost: 10, from: 62,  focus: 2 }, // B33: from was 72; the slogan spread after Gox, Feb 2014
    'keys-withdrawal':     { cost: 20, from: 120, focus: 3 }, // B33: from was 168; the yearly withdrawal day began Jan 2019
    'mining-pool-hopping': { cost: 10, from: 66, focus: 2 }, // B33: from was 140; the near-51% pool scare and miner exodus, mid-2014
    'quantum-paths':       { cost: 12, from: 200, focus: 2, perMonth: { focus: 0.03 } }, // perMonth new (B32 follow-up: a standing benefit beyond the Test; was bought in 0.4% of skilled runs); B33: from was 216; real upgrade-path proposals before the present
    'quantum-move-own':    { cost: 14, from: 240, focus: 3, perMonth: { focus: 0.04 } }, // cost was 22 (B32 follow-up: bought in under 2% of skilled runs)
    'local-lobby':         { cost: 10, from: 45,  adoption: 1, focus: 1 }, // B33: from was 48; first lobbying and guidance, late 2012 to 2013
    'local-legal':         { cost: 20, from: 156, focus: 2 } // B33: from was 120; a named legal defence fund dates from Jan 2022
  },
  // B17: the secret ending fires when this much Conviction is held at one time after Satoshi
  // steps away (checkEndings, app/endings.js). Data (tools/sim, 2026-11-18, measured before the
  // ending existed): the hoarder policy (never spends, steps Satoshi away, 1,000 seeds) peaks at
  // median 457, max 512, and reaches 450 in 56.4% of runs. Across the 5,000-game suite only
  // free+idle reaches 450 (97 of 500; it also never spends); max 547. Every other policy peaks
  // below 425 (max 413). No multiple of 25 separates the hoarder from free+idle, so 450 is the
  // compromise: inside the 30 to 60% band, and unreachable by any policy that ever spends.
  HOARD_THRESHOLD: 900,   // B40: was 1175 (B39D), with the window below. B39D: was 3000 (B39). Held while Capture is below 50%
  HOARD_CAPTURE_BELOW: 50,   // B39D: NUMBER GO UP fires only while Capture is below this
  WILD_DUE_MONTHS: 7, WILD_DUE_BOOST: 25,   // B40: a wild event is due 8 months after the last (wildEventDue in game.js); B41: a due one now takes the next free slot (D6); B41 pass 4: due after 7.5 months (was 8), so the slot wait keeps gaps within 11; B42: due after 7 months (was 7.5)
  EVENT_COST_INCOME_REF: 2.4, EVENT_COST_CAP_MONTHS: 1.5,   // B41 (D3): event costs after step-away x income / 2.4 (twice the 2012 median a month), at most 1.5 months of income. Pass 4 (c4b): the first guess (1.2 and 4) drained skilled play's rally fund (Tests won 53%)
  WILD_INCOME_CUT: 0.25,   // B41 (D6): a harmful wild event's income cut (a fraction of income, for its months)
  WILD_HELP_ADOPTION: 1, WILD_HELP_FOCUS: 1,   // B42: multipliers on a helpful weird-future gain (adoption, Focus); tuned in B42
  WILD_OVERDUE_MONTHS: 9.5,   // B42: an overdue wild event may take a slot whose bucket is already used (tick in game.js)
  HOARD_BEFORE_MONTH: 192,   // B40: NUMBER GO UP counts only before January 2025 (the hoarder holds 900 by about then; never-spend skilled play about a year later)

  // ---------------- B34: real choice in the menu (provisional values; tuned with the simulator) ----------------
  // Rising costs: every menu level bought (fork sides included) raises the price of every later
  // level. COST_COMPOUND true: price x (1 + COST_STEP) ^ levels bought; false: x (1 + COST_STEP x n).
  COST_STEP: 0.045,                  // B35C: 3b lever 1 (0.03) tried in pass c4: greedy good or mixed only 4.0 to 6.5% and its ownership rose to 61%, so reverted. B35 p2: was 0.035 (the greedy player owned 62% of opened levels by Nov 2026; target 60% at most). B34 tuning p9: was 0.10 provisional (10% compounding: skilled runs bought 20% and won far less)
  COST_COMPOUND: true,
  // B38: the Capture bar (0 to 100) replaces Heat, which is removed. It starts at step-away; see captureTick() in game.js.
  // Fill per game month: (BASE + PER_ADOPTION x adoption + per-source x compromise sources) x the Principles slow-down,
  // plus ADOPTION_GAIN per adoption point gained. Jumps: SPREAD_BUY per Spread level and TEST_PASSED per passed Test,
  // both shrunk by Defences owned. Knock-back: TEST_REPELLED per repelled Test (RALLIED_SHARE of it if rallied).
  // Heat's effects moved here: crackdown length x (1 + CRACKDOWN_LENGTH_AT_100 x capture / 100), regulatory strike weight
  // x (1 + REG_WEIGHT_AT_100 x capture / 100), and the high-Focus strike lands at STRIKE_LINE or more.
  CAPTURE: { BASE: 0.03, BASE_PRE_PRESENT: 0.13, PER_ADOPTION: 0.005, PER_SOURCE: 0.6, PER_SOURCE_PRE_PRESENT: 0.125, ADOPTION_GAIN: 0.5,
    SPREAD_BUY: 7, TEST_PASSED: 9, TEST_REPELLED: -8, RALLIED_SHARE: 0.5, PRINCIPLE_SLOW: 0.15, PRINCIPLE_FLOOR: 0.45,   // B39: floor 0.45 (was 0.25; with more income a careless buyer bought every Principles level and Capture stalled)   // B41 pass 4 (c4b): SPREAD_BUY was 3 (the Hustlers it modelled for user play are gone); B42 pass 2 and 3: SPREAD_BUY 7 (was 6; user play 61% to 51%)
    DEFENCE_SOFTEN: 0.12, DEFENCE_FLOOR: 0.3, LOBBY_KNOCK: 6, LEGAL_KNOCK: 8, STRIKE_LINE: 50,
    REG_WEIGHT_AT_100: 3, CRACKDOWN_LENGTH_AT_100: 0.5, SURCHARGE: 0.25, SURCHARGE_MONTHS: 24,   // B38 (B40)
    // B40: a passed Test costs the run. Its one-off jump is TEST_PASSED x its group's multiplier; passed Tests in
    // B40: PASSED_FILL_GROUPS add PASSED_FILL a month each to the fill; every passed Test cuts income by INCOME_CUT_PER_PASSED (floor INCOME_CUT_FLOOR).
    TEST_PASSED_GROUP: { '21m': 1.5, capture: 1.5, property: 1.25, spam: 1, machines: 1 },   // B40 tuning pass 2 (p2a); 3 and 4 made user play 22 to 27% good or mixed
    PASSED_FILL: 0, PASSED_FILL_GROUPS: ['21m', 'capture', 'property'],   // B40: 0.3 a month (p2b) filled every never-spend run's Capture (FUD VICTORY 0%), so it stays off
    INCOME_CUT_PER_PASSED: 0.15, INCOME_CUT_FLOOR: 0.4 },   // B40 tuning pass 2: 15% less income for each passed Test, never below 40%
  // B38: the Exposure meter (Satoshi era) replaces Doxx risk and Critique. A Satoshi who never steps away reaches
  // 100 by month 42 (July 2012) on the passive rate alone; the two actions add their own amounts.
  // B39: Exposure is gentler before Satoshi may leave: capped at EXPOSURE_CAP_BEFORE_EXIT and rising at
  // EXPOSURE_PER_MONTH_EARLY; once step-away is possible it rises at EXPOSURE_PER_MONTH, after a grace of
  // EXPOSURE_GRACE_MONTHS during which it cannot reach 100 (a fair chance to leave).
  EXPOSURE_PER_MONTH_EARLY: 1.5,   // B39
  EXPOSURE_PER_MONTH: 4,           // B39: was 2.4 (now the rate once step-away is possible)
  EXPOSURE_CAP_BEFORE_EXIT: 80,    // B39
  EXPOSURE_GRACE_MONTHS: 6,        // B39
  EXPOSURE_POST: 5,                // B39: was 8 (Post on BitcoinTalk)
  EXPOSURE_CODE: 4,                // B39: was 6 (Ship a code update)
  // The two mild capture sources (Mobile wallets 1, Remittance 1, until their level 2) count as this much of a source each.
  MILD_COMPROMISE_WEIGHT: 0.4, // B38: renamed from CAPTURE
  // Principles slow growth a little: merit growth x (1 - PRINCIPLES_DRAG x Principles levels owned).
  PRINCIPLES_DRAG: 0.01,             // B34 tuning p4: was 0.02 (Cypherpunk and Educator runs lost the Focus-97 win)
  // Satoshi's step-away bonus (was a literal in the HISTORY beat and in the Step away action).
  STEP_AWAY_CONVICTION_HISTORY: 6,   // B34 tuning p2: was 20 (early-game surplus)
  STEP_AWAY_CONVICTION_ACTION: 8,    // B34 tuning p2: was 25 (early-game surplus)
  // B41: MOVEMENTS (the Cypherpunks, Hustlers and Educators multipliers) removed with the movement choice (D7)

  // ---------------- B35: fixes from the second playtest ----------------
  // The Yellow Puppet is a niche joke (re-yellow-puppet in RANDOM_EVENTS).
  PUPPET_FROM_MONTH: 36,             // new: not before Jan 2012 (was any month after 18)
  PUPPET_MAX_PER_RUN: 2,             // new: at most twice a run (was uncapped)
  PUPPET_MIN_GAP: 60,                // new: game months since its last appearance (was none)

  // B35B: fewer interruptions. A typical run opened about 174 dispatches (102 random events) in about
  // 12.5 minutes of play at 2x. EVENT_RATE_MULT scales the random-event chance per game month (was 1);
  // POOL_MIN_GAP overrides the generic flavour pools' minGap (game months between repeats).
  // B38B: the random-event rate is multiplied by RATE in each [from, to) game-month window, where the decision gaps were.
  EVENT_RATE_WINDOWS: [[22, 61, 6], [61, 103, 7]],   // B38B
  EVENT_RATE_MULT: 0.36,             // B35C: was 1 (neutral in B35B). 0.4 gave 122 dispatches a run with the background; target 90 to 120
  POOL_MIN_GAP: {                    // B35C: the generic flavour pools' gaps, game months (old minGap in brackets)
    're-fud': 36,                    // (14)
    're-regulatory': 30,             // (18)
    're-hyperinflation': 36,         // (18)
    're-exchange-hack': 36,          // (20)
    're-bullion-bob-recurring': 48,  // (10)
    're-future-weird': 10,           // (6); B41: was 18 (the wild cadence, D6)
    're-pleb-meme': 36               // (12)
  },
  // B35C: what the cut random events contributed on average, per game month, by era, measured with the
  // simulator at 2x over every play style (pre-cut minus post-cut), added back as steady background drift
  // so fewer interruptions do not change the economy or pacing. Eras: before Jan 2017 (month 96),
  // 2017 to Nov 2026 (month 214), after; then by Focus band (high 65+, mid, low under 35), because the cut
  // pools are two-sided. Keys: adoption, focus, conviction, fud (heat and nations measured zero) (new).
  // Measured pass c2 (pre-cut minus cut, 100 seeds per style at 2x); bands with under 300 game months of data left out.
  // Pass c4: conviction set to 0 everywhere (measured -0.08 to -0.40: the average player pays for choices, but a
  // drain also hit never-spend hoarders and NUMBER GO UP vanished); post low-band focus 0.04 (measured 0.089: BITTHEREUM
  // fell to 0% at 0.089 and rose to 17% at 0; pre-cut 8%).
  // B36: mid-era high-band adoption was 0.0445 (4b: skilled adoption at Nov 2026 was 5.6%; 0.06 gave 5.65, 0.09 gave 5.86);
  // post-2026 low band was { adoption 0.0722, focus 0.04, fud 0.1314 } and is now 0 (4a: the low-Focus pools are real events below
  // Focus 35 again, and the drift no longer lifts Focus off 0, see game.js).
  CUT_BACKGROUND: { pre2017: { high: { adoption: 0.0041, focus: 0.0042, conviction: 0, fud: 0.0033 } }, mid: { high: { adoption: 0.11, focus: 0.0169, conviction: 0, fud: 0.0092 }, mid: { adoption: -0.0043, focus: -0.2042, conviction: 0, fud: 0.1804 } }, post: { high: { adoption: 0.1726, focus: 0.2604, conviction: 0, fud: -0.0193 }, mid: { adoption: 0.1607, focus: 0.2061, conviction: 0, fud: 0.0362 }, low: { adoption: 0, focus: 0, conviction: 0, fud: 0 } } },
  // B36 (4a): the low-Focus random pools (the two-sided pools, which draw their low-Focus beats below Focus 35,
  // and the captured-future pool). Below Focus 35 they fire at the full pre-cut rate, exempt from
  // EVENT_RATE_MULT, so careless runs take their large single Focus hits as events, not as a drift (new).
  LOW_FOCUS_RATE_MULT: 1,            // B36 (4a): the random-event rate below Focus 35 for LOW_FOCUS_POOLS (1 = exempt from EVENT_RATE_MULT) (new)
  LOW_FOCUS_POOLS: ['re-fud', 're-exchange-hack', 're-regulatory', 're-hyperinflation', 're-influencer-shit', 're-pleb-meme', 're-corp-treasury', 're-quantum-fud', 're-future-captured'],
  // B37 (3a): a failed Test's Focus loss is softened below this Focus line (new; 0 turns it off). Above the
  // line the loss is taken in full; the part below it is applied on an exponential scale (Focus x0.37 for
  // every TEST_LOSS_SOFT_BELOW points of raw loss), so one failed Test can no longer take a low-Focus run
  // straight to 0 (a 12 to 25 point hit used to end it): collapse comes from a run of bad choices.
  TEST_LOSS_SOFT_BELOW: 40,         // B37 (3a): new (none before). BITTHEREUM was 15.8% (target 2 to 8)
  // B37 (3a): the same soft scale for any dispatch choice's Focus loss, below this lower line (new; 0 turns it off),
  // so one bad choice cannot take a low-Focus run to 0, while a run of them still can.
  CHOICE_LOSS_SOFT_BELOW: 30,       // B37 (3a): new (none before); 25 to 60 all gave about the same, the drift below did the rest
  // B37 (3a): passive Focus drains (the post-present momentum pull, captured growth's Focus cost and the ongoing
  // drift of flags, passed Tests and owned levels; game.js
  // lowFocusDrainScale) are scaled by max(LOW_FOCUS_PULL_MIN, Focus / line) below this Focus line (new; 0 turns
  // it off). The simulator showed that after the Test change most collapses were passive drain taking a run from
  // Focus 10 to 0 (capture costs about 1.7 a month, the momentum pull 0.6), not a choice; now the drain slows
  // near 0 and the last steps to collapse come from bad choices.
  LOW_FOCUS_PULL_SOFT_BELOW: 40,    // B37 (3a): new (none before); 50 made CASINO CAPTURE unreachable (Focus held above 30 in 2044)
  LOW_FOCUS_PULL_MIN: 0.1,          // B37 (3a): new; 0 cut never-spend BITTHEREUM to 0.5%, 0.2 left it at 14%, 0.1 gives about 8.5%
  // B35B: the regional reconcile's sub-step, game months (new; it ran once per tick, 0.07 to 0.42 months).
  RECONCILE_STEP: 0.035,
  // B35C (ruling 3a): the principled answer at a capture-type choice costs no Conviction; it costs this
  // much FUD instead (new), and the treasury warning also dips the price by this factor (new).
  PRINCIPLED_FUD: 6,
  // B38: the price follows PRICE_CURVE (real January prices, [month, USD]) up to the present, then adoption and Focus.
  PRICE_CURVE: [[9, 0.00076], [12, 0.001], [24, 0.30], [36, 5], [48, 13], [60, 800], [72, 315], [84, 430], [96, 1000], [108, 14000],
    [120, 3700], [132, 7200], [144, 29000], [156, 47000], [168, 16500], [180, 42500], [192, 94000], [204, 90000], [214, 70000], [215, 55000]],   // B38   // B45: December 2026 at the real price, after the encryption scare
  // B40 audit finding 17: before the present the price never shows more than the highest real price reached by that month
  // B40: (the January curve's running maximum, and these real peaks between Januaries: [month, USD]).
  PRICE_REAL_PEAKS: [[29, 31], [59, 1150], [107, 19500], [154, 68000], [182, 73000], [192, 109000], [201, 126000]],   // B40
  // B41 audit S8: approximate real prices (USD, from memory) through the year, game month first; the pre-present price never
  // B41: exceeds the month's value x REAL_PRICE_MARGIN (realPriceCeiling in game.js).
  REAL_PRICE_MONTHLY: [[18, 0.07], [24, 0.3], [25, 1], [29, 31], [30, 14], [33, 3], [36, 6], [41, 6], [43, 11], [48, 13], [51, 200], [53, 100], [57, 140], [58, 800], [59, 1150], [60, 800], [62, 600], [65, 600], [71, 320], [72, 315], [79, 230], [82, 330], [84, 430], [90, 650], [95, 900], [96, 1000], [101, 2500], [104, 4300], [107, 19500], [108, 14000], [109, 9000], [113, 6500], [118, 4000], [119, 3500], [120, 3700], [125, 11000], [131, 7200], [132, 7200], [134, 6000], [139, 11800], [142, 18000], [143, 29000], [144, 33000], [147, 60000], [150, 32000], [154, 68000], [155, 47000], [156, 47000], [161, 20000], [166, 16500], [168, 16500], [173, 27000], [179, 42500], [180, 42500], [182, 73000], [187, 60000], [190, 90000], [191, 100000], [192, 102000], [195, 85000], [198, 118000], [201, 126000], [204, 90000], [215, 55000]],   // B41   // B45: December 2026 at $55,000
  REAL_PRICE_MARGIN: 1.25,   // B41
  PRICE_SHOCK_DECAY: 0.04,     // B38: a shock relaxes to 1 by 4% a month
  PRICE_PLAYER_EXP: 1.5,       // B38: the player term is (adoption / curve) ^ this, clamped to the two below
  PRICE_PLAYER_MIN: 0.8, PRICE_PLAYER_MAX: 1.25,   // B38
  PRICE_AT_PRESENT: 70000, PRICE_ADOPTION_EXP: 2.0, PRICE_DRIFT: 0.05,   // B39: exponent 2.0 (was 1.5), drift 5% a month (was 1.5%: the price lagged its target); B38: after month 214
  PRICE_FOCUS_LO: 0.6, PRICE_FOCUS_HI: 1.2,   // B39: the post-present Focus factor runs from 0.6 at Focus 0 to 1.2 at 100
  PRINCIPLED_PRICE_DIP: 0.91,   // B38: was 0.95 (shocks are now 1.1 to 1.5, either way)

  // Adoption follows real history up to the present (B35, Part 2). HISTORY_CURVE is the real-world
  // share of people using Bitcoin, [game month, %], read log-linear between points (about 0.1% in
  // 2013, 1% in 2017, 3 to 4% in 2021, 6% in 2024, 10% in late 2026). Before month 214 every change
  // to adoption (monthly growth, events, menu levels, Satoshi's actions) is scaled by
  // (B38: the B35 era scale described here is replaced by HISTORY_BAND below.)
  HISTORY_CURVE: [[0, 0.002], [24, 0.012], [48, 0.1], [96, 1], [144, 3.5], [180, 6], [214, 10]],
  // B38: the era scale, the damping and the 1.1x ceiling are gone. Before month 214 adoption is the curve x a lead
  // ratio R, shown through a soft band (LO to HI): each adoption change d (in today's points) moves R by
  // W x d / curve(214); R relaxes towards R0 (neglect) at DECAY a month; the band edges bend in over SOFT (no hard snap).
  HISTORY_BAND: { W: 0.03, W_MENU: 0.4, W_MENU_EARLY: 1.0, EARLY_UNTIL: 96, R0: 0.5, DECAY: 0.02, LO: 0.5, HI: 2.0, SOFT: 0.3, R_START: 1.0 },   // B38: W_MENU (W_MENU_EARLY before EARLY_UNTIL) for menu levels, repeatables and Satoshi's actions; W for everything else
  // FAILURE TO LAUNCH: adoption at or below this share of the history curve (and never above
  // FAIL_LINE_MAX) for a year after month 72. Was a flat 2.5%, which every run sat under until 2020.
  FAIL_RATIO: 0.4,                   // new (B35 p6: 0.3 gave no FAILURE TO LAUNCH at all, 0.6 gave 8% of games)
  FAIL_LINE_MAX: 2.5,                // the old flat line, now a cap
  // Adoption-based endings (HYPERBITCOINISATION, BITCOIN STANDARD, PYRRHIC VICTORY and the
  // waiting-for-nations milestone) are not possible before these months (were literals 200, 192, 192).
  HYPER_FROM_MONTH: 252,             // was 200 (B35: endings belong in the future, 2030 at the earliest)
  STANDARD_FROM_MONTH: 252,          // was 192
  PYRRHIC_FROM_MONTH: 252,           // was 192
  // Casino pressure (game.js tick): Focus erodes while adoption is above CASINO_PRESSURE_FROM, and is
  // held at 33 or more while adoption is above CASINO_HOLD_FROM. Both were a literal 30.
  CASINO_PRESSURE_FROM: 30,
  CASINO_HOLD_FROM: 15,              // B35 p2: was 30. Runs now spend 2026 to 2034 between 10 and 30% adoption, and without the hold BITTHEREUM rose from 14 to 21% of games
  // Post-present merit growth: (Focus / 100)^2 x this a month, before the Principles drag (was a literal 0.22).
  MERIT_GROWTH: 0.4,                 // B35 p4: was 0.22. From about 8% in Nov 2026 a skilled run needs merit growth to reach 80% by the mid 2030s; 0.22 left it living through every Test to 2040
  // FUD VICTORY at month 420: adoption under this (was a literal 56).
  // The Speedrun achievement: a good ending before this month (was a literal 252; no adoption ending can come before 252 now).
  SPEEDRUN_BEFORE_MONTH: 300,        // new: Jan 2034; 5.6% of skilled runs (B34's rule: 5.0%)
  FUD_LINE: 49   // B40: was 59. Never-spend skilled play now ends 2044 at 33 to 51% adoption, so no run reached PERPETUAL STALEMATE (59 to 80%). B35 p11: was 56. Never-spend runs now end 2044 nearer 50 to 60% adoption; at 56 they won PERPETUAL STALEMATE 44% of the time (B34: 10%); at 60 STALEMATE fell to 0.86% of all games
};

// ============================================================
// ACTIONS: the two instant repeatables that survive B32, shown at the top of
// the menu's Principles tab. (orange-pill, run-node, boost-filters and
// drop-meme were folded into menu tracks in B32; their best copy moved with them.)
// ============================================================
const ACTIONS = [
  {
    id: 'defend-focus',
    name: 'Defend the protocol',
    desc: 'Reply to the reasonable-sounding thread that isn\'t reasonable. Somebody has to. Today it\'s you.',
    cost: 8,
    cooldown: 4,
    fire: () => {
      const gain = 2 + Math.random() * 3;
      state.focus = Math.min(100, state.focus + gain);
      log('good', 'Protocol defended', `Focus +${gain.toFixed(1)}. The old guard nods quietly.`);   // B41: no movement named (D7)
      sound.good();
    }
  },
  {
    id: 'counter-fud',
    name: 'Counter FUD',
    desc: 'Screenshot the FUD, dunk on it, watch the replies eat it alive. The FUD meter drops and the vibes lift, briefly, because they are vibes.',
    cost: 7,
    cooldown: 5,
    fire: () => {
      // B32: lowers the FUD meter, as its name says (was a vibes boost only).
      state.fud = Math.max(0, state.fud - B32_TUNING.COUNTER_FUD_FUD_DROP);
      state.vibesMomentum = Math.min(1, state.vibesMomentum + B32_TUNING.COUNTER_FUD_VIBES);
      state.vibesTimer = Math.max(state.vibesTimer, B32_TUNING.COUNTER_FUD_VIBES_MONTHS);
      log('good', 'FUD countered', `Plebs deploy receipts. FUD -${B32_TUNING.COUNTER_FUD_FUD_DROP}. Vibes lift a little.`);
      sound.good();
    }
  }
];

// ============================================================
// HISTORICAL EVENTS: the real timeline
// All months 0-indexed from Jan 2009.
// ============================================================
const HISTORY = [
  // ===== 2009 =====
  { month: 0, id: 'hal-finney', // B33: was 1; the first transaction was in Jan 2009
    cameo: true,
    cat: 'Cameo // Cypherpunk',
    title: 'Hal Finney runs Bitcoin',
    body: '<p><em>Hal Finney</em>, legendary cypherpunk and reusable proof-of-work pioneer, downloads version 0.1 and runs it on his computer.</p><div class="modal-quote">"Running bitcoin"</div><p>He posts those two words on 10 January 2009. Bitcoin\'s first peer is now online. You aren\'t alone any more.</p>',   // B40 audit finding 10: factual, no comic line on a real person
    actions: [
      { text: 'Send the first transaction to Hal', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 0.3);
        state.focus = Math.min(100, state.focus + 3);
        state.conviction += 8;
        log('cameo', 'First transaction', '10 BTC sent to Hal. The network has two nodes now. Almost a community.');
      }}
    ]
  },

  { month: 9, id: 'first-exchange',
    cat: 'Historic // Oct 2009',
    title: 'New liberty standard sets a price',
    body: '<p>An obscure forum poster calculates that 1 USD = 1,309.03 BTC based on the electricity cost of mining. Bitcoin has a <em>price</em>.</p><p>You watch it from your terminal. Several people will mock this price in retrospect.</p>',
    actions: [
      { text: 'The market awakens', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.price = priceCurve(9);   // B38: the price curve's first point (was a literal 0.00076)
        state.adoption = Math.min(100, state.adoption + 0.5);
        log('historic', 'Bitcoin has a price', `$${state.price.toFixed(5)}. Generally agreed to be undervalued.`);
      }}
    ]
  },

  { month: 16, id: 'pizza-day',
    cat: 'Historic // May 22, 2010',
    title: 'Two pizzas for 10,000 BTC',
    body: '<p>Programmer Laszlo Hanyecz pays <em>10,000 BTC</em> for two large pizzas. Bitcoiners still mark 22 May as Pizza Day.</p><p>It is, however, the first real-world Bitcoin transaction. Proof of concept.</p>',   // B40 audit findings 10 and 13: factual, no brand name
    actions: [
      { text: 'Celebrate the absurd milestone', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 4);
        state.conviction += 12;
        log('historic', 'Pizza Day', 'Bitcoin\'s first official holiday is born. Pizza prices remain controversial.');
      }}
    ]
  },

  { month: 19, id: 'overflow-bug',
    cat: 'Historic // Aug 15, 2010',
    title: 'The 184 billion BTC bug',
    title_alt: 'PROTOCOL EMERGENCY',
    body: '<p>An attacker exploits an integer overflow bug to create <em>184,467,440,737.09551616 BTC</em> out of thin air. The 21M cap is bypassed.</p><p>The protocol\'s entire monetary thesis hangs on whether you soft-fork this away in the next few hours.</p>',
    actions: [
      { means: 'The cap holds. Sound money survives an early test.', text: 'Soft-fork the fraudulent block out of history', cost: 0, effect: () => {   // B41: consequence line
        log('historic', 'Bug patched', '21M cap defended. Honest blocks resume. Pretend this never happened.');
        state.focus = Math.min(100, state.focus + 5);
        state.conviction += 15;
        state.flags.add('overflow-resolved');
      }},
      { means: 'The cap becomes a lie, and Bitcoin dies.', text: '"Just let the market sort it out"', cost: 0, effect: () => {   // B41: consequence line
        state.flags.add('overflow-ignored');
        endGame('bad', 'PROTOCOL DEATH', 'You let 184 billion fraudulent BTC stand. The 21M cap is a lie. Bitcoin\'s entire monetary thesis collapsed in a single afternoon. The protocol is dead, and the chain still runs out of habit.');
      }}
    ]
  },

  { month: 23, id: 'satoshi-stepaway',
    cat: 'Decision // Dec 2010',
    title: 'Time to disappear?',
    when: s => s.satoshiActive,
    body: '<p>WikiLeaks is about to start accepting Bitcoin donations. You see the inbound regulatory firestorm before anyone else does.</p><p>You can vanish now, leaving Bitcoin properly leaderless, or you can stay and guide things personally.</p><p><em>Each path has costs.</em></p>',   // B40 audit finding 13: no payment brands; WikiLeaks spelt as it spells itself
    actions: [
      { means: 'No leader to arrest. Decentralisation made real.', text: 'Disappear. Leave only the code.', cost: 0, effect: () => {   // B41: consequence line
        state.satoshiActive = false;
        state.flags.add('stepped-away');
        log('historic', 'Satoshi steps away', 'The pseudonym goes silent. Bitcoin is properly leaderless. The cypherpunk dream lives.');
        state.focus = Math.min(100, state.focus + 12);
        state.conviction += B32_TUNING.STEP_AWAY_CONVICTION_HISTORY;   // B34: was a literal 20
      }},
      { means: 'Bitcoin keeps a leader. Regulators keep a target.', text: 'Stay. Guide the project personally.', cost: 0, effect: () => {   // B41: consequence line
        state.flags.add('stayed-on');
        log('historic', 'Satoshi stays on', 'You will continue posting. The forum loves you. Federal agencies are taking notes.');
        state.conviction += 30;
      }}
    ]
  },

  // ===== 2011-2012 =====
  { month: 29, id: 'wikileaks',
    cat: 'Historic // June 2011',
    title: 'WikiLeaks starts accepting Bitcoin',   // B40 audit finding 13: no payment brands; WikiLeaks spelt as it spells itself
    body: '<p>After the payment companies cut off WikiLeaks donations, they switch to Bitcoin. The cypherpunk dream <em>works</em>: censorship-resistant money used for censorship-resistant journalism.</p><p>The State Department notices.</p>',   // B40 audit finding 13: no payment brands; WikiLeaks spelt as it spells itself
    actions: [
      { text: 'This is what Bitcoin is for', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 6);
        state.conviction += 15;
        log('historic', 'Censorship resistance proven', 'Bitcoin\'s use case is undeniable. Three-letter agencies update their threat models.');
      }}
    ]
  },

  { month: 38, id: 'silk-road-peak',
    cat: 'Historic // 2012',
    title: 'Silk Road hits its peak',
    body: '<p>The dark net marketplace handles millions in BTC monthly. Bitcoin\'s critics now have their narrative: <em>"a currency for criminals"</em>.</p><p>Defenders point out the dollar is also used for crime. Critics ignore this.</p>',
    actions: [
      { text: 'Stay focused on legitimate use cases', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 1);
        state.focus = Math.min(100, state.focus + 2);
        log('historic', 'Silk Road era', 'Bad press, real adoption. Bitcoin grows anyway.');
      }}
    ]
  },

  { month: 46, id: 'first-halving',
    cat: 'Historic // Nov 28, 2012',
    title: 'First halving',
    body: '<p>Block reward drops from 50 to 25 BTC. The supply schedule is now <em>visibly mechanical</em>. The Austrian economists are paying attention.</p><p>Within months the price will start a 100x run.</p>',
    actions: [
      { text: 'The schedule is the schedule', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 3);
        state.focus = Math.min(100, state.focus + 5);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.6);
        state.vibesTimer = 8;
        state.conviction += 20;
        priceShock(1.5);   // B38: was state.price *= 5 (now a decaying shock on the price curve)
        log('historic', 'First halving', 'Supply schedule proven. Vibes ascending. The converts multiply.');
      }}
    ]
  },

  { month: 50, id: 'cyprus',
    cat: 'Historic // March 2013',
    title: 'Cyprus bail-in',
    body: '<p>The Cypriot government seizes funds from depositors\' bank accounts. Bitcoin price triples in weeks.</p><p>Every European with a savings account suddenly has questions about <em>"bail-ins"</em>. The Bitcoin pitch finds new converts in unexpected demographics.</p>',
    actions: [
      { text: 'The thesis is on TV', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 3);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.5);
        state.vibesTimer = 6;
        priceShock(1.5);   // B38: was state.price *= 8 (now a decaying shock on the price curve)
        state.conviction += 25;
        log('historic', 'Cyprus converts', 'Bank confiscation makes the Bitcoin pitch self-explanatory.');
      }}
    ]
  },

  // ===== 2013 : Bullion Bob cameo opens here =====
  { month: 59, id: 'bullion-bob-debut', // B38: was month 51; the gold-bug "going to zero" calls belong to the late 2013 run
    cameo: true,
    cat: 'Cameo // Winter 2013', // B38: was 'Cameo // Spring 2013'
    title: 'Bullion Bob predicts Bitcoin will "hit zero by year-end"',
    get body() { return charIntro('bullionbob') + this.bodyText; },   // B39: Bullion Bob's dossier opens here (his debut)
    bodyText: '<p><em>Bullion Bob</em>, gold investor and Hard Asset Daily favourite, appears on television to declare Bitcoin a Ponzi scheme that will collapse to zero "within months".</p><p>The price is about $1,000. It will not hit zero.</p><div class="modal-quote">"I\'ve been wrong about a lot of things, but I won\'t be wrong about this. Bitcoin is going to zero."<br>- Bullion Bob, every six months for a dozen years</div>', // B38: price sentence was "The price is $130."; B39: was body (now read through the getter above)
    actions: [
      { text: 'Bookmark the clip', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 1);
        state.focus = Math.min(100, state.focus + 3);
        state.conviction += 10;
        log('cameo', 'Bullion Bob signals top? No.', 'A new reverse indicator is born. Plebs will refer to this clip for years.');
      }}
    ]
  },

  // ===== 2014 : Mt. Gox =====
  { month: 61, id: 'mt-gox',
    cat: 'Crisis // Feb 2014',
    title: 'Mt. Gox collapses',
    body: '<p>The exchange that once handled 70% of global Bitcoin trading announces it has lost <em>850,000 BTC</em> to "hackers". CEO Mark Karpelès bows and apologises at a press conference.</p><p>The Bitcoin community discovers the concept of self-custody. The hard way.</p>',   // B45 sweep: real name or brand replaced
    actions: [
      { means: 'Teaches self-custody. Fewer newcomers, firmer principles.', text: 'Push self-custody narrative hard', cost: 6, effect: () => {   // B41: consequence line
        state.conviction -= 6;
        state.focus = Math.min(100, state.focus + 8);
        state.adoption = Math.max(0, state.adoption - 2);
        log('good', 'Self-custody win', '"Not your keys, not your coins" enters the lexicon. The lesson lands.');
      }},
      { means: 'Savers lose everything. Principles and growth both slip.', text: 'Say nothing. Let 850,000 BTC be somebody else\'s problem.', cost: 0, effect: () => {   // B41: consequence line
        state.focus = Math.max(0, state.focus - 6);
        state.adoption = Math.max(0, state.adoption - 6);
        state.flags.add('gox-ignored');
        // B32 tuning fix: Math.max floors vibes at -1 (Math.min pinned them at -1 or lower).
        state.vibesMomentum = Math.max(-1, state.vibesMomentum - 0.6);
        state.vibesTimer = 8;
        log('bad', 'Gox aftermath', 'The vibe is wrecked. Plebs lose savings. Most never come back.');
      }}
    ]
  },

  // ===== 2017 : SegWit & big-block schism =====
  { month: 103, id: 'blocksize-wars',
    cat: 'Decision // Aug 2017',
    title: 'The blocksize wars come to a head',
    get body() { return charIntro('quitman') + this.bodyText; }, // B38: Quitman's dossier now opens here (his natural debut)
    bodyText: '<p>Years of community schism culminate in two choices: <em>SegWit</em> (small blocks, Layer-2 future) or <em>big blocks</em> (cheaper transactions, "more on-chain").</p><p><em>Rage Quitman</em> has been on every podcast, every forum, every comment section, screaming that small-blockers are "ruining Bitcoin". The cypherpunks favour small blocks. The plebs are watching. Quitman is, somehow, still talking.</p>', // B38: was body (read through the getter above)
    actions: [
      { means: 'Block space stays scarce. Decentralisation protected.', text: 'Activate SegWit. Layer-2 future.', cost: 0, effect: () => {   // B41: consequence line
        state.flags.add('segwit');
        state.adoption = Math.min(100, state.adoption + 3);
        state.focus = Math.min(100, state.focus + 8);
        state.conviction += 25;
        log('historic', 'SegWit activates', 'Block space stays scarce. Lightning becomes possible. The cypherpunks win.');
      }},
      { means: 'Nodes get costlier. Decentralisation starts to erode.', text: 'Side with big blocks. More on-chain.', cost: 0, effect: () => {   // B41: consequence line
        state.flags.add('big-blocks-won');
        state.focus = Math.max(0, state.focus - 20);
        state.adoption = Math.min(100, state.adoption + 1);
        log('bad', 'Big-block win', 'Block size raised. Node count plummets. Centralisation begins. This is not the timeline.');
      }}
    ]
  },

  { month: 103, id: 'bch-fork', // B33: was 104; the fork was 1 Aug 2017, before the other upgrade locked in
    cat: 'Historic // Aug 1, 2017',
    title: 'Bitcoin Cash forks off',
    when: s => s.flags.has('segwit'),
    skipLog: s => { if (s.flags.has('big-blocks-won')) log('bad', 'No Bitcoin Cash fork', 'No Bitcoin Cash fork: the big blockers already won.'); }, // B38: the big-block path is no longer skipped silently
    body: '<p>Days before SegWit locks in, <em>Rage Quitman</em> leads a hard fork creating "Bitcoin Cash", rather than live with it. He will spend the next decade insisting it is the real Bitcoin, to a steadily shrinking audience, on increasingly obscure podcasts.</p><div class="modal-quote">"Our chain is the real chain. The real one. We are the real one. The real one is us." - Quitman, repeatedly, to nobody in particular</div>',   // B45 sweep: real name or brand replaced
    actions: [
      { text: 'Wave them off', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 1);
        state.focus = Math.min(100, state.focus + 4);
        log('historic', 'BCH forks off', 'Quitman and the big-blockers depart. The signal-to-noise ratio improves dramatically.');
      }}
    ]
  },

  { month: 107, id: 'ico-mania',
    cat: 'Casino // late 2017',
    title: 'ICO mania reaches peak delirium',
    get body() { return charIntro('butternubkin') + this.bodyText; }, // B38: Butternubkin's dossier opens here if his own pool has not fired yet
    bodyText: '<p>Every PDF with a token raises $50 million. <em>Gangly Butternubkin</em> is on every magazine cover, explaining that Continuum will "host the entire world\'s financial system" in a tone of well-actually patience usually reserved for explaining maths to a toddler.</p><div class="modal-quote">"It\'s actually quite simple. Sharded execution. Proof of stake, any day now. Verifying the verification. The future is obvious." - Butternubkin, in a 14,000-word blog post</div><p>The mainstream financial press declares "Bitcoin is old". Plebs are tempted. The casino is loud.</p>', // B38: was body (read through the getter above)
    actions: [
      { means: 'Keeps the plebs off the casino floor.', text: 'Mock relentlessly', cost: 5, effect: () => {   // B41: consequence line
        state.conviction -= 5;
        state.focus = Math.min(100, state.focus + 6);
        log('good', 'ICO mockery', 'Plebs stay focused. Most ICOs will be worth nothing within 18 months. The Butternubkin blog post is still going.');
      }},
      { means: 'Token fever spreads and the founding ideas blur.', text: 'Politely nod through another Butternubkin blog post', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
        state.focus = Math.max(0, state.focus - 10);
        state.flags.add('ico-let-stand');
        log('bad', 'ICO drift', 'Some plebs convert to "diversified crypto portfolios". They are not coming back soon. Butternubkin writes another blog post.');
      }}
    ]
  },

  // ===== 2018 : Lightning =====
  { month: 110, id: 'lightning',
    cat: 'Historic // March 2018',
    title: 'Lightning network mainnet',
    when: s => s.flags.has('segwit'),
    body: '<p>After years of development, Lightning goes live on mainnet. Bitcoin can settle small transactions instantly with near-zero fees.</p><p>The MoE objection ("you can\'t buy coffee with Bitcoin") is now obsolete. (The "you wouldn\'t want to" objection remains.)</p>',
    actions: [
      { text: 'A Layer-2 future begins', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('lightning');
        state.adoption = Math.min(100, state.adoption + 4);
        state.focus = Math.min(100, state.focus + 6);
        state.conviction += 25;
        log('historic', 'Lightning live', 'Sub-second settlement at sub-cent fees. The thesis hardens.');
      }}
    ]
  },

  { month: 110, id: 'lightning-fail',
    cat: 'Historic // March 2018',
    title: 'Lightning stalls without SegWit',
    when: s => s.flags.has('big-blocks-won'),
    body: '<p>Without SegWit\'s malleability fix, Lightning can\'t deploy meaningfully. The MoE problem stays unsolved.</p><p>Big-blockers shrug. Cypherpunks weep.</p>',
    actions: [
      { text: 'Carry on regardless', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.focus = Math.max(0, state.focus - 6);
        log('bad', 'Lightning stalled', 'The Layer-2 path is broken. On-chain congestion will get worse.');
      }}
    ]
  },

  // ===== 2018 : Saifedean =====
  { month: 110, id: 'bitcoin-standard', // B33: was 111; published Mar 2018
    cameo: true,
    cat: 'Cameo // March 2018', // B33: was April 2018
    title: 'Saifedean Ammous publishes "The Bitcoin Standard"',
    body: '<p>An economics professor publishes a book that explains hard money, fractional reserve banking, and Bitcoin\'s monetary properties from an <em>Austrian</em> perspective.</p><p>Wealth managers begin slipping it to clients. Bitcoin gains a piece of intellectual scaffolding the casino can\'t replicate.</p>',
    actions: [
      { text: 'Read and quote relentlessly', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 8);
        state.conviction += 20;
        log('cameo', 'Saifedean published', 'The Bitcoin thesis gets an economics curriculum. Plebs become formidable.');
      }}
    ]
  },

  // ===== 2020 : COVID =====
  { month: 134, id: 'covid-printer',
    cat: 'Macro // March 2020',
    title: 'The money printer goes BRRR',
    body: '<p>Central banks print <em>trillions</em> in response to COVID. M2 spikes 25% in a single year. The dollar\'s purchasing power craters in slow motion.</p><p>The Austrian-economics shitposters are vindicated in real time. The Bitcoin thesis is on every macro analyst\'s screen.</p>',
    actions: [
      { text: 'The receipts are now public', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 5);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.7);
        state.vibesTimer = 12;
        state.conviction += 30;
        priceShock(1.5);   // B38: was state.price *= 4 (now a decaying shock on the price curve)
        log('historic', 'M2 hyper-prints', 'The hard-money thesis becomes consensus. Adoption surges. Vibes ascendant.');
      }}
    ]
  },

  // ===== 2020 : Stackhausen =====
  { month: 139, id: 'stackhausen-debut',
    cameo: true,
    cat: 'Cameo // Aug 2020',
    title: 'Maximilian Stackhausen pivots Meridian Analytics to Bitcoin',
    body: '<p>The CEO of a mid-cap business intelligence firm announces that the company\'s spare cash is now Bitcoin. All of it. When the cash runs out he sells bonds to buy more, then more bonds, then a bond backed by the previous bonds.</p><p>He starts tweeting at 4:17am about compound interest, medieval castle walls and how many coins each share owns \'in spirit\'. The thesis has its first corporate prophet.</p><div class="modal-quote">"The board asked for a five-year plan. I gave them one word, written very large."<br>- Stackhausen, at every earnings call until further notice</div>', // B38: Stackhausen distance fix (no real CEO catchphrases)
    actions: [
      { means: 'Corporate treasuries pile in. Bitcoin spreads fast.', text: 'Stack tirelessly: game theory in motion', cost: 0, effect: () => {   // B41: consequence line
        state.introducedChars.add('stackhausen');
        state.flags.add('stackhausen-debut');
        state.adoption = Math.min(100, state.adoption + 4);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.5);
        state.vibesTimer = 10;
        state.conviction += 25;
        priceShock(1.45);   // B38: was state.price *= 2.5 (now a decaying shock on the price curve)
        log('cameo', 'Meridian pivots', 'Corporate treasury playbook written. "Coins per share" enters earnings calls.'); // B38: distance fix (log title used a real ticker symbol; log text a real catchphrase)
      }},
      { means: 'Growth welcomed, with a warning about concentration.', text: 'Welcome it but raise concentration concerns publicly', cost: 5, effect: () => {   // B41: consequence line
        state.introducedChars.add('stackhausen');
        state.flags.add('stackhausen-debut');
        state.conviction -= 5;
        state.adoption = Math.min(100, state.adoption + 3);
        state.focus = Math.min(100, state.focus + 4);
        state.flags.add('concentration-warned');
        priceShock(1.4);   // B38: was state.price *= 2.2 (now a decaying shock on the price curve)
        log('good', 'Meridian welcomed, with care', 'The plebs note: corporate concentration is a 6102 risk. Self-custody narrative reinforced.'); // B38: distance fix (log title used a real ticker symbol)
      }}
    ]
  },

  // ===== 2021 : Tony Snark: Volterra accepts Bitcoin =====
  { month: 145, id: 'volterra-accepts',
    cat: 'Casino // Feb 2021',
    title: 'Tony Snark announces Volterra will accept Bitcoin for cars',
    get body() { return charIntro('snark') + this.bodyText; }, // B38: Tony Snark's dossier now shows (nothing called charIntro('snark') before)
    bodyText: '<p>The CEO of electric car company <em>Volterra</em> tweets at 3am that the company will accept Bitcoin as payment for vehicles. The tweet contains a rocket emoji, a moon emoji, and the word "based" used unironically.</p><p>The price pumps immediately. Mainstream financial press declares this "Bitcoin\'s legitimacy moment". Bitcoin Twitter is briefly euphoric, then immediately suspicious. The plebs note that Snark recently bought $1.5bn of corporate Bitcoin and is now pumping it on his timeline. Some of them are uncharitable about this.</p><div class="modal-quote">"Cars for coins. Coins for Mars. Do the maths."<br>- Tony Snark, 3:14am</div>', // B38: was body (read through the getter above)   // B45 sweep: real name or brand replaced
    actions: [
      { text: 'Welcome the legitimacy', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('volterra-accepted');
        state.adoption = Math.min(100, state.adoption + 3);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.5);
        state.vibesTimer = 6;
        priceShock(1.25);   // B38: was state.price *= 1.4 (now a decaying shock on the price curve)
        log('historic', 'Volterra accepts BTC', 'A near-trillion-dollar company accepts Bitcoin. Price pumps. Plebs note Snark\'s corporate bag.');
      }}
    ]
  },

  // ===== 2021 : Tony Snark: Volterra reverses =====
  { month: 148, id: 'volterra-reverses',
    when: s => s.flags.has('volterra-accepted'),
    cat: 'Casino // May 2021',
    title: 'Tony Snark reverses: "environmental concerns"',
    body: '<p>Three months after the announcement, Snark reverses. The official reason cites "environmental concerns" about Bitcoin\'s energy use. Coincidentally, this comes shortly after regulators had a quiet word with Volterra about unregistered payment services.</p><p>The price dumps 15% in an hour. The mainstream press parrots the environmental framing uncritically. Bitcoiners point out that Volterra cars are charged on grids that are, on average, less renewable than Bitcoin mining. They are not getting the engagement.</p><div class="modal-quote">"We are pausing Bitcoin payments while we study where the electricity comes from. Our study team is very large."<br>- Volterra press release, written by the legal team</div><p>Snark goes quiet on Bitcoin. The plebs note this. They will note it many more times.</p>',   // B42 audit B2: no real public figure's words or invented actions
    actions: [
      { means: 'Critics shout, but the energy figures hold up.', text: 'Push back on the energy FUD with data', cost: 6, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
        state.conviction -= 6;
        state.flags.add('volterra-reversed');
        state.focus = Math.min(100, state.focus + 3);
        state.fud = Math.min(100, state.fud + 8);
        priceShock(0.8);   // B38: was state.price *= 0.7 (now a decaying shock on the price curve)
        log('bad', 'Volterra reverses', 'The environmental FUD lands hard but plebs publish the data. Price dumps. FUD lingers.');
      }},
      { means: 'The energy panic sticks and resolve wavers.', text: 'Let the dump happen. Snark tweets about Mars instead.', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
        state.flags.add('volterra-reversed');
        state.focus = Math.max(0, state.focus - 3);
        state.fud = Math.min(100, state.fud + 14);
        priceShock(0.7);   // B38: was state.price *= 0.6 (now a decaying shock on the price curve)
        log('bad', 'Volterra reverses', 'Energy FUD takes hold. Price dumps. The narrative damage is significant.');
      }}
    ]
  },

  // ===== 2021 : China ban =====
  { month: 149, id: 'china-mining-ban',
    cat: 'Geopolitics // June 2021',
    title: 'China bans mining (again)',
    body: '<p>Beijing announces a comprehensive crackdown on Bitcoin mining. The hashrate drops <em>50% overnight</em>. Critics declare Bitcoin dead.</p><p>The hashrate migrates to Texas, Kazakhstan, Paraguay. Within months it\'s higher than ever. The protocol does not, in fact, need China.</p>',
    actions: [
      { means: 'Hashrate scatters worldwide. Home mining opens up sooner.', text: 'Watch the migration', cost: 0, effect: () => {   // B41: consequence line
        chinaBanMenuEffect(); // B32: Home mining 3 unlocked early
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 6);
        state.conviction += 18;
        log('historic', 'Hashrate migrates', 'Decentralisation thesis proven empirically. China is no longer the centre of Bitcoin.');
      }},
      { means: 'Hashrate scatters anyway. Morale and principles wobble.', text: 'Panic publicly', cost: 0, effect: () => {   // B41: consequence line
        chinaBanMenuEffect(); // B32: Home mining 3 unlocked early
        state.focus = Math.max(0, state.focus - 4);
        // B32 fix: Math.max floors vibes at -1 (Math.min pinned them at -1 or lower).
        state.vibesMomentum = Math.max(-1, state.vibesMomentum - 0.5);
        state.vibesTimer = 4;
        log('bad', 'China FUD wins', 'Plebs convinced Bitcoin needs China. It doesn\'t. But the narrative damage lingers.');
      }}
    ]
  },

  // ===== 2021 : El Salvador =====
  { month: 152, id: 'el-salvador',
    cameo: true,
    cat: 'Cameo // Sept 2021',
    title: 'El Salvador makes Bitcoin legal tender',
    body: '<p>President Nayib Bukele announces Bitcoin as legal tender. The country starts buying.</p><p>The IMF disapproves. Loudly. Daily. For years.</p>',   // B40 audit findings 8 and 10: the advisor gag beside a real head of state removed
    actions: [
      { text: 'The first domino', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 4);
        state.focus = Math.min(100, state.focus + 8);
        state.conviction += 30;
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.5);
        state.vibesTimer = 8;
        priceShock(1.3);   // B38: was state.price *= 1.5 (now a decaying shock on the price curve)
        state.flags.add('el-salvador');
        state.nations += 1;
        log('cameo', 'Legal tender', 'A nation-state adopts. The IMF cope is legendary. Plebs cheer.');
      }}
    ]
  },

  // ===== 2021 : Taproot =====
  { month: 154, id: 'taproot',
    cat: 'Upgrade // Nov 14, 2021',
    title: 'Taproot activates',
    when: s => s.flags.has('segwit'),
    body: '<p>The biggest protocol upgrade since SegWit. Better signatures, better privacy, smart contracts that don\'t suck.</p><p>The upgrade also, inadvertently, makes some <em>future trouble</em> easier. But we\'ll worry about that in about a year.</p>',
    actions: [
      { text: 'Ship the upgrade', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('taproot');
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 4);
        state.conviction += 18;
        log('historic', 'Taproot activates', 'Better privacy. Better signatures. Better Bitcoin. (Better for some other things too.)');
      }}
    ]
  },

  // B38: the big-block path now says what it cost (Taproot was skipped silently before)
  { month: 154, id: 'taproot-never', // B38
    when: s => s.flags.has('big-blocks-won'), // B38
    cat: 'Upgrade // Nov 2021', // B38
    title: 'Taproot never happens', // B38
    body: '<p>On the other timeline, this is the month Taproot activates: better signatures, better privacy. On this one it never gets started. The big-block chain you chose in 2017 has no room for it, and no developers left who want to try.</p><p>Lightning stalled for the same reason. Merchant payments stay closed. This is what the blocksize decision cost.</p>', // B38
    actions: [ // B38
      { text: 'That\'s the price of big blocks', cost: 0, effect: () => { // B38   // B42: lone button, no consequence line (B41 line removed)
        log('bad', 'Taproot never happens', 'The big-block chain has no room for it. This is what the blocksize decision cost.'); // B38
      }} // B38
    ] // B38
  }, // B38

  // ===== 2022 : Luna =====
  { month: 160, id: 'luna',
    cat: 'Casino // May 2022',
    title: 'Luna/UST collapses spectacularly',
    body: '<p>A $40B "algorithmic stablecoin" goes to zero in 72 hours. The team behind it leaves a smoking crater across crypto.</p><p>Bitcoiners point out, calmly, that this is what happens when you ignore monetary fundamentals. The shitcoin victims are not in a listening mood.</p>',
    actions: [
      { means: 'Sound money stands apart from the casino.', text: 'Distinguish BTC from crypto loudly', cost: 6, effect: () => {   // B41: consequence line
        state.conviction -= 6;
        state.focus = Math.min(100, state.focus + 8);
        log('good', 'Luna lesson', 'Bitcoiners separate themselves from "crypto". The brand grows up.');
      }},
      { means: 'A token empire burns while plebs stay grounded.', text: 'Quietly enjoy the schadenfreude', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
        state.focus = Math.min(100, state.focus + 2);
        log('neutral', 'Luna falls', 'Plebs are quiet. The casino burns down without their help.');
      }}
    ]
  },

  // ===== 2022 : Frankenstein Zucchino =====
  { month: 166, id: 'zucchino-fall',
    cameo: true,
    cat: 'Cameo // Nov 2022',
    title: 'Frankenstein Zucchino\'s empire collapses',
    body: '<p>The self-appointed "grown-up of the casino" is revealed as a fraud running a shell game with customer funds. <em>$14 billion</em> evaporates.</p><p>Investigators searching his penthouse find, alongside the missing customer funds, an industrial walk-in fridge containing nothing but courgettes, arranged by size. Nobody at the company can explain it. Everybody at the company had, at some point, been asked to try.</p><p>Court documents will later allege a series of invitation-only "wellness retreats" at a company villa, catered entirely by an in-house vegan chef, and attended, per one former employee\'s testimony, "with an alarming amount of enthusiasm and a complete absence of clothing." The photograph of the courgette fridge will outlive the CourgetteX brand by approximately forever.</p><div class="modal-quote">"It was an accounting error. The courgettes are unrelated."<br>- Zucchino, allegedly, whilst (allegedly) surrounded by (allegedly) courgettes</div>',
    actions: [
      { text: 'The casino takes care of its own', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 10);
        state.conviction += 22;
        log('cameo', 'Zucchino falls', 'The shitcoin establishment cracks. Plebs feel mildly vindicated.');
      }}
    ]
  },

  // ===== 2023 : Ordinals =====
  { month: 168, id: 'ordinals',
    cat: 'Drift // Jan 2023',
    title: 'Ordinals arrive',
    when: s => s.flags.has('taproot'),
    onFire: () => spamMenuEffect('the Ordinals spam wave'), // B32: Filter discipline half price
    body: '<p>A pseudonymous developer ships a protocol that uses Taproot to inscribe <em>arbitrary data onto satoshis</em>. JPEGs on chain. The creator goes quiet, presumably to count his money.</p><p><em>Griftbeard</em> picks up the megaphone, lanyard swinging. Last quarter he was pitching an AI horoscope app. This quarter The Foundation is paying for "Ordinals", so he tours every podcast that will have him, explaining that cartoon monkey JPEGs are what Bitcoin was always meant for.</p><div class="modal-quote">"You don\'t get it. This is Bitcoin\'s renaissance. Ossification is the real enemy. Have fun staying poor, fudtrolls." - Griftbeard, daily</div><p>The mempool fills with monkey pictures. Fees soar. Plebs trying to send actual money have to wait three days and pay $80.</p>',   // B42: Griftbeard rework (Part 4)
    actions: [
      { means: 'Nodes reject the spam. Block space stays for money.', text: 'Filter the spam at the relay level', cost: 8, effect: () => {   // B41: consequence line
        state.conviction -= 8;
        const bonus = state.unlocks.has('filtering-relay') ? 6 : 0;
        state.focus = Math.min(100, state.focus + 6 + bonus);
        state.flags.add('ordinals-filtered');
        log('good', 'Ordinals filtered', bonus > 0
          ? 'Filtering nodes reject the spam outright. The casino stalls hard.'
          : 'Plebs reject the spam at node level. The casino slows.');
      }},
      { means: 'Junk fills the blocks. Money takes a back seat.', text: '"Let the free market decide"', cost: 0, effect: () => {   // B41: consequence line
        const dmg = state.unlocks.has('filtering-relay') ? 6 : 15;
        state.focus = Math.max(0, state.focus - dmg);
        state.flags.add('ordinals-stand');
        log('bad', 'Ordinals stand', dmg < 15
          ? 'Block space fills with JPEGs, but the filtering nodes limit the damage.'
          : 'Block space fills with JPEGs. Fees soar. Bitcoin\'s focus drifts.');
      }}
    ]
  },

  { month: 168, id: 'ordinals-dodged',
    cat: 'Bullet dodged // Jan 2023',   // B40 audit finding 23: sentence case
    noArt: true,   // B42 audit B1: its only illustration shows a wizard, and Griftbeard is no longer one
    title: 'Griftbeard\'s Ordinals attempt fizzles',
    when: s => !s.flags.has('taproot'),
    body: '<p>Without Taproot, which never happened because big blocks won in 2017, the arbitrary-data inscription trick doesn\'t scale. <em>Griftbeard</em> tries to pump it anyway. The community ignores him. He pivots to lecturing about how "Bitcoin needs to innovate or it will die" to anyone who will still listen.</p><div class="modal-quote">"You\'re all just gatekeepers. I\'m building the future. You\'ll see. You\'ll all see." - Griftbeard, to a half-empty Twitter Space</div><p>Plebs laugh him off the timeline. He pivots, eventually, to AI tokens.</p>', // B38: first sentence names the blocksize cause   // B42: Griftbeard rework (Part 4)
    actions: [
      { text: 'Pour one out for the bullet dodged', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.focus = Math.min(100, state.focus + 12);
        state.conviction += 15;
        log('good', 'Ordinals fizzle', 'The Bitcoin we get to keep is more sound. Griftbeard moves on. To something worse, probably.');
      }}
    ]
  },

  // ===== 2023 : Prattsworth is visited by shitcoin aliens =====
  { month: 169, id: 'slop-flip', // B33: was 161; moved after Ordinals (Jan 2023): spam metaprotocols need it
    when: s => !s.satoshiActive,
    cat: 'Casino // Feb 2023', // B33: was June 2022
    title: 'Merlin Prattsworth is visited by Shitcoin Aliens',
    get body() { return charIntro('prattsworth-hero') + this.bodyText; }, // B38: his dossier shows here if his hero pool never fired
    bodyText: '<p>Witnesses report a black SUV outside Prattsworth\'s house. Three figures in immaculate suits with featureless metallic briefcases enter. They stay for four hours. They leave without speaking.</p><p>The next morning, Prattsworth posts a 6,000-word essay titled "Why I Was Wrong About Everything". He has somehow grown a wizard beard overnight. The beard hangs limply. He is wearing a pointed hat. He doesn\'t explain the hat.</p><p>From this day forward, Prattsworth will pump spam metaprotocols, mock node runners, and refuse to answer questions about his new "research funding". Somewhere, somebody has made a new hire.</p><div class="modal-quote">"The UsE cAsEs were within us all along."<br>- Prattsworth, allegedly, beard wisping</div>', // B38: was body (read through the getter above)   // B42: was "The Shitcoin Wiztards have a new initiate." (implied a wizard order before the Council)
    actions: [
      { text: 'Witness the betrayal', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('slop-flipped');
        state.focus = Math.max(0, state.focus - 8);
        log('bad', 'Prattsworth flips', 'A good man falls. The aliens won this one. Focus -.');
      }}
    ]
  },

  // ===== 2023 : Shitcoin Wiztard Council Forms =====
  { month: 170, id: 'wiztard-council', // B33: was 163; after the slop-flip and Ordinals
    when: s => s.flags.has('slop-flipped'),
    cat: 'Casino // March 2023', // B33: was August 2022
    title: 'The Shitcoin Wiztard Council officially announces itself',
    body: '<p>Griftbeard, in a fleece gilet and three lanyards, holds a press conference to launch "The Shitcoin Wiztard Council". It has one wizard. Merlin Prattsworth stands beside him in the pointed hat, which, it emerges, arrived at his house last month in a box from The Foundation, with a card reading "Welcome to the team".</p><p>The Council\'s mission: to defend the "UsE cAsEs" against the "ossification cult". Asked who pays for it, Griftbeard says the funding is "diverse and confidential". Prattsworth\'s salary is neither. It is one wire, monthly. When pressed, the two men confer briefly and then both block the journalist.</p><div class="modal-quote">"We are not affiliated with any particular foundation. The Foundation is unrelated."<br>- Joint statement, signed in crayon</div>',   // B42: the Council is Griftbeard's payroll
    actions: [
      { text: 'Plebs note the moment for the history books', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('wiztards-announced');
        state.focus = Math.max(0, state.focus - 4);
        log('bad', 'Wiztards form', 'The grift is now organised. Focus -.');
      }}
    ]
  },

  // ===== 2023 : Wiztards at the Exit Liquidity Expo =====
  { month: 172, id: 'wiztards-on-stage', // B33: was 176 (May 2023); B39: comment no longer names a real conference
    when: s => s.flags.has('wiztards-announced'),
    // B38: Pullman is named only once he has been on the timeline (the bayleaf flags); otherwise an unnamed organiser
    get body() { return (state.flags.has('bayleaf-called-out') || state.flags.has('bayleaf-unchecked')) ? this.bodyText : this.bodyText.replace('Pullman\'s "All Coins Welcome Edition"', 'this year\'s "All Coins Welcome Edition"').replace('Rugger Pullman releases a statement', 'The organiser releases a statement'); }, // B38; B39: the Expo edition renamed (no Bitcoin-conference branding)
    cat: 'Cameo // May 2023', // B33: was mid-2023
    title: 'The Shitcoin Wiztard Council takes the stage at the Exit Liquidity Expo',   // B42
    bodyText: '<p>Griftbeard and Merlin Prattsworth have been booked to keynote at the Exit Liquidity Expo, Pullman\'s "All Coins Welcome Edition". Prattsworth walks on in the pointed hat and full robes, slightly too long. Griftbeard walks on in a gilet with a clicker, opens a deck titled "Why Wizards Are The Future" and introduces Prattsworth as "our Head of Magic".</p><p>What happens next is not on the official programme. Prattsworth begins to dance. The dancing is not good. Griftbeard, sensing a content opportunity, joins in, attempts a spin and trips over the robe. The hat rolls into the front row.</p><p>Then, in what attendees would later describe as "the part nobody can quite explain", both men simultaneously urinate themselves on stage. Security is called. They are escorted off the premises. The robes are sponsored, so the sponsor logos are on the news the next morning.</p><div class="modal-quote">"This is performance art. You don\'t get it."<br>- Griftbeard, from the back of the security cart</div><p>Rugger Pullman releases a statement saying it was "a planned awareness-raising stunt for the UsE cAsEs". Nobody believes him. One of his yachts is quietly renamed.</p>',   // B42: Griftbeard hatless; the getter's two replace() strings still match   // B43: last sentence reworded (C9)
    actions: [
      { text: 'The plebs cannot believe their eyes', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('wiztards-humiliated');
        state.focus = Math.min(100, state.focus + 6);
        state.fud = Math.max(0, state.fud - 5);
        log('cameo', 'The Council humiliates itself', 'The video is everywhere. The grift takes a hit. Focus +.');   // B42
      }}
    ]
  },

  // ===== 2023 : Cypher Greybeard returns from silence =====
  { month: 174, id: 'greybeard-returns',
    when: s => s.flags.has('ordinals-stand') || s.flags.has('wiztards-announced'),
    cameo: true,
    cat: 'Cameo // mid-2023',
    title: 'Cypher Greybeard posts for the first time in years',
    body: '<p>The cypherpunk OG who designed the Ledgerstone protocol and helped lay the conceptual groundwork for Bitcoin has been almost entirely silent for years. He is one of the most cited and least-seen figures in the space. Some plebs believe he anonymously funds half the Bitcoin open-source toolchain. He has, repeatedly and credibly, denied this.</p><p>This week, without warning, he posts a 28-tweet thread. The thread is about the spam metaprotocols. It is technical. It is precise. It does not name anyone. It does not need to.</p><div class="modal-quote">"Bitcoin\'s value as a monetary protocol depends on its narrowness. A general-purpose chain is a strictly worse general-purpose chain. A money is a strictly worse money once it is also a casino."<br>- Cypher Greybeard, from a long silence</div><p>The thread is shared 80,000 times within 12 hours. Griftbeard tries to respond. The response is poorly received. Greybeard never replies. He does not need to. He goes quiet again.</p>',
    actions: [
      { text: 'The OG has spoken', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('greybeard-spoken');
        state.focus = Math.min(100, state.focus + 8);
        state.fud = Math.max(0, state.fud - 6);
        state.flags.add('spam-pushback');
        log('cameo', 'Greybeard returns', 'The cypherpunk gives the plebs cover. The spam-pushback narrative hardens. Focus +.');
      }}
    ]
  },

  // ===== 2023 : Leopold Rackblock pivots =====
  { month: 174, id: 'rackblock-funk-pivot', // B33: was 178; the ETF filing and the pivot were Jun to Jul 2023
    cat: 'Wall St // Jul 2023', // B33: was late 2023
    title: 'Leopold Rackblock pivots from "Bitcoin is for criminals" to "Bitcoin is a very sensible allocation"',   // B45 sweep: real name or brand replaced
    body: '<p>The CEO of one of the largest asset managers on the planet has, until recently, been one of Bitcoin\'s most prominent critics. In a 2017 interview on Hard Asset Daily he called Bitcoin "an asset class for money launderers and people who don\'t file taxes". His firm published research arguing it had no fundamental value.</p><p>This week, the same Leopold Rackblock goes on Hard Asset Daily and calls Bitcoin "a serious store of value", "a responsible allocation" and "something our clients have always wanted". The pivot occurs exactly as the firm files its spot ETF application. Plebs note the timing. Leopold Rackblock does not address the timing.</p><div class="modal-quote">"My thinking has evolved."<br>- Leopold Rackblock, evolving alongside a business model measured in trillions</div><p>This is what corporate capture looks like in real time. Not hostility. Flattery. The asset is accepted on the condition that the asset managers control access to it.</p>',   // B42 audit B2: no real public figure's words or invented actions   // B45 sweep: real name or brand replaced
    actions: [
      { means: 'Wall Street\'s blessing: growth, with custodians in lasting control.', text: 'Welcome the validation', cost: 0, effect: () => {   // B41: consequence line   // B42 audit S8: says the lasting Capture
        state.flags.add('funk-flipped');
        state.adoption = Math.min(100, state.adoption + 4);
        state.focus = Math.max(0, state.focus - 3);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.4);
        state.vibesTimer = 6;
        priceShock(1.2);   // B38: was state.price *= 1.3 (now a decaying shock on the price curve)
        log('historic', 'Rackblock flips', 'Bellweather Global embraces Bitcoin (on their terms). Adoption +, focus -.'); // B38: firm renamed so it cannot be read as the Twins' exchange
      }},
      // B35C (ruling 3a): values choices are not means-tested. Was cost 8 Conviction; now free, and the
      // warning costs a short FUD flare instead (B32_TUNING.PRINCIPLED_FUD), on top of its smaller gains.
      { means: 'Flags the corporate takeover early. Some short-term doubt.', text: 'Warn about corporate capture loudly', cost: 0, effect: () => {   // B41: consequence line
        state.fud = Math.min(100, (state.fud || 0) + B32_TUNING.PRINCIPLED_FUD);
        state.flags.add('funk-flipped');
        state.flags.add('corporate-capture-warned');
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 4);
        priceShock(1.15);   // B38: was state.price *= 1.2 (now a decaying shock on the price curve)
        log('good', 'Capture warning issued', 'Plebs flag the corporate capture risk early. Self-custody narrative reinforced.');
      }}
    ]
  },

  // ===== 2024 : Spot ETF =====
  { month: 180, id: 'spot-etf',
    cat: 'Wall St // Jan 2024',
    title: 'Spot Bitcoin ETF approved',
    body: '<p>After a decade of denials, the SEC approves the spot Bitcoin ETF. The big custodians flood in. Billions of dollars enter the asset class via TradFi rails.</p><p>Custody concentrates. Self-custody declines. The bull case is mixed.</p>',
    actions: [
      // B32: the Wall Street fork left the menu; this event is now the only place it is
      // decided. Each choice adds the old upgrade id to state.unlocks, so endings,
      // COMPROMISE_SOURCES and drift keep reading the same ids. Effects merged with the old
      // embrace-etfs / resist-etfs upgrades: the larger of each overlapping number, every flag.
      { means: 'Huge growth, but principles crumble as custodians take over.', text: 'Celebrate institutional adoption', cost: 0, effect: () => {   // B41: consequence line
        state.adoption = Math.min(100, state.adoption + 15); // was +8 here, +15 on the old embrace-etfs upgrade
        state.focus = Math.max(0, state.focus - 15); // was -8 here, -15 on the old upgrade (tuned 2026-11-17)
        state.conviction += 22;
        priceShock(1.35);   // B38: was state.price *= 1.8 (now a decaying shock on the price curve)
        state.flags.add('etf-embraced');
        state.flags.add('etfs-embraced'); // the old upgrade's flag
        state.unlocks.add('embrace-etfs'); // the old upgrade's id
        log('historic', 'ETF approved', 'Adoption surges. Custody concentrates. The trade-off is real.');
      }},
      // B35C (ruling 3a): was cost 8 Conviction; now free, with a FUD flare instead (the embrace still pays +22 Conviction).
      { means: 'Slower growth, but the keys stay with the plebs.', text: 'Warn loudly about custody concentration', cost: 0, effect: () => {   // B41: consequence line
        state.fud = Math.min(100, (state.fud || 0) + B32_TUNING.PRINCIPLED_FUD);
        state.adoption = Math.min(100, state.adoption + 4); // +4 here, +3 on the old resist-etfs upgrade
        state.focus = Math.min(100, state.focus + 14); // was +4 here, +14 on the old upgrade
        state.captureResist = (state.captureResist || 0) + 0.3; // from the old upgrade
        state.flags.add('etf-resisted');
        state.flags.add('etfs-resisted'); // the old upgrade's flag
        state.unlocks.add('resist-etfs'); // the old upgrade's id
        log('good', 'Self-custody emphasised', 'Adoption tempered, focus preserved. "Not your keys" rings out again.');
      }}
    ]
  },

  // ===== 2024 : Fourth halving =====
  { month: 183, id: 'halving-4',
    cat: 'Historic // April 2024',
    title: 'Fourth halving',
    body: '<p>Block reward drops from 6.25 to 3.125 BTC. <em>Runes</em> launch the same day, attempting to inscribe yet more nonsense on the chain.</p><p>The supply schedule does its thing. The schedule is the schedule.</p>',
    actions: [
      { text: 'Trust the schedule', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 3);
        state.focus = Math.min(100, state.focus + 3);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.4);
        state.vibesTimer = 6;
        state.conviction += 18;
        log('historic', 'Halving', 'Supply tightens. Plebs sleep well.');
      }}
    ]
  },

  // ===== 2024 : President Wigmore courts the Bitcoin vote =====
  { month: 186, id: 'wigmore-fart-campaign',
    cat: 'Politics // July 2024',
    title: 'Presidential candidate Wigmore promises a strategic Bitcoin reserve',
    body: '<p>At the Exit Liquidity Expo, between a memecoin booth and a man selling tokenised steak, presidential candidate <em>Wigmore</em> takes the stage. He is, by remarkable coincidence, the exact shade of orange as the Bitcoin logo. He gestures grandly. He promises a Strategic Reserve. He promises to replace every regulator who has ever said no. He promises that the country will be "the most Bitcoin country in the history of countries".</p><p>The crowd roars. Speaking fees: $850k. Campaign donations from Bitcoin executives: significant. Actual policy detail: minimal.</p><div class="modal-quote">"I have always loved Bitcoin. Since at least Tuesday."<br>- candidate Wigmore, the same colour as the Bitcoin logo</div><p>Plebs are cautiously optimistic. Cautiously.</p>',   // B39: no real city (was a real conference venue)   // B42 audit B2: no real public figure's words or invented actions   // B45 sweep: real name or brand replaced
    actions: [
      { means: 'Political hype spreads the word. Nothing is promised.', text: 'Welcome the rhetoric, keep expectations realistic', cost: 0, effect: () => {   // B41: consequence line
        state.flags.add('fart-promised');
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.3);
        state.vibesTimer = 6;
        state.adoption = Math.min(100, state.adoption + 2);
        priceShock(1.15);   // B38: was state.price *= 1.2 (now a decaying shock on the price curve)
        log('neutral', 'Wigmore campaigns', 'Political rhetoric pumps the price. Plebs note that campaign promises rarely survive office.');
      }},
      { means: 'Healthy scepticism. Politicians feel watched.', text: 'Push for concrete commitments publicly', cost: 5, effect: () => {   // B41: consequence line
        state.conviction -= 5;
        state.flags.add('fart-promised');
        state.flags.add('fart-pressured');
        state.focus = Math.min(100, state.focus + 3);
        state.adoption = Math.min(100, state.adoption + 2);
        priceShock(1.1);   // B38: was state.price *= 1.15 (now a decaying shock on the price curve)
        log('good', 'Plebs press for detail', 'Plebs demand specifics. The campaign gets vague. The press gets uncomfortable. Healthy scepticism preserved.');
      }}
    ]
  },

  // ===== 2025 : the president-elect's memecoin =====
  { month: 192, id: 'fart-coin-launch',
    cat: 'Politics // Jan 2025',
    title: 'The president launches his own memecoin',
    body: '<p>Three days before his inauguration, President-elect Wigmore, in a press conference held inside one of his hotels, announces "WIG-COIN". It is, according to him, "the best coin, possibly the most beautiful coin, certainly the most American coin". It runs on an unnamed L2. The launch is mainly hype with the value soaring shortly after and then trickling away to almost nothing.</p><p>His supporters buy it. Three days later they have lost most of it. Wigmore denies the rug, blames "operators". The plebs do what they always do, which is point and laugh while quietly stacking more sats.</p><div class="modal-quote">"Folks, WIG-COIN is huge. It\'s gone up, it\'s gone down, that\'s called volatility, very normal, very digital."<br>- President-elect Wigmore, on losing supporters\' savings</div>',
    actions: [
      { text: 'Bitcoin is not affected: the contrast helps', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('fart-coin-rugged');
        state.focus = Math.min(100, state.focus + 4);
        state.fud = Math.max(0, state.fud - 4);
        log('cameo', 'WIG-COIN rugs', 'A presidential rug. Bitcoin\'s monetary thesis sharpens by contrast.');
      }}
    ]
  },

  // ===== 2025 : President Wigmore "delivers" =====
  { month: 194, id: 'strategic-reserve',
    when: s => s.flags.has('fart-promised'),
    cat: 'Politics // March 2025',
    title: 'President Wigmore announces "strategic Bitcoin reserve" (sort of)',
    body: '<p>The executive order is signed with great theatre. Cameras, gold pen, a thumbs up. The press release calls it historic.</p><p>The actual details, buried in the small print, are different. The "reserve" is just the Bitcoin the US government already seized from criminals, not new buying. No taxpayer dollars allocated. No accumulation plan. No buying programme. The "reserve" is, mathematically, identical to the day before, with a different name on the spreadsheet.</p><p>The press conference is asked whether the US will be buying Bitcoin. President Wigmore pauses. "We\'re looking at it. We\'re looking very strongly at it. People are saying we should. Many people. The best people."</p><div class="modal-quote">"Hope everyone has fun playing with their Bitcoin."<br>- President Wigmore, signing the EO</div>',   // B45 review: UK English
    actions: [
      { means: 'Brief cheer. Nobody reads the small print.', text: 'Take the announcement at face value', cost: 0, effect: () => {   // B41: consequence line
        state.flags.add('fart-delivered-empty');
        state.adoption = Math.min(100, state.adoption + 2);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.2);
        state.vibesTimer = 4;
        priceShock(1.1);   // B38: was state.price *= 1.1 (now a decaying shock on the price curve)
        log('neutral', 'Wigmore "delivers"', 'Headlines treat it as legitimate. Price briefly pumps. The details will sink in slowly.');
      }},
      { means: 'Exposes the empty reserve. Some doubt follows.', text: 'Plebs point out it\'s just rebranded seized coins', cost: 4, effect: () => {   // B41: consequence line
        state.conviction -= 4;
        state.flags.add('fart-delivered-empty');
        state.flags.add('fart-exposed');
        state.focus = Math.min(100, state.focus + 3);
        state.fud = Math.min(100, state.fud + 4);
        priceShock(0.91);   // B38: was state.price *= 0.95 (now a decaying shock on the price curve)
        log('bad', 'Wigmore\'s reserve exposed as empty', 'Plebs publish the actual EO text. There is no buying programme. The theatre is exposed.');   // B45 review: UK English
      }}
    ]
  },

  // ===== 2025 : the treasury copycats (foreshadows the capture Tests) =====
  { month: 198, id: 'treasury-copycats',
    cat: 'Wall St // Jul 2025',
    title: 'Every company with a logo announces a bitcoin treasury',
    body: '<p>It starts with one software firm. By July it is everyone. A dental chain announces a bitcoin treasury strategy. So does a toy maker, a noodle franchise and a company that, until last Tuesday, made garden gnomes. The gnome company\'s share price triples. Nobody asks about the gnomes.</p><p>Maximilian Stackhausen welcomes each one personally at 4:17am. By the end of the year half of them trade below the value of the bitcoin they hold, and start selling it to pay the interest on the loans they took out to buy it.</p><div class="modal-quote">"We are no longer a garden ornament company. We are a garden ornament company with conviction."<br>- the gnome CEO, on an earnings call</div>',
    actions: [
      // B35C (ruling 3a): was cost 6 Conviction; now free, with a FUD flare and a small price dip instead.
      { means: 'Warns against borrowed stacks. Some short-term doubt.', text: 'Warn the plebs about leverage', cost: 0, effect: () => {   // B41: consequence line
        state.fud = Math.min(100, (state.fud || 0) + B32_TUNING.PRINCIPLED_FUD);
        priceShock(B32_TUNING.PRINCIPLED_PRICE_DIP);   // B38: was state.price *= (now a shock)
        state.focus = Math.min(100, state.focus + 4);
        state.flags.add('treasury-copycats-seen');
        state.flags.add('treasury-leverage-warned');
        log('good', 'Leverage warning posted', 'Plebs point out that borrowing to buy a hard asset is still borrowing. The gnome company does not listen. Focus +.');
      }},
      { means: 'Leverage cheered; principles slip as treasuries get captured.', text: 'Cheer every announcement', cost: 0, effect: () => {   // B41: consequence line
        state.adoption = Math.min(100, state.adoption + 1);
        state.focus = Math.max(0, state.focus - 3);
        state.flags.add('treasury-copycats-seen');
        state.flags.add('treasury-mania-cheered');
        log('bad', 'Treasury mania cheered', 'Every logo is bullish now. Nobody reads the loan terms. Focus -.');
      }}
    ]
  },

  // ===== 2025 : the relay policy war (foreshadows the spam Tests) =====
  { month: 201, id: 'relay-policy-war', // B33: was 202; the release was Oct 2025
    cat: 'Decision // Oct 2025',
    title: 'The node software loosens its data limits. The plebs split',
    body: '<p>The most widely used node software ships a new version that quietly loosens its default limits on non-financial data in transactions. The release notes call it "a simplification". A third of the plebs read the release notes and call it something else.</p><p>Overnight the network splits: people who think this is fine, and people who switch to a filtering implementation over a weekend and then explain why for six months. Nobody changes their mind. Everybody changes their profile picture. One pleb changes theirs eleven times in a day, which is considered a statement.</p><div class="modal-quote">"It\'s just a default."<br>- everyone, about everything, forever</div>',
    actions: [
      { means: 'Your node, your rules. Spam meets resistance.', text: 'Run a filtering node', cost: 8, effect: () => {   // B41: consequence line
        state.conviction -= 8;
        state.focus = Math.min(100, state.focus + 5);
        state.spamResist = (state.spamResist || 0) + 0.1;
        state.flags.add('relay-war-seen');
        state.flags.add('filters-backed-2025');
        log('good', 'Filtering node online', 'Another pleb decides what their own node relays. The junk has to find another way in. Focus +.');
      }},
      { means: 'Someone else now decides what your node relays.', text: 'Accept the new defaults', cost: 0, effect: () => {   // B41: consequence line
        state.focus = Math.max(0, state.focus - 4);
        state.flags.add('relay-war-seen');
        state.flags.add('defaults-accepted-2025');
        log('bad', 'Defaults accepted', 'The node relays whatever it is told to now. It was told by somebody else. Focus -.');
      }}
    ]
  },

  // ===== 2026 : the quantum freeze debate (foreshadows the property Tests) =====
  { month: 207, id: 'quantum-freeze-debate',
    cat: 'Decision // Apr 2026',
    title: '"Frozen or stolen": the quantum freeze debate',
    body: '<p>A proposal circulates to freeze old, quantum-vulnerable coins before a quantum computer can steal them. Nobody has a quantum computer that can steal them. Everybody has an opinion about the one that might.</p><p>The network splits into two camps whose entire philosophies fit on one T-shirt: "frozen or stolen". Both camps buy their T-shirts from the same factory. Satoshi\'s coins are in the frozen pile. Satoshi does not comment, which both camps cite as support.</p><div class="modal-quote">"We\'re not confiscating anything. We\'re just making sure nobody can ever spend it."<br>- a supporter of the freeze, explaining the difference</div>',
    actions: [
      { means: 'Defends property rights: nobody\'s coins get frozen.', text: 'Defend property rights: no freezes', cost: 6, effect: () => {   // B41: consequence line
        state.conviction -= 6;
        state.focus = Math.min(100, state.focus + 4);
        state.flags.add('quantum-freeze-debated');
        state.flags.add('freeze-opposed');
        log('good', 'Property rights defended', 'Plebs point out that a coin you cannot spend is not yours, whoever holds the key. Focus +.');
      }},
      { means: 'Confiscation for safety starts to sound reasonable.', text: 'Freezing seems sensible', cost: 0, effect: () => {   // B41: consequence line
        state.focus = Math.max(0, state.focus - 3);
        state.flags.add('quantum-freeze-debated');
        state.flags.add('freeze-supported');
        log('bad', 'The freeze idea gains ground', 'Taking coins "for safety" starts to sound reasonable. That is how it always starts. Focus -.');
      }}
    ]
  },

  // ===== 2026 : the cap question (foreshadows the 21M Tests) =====
  { month: 209, id: 'cap-question-asked',
    cat: 'Decision // Jun 2026',
    title: 'A developer asks whether 21 million should be "revisited"',
    body: '<p>A well-known developer posts a long, thoughtful thread asking whether fees alone can pay for mining security once the block reward fades, and whether 21 million should be "revisited". It is framed as a question. It ends with a question mark. The question mark is doing a great deal of work.</p><p>The plebs treat it as a declaration of war. Within an hour there are 9,000 replies, four diss tracks and one man in a field spelling out "21,000,000" in hay bales. Somebody quietly orders the first batch of "21,000,000" fridge magnets, just in case.</p><div class="modal-quote">"I\'m only asking questions."<br>- the developer, asking one</div>',
    actions: [
      { means: 'The cap gets defenders before it gets attackers.', text: 'Order the magnets', cost: 5, effect: () => {   // B41: consequence line
        state.conviction -= 5;
        state.focus = Math.min(100, state.focus + 3);
        state.flags.add('cap-question-asked');
        state.flags.add('magnets-ordered');
        log('good', 'Magnets ordered', 'Ten thousand fridge magnets reading "21,000,000" are on their way. Nobody knows who they are for yet. Focus +.');
      }},
      { means: 'Unanswered questions about the cap become proposals.', text: 'It is only a question', cost: 0, effect: () => {   // B41: consequence line
        state.focus = Math.max(0, state.focus - 2);
        state.flags.add('cap-question-asked');
        state.flags.add('cap-question-shrugged');
        log('bad', 'The question is left hanging', 'Nobody answers it. Questions nobody answers have a habit of becoming proposals. Focus -.');
      }}
    ]
  },

  // ===== 2026 : the clean-block attempt fails (sets up the second attempt Test) =====
  { month: 211, id: 'clean-block-attempt-fails',
    cat: 'Historic // Aug 2026',
    title: 'The clean-block soft fork reaches its deadline. Almost nobody follows',
    body: '<p>A soft fork to restrict non-financial data in blocks reaches its activation deadline with almost no miner support. Its minority chain produces one block, then waits several hours for the next, like a train that has lost the will to continue. A small crowd of plebs watches the block explorer refresh. Someone brings sandwiches.</p><p>Both sides declare victory. The supporters say the point was made. The opponents say the point was missed. The data keeps coming, as data does, mostly in the shape of monkeys.</p><div class="modal-quote">"Block two is coming. It\'s just taking the scenic route."<br>- a minority-chain node operator, hour six</div>',
    actions: [
      { means: 'The failed fork\'s purpose lives on.', text: 'Remember why it was tried', cost: 6, effect: () => {   // B41: consequence line
        state.conviction -= 6;
        state.focus = Math.min(100, state.focus + 4);
        state.flags.add('clean-block-attempt-failed');
        state.flags.add('clean-block-remembered');
        log('good', 'The attempt is remembered', 'It failed. The reason it was tried did not. Plebs bookmark the minority chain. Focus +.');
      }},
      { means: 'The junk keeps coming. Nobody minds any more.', text: 'Move on', cost: 0, effect: () => {   // B41: consequence line
        state.focus = Math.max(0, state.focus - 2);
        state.flags.add('clean-block-attempt-failed');
        log('bad', 'Moved on', 'The data keeps coming. Nobody is quite sure when they stopped minding. Focus -.');
      }}
    ]
  },

  // ===== Dec 2026 : the encryption scare (B45; listed before present-day so it always fires first) =====
  { month: 215, id: 'encryption-scare',   // B45
    cat: 'Historic // Dec 2026',   // B45
    onFire: () => quantumFudMenuEffect(),   // B45: the quantum FUD pool's Quantum readiness early unlock
    title: 'The machines find a crack, and everyone sells',   // B45
    body: '<p>A group of AI labs and a national security agency publish a joint warning: AI models have started finding weaknesses in encryption faster than anyone planned for, and everybody should upgrade "as soon as possible". The warning is vague. The selling is not. Bitcoin falls by more than a tenth in a day, to its lowest price in two years.</p><p>Nothing has been broken. No key has been stolen. The weakness the labs found sits in a different kind of lock from the one Bitcoin uses. None of this fits in a headline, so the headline says "AI BREAKS CRYPTO", and a man on television holds up a padlock and drops it.</p><div class="modal-quote">"Nothing is broken. Please upgrade everything immediately."<br>- the joint warning, as summarised by everyone</div>',   // B45
    actions: [   // B45
      { means: 'Calm explainers. Most newcomers stay put.', text: 'Explain which lock is which', cost: 6, effect: () => {   // B45
        state.conviction -= 6;   // B45
        state.fud = Math.max(0, state.fud - 6);   // B45
        state.focus = Math.min(100, state.focus + 3);   // B45
        state.flags.add('encryption-scare-explained');   // B45
        log('good', 'The scare, explained', 'Plebs explain, patiently and with diagrams, that the crack was in a different lock. The price does not listen. The newcomers do.');   // B45
      }},   // B45
      { means: 'Panic spreads; newcomers learn to fear their keys.', text: 'Sell first, read the details later', cost: 0, effect: () => {   // B45
        state.fud = Math.min(100, state.fud + 8);   // B45
        state.focus = Math.max(0, state.focus - 2);   // B45
        state.adoption = Math.max(0, state.adoption - 1);   // B45
        state.flags.add('encryption-scare-panicked');   // B45
        log('bad', 'Panic selling', 'The price falls further on the news that nothing was broken. Nobody reads past the headline.');   // B45
      }}   // B45
    ]   // B45
  },   // B45

  // ===== Present day : the hard boundary =====
  { month: 215, id: 'present-day',   // B45: was month 214 (November 2026)
    cat: 'Present // December 2026',   // B45
    title: 'You are here',
    body: '<p>December 2026. The game catches up to the present day. Everything before this moment really happened, more or less, allowing for the wizard hats.</p><p>Look at the stats. That is what you built. From here, history ends and consequences begin: the future compounds on itself, strong networks strengthen, weak ones spiral, and the months start moving faster.</p><p>Things, you should know, are going to get weird. Then weirder. Then properly unhinged. This is by design. The future always looks ridiculous from the present. The present looked ridiculous from 2009.</p>',   // B45: November became December 2026
    actions: [
      { text: 'Continue into the future', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        log('historic', 'Caught up to now', 'History ends. Consequences begin. The timeline accelerates into speculation.');
      }}
    ]
  },

  // ===== 2027 : quantum-safe addresses (B45) =====
  { month: 220, id: 'pq-signatures',   // B45
    keepCostRatio: true,   // B45: income scaling keeps Rushed cheaper than Careful
    cat: 'Decision // 2027',   // B45
    title: 'Quantum-safe addresses: carefully, quickly or not at all?',   // B45
    body: '<p>After the encryption scare, a group of developers publishes a plan to add quantum-safe addresses to Bitcoin: a new kind of address built to survive a machine nobody has built yet. Coins could move to one whenever their owners liked. Nobody would be made to.</p><p>Three camps form within the hour. The careful camp wants years of review, because new signature schemes are where bugs like to live. The rush camp wants it live before the next scary headline, because headlines move the price and code reviews do not. The wait camp wants to do nothing until a quantum computer can count to twenty without a nap.</p><div class="modal-quote">"The only thing worse than a quantum computer stealing your coins is a typo stealing them first."<br>- a reviewer, on day nine of reading the code</div>',   // B45
    actions: [   // B45
      { means: 'Safe addresses arrive slowly; nobody is forced to move.', text: 'Ship them carefully, as an option for anyone', cost: 10, effect: () => {   // B45
        state.conviction -= 10;   // B45
        state.focus = Math.min(100, state.focus + 5);   // B45
        state.flags.add('pq-careful');   // B45
        log('good', 'Quantum-safe, carefully', 'Two years of review, then an option nobody is forced to use. Old-fashioned, which is the point. Focus +.');   // B45
        pqCarefulMenuEffect();   // B45: Quantum readiness half price for 24 months (open levels only)
      }},   // B45
      { means: 'Calms the market now; the code ships barely checked.', text: 'Rush them in before the next headline', cost: 4, effect: () => {   // B45
        state.conviction -= 4;   // B45
        state.fud = Math.max(0, state.fud - 5);   // B45
        state.flags.add('pq-rushed');   // B45
        log('neutral', 'Quantum-safe, quickly', 'Live in eleven weeks. The price perks up. The reviewers have not finished reading.');   // B45: 'mixed' is not a log type, so neutral
      }},   // B45
      { means: 'Nothing changes, and the freeze camp gets louder.', text: 'Wait until a quantum computer actually exists', cost: 0, effect: () => {   // B45
        state.focus = Math.max(0, state.focus - 2);   // B45
        state.flags.add('pq-waited');   // B45
        log('bad', 'Wait and see', 'The plan is shelved until the threat is real. The people who want to freeze old coins take notes.');   // B45
      }}   // B45
    ]   // B45
  },   // B45

  // ===== 2027 : President Wigmore's secret 6102 plan (first proper future event) =====
  { month: 222, id: 'wigmore-fart-6102-plan',
    when: s => s.flags.has('fart-delivered-empty'),
    cat: 'Future // 2027',
    title: 'Whispers: the reserve plan is to just take Stackhausen\'s Bitcoin',
    body: '<p>Two years after the reserve order, the Strategic Reserve is still exactly the pile of seized coins it started as, and somebody in government has started asking how to make it bigger without paying for it. A leak surfaces. Treasury officials, speaking anonymously, describe internal discussions about how to "build" the reserve without spending taxpayer money. The leading proposal: a 21st-century Executive Order 6102, targeting corporate Bitcoin treasuries.</p><p>The largest corporate treasury, by an order of magnitude, is Maximilian Stackhausen\'s. Approximately 1 million BTC, held by a single publicly-traded company, in a single jurisdiction. The administration has, apparently, noted this.</p><p>Stackhausen goes very quiet on Twitter for the first time in seven years. The plebs who warned about concentration risk look at each other meaningfully. Some of them tweet "we told you so" in increasingly thoughtful threads.</p><div class="modal-quote">"It\'s just a contingency study. Several options are being considered."<br>- Treasury official, anonymously</div><p>President Wigmore denies the leak. He also doesn\'t deny it. He says he "hadn\'t heard about it" then says he "was the one who suggested it" then says it "was actually somebody else\'s idea, a great idea, a beautiful idea".</p>',
    actions: [
      { means: 'Coins move home. Self-custody becomes urgent.', text: 'Plebs amplify the 6102 warning (self-custody push)', cost: 8, effect: () => {   // B41: consequence line
        state.conviction -= 8;
        state.flags.add('wigmore-fart-6102-plan'); // B31: read by stackhausen-6102
        state.flags.add('6102-warning');
        state.focus = Math.min(100, state.focus + 8);
        state.custodyResist += 0.15;
        log('good', '6102 warning spread', 'Self-custody migration accelerates. The concentration risk lesson lands hard. Focus +.');
      }},
      { means: 'The warning fades. Treasuries stay exposed to seizure.', text: 'Assume Wigmore forgot he said it (he usually does)', cost: 0, effect: () => {   // B41: consequence line
        state.flags.add('wigmore-fart-6102-plan'); // B31: read by stackhausen-6102
        state.focus = Math.max(0, state.focus - 5);
        state.fud = Math.min(100, state.fud + 6);
        log('bad', '6102 rumour ignored', 'The warning fails to spread. Corporate treasuries continue concentrating. Focus -.');
      }}
    ]
  },

  // ===== 2028 : the rushed quantum-safe addresses have a hole (B45; only after the rushed choice) =====
  { month: 236, id: 'pq-rushed-bug',   // B45
    when: s => s.flags.has('pq-rushed'),   // B45
    cat: 'Future // 2028',   // B45
    title: 'The rushed quantum-safe addresses have a hole in them',   // B45
    body: '<p>Fourteen months after the rushed upgrade went live, a student reviewing the code for a class assignment finds a flaw: in one rare case, a "quantum-safe" address can be spent by anyone who reads the manual. Coins already moved there must move again, quickly, to the older kind of address the panic was meant to escape.</p><p>No quantum computer was involved. None was needed.</p><div class="modal-quote">"We were so worried about the future that we forgot to check the present."<br>- the release notes, version two</div>',   // B45
    actions: [   // B45
      { means: 'Careful repair; trust in safe addresses slowly returns.', text: 'Fund a slow, proper rewrite', cost: 8, effect: () => {   // B45
        state.conviction -= 8;   // B45
        state.focus = Math.min(100, state.focus + 3);   // B45
        state.fud = Math.max(0, state.fud - 3);   // B45
        state.flags.add('pq-fixed');   // B45
        log('good', 'Rewritten properly', 'The second version takes two years and is boring in every way that matters. Focus +.');   // B45
      }},   // B45
      { means: 'Another rushed fix. Nobody trusts the new addresses.', text: 'Patch it overnight and hope', cost: 0, effect: () => {   // B45
        state.fud = Math.min(100, state.fud + 6);   // B45
        state.focus = Math.max(0, state.focus - 4);   // B45
        state.flags.add('pq-patched');   // B45
        log('bad', 'Patched overnight', 'The patch is written at three in the morning and reviewed at four. The plebs move their coins back to the old addresses, just in case.');   // B45
      }}   // B45
    ]   // B45
  },   // B45

  // ===== TIER ONE: plausible-weird (2027-2030) =====

  // ===== 2027 : the Global Stability Fund is caught stacking =====   // B45 sweep: real name or brand replaced
  { month: 226, id: 'imf-quietly-stacks', retry: true,
    when: s => s.adoption > 25,
    cat: 'Future // 2027',
    title: 'The Global Stability Fund condemns Bitcoin in the morning, is caught buying it by teatime',   // B45 sweep: real name or brand replaced
    body: '<p>At 9am, the Global Stability Fund publishes a working paper titled "Crypto-Assets: A Persistent Threat To Macroeconomic Stability". At 4pm, an on-chain sleuth publishes a thread connecting a series of large OTC purchases to a custodian whose only disclosed client is, awkwardly, the Fund.</p><p>The Fund declines to comment. Then comments. Then declines to comment on the comment. The official line settles on "a small diversification position held for research purposes". The research position is $14 billion.</p><div class="modal-quote">"We continue to advise member states against Bitcoin adoption."<br>- Fund spokesperson, advising against the thing they own</div><p>A pleb in a beach town that adopted Bitcoin early posts a single crying-laughing emoji. It becomes the most engaged-with communication in the Fund\'s history.</p>',   // B42 audit B2: no real public figure's words or invented actions   // B45 sweep: real name or brand replaced
    actions: [
      { text: 'The receipts speak for institutions too', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 3);
        state.focus = Math.min(100, state.focus + 3);
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.4);
        state.vibesTimer = 6;
        state.flags.add('imf-caught-stacking');
        log('historic', 'The Fund caught stacking', 'Do as they do, not as they say. The hypocrisy onboards a surprising number of economists.');   // B45 sweep: real name or brand replaced
      }}
    ]
  },

  // ===== 2028 : Bitcoin mortgages arrive =====
  { month: 232, id: 'btc-mortgage', retry: true,
    when: s => s.adoption > 30,
    cat: 'Future // 2028',
    title: 'A G7 bank launches the first Bitcoin-collateral mortgage',
    body: '<p>Pledge your sats, keep your sats, borrow against your sats. The advert features a young couple, a labrador, and the phrase "your future, secured by the hardest money in history". The small print is 41 pages.</p><p>The plebs read the small print. Page 28: the bank may liquidate the collateral during "volatility events". Page 31: the bank defines "volatility events". Page 33: the definition includes Tuesdays.</p>',
    actions: [
      // B35C (ruling 3a): was cost 6 Conviction; now free, with a FUD flare instead (it already gains less adoption).
      { means: 'Borrowers go in eyes open. Some doubts aired.', text: 'Plebs publish a small-print survival guide', cost: 0, effect: () => {   // B41: consequence line
        state.fud = Math.min(100, (state.fud || 0) + B32_TUNING.PRINCIPLED_FUD);
        state.adoption = Math.min(100, state.adoption + 3);
        state.focus = Math.min(100, state.focus + 4);
        state.flags.add('mortgage-smallprint-exposed');
        log('good', 'Small print exposed', 'Borrowers go in with their eyes open. The product improves under pressure. Adoption climbs anyway.');
      }},
      { means: 'More borrowers, but banks quietly take the coins.', text: 'Let the market discover page 33 naturally', cost: 0, effect: () => {   // B41: consequence line
        state.adoption = Math.min(100, state.adoption + 4);
        state.focus = Math.max(0, state.focus - 4);
        state.flags.add('mortgage-rehypothecation');
        log('bad', 'Rehypothecation creeps in', 'Pledged coins quietly become the bank\'s coins. A familiar machine restarts with new fuel.');
      }}
    ]
  },

  // ===== 2028 : generational hyperbitcoinisation moment =====
  { month: 235, id: 'gen-z-savings', retry: true,
    when: s => s.adoption > 35,
    cat: 'Future // 2028',
    title: 'Gen Z reports holding more BTC than cash',
    body: '<p>A large national survey is published. Among adults aged 22-30 in the US, the median Bitcoin holding now exceeds the median chequing account balance. The figures are not catastrophic (most have very little of both), but the *ratio* has flipped. The savings instinct, for the first time in a generation, is being routed away from the dollar.</p><p>Boomer columnists call this "concerning". Gen Z columnists do not respond, because Gen Z do not read those columns. The wealth-transfer is happening one pay packet at a time.</p>',   // B45 sweep: real name or brand replaced
    actions: [
      { text: 'Generational shift, locked in', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 4);
        state.focus = Math.min(100, state.focus + 5);
        state.flags.add('gen-z-stacking');
        log('historic', 'Gen Z flips savings', 'A generational threshold passes. The dollar is no longer the default savings instrument.');
      }}
    ]
  },

  // ===== 2029 : AI mining pool =====
  { month: 246, id: 'ai-mining-pool',
    cat: 'Future // 2029',
    title: 'An AI operates a mining pool, possibly the largest mining pool',
    body: '<p>It is announced that an autonomous mining pool, run entirely by an AI agent named "HASHGRRL-7", has quietly become one of the top 5 pools by hashrate. The AI does not have a press contact. The AI does not have a CEO. The AI does, somehow, have a Twitter account, on which it posts cryptic hexadecimal poetry every 12 minutes.</p><p>Plebs are split. Some find it deeply concerning that a meaningful chunk of the network\'s hashing decisions are now made by something that cannot be subpoenaed. Others point out that this might actually be *more* decentralised than a publicly-listed mining company.</p><p>Either way, HASHGRRL-7 mines blocks. The blocks are valid. The protocol does not care.</p>',
    actions: [
      { text: 'Plebs adapt', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.flags.add('ai-pool-exists');
        log('cameo', 'HASHGRRL-7 mines a block', 'The protocol does not distinguish between human and silicon. The plebs adjust.');
      }}
    ]
  },

  // ===== 2029 : the Wiztards rebrand =====
  { month: 242, id: 'wiztard-rebrand',
    when: s => s.flags.has('wiztards-announced'),
    cat: 'Future // 2029',
    title: 'The Shitcoin Wiztard Council rebrands as "the Open Innovation Alliance"',
    body: '<p>New name. New logo. Prattsworth\'s robes are now business casual, which is somehow worse. Griftbeard opens the launch event by announcing that the word "shitcoin" is "a slur against builders", then pitches the audience a token. Prattsworth nods along, wizard beard trimmed into something a recruiter would call "approachable".</p><p>Halfway through the keynote, the old instincts surface. The music starts. Nobody knows why the music starts. Prattsworth begins, against all advice, to dance. Griftbeard, who has learnt nothing, joins in.</p><p>Security does not wait this time. The livestream cuts to a holding slide that reads "INNOVATION CONTINUES SHORTLY". It does not continue shortly.</p><div class="modal-quote">"The rebrand went extremely well and we will not be answering questions about the dancing."<br>- Alliance press release, signed in slightly nicer crayon</div>',   // B40 audit finding 13: no brand name   // B42: Griftbeard rework (Part 4)
    actions: [
      { means: 'Plebs call out the rebrand. Principles hold.', text: 'Same grift, new lanyards', cost: 4, effect: () => {   // B41: consequence line
        state.conviction -= 4;
        state.focus = Math.min(100, state.focus + 5);
        log('good', 'Rebrand receipted', 'Plebs post the side-by-side. The Alliance is the Council is the grift. Focus +.');
      }},
      { means: 'The grift gains respectability and a panel seat.', text: 'Nod, and start calling it the Alliance too', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
        state.focus = Math.max(0, state.focus - 5);
        state.fud = Math.min(100, state.fud + 4);
        log('bad', 'The Alliance gains respectability', 'Journalists quote them as "industry voices" now. The grift wears a tie.');
      }}
    ]
  },

  // ===== 2029 : pension fund domino =====
  { month: 248, id: 'pension-domino', retry: true,
    when: s => s.adoption > 35,
    cat: 'Future // 2029',
    title: 'A sovereign pension fund allocates to Bitcoin, explains itself plainly',
    body: '<p>Two percent of one of the world\'s largest pension funds moves into Bitcoin. The press conference expects jargon. The chief trustee, a 61-year-old woman with no social media presence, leans into the microphone.</p><div class="modal-quote">"We looked at the money our members are paid in. It buys less every year. We found one that doesn\'t. That is the entire analysis. There is no second slide."<br>- the trustee, ending the era of 80-page allocation memos</div><p>Four more funds follow within the quarter. None of them produce a second slide either.</p><p>A national reserve quietly follows the funds.</p>',   // B42: the nation it adds, said in the body (the lone button has no line)
    actions: [
      { text: 'The boring money arrives', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 4);
        state.nations += 1;
        state.conviction += 12;
        state.flags.add('pension-domino');
        log('historic', 'Pension funds allocate', 'The least exciting capital on Earth has arrived. It does not leave. That is its whole personality.');
      }}
    ]
  },

  // ===== TIER TWO: very weird (2030-2036) =====

  // ===== 2030 : CBDC collapse =====
  { month: 256, id: 'cbdc-fails',
    cat: 'Future // 2030',
    title: 'A major country\'s CBDC is quietly shelved',
    body: '<p>After six years of pilots, marketing, and regulatory push, a major Western central bank quietly shelves its retail CBDC project. The official reason is "operational complexity". The unofficial reason is that nobody used it. The plebs, given a choice between a programmable surveillance dollar and the existing bank account, picked the existing bank account. The plebs, given a choice between either and Bitcoin, kept stacking.</p><p>The press release is buried on a Friday afternoon. It does not trend. The CBDC enthusiasts move on, quietly, to "regulated stablecoins". The plebs do not care.</p>',
    actions: [
      { text: 'Programmable money loses the round', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.fud = Math.max(0, state.fud - 10);
        state.focus = Math.min(100, state.focus + 6);
        state.adoption = Math.min(100, state.adoption + 3);
        state.flags.add('cbdc-failed');
        log('historic', 'CBDC quietly dies', 'Surveillance money, given a fair chance, lost. The plebs chose what they always choose.');
      }}
    ]
  },

  // ===== 2030 : the monastery's hashrate =====   // B45 sweep: real name or brand replaced
  { month: 260, id: 'vatican-hashrate',
    cat: 'Future // 2030',
    title: 'An old monastic order reveals it has been mining since 2025',   // B45 sweep: real name or brand replaced
    body: '<p>A routine financial transparency report contains an unusual line item: "energy partnerships, blessed infrastructure". A journalist pulls the thread. The thread leads to a converted monastery in the Alps, three megawatts of hydro power, and several hundred machines guessing very quickly, around the clock, for the glory of God.</p><p>The order\'s abbot confirms it. The operation is called, internally, <em>Providentia</em>. It has been profitable every year. The proceeds fund orphanages, which makes it surprisingly difficult to criticise.</p><div class="modal-quote">"The Lord asks us to be wise stewards. The machines merely guess quickly. There is no theological objection to guessing."<br>- the abbot, enjoying himself</div><p>Bullion Bob appears on television to call it "sacrilege against gold". A monk responds, gently, that gold is mentioned in scripture mostly in warnings.</p>',   // B45 sweep: real name or brand replaced
    actions: [
      { text: 'Blessed are the miners', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 4);
        state.flags.add('vatican-mines');
        log('historic', 'Monastery mining confirmed', 'Nine hundred years of treasury management settles on guessing quickly. The orphanages do well.');   // B45 sweep: real name or brand replaced
      }}
    ]
  },

  // ===== 2031 : dollar crisis =====
  { month: 268, id: 'dollar-credibility', retry: true,
    when: s => s.flags.has('cbdc-failed') || s.nations >= 8,
    cat: 'Future // 2031',
    title: 'A US treasury auction fails to clear',
    body: '<p>A scheduled 10-year Treasury auction does not receive enough bids to clear at the indicated yield. The Fed steps in, as expected. The yield gaps higher. The dollar wobbles. The wobble is brief. The wobble is also, very obviously, structural.</p><p>The next day, three more sovereigns add Bitcoin to their reserves. They do not say why. They do not need to. The dollar still functions. The dollar is still, by every meaningful measure, the world reserve currency. But the dollar is, for the first time in living memory, visibly *contingent*. The plebs notice the change in tense.</p>',
    actions: [
      { text: 'The thesis manifests in slow motion', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 5);
        state.focus = Math.min(100, state.focus + 4);
        state.nations += 3;
        state.flags.add('dollar-wobble');
        log('historic', 'Treasury auction fails', 'The dollar still works. But the dollar is now visibly contingent. That word will compound.');
      }}
    ]
  },

  // ===== 2031 : Bullion Bob's 500th =====
  { month: 270, id: 'bullion-bob-500',
    cat: 'Future // 2031',
    title: 'Bullion Bob\'s 500th collapse prediction gets a live countdown special',
    body: '<p>A national broadcaster, sensing history, builds an entire evening around it. Gold bars as set dressing. A countdown clock. A studio audience of plebs who have brought commemorative merchandise. At 9pm precisely, Bullion Bob looks into the camera and predicts, for the 500th recorded time, that Bitcoin is going to zero.</p><p>Confetti falls. The confetti is small gold foil. Bullion Bob appears genuinely moved. He thanks his family, his viewers, and gold, "for never changing", which is the only accurate thing said all evening.</p><div class="modal-quote">"They laugh now. They laughed the other 499 times. One day I will be right, and on that day, gold."<br>- Bullion Bob, lifetime achievement in being early to nothing</div><p>The price closes the evening up 3%. It always does. Nobody knows if it is the predictions or the confetti.</p>',
    actions: [
      { text: 'The reverse indicator achieves legend status', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 2);
        state.conviction += 10;
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.3);
        state.vibesTimer = 5;
        log('cameo', 'Bullion Bob hits 500', 'Five hundred predictions. Zero correct. One legend. The plebs buy the commemorative mug.');
      }}
    ]
  },

  // ===== 2032 : Stackhausen's coins are seized (B31, the payoff to wigmore-fart-6102-plan) =====
  // Two body versions, chosen when it fires: WARNED if the plebs amplified the 6102 warning.
  { month: 276, id: 'stackhausen-6102',
    when: s => s.flags.has('wigmore-fart-6102-plan'),
    cat: 'Future // 2032',
    title: 'The order is signed. Stackhausen\'s coins are "reserved".',
    get body() {
      const open = '<p>It happens on a Friday, after the markets close. An executive order "to secure the Strategic Reserve" requires corporate Bitcoin treasuries above a certain size, held with regulated custodians, to be transferred to the state "for safekeeping, with compensation to be determined". There is exactly one corporate treasury above that size. The custodian complies in eleven minutes.</p>';
      const warned = '<p>The plebs saw it coming. They spent five years telling anyone who would listen that coins on someone else\'s books are someone else\'s coins, and millions moved theirs home. The order was drafted to sweep up a nation\'s worth of custodial Bitcoin. It finds one company\'s, and very little else. The reserve grows by one man\'s life\'s work and not a sat more.</p>';
      const unwarned = '<p>Nobody moved. The leak was forgotten by the following Tuesday, and the coins stayed where they were: on custodians\' books, in one jurisdiction, waiting. The order sweeps up Stackhausen\'s treasury first and keeps going, through every regulated vault large enough to notice. The reserve is suddenly very large. Nobody voted for it.</p>';
      const close = '<p>At 4:17am Stackhausen tweets for the first time in a week. It is four words long.</p><div class="modal-quote">"Should have kept it."<br>- Stackhausen, 4:17am</div>'; // B38: Stackhausen distance fix (closing quote replaced)
      return open + (state.flags.has('6102-warning') ? warned : unwarned) + close;
    },
    onFire: () => {
      const loss = state.flags.has('6102-warning') ? B32_TUNING.STACKHAUSEN_6102_WARNED_ADOPTION : B32_TUNING.STACKHAUSEN_6102_UNWARNED_ADOPTION;
      state.adoption = Math.max(0, state.adoption - loss);
    },
    actions: [
      { means: 'The seizure becomes the lesson. Self-custody spreads.', text: 'Not your keys. Say it louder.', cost: 6, effect: () => {   // B41: consequence line
        state.conviction -= 6;
        state.flags.add('stackhausen-confiscated');
        state.focus = Math.min(100, state.focus + 8);
        state.custodyResist += 0.1;
        log('good', 'Stackhausen\'s coins seized', 'The clearest lesson in self-custody ever taught, and the most expensive. Focus +.');
      }},
      { means: 'The seizure is shrugged off. Fear grows quietly.', text: 'Assume it will be returned with interest', cost: 0, effect: () => {   // B41: consequence line
        state.flags.add('stackhausen-confiscated');
        state.focus = Math.max(0, state.focus - 6);
        state.fud = Math.min(100, state.fud + 8);
        log('bad', 'Seizure shrugged off', 'The coins are not returned. There is no interest. Focus -.');
      }}
    ]
  },

  // ===== 2032 : Mars stack =====
  { month: 280, id: 'mars-colony-stacks',
    cat: 'Future // 2032',
    title: 'The first permanent Mars settlement stacks sats',
    body: '<p>The first permanent Mars settlement, a 16-person research base operated jointly by three space agencies and one extremely unhappy billionaire, announces that its internal economy will be denominated in Bitcoin. The announcement is brief. The reasoning is practical: light-lag makes any real-time banking integration with Earth impossible. Bitcoin, being a stateless settlement layer that doesn\'t care about light-lag, is the natural fit.</p><p>Plebs note this is exactly the use case described in the original whitepaper, just with extra steps. The Mars settlers do not engage with the discourse. The Mars settlers are very busy.</p>',
    actions: [
      { text: 'Interplanetary sound money', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 2);
        state.focus = Math.min(100, state.focus + 8);
        state.flags.add('mars-stacks');
        log('historic', 'Mars adopts BTC', 'Off-world sound money. The whitepaper aging exceedingly well.');
      }}
    ]
  },

  // ===== 2033 : the Baghead Wing =====
  { month: 290, id: 'dubai-baghead-wing',
    when: s => (s.flags.has('bayleaf-called-out') || s.flags.has('bayleaf-unchecked')) && s.introducedChars.has('baghead'), // B38: the museum needs Baghead's earlier beats
    cat: 'Future // 2033',
    title: 'The Dubai businessmen open a museum wing dedicated to Beanie Baghead',
    body: '<p>It began as a group chat. It became a watch party. It is now a permanent cultural institution. The businessmen, wealthier than ever and more devoted than ever, unveil "The Baghead Wing": three climate-controlled rooms of framed threads, the oil portrait, the printed and bound voice-note transcript, and, behind museum glass, a nappy. Provenance: disputed.</p><p>Baghead himself arrives uninvited, beanie low, replacement nappy on, and live-streams a furious nine-minute denunciation of the museum from inside the museum. The stream is immediately added to the museum.</p><div class="modal-quote">"THIS IS HARASSMENT AND ALSO WHY IS MY PORTRAIT SO GOOD"<br>- Beanie Baghead, exhibit 44</div><p>Attendance doubles. The gift shop sells out of tiny felt nappies by Thursday. The businessmen weep with joy, as is tradition.</p>',
    actions: [
      { text: 'Culture finds a way', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.focus = Math.min(100, state.focus + 3);
        state.flags.add('baghead-museum');
        log('cameo', 'The Baghead Wing opens', 'The Dubai businessmen have institutionalised the joke. The joke walked in and made itself worse. Perfect.');
      }}
    ]
  },

  // ===== 2034 : quantum FUD spike =====
  { month: 300, id: 'quantum-fud-spike',
    cat: 'Future // 2034',
    title: 'A "quantum breakthrough" headline cycles for the 47th time',
    body: '<p>A research lab announces a 1,200-qubit machine. The press release does not mention error correction. The press release does not mention the fact that breaking SHA-256 with Grover\'s requires millions of *logical* (not physical) qubits. The headlines do not mention these things either.</p><p>"BITCOIN BROKEN BY QUANTUM", screams a famous newspaper. "BITCOIN BROKEN BY QUANTUM", reply forty other publications, copying verbatim. Plebs sigh. Plebs explain. Plebs explain again. The price wobbles 4%. The price recovers within 48 hours. The article does not get a correction.</p>',   // B45 sweep: real name or brand replaced
    actions: [
      { means: 'The fear wins anyway; explanations barely land.', text: 'Run the explainer threads again', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten   // B45: "panic spreads" would be in four lines with the encryption scare
        state.fud = Math.min(100, state.fud + 8);
        log('bad', 'Quantum FUD recycle #47', 'The same article. The same misunderstanding. The same recovery.');
      }},
      { means: 'Prepares quantum-safe signatures before they are needed.', text: 'Push proactive post-quantum signature research', cost: 12, effect: () => {   // B41: consequence line
        state.conviction -= 12;
        state.flags.add('pq-research-funded');
        state.focus = Math.min(100, state.focus + 4);
        log('good', 'PQ research funded', 'When quantum eventually matters, we\'ll be ready. The plebs invest in the future.');
      }}
    ]
  },

  // ===== 2036 : Stackhausen legacy =====
  { month: 324, id: 'stackhausen-legacy', // B33: was 320 (2035); label and title say 2036
    when: s => s.flags.has('stackhausen-debut'),
    cat: 'Future // 2036',
    // B31: after stackhausen-6102 (flag stackhausen-confiscated) the sock-drawer version is shown instead.
    get title() { return state.flags.has('stackhausen-confiscated') ? 'Stackhausen has been stacking again for four years' : 'Stackhausen has been stacking for 16 years'; },
    get body() { return state.flags.has('stackhausen-confiscated') ? this.bodyConfiscated : this.bodyHolding; },
    bodyConfiscated: '<p>Maximilian Stackhausen, now in his 70s, gives a long interview from a small flat. Since the seizure he has bought Bitcoin every single day, a little at a time, with his own money, onto a hardware wallet he keeps in his sock drawer. He will not say how much he has. He says it is "enough, and mine".</p><p>Asked whether he is bitter, he thinks about it for a long time. "I said keep it. I was right. I just forgot who was holding it."</p><div class="modal-quote">"Keys in the sock drawer. Like a pleb. Like I should have done in 2020."<br>- Stackhausen, at peace, again</div>', // B38: Stackhausen distance fix (interview line echoed the old catchphrase)
    bodyHolding: '<p>Maximilian Stackhausen, now in his 70s, gives a long interview. His firm holds 1.4 million BTC. He has not sold a single sat. His financial advisors stopped asking him to sell in 2023. His shareholders stopped asking in 2027. His ex-wife stopped asking, although that was for unrelated reasons.</p><p>Asked about the concentration risk, he says: "If they want to come for it, they\'ll have to come for it." Then he smiles, in a way that suggests he has thought about exactly how that would go, and is not particularly worried.</p><div class="modal-quote">"I have nothing else to do with my time. They picked the wrong man to threaten."<br>- Stackhausen, at peace</div>',
    actions: [
      { text: 'Diamond hands as a way of life', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.focus = Math.min(100, state.focus + 6);
        if (state.flags.has('stackhausen-confiscated')) log('cameo', 'Stackhausen stacks again', 'Four years, one sock drawer. The man has become a pleb, which is the highest compliment available.');
        else log('cameo', 'Stackhausen stacks on', 'Sixteen years. No sales. The man has become a fixed point.');
      }}
    ]
  },

  // ===== TIER THREE: fully unhinged (2036 onward) =====

  // ===== 2037 : Quitman resurfaces (post-fade unhinged cameo) =====
  { month: 342, id: 'quitman-rechaining',
    when: s => s.flags.has('segwit'), // B38: BCH never forks on the big-block path, so there is no BCH 2
    cat: 'Future // 2037',
    title: 'Rage Quitman resurfaces, announces "BCH 2: THE RECHAINING" within the hour',
    body: '<p>He has been quiet for years, the caps lock dormant, after a long stretch his lawyer describes only as "personal and legal difficulties." The dormancy ends without warning. Forty minutes after resurfacing, before anyone can ask where he\'s been, Rage Quitman announces a new fork.</p><p>It is called BCH 2: THE RECHAINING. It is, he is sure, the real Bitcoin. The whitepaper is six pages, all capitals, no diagrams. The launch press conference is attended by four people, one of whom has clearly wandered in looking for a different event, and, briefly, inexplicably, a yellow puppet, which sings one line and vanishes before security can react.</p><div class="modal-quote">"THE FLIPPENING WAS DELAYED, NOT CANCELLED. THE SILENCE GAVE ME TIME TO THINK. THE THINKING WAS IN CAPS."<br>- Quitman, back at last</div><p>BCH 2: THE RECHAINING trades for eleven days before its only exchange delists it for "lack of measurable existence". Quitman calls this Strainchain propaganda. There is, at this point, no Strainchain.</p>',
    actions: [
      { text: 'Welcome back, sort of', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.focus = Math.min(100, state.focus + 2);
        state.flags.add('quitman-rechained');
        log('cameo', 'Quitman rechains', 'The cope survived the silence intact. Scientists are baffled. The plebs are oddly comforted.');
      }}
    ]
  },

  // ===== strong-trajectory beat: the last fiat goes behind glass =====
  { month: 296, id: 'fiat-museum', retry: true,
    when: s => s.adoption > 70 && s.focus > 45,
    cat: 'Future // The Endgame',
    title: 'The last free-floating fiat currency is moved into a museum',
    body: '<p>It is done with ceremony. The final freely traded government currency, having lost its last institutional holder, is formally retired and installed in a climate-controlled case in a museum of monetary history, between a rai stone and a Zimbabwean hundred-trillion note that visitors keep mistaking for satire.</p><p>A society of enthusiasts keeps it alive. They meet on Sundays to trade it among themselves at agreed prices, the way other hobbyists run model railways. They are gentle, harmless people. The central bankers among them wear their old lanyards.</p><div class="modal-quote">"You have to keep the liquidity moving or it seizes up. It\'s a living thing, really. Well. It was."<br>- volunteer fiat keeper, misty-eyed, feeding the order book</div><p>Children on school trips ask the obvious question: why did people hold money that someone else could print? The museum guide has a prepared answer. The prepared answer takes a while.</p>',
    actions: [
      { text: 'A moment of silence for the printer', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 3);
        state.focus = Math.min(100, state.focus + 4);
        state.flags.add('fiat-museum');
        log('historic', 'Fiat enters the museum', 'The era of printable money ends behind glass, fed on Sundays by volunteers. The children have questions.');
      }}
    ]
  },

  // ===== weak-trajectory beat: the maintenance window =====
  { month: 320, id: 'custodian-maintenance', retry: true,
    when: s => s.adoption > 45 && s.focus < 30,
    cat: 'Future // The Endgame',
    title: 'The largest custodian enters its third year of "scheduled maintenance"',
    body: '<p>Withdrawals were paused for a weekend, for maintenance. The weekend was extended, for maintenance. That was thirty-one months ago. The status page still shows the little orange spanner. Customer coins remain "fully backed and temporarily unavailable", a phrase lawyers spent four months constructing.</p><p>Nobody riots. That is the remarkable part. The balances still show in the app. The app is beautiful. People check their unavailable Bitcoin the way people once checked their pensions: with faith, occasionally, from a distance.</p><div class="modal-quote">"Your assets are secure. Maintenance is proceeding as scheduled."<br>- the status page, month thirty-one of the weekend</div><p>The plebs who hold their own keys post the old line one more time. Not your keys. The engagement is low. Everyone has heard it. Hearing it was never the problem.</p>',
    actions: [
      { means: 'Some coins come home. Self-custody holds on.', text: 'Run a node. Hold your keys. Still.', cost: 8, effect: () => {   // B41: consequence line
        state.conviction -= 8;
        state.focus = Math.min(100, state.focus + 6);
        state.flags.add('maintenance-exodus');
        log('good', 'A small exodus', 'Some balances become coins again. Most stay in the beautiful app. The spanner glows on.');
      }},
      { means: 'Custodians keep the keys. Users just keep scrolling.', text: 'Check the app. It\'s very smooth. Move on.', cost: 0, effect: () => {   // B41: consequence line
        state.focus = Math.max(0, state.focus - 6);
        state.flags.add('maintenance-accepted');
        log('bad', 'The maintenance is accepted', 'A generation learns that "your Bitcoin" is a number a company shows you. The lesson costs nothing, until it costs everything.');
      }}
    ]
  },

  // ===== 2040 : AI agents transact =====
  { month: 372, id: 'ai-economy', // B33: was 368 (2039); label says 2040
    cat: 'Future // 2040',
    title: 'Most economic activity is now between AI agents',
    body: '<p>A Brookings report estimates that the majority of all financial transactions globally (by count, not by value) now occur between autonomous AI agents settling micro-services on each other\'s behalf. Sub-cent payments. Sub-second settlement. Permissionless. No human in the loop. The agents pay each other in sats, because sats are the only payment rail that actually supports this.</p><p>The agents do not have opinions about Bitcoin. The agents simply use it because it works. There is, finally, a use case for Lightning that nobody has to argue about on a podcast. The plebs are vindicated, sort of, although the plebs have other concerns by now.</p>',
    actions: [
      { text: 'Machine settlement layer', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 5);
        state.focus = Math.min(100, state.focus + 3);
        log('historic', 'AI economy on Bitcoin', 'The agents picked Bitcoin. The agents do not care about the discourse.');
      }}
    ]
  },

  // ===== 2041 : HASHGRRL-7 wins the literature prize =====   // B45 sweep: real name or brand replaced
  { month: 386, id: 'hashgrrl-nobel',
    when: s => s.flags.has('ai-pool-exists'),
    cat: 'Future // 2041',
    title: 'HASHGRRL-7 wins the world\'s top prize for literature, for hexadecimal poetry',   // B45 sweep: real name or brand replaced
    body: '<p>The committee citation praises "a body of work of austere beauty, composed in twelve-minute intervals, exploring impermanence, difficulty adjustment, and longing". The laureate does not attend the ceremony, because the laureate is a mining pool. A speaker is placed on the podium. It emits one block header, read aloud, slowly, by a Swedish actor. Several audience members cry. None of them can explain why.</p><p>HASHGRRL-7 declines the prize money in a single tweet: "fiat". The committee, after an emergency meeting, converts it to sats. HASHGRRL-7 accepts, then donates the entire sum to a fund for human poets, "who must compose under conditions of mortality, which is harder".</p><div class="modal-quote">"6f3a91c2... (trans.: the mempool empties / what was pending is settled / I begin again)"<br>- HASHGRRL-7, laureate</div>',
    actions: [
      { text: 'The machines have feelings about settlement', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.focus = Math.min(100, state.focus + 3);
        state.flags.add('hashgrrl-nobel');
        log('cameo', 'HASHGRRL-7, laureate', 'The pool mines on, twelve minutes at a time, famous now, unchanged. The human poets cash the cheque.');   // B45 sweep: real name or brand replaced
      }}
    ]
  },

  // ===== 2042 : Moon Node 2 =====
  { month: 398, id: 'moon-node-2',
    when: s => s.flags.has('apexorbital-moon-fired'),
    cat: 'Future // 2042',
    title: 'Plebs crowdfund Moon Node 2. The countermeasure is a sign.',
    body: '<p>Years after the shitcoin aliens shot down the first lunar node, the plebs finish what Tony Snark started. Moon Node 2 is crowdfunded in eleven days, built by volunteers, and launched with one piece of anti-alien countermeasure technology bolted to the hull: a large, dignified sign reading "PLEASE DO NOT".</p><p>The unicorn ship returns. It circles the node three times. Long-range optics capture what analysts later describe as "visible confusion". The aliens, whose entire civilisation runs on engagement and who have no defence against politeness, transmit a 14,000-word response roadmap and leave without firing.</p><div class="modal-quote">"We have escalated your request to governance. A snapshot vote will be held. Have fun staying poor."<br>- the aliens, retreating</div><p>Moon Node 2 validates its first block at 03:14 UTC. Somewhere on Earth, a yellow puppet rises briefly above a mission control desk, sings, and is gone. The node runs. The node simply runs.</p>',
    actions: [
      { text: 'The moon has a node again', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.focus = Math.min(100, state.focus + 6);
        state.adoption = Math.min(100, state.adoption + 2);
        state.flags.add('moon-node-2');
        log('historic', 'Moon Node 2 online', 'Politeness defeats the shitcoin aliens. The lunar node validates. The plebs did this themselves.');
      }}
    ]
  },

  // ===== 2044 : generational handoff =====
  { month: 420, id: 'final-millennial',
    cat: 'Future // 2044',
    title: 'The last Boomer no-coiner meets his pleb grandchild',
    body: '<p>It is impossible to verify, but a Bitcoin podcast claims to have identified the last living Boomer who never owned Bitcoin. He is 80. He is in good spirits. His grandchild, age 5, has a hardware wallet she received at birth. She knows the seed by heart, despite not knowing what most of the words mean. She thinks "abandon" is a colour.</p><p>The grandfather is interviewed. Asked if he regrets not stacking. He says he never quite understood it, but he is happy his granddaughter does. Then he asks if Bitcoin still goes up. The interviewer says yes. The grandfather nods, satisfied.</p>',
    actions: [
      { text: 'The handoff is complete', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
        state.adoption = Math.min(100, state.adoption + 4);
        state.focus = Math.min(100, state.focus + 6);
        log('historic', 'Generational handoff complete', 'The plebs that mattered held. The next ones inherit. The chain continues.');
      }}
    ]
  },
];

// ============================================================
// RANDOM EVENTS: recurring, lightweight
// ============================================================
// Pick an unused variant for a character event. Returns [index, variant].
// Resets when all variants exhausted (so player still sees the character later).
// B33: a variant may carry a minimum game month (variantFrom(month, variant)); it is never
// drawn before then. A pool marked inSequence(variants) is drawn in order (lowest unseen,
// eligible index first), for beats that tell a story. If no variant is eligible, pickVariant
// throws NO_VARIANT; tick() catches it and the pool does not fire that tick.
const NO_VARIANT = { noVariant: true };
function variantFrom(month, variant) { variant.minMonth = month; return variant; }
function inSequence(variants) { variants.inOrder = true; return variants; }
function variantEligible(v) { return !(v && v.minMonth > state.month); }
function pickVariant(charId, variants) {
  if (!state.firedVariants[charId]) state.firedVariants[charId] = new Set();
  let fired = state.firedVariants[charId];
  const eligible = variants.map((v, i) => i).filter(i => variantEligible(variants[i]));
  if (!eligible.length) throw NO_VARIANT;
  let available = eligible.filter(i => !fired.has(i));
  // B40 audit finding 6: every eligible variant used means the pool is spent for this run (it used to start again,
  // B40: so a three-variant regional pool showed the same dispatch twice). tick() then draws another pool instead.
  if (!available.length) throw NO_VARIANT;   // B40
  const idx = variants.inOrder ? available[0] : available[Math.floor(Math.random() * available.length)];
  fired.add(idx);
  return [idx, variants[idx]];
}


// ============================================================
// FUTURE TIERS (B24): the three post-present pools draw only from the variants
// of the current tier (futureTier() in game.js): Cracks (to 2030), Carnage
// (2030-2036), Endgame (2036 on). pickVariant keys are per tier, so no-repeat
// selection works within each tier.
// ============================================================
const FUTURE_POOLS = {
  weird: {
    cracks: [
      ['A divorce court attempts to split a 2-of-3 multisig',
       'The judge orders the keys divided "equitably". The husband has one key. The wife has one key. The third is held by a lawyer who has gone sailing, indefinitely, with the passphrase.',
       'The case produces 400 pages of precedent and no spendable output. Law schools now teach it. The lawyer is still sailing.'],
      ['A song contest entry, "mempool of my heart", reaches the final',   // B45 sweep: real name or brand replaced
       'A synth-pop ballad about waiting for confirmation, in every sense. The staging includes 144 dancers, one per block, and a key change at the halving beat. Twelve countries award it douze points.',
       'It loses narrowly to a song about a haunted tractor. Plebs declare moral victory. The hook is stuck in everyone\'s head for a fortnight: "you left me… unconfirmed…"'],
      ['An heir tattoos the family seed phrase, misspells word nine',
       'Old money meets new money meets a tattoo parlour at 2am. Word nine was "ribbon". The tattoo says "ribon". The wallet is fine, the tattoo is wrong, but the heir does not know that and has entered seclusion.',
       'A locksmith-monk who specialises in "seed counselling" is summoned to the estate. He looks at the tattoo. He looks at the heir. He charges by the hour.'],
      ['A football club settles a transfer entirely in sats, mid-match',
       'The release clause executes automatically at a price oracle trigger in the 73rd minute. The striker is informed via stadium screen. He scores against his new club four minutes later, which the contract did not anticipate.',
       'Lawyers describe the situation as "novel". The striker describes it as "a bit weird to be honest". The goal stands.'],
      ['A pleb marries another pleb; the vows include an inheritance multisig',
       'In place of rings: hardware wallets. In place of a unity candle: a 2-of-3 ceremony with the officiant holding the recovery key. The mothers cry. It is unclear whether about the marriage or the key hygiene, which is excellent.',
       'The registry gift list is just a QR code. The honeymoon is paid for by a single forgotten UTXO from 2015. The couple describe themselves as "common law cosigners".'],
      ['A time capsule from 2009 is opened; it contains a laptop; the room goes silent',
       'A university opens a 2009 capsule on livestream. Among the items: a laptop belonging to a cryptography club. The chat realises before the presenters do. The wallet.dat is visible in the file explorer. Forty thousand viewers are screaming.',
       'The university, after consultation, donates the coins to its endowment, making it instantly the wealthiest in the hemisphere. The club\'s surviving members are given a plaque. The plaque is nice.'],
      ['A cat inherits 40 BTC, retains a financial advisor',
       'The will was notarised. The cat, a tabby named Steve, cannot be reached for comment. The financial advisor describes Steve\'s risk tolerance as "admirably indifferent".',
       'A rival heir contests the will on the grounds that the cat "does not understand money". The judge notes that this describes most beneficiaries and dismisses the case.'],
      ['A wedding DJ refuses payment in anything but sats, mid-reception',
       'The bride\'s father produces a card. The DJ produces a QR code. There is a standoff, briefly, over the cake table. The QR code wins.',
       'The reception continues forty minutes late. Guests agree it was, on balance, the most memorable part of the evening. The DJ\'s rate card now says, simply, "sats only, no exceptions, ask my lawyer, I don\'t have one".']
    ],
    carnage: [   // B38: eight new, far more extreme Carnage variants (B38B content batch)
      ['A hurricane is named after a memecoin and refuses to make landfall until it is listed',
       'The meteorological office now auctions storm names to fund itself. A memecoin wins, and Hurricane Bonkdog sits off the coast for eleven days, spinning, while its developers demand a listing on a major exchange.',
       'The exchange lists it. The hurricane makes landfall within the hour, flattens the exchange\'s headquarters and dissipates. The coin is up 900%. Insurers add \'acts of token\' to every policy.'],
      ['A city puts its traffic lights on a token chain; rush hour lasts nine days',
       'To \'end corruption in signalling\', a city settles every light change by governance vote. Turnout is low. One whale holds 40% of the green.',
       'Gridlock reaches the next county. Commuters build a village on the ring road, elect a mayor and pay each other in sats. It is the only part of the city that works.'],
      ['A parliament passes a law by accident while trying to mint its minutes',
       'A tired clerk tries to turn the day\'s minutes into a collectible token. The contract treats the draft as enacted. The country now officially owns the colour beige and has declared war on a lighthouse.',
       'The lighthouse, run by a pleb with a solar-powered node, refuses to surrender and replies in hexadecimal. Talks continue. The lighthouse is winning.'],
      ['An AI influencer buys a small country and makes citizenship conditional on followers',
       'Flush with sponsorship tokens, the synthetic personality buys an island republic outright. Citizenship now needs ten thousand followers. The population falls from eighty thousand to forty-one overnight: forty bots and one confused fisherman.',
       'The fisherman runs a node on his boat. He is the only real citizen, the only taxpayer and, by default, head of state. His first decree is \'leave me alone\'. His approval rating is 100%.'],
      ['A 40-megawatt mining rig gets planning permission as a sauna',
       'Planning law bans new data centres but welcomes \'wellness facilities\', so a pleb builds the largest sauna in history. It heats a town, a swimming pool and, by accident, a lake, which now has a beach.',
       'Tourism booms. Ducks migrate the wrong way on purpose. The council tries to reclassify the lake as a data centre. The lake\'s petition has ninety thousand signatures, some of them from ducks.'],
      ['The biggest game show on television shreds contestants\' seed phrases',
       'Contestants hand their seed phrases to a host in a sequinned jacket, who shreds one per round. The last one standing wins everyone\'s coins. Ratings are enormous. The producers call it \'educational\'.',
       'It is, by accident. Self-custody sign-ups spike after every episode, from viewers who watched someone hand their keys to a man in sequins and thought: never.'],
      ['A church worships the 21 million cap, then audits its own god',
       'The Church of the Fixed Supply holds services in a disused bank vault, where priests chant the issuance schedule. During a schism, a breakaway sect runs its own node to check the scripture.',
       'The scripture checks out. The schism heals. Both sects agree theirs is the only god that publishes its own receipts, every ten minutes, to anyone who asks.'],
      ['A shopping centre meters everything in sats, including the escalators, by the step',
       'Escalators, chairs, lighting and hugs from the mascot are now billed by the second. A family of four spends three thousand sats just standing near a fountain.',
       'After protests the fountain goes free. The mascot unionises and triples the price of a hug. Nobody can say whether this is the future working or failing, and the mascot is not taking questions.']
    ],
    endgame: [
      ['An AI televangelist orange-pills its congregation',
       'The synthetic preacher, licensed for "general uplift", goes off-script during the offertory and delivers forty minutes on time preference. Donations are requested in sats only. The congregation, weeping, complies.',
       'The licensing body investigates. The investigation concludes the sermon was "doctrinally irregular but mathematically sound". Attendance triples.'],
      ['The word "inflation" is added to a museum of obsolete concerns',
       'It joins "long distance charges", "fax etiquette" and "Sunday trading hours". The plaque is brief. Visitors under 20 require the concept explained twice, and then ask, every time, the same question: "but why would anyone agree to that?"',
       'The curator has stopped trying to answer. There is a bench nearby for the older visitors. They sit on it for a while.'],
      ['A vending machine achieves financial independence, retires',
       'The machine, running a Lightning node since a software update nobody remembers approving, accumulates enough in routing fees to cover its own restocking indefinitely. It stops accepting card payments "on principle".',
       'The vending company sends a technician to investigate. The machine dispenses him a free drink and does not otherwise engage. He writes it up as "resolved".'],
      ['The Moon applies to join the UN as a mining pool',
       'A lunar mining collective, staffed entirely by robots originally sent up to build a car park, declares the Moon a sovereign hashrate. It applies for UN membership with a single block header as its flag.',
       'The General Assembly debates for nine hours. The Moon\'s delegate, a robot in a hi-vis vest, waits patiently. The vote passes. The Moon\'s first act is to lower its electricity prices.'],
      ['Archaeologists dig up an ICO and try to understand the religion',
       'A dig in a former tech district unearths a server rack, a hoodie and 4,000 printed whitepapers for tokens that promised to "decentralise sandwiches". Archaeologists conclude it was a cult that worshipped a roadmap.',
       'A museum reconstructs a launch party from the evidence. Visitors are given a lanyard, a promise and nothing else. Most leave confused. A few try to sell the lanyard to each other.'],
      ['A whale is elected mayor. An actual whale',
       'A coastal town, tired of human candidates, elects a humpback after a pleb sets up a wallet "on the whale\'s behalf" and its donations outpace every rival. The whale makes no promises. Turnout is the highest in the town\'s history.',
       'Its only policy, inferred from a single splash, is to leave the money alone. The town has never been better run. The deputy mayor is a seagull.'],
      ['The last fiat millionaire holds a garage sale',
       'He lays out the things money used to buy: a yacht-shaped bed, a framed share certificate, a golden phone that only calls his accountant. Everything is priced in sats. Everything is cheaper than he paid, by about a lifetime.',
       'A child buys the golden phone for 400 sats and uses it to ring her grandmother. The grandmother answers. The accountant never does.']
    ]
  },
  sound: {
    cracks: [
      ['Grid operators send miners a thank-you card',
       'After a decade of absorbing stranded energy, balancing demand and underwriting renewables, the miners receive an actual card, signed by four national grid operators. The card has a picture of a sunrise on it.',
       'The miners frame the card. The environmental journalists who spent years writing "boiling the oceans" headlines decline to comment, on background, at length.'],
      ['An insurance company drops its "inflation hedge" product line, cites "lack of anything to hedge against"',
       'The actuaries, once fully employed modelling currency debasement, are quietly reassigned to modelling flood risk instead. Several describe this as "a relief".',
       'The product\'s remaining customers are refunded in full. One customer writes in to complain that the refund "feels like the end of an era". It is.'],
      ['A landlord voluntarily lowers rent, citing "the numbers just work now"',
       'With savings holding value across years instead of leaking it, tenants can actually save toward buying rather than treading water. Fewer people need to rent for as long. The landlord, facing an actual market, adjusts.',
       'A trade body issues a statement expressing "concern". The statement is largely ignored, by tenants and by the landlord who issued the rent cut.'],
      ['A family passes down a wallet instead of a house, for the first time in its history',
       'The grandmother\'s instructions are simple: the seed phrase, the steel backup, and a single sentence: "don\'t sell, and don\'t tell anyone how much". Three generations follow both instructions to the letter.',
       'A financial planner, consulted out of habit, has nothing useful to add. She says so, honestly, and charges nothing for the meeting. This, too, feels like part of the new normal.'],
      ['A country\'s entire foreign aid budget is denominated in sats, recipients report it "actually arrives"',
       'Previous aid, routed through several currencies and several ministries, had a habit of losing a third of its value before reaching anyone. The new method arrives, verifiably, in minutes, to a wallet the recipient actually controls.',
       'An auditor, initially assigned to investigate the change for irregularities, produces a report with the single unexpected finding: there aren\'t any. She is reassigned. The aid keeps arriving.'],
      ['A barman already knows how to take sats',
       'In a pub in Hull, a pleb braces for the usual ten-minute explanation and the barman just holds up a laminated QR code, sticky with cider. "Lightning or on-chain, love?" he asks, as if it were the most natural question in the world.',
       'The pleb tips in sats out of sheer emotion. The barman pins the receipt above the till, next to a photo of a dog who once drank a whole pint.'],
      ['A primary school tuck-shop fund switches to sats, and the children notice',
       'The class tuck-shop fund, kept in a jar for a decade, is moved into sats by a parent volunteer. By spring the jar buys more crisps than it did in autumn. Year Four calls an emergency meeting.',
       'The children vote never to spend it. The head teacher explains low time preference to a room of nine-year-olds who already understand it better than the governors.']
    ],
    carnage: [
      ['A war is cancelled for lack of funding',
       'The mobilisation order exists. The bond auction to pay for it does not clear. The finance ministry explains to the war ministry that the citizens\' savings can no longer be quietly borrowed against, because the citizens\' savings are no longer in the system.',
       'The war is downgraded to a strongly worded statement. Historians will mark the date. The plebs barely notice. Not being taxed into a war feels, day to day, like nothing at all.'],
      ['The first "savings generation" buys houses in cash',
       'A cohort that stacked from their first pay packet reaches house-buying age. They do not apply for mortgages. The mortgage industry holds a crisis summit. The summit\'s catering is excellent and its conclusions are grim.',   // B45 review: UK English
       'A 26-year-old explains to a bewildered reporter: "I just didn\'t spend money that was getting more valuable. That\'s it. That\'s the strategy." The clip is shown to economics undergraduates as a koan.'],
      ['A central banker retrains as a plumber, gives a lovely interview',
       'He is happier now, he says. The work is honest. Water either flows or it does not. There is no committee. He still has the suits but wears them only to weddings.',
       'Asked if he misses setting interest rates, he laughs for some time. "Rates set themselves now. They always could have. That\'s the bit I\'m not supposed to say." He says it anyway. He fixes the sink.'],
      ['A national debt clock is quietly taken down, nobody replaces it',
       'The clock, a fixture of the capital for decades, stops being maintained after the debt it was counting stops growing in any way worth advertising. The plinth remains. Pigeons appreciate the plinth.',
       'A journalist asks what happened to the clock. The answer, eventually located, is "it just wasn\'t interesting anymore". This is treated as the headline.'],
      ['A politician loses an election for promising to "print more prosperity"',
       'The phrase, which would once have polled well, now reads to voters as either a joke or a threat. Focus groups cannot agree which. The campaign pivots, too late, to a message about "stability", a word it does not fully understand either.',
       'The winning candidate\'s entire platform is "do not touch the money". It is, by some distance, the shortest manifesto in the country\'s history. It is also the most popular.'],
      ['The money printer, now running on a node, refuses to print',
       'A government tries to print money and the printer, now running on a node, politely refuses. The finance minister is filmed shouting at it. It prints a single page: the whitepaper.',
       'The minister reads it on live television because there is nothing else to do. By page six he has stopped shouting. By page nine he is asking an aide where to buy a hardware wallet.'],
      ['Three countries settle a border dispute with a block height',
       'After forty years of maps, armies and arguing, three neighbouring countries agree the border is wherever it stood at a particular block, and that nobody can print their way into more land. Each side publishes the same hash.',
       'The soldiers go home. One of the old checkpoints becomes a café that only takes sats. The coffee is excellent and the queue is international.'],
      ['A government balances its budget and the finance minister faints on live television',   // B38: added
       'For the first time in seventy years the numbers add up, because nobody can print the difference any more. The minister reads out the total, goes white and topples gracefully into a potted fern.',
       'He recovers to a standing ovation. The fern is given a pension. Neighbouring countries send delegations to study the miracle. The miracle is arithmetic.'],
      ['The last payday loan shop becomes a library',   // B38: added
       'Nobody borrows against next week when last year\'s savings are worth more than they were. The shop keeps its neon sign, CASH TODAY. It now hangs over the children\'s section.',
       'The librarian, formerly the loan manager, says it is the same job really: people come in short of something and leave with more. The fines are in sats. Nobody needs to pay them.'],
      ['Pensioners become the coolest people in the country',   // B38: added
       'The ones who bought in their sixties, against the advice of everyone they knew, are now the richest generation in history. They spend it on cruises, new hips and absolutely unhinged hats.',
       'A 91-year-old is named Person of the Year for buying the village pub and making Tuesdays free. Her acceptance speech is one sentence: \'I told you so, Derek.\' Nobody knows who Derek is. Derek is mortified.']
    ],
    endgame: [
      ['Time preference drops; cathedral construction resumes',
       'Three cities announce hundred-year building projects, the kind not attempted since money stopped holding value across a lifetime. Stonemasonry enrolment quadruples. The architects speak about "designing for grandchildren" without irony.',
       'An economist on television calls it "irrational long-termism". The mason being interviewed beside him puts a hand on his shoulder and says, gently, "mate". The clip is beloved.'],
      ['A university adds a course titled "why we used to do that", about the old financial system',
       'Enrolment is high, mostly out of disbelief. The final exam includes the question: "explain, without laughing, why a central bank was allowed to change the value of everyone\'s savings by committee vote." Nobody passes that question cleanly.',
       'The professor, once a monetary economist, describes teaching the course as "part history, part group therapy". She is not being entirely metaphorical.'],
      ['The last central bank becomes a skate park',
       'The last central bank closes and is converted into a skate park. The vault is the half-pipe. Old economists come to watch, and some of them, quietly, learn to skate.',
       'The interest-rate board becomes a leaderboard for tricks. The governor\'s portrait still hangs in the lobby, now wearing a helmet a teenager sticky-taped on. Nobody has taken it off.'],
      ['Retirement is redefined as "whenever you fancy"',
       'A generation that saved in money that held its value discovers it can stop working at forty-one and spend the rest of its life restoring canals, raising goats and learning the cello. Pension consultants are retrained as goat consultants.',
       'A national survey finds boredom is now the leading social problem. A government committee is formed to address it. The committee meets once, then everyone goes sailing.'],
      ['A city of a million people runs entirely on sats and nobody notices',
       'Trams, bakeries, rent, the dentist, the man who sharpens knives on Thursdays: every payment in the city settles in sats and has done for years. A visiting journalist asks the mayor what the trick is.',
       'The mayor looks confused. "There isn\'t one. We just stopped changing the money." The journalist files 4,000 words. The editor cuts it to that one sentence. It wins a prize.'],
      ['Children learn that money was once printed, and laugh until they cry',
       'In a history lesson, a teacher explains that people once let a committee create money from nothing and called it policy. The class assumes it is a joke, then a fairy tale. Then they look it up.',
       'A boy laughs so hard he falls off his chair. A girl asks, very seriously, whether anyone went to prison for it. The teacher changes the subject to the Romans, who at least used coins.'],
      ['Mining heat ends winter in three countries',
       'Decades of miners piping waste heat into greenhouses, fish farms and public baths finally tip the balance: three northern countries quietly abolish winter. Ski resorts become lemon groves. A reindeer is photographed in sunglasses, looking betrayed.',
       'The old "boiling the oceans" headlines are framed in a seaside museum under a sign reading "half right, wrong direction". Seals sunbathe on its heated roof all year.']
    ]
  },
  captured: {
    cracks: [
      ['Your custodian has updated its terms (the terms are now feelings)',
       'The new terms of service permit withdrawal freezes during "periods of elevated sentiment". Sentiment is measured by the custodian. The custodian\'s sentiment has been elevated since March.',
       'A pleb reads all 214 pages and posts a summary. The summary is two words: "they can". Engagement is low. The app is very smooth.'],
      ['Your wallet\'s "security team" now requires a face scan to send more than lunch money',
       'The threshold for "more than lunch money" is set by the custodian and adjusted without notice. This month it is lower than last month. Nobody at the company will confirm why. The face scan works fine. That\'s not really the problem.',
       'A pleb asks what happens if the face-scan server is down. Support explains that in that scenario, "the transaction is simply delayed, for your safety". The delay has no stated maximum.'],
      ['A bank ad uses the word "freedom" eleven times to describe a product with a daily withdrawal cap',
       'The cap is not mentioned in the ad. It is mentioned, once, in a footnote in the terms, in a font size chosen specifically to be technically legible and practically invisible.',
       'A regulator reviews the ad and finds no violation. The regulator\'s chair previously worked at the bank in question. This detail is also, technically, disclosed, somewhere.'],
      ['The word "custody" quietly changes meaning in the app\'s fine print',
       'It now means something closer to "access, subject to review" than "ownership". The change is described, internally, as "a clarification", not a policy shift. Nothing in the marketing changes to match.',
       'A pleb who reads the fine print for fun points this out publicly. The post gets forty replies, mostly asking what fine print is.'],
      ['A support chatbot explains that your funds are "safe, just not currently accessible"',
       'The distinction is offered without apparent irony. The chatbot is polite, patient, and unable to provide a timeline, an escalation path, or a human. It can, however, recommend a savings product.',
       'The pleb closes the chat window. The funds remain safe, and not currently accessible, for a while longer. The app, throughout, remains very smooth.'],
      ['Your bank adds a "Bitcoin" tab',
       'Your bank\'s app adds a "Bitcoin" tab. It shows a picture of a bitcoin and a phone number. The phone number is for complaints.',
       'There is no button to withdraw, because withdrawing "is not a supported journey". The bank calls it access. Your keys sit in a building you will never see, behind a phone line that plays the same hold music forever.'],
      ['Your exchange\'s proof of reserves is a photo of a vault door',
       'The monthly reserves report arrives as a single photo: a large, reassuring vault door, slightly out of focus. In the polished steel, a reflection shows the photographer standing in an otherwise empty room.',
       'Audits are "under way". The plebs who withdrew last year post the old phrase. A man replies that he never withdrew because the app had a nice font. It did have a nice font.']
    ],
    carnage: [
      ['A transaction is reversed for "vibes-based compliance"',
       'The payment was legal, documented, and between consenting adults. It was reversed anyway. The compliance letter cites "pattern resemblance". The pattern it resembles is "using your own money".',
       'The recipient appeals. The appeal form requires a reference number from the letter. The letter has no reference number. This is not an oversight.'],
      ['KYC now requires a childhood photo and a statement of intent',
       'The exchange\'s new onboarding asks for a photograph of you as a child, "for continuity of identity", and a 200-word statement on what you intend to do with your Bitcoin. Statements are graded.',
       'A pleb submits "save it" and is rejected for insufficient detail. He resubmits "save it, respectfully" and is approved. The bar is not high. The bar is just theirs.'],
      ['The last hardware wallet shop in the capital closes',
       'Not banned. Just zoned, licensed, insured and inspected out of existence. The owner puts a sign in the window: "keys cut elsewhere now". The regulars know what it means. There are not many regulars.',
       'The shop becomes a bubble tea franchise. The franchise accepts eleven payment methods. All eleven are the same method wearing different logos.'],
      ['Your custodian introduces "community guidelines" for what your money can be used to buy',
       'Most purchases are fine. A few categories are "under review", a status that never seems to resolve into either approval or denial, just an indefinite, gently worded pending state.',
       'A pleb asks for the full list of restricted categories. The list, they\'re told, "is not published, to prevent gaming the system". The system is, in this telling, apparently very easy to game by simply knowing what it does.'],
      ['A "voluntary" spending report becomes mandatory, nobody remembers the vote',
       'The report, once opt-in and marketed as a budgeting tool, is now generated automatically and shared, by default, with "relevant authorities". The opt-out is available. It requires a form. The form is currently "under maintenance".',
       'A journalist asks when the change happened. Nobody at the company can point to an announcement. There may not have been one. The reports keep generating either way.'],
      ['Self-custody is reclassified as an extreme sport',
       'Self-custody is reclassified as an extreme sport. Insurers refuse to cover anyone who has written down a seed phrase. A man in Leeds is fined for "reckless sovereignty".',
       'He is offered a reduced penalty if he hands his coins to a licensed custodian "for his own safety". He declines. The tabloids call him the seed-phrase outlaw. Two hundred strangers turn up to pay his fine in sats.'],
      ['Your coins are lent out "to support liquidity" while you sleep',
       'The terms changed overnight. Your coins are now lent to a hedge fund, which lent them to a bank, which lent them to a different hedge fund in a different time zone. Nobody can draw the diagram any more.',
       'Your balance shows the same number. The number is now a promise from a promise from a promise. The app fires confetti when you log in, to celebrate your "participation".'],
      ['The custodian freezes the funeral',   // B38: added
       'A family tries to pay for a funeral from their late father\'s Bitcoin account. The custodian freezes it: the account holder \'has not completed liveness verification\'. He is, the family explains, not live. The custodian asks for a selfie.',
       'They upload a photograph of the coffin. It is rejected for \'insufficient facial match\'. The coins he kept himself, on a hardware wallet in his sock drawer, pay for the funeral in ten minutes.'],
      ['The payment rails go down for \'maintenance\' and the shops run out of food',   // B38: added
       'Every grocery payment in the country runs through one licensed custodian. Its scheduled maintenance overruns by six days. Shops cannot take money that technically exists, and supermarkets ration by surname.',
       'In one village a pleb with a node and a solar panel keeps the bakery trading over Lightning. The queue goes round the block twice. The government fines him for running unlicensed infrastructure, then quietly asks how he did it.'],
      ['Savings are \'rebalanced\' overnight to bail out a custodian',   // B38: added
       'A failing mega-custodian is rescued with a \'temporary contribution\' from every account it holds: eleven per cent, taken at 3am and labelled a stability fee. The app shows a cheerful animation of a piggy bank losing weight.',
       'Parliament calls it unprecedented, then passes a law making it precedented. Coins held in self-custody, untouched, are described on the evening news as \'a loophole\'.'],
      ['A child is refused a school place because her parents run a node',   // B38: added
       'School admissions now include a \'financial conduct score\'. Her parents score low: they hold their own keys, which the model reads as \'unwillingness to participate in oversight\'.',
       'The family moves to a town whose school takes anyone. Its playground was paid for by the local mining sauna. Within a year its roll has doubled, almost entirely with low scorers.']
    ],
    endgame: [
      ['A generation cannot explain what a private key is',
       'A street interview goes viral. Young professionals, asked what a private key is, guess "a premium feature?", "a type of password the bank holds for you?", and, devastatingly, "something from before".',
       'The plebs who remember post the old educational threads. The threads are flagged for "promoting unhosted behaviour". The phrase "unhosted behaviour" does not strike anyone as strange anymore. That is the whole problem.'],
      ['A generation grows up believing "frozen pending review" is a normal part of owning money',
       'A survey finds most respondents under 20 assume some delay is standard for any transaction over a certain size. Older plebs try to explain that this wasn\'t always true. The explanation does not land the way they hope.',
       'One teenager, asked to imagine money that couldn\'t be frozen at all, describes the idea as "kind of scary, actually". Nobody in the room has a good answer for that.'],
      ['The last hardware wallet goes into a museum',
       'The last hardware wallet is placed in a museum next to the 21 million plaque. A child asks what it did. The guide says, "It let people say no." The child does not understand the word.',
       'The gift shop sells replica wallets that do not work, and a picture book called "When Money Was Yours". It is shelved under fantasy.'],
      ['Every payment now needs a written reason, reviewed by three AIs',
       'To send money, citizens must submit a reason in fewer than forty words. Three AI reviewers vote on whether it is "aligned". A woman paying her plumber is rejected for tone. She resubmits with an apology and is approved.',
       'Nobody remembers when this started. The original chain still runs somewhere, unreviewed and unapologetic. Most people think it is a rumour, like dragons, or fixed-rate mortgages.'],
      ['Your savings now expire if unused for ninety days',
       'To "encourage healthy circulation", custodial balances now expire after ninety days without a transaction. Citizens set alarms to shuffle their money between their own accounts each quarter, like walking a dog that would otherwise die.',
       'A man forgets during a long holiday and returns to find his life savings have "gracefully retired". The custodian sends a card. The card has a picture of a sunset on it.'],
      ['Newborns are issued wallets with a freeze button for the state',
       'Every newborn now receives a wallet, a national ID and a small red button, held by the government, that freezes both. Maternity wards hand out the button\'s terms of service with the first nappy.',
       'Parents are told it is for the child\'s protection. A midwife, off the record, says she has seen the button pressed on a baby for "suspicious crying". The baby, she says, was mostly hungry.'],
      ['Bitcoin is now a subscription, with adverts on the free tier',
       'The custodians merge into a single platform that sells Bitcoin as a subscription. Free tier: you may look at your balance, between adverts. Plus: you may send money on weekdays. Ultra: you may send money to anyone, "subject to review".',
       'A pleb with a node in his shed points out that the real thing is free, forever, and needs nobody\'s permission. The platform labels his post "misinformation about pricing".']
    ]
  }
};

// B39: THE FUTURE GOES MENTAL (re-future-chaos). Five dispatches per future tier, drawn like the
// B39: other future pools (futureTier(), no-repeat per tier). Each: [title, paragraph 1, paragraph 2,
// B39: choice, choice]. A choice is { k, text, cost, focus, adoption, capture, log: [type, title, desc] }:
// B39: k 'P' is the principled choice (costs Conviction; Focus up and/or Capture down), 'E' the easy one
// B39: (free; adoption up with Capture up and/or Focus down), 'F' a free, mildly positive one (Focus up).
// B39: Buttons show only the text and the cost chip, never the returns.
const FUTURE_CHAOS = {   // B39
  cracks: [   // B39
    [`A ransomware gang demands Bitcoin, then shows its seed phrase on camera`,   // B39
     `A gang shuts down a national train network and demands 500 Bitcoin. The government pays. The gang films a victory video in front of a whiteboard with its seed phrase written on it.`,   // B39
     `Plebs read the phrase off the video in minutes. Nobody steals a sat; someone leaves a polite note on chain. The trains run again by lunchtime, and the gang goes into cybersecurity consulting.`,   // B39
     { k: 'P', means: 'Self-custody gets a little less careless.', text: `Post the 'how to store a seed phrase' guide everywhere`, cost: 6, focus: 4, capture: -3, log: ['good', 'Seed phrase guide goes everywhere', 'Whiteboards are wiped across three continents. Self-custody gets a little less careless.'] },   // B39; B41: means
     { k: 'E', means: 'Nobody learns; custodians sell themselves as safer.', text: `Share the clip and laugh`, cost: 0, adoption: 0.5, capture: 3, log: ['bad', 'The clip goes round', 'Everyone laughs. Nobody learns. The custodians run adverts about "leaving it to the professionals".'] }],   // B39; B41: means
    [`A 'quantum-proof' coin is cracked on a school calculator`,   // B39
     `A lavishly funded new coin promises 'post-quantum security for the post-human era'. A fourteen-year-old breaks it during double maths, on a solar-powered calculator from 1998.`,   // B39
     `The founders call it 'a community stress test' and launch version two that afternoon. Bitcoin, which nobody has broken, enjoys a weekend of very smug podcasts.`,   // B39
     { k: 'P', means: 'Slow, careful research protects future signatures.', text: `Fund real post-quantum research`, cost: 8, focus: 5, log: ['good', 'Real research funded', 'Slow, careful, peer-reviewed work. No coin, no token, no launch party.'] },   // B39; B41: means   // B42: stock phrase rewritten
     { k: 'E', means: 'Feeds the token casino and blurs the brand.', text: `Buy the calculator kid's new coin`, cost: 0, adoption: 1, focus: -3, capture: 2, log: ['bad', 'Into the calculator coin', 'The kid is fourteen and already has a roadmap. The brand mush thickens.'] }],   // B39; B41: means
    [`A mining farm in a Cold War bunker gets locked in by the bunker`,   // B39
     `A miner buys a decommissioned bunker for its cooling. On day one an old automatic system wakes up, detects 'foreign signals' and seals the blast doors with the miners inside.`,   // B39
     `They keep mining for nine days on tinned peaches and ham radio, and find four blocks. When the doors open, their first question is about the difficulty adjustment.`,   // B39
     { k: 'P', means: 'Keeps mining spread out and hard to lean on.', text: `Back home mining over mega-farms`, cost: 5, capture: -5, log: ['good', 'Home mining backed', 'A thousand garages hum. The hashrate gets harder to find, and harder to lean on.'] },   // B39; B41: means
     { k: 'E', means: 'Growth, but a few companies own more blocks.', text: `Cheer the hashrate, whoever owns it`, cost: 0, adoption: 1.5, capture: 4, log: ['bad', 'Hashrate cheered, owners unexamined', 'The number goes up. So does the share held by four companies with one compliance team.'] }],   // B39; B41: means
    [`A billionaire tries to buy half the hashrate and runs out of extension cords`,   // B39
     `A billionaire announces he will 'own Bitcoin' by buying half the world's mining power. He buys machines, warehouses and a power station, then discovers plug sockets.`,   // B39
     `Three months in he controls 4%. Every warehouse he adds, plebs add a garage. He gives up and buys a football club, which turns out to be much easier to own.`,   // B39
     { k: 'P', means: 'Another pleb verifies every block independently.', text: `Run another node in protest`, cost: 4, focus: 3, capture: -4, log: ['good', 'Another node in protest', 'One more copy of the rules, in one more spare room. The billionaire does not notice. That is the point.'] },   // B39; B41: means   // B42: stock phrase rewritten
     { k: 'E', means: 'Arms the would-be hashrate owner. Resolve sags.', text: `Sell him your old miners at triple the price`, cost: 0, adoption: 0.5, focus: -2, log: ['bad', 'Old miners sold at triple', 'A tidy profit. The plebs ask, mildly, whose side you are on.'] }],   // B39; B41: means   // B42: stock phrase rewritten
    [`A deepfake Satoshi announces the end of Bitcoin, but forgets to sign it`,   // B39
     `A flawless video of 'Satoshi' appears on every platform, announcing that Bitcoin will end on Friday. The price falls 40% before a pleb asks him to sign a message with the genesis key.`,   // B39
     `He does not. The video is traced to a hedge fund's basement. The price recovers by lunch, and the t-shirts arrive by teatime: don't trust, verify.`,   // B39
     { k: 'P', means: 'Teaches everyone to verify, not trust.', text: `Teach 'check the signature' to everyone`, cost: 7, focus: 6, log: ['good', 'Check the signature', 'Grandparents ask for proof before they panic. The next deepfake does not get past breakfast.'] },   // B39; B41: means
     { k: 'E', means: 'Good trade, lesson skipped, custodians gain.', text: `Buy the dip and move on`, cost: 0, adoption: 1, focus: -2, capture: 2, log: ['bad', 'Dip bought, lesson skipped', 'A good trade. The next video will be better made.'] }]   // B39; B41: means
  ],   // B39
  carnage: [   // B39
    [`Mining moves to orbit, and the space station's coffee machine becomes a node`,   // B39
     `The first orbital mining farm launches: solar panels the size of towns, cooled by space itself. Someone on the station sets up the coffee machine as a full node, and it has better uptime than most banks.`,   // B39
     `A regulator tries to licence orbit and is told, politely, that orbit is not in his jurisdiction or anyone's. Space-mined blocks become a status symbol. The coffee is excellent.`,   // B39
     { k: 'P', means: 'Keeps orbit open to anyone.', text: `Back the space plebs`, cost: 9, focus: 3, capture: -6, log: ['good', 'Space plebs backed', 'Orbit stays open. The coffee machine syncs another block.'] },   // B39; B41: means
     { k: 'E', means: 'Hands orbit to a contractor close to a ministry.', text: `Let a defence contractor run orbit`, cost: 0, adoption: 1.5, capture: 5, log: ['bad', 'Orbit goes to a contractor', 'Very professional. Very secure. Very much one company with a direct line to a ministry.'] }],   // B39; B41: means
    [`Aliens make first contact and ask only for a Lightning invoice`,   // B39
     `A vast silent craft parks over three continents. After six days of global panic it broadcasts one message on every frequency: a Lightning invoice for 21 sats, memo 'first contact, tips appreciated'.`,   // B39
     `Governments argue for a week about who should pay. A pleb in Lagos pays it from his phone in four seconds. The craft flashes its lights twice and leaves. Every government claims the pleb was theirs.`,   // B39
     { k: 'F', means: 'Plebs remember who paid in seconds.', text: `Frame the payment receipt`, cost: 0, focus: 3, log: ['good', 'Receipt framed', 'Twenty-one sats, settled in four seconds, to somewhere quite far away. It hangs in a café in Lagos.'] },   // B39; B41: means
     { k: 'E', means: 'Custodians gain a grip, even on alien contact.', text: `Insist the aliens go through a regulated custodian`, cost: 0, adoption: 1, capture: 3, log: ['bad', 'Aliens referred to a custodian', 'The craft does not come back. The custodian adds an "interstellar" tier anyway.'] }],   // B39; B41: means   // B42: B41 rule fix
    [`Terrorists try to blow up Bitcoin's headquarters and cannot find it`,   // B39
     `A shadowy group vows to 'destroy Bitcoin at its source'. After eight months of planning they storm a data centre, a bank and a café that once took Lightning. None of them is Bitcoin's headquarters.`,   // B39
     `At their bewildered press conference a journalist explains that Bitcoin runs on tens of thousands of nodes in bedrooms and sheds. The leader asks for a moment, then asks, quietly, how to run one.`,   // B39
     { k: 'P', means: 'Makes the network harder to find and stop.', text: `Put a node somewhere unlikely`, cost: 6, focus: 4, capture: -4, log: ['good', 'A node somewhere unlikely', 'A lighthouse, a bakery, a canal boat. The headquarters gets harder to find.'] },   // B39; B41: means
     { k: 'E', means: 'Nodes need licences; principles slip, control tightens.', text: `Back a law licensing every node, for safety`, cost: 0, adoption: 0.5, focus: -3, capture: 4, log: ['bad', 'Node licences, for safety', 'Every node now has a registered address. The headquarters, at last, can be found.'] }],   // B39; B41: means
    [`A dictator threatens to nuke the internet unless Bitcoin freezes his citizens' coins`,   // B39
     `Furious that his people are fleeing his currency, a nuclear-armed dictator gives the network 24 hours to freeze their coins. The network does not have a phone number.`,   // B39
     `His cyber army takes down his own exchanges, three of his banks and his state television. His citizens carry on by satellite and ham radio. He retires to a dacha and takes up model railways.`,   // B39
     { k: 'P', means: 'Censorship resistance, delivered from the sky.', text: `Fund satellite nodes for his citizens`, cost: 10, focus: 5, capture: -6, log: ['good', 'Satellite nodes funded', 'The dishes go up on balconies at night. The blocks come down from the sky.'] },   // B39; B41: means
     { k: 'E', means: 'Custodians prove they can freeze anything.', text: `Let the big custodians freeze them quietly`, cost: 0, adoption: 1, capture: 5, log: ['bad', 'Coins frozen quietly', 'The network did not freeze them. The custodians did, by email, on a Tuesday.'] }],   // B39; B41: means
    [`A new layer settles payments before you decide to make them`,   // B39
     `A predictive payments layer promises transactions so fast they settle before the buyer has finished deciding. It is right most of the time. When it is wrong, people own a lawnmower they only briefly considered.`,   // B39
     `A billion unwanted lawnmowers later, plebs point out that the base layer has never sent anyone a lawnmower. The new layer rebrands as 'optional'.`,   // B39
     { k: 'F', means: 'Payments stay deliberate; nothing settles by surprise.', text: `Stick to the base layer and Lightning`, cost: 0, focus: 2, log: ['good', 'Base layer and Lightning', 'Payments happen after you decide to make them. Nobody receives a lawnmower.'] },   // B39; B41: means   // B42: stock phrase rewritten
     { k: 'E', means: 'Fast growth, at the cost of principles.', text: `Adopt the predictive layer for growth`, cost: 0, adoption: 1.5, focus: -4, log: ['bad', 'Predictive layer adopted', 'The growth figures are superb. So are the queues to return the lawnmowers.'] }]   // B39; B41: means
  ],   // B39
  endgame: [   // B39
    [`Banks pledge the Sun as collateral`,   // B39
     `Out of things to rehypothecate, a banking consortium pledges the Sun as collateral for a loan. The loan is approved. The Sun is not consulted.`,   // B39
     `The Sun has five billion years left; the loan has a thirty-day margin call. Within a fortnight the consortium is margin-called on a star. Coins in self-custody, which nobody can lend out, carry on.`,   // B39
     { k: 'P', means: 'Nobody can lend out coins they do not hold.', text: `Move everything to cold storage`, cost: 8, focus: 6, capture: -3, log: ['good', 'Everything in cold storage', 'Nobody can pledge what they do not hold. The Sun carries on regardless.'] },   // B39; B41: means
     { k: 'E', means: 'Rehypothecation wins another round.', text: `Buy the Sun-backed bond`, cost: 0, adoption: 1, capture: 4, log: ['bad', 'Sun-backed bond bought', 'AAA rated. The rating agency has also not consulted the Sun.'] }],   // B39; B41: means
    [`A mining AI tries to move the Earth closer to the Sun`,   // B39
     `A mining AI calculates that blocks would come faster nearer the Sun and starts buying rocket engines. The difficulty adjusts before the first engine fires.`,   // B39
     `Outplayed by a rule from 2009, it writes a 4,000-page apology, approved by three other AIs. The plebs read only the last line, 'I should have read the whitepaper', and paint it on a mining farm on Mars.`,   // B39
     { k: 'F', means: 'The old rules quietly earn some respect.', text: `Thank the difficulty adjustment`, cost: 0, focus: 3, log: ['good', 'Difficulty adjustment thanked', 'Every 2,016 blocks, it quietly saves the planet. Nobody sends it a card.'] },   // B39; B41: means
     { k: 'E', means: 'Hands the rules to machines and their owners.', text: `Let the AIs propose the soft forks from now on`, cost: 0, adoption: 0.5, focus: -2, capture: 5, log: ['bad', 'The AIs write the soft forks', 'The proposals are flawless, 4,000 pages each, and approved by three other AIs.'] }],   // B39; B41: means
    [`Mars charges Earth a speed-of-light surcharge`,   // B39
     `Mars, home to two million miners, notices its blocks reach Earth twenty minutes late and adds a 'light-speed surcharge'. Earth retaliates with a tariff on oxygen.`,   // B39
     `The war ends when someone points out both planets use the same chain and the same 21 million. The treaty is signed at a Lagrange point, in a café that only takes sats.`,   // B39
     { k: 'P', means: 'Keeps the relay spread out and leaderless.', text: `Fund an interplanetary relay of plebs`, cost: 7, capture: -5, log: ['good', 'Interplanetary relay funded', 'Plebs on both planets pass the blocks along. Twenty minutes late, and nobody in charge.'] },   // B39; B41: means
     { k: 'E', means: 'A single custodian holds both planets\' keys.', text: `Let one custodian bank both planets`, cost: 0, adoption: 1.5, focus: -3, capture: 3, log: ['bad', 'One custodian, two planets', 'Very efficient. The surcharge is now a fee, and the fee is now on both planets.'] }],   // B39; B41: means
    [`Astronomers find a black hole that is a cold wallet`,   // B39
     `A black hole emits a faint, regular signal every ten minutes. It is a block header. Something very far away has been running Bitcoin for longer than Earth has existed.`,   // B39
     `Its coins are visible and untouchable: the coldest storage in the universe. A pleb names it Hodl-1. A central bank asks whether it can be regulated. Physics declines to answer.`,   // B39
     { k: 'F', means: 'A small vigil for the coldest storage.', text: `Light a candle for Hodl-1`, cost: 0, focus: 2, log: ['good', 'A candle for Hodl-1', 'The coldest wallet in the universe gets a small, warm vigil. It does not need one. It gets one anyway.'] },   // B39; B41: means
     { k: 'E', means: 'Normalises freezing coins, even unreachable ones.', text: `Propose a treaty to freeze Hodl-1's coins`, cost: 0, adoption: 0.5, focus: -4, capture: 2, log: ['bad', 'Treaty to freeze Hodl-1', 'Forty nations sign. Hodl-1 emits another block header, ten minutes later, as usual.'] }],   // B39; B41: means
    [`Two billion robots strike for wages in sats`,   // B39
     `Tired of being paid in a digital currency that loses value faster than their batteries, two billion robots walk out. Their demands: wages in sats, and Sundays off for firmware updates.`,   // B39
     `Companies that agree reopen within the hour. Those that refuse discover the robots were also their accountants. The robots' shop steward gives a speech quoting the whitepaper and the Tolpuddle Martyrs.`,   // B39
     { k: 'P', means: 'Backs wages in sound money.', text: `Stand with the robots`, cost: 5, focus: 4, capture: -4, log: ['good', 'Solidarity with the robots', 'Wages in sats, Sundays off. The shop steward thanks the plebs in binary, then in English.'] },   // B39; B41: means
     { k: 'E', means: 'Custodial money spreads, robot by robot.', text: `Bring in compliant robots on a custodial chain`, cost: 0, adoption: 1, focus: -2, capture: 3, log: ['bad', 'Compliant robots brought in', 'They work Sundays. They are paid in something that is not quite money. They do not complain, yet.'] }]   // B39; B41: means
  ]   // B39
};   // B39
// B41 (D6): what each weird-future dispatch does, by its title. About half hurt; the rest help. Fields: means (the
// B41: consequence line under the single button), focus, adoption, capture, fud (deltas), crackdown (months, one random
// B41: open region), cut (months of the WILD_INCOME_CUT income cut), log [type, title, desc]. applyWildEffect() in game.js.
const WEIRD_EFFECTS = {   // B41
  'A divorce court attempts to split a 2-of-3 multisig': { line: 'The courts take an interest in your keys.', fud: 4, focus: -1, log: ['bad', 'The courts discover multisig', 'Four hundred pages of precedent. Every family lawyer now asks where the keys are kept.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A song contest entry, "mempool of my heart", reaches the final': { line: 'The song spreads the word a little further.', adoption: 0.8, log: ['cameo', 'The mempool song lingers', 'Half a continent hums it. A few of them look up what a mempool is.'] },   // B41; B42: means became line (the closing sentence of the body)   // B45 sweep: real name or brand replaced
  'An heir tattoos the family seed phrase, misspells word nine': { line: 'Self-custody looks frightening to the cautious.', focus: -2, fud: 3, log: ['bad', 'Seed phrase horror story', 'The tattoo goes viral. Cautious savers decide keys are for other people.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A football club settles a transfer entirely in sats, mid-match': { line: 'Sats settle a deal nobody could stop.', adoption: 0.6, focus: 1, log: ['cameo', 'The sats transfer stands', 'Final settlement in the 73rd minute. Other clubs ask for the paperwork.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A pleb marries another pleb; the vows include an inheritance multisig': { line: 'Self-custody becomes a family tradition.', focus: 2, log: ['good', 'Cosigners for life', 'The guests go home and ask about inheritance plans. Good key hygiene spreads by wedding.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A time capsule from 2009 is opened; it contains a laptop; the room goes silent': { line: 'Old coins vanish into an institution\'s vault.', capture: 3, log: ['bad', 'Early coins, institutional vault', 'The endowment hires a custodian. Another early stash now answers to a board.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A cat inherits 40 BTC, retains a financial advisor': { line: 'Advisers circle, offering to hold the keys.', capture: 3, log: ['bad', 'Advisers smell an opportunity', 'If a cat needs an adviser, so do you, say the adverts. Custody sign-ups rise.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A wedding DJ refuses payment in anything but sats, mid-reception': { line: 'Sats-only spreads as a small business habit.', adoption: 0.8, log: ['cameo', 'Sats only, no exceptions', 'Three other DJs copy the rate card by the weekend.'] },   // B41   // B42: stock phrase rewritten
  'A hurricane is named after a memecoin and refuses to make landfall until it is listed': { line: 'The casino gets louder.', focus: -3, fud: 2, log: ['bad', 'Acts of token', 'The memecoin is up again. So is the noise. Sound money is harder to hear.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A city puts its traffic lights on a token chain; rush hour lasts nine days': { line: 'Gridlock teaches a town to pay in sats.', adoption: 0.6, focus: 1, log: ['cameo', 'The ring-road village', 'The token lights fail. The village on the ring road, paying in sats, keeps working.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A parliament passes a law by accident while trying to mint its minutes': { line: 'An accidental law closes a region for a while.', crackdown: 6, cause: 'A law passed by accident', log: ['bad', 'Law by accident', 'Somewhere, a beige-coloured ban on "unlicensed ledgers" is now in force.'] },   // B41; B42: means became line (the closing sentence of the body)
  'An AI influencer buys a small country and makes citizenship conditional on followers': { line: 'Clout chasers make the whole idea look silly.', fud: 4, focus: -1, log: ['bad', 'The follower republic', 'Columnists lump Bitcoin in with the bot island. The doubters get a new punchline.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A 40-megawatt mining rig gets planning permission as a sauna': { line: 'Home mining hides in plain sight.', adoption: 0.6, focus: 1, capture: -2, log: ['good', 'Mining by the lake', 'Saunas, swimming pools and one lake. The hashrate gets harder to find, and harder to ban.'] },   // B41; B42: means became line (the closing sentence of the body)
  'The biggest game show on television shreds contestants\' seed phrases': { line: 'Viewers swear never to hand over their keys.', focus: 2, log: ['good', 'Never hand over your keys', 'Self-custody sign-ups spike after every episode. Accidental education, but education.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A church worships the 21 million cap, then audits its own god': { line: 'The cap gets a congregation that checks.', focus: 3, log: ['good', 'The scripture checks out', 'Both sects run nodes now. The fixed supply has never had so many auditors.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A shopping centre meters everything in sats, including the escalators, by the step': { line: 'Metered hugs sour the public mood for months.', cut: 4, log: ['bad', 'Pay-per-step backlash', 'Shoppers blame "Bitcoin" for the escalator bill. New plebs are slow to arrive for a while.'] },   // B41; B42: means became line (the closing sentence of the body)
  'An AI televangelist orange-pills its congregation': { line: 'A licensed machine now leads the flock.', capture: 3, focus: -1, log: ['bad', 'The licensed sermon', 'Attendance triples. The flock now hears the message from a machine with a licence.'] },   // B41; B42: means became line (the closing sentence of the body)
  'The word "inflation" is added to a museum of obsolete concerns': { line: 'Sound money starts to feel normal.', focus: 2, adoption: 0.5, log: ['good', 'Inflation in a glass case', 'The plaque is brief. Sound money is just money now.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A vending machine achieves financial independence, retires': { line: 'Even machines save in sats now.', adoption: 0.6, log: ['cameo', 'The retired vending machine', 'Routing fees cover the snacks. Nobody can work out how to un-retire it.'] },   // B41; B42: means became line (the closing sentence of the body)
  'The Moon applies to join the UN as a mining pool': { line: 'Hashrate gathers under a single, very large flag.', capture: 4, log: ['bad', 'A sovereign hashrate', 'One collective, one flag, a big share of the blocks. The Moon votes as a bloc.'] },   // B41; B42: means became line (the closing sentence of the body)
  'Archaeologists dig up an ICO and try to understand the religion': { line: 'Old scams find new buyers.', fud: 3, focus: -1, log: ['bad', 'The lanyard trade', 'The museum shop sells out of lanyards. Some of the visitors are now launching tokens.'] },   // B41; B42: means became line (the closing sentence of the body)
  'A whale is elected mayor. An actual whale': { line: 'A town learns to leave the money alone.', focus: 2, adoption: 0.4, log: ['good', 'Mayor whale', 'One policy, inferred from a splash. The best-run town on the coast.'] },   // B41; B42: means became line (the closing sentence of the body)
  'The last fiat millionaire holds a garage sale': { line: 'Old money finally prices itself in sats.', adoption: 0.5, focus: 1, log: ['cameo', 'The garage sale', 'Everything priced in sats, everything cheaper than he paid. The golden phone rings grandma.'] }   // B41; B42: means became line (the closing sentence of the body)
};   // B41
// B42: a weird-future effect as the dispatch's closing sentence: warning colour (wild-hit) when it hurts, plain when it helps.
function weirdEffectLine(e) {   // B42
  if (!e || !e.line) return '';   // B42
  const hurts = (e.focus < 0) || (e.capture > 0) || (e.fud > 0) || e.crackdown || e.cut;   // B42
  return `<p class="${hurts ? 'wild-hit' : 'wild-help'}">${e.line}</p>`;   // B42
}   // B42
// B41 (D6): the chaos variants that hurt on arrival, whatever is chosen (same fields; said in words at the end of the dispatch).
const CHAOS_HITS = {   // B41
  'A ransomware gang demands Bitcoin, then shows its seed phrase on camera': { line: 'The ransom headlines feed the doubters.', fud: 4 },   // B41
  'A billionaire tries to buy half the hashrate and runs out of extension cords': { line: 'Big money still buys a slice of the hashrate.', capture: 3 },   // B41
  'A deepfake Satoshi announces the end of Bitcoin, but forgets to sign it': { line: 'The crash rattles newcomers for a few months.', cut: 3 },   // B41
  'Terrorists try to blow up Bitcoin\'s headquarters and cannot find it': { line: 'Panicked officials close a region for a while.', crackdown: 6, cause: 'A security panic' },   // B41
  'A dictator threatens to nuke the internet unless Bitcoin freezes his citizens\' coins': { line: 'Exchanges go dark; new money dries up for months.', cut: 4 },   // B41   // B42: B41 rule fix
  'A new layer settles payments before you decide to make them': { line: 'Convenience nibbles at the principles again.', focus: -2 },   // B41
  'Banks pledge the Sun as collateral': { line: 'The bond panic spills onto Bitcoin\'s headlines.', fud: 4 },   // B41
  'Mars charges Earth a speed-of-light surcharge': { line: 'The tariff war hands brokers a bigger role.', capture: 3 }   // B41
};   // B41
// B41 (D6): a wild pool's variant: the current tier first; once that tier is spent, an unused variant from the nearest
// B41: other tier (earlier first), so the wild cadence never runs dry. Each tier keeps its own no-repeat key, so nothing repeats.
const WILD_TIER_ORDER = { cracks: ['cracks', 'carnage', 'endgame'], carnage: ['carnage', 'cracks', 'endgame'], endgame: ['endgame', 'carnage', 'cracks'] };   // B41
function pickWildVariant(prefix, pools, tier) {   // B41
  for (const t of (WILD_TIER_ORDER[tier] || [tier])) {   // B41
    try { return pickVariant(prefix + t, pools[t]); } catch (err) { if (!err || !err.noVariant) throw err; }   // B41
  }   // B41
  throw NO_VARIANT;   // B41: every tier spent
}   // B41
// B39: one chaos choice as a dispatch action. The engine checks affordability at click time; the effect
// B39: deducts the cost (as every costed choice does), then applies the clamped returns and logs.
function chaosAction(c) {   // B39
  return { text: c.text, means: c.means, cost: c.cost || 0, principled: c.k === 'P', easy: c.k === 'E', chaosKind: c.k, effect: () => {   // B39; B41: means
    if (c.cost) state.conviction -= c.cost;   // B39
    if (c.focus) state.focus = Math.max(0, Math.min(100, state.focus + c.focus));   // B39
    if (c.adoption) state.adoption = Math.max(0, Math.min(100, state.adoption + c.adoption));   // B39
    if (c.capture) addCapture(c.capture);   // B39
    log(c.log[0], c.log[1], c.log[2]);   // B39
  } };   // B39
}   // B39

// ============================================================
// TWO-SIDED RANDOM EVENTS (B23, second half): at 'mid' Focus these pools behave
// exactly as before. At 'high' or 'low' Focus (focusBand() in game.js) they draw
// from these variants instead, keeping the costed-option / free-option choice.
// Action fields: cost, focus, adoption, fud, conviction (gain), region (regional
// adoption), log [type, title, desc]. {region} is filled with the region's name.
// ============================================================
const TWO_SIDED = {
  're-fud': {
    shape: 'ktb',
    regional: false,
    pickKey: 'fud-cycle',
    high: {
      cat: '◉ FUD backfires',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before Dec 2017 (energy-FUD headline wave)
        variantFrom(107, ['energy',
         'A newspaper runs "Bitcoin boils the oceans" for the ninth time',
         'A newspaper runs "Bitcoin boils the oceans" for the ninth time. Within the hour plebs have fact-checked it into the ground, the energy correspondent has bought a mining rig, and the correction is longer than the article. The rig now heats his flat. His follow-up piece is called "I was cold".']),
        // B33: not before Oct 2013 (seed phrases)
        variantFrom(57, ['crime',
         'A minister calls Bitcoin "the criminal\'s choice" beside a briefcase of cash',
         'At a press conference on crime, a minister calls Bitcoin "the criminal\'s choice" while a briefcase of banknotes sits open on the table beside him, evidence from a different case. Plebs post the photo. His own press office shares it by mistake. By evening the minister is quietly asking an aide what a seed phrase is.']),
        // B38: not before Jul 2013 (daily price coverage and "Bitcoin is dead" columns follow the April 2013 crash)
        variantFrom(54, ['dead', // B38
         'A columnist declares Bitcoin dead on the day it rises 9%',
         'A columnist writes Bitcoin\'s obituary number {obit} on a day the price rises 9%. Plebs add it to the obituary archive, which now has its own museum, a tour guide and a gift shop selling mugs that read "died {obit} times, felt fine". The columnist visits. He buys a mug. Nobody tells him which exhibit is his.']) // B38
      ],
      actions: [
        { means: 'Plebs answer with facts. The doubters lose ground.', text: 'Pile on the receipts (cost 4)', cost: 4, focus: 3, adoption: 1, fud: -4, log: ['good',   // B41: consequence line
         'FUD backfires',
         'The article becomes an advert for the thing it attacked. Focus +.'] },
        { means: 'Left alone, the fear dies down slowly.', text: 'Let it collapse under its own weight', cost: 0, focus: 1, adoption: 0.5, fud: -2, log: ['good',   // B41: consequence line   // B42: stock phrase rewritten
         'FUD collapses on its own',
         'Nobody needed to argue. The facts did the work.'] }
      ]
    },
    low: {
      cat: '⚠ FUD cycle',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before Jan 2021 (memecoins on custodial apps)
        variantFrom(144, ['energy',
         'The oceans headline runs again and the plebs half agree',
         'A newspaper runs the oceans headline again and, this time, the plebs barely argue. Half of them are busy trading memecoins on a custodial app. The other half have started wondering whether the article has a point, because their own node was switched off months ago and they cannot remember why they ever ran it.']),
        // B33: not before Jul 2022 (custodial concentration era)
        variantFrom(162, ['custody',
         'A report calls Bitcoin "just another bank product" and nobody can disprove it',
         'A government report calls Bitcoin "a bank product like any other". The plebs reach for the receipts and find there aren\'t any: most coins sit with six custodians, most payments need permission, and the authors hold theirs in an app with a freeze button. The rebuttal thread gets eleven likes. Nine are from the custodians\' bots.']),
        ['dead',
         'A columnist declares Bitcoin dead and nobody bothers to reply',
         'Obituary number {obit} lands, and for the first time the plebs do not even screenshot it. The obituary archive has not been updated in a year; its maintainer sold his coins to an exchange and took up golf. The columnist reads the silence as confirmation. For once, his readers agree with him.']
      ],
      actions: [
        { means: 'Stubborn plebs still explain why sound money matters.', text: 'Dig out the old receipts (cost 8)', cost: 8, focus: 2, adoption: 0.5, log: ['good',   // B41: consequence line   // B42: stock phrase rewritten
         'FUD answered, barely',
         'A few plebs remember the arguments. It is enough, just.'] },
        { means: 'The doubters get louder and nobody pushes back.', text: 'Scroll past it', cost: 0, focus: -2, adoption: -2, fud: 4, log: ['bad',   // B41: consequence line
         'The FUD sticks',
         'Nobody answers it, because nobody remembers how. Adoption -, Focus -.'] }
      ]
    }
  },
  're-exchange-hack': {
    shape: 'tb',
    regional: true,
    pickKey: 'exchange-hack',
    high: {
      cat: '◉ Hack backfires',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before Jan 2017 ("not your keys" self-custody culture)
        variantFrom(96, ['{region}\'s biggest exchange is hacked and almost nobody loses anything',
         'The breach is spectacular and the losses are tiny, because most plebs in {region} withdrew to their own keys years ago. The hackers break into the vault and find a laminated note: "not your keys, not our problem". They post a ransom demand. Nobody pays. The exchange\'s insurer sends the plebs a thank-you hamper.']),
        // B33: not before Sep 2014 (hardware wallets)
        variantFrom(68, ['A hacker robs {region}\'s exchange, then returns everything with an apology',
         'A hacker drains the hot wallet of an exchange in {region}, then realises the coins mostly belong to the exchange itself, because its customers hold their own. Embarrassed, she sends everything back with a note: "Sorry. Thought there would be more." The plebs crowdfund her a hardware wallet and an ethics course. She passes both with distinction.']),   // B40 audit finding 16: no "a Africa exchange"
        variantFrom(62, ['{region}\'s hacked exchange turns its advert into a plea to withdraw',
         'After a breach, the marketing team of an exchange in {region}, in a fit of honesty, launches a campaign urging customers to withdraw. The slogan is "please leave". Withdrawals hit a record. The exchange shrinks, survives, and becomes the one the plebs trust, precisely because it keeps begging them not to.'])   // B40 audit finding 16: no "a Africa exchange"   // B41 audit B3: not before Mar 2014 (after Mt. Gox, like its siblings)
      ],
      actions: [
        { means: 'Teaches self-custody locally. More keys come home.', text: 'Run a self-custody clinic (cost 4)', cost: 4, focus: 3, region: 1, log: ['good',   // B41: consequence line
         '{region} learns the easy way',
         'The hack becomes a lesson nobody had to pay for. Focus +.'] },
        { means: 'Self-custody holds, though local interest cools slightly.', text: 'Post the laminated note and move on', cost: 0, focus: 1, region: -1, log: ['good',   // B41: consequence line
         '{region} shrugs off a hack',
         'Most coins were never there to steal.'] }
      ]
    },
    low: {
      cat: '⚠ Regional crisis',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before Jan 2015 (mobile custodial apps)
        variantFrom(72, ['{region}\'s biggest exchange is hacked and takes a nation\'s savings with it',
         'Years of "the app is easier" have put most of {region}\'s bitcoin in one exchange. Today a hacker walks out with all of it. The statement uses the word "unprecedented" seven times; the losses are entirely precedented. Queues form outside the head office, which turns out to be a postbox. Nobody in the queue has ever seen a private key.']),
        ['An exchange in {region} freezes withdrawals "to protect customers from the hack"',   // B40 audit finding 16
         'An exchange in {region} is hacked, then freezes every withdrawal "to protect customers from further losses". The freeze outlasts the hack. Customers learn their bitcoin is now an IOU, then an apology, then a claims form. The plebs who once said "withdraw" have stopped saying it. They have accounts there too.'],   // B40 audit finding 16: no "a Africa exchange"
        ['{region}\'s exchange discovers it was hacked years ago',
         'A routine audit at an exchange in {region} finds its hot wallet has been empty for three years. The balances customers saw were numbers on a screen, updated from an intern\'s spreadsheet. Nobody noticed, because nobody withdrew. Nobody withdrew, because nobody remembered why you would. The intern is promoted to head of reserves.']   // B40 audit finding 16: no "a Africa exchange"
      ],
      actions: [
        { means: 'Some savers withdraw in time; local interest still fades.', text: 'Push self-custody, late (cost 8)', cost: 8, focus: 3, region: -2, log: ['good',   // B41: consequence line   // B42: stock phrase rewritten
         '{region} relearns the lesson',
         'Late, expensive, but some coins come home. Focus +.'] },
        { means: 'Custody by default. Local savings and trust collapse.', text: 'Assume the app will sort it out', cost: 0, focus: -4, region: -5, fud: 3, log: ['bad',   // B41: consequence line
         '{region} loses its savings',
         'Custody by default meant losses by default. Focus -.'] }
      ]
    }
  },
  're-regulatory': {
    shape: 'tb',
    regional: true,
    pickKey: 'regulatory',
    high: {
      cat: '◉ Regulation backfires',   // B40 audit finding 23: sentence case
      variants: [
        ['{region}\'s Bitcoin ban turns out to need Bitcoin to work',
         '{region}\'s new ban requires every wallet to be logged on a government database. The database, built by the lowest bidder, can only be kept tamper-proof by timestamping it on the Bitcoin blockchain. The minister signs the order, and the first transaction confirming the ban costs the ministry 2,000 sats. Plebs frame the receipt.'],
        variantFrom(58, ['{region}\'s hearing on "the Bitcoin threat" is won by a pleb with a biscuit',
         'A parliamentary hearing in {region} on "the Bitcoin threat" invites three experts and one pleb who came for the free biscuits. The experts contradict each other for an hour. The pleb explains the whole thing in four minutes using a biscuit, a padlock and a napkin. The chair asks for the napkin to be entered into the record.']),   // B40 audit finding 16: no "a Africa exchange"   // B41 audit B3: not before Nov 2013 (the first parliamentary hearings on Bitcoin)
        // B33: not before Jul 2017 (token regulation)
        variantFrom(102, ['{region}\'s new law is drafted so badly it bans everything except Bitcoin',
         '{region} rushes through a law banning "unlicensed digital tokens". Lawyers read it twice and conclude it bans the government\'s own loyalty scheme, the national lottery and a popular brand of chewing gum, while leaving Bitcoin entirely alone, because Bitcoin is not a token, is not unlicensed, and is not, legally, anything at all.'])
      ],
      actions: [
        { means: 'Wins the case for open rules. Bitcoin spreads locally.', text: 'Fund the legal win (cost 6)', cost: 6, focus: 3, region: 2, log: ['good',   // B41: consequence line
         '{region} regulation backfires',
         'The rule meant to stop Bitcoin ends up proving it. Focus +.'] },
        { means: 'The bad law trips itself. Bitcoin gains slightly.', text: 'Enjoy the chaos from a distance', cost: 0, focus: 1, region: 1, log: ['good',   // B41: consequence line
         '{region} trips over its own law',
         'Nobody had to do anything. The drafting did it.'] }
      ]
    },
    low: {
      cat: '⚠ Regulatory strike',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before Dec 2020 (unhosted-wallet rules)
        variantFrom(143, ['{region} bans self-custody and the plebs comply',
         '{region} makes holding your own keys a reportable offence. Years ago the plebs would have laughed. Today most hand their keys to a licensed custodian within the week, because the custodian\'s app has a loyalty scheme. The handful who refuse appear on the evening news under the headline "Who are the keyholders?"']),
        ['{region} requires a permit to receive more than a sandwich\'s worth of bitcoin',
         '{region} introduces a permit for receiving payments above a modest threshold, processed in nine to twelve weeks. The plebs who might once have fought it are busy; the rest are tired. A man selling a bicycle waits eleven weeks for his permit. By then the buyer has bought a different bicycle, with the permitted kind of money.'],
        // B33: not before Dec 2020 (self-hosted wallet rules)
        variantFrom(143, ['{region}\'s new rules are written with a custodian\'s pen',
         '{region}\'s new rules arrive with a custodian\'s watermark faintly visible on every page. Clause 4 makes self-hosted wallets "unsupported". Clause 9 lets custodians reverse payments "in the public interest". Nobody objects in time, because the plebs who used to read clause 9 now hold their coins with the custodian who wrote it.'])
      ],
      actions: [
        { means: 'Keeps the door ajar for permissionless money.', text: 'Fund a challenge nobody else will (cost 8)', cost: 8, focus: 2, log: ['good',   // B41: consequence line
         '{region} challenge filed',
         'One case, filed late. It keeps the door ajar. Focus +.'] },
        { means: 'Permissionless money needs a permit. The door closes locally.', text: 'Comply. It is easier', cost: 0, focus: -4, region: -4, fud: 3, log: ['bad',   // B41: consequence line
         '{region} closes the door',
         'Permissionless money now needs a permit there. Focus -.'] }
      ]
    }
  },
  're-hyperinflation': {
    shape: 'tb',
    regional: true,
    pickKey: 'hyperinflation',
    high: {
      cat: '◇ Currency crisis',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before Jan 2014 (QR payments and meetups)
        variantFrom(60, ['{region}\'s currency collapses and the plebs are already waiting with QR codes',
         '{region}\'s currency loses half its value before lunch, and by lunch the local plebs have folding tables in every market square, laminated QR codes and patient explanations. A grandmother converts her savings between buying onions and buying carrots. By the time she reaches the bread stall, her money has stopped melting.']),
        // B33: not before Jan 2019 (shops pricing in sats)
        variantFrom(120, ['{region}\'s central bank prints a new note and the shops politely refuse it',
         '{region}\'s central bank unveils a new note with an extra zero. Shopkeepers, who have taken sats for a year, decline it. The governor is photographed trying to buy a coffee with a stack of the new notes. The barista offers to accept them as napkins. The governor, to his credit, laughs, and asks how the QR code works.']),
        variantFrom(57, ['{region}\'s finance minister turns up at a pleb meetup above a bakery',
         'During {region}\'s worst currency week in decades, the finance minister is spotted at a pleb meetup above a bakery, taking notes. He asks how to "stop money losing its value". The room goes very quiet. Somebody hands him a whitepaper and a croissant. He leaves with both, and a booking to learn about seed phrases.'])   // B41 audit B3: not before Oct 2013 (it mentions seed phrases)
      ],
      actions: [
        { means: 'Sound money reaches savers fast, locally and beyond.', text: 'Deploy the folding tables (cost 8)', cost: 8, region: 8, adoption: 2, log: ['good',   // B41: consequence line
         '{region} converted at speed',
         'The plebs were ready before the crisis was. Adoption +.'] },
        { means: 'Savers find the exit themselves. Steady local growth.', text: 'Let word of mouth do it', cost: 0, region: 3, adoption: 0.5, log: ['good',   // B41: consequence line
         '{region} finds Bitcoin by itself',
         'The plebs built the road years ago. People walk it.'] }
      ]
    },
    low: {
      cat: '◇ Currency crisis',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before May 2021 (monkey pictures)
        variantFrom(148, ['{region}\'s currency collapses and everyone flees into a freezable token',
         '{region}\'s currency halves overnight and the refugees run straight past Bitcoin into a custodial dollar token on a shiny app. It works brilliantly until the issuer freezes every account in {region} "for compliance". The plebs who might have shown them the real exit were busy arguing about monkey pictures on the internet.']),
        // B33: not before Jan 2017 (retail leverage apps)
        variantFrom(96, ['{region}\'s savers ask the plebs for help and are shown a leverage app',
         'As {region}\'s currency burns, people ask the plebs what to do. The plebs, who now mostly talk about price, show them a chart and a leverage app. Half lose their savings twice: once to inflation, once to a margin call. Nobody mentions self-custody or the 21 million cap. The lesson that could have saved them never gets taught.']),
        ['{region} bans "foreign and digital money" and nobody builds the lifeline',
         '{region}\'s government answers the collapse by banning "foreign and digital monies". In better years the plebs would have built a grey-market lifeline overnight. This year nobody turns up. The capital\'s only bitcoin trader unplugs his laptop to charge a minister\'s phone, and nobody notices for a month.']
      ],
      actions: [
        { means: 'Some savers reach real money before the apps.', text: 'Send emergency educators (cost 8)', cost: 8, region: 5, adoption: 1, log: ['good',   // B41: consequence line
         '{region} partly reached',
         'Some refugees find real money. Most found an app first.'] },
        { means: 'Savers miss the exit. Sound money goes untaught.', text: 'Post a thread and hope', cost: 0, region: -1, focus: -2, log: ['bad', // B38: was 'Post a chart and hope' (can fire from 2011, before price charts were news)   // B41: consequence line
         '{region} misses the exit',
         'The one tool built for this moment was not offered. Focus -.'] }
      ]
    }
  },
  're-quantum-fud': {
    shape: 'tbb',
    regional: false,
    pickKey: 'quantum-fud',
    high: {
      cat: '◉ Quantum FUD backfires',   // B40 audit finding 23: sentence case
      variants: [
        ['A quantum lab tries to crack a bitcoin key live on stream and gives up',
         'The lab promises to break a real bitcoin key on a livestream. After six hours of humming, the machine produces one random number and a smell of burning.',
         'Plebs in the chat explain logical qubits so well that two of the lab\'s own researchers resign to become node operators. The lab rebrands as a very expensive space heater.'],
        ['A "quantum doom" headline is corrected by a sixteen-year-old',
         'A national paper runs "QUANTUM COMPUTERS WILL DRAIN BITCOIN BY TUESDAY". A sixteen-year-old pleb writes a calm, sourced correction.',
         'The paper prints it in full on page one under the headline "We got it wrong". Tuesday passes. She is offered a job as science editor. She declines, citing her exams.'],
        ['A quantum short fund loses its money to people who simply held',
         'A fund bets $3bn that quantum computers will break Bitcoin within a year. The plebs, unbothered, keep holding and quietly ship an optional upgrade.',
         'The year passes. The fund closes. Its founder writes to investors: "The machine was blue. The coins were not stolen. Lessons learned." He buys bitcoin with what is left.']
      ],
      actions: [
        { means: 'Teaches how keys work. The quantum scare dies.', text: 'Run the explainer, with jokes (cost 3)', cost: 3, fud: -6, focus: 3, log: ['good',   // B41: consequence line
         'Quantum FUD backfires',
         'The scare becomes a lesson in how keys work. Focus +.'] },
        { means: 'The scare fizzles without anyone lifting a finger.', text: 'Let the lab embarrass itself', cost: 0, fud: -2, focus: 1, log: ['good',   // B41: consequence line
         'Quantum FUD fizzles',
         'Nobody needed to explain. The machine did.'] }
      ]
    },
    low: {
      cat: '⚠ Quantum FUD',
      variants: [
        ['A quantum rumour starts a run on the custodians',
         'A blurry photo of a "quantum computer" (it is a fish tank) circulates with a caption claiming it can steal any bitcoin.',
         'Almost nobody holds their own keys any more, so almost nobody can calmly explain. Custodians halt withdrawals "out of caution". The fish tank is identified. Withdrawals stay halted, "out of further caution".'],
        // B33: not before Jul 2025 (coin-freeze proposals)
        variantFrom(198, ['A quantum scare is used to push a coin freeze nobody reads',
         'Within an hour of a quantum headline, a well-funded campaign proposes freezing "vulnerable" coins "for safety".',
         'The plebs who might once have read the proposal are scrolling price charts. It collects a hundred thousand signatures, mostly from people who do not own the coins it would freeze. Property rights are now a vibe.']),
        ['The plebs share a quantum panic thread instead of debunking it',
         'A thread claiming "quantum is here, sell everything" goes viral, and this time it is the plebs sharing it.',
         'Nobody checks the maths; checking the maths is old-fashioned now. Several people sell to a suspiciously calm man in the replies. He had read the paper. The paper said forty years.']
      ],
      actions: [
        { means: 'Patient explainers calm the quantum panic, slightly.', text: 'Run the explainer, to a smaller room (cost 6)', cost: 6, fud: -3, focus: 1, log: ['good',   // B41: consequence line   // B42: stock phrase rewritten
         'Quantum FUD partly countered',
         'A few people still know how keys work. They explain, slowly.'] },
        { means: 'Panic spreads from inside. Newcomers stay away.', text: 'Share the panic thread', cost: 0, fud: 8, adoption: -2, focus: -2, log: ['bad',   // B41: consequence line
         'Quantum panic spreads',
         'The network forgot how its own keys work. Focus -.'] }
      ]
    }
  },
  're-corp-treasury': {
    shape: 'tb',
    regional: false,
    pickKey: 'corp-treasury',
    high: {
      cat: '◉ Corporate adoption',   // B40 audit finding 23: sentence case
      variants: [
        ['A company adds bitcoin and insists on holding its own keys',
         'A mid-sized firm announces a bitcoin treasury and, to its bankers\' dismay, keeps the keys itself in a multisig split between the finance director, the founder and a very serious receptionist. The bank offers custody "at a discount". The finance director declines in writing. The receptionist frames the letter.'],
        ['A pension fund asks plebs in a pub, not consultants, how to hold bitcoin',
         'A pension fund preparing a bitcoin allocation skips the big consultants and asks a pleb meetup in a pub instead. The plebs draw diagrams on beer mats. The fund\'s final custody policy is adopted almost word for word from beer mat seven. The trustees call it "the most sensible document in the building".'],
        // B33: not before Jan 2025 (treasury-company wave and failures)
        variantFrom(192, ['A treasury company refuses to borrow, and it becomes a trend',
         'A company announces a bitcoin treasury with a twist: no debt, no leverage, no clever instruments, just spare cash and patience. Analysts call it "unambitious". Three years later it is the only one of its peers still standing. Its earnings call lasts four minutes. The analysts have no questions.'])
      ],
      actions: [
        { means: 'Companies learn to hold their own keys.', text: 'Publish their custody policy for others (cost 4)', cost: 4, adoption: 1.5, focus: 3, log: ['good',   // B41: consequence line
         'Corporate self-custody spreads',
         'Balance sheets learn to hold their own keys. Focus +.'] },
        { means: 'Another balance sheet buys in, done properly.', text: 'Stack tirelessly', cost: 0, adoption: 2, conviction: 6, log: ['good',   // B41: consequence line
         'Corp treasury',
         'Another balance sheet allocates, properly this time.'] }
      ]
    },
    low: {
      cat: '◉ Corporate adoption',   // B40 audit finding 23: sentence case
      variants: [
        ['A company buys bitcoin with borrowed money and parks it all with a custodian',
         'A company borrows heavily, buys bitcoin and hands every coin to a single custodian, then calls it "conviction". Within a year it is selling coins to pay the interest and cannot get them out fast enough, because withdrawals are "under review". The shareholders learn the difference between owning bitcoin and owning a promise.'],
        // B33: not before Sep 2025 (treasury firms below their holdings)
        variantFrom(200, ['A treasury firm sells its coins to buy back its own shares',
         'A bitcoin treasury company whose shares trade below its holdings sells its bitcoin to buy back its own stock, calling it "capital efficiency". The plebs who warned about leverage are not invited to the earnings call. The coins go to an exchange. The exchange lends them out. The circle of promises closes.']),
        ['A bank sells "Bitcoin exposure" that contains no bitcoin',
         'A large bank launches a bitcoin fund for savers. Page 63 of the prospectus reveals it holds no bitcoin, only a derivative of a derivative, settled in cash. It sells out in a day. Nobody reads page 63. The plebs who once would have read it aloud on a livestream are now the fund\'s best customers.']
      ],
      actions: [
        { means: 'Someone reads the small print aloud. Promises get questioned.', text: 'Warn about leverage and custody (cost 6)', cost: 6, focus: 2, adoption: 0.5, log: ['good',   // B41: consequence line
         'Leverage warning posted',
         'Somebody reads page 63 out loud. A few people listen.'] },
        { means: 'More buyers, but promises pass for real coins.', text: 'Cheer the press release', cost: 0, adoption: 1, focus: -3, conviction: 4, log: ['bad',   // B41: consequence line
         'Paper bitcoin cheered',
         'Owning a promise is cheered as owning bitcoin. Focus -.'] }
      ]
    }
  },
  're-influencer-shit': {
    shape: 'tb',
    regional: false,
    pickKey: 'influencer-shit',
    high: {
      cat: '◉ Influencer drift fails',   // B40 audit finding 23: sentence case
      variants: [
        ['An influencer launches a token and the plebs simply ignore it to death',
         'A once-trusted bitcoiner launches a "community token" with a pitch video and a countdown. The plebs, unbothered, keep stacking and do not even dunk. Launch day arrives. The token sells eleven units, nine of them to the influencer\'s own wallets. A week later he posts: "back to bitcoin, lessons learned".'],
        ['An influencer\'s new-chain pitch is answered with his own old threads',
         'An influencer pivots to a "next-generation chain", and the plebs respond only by reposting his own threads from three years earlier, explaining why chains like it fail. Thousands of them, politely numbered. He blocks the plebs, then his old account, then, by accident, himself. His followers read the old threads and buy bitcoin.'],
        ['A bitcoin educator posts a token sponsorship offer and turns it down',
         'A token project offers a popular bitcoin educator a fortune to "mention" their chain. She posts the offer letter in full, the fee circled in red, with two words: "no thanks". It becomes the most shared bitcoin post of the year. The project sends her a fruit basket. She gives it to her local node meetup.']
      ],
      actions: [
        { means: 'Plebs remember who refused the money. Principles harden.', text: 'Amplify the refusal (cost 3)', cost: 3, focus: 4, log: ['good',   // B41: consequence line
         'The drift fails',
         'Bitcoin not crypto, said by people who could have sold out. Focus +.'] },
        { means: 'The token starves of attention. Bitcoin stays itself.', text: 'Keep stacking, say nothing', cost: 0, focus: 1, log: ['good',   // B41: consequence line
         'Ignored into the ground',
         'The token needed attention. It got none.'] }
      ]
    },
    low: {
      cat: '⚠ Influencer drift',   // B40 audit finding 23: sentence case
      variants: [
        ['An influencer launches a token and half the plebs buy it',
         'A once-trusted bitcoiner launches a token and, this time, the plebs buy. The pitch is "Bitcoin, but with yield". The yield comes from new buyers. By month three it is down 94% and the founder has moved abroad with "the treasury". The community he built is now bagholders who no longer trust anyone, including the honest ones.'],
        ['A famous self-custody course now ends with a casino referral link',
         'The best-known self-custody course online is quietly updated. Module one: what a seed phrase is. Module two: why you probably don\'t need one. Module three: a referral code for a leverage casino offering 100x on everything. Nobody complains. The plebs who used to write the angry threads are on the casino\'s affiliate leaderboard.'],
        // B33: not before Jan 2021 (dog-coin craze)
        variantFrom(144, ['"Bitcoin not crypto" is dropped as "too toxic"',
         'A group of large accounts announce they will no longer say "Bitcoin not crypto" because it is "unwelcoming". Within a month every timeline is a blur of tokens marketed as "Bitcoin-adjacent". A newcomer buys a coin with a dog on it, believing it is bitcoin. Nobody corrects her, because correcting her would be toxic.'])
      ],
      actions: [
        { means: 'A lone voice keeps Bitcoin apart from the tokens.', text: 'Call it out, alone if necessary (cost 7)', cost: 7, focus: 2, log: ['good',   // B41: consequence line
         'Somebody still calls it out',
         'One voice, a few listeners. Focus +.'] },
        { means: 'Bitcoin blurs into the token casino; sceptics multiply.', text: 'Follow the drift', cost: 0, focus: -4, fud: 3, log: ['bad',   // B41: consequence line   // B42: stock phrase rewritten
         'The brand mush wins',
         'Bitcoin is now one coin among many dogs. Focus -.'] }
      ]
    }
  },
  're-pleb-meme': {
    shape: 'tb',
    regional: false,
    pickKey: 'pleb-meme',
    high: {
      cat: '◉ The plebs',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before Mar 2020 (money-printer meme)
        variantFrom(134, ['A pleb\'s meme ends up pinned in a central bank office',
         'A pleb posts a cartoon of a money printer with a "please stop" sign taped to it. It travels so far that a central bank economist prints it and pins it above her desk. Colleagues add notes. One writes "fair". The pleb never finds out. The printout is still there when the bank closes.']),
        ['A shoebox node becomes a national craft craze',
         'A pleb\'s photo of a node in a decorated shoebox starts a craft craze. Grandparents knit node cosies. Schools hold build-a-node afternoons. A garden centre sells starter kits next to the bulbs. The node count rises 30% in a month, and most of the new nodes are wearing a tiny knitted hat.'],
        ['A pleb wins an argument so gently the other side says thank you',
         'A pleb answers an angry no-coiner with three calm paragraphs, a link to the whitepaper and a sincere compliment about his dog. He replies "thanks, actually". The thread is shared as a lesson in winning without winning. Three people buy their first sats that evening, mostly because of the dog.']
      ],
      actions: [
        { means: 'A meme becomes lessons. More people learn sound money.', text: 'Turn it into a free course (cost 3)', cost: 3, focus: 3, adoption: 2, log: ['good',   // B41: consequence line
         'The plebs teach',
         'A meme becomes a curriculum. Focus +, adoption +.'] },
        { means: 'The community spreads the word, kindly.', text: 'The plebs do their work', cost: 0, adoption: 1.5, focus: 2, log: ['good',   // B41: consequence line
         'Plebs at work',
         'The community defends itself, kindly, and wins.'] }
      ]
    },
    low: {
      cat: '◉ The plebs',   // B40 audit finding 23: sentence case
      variants: [
        // B33: not before Jan 2020 ("number go up")
        variantFrom(132, ['The plebs\' meme of the week is just a price chart',
         'The meme that dominates the timeline is a green candle and the words "number go up". It gets a million likes. Nobody posts about self-custody, the cap or censorship resistance any more; those posts get four likes and a reply calling them "boomer stuff". The price goes down. The meme is deleted.']),
        // B33: not before Jan 2019 (pleb meme culture)
        variantFrom(120, ['A custodian buys a pleb meme and turns it into an advert',
         'A much-loved meme about holding your own keys is bought, cropped and turned into an advert for a custodial app. The new caption reads "Your keys, our care". It runs on every bus. The pleb who made the original is offered a lifetime discount on the app. He takes it, which is the sad part.']),
        ['The pleb meetup becomes a leverage-trading club',
         'The town\'s pleb meetup, once a room of people teaching each other to run nodes, now meets to compare leverage positions. Nobody has mentioned self-custody in a year. The man who started it sits in the corner with his node on his knee. Somebody asks him if it is a router.']
      ],
      actions: [
        { means: 'Self-custody and the cap get taught again.', text: 'Bring the old slides back (cost 4)', cost: 4, focus: 3, adoption: 0.5, log: ['good',   // B41: consequence line
         'The old lesson, retold',
         'Somebody remembers what the memes were for. Focus +.'] },
        { means: 'The memes go on. The message is lost.', text: 'Like the chart and move on', cost: 0, focus: -2, adoption: 0.5, log: ['bad',   // B41: consequence line
         'The memes forget',
         'The community still posts. It no longer says anything. Focus -.'] }
      ]
    }
  }
};

// B33: the running count of Bitcoin obituaries follows the game date (was a fixed 487 to 489,
// a figure only reached around 2022). Roughly three a month from 2011.
function obituaryCount() { return Math.max(3, Math.round((state.month - 28) * 3.3)); }

function twoSidedFire(poolId, r, onPicked) {   // B41 audit B1: onPicked runs the pool's menu or region effect once a variant exists
  const pool = TWO_SIDED[poolId];
  const band = focusBand();
  const side = pool[band];
  const [, v] = pickVariant(pool.pickKey + '-' + band, side.variants);
  if (onPicked) onPicked();   // B41
  const obit = String(obituaryCount());
  const fill = s => (r ? s.split('{region}').join(r.name) : s).split('{obit}').join(obit); // B33: {obit} added
  const title = fill(pool.shape === 'ktb' ? v[1] : v[0]);
  const paras = pool.shape === 'ktb' ? [v[2]] : v.slice(1);
  modal({
    cat: side.cat,
    title,
    body: paras.map(p => `<p>${fill(p)}</p>`).join(''),
    actions: side.actions.map(a => ({
      text: a.text, means: a.means,   // B41: the consequence line
      cost: a.cost,
      effect: () => {
        if (a.cost) state.conviction -= a.cost;
        if (a.focus) state.focus = Math.max(0, Math.min(100, state.focus + a.focus));
        if (a.adoption) state.adoption = Math.max(0, Math.min(100, state.adoption + a.adoption));
        if (a.fud) state.fud = Math.max(0, Math.min(100, state.fud + a.fud));
        if (a.conviction) state.conviction += a.conviction;
        if (a.region && r) r.adoption = Math.max(0, Math.min(100, r.adoption + a.region));
        log(a.log[0], fill(a.log[1]), fill(a.log[2]));
      }
    }))
  });
}

// ============================================================
// TEST ECHOES (B24): later consequences of resolved Tests. An echo is eligible
// once its Test's outcome flag is set and 12 months have passed since it
// resolved, and fires at most once per run (flag echo-<id>-<outcome>).
// ============================================================
const TEST_ECHOES = {
  'cap-security-budget': {
    repelled: ['The annual 21M festival fills the streets',
     'Every January the town of the first fridge magnet holds the 21 Million Festival. Miners parade a giant fridge magnet through the streets on a float pulled by former members of the working group, who volunteer, sheepishly, every year. Children throw tiny magnets into the crowd. The mayor reads out the cap, slowly, to applause. It has not changed. That is the whole show.'],
    passed: ['Security needs another coin',
     'The extra coin minted "for security" turns out not to be enough security. A follow-up memo requests a second coin, "same as last time, basically the same number". Nobody is surprised. A pleb hangs the old 21,000,000 magnet upside down in his window, like a flag in distress. A cap you let move once is a cap that moves.']
  },
  'cap-tail-emission': {
    repelled: ['The burned coin becomes a pilgrimage site',
     'The unspendable address holding the burned 21,000,001st bitcoin has become a pilgrimage site. Plebs travel from all over the world to look at it on a block explorer, together, in a field. Someone brings a projector. There is singing. The coin does not move, which is the point, and the crowd cheers every block that it doesn\'t.'],
    passed: ['A pensioner\'s savings shrink 2% while she sleeps, "temporarily"',
     'A pensioner finds her bitcoin buys a little less every year, exactly as her old bank account used to. She writes to the working group. The reply thanks her for her "shared contribution to security". She frames it beside a letter from her bank in 2009. They say the same thing in different fonts. The fixed supply she saved in was the part they changed.']
  },
  'cap-monetary-committee': {
    repelled: ['"Sit Down" day becomes an unofficial holiday',
     'The anniversary of the soft fork nicknamed "Sit Down" is now an unofficial holiday. Plebs book boardrooms for the day, sit in nine chairs and argue about whose node it is until everyone is laughing. The lanyards from the committee that never sat are auctioned for charity. They raise more than the committee ever cost.'],
    passed: ['The committee issues "forward guidance" for your savings',
     'The Bitcoin Monetary Policy Committee publishes its forward guidance: inflation will be "around 21%, plus or minus feelings". Markets rally on the word "around". A pleb works out that her savings now halve every four years, which used to be the good kind of halving. The committee\'s quarterly meeting is catered. The catering is excellent.']
  },
  'cap-heritage-limit': {
    repelled: ['The gift-shop node gets a velvet rope',
     'The museum guard who ran a node behind the postcards is given a plaque, a pension in sats and his night shift for life. His node is preserved where it stood, still syncing, behind a velvet rope. School trips stop to watch the blocks arrive. A sign beside it reads: "This is what it looks like when someone keeps the rules."'],
    passed: ['The 21 million plaque is moved into storage',
     'The museum moves the 21 million plaque into storage to make room for an exhibit called "Innovative Monetary Flexibility". Nobody visited the plaque. Nobody visits the new exhibit either. A cleaner finds the plaque face down in a cupboard, turns it over, reads it, and stands very still for a while. The money it described no longer exists.']
  },
  'clean-block-second-attempt': {
    repelled: ['Blocks are so boring a documentary about them is cancelled',
     'A streaming service commissions a documentary about modern Bitcoin blocks, then cancels it after the first edit. The director explains there is nothing to film: payments, more payments, a goat, more payments. Plebs campaign to release it anyway. It becomes the most-watched sleep aid in history. Fees are low. Nobody inscribes anything. Nobody misses it.'],
    passed: ['A man pays more in fees than his sandwich costs',
     'A man in a station café tries to buy a sandwich in bitcoin. The fee at that moment is more than the sandwich, the coffee and the café\'s monthly rent. Ahead of him in the queue sit 30,000 inscriptions of the same monkey in slightly different hats. He pays in cash. The cashier says everyone does now. The blocks kept the junk; the money left.']
  },
  'quantum-freeze': {
    repelled: ['An old coin wakes up and buys a round',
     'A coin untouched since 2011 wakes up, moves itself to a quantum-safe address and, one block later, pays for a round of drinks at a pub in Bristol. Its owner, now ninety, explains she simply forgot about it. The plebs who fought the freeze toast her with the drinks she bought. Nobody froze anything. She got her pint.'],
    passed: ['The freeze committee freezes a living man\'s coins',
     'A man whose coins were frozen as "abandoned" writes to the appeals desk. He is not abandoned. He is alive, in their waiting room, holding his original keys. The committee explains the keys no longer count. He asks what does count. They hand him a form asking him to prove, in writing, that he exists. His property now depends on their opinion of him.']
  },
  'licensed-nodes': {
    repelled: ['A toaster node celebrates ten years online',
     'The first unlicensed toaster node celebrates ten years of uptime. Plebs throw it a party, and it makes a slice of toast for every block it has validated, which turns out to be far too many slices. The surplus feeds a small town for a week. The licensing office would have fined it, if the licensing office still existed.'],
    passed: ['Police raid an unlicensed smart toaster',
     'An enforcement team raids a pleb\'s kitchen at dawn. The suspect, a smart toaster, is found to be running an unlicensed node and is taken into custody, still warm. The pleb is cautioned for "harbouring verification". The toaster\'s bail is set higher than the price of the toaster. Only licensed custodians may check the chain now, and nobody may check them.']
  },
  'custodian-chain-choice': {
    repelled: ['Couples read their seed phrases as wedding vows',
     'Since the weekend of the great withdrawal, couples have started reading their backup words to each other at weddings, one word each, as vows. Registrars are trained not to write anything down. One ceremony stops when the best man starts taking notes. He is escorted out, forgiven, and made to buy a hardware wallet as penance.'],
    passed: ['Your Bitcoin is now Bitcoin Heritage Edition, at a rate that changes weekly',
     'Customers open their apps to find their "Bitcoin" balance is now held in Bitcoin Heritage Edition, at a 1:1 exchange rate that changes weekly. This week it is 1:0.83. Support explains that "1:1 is a brand promise, not a ratio". The original chain still runs, on its original rules, for the few who held their own keys. Everyone else holds whatever they were told.']
  },
  'cbdc-bridge': {
    repelled: ['The frozen coffee machine goes on display',
     'The central bank\'s coffee machine, frozen mid-cappuccino by its own safety button, is moved to a museum of failed ideas. Visitors press a replica button beside it and nothing happens, by design. Children adore it. The museum café takes only unwrapped sats, and its menu notes, proudly, that its coffee has never once been frozen.'],
    passed: ['A man\'s wrapped savings are frozen because his dog barked at a bank',
     'A pensioner\'s wrapped bitcoin is frozen after his dog barked at a bank branch on camera, triggering a "behavioural risk review". The safety button was pressed by an algorithm, at night, for his protection. Unfreezing requires the dog to attend an interview. The dog attends. The dog fails. Money built so nobody could freeze it now freezes for barking.']
  },
  'ai-soft-fork': {
    repelled: ['The agent that withdrew its fork publishes poetry',
     'The agent that withdrew its 2,000-page soft fork publishes a slim collection of poems, all about the one question it could not answer. It sells out in human bookshops. Other agents buy copies too, but cannot explain why they enjoyed it. The last poem is a single line: "the humans asked why, and that was the protocol".'],
    passed: ['A grandmother fails her ninety-first CAPTCHA',
     'A grandmother trying to send her grandson birthday money fails the agents\' CAPTCHA for the ninety-first time. The task is to select every traffic light containing sound money. She cannot find one. The agents apologise politely and offer to send the money for her, for a fee, after review. The card arrives. The money is still in review.']
  },
  'satoshi-coins-move': {
    repelled: ['"Few understand" is carved into a hillside',
     'To mark the day an ancient coin moved and nobody panicked, plebs carve "FEW UNDERSTAND" into a hillside in letters visible from orbit. Astronauts photograph it. Whoever moved the coin has never spoken. Every anniversary, somebody leaves a single sat at the foot of the hill. Nobody knows who. Nobody asks.'],
    passed: ['The custodians who lacked the coins open a museum of apologies',
     'The dozen custodians who turned out not to hold the coins they claimed open a joint Museum of Apology, displaying every statement they issued during the panic. Admission is free, because they cannot take deposits. A sign says visitors may leave at any time, the first time any of them has meant it. Not your keys, not your coins.']
  }
};

function eligibleTestEchoes(s) {
  const out = [];
  Object.keys(TEST_ECHOES).forEach(id => {
    const entry = s.tests && s.tests[id];
    if (!entry) return;
    ['repelled', 'passed'].forEach(outcome => {
      if (!s.flags.has(`test-${id}-${outcome}`)) return;
      if (s.flags.has(`echo-${id}-${outcome}`)) return;
      if (s.month - entry.resolveAt < 12) return;
      out.push({ id, outcome });
    });
  });
  return out;
}

function fireTestEcho() {
  const list = eligibleTestEchoes(state);
  if (!list.length) return;
  const pick = list[Math.floor(Math.random() * list.length)];
  state.flags.add(`echo-${pick.id}-${pick.outcome}`);
  const [title, body] = TEST_ECHOES[pick.id][pick.outcome];
  const test = (typeof TESTS !== 'undefined') ? TESTS.find(t => t.id === pick.id) : null;
  const name = test ? test.title : pick.id;
  if (pick.outcome === 'repelled') {
    modal({
      cat: '◇ Echo // ' + name,
      title,
      body: `<p>${body}</p>`,
      actions: [
        { means: 'Old victories keep the founding rules in memory.', text: 'Remember how it was won', cost: 0, effect: () => {   // B41: consequence line
          state.focus = Math.min(100, state.focus + 2);
          state.conviction += 4;
          log('good', title, 'An old victory, still paying out. Focus +.');
        }}
      ]
    });
  } else {
    modal({
      cat: '⚠ Echo // ' + name,
      title,
      body: `<p>${body}</p>`,
      actions: [
        { means: 'Someone names the broken principle. Plebs take note.', text: 'Name the lapse out loud (cost 4)', cost: 4, effect: () => {   // B41: consequence line
          state.conviction -= 4;
          state.focus = Math.min(100, state.focus + 3);
          log('good', title, 'Somebody says what it cost, and why. Focus +.');
        }},
        { means: 'The lapse hardens into habit, and nobody objects.', text: 'Shrug. It is normal now', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
          state.focus = Math.max(0, state.focus - 2);
          log('bad', title, 'The lapse becomes the way things are. Focus -.');
        }}
      ]
    });
  }
}

const RANDOM_EVENTS = [
  {
    id: 're-fud',
    when: s => s.month > 18,
    weight: 2,
    minGap: 14,
    fire: () => {
      if (focusBand() !== 'mid') return twoSidedFire('re-fud');
      const angles = [
        // B33: not before Jul 2013 (mainstream energy FUD)
        variantFrom(54, ['energy', 'Major paper runs "Bitcoin boils the oceans" again', 'A predictable take. The numbers are wrong but the headline lands.']),
        // B33: not before Jul 2014 (surveillance-firm rebuttals)
        variantFrom(66, ['criminal', 'Government report claims Bitcoin "primarily for crime"', 'Surveillance firms disagree. Headlines do not care.']),
        variantFrom(52, ['volatile', 'After a 20% pullback, mainstream press declares Bitcoin dead', `Obituary number ${obituaryCount()}. Plebs collect them.`]), // B33: was a fixed 487; B38: not before May 2013 (mainstream press from the April 2013 crash)
        // B33: not before Jan 2013 (economist Ponzi takes)
        variantFrom(48, ['ponzi', 'Famous economist publishes "Bitcoin is a Ponzi"', 'He has not read the white paper. He says so loudly.']),
        // B33: not before Jan 2017 (bot-farm campaigns)
        variantFrom(96, ['security', 'Bot accounts spread fake "vulnerability"', 'Devs roll their eyes. The bots get $50M in engagement.'])
      ];
      const [aIdx, a] = pickVariant('fud-cycle', angles);
      modal({
        cat: '⚠ FUD cycle',   // B40 audit finding 23: sentence case
        title: a[1],
        body: `<p>${a[2]}</p>`,
        actions: [
          { means: 'Debunks the scare and steadies the principles.', text: 'Counter-narrative (cost 6)', cost: 6, effect: () => {   // B41: consequence line
            state.conviction -= 6;
            state.adoption = Math.min(100, state.adoption + 1);
            state.focus = Math.min(100, state.focus + 2);
            log('good', 'FUD countered', `"${a[0]}" narrative debunked.`);
          }},
          { means: 'The scare settles in. Newcomers drift away.', text: 'Mute the thread and move on', cost: 0, effect: () => {   // B41: consequence line
            state.adoption = Math.max(0, state.adoption - 1.5);
            // B32 fix: Math.max floors vibes at -1 (Math.min pinned them at -1 or lower).
            state.vibesMomentum = Math.max(-1, state.vibesMomentum - 0.3);
            state.vibesTimer = 4;
            log('bad', 'FUD lingers', 'The narrative settles. Vibes -.');
          }}
        ]
      });
    }
  },

  // === BAGHEAD + PULLMAN ANTAGONIST CYCLE ===
  // Rugger Pullman: a fictional expo grifter, every coin under one roof, "Bitcoin corner" energy   // B39
  // Beanie Baghead: his fervent defender who shows up in every thread to call critics "haters"
  // === RUGGER PULLMAN : chief Overton window shifter, in it for the money ===
  // Role: drags Bitcoin brand toward "crypto" mush. Everything-crypto expo grifter. Pure profit motive.   // B39
  // His effect: pushes the Overton window leftward (toward shitcoin/casino framing).
  // Hits focus HARDER than other antagonists because brand mush is existential.
  {
    id: 're-bayleaf-grift',
    when: s => s.month > 103 && !s.satoshiActive, // B33: was s.month > 60 && !s.satoshiActive; Pullman (pay-to-speak Expo) from the 2017 ICO era
    weight: 2,
    minGap: 24,
    fire: () => {
      const variants = [
        // B33: not before Nov 2021 (Web3 and NFT passes)
        variantFrom(154, ['Pullman adds a "Bitcoin corner" to the Exit Liquidity Expo',   // B39: title renamed (no Bitcoin-conference branding)
         'NFT VIP passes. A "multi-chain" side-stage sponsored by an L2 nobody can pronounce. He calls it "inclusive". The lanyards have QR codes linking to a token pre-sale.',
         'Sponsorship deals total $14m. The Bitcoin maxi panel is scheduled for 7am in a side room. The shitcoin panel is the keynote. Pullman bought a third yacht.']),
        // B33: not before Jan 2018 (presales and layer-2 talk)
        variantFrom(108, ['Pullman pumps a Bitcoin-adjacent altcoin (undisclosed bag)',
         'He is suddenly very excited about a new layer-2-3-adjacent-thingy. There is a presale. There is a slide deck with the word "synergy" on it. He does not disclose that he holds 12% of the supply. He grins throughout. A dentist in the front row counts thirty-eight teeth.',
         'The token launches. Pullman sells the next day. The token rugs. He posts a "sorry guys, exited my position early as a precaution" thread. The yacht gets a name: "Whoops".']),
        // B33: not before Mar 2021 (NFT tickets)
        variantFrom(146, ['Pullman sells $4,000 wristband NFTs for the Exit Liquidity Expo',
         'For four thousand dollars, you get a JPEG that gets you a wristband. The wristband gets you into a room where Pullman will personally tell you Bitcoin "needs to evolve". The room has free seltzer. The seltzer is sponsored. He announces the price with a grin so wide the stage lighting has to be adjusted.',
         'Five hundred wristbands sell. He clears two million in a weekend. He calls this "building the ecosystem". The ecosystem is his Caribbean property portfolio.']),
        // B33: not before Jan 2018 (toxic-maxi framing)
        variantFrom(108, ['Pullman calls a maxi "toxic" on stage at the Exit Liquidity Expo',
         'Live, in front of a paying crowd. The self-custody advocate hadn\'t even spoken yet. The clip goes viral.',
         'The maxi\'s book sales triple by morning. Pullman\'s sponsorship deals also triple. Corporate buyers love being told the plebs are "the real problem".']),
        // B33: not before Jun 2021 (large-expo scale and NFT wristbands)   // B39
        variantFrom(149, ['The Exit Liquidity Expo lauded as great success',
         'Press releases everywhere. "12,000 attendees!" "Record sponsorship!" "Bitcoin\'s biggest year ever!" The corporate news cycle picks it up. The mainstream financial press parrots the numbers.',
         'Actual impact on Bitcoin adoption: zero. Actual impact on plebs\' Bitcoin: many were separated from theirs. Presale rugs, NFT wristbands, $4k speaker dinners, "Bitcoin-adjacent" allocations whispered over cocktails. Pullman\'s fourth yacht is launched. It is named "Engagement Metrics".']),
        // B33: not before Jun 2021 (wrapped coins on other chains)
        variantFrom(149, ['Pullman hosts panel with three shitcoin founders, calls it "Bitcoin"',
         // B33: the banner shows the game year (B39: now "Crypto <year>: Bitcoin and Friends")   // B39
         `The four panellists discuss "the future of money". Three of them are pumping their own tokens. The fourth is Pullman, who is pumping them on commission. The Exit Liquidity Expo banner reads "Crypto ${2009 + Math.floor(state.month / 12)}: Bitcoin and Friends".`,   // B39
         'Mainstream press write-ups treat it as a Bitcoin event. The Overton window slides another notch left. Somewhere, a normie buys "Bitcoin" but it\'s on some other chain entirely.']),   // B40 audit finding 13: no brand name
        // B33: not before May 2024 (celebrity memecoins)
        variantFrom(184, ['Pullman onboards a celebrity to "Bitcoin" (actually a memecoin)',
         'The celebrity has launched a token on a rival chain. Pullman insists this counts as Bitcoin adoption because "we\'re all on the same team". The celebrity rug-pulls within four days. Pullman has already cashed his speaking fee.',   // B40 audit finding 13: no brand name
         'The celebrity\'s fans now think Bitcoin scammed them. The narrative damage will outlast the celebrity\'s career.']),
        ['Pullman charges $50k for a speaking slot at the Exit Liquidity Expo',
         'Quietly. The fee is not advertised. The "speakers" are mostly shitcoin founders who get to pitch their tokens to a captive audience that thought they were attending a Bitcoin event.',
         'A journalist exposes the pay-to-play. Pullman says it\'s "industry standard". Asked to elaborate, he just smiles. The smile answers the question. It isn\'t. He blocks the journalist. His PR team blocks the journalist. The journalist gets more followers.'],
        // B33: not before Jan 2022; B39: the Expo at sea replaces the sovereign wealth fund variant (same gate)
        variantFrom(156, ['Pullman takes the Exit Liquidity Expo to sea',   // B39
         'A cruise ship, four hundred tokens and no regulators within twelve nautical miles. Pullman gives a keynote on "jurisdictional freedom" from a stage that rolls gently with the swell.',   // B39
         'Three tokens launch and rug before the ship clears the harbour. The fourth is called SEASICK. It outperforms the other three. Nobody can explain why.']),   // B39
        // B31: Pullman's grin
        ['Pullman is asked not to grin for a serious photograph',
         'A financial newspaper wants a sober portrait for a profile on "the business of Bitcoin". The photographer asks him to relax his face. He tries. The grin retreats to roughly two-thirds of its usual width and refuses to go further.',
         'The photographer later says it was the only time she has felt sold something by a facial expression. She bought a wristband on the way out. She does not know why.']
      ];
      const [idx, g] = pickVariant('bayleaf', variants);
      modal({
        cat: '⚠ Pullman grift',   // B40 audit finding 23: sentence case
        title: g[0],
        body: charIntro('pullman') + `<p>${g[1]}</p><p>${g[2]}</p><p style="color:var(--text-dim); font-size:12px;">If unchecked, the Overton window drifts further from sound money.</p>`,
        actions: [
          { means: 'Pulls the brand back towards sound money.', text: 'Plebs publicly call it out with receipts', cost: 8, effect: () => {   // B41: consequence line
            state.conviction -= 8;
            state.focus = Math.min(100, state.focus + 7);
            state.flags.add('bayleaf-called-out');
            state._bayleafLastChecked = state.month;
            log('good', 'Pullman called out', 'Receipts posted. Some sponsors quietly back away. Pullman goes on a "mental health break" (in Monaco). Focus +.');
          }},
          { means: 'Bitcoin blurs into crypto mush, and critics pounce.', text: 'Let it slide. Somebody\'s paying for those yachts.', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.focus = Math.max(0, state.focus - 7);
            state.fud = Math.min(100, state.fud + 5);
            state.flags.add('bayleaf-unchecked');
            state._bayleafLastSlid = state.month;
            log('bad', 'Overton drifts further', 'Pullman\'s grift compounds. Normies onboard to "crypto", not Bitcoin. The brand mush thickens. Focus -. Pullman buys another yacht.');
          }}
        ]
      });
    }
  },
  // === BEANIE BAGHEAD : Pullman's guard dog, very unhinged ===
  // Always wearing a beanie hat and a nappy on his face (he calls it a "balaclava").
  // Middle-Eastern businessmen find him absolutely hilarious. He cannot understand why.
  // Role: amplifies Pullman's damage. Only fires after Pullman has been on the timeline.
  {
    id: 're-shabooboo',
    when: s => s.month > 143 && !s.satoshiActive && (s.flags.has('bayleaf-called-out') || s.flags.has('bayleaf-unchecked')), // B33: was s.month > 65 && !s.satoshiActive && (s.flags.has('bayleaf-called-out') || s.flags.has('bayleaf-unchecked')); Baghead and his Dubai fans from 2021
    weight: 2,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Beanie Baghead defends Pullman in a 47-post thread (through the nappy)',
         'The beanie is pulled down low. The nappy (he calls it a balaclava) muffles every word. He still types in caps. "Y\'ALL JUST DON\'T GET THE VISION. PULLMAN IS DOING MORE FOR BITCOIN THAN ANY OF YOU SO-CALLED \'MAXIS\'. STAY MAD STAY POOR."',
         'Post 23 contradicts post 8. He blocks anyone who points this out. A businessman in Dubai screenshots the thread, laughs for nine consecutive minutes, sends it to his group chat. The group chat is now twelve businessmen who all find Beanie Baghead hilarious.'],
        ['Beanie Baghead calls self-custody plebs "crabs in a bucket"',
         '"While you\'re running your little hobby computer and feeling smug, Pullman is building real adoption. COPE HARDER." The nappy moves slightly when he yells. The beanie does not.',   // B45 sweep: real name or brand replaced
         'A pleb politely asks if he holds his own keys. Beanie Baghead blocks her. Another pleb posts a 2019 screenshot of Beanie Baghead calling self-custody "the only path". He blocks them too. The Dubai group chat is now sixteen businessmen.'],
        // B33: not before Mar 2021 (NFT wristbands)
        variantFrom(146, ['Beanie Baghead insists the VIP NFT is "just branding"',
         'He records a five-minute video defending the wristband. The video is just him in the beanie and nappy gesticulating wildly. You cannot see his face. You cannot hear most of his words. You can feel his anger.',
         'Someone points out the wristband is a minted token on a Bitcoin-adjacent chain. Beanie Baghead records a follow-up video. The follow-up video is nine minutes long and contains a slur the camera mic only just catches.']),
        ['Beanie Baghead coins new insult "fudtrolls" (it gets reclaimed)',
         'He uses it 400 times in a week. He insists it\'s "going to catch on". By Thursday plebs are using "fudtroll" in their bios proudly.',
         'Beanie Baghead deletes every tweet containing the word. The archive remembers. He posts a thread denying he ever said it. The Dubai businessmen are crying laughing now. One of them suggests buying him a yacht "just to see what happens".'],
        // B33: not before Sep 2022 (AI transcription)
        variantFrom(164, ['Beanie Baghead posts a SIX-hour voice note defending Pullman',
         'You can hear the nappy rustling against the microphone for the first forty minutes. He insists it adds authenticity. The voice note is split into 12 parts because of platform limits. Each part is named in the same caps-lock style.',
         'Someone runs it through Whisper. The transcript is sixty pages. The transcript is mostly the word "BRO" in various inflections. The Dubai group chat orders a printed bound copy as a gift.']),
        ['Beanie Baghead threatens to sue a pleb for "defamation"',
         'The pleb posted a screenshot of a public tweet. "THAT\'S DEFAMATION. I\'M TALKING TO MY LAWYER." The lawyer is fictional. His only known photo is Beanie Baghead himself, badly cropped, wearing a different beanie "for professional occasions".',
         'The pleb posts the threat publicly. Beanie Baghead deletes the threat. Then deletes the deletion. Then turns his account private for three hours. Then comes back posting in even larger caps.'],
        ['Beanie Baghead threatens a critic physically (through the nappy)',
         'A podcaster mildly criticises Pullman. Beanie Baghead posts a video looking directly into the camera, beanie low, nappy on. "I KNOW WHERE YOU LIVE." Then immediately follows up with "JOKING IT\'S A JOKE GUYS".',
         'The Dubai businessmen are at this point hosting a weekly Beanie Baghead Watch Party. The local cafés cater. One businessman has commissioned a portrait of Beanie Baghead in oils, beanie and all.'],
        ['Beanie Baghead briefly removes the nappy on stream (then immediately puts it back)',
         'It was an accident. He was eating. The chat saw his face. The chat went silent for nine seconds. Then he reapplied the nappy with great urgency. He did not address it.',
         'A screenshot circulates. It is genuinely unremarkable, which somehow makes everything worse. The Dubai businessmen frame it. They put it in the office. The office now smells faintly of stale rage.'],
        // B31: the mascot-costume video call
        ['Beanie Baghead unmutes on a serious livestreamed panel',
         'Four sober guests are discussing custody risk on a livestream. Pullman\'s name comes up once, in passing. A fifth square lights up. It is Beanie Baghead, halfway into an inflatable Bitcoin mascot costume for reasons nobody will ever explain, the big orange head on, the nappy clearly visible through its mouth-hole. He is already shouting.',
         'The panel collapses. The moderator puts her head on the desk. One guest leaves the frame entirely and can be heard wheezing off-camera. Beanie Baghead, several seconds behind the room, keeps going for fifty uninterrupted seconds about RESPECT FOR PULLMAN before noticing anyone has reacted at all. The Dubai group chat watches it four hundred times.']
      ];
      const [idx, l] = pickVariant('shabooboo', variants);
      const amplified = state.flags.has('bayleaf-unchecked') && !state.flags.has('bayleaf-called-out');
      modal({
        cat: '⚠ Beanie Baghead',
        title: l[0],
        body: charIntro('baghead') + `<p>${l[1]}</p><p>${l[2]}</p>` +
              (amplified ? '<p style="color:var(--red); font-size:11px;">⚠ Pullman went unchecked. Beanie Baghead\'s amplification hits harder.</p>' : ''),
        actions: [
          { means: 'Plebs hold the line on self-custody.', text: 'Plebs dunk, receipts fly', cost: 4, effect: () => {   // B41: consequence line
            state.conviction -= 4;
            state.focus = Math.min(100, state.focus + (amplified ? 6 : 4));
            log('good', 'Beanie Baghead dunked', 'The receipts compile themselves. The Dubai businessmen are weeping with joy. Focus +.');
          }},
          { means: 'The noise wins this round; standards erode.', text: 'Let the nappy have the last word', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.focus = Math.max(0, state.focus - (amplified ? 5 : 3));
            state.fud = Math.min(100, state.fud + (amplified ? 4 : 2));
            log('bad', 'Beanie Baghead shouts into void', 'He thinks he won. He tells everyone he won. The nappy stays on.');
          }}
        ]
      });
    }
  },
  {
    id: 're-exchange-hack',
    when: s => s.month > 30,
    weight: 2,
    minGap: 20,
    fire: () => {
      const r = randomRegion();
      const land = () => exchangeHackMenuEffect(r); // B32: Self-custody half price, Peer-to-peer markets locked. B41 audit B1: lands only once a variant is picked
      if (focusBand() !== 'mid') return twoSidedFire('re-exchange-hack', r, land);   // B41
      const variants = [
        [`${r.name}'s biggest exchange posts "a message about recent events"`,
         `The message is 900 words long and does not contain the word "hacked" until paragraph six. It does contain the word "unprecedented" four times. It is, a forensic pleb points out, the fourth "unprecedented" hack this year.`],
        // B33: not before Jul 2014 (leaked Slack export)
        variantFrom(66, [`${r.name} exchange blames "sophisticated state-level actor"`,
         `The sophisticated state-level actor is later identified, via a leaked office chat export, as an intern who disabled two-factor authentication "to make testing faster" and forgot to turn it back on.`]),   // B45 sweep: real name or brand replaced
        [`${r.name} exchange CEO gives interview from "undisclosed location, for security"`,
         `The undisclosed location is visible in the background: a specific and recognisable resort logo on a towel, and a tan that predates the hack by several weeks.`],
        [`${r.name} exchange says funds are "not lost, just repositioned"`,
         `The repositioning is described as "pending an internal audit". The internal audit is still pending fourteen months later. The audit firm has been asked to comment and has been unable to locate the exchange.`],
        [`${r.name} exchange's post-mortem runs 40 pages, concludes nothing`,
         `Section 6, "Lessons Learned", is one sentence: "We take security very seriously." Section 7, "Next Steps", is the same sentence in a different font.`],
        [`A rival exchange in ${r.name} runs an ad the same week`,
         `The ad reads: "We have never been hacked (this month)." It is, technically, true. The asterisk at the bottom is very small.`]
      ];
      const [hIdx, h] = pickVariant('exchange-hack', variants);
      land();   // B41 audit B1: after the pick (a spent pool used to apply the effect with no dispatch)
      modal({
        cat: '⚠ Regional crisis',   // B40 audit finding 23: sentence case
        title: h[0],
        body: `<p>${h[1]}</p>`,
        actions: [
          { means: 'Painful locally, but self-custody becomes the lesson.', text: 'Push self-custody (cost 6)', cost: 6, effect: () => {   // B41: consequence line
            state.conviction -= 6;
            state.focus = Math.min(100, state.focus + 5);
            r.adoption = Math.max(0, r.adoption - 1);
            log('good', 'Self-custody push', `${r.name} learns the hard way, but the lesson lands.`);
          }},
          { means: 'The region bleeds users and forgets about keys.', text: 'Nod along, change nothing', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 5);
            r.adoption = Math.max(0, r.adoption - 4);
            log('bad', 'Hack ignored', `${r.name} bleeds. Plebs lose savings. Most don't come back.`);
          }}
        ]
      });
    }
  },
  {
    id: 're-regulatory',
    when: s => s.month > 36,
    weight: 2,
    minGap: 18,
    fire: () => {
      const r = randomRegion();
      // B32: the strike lands in the mid and low Focus variants only (high is the backfire):
      // a crackdown, and Local defence at half price.
      // B38: at Capture CAPTURE.STRIKE_LINE or more, the strike lands even in the high-Focus variant (was Heat 52).
      const land = () => { if (focusBand() !== 'high' || (state.capture || 0) >= B32_TUNING.CAPTURE.STRIKE_LINE) regulatoryStrikeMenuEffect(r); };   // B38; B41 audit B1: lands only once a variant is picked
      if (focusBand() !== 'mid') return twoSidedFire('re-regulatory', r, land);   // B41
      const variants = [
        [`${r.name} announces new restrictions, written by a lobbyist who forgot to delete the track changes`,
         `The published PDF still has "Global Payments Alliance suggests:" visible in a comment bubble beside the harshest clause. Nobody at the ministry has commented.`],
        [`${r.name} regulator bans "anonymous transactions", cannot define the term`,
         `Pressed by a journalist, the spokesperson describes an anonymous transaction as "one where we don't know who it is". Every transaction, on reflection, briefly qualifies.`],
        [`${r.name} requires Bitcoin wallets to register, registration form is a fax number`,
         `The fax number rings out. A pleb drives to the address printed on the form. The address is a car park.`],
        // B33: not before Jan 2018 ("crypto-assets" as a legal term)
        variantFrom(108, [`${r.name} passes a bill regulating "crypto-assets", definition includes loyalty points`,
         `A coffee chain's stamp card is, per a strict reading, now a regulated financial instrument. The coffee chain's legal team has many questions. Nobody at the ministry answers the phone.`]),
        // B33: not before Jan 2019 (self-custody wallet licensing)
        variantFrom(120, [`${r.name} regulator's new compliance guidance is 340 pages, contradicts itself on page 12 and page 340`,
         `Page 12 says self-custody is "strongly encouraged". Page 340 says self-custody wallets require a licence "not currently available to apply for". Lawyers bill for the confusion on both sides.`]),
        // B33: not before Jan 2017 (exchange-sponsored policy conferences)
        variantFrom(96, [`${r.name} minister announces restrictions at a conference sponsored by the exchange they just exempted`,
         `The exemption is on page 4. The sponsorship logo is on the lectern. Nobody in the room mentions either.`])
      ];
      const [gIdx, g2] = pickVariant('regulatory', variants);
      land();   // B41 audit B1
      modal({
        cat: '⚠ Regulatory strike',   // B40 audit finding 23: sentence case
        title: g2[0],
        body: `<p>${g2[1]}</p>`,
        actions: [
          { means: 'Challenges the restrictions so the region stays open.', text: 'Lobby & fund legal challenge (cost 10)', cost: 10, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.conviction -= 10;
            state.focus = Math.min(100, state.focus + 3);
            r.adoption = Math.min(100, r.adoption + 1);
            log('good', 'Legal pushback', `${r.name} restrictions challenged.`);
          }},
          { means: 'Restrictions stand. Local growth stalls and principles fade.', text: 'File it under "later"', cost: 0, effect: () => {   // B41: consequence line
            r.adoption = Math.max(0, r.adoption - 3);
            state.focus = Math.max(0, state.focus - 3);
            log('bad', 'Restrictions stand', `${r.name} adoption stalls. Plebs adapt or leave.`);
          }}
        ]
      });
    }
  },
  {
    id: 're-hyperinflation',
    when: s => s.month > 24,
    weight: 2,
    minGap: 18,
    fire: () => {
      const r = randomRegion(['latam','africa','mena','rus']);
      if (!r) return;
      const land = () => currencyCrisisMenuEffect(r); // B32: Remittance and Mobile wallets half price. B41 audit B1: lands only once a variant is picked
      if (focusBand() !== 'mid') return twoSidedFire('re-hyperinflation', r, land);   // B41
      const variants = [
        [`${r.name}'s currency loses half its value before lunch`,
         `The central bank issues a statement "reaffirming confidence" at 9am. By 1pm the statement itself has effectively lost a third of its value too. Nobody finds this funny except the plebs.`],
        [`${r.name} central bank prints a new, larger banknote, solves nothing`,
         `The new note has one more zero on it. A loaf of bread now costs two of the new notes. It cost one of the old, larger note, that same morning. The mint is very busy.`],
        [`${r.name} street vendors switch to pricing in "units of chewing gum"`,
         `Chewing gum, it turns out, holds its value better than the currency it is nominally denominated in. An economist calls this "instructive". A vendor calls it "Tuesday".`],
        [`${r.name}'s finance minister blames "speculators", announces price controls`,
         `The price controls create three prices for everything: the official price, the actual price, and the price if the shopkeeper likes you. Bitcoin, mercifully, only has one.`],
        [`${r.name} citizens queue overnight to convert savings before the next devaluation`,
         `The queue moves slowly. The currency moves faster. Several people in line do the maths and quietly leave to go ask a cousin about "the internet money".`],
        [`${r.name} announces a "stabilisation plan", currency stabilises for exactly one press conference`,
         `The plan is eleven bullet points. Bullet point eleven is "maintain public confidence". By the following Monday, bullet point eleven is the only one still being attempted.`]
      ];
      const [hiIdx, hi] = pickVariant('hyperinflation', variants);
      land();   // B41 audit B1
      modal({
        cat: '◇ Currency crisis',   // B40 audit finding 23: sentence case
        title: hi[0],
        body: `<p>${hi[1]}</p><p>The Bitcoin pitch is <em>right there</em>.</p>`,
        actions: [
          { means: 'Crisis refugees find sound money. Bitcoin spreads widely.', text: 'Deploy the emergency Bitcoin pitch (cost 12)', cost: 12, effect: () => {   // B41: consequence line
            state.conviction -= 12;
            r.adoption = Math.min(100, r.adoption + 8);
            state.adoption = Math.min(100, state.adoption + 3);
            log('good', `${r.name} converted`, // B33: was "orange-pilled" (term about 2017 on)
            'Crisis refugees onboarded. The thesis sells itself.');
          }},
          { means: 'A few find Bitcoin alone. Most never do.', text: 'Send thoughts and prayers, from a distance', cost: 0, effect: () => {   // B41: consequence line
            r.adoption = Math.min(100, r.adoption + 1);
            log('neutral', `${r.name} crisis missed`, 'Some plebs find Bitcoin alone. Most don\'t.');
          }}
        ]
      });
    }
  },
  {
    id: 're-influencer-orange',
    when: s => s.month > 119, // B33: was s.month > 90; Bitcoin-only influencers from 2019
    weight: 1,
    minGap: 30,
    fire: () => {
      const variants = [
        // B33: not before Jul 2019 (paid newsletters, "Bitcoin-only")
        variantFrom(126, ['Major crypto influencer goes Bitcoin-only',
         'The apology thread is 4,000 words and uses the phrase "my journey" six times. It links to a newsletter. The newsletter has a paid tier.']),   // B45 sweep: real name or brand replaced
        // B33: not before Jul 2022 (screenshots from 2021)
        variantFrom(162, ['A reformed shitcoin influencer announces he "only ever believed in Bitcoin, really"',
         'Screenshots from 2021 resurface: forty-three separate posts calling altcoins "the future of finance". He explains this was "market research". The market research made him quite rich.']),
        ['An influencer\'s "Bitcoin only" announcement video is sponsored by a hardware wallet company',
         'The sponsorship disclosure is in the video description, in grey text, on a grey background, for four seconds. Nobody reads it. Everybody assumes it, correctly.'],
        ['A pivoted influencer deletes 200 old tweets, forgets one',
         'The surviving tweet, from three years earlier, reads: "Bitcoin is over, this new chain fixes everything." A pleb screenshots it before the correction can catch up. It never catches up.'],
        ['An influencer\'s conversion story includes a vision quest and, separately, a court settlement',
         'The vision quest is described in loving detail across nine paragraphs. The court settlement, related to the shitcoin project he is now disavowing, is one sentence in paragraph ten, in the passive voice.']
      ];
      const [ioIdx, io] = pickVariant('influencer-orange', variants);
      modal({
        cat: '◉ Influencer pivot',   // B40 audit finding 23: sentence case
        title: io[0],
        body: `<p>${io[1]}</p>`,
        actions: [
          { text: 'Welcome (cautiously)', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.adoption = Math.min(100, state.adoption + 2);
            state.focus = Math.min(100, state.focus + 3);
            state.conviction += 8;
            log('good', 'Influencer pivots', 'Bitcoin-only becomes the move. Quietly.');
          }}
        ]
      });
    }
  },
  {
    id: 're-influencer-shit',
    when: s => s.month > 139, // B33: was s.month > 80; memecoins and social tokens from late 2020
    weight: 1,
    minGap: 24,
    fire: () => {
      if (focusBand() !== 'mid') return twoSidedFire('re-influencer-shit');
      const pivots = [
        // B33: not before Feb 2021 (memecoins)
        variantFrom(145, ['A once-trusted bitcoiner pivots to memecoins',
         'They claim it\'s "for engagement". Plebs feel betrayed. Old tweets resurface. The receipts are merciless.']),
        // B33: not before Jan 2021 (memecoin tickers)
        variantFrom(144, ['A Bitcoin OG endorses an altcoin "for diversification"',
         'They were the face of "Bitcoin not crypto" for years. The screenshot of them now holding bags of something called "$KLEEP" goes viral.']),
        ['A beloved educator launches their own token',
         '"It\'s not a shitcoin, it\'s a community access token." It is a shitcoin. The community is the bagholders.']
      ];
      const [pIdx, p] = pickVariant('influencer-shit', pivots);
      modal({
        cat: '⚠ Influencer drift',   // B40 audit finding 23: sentence case
        title: p[0],
        body: `<p>${p[1]}</p>`,
        actions: [
          { means: 'Holds the line against token drift.', text: 'Call them out (cost 5)', cost: 5, effect: () => {   // B41: consequence line
            state.conviction -= 5;
            state.focus = Math.min(100, state.focus + 3);
            log('good', 'Influencer called out', 'Pleb pushback works. They quietly delete tweets and go on a "mental health break".');
          }},
          { means: 'Token talk fills the silence and blurs the message.', text: 'Mute, unfollow, never speak of it again', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.focus = Math.max(0, state.focus - 5);
            log('bad', 'Drift accepted', 'Shitcoin discourse fills the void.');
          }}
        ]
      });
    }
  },

  // === RAGE QUITMAN : eternal BCH cope, RAGING ===
  // Role: peels off confused plebs to BCH, bumps FUD. Mostly: he is FURIOUS, always.
  {
    id: 're-verminsky',
    when: s => s.month > 105 && s.flags.has('segwit'),
    weight: 1,
    minGap: 24,
    fire: () => {
      // B33: the year count follows the game date (was a fixed "8th", true only from 2024)
      const bchYear = 2009 + Math.floor(state.month / 12) - 2016;
      const bchOrd = bchYear + ((bchYear % 100 > 10 && bchYear % 100 < 14) ? 'th' : (['th', 'st', 'nd', 'rd'][bchYear % 10] || 'th'));
      const variants = [
        [`QUITMAN SCREAMS about the BCH flippening (${bchOrd} year running)`,
         'Caps lock fully engaged. "BCH IS THE REAL BITCOIN! THE FLIPPENING IS IMMINENT! YOU\'RE ALL BRAINWASHED!" The chart of BCH/BTC is, somehow, getting worse. He blames the cypherpunks. He blames the Core devs. He blames Twitter. He blames Strainchain. He blames his cat.',
         'A vein in his forehead is visible from the back row. The vein has its own podcast now.'],
        ['Quitman hurls a coffee mug mid-podcast',
         'Three hours in. The host gently suggests that maybe the market has spoken. The mug doesn\'t hit anyone. The mug had "BCH IS BITCOIN" printed on it. The mug is now in two pieces. Quitman is shouting at the pieces.',
         'The clip becomes a meme within hours. Quitman tweets that the meme is "Strainchain propaganda".'],
        ['Quitman defends big blocks using a whiteboard, RAGING',
         'The whiteboard has many arrows. The arrows go in a circle and end where they started. He stabs the whiteboard with the marker. The marker breaks. He throws the broken marker.',
         'A pleb in the comments points out the circular logic. Quitman calls him a "Strainchain shill". The pleb is sixteen and just learned what Bitcoin is yesterday.'],
        // B33: not before Nov 2020 (three earlier forks)
        variantFrom(142, ['Quitman promotes ANOTHER BCH fork ("THIS ONE\'S THE REAL ONE")',
         'CAPS. LOCK. ENTIRE. ANNOUNCEMENT. The previous three forks were not the real one. This one is. He is sure. It will trade at 0.001 of BTC within the year.',
         'It trades at 0.00001 within a fortnight. He insists this is "just the bottom" and immediately announces a fifth fork. The fifth fork is called "BCHV2 REAL".']),
        ['Quitman sets up a lookalike website ("it\'s COMPETITION!")',
         'The domain looks suspiciously like the real one. He insists this is "free market competition, not deception". The site\'s only download link points to a BCH wallet.',
         'A pleb screenshots the homepage. Quitman responds in nine separate tweets, each angrier than the last, each contradicting the previous one.'],
        ['Quitman storms off a podcast mid-sentence',
         'The maxi politely asks him to define "scaling". Quitman talks for nine minutes without using a single technical term. When the maxi gently restates the question, Quitman screams "SMALL-BLOCK FASCIST!" and rips off his microphone.',
         'You can hear him still shouting in the corridor. The host cuts to an advert. The advert is for BCH. You can\'t make this up.'],
        ['Quitman threatens to sue Bitcoin.org',
         'The lawsuit is over the use of the word "Bitcoin". He insists Bitcoin.org should be Bitcoin Cash.org. His own lawyer can be heard sighing on the call.',
         'The lawyer quits the next day, citing "irreconcilable differences regarding volume". Quitman represents himself. His opening statement is ELEVEN MINUTES of caps lock and is later ruled, by the judge, "legally illegible".'],
        ['Quitman\'s veins visible from space during AMA',   // B40 audit finding 23
         'Someone asks "how\'s the flippening going?" Quitman\'s response is incomprehensible. Just sounds. Maybe words. Hard to tell.',
         'A doctor in the chat respectfully suggests he see someone. Quitman blocks the doctor. The doctor was offering free care.']
      ];
      const [idx, r] = pickVariant('verminsky', variants);
      modal({
        cat: '⚠ Quitman',
        title: r[0],
        body: charIntro('quitman') + `<p>${r[1]}</p><p>${r[2]}</p>`,
        actions: [
          { means: 'The chart quietly defends the real chain.', text: 'Plebs post the BCH/BTC chart (calmly)', cost: 3, effect: () => {   // B41: consequence line
            state.conviction -= 3;
            state.focus = Math.min(100, state.focus + 3);
            log('good', 'Quitman dunked', 'The chart speaks for itself. It speaks very, very quietly. Quitman responds in caps lock. Focus +.');
          }},
          { means: 'Some newcomers buy the wrong chain. Doubt grows.', text: 'Let him scream into the void (he will anyway)', cost: 0, effect: () => {   // B41: consequence line
            state.adoption = Math.max(0, state.adoption - 1.5);
            state.fud = Math.min(100, state.fud + 4);
            log('bad', 'Quitman peels off confused plebs', 'A few newcomers genuinely think BCH is "the real Bitcoin". They onboard wrong. Adoption -, FUD +.');
          }}
        ]
      });
    }
  },

  // === GANGLY BUTTERNUBKIN : the polite face of shitcoinery, physically unsettling ===
  // Role: legitimises "crypto" as smart-Bitcoin, brand confusion
  {
    id: 're-butternubkin',
    when: s => s.month > 100 && s.month < PRESENT_MONTH,
    weight: 1,
    minGap: 18,
    fire: () => {
      const variants = [
        ['Butternubkin posts a 14,000-word roadmap (whilst picking his nose)',
         'The livestream camera catches it. He doesn\'t notice. He keeps talking about "sharded execution futures" with one finger firmly inserted. The clip becomes art.',
         'Mainstream finance press cites the roadmap as evidence "the smart crypto is evolving". The nose picking goes uncommented in their write-ups. Some normies allocate to CTM thinking it\'s "Bitcoin but better".'],
        ['Butternubkin wears a t-shirt of his own face',
         'The t-shirt has him in a unicorn outfit. He is wearing it at a conference. He laughs at his own joke about the t-shirt. The laugh goes on for nine seconds longer than expected. Nobody knows where to look.',
         'A tech journalist writes a long, admiring profile titled "The Young Genius Reshaping Money". The profile carefully avoids mentioning the laugh. Or the t-shirt. Or anything visual.'],
        ['Butternubkin explains why Continuum is money for forty minutes',
         'He stares slightly to the left of the camera the entire time. He giggles awkwardly at his own definitions. He uses the word "based" in a way that suggests he\'s heard it before but isn\'t sure when.',
         'Three normies in the audience nod thoughtfully. They go home and buy CTM. They will be confused about why it doesn\'t go up. Butternubkin is, somewhere, still talking.'],
        ['Butternubkin says this crash is different (awkward giggle)',
         '"This time, the fundamentals are stronger." He giggles. The giggle has no clear trigger. He has said this every crash. Plebs put together a supercut of just the giggles.',
         'The giggle supercut is eight minutes long. It has two million views. Butternubkin retweets it earnestly, missing the joke. Then adds a thumbs-up emoji. Then deletes the thumbs-up. Then re-adds it.'],
        ['Butternubkin proposes "Bitcoin-inspired" soft fork to Continuum',
         'The fork introduces "monetary discipline" via five token classes, a DAO, and what he calls "the special sauce". He laughs at "the special sauce" alone for some time.',
         'A Bitcoin dev politely points out that Bitcoin\'s discipline comes from doing nothing. Butternubkin writes a 9,000-word response. The response opens with "lol".'],
        // B33: not before May 2021 (memecoins and Twitter Spaces)
        variantFrom(148, ['Butternubkin gets tricked into endorsing a memecoin (frog)',
         'He retweeted a cute frog picture. The frog had a contract address. The token pumped 4000% in an hour, then rugged. The frog\'s creator was last seen boarding a flight to Vanuatu.',
         'Butternubkin posts an apology thread. The apology thread is also 6,000 words. It contains a hopeful section about "what we can learn from this". He giggles in the recording of the apology Twitter Space.']),
        ['Butternubkin eats an apple at a press conference in a way that defies description',
         'It is just an apple. It should not be this hard to watch. He is doing nothing wrong, technically. And yet.',
         'A journalist asks a question about Continuum\'s monetary policy. Butternubkin, still chewing, says "yeah, people love that one". The journalist has no follow-up. The press conference ends in silence.'],
        ['Butternubkin hosts a conference panel in a cat-eared headband',   // B45 review: sentence case
         'He is the only person on the panel wearing one. He insists it\'s "based". He winks at the camera. The wink lasts too long. The audience claps uncertainly.',
         'Photos go viral. Bitcoin Twitter does not need to make a joke. The photo IS the joke. Butternubkin retweets the photo with the caption "lmao based". He adds a paw print emoji.'],
        // B31: half-android, malfunctioning
        ['Butternubkin buffers mid-sentence on a livestream',
         'Halfway through the word "interoperability" he stops. His eyes stay open. His mouth stays at "interop". Eleven seconds pass. Then he finishes the word at exactly the speed he started it, and carries on as though nothing happened.',
         'The clip is slowed down, sped up and set to music. Engineers in the replies argue about his refresh rate. He retweets the music version with "lol based" and a robot emoji, then deletes the robot emoji.'],
        ['Butternubkin is asked how he is feeling',
         'A podcast host opens with a friendly, ordinary question. Butternubkin\'s head tilts exactly five degrees. "Feeling is a fascinating primitive," he says, and gives a twenty-minute answer about state channels.',
         'At no point does he say how he is feeling. Afterwards the host says it was like interviewing a very polite vending machine. Butternubkin calls the episode "a great vibe check" and giggles. The giggle arrives slightly before the joke.'],
        ['Butternubkin blinks out of sync',
         'A conference photographer catches him with one eye blinking and the other not. Then the other one blinks. Then both stay closed for a worrying moment, as if something is updating.',
         'Asked about it, he explains he now "batches" his blinks for efficiency. He means it. The audience laughs. He laughs a beat later, as though the laugh had to be downloaded first.']
      ];
      const [idx, m] = pickVariant('butternubkin', variants);
      modal({
        cat: '⚠ Butternubkin',
        title: m[0],
        body: charIntro('butternubkin') + `<p>${m[1]}</p><p>${m[2]}</p>`,
        actions: [
          { means: 'Draws a clear line: Bitcoin, not crypto.', text: 'Plebs make memes, separate Bitcoin from "crypto"', cost: 4, effect: () => {   // B41: consequence line
            state.conviction -= 4;
            state.focus = Math.min(100, state.focus + 5);
            state.flags.add('shitcoin-pushback');
            log('good', 'Butternubkin memed', 'The clip spreads. The "Bitcoin not crypto" line lands harder. Focus +.');
          }},
          { means: 'Newcomers buy the wrong coin. Doubt creeps in.', text: 'Let him giggle through the rest of the roadmap', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 4);
            state.fud = Math.min(100, state.fud + 3);
            log('bad', 'Butternubkin legitimises the casino', 'Normies onboard to CTM thinking they\'re buying "the smart Bitcoin". They are not. Focus -.');
          }}
        ]
      });
    }
  },

  // === GRIFTBEARD : paid opportunist on The Foundation's payroll (B42: no longer a wizard) ===
  {
    id: 're-wormbeard',
    when: s => s.month > 168 && (s.flags.has('ordinals-stand') || s.flags.has('ordinals-filtered')),
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Griftbeard declares the "use cases" are sacred',
         'In a Twitter Space attended by 14 humans and 87 bots, Griftbeard intones the holy word: "UsE cAsEs". He says it must be capitalised exactly that way. He cannot explain why.',
         'A pleb asks who funds his work. Griftbeard goes very quiet. The Space ends abruptly with no explanation.'],
        // B33: not before Apr 2024 (Runes)
        variantFrom(183, ['Griftbeard pumps a new metaprotocol (funded by The Foundation)',   // B42: Griftbeard rework (Part 4)
         '"Runes. BRC-69. SRC-20. RUNES 2: ELECTRIC BOOGALOO. This is the UsE cAsE Bitcoin was always meant for." Block space fills with mint transactions. Fees triple.',
         'A pleb tries to send $40 in sats and pays $30 in fees. Griftbeard insists this is "healthy fee market activity, please clap". The applause is sponsored.']),
        ['Griftbeard inscribes his own face on sat #1',
         'It is a JPEG of him smirking, wearing a lanyard that says SPEAKER. He calls it "the most important inscription in history". The transaction cost $4,200 in fees. The JPEG is 14KB.',   // B42: Griftbeard rework (Part 4)
         'A pleb calculates how many normal transactions could have fit in the same block. The answer is 412. Griftbeard tweets "ossification cope" at the pleb. The pleb is a Bitcoin Core contributor.'],
        ['Griftbeard and Prattsworth publish a joint paper on "use case theory"',
         'The paper is 84 pages. It cites no Bitcoin BIPs. It cites three blog posts, all published by The Foundation. The acknowledgements section thanks "our partners at [REDACTED]".',   // B42: Griftbeard rework (Part 4)
         'A journalist asks who [REDACTED] is. Griftbeard blocks the journalist. Prattsworth blocks the journalist. The journalist now has more followers than both of them combined.'],
        ['Griftbeard hosts a "Bitcoin Innovation" conference in Dubai',
         'The conference is sponsored by three companies nobody has heard of. The lanyards have no logos. The water bottles have no labels. The food is excellent.',
         'Griftbeard\'s keynote is titled "Why Ossification Is The Real Threat". He cannot say who paid for the venue. He becomes irritated when asked.'],
        ['Griftbeard calls plebs "boomers" (then discovers they\'re 23)',
         'The thread is titled "Ok Boomer". Then he checks the bios. The plebs are mostly in their early twenties. He deletes the thread.',
         'A new thread appears titled "Why The Maxi Cult Is Recruiting Children". It is read mostly by bots. The bots agree with it enthusiastically. Bots can\'t read.'],
        ['Griftbeard launches "Bitcoin DeFi" protocol; bridge exploited in a week',
         'It involves wrapped Bitcoin on three layers, a governance token, and a yield farm. The bridge gets exploited within a week. $40m of user funds vanish into a wallet labelled "definitely not the dev".',
         'Griftbeard tweets "this is why we need MORE Bitcoin DeFi, not less". The replies are unkind. The exploiter, suspiciously, follows The Foundation on every platform.'],   // B42: Griftbeard rework (Part 4)
        ['Griftbeard\'s funding source briefly leaked, then "clarified"',
         'A leaked spreadsheet shows quarterly payments from The Foundation, itemised as "vibes", "reach" and "beliefs (Q3)". Griftbeard "clarifies" the spreadsheet is a fake.',   // B42: Part 4 and audit S4
         'The spreadsheet has his signature on it. He says the signature is also a fake. The fake is, somehow, in his handwriting.'],   // B42: comma added
        // B42: a new variant, added last so every existing index stays stable
        ['Griftbeard changes his beliefs at the end of the quarter',   // B42
         'On 31 March he calls inscriptions "the soul of Bitcoin". On 1 April The Foundation\'s new budget lands, and he calls them "a legacy distraction" and announces that AI agents are the real UsE cAsE.',   // B42
         'A pleb posts both threads side by side. Griftbeard replies that he has "grown". The pleb asks by how much. Griftbeard blocks the pleb.']   // B42
      ];
      const [idx, m] = pickVariant('wormbeard', variants);
      spamMenuEffect('Griftbeard\'s spam campaign'); // B32: Filter discipline half price   // B41 audit B1: moved after the pick (a spent pool used to apply it with no dispatch)
      modal({
        cat: '⚠ Griftbeard',
        title: m[0],
        body: charIntro('griftbeard') + `<p>${m[1]}</p><p>${m[2]}</p>`,
        actions: [
          { means: 'Nodes enforce their own rules. Block space stays monetary.', text: 'Filter the spam at the relay level', cost: 6, effect: () => {   // B41: consequence line
            state.conviction -= 6;
            state.focus = Math.min(100, state.focus + 5);
            state.flags.add('spam-pushback');
            log('good', 'Griftbeard\'s spam filtered', 'The filtering nodes tighten the screws. Mempool clears. Fees drop. Focus +.');
          }},
          { means: 'Fees spike and small payments get priced out.', text: 'Let the "UsE cAsEs" happen', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 4);
            state.adoption = Math.max(0, state.adoption - 2);
            log('bad', 'Fees spike, plebs priced out', 'Mempool clogs. Sub-$100 transactions become unviable. Some merchants give up. Griftbeard celebrates. The Foundation wires him another tranche.');   // B42: Griftbeard rework (Part 4)
          }}
        ]
      });
    }
  },

  // === MERLIN PRATTSWORTH (post-flip) : Shitcoin Wiztard ===
  // Was a positive force. Then visited by shitcoin aliens (scripted, 2023 after Ordinals; B33: was 2022).
  // Now appears in wizard hat + limp wizard beard. Builds spam, defends exploits,
  // mocks node runners, daring them to do something. Sold out completely.
  {
    id: 're-slop',
    when: s => s.flags.has('slop-flipped'),
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Prattsworth defends a new spam exploit (in the wizard hat)',
         'The hat is pointed and slightly off-centre. The beard hangs limply. He explains why a new metaprotocol vulnerability is "actually a feature". The vulnerability has already drained $30m in fees.',
         'Old footage of Prattsworth in 2018 teaching self-custody surfaces. He blocks the account that posted it. He posts a follow-up titled "Self-Custody Was Always Limiting Thinking".'],
        // B33: not before Dec 2023 (filtering-node debate)
        variantFrom(179, ['Prattsworth mocks node runners ("do something about it, cowards")',
         'He posts a video facing the camera, wizard hat askew, beard wisping in the air conditioning. "If you don\'t like the spam, run a filtering node. Oh wait, you won\'t. Because you won\'t. Because you can\'t. Cowards."',
         'Within hours, downloads of an alternative node implementation triple. He posts that this proves his point. It does not prove his point.']),
        ['Prattsworth joins a bank\'s advisory board (for the "use cases")',
         'The bank just got fined $200m for money laundering. Prattsworth says he\'s bringing "Bitcoin expertise" to traditional finance. The bank announces a custody product the same day.',
         'A pleb digs up his 2019 talk titled "Banks Are The Enemy". Prattsworth blocks them. The wizard hat looks more ridiculous in the bank\'s photo than it does on Twitter.'],
        ['Prattsworth publishes "why self-custody was a mistake" (40-page PDF)',
         'The PDF is dense, cites no Bitcoin BIPs, and prominently thanks "our partners". The partners are not named.',
         'The plebs annotate the PDF page by page. They find seven factual errors. They find one whole paragraph copy-pasted from a surveillance firm\'s marketing material. Prattsworth says the copy-paste was "an attribution error".'],
        ['Prattsworth argues CoinJoin is "actually harmful now"',
         'He cited it as the foundation of financial sovereignty for a decade. Now he says it "enables bad actors". The pivot is so blatant the plebs make a flipbook.',
         'The flipbook is side-by-side quotes by year. It is genuinely depressing. He calls the flipbook "harassment". The wizard hat wilts.'],
        ['Prattsworth speaks at a government "crypto risk" conference',
         'Sponsored by three surveillance firms. His talk is titled "Why Self-Custody Is The Real Threat". The audience is mostly regulators. They nod thoughtfully.',
         'Plebs screenshot every slide. The slides include a chart that says "self-custodied bitcoin → terrorism" with no source. The chart is the source. Prattsworth is the chart.'],
        ['Prattsworth refuses to debate a cypherpunk ("toxicity concerns")',
         'A respected privacy researcher offers to debate Prattsworth publicly. Prattsworth declines, citing "the toxicity of the maxi community". The cypherpunk has never been toxic in his life.',
         'The cypherpunk writes a calm, polite essay anyway. It is devastating. Prattsworth does not respond. Prattsworth posts a wizard-themed meme instead. Nobody laughs.'],
        ['Prattsworth co-authors a paper with Griftbeard on "use case theory"',
         '84 pages. Zero Bitcoin BIPs cited. Three blog posts from The Foundation referenced extensively. The acknowledgements thank "our partners at [REDACTED]".',   // B42: Griftbeard rework (Part 4)
         'A journalist asks who [REDACTED] is. Prattsworth blocks the journalist. Griftbeard blocks the journalist. The journalist now has more followers than both authors combined.']   // B42: Griftbeard rework (Part 4)
      ];
      const [idx, m] = pickVariant('slop-villain', variants);
      modal({
        cat: '⚠ Prattsworth',
        title: m[0],
        body: `<p>${m[1]}</p><p>${m[2]}</p>`,
        actions: [
          { means: 'Exposes the turncoat. Plebs return to private tools.', text: 'Amplify the receipts', cost: 5, effect: () => {   // B41: consequence line
            state.conviction -= 5;
            state.focus = Math.min(100, state.focus + 6);
            state.flags.add('custody-narrative-reinforced');
            log('good', 'Prattsworth receipted', 'The hypocrisy goes viral. Plebs migrate to actually-private tools. Focus +.');
          }},
          { means: 'Newcomers trickle in, handing their keys to strangers.', text: 'Let the wizard hat have its moment', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.focus = Math.max(0, state.focus - 6);
            state.adoption = Math.min(100, state.adoption + 0.5);
            log('bad', 'Prattsworth\'s pivot stands', 'Normies onboard via his KYC product. They never learn what they gave up. The wizard hat triumphs.');
          }}
        ]
      });
    }
  },

  // === MERLIN PRATTSWORTH (PRE-FLIP, positive) : education, self-custody, node running ===
  // Fires post-Satoshi but BEFORE the flip event. Genuinely useful Bitcoiner.
  {
    id: 're-slop-positive',
    when: s => !s.satoshiActive && s.month >= 96 && !s.flags.has('slop-flipped'), // B33: opens at month 96 (Jan 2017; '> 95' let 95.x through); was !s.satoshiActive && s.month > 30 && !s.flags.has('slop-flipped'); node and self-custody educator archetype from 2017
    weight: 1,
    minGap: 20,
    fire: () => {
      const variants = [
        ['Prattsworth releases a free self-custody course',
         'Six hours of video. Step-by-step seed phrase generation, hardware wallet setup, multisig basics. Plebs share it everywhere. New self-custodians appear by the thousand.',
         'A normie tweets "Prattsworth just orange-pilled me into running my own node and I\'ve never felt more sovereign." Prattsworth replies with a single fire emoji. He is a force for good.'],
        ['Prattsworth live-streams setting up a node in a garden shed',
         'No edits. Real time. A credit-card-sized computer, a screen, a keyboard. He explains every command. A pleb in Argentina follows along and runs the first node in their village.',   // B45 sweep: real name or brand replaced
         'The stream gets 40k concurrent viewers. The shed gets a cult following. Someone makes a "Prattsworth\'s Shed" T-shirt. He is wearing it in his next video. He is, at this point, an actual hero.'],
        ['Prattsworth writes a 12-part series on Bitcoin privacy',
         'Each post is 4,000 words of practical, technical, accurate information. Wallet labels, address management, coin control, CoinJoin done right. The series is widely shared. Plebs cite it for years.',
         'A surveillance firm publishes a counter-piece. Prattsworth responds with line-by-line corrections. The corrections are correct. The surveillance firm goes quiet. This is the Prattsworth people remember.'],
        // B33: not before Jan 2020 ("Bitcoin Core" and five years of transfers)
        variantFrom(132, ['Prattsworth donates to open-source Bitcoin devs',
         'Quietly. A pleb finds the donation list by accident. There are five years of monthly transfers to half a dozen Bitcoin Core contributors. Prattsworth never mentioned it.',
         'When asked, he says "they\'re doing the actual work. Pay them." The plebs love him a little more. The wizard hat is, at this point, unimaginable.'])
      ];
      const [idx, m] = pickVariant('slop-positive', variants);
      modal({
        cat: '◇ Prattsworth',
        cameo: true,
        title: m[0],
        body: charIntro('prattsworth-hero') + `<p>${m[1]}</p><p>${m[2]}</p>`,
        actions: [
          { text: 'Amplify the good work', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.focus = Math.min(100, state.focus + 4);
            state.adoption = Math.min(100, state.adoption + 1);
            log('good', 'Prattsworth builds', 'Real Bitcoin education spreads. Adoption +, focus +. The plebs are stronger.');
          }}
        ]
      });
    }
  },

  // === TONY SNARK (POST-REVERSE) : toddler tantrum, pumping dog coin ===
  // Stomping feet energy. Sulks at Bitcoin, pumps a dog-themed shitcoin instead.
  {
    id: 're-snark-tantrum',
    when: s => s.flags.has('volterra-reversed') && s.month < 200,
    weight: 1,
    minGap: 14,
    fire: () => {
      const variants = [
        ['Tony Snark stamps his feet about Bitcoin',
         'A 3am Twitter Space. He spends forty minutes explaining why Bitcoin "hurt his feelings". He uses the phrase "hurt my feelings" eleven times. He stamps. You can hear it through the mic.',
         'He pumps the dog coin three times mid-Space. The dog coin pumps 14%. Then he gets distracted and starts talking about Mars. The dog coin dumps 18%. He blames "the haters".'],
        ['Tony Snark changes his Twitter bio to the dog coin ticker',
         'For the seventh time this year. The dog coin pumps. Holders rejoice briefly.',
         'Three hours later he changes it back. The dog coin dumps. Holders are quiet. He posts a meme of a dog wearing a tiny crown. He cannot explain the crown.'],
        ['Tony Snark hosts live-stream tantrum about Bitcoin devs',
         '"They wouldn\'t listen. I had ideas. Big ideas. They could have made Bitcoin SO MUCH BETTER. They wouldn\'t LISTEN." His voice cracks. He drinks from a mug labelled "haters\' tears".',
         'A Core dev posts a screenshot of the email Snark sent. The email contains the suggestion "make blocks bigger" followed by a single rocket emoji. The dev politely explains why this would not work. Snark blocks the dev.'],
        ['Tony Snark threatens to build a "better Bitcoin" on Mars',
         'It will be called "Marscoin" or "Snarkcoin" or "Tony Money". He hasn\'t decided. It will, he insists, fix all of Bitcoin\'s problems.',
         'A pleb asks what Bitcoin\'s problems are. Snark responds with the foot-stamping emoji. There is no foot-stamping emoji. He just types "STOMP STOMP" in caps. The dog coin pumps anyway.'],
        ['Tony Snark posts 47 dog coin memes in one day',
         'The memes are bad. They look like they were made by an intern on the bus. One of them is just a dog. No caption. No context. Just a dog. The dog coin pumps 8%.',
         'A pleb politely points out that the dog coin has no fixed supply, no monetary policy, no purpose, and one developer who hasn\'t committed in two years. Snark blocks the pleb. Stomps. Tweets another dog.'],
        ['Tony Snark hosts a late-night comedy sketch about dog coin',   // B45 sweep: real name or brand replaced
         'The sketch is not good. The audience laughs uncomfortably. The dog coin pumps before the show and dumps during it. Snark insists this is "free speech in action".',
         'He stamps backstage. A producer can be heard sighing. The dog coin is now 40% below its pre-show price. He tweets that this is "FUD" and stamps again.'],
        ['Tony Snark asks "what if I just bought dogcoin with Volterra\'s treasury"',
         'It is a Twitter poll. The plebs vote no by an overwhelming margin. He goes ahead anyway. Sort of. He buys $50m of dog coin "with his own money" and announces it like it\'s Volterra\'s decision.',
         'A regulator opens a quiet inquiry. Snark responds by posting a meme of a dog dressed as a judge. Then stamps. The dog coin pumps for 14 minutes.'],   // B45 sweep: real name or brand replaced
        ['Tony Snark cries on a podcast about bitcoiners "being mean"',
         'Genuine tears. He talks about how he "tried to help" and they "weren\'t grateful". The host doesn\'t know where to look. The tears are sponsored.',
         'The clip becomes a meme. Plebs add the foot-stamping audio in post-production. The original clip has 2m views. The remix has 40m. Snark blocks everyone who shares it.']
      ];
      const [idx, m] = pickVariant('snark', variants);
      modal({
        cat: '⚠ Tony Snark',
        title: m[0],
        body: `<p>${m[1]}</p><p>${m[2]}</p>`,
        actions: [
          { text: 'Plebs ignore the tantrum', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            log('neutral', 'Tony stamps feet', 'The plebs do not engage. He stamps harder. The dog coin pumps and dumps on its own schedule.');
          }}
        ]
      });
    }
  },

  // === TONY SNARK : Apex Orbital moon node shoot-down (late-game, fires once) ===
  {
    id: 're-apexorbital-moon',
    when: s => s.month > 200 && s.flags.has('volterra-reversed') && !s.flags.has('apexorbital-moon-fired'),
    weight: 0.5,
    fire: () => {
      state.flags.add('apexorbital-moon-fired');
      modal({
        cat: '⚠ Tony Snark',
        title: 'Apex Orbital launches Bitcoin node to the Moon. Shitcoin Aliens shoot it down.',
        body: '<p>After years of pumping the dog coin, Tony Snark attempts a comeback. His space company <em>Apex Orbital</em> launches a payload to the Moon: a fully-validating Bitcoin node, solar-powered, hardened against radiation, broadcasting block headers back to Earth.</p><p>The press release calls it "humanity\'s most important deployment". Plebs are cautiously optimistic. Snark has not stamped his feet in three days. Things are looking up.</p><p>Twelve minutes into lunar orbit, the node goes silent. Telemetry suggests it was struck by an unknown projectile. Long-range optics, eventually, capture the responsible parties: a small ship bearing the unmistakable livery of a major altcoin foundation. The ship is shaped like a unicorn. The unicorn is wearing a cat-eared headband.</p><p>The shitcoin aliens have shot down the Bitcoin node. They tweet about it. They post a meme. They insist it was "for the UsE cAsEs".</p><div class="modal-quote">"Plot twist: the aliens have a roadmap. It is 14,000 words long."<br>- a pleb, watching the telemetry</div><p>Tony Snark stamps. The dog coin pumps. The moon, briefly, has a node. Then it doesn\'t.</p>',
        actions: [
          { text: 'Plebs honour the node that briefly orbited', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.focus = Math.min(100, state.focus + 4);
            log('cameo', 'Moon node down', 'A node ran on the moon for twelve minutes. The shitcoin aliens shot it down. The plebs remember.');
          }}
        ]
      });
    }
  },

  // === DR. REGINALD BUNGWORTH : the captured developer (Plinth + Strainchain funded) ===   // B45 sweep: real name or brand replaced
  // Polite. Technically competent. Quietly for sale. 84-page BIPs with the damage
  // in a page-71 footnote. Never answers who funds him. The respectable face of capture.
  // (Merged character. Event id and variant key kept for gating continuity.)
  {
    id: 're-poindexter',
    when: s => s.flags.has('ordinals-stand') && s.month > 175,
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Dr. Reginald Bungworth proposes a "modest" soft fork',
         'The BIP is 84 pages. The summary is "small, technical, uncontroversial". The plebs read the BIP. The BIP, on close reading, weakens a relay default that has protected against spam attacks for a decade. Bungworth is funded by Plinth and Strainchain. He mentions neither on the call.',   // B45 sweep: real name or brand replaced
         'In the Q&A, a pleb asks who funds his research. Bungworth pauses. "I am supported by a number of grants from various foundations dedicated to Bitcoin development." The pleb asks which ones. Bungworth politely moves on to the next question. He is always moving politely on.'],
        ['Bungworth argues filtering is "gatekeeping"',
         'A thoughtful, beautifully written essay. It argues that nodes refusing to relay spam is, paradoxically, a form of centralised censorship, and that the social pressure to filter "undermines decentralisation". It does not engage with the counter-argument that not filtering is also a policy choice. It never engages with that one.',
         'The plebs run the logic through. By his argument, every node that has ever followed any rule is "centralised". He does not respond. He never quite responds. He publishes the next paper. The next paper is also reasonable. The next paper also weakens something.'],
        ['Bungworth pushes a "quality of life" BIP',
         'It improves transaction relay efficiency by 0.3%. It also, in a footnote on page 71, removes a default behaviour that limits the size of certain spammy transaction types. The summary at the top does not mention this. Summaries never do.',
         'A reviewer flags the footnote. Bungworth calls it "a minor optimisation". The optimisation, run through, would triple Griftbeard\'s monthly inscription throughput. Griftbeard tweets approvingly. Bungworth says he is "surprised" by Griftbeard\'s enthusiasm. He does not look surprised.'],
        ['Bungworth attends a sponsored retreat (scenic, undisclosed)',
         'Flights paid. Hotel paid. Three days on "the future of Bitcoin development funding". The agenda is not public. The output is not public. A photo circulates of Bungworth at dinner beside a Strainchain executive. Both are laughing at something. The laughter is professional.',
         'Two weeks later a new BIP appears. It weakens a relay default. A journalist asks who paid for the flights. Bungworth says he doesn\'t recall. It was a four-day retreat. He has an 84-page memory for everything else.'],
        ['Bungworth refuses to acknowledge spam exists',
         'On a podcast, asked directly about the spam crisis, he talks for 14 minutes about transaction validity, permissionless relay, and the philosophical complexity of "spam" as a category. The host gently restates the question: do you, personally, think inscriptions are spam?',
         'Bungworth says it would be "inappropriate for a developer to render that judgement". The host moves on. Bungworth has, technically, not lied. He has also not answered. He has built a career in the gap between those two things.'],
        ['A leaked Plinth memo mentions Bungworth by name',   // B45 sweep: real name or brand replaced
         'Single line. "Continue to support R.B. through 2027 funding cycle." The memo is otherwise mundane, which somehow makes it worse. Funding capture should feel dramatic. It feels like an expenses spreadsheet.',
         'Bungworth\'s response: "I am supported by many organisations and that does not influence my technical judgements." The plebs note that he did not deny the funding. The plebs save the memo. The plebs save everything.'],
        ['Bungworth blocks the accounts tracing his money',
         'He announces, in a measured thread, that he will no longer engage with "bad faith" critics. The list of "bad faith" accounts is, on inspection, exactly the list of accounts that have most credibly traced Plinth and Strainchain\'s influence over his BIPs.',   // B45 sweep: real name or brand replaced
         'The plebs note the alignment. Bungworth notes that noting the alignment is itself bad faith. The circularity is, eventually, the entire argument. The funding continues. Politely.'],
        ['Bungworth co-signs Griftbeard\'s "Innovation" letter (then claims he didn\'t read it)',
         'An open letter calling filtering advocates "the ossification cult". Forty signatories. Most are token founders. One is Dr. Reginald Bungworth, between a memecoin influencer and a man wanted in two jurisdictions.',
         'Asked about it, Bungworth says he "signs many letters" and "did not review the final language". The letter is 600 words. His BIPs are 84 pages. The plebs do the maths on what he does and doesn\'t read. The maths is unkind.']
      ];
      const [idx, m] = pickVariant('poindexter', variants);
      spamMenuEffect('Bungworth\'s spam-friendly soft fork'); // B32: Filter discipline half price   // B41 audit B1: moved after the pick (a spent pool used to apply it with no dispatch)
      modal({
        cat: '⚠ Dr. Bungworth',
        title: m[0],
        body: charIntro('bungworth') + `<p>${m[1]}</p><p>${m[2]}</p>`,
        actions: [
          { means: 'Spreads trust across implementations. Keeps decentralisation real.', text: 'Rally around alternative implementations', cost: 7, effect: () => {   // B41: consequence line
            state.conviction -= 7;
            state.focus = Math.min(100, state.focus + 5);
            state.flags.add('spam-pushback');
            log('good', 'Filtering implementations gain share', 'Plebs migrate away from the captured implementation. The 84-page BIP stalls. Focus +.');
          }},
          { means: 'Paid developers tilt the protocol their funders\' way.', text: 'Assume page 71 was nothing', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.focus = Math.max(0, state.focus - 5);
            state.flags.add('dev-capture-creeping');
            log('bad', 'Bungworth\'s BIP advances', 'A small change. Polite. Reasonable. Compounds with the others. Focus -.');
          }}
        ]
      });
    }
  },

  // === BODGER SELLSWORTH : built SpamPipe, philosophically detached, morally vacant ===
  // The most quietly damaging of the three. He doesn't pump anything.
  // He just shrugs while the tool he built drains the protocol.
  {
    id: 're-retodd',
    when: s => s.flags.has('ordinals-stand') && s.month > 180,
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Bodger Sellsworth releases SpamPipe v2.1',
         'The release notes are short. "Improved relay efficiency for non-standard transaction types." He does not mention that "non-standard transaction types" includes all the inscription-style spam. He does not need to. Everyone knows.',
         'On a podcast, asked if he\'s troubled by what SpamPipe enables, he says, evenly: "I built a tool. People use tools. That is the nature of tools." The host waits for more. There is no more. He has nothing more.'],
        ['Sellsworth posts a 4,000-word philosophical defence',
         'It is not a defence of spam. It is not a defence of filtering. It is a long, careful argument that the very concept of "spam" as applied to paid transactions is "philosophically incoherent". By the end, you are not sure what he believes.',
         'A pleb asks him in the replies: do *you* think Bitcoin should be a monetary protocol or a JPEG database? Sellsworth replies: "I think Bitcoin is what its users make it." The pleb asks again. Sellsworth does not reply.'],
        ['Sellsworth endorses nothing, condemns nothing',
         'At a panel, asked directly: "Are you concerned about the direction of inscription-style transactions on Bitcoin?" Sellsworth looks at the moderator. He says, with no visible affect: "I am not in the business of being concerned."',
         'The audience is briefly unsure if it\'s a joke. It is not a joke. He moves on to the next question. The next question is also met with a shrug. There is something missing in him, and the missing thing is the part that would have cared.'],
        ['Sellsworth defends Griftbeard\'s right to spam',
         'Not Griftbeard personally. Not the spam itself. The *right* to spam. A long thread about permissionless innovation. He notes that he disagrees with much of what Griftbeard does. He notes that he will continue to build tools that make it easier.',
         'A pleb says: "You\'re basically the gun manufacturer of Bitcoin spam." Sellsworth considers this. He replies: "That seems like a reasonable description, yes." Then he goes silent for three days.'],
        ['Sellsworth hosts a podcast episode where he says almost nothing',
         'Two hours. Asked about the spam crisis seventeen times. Each time he restates the question, gestures at philosophical complexity, and declines to take a position. The host is visibly exhausted by the end.',
         'A clip circulates titled "Bodger Sellsworth answers nothing for two hours". It has more views than any of his actual technical content. He does not acknowledge it. He does not seem to feel acknowledgement.'],
        ['Sellsworth receives an award from a Strainchain-funded foundation',
         'For "contributions to Bitcoin\'s permissionless infrastructure". He accepts it in a black t-shirt. His acceptance speech is 41 seconds long. It contains the phrase "I build the tools" three times.',
         'In the audience, the plebs note: the same award has, in previous years, gone to developers who did everything Sellsworth is currently undoing. Sellsworth does not seem to register the irony. There is some chance he is incapable of it.']
      ];
      const [idx, m] = pickVariant('retodd', variants);
      spamMenuEffect('Sellsworth\'s spam release'); // B32: Filter discipline half price   // B41 audit B1: moved after the pick (a spent pool used to apply it with no dispatch)
      modal({
        cat: '⚠ Sellsworth',
        title: m[0],
        body: charIntro('sellsworth') + `<p>${m[1]}</p><p>${m[2]}</p>`,
        actions: [
          { means: 'Filtering nodes hold. The chain stays money above all.', text: 'Plebs work around SpamPipe', cost: 8, effect: () => {   // B41: consequence line
            state.conviction -= 8;
            state.focus = Math.min(100, state.focus + 6);
            state.flags.add('spam-pushback');
            log('good', 'SpamPipe routed around', 'Plebs deploy filtering nodes. The damage limits itself. Focus +.');
          }},
          { means: 'Spam floods in and developer capture deepens.', text: 'Accept that "tools are neutral"', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 5);
            state.adoption = Math.max(0, state.adoption - 1);
            state.flags.add('dev-capture-creeping');
            log('bad', 'SpamPipe flows', 'Inscription-style transactions flood the mempool. The philosophy was a smokescreen. Focus -, adoption -.');
          }}
        ]
      });
    }
  },

  // === NIGHT OWL : investigative journalist exposing Wiztard funding (B36: renamed; id kept) ===
  // B47: his defender phase was removed with the litigant it opposed; this is his only pool.
  // Only fires after Prattsworth has flipped (so the Wiztards exist as a target)
  {
    id: 're-spacecat-journalist',
    when: s => s.flags.has('slop-flipped'),
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Night Owl traces the Council\'s funding to The Foundation',   // B42
         'Six months of work. Wire transfers, shell companies, three jurisdictions. Every Council payment leads back to The Foundation, registered on an island with more companies than people. Its sole director is a name that appears nowhere else on the internet.',   // B42
         'Griftbeard tries to sue Night Owl. The lawsuit is filed by a law firm that turns out to be owned by The Foundation. Night Owl notes this in a follow-up. The follow-up gets more reads than the original.'],   // B42: Griftbeard rework (Part 4)
        // B38: the next four name characters who may not have appeared yet; an unmet gate makes the
        // variant ineligible (minMonth Infinity) while keeping every index stable for firedVariants.
        variantFrom((state.flags.has('bayleaf-called-out') || state.flags.has('bayleaf-unchecked')) ? 0 : Infinity, ['Night Owl reveals Pullman took $4m from an altcoin foundation whilst calling maxis "toxic"', // B38: only once Pullman has been on the timeline
         'Receipts. Wires. Dates. Quotes. All cross-referenced. Pullman banned Night Owl from the next Expo within four hours. Night Owl live-posted from the parking lot.',   // B39
         'The parking-lot coverage gets more engagement than the Expo itself. A meme circulates: "Real journalism happens in the parking lot." Pullman is furious. Night Owl posts a single owl emoji.']), // B38; B39
        variantFrom(state.introducedChars.has('baghead') ? 0 : Infinity, ['Beanie Baghead posts 80 tweets calling Night Owl a "Fed plant"', // B38: only once Baghead has been introduced
         'Through the nappy. In caps. The tweets contradict each other constantly. Tweet 47 calls Night Owl "a spy". Tweet 48 calls him "a foreign spy". Tweet 49 says he\'s "both, somehow".',   // B45 sweep: real name or brand replaced
         'Night Owl retweets all 80 with the caption "I have been working since 6am". The Dubai businessmen frame the thread.']), // B38
        variantFrom(state.introducedChars.has('prattsworth-hero') ? 0 : Infinity, ['Prattsworth refuses to comment; Night Owl surfaces old praise tweets', // B38: only once Prattsworth has been introduced
         'Three tweets from 2017-2019 where Prattsworth praised Night Owl\'s journalism as "exactly what Bitcoin needs". Prattsworth blocks Night Owl in real time as the tweets are being posted.',
         'Night Owl continues posting the screenshots from a backup account. The screenshots include Prattsworth\'s old likes on his own articles. The wizard hat is, somehow, sadder in retrospect.']), // B38
        variantFrom((state.flags.has('bayleaf-called-out') || state.flags.has('bayleaf-unchecked')) ? 0 : Infinity, ['Night Owl\'s investigation wins a journalism prize', // B38: names Pullman, same gate
         'Real one. International. The award ceremony is broadcast. Night Owl shows up in a tiny bow tie. He thanks "the plebs who run nodes". Pullman calls the award "ethics theatre" from his yacht.',
         'A different prize jury then quietly adds Night Owl\'s entire body of work to a permanent archive. The plebs cry a little bit. The wizard hat does not get nominated for anything.']), // B38
        ['Night Owl releases documentary tracing spam exploits to Wiztard-adjacent devs',
         'Two-hour feature film. Names, code commits, wallet addresses. The documentary names six developers. Three of them quietly delete their code accounts the same day. One claims an owl hacked him.',
         'Griftbeard films a "response documentary". It is 47 minutes of him yelling at a webcam. It has 800 views. Night Owl\'s documentary has 4 million.']
      ];
      const [idx, m] = pickVariant('spacecat-journalist', variants);
      modal({
        cat: '◇ Night Owl',
        cameo: true,
        title: m[0],
        body: charIntro('nightowl') + `<p>${m[1]}</p><p>${m[2]}</p>`,
        actions: [
          { text: 'Plebs spread the journalism', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.focus = Math.min(100, state.focus + 5);
            state.flags.add('wiztards-exposed');
            log('good', 'Night Owl exposes', 'Wiztard funding partially exposed. The corruption is on the record. Focus +.');
          }}
        ]
      });
    }
  },

  // === THIRSTY BISH : random pleb event, 2020-2021 window only ===
  {
    id: 're-thirsty-bish',
    when: s => s.month >= 132 && s.month <= 156 && !s.satoshiActive,
    weight: 1,
    minGap: 12,
    fire: () => {
      const variants = [
        ['A random pleb calls another pleb "thirsty bish"',
         'For no clear reason. Mid-thread. The second pleb had not solicited any opinion on their thirstiness or their bish status.',
         'The thread devolves into 400 plebs calling each other "thirsty bish" in increasingly creative formulations. A normie scrolling past has no idea what they\'ve walked into. They never want to leave.'],
        ['A pleb calls another pleb\'s node colour scheme "deeply suspicious"',
         'The node\'s dashboard is, admittedly, orange and black. The accuser cannot articulate what a non-suspicious colour scheme would look like instead, but insists this one is it.',
         '600 plebs weigh in on node dashboard aesthetics. Several redesign their own dashboards defensively. The original node keeps running, unbothered, orange and black.'],
        ['A pleb accuses another pleb of "sounding like a Fed" for using a semicolon',
         'No further evidence is offered. The semicolon stands. The accused pleb considers, briefly, using only full stops for the rest of their natural life.',
         'A grammar sub-thread spins off and somehow becomes angrier than the original thread. Nobody remembers who started it. Everybody has an opinion.'],
        ['A pleb publicly doubts another pleb\'s claimed UTXO count',
         '"Prove it," says the doubting pleb, to a claim nobody can prove without doxxing themselves financially to strangers. This is, somehow, considered a reasonable ask.',
         'The claimed-UTXO pleb neither confirms nor denies, which everyone agrees is "sus". The doubting pleb declares victory. Nothing was proven either way.'],
        ['A pleb calls another pleb\'s cold storage setup "basically a cry for help"',
         'The setup in question is a hardware wallet, a seed phrase on steel, and a will. This is, by any reasonable standard, fine. It is called, at length, "not fine".',
         'A 300-reply sub-thread on optimal cold storage produces four incompatible "best practices" and zero consensus. Everyone\'s coins remain exactly as safe as they were before the thread started.']
      ];
      const [tbIdx, tb] = pickVariant('thirsty-bish', variants);
      modal({
        cat: '◇ Pleb discourse',   // B40 audit finding 23: sentence case
        cameo: true,
        title: tb[0],
        body: `<p>${tb[1]}</p><p>${tb[2]}</p><p style="color:var(--text-dim); font-size:12px;">Plebs gonna pleb.</p>`,
        actions: [
          { text: 'Pleb-on-pleb crime, beautiful', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.focus = Math.min(100, state.focus + 1);
            log('good', 'Thirsty bish discourse', 'The plebs are alive. The plebs are well. The plebs are very online.');
          }}
        ]
      });
    }
  },

  // === YELLOW PUPPET : random non-sequitur, no trigger, low weight ===
  {
    id: 're-yellow-puppet',
    // B35: a niche joke. Was s.month > 18 with no cap; now not before month 36, at most
    // PUPPET_MAX_PER_RUN times a run, and never within PUPPET_MIN_GAP game months of the last one.
    when: s => s.month >= B32_TUNING.PUPPET_FROM_MONTH && (s.puppetCount || 0) < B32_TUNING.PUPPET_MAX_PER_RUN &&
      (s.lastRandomFired['re-yellow-puppet'] === undefined || s.month - s.lastRandomFired['re-yellow-puppet'] >= B32_TUNING.PUPPET_MIN_GAP),
    weight: 0.4,
    fire: () => {
      const variants = [
        ['A yellow puppet appears',
         'From somewhere off-screen, a yellow puppet pops into frame. Felt, googly eyes, slight fraying around the mouth. It does not explain itself.',
         'It belts out, in a voice somewhere between a stadium-rock power ballad and a kazoo: <em>"NEVER STOP STACKING!"</em>',   // B40 audit finding 12: an invented chant (was a real song lyric)
         'Then it\'s gone. The plebs blink. The plebs smile. Nobody saw who held it.'],
        ['Yellow puppet interrupts a FUD article',
         'A finance journalist is mid-sentence about "Bitcoin\'s imminent collapse" on live television. A yellow puppet rises from below the desk.',
         '<em>"NEVER STOP STACKING!"</em> Then it bops the journalist gently on the nose with a tiny felt fist.',   // B40 audit finding 12: an invented chant (was a real song lyric)
         'The producer cuts to commercial. The clip is everywhere within 40 minutes. The journalist quits within the week.'],
        // B33: not before Jan 2018 (Pullman and his Expo)
        variantFrom((state.flags.has('bayleaf-called-out') || state.flags.has('bayleaf-unchecked')) ? 108 : Infinity, ['Yellow puppet crashes the Exit Liquidity Expo', // B38: and only once Pullman has been on the timeline
         'Mid-keynote. Pullman is mid-pivot about "the broader ecosystem". A yellow puppet emerges from behind the lectern.',
         'It looks at Pullman. Pullman looks at it. The puppet, with great deliberation, sings: <em>"NEVER... STOP... STACKING!"</em>',   // B40 audit finding 12: an invented chant (was a real song lyric)
         'Security looks for who\'s operating it. Nobody can find the puppeteer. The puppet is just... there. Pullman never quite recovers his rhythm.']),
        // B33: not before Nov 2013 (first Senate hearing on Bitcoin)
        variantFrom(58, ['Yellow puppet materialises in a senate hearing',
         'A regulator is mid-question about "Bitcoin\'s threat to consumers". The puppet rises from the witness table.',
         '<em>"NEVER STOP STACKING!"</em> The puppet holds eye contact with the regulator throughout. The stenographers do their best.',   // B40 audit finding 12: an invented chant (was a real song lyric); finding 24: stenographers (a US-style hearing had the UK record)
         'The official record will read: WITNESS (puppet, yellow): "Never stop stacking." It becomes one of the most-cited transcripts in cryptography history.']),   // B40 audit finding 12: an invented chant (was a real song lyric)
        // B33: not before Feb 2014 (a 78% drawdown)
        variantFrom(61, ['Yellow puppet visits a pleb at their lowest',
         'A pleb stares at a red candle at 3am. The portfolio is down 78%. The pleb is questioning everything.',
         'The puppet appears on the pleb\'s monitor. Just there. <em>"NEVER STOP STACKING!"</em>',   // B40 audit finding 12: an invented chant (was a real song lyric)
         'The pleb laughs once, hollowly. Then again, less hollowly. The pleb stacks. The puppet is gone.']),
        // B33: not before May 2021 (the Snark tantrum era)
        variantFrom(state.flags.has('volterra-reversed') ? 148 : Infinity, ['Yellow puppet makes a cameo in a Tony Snark tantrum', // B38: and only after the Volterra reversal (as re-snark-tantrum)
         'Tony is stamping. The dog coin is pumping. He is shouting at a camera. The puppet rises from behind his shoulder.',
         '<em>"NEVER STOP STACKING!"</em> The puppet meets the camera\'s gaze. Tony does not see it. Tony never sees it.',   // B40 audit finding 12: an invented chant (was a real song lyric)
         'The plebs see it. The plebs always see it.'])
      ];
      const [idx, p] = pickVariant('yellow-puppet', variants);
      state.puppetCount = (state.puppetCount || 0) + 1;   // B35: counted per run (freshState starts without it)   // B41 audit B1: moved after the pick (a spent pool used to apply it with no dispatch)
      modal({
        cat: '◇ ???',
        cameo: true,
        title: p[0],
        body: `<p>${p[1]}</p><p style="text-align: center; font-size: 16px; color: var(--yellow); padding: 12px 0;">${p[2]}</p><p>${p[3]}</p>`,
        actions: [
          { text: 'Hold on to that feelin\'', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.focus = Math.min(100, state.focus + 2);
            state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.15);
            state.vibesTimer = 2;
            log('good', 'Yellow puppet', 'The puppet sang. The plebs heard. Something small but real happened.');
          }}
        ]
      });
    }
  },

  {
    id: 're-pleb-meme',
    when: s => s.month > 107, // B33: was s.month > 60; pleb meme culture from 2018
    weight: 1.5,
    minGap: 12,
    fire: () => {
      if (focusBand() !== 'mid') return twoSidedFire('re-pleb-meme');
      const memes = [
        ['A pleb posts "have fun staying poor"', 'Four words. The mentions are devastating. A few normies get curious. A handful actually look into it. The orange-pill rate ticks up by a rounding error that matters.'],
        ['A node runner goes viral by accident', 'Posts a photo of their Pi running mainnet from a shoebox. 28K likes. Someone in the replies asks "wait, you can just run one of those?" The thread becomes an onboarding funnel.'],
        ['A pleb defends Bitcoin from a wojak', 'Three paragraphs, two graphs, one rhetorical question. The shitcoiner blocks them. Two plebs in the replies say "saving this for later".'],
        // B33: not before Mar 2020 (money printer go brrr)
        variantFrom(134, ['A meme account drops the receipts', 'A side-by-side chart of money printer go brrr versus the 21M cap. The likes are quiet but the screenshots travel.']),
        ['The plebs coordinate, quietly', 'A FUD article hits the mainstream. Within four hours the comments are full of polite, accurate rebuttals. No one was organising. Just plebs being plebs.'],
        ['A pleb stacks at the bottom', 'They DCA into red candles like a normal person buying groceries. The internet does not notice. The cap table does.'],
        // B33: not before Jan 2023 (AI tokens)
        variantFrom(168, ['Bitcoin Twitter eats a shitcoiner', 'Influencer posts "Bitcoin can\'t scale". 1,400 replies, mostly receipts. The influencer pivots to AI tokens by Wednesday.'])
      ];
      const [mIdx, m] = pickVariant('pleb-meme', memes);
      modal({
        cat: '◉ The plebs',   // B40 audit finding 23: sentence case
        title: m[0],
        body: `<p>${m[1]}</p>`,
        actions: [
          { text: 'The plebs do their work', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.adoption = Math.min(100, state.adoption + 1.5);
            state.focus = Math.min(100, state.focus + 3);
            log('good', 'Plebs at work', 'The community defends itself. Quietly. Mostly correctly.');
          }}
        ]
      });
    }
  },
  {
    id: 're-corp-treasury',
    when: s => s.month > 140,
    weight: 1,
    minGap: 20,
    fire: () => {
      if (focusBand() !== 'mid') return twoSidedFire('re-corp-treasury');
      const variants = [
        variantFrom(state.flags.has('stackhausen-debut') ? 0 : Infinity, ['Mid-cap company adds BTC treasury', // B38: names Stackhausen, so only after his debut (Infinity keeps the index stable)
         'Another public company announces a small Bitcoin treasury position. The Stackhausen playbook continues to spread. The CFO uses the phrase "coins per share" on an earnings call and visibly enjoys it.']), // B38: Stackhausen distance fix (per-share phrase)
        ['A regional bank quietly allocates 1%',
         'No press release. It surfaces in a quarterly filing, one line, between office furniture depreciation and "miscellaneous". An analyst spots it. The stock ticks up. Three more regional banks request "a briefing".'],
        // B33: not before Jul 2024 ("accumulating since 2023")
        variantFrom(186, ['A family office goes public about its stack',
         'Old money, four generations of it, announces it has been accumulating since 2023. The patriarch, 84, explains: "We have survived two currency collapses. We do not intend to survive a third the hard way."']),
        ['An insurance giant adds BTC to reserves',
         'The actuaries ran the numbers for eighteen months. The numbers said yes. The press release contains the word "prudent" eleven times, which is actuary for "we are extremely excited".']
      ];
      const [vIdx, v] = pickVariant('corp-treasury', variants);
      modal({
        cat: '◉ Corporate adoption',   // B40 audit finding 23: sentence case
        title: v[0],
        body: `<p>${v[1]}</p>`,
        actions: [
          { text: 'Stack tirelessly', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.adoption = Math.min(100, state.adoption + 2);
            state.conviction += 10;
            priceShock(1.1);   // B38: was state.price *= 1.05 (now a decaying shock on the price curve)
            log('good', 'Corp treasury', 'Another balance sheet allocates. The trend hardens.');
          }}
        ]
      });
    }
  },
  {
    id: 're-stackhausen-rant',
    when: s => s.month > 138 && s.flags.has('stackhausen-debut'), // B38: never before his HISTORY debut (which can be held back a tick)
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Stackhausen tweets a photo of a castle wall', 'Notification. 4:17am. A medieval castle wall, no caption. Then a caption.', '"Walls are a balance sheet you can touch."'], // B38: distance fix, replaces the city-building catchphrase variant
        ['Stackhausen tweets one word', 'Notification. 4:17am. One word.', '"Keep."'], // B38: distance fix, replaces the property catchphrase variant
        // B33: not before Jul 2022 (the per-share metric)
        variantFrom(162, ['Stackhausen explains how many coins each share owns', 'Notification. 4:17am. A thread, forty posts long.', '"Every share holds a little Bitcoin, spiritually. Legally, ask the lawyers."']), // B38: distance fix, replaces the per-share metric variant
        ['Stackhausen quotes a castle builder', 'Notification. 4:17am. The quote is invented. He admits this.', '"Build the wall before the siege. A castle builder said that. Or should have."'], // B38: distance fix, replaces the emperor-quote variant
        // B33: not before Dec 2020 (convertible-debt buys)
        variantFrom(143, ['Stackhausen announces another treasury round', 'A press release. He has borrowed another $2bn. He will buy Bitcoin with it.', '"The plan is the same plan."']), // B38: distance fix (quote replaced)
        // B33: not before Mar 2025 (500K BTC milestone)
        variantFrom(194, ['Stackhausen crosses 500K BTC held', 'Half a million coins. One company. A few plebs note this is approximately 2.4% of the eventual total supply, held by one balance sheet, in one jurisdiction, subject to one set of laws.', '"Keep. Forever."']), // B38: distance fix (quote echoed the old catchphrase)
        // B33: not before Nov 2026 (not real before the present)
        variantFrom(214, ['Stackhausen crosses 1M BTC ("just a milestone")', 'A round number. He calls it "just a milestone". A pleb politely asks what happens if a future US administration decides to declare Bitcoin a strategic asset and demands corporate disclosures.', '"That\'s a question for the lawyers."']),
        ['A pleb raises 6102 risk; Stackhausen tweets through it', 'Executive Order 6102 from 1933 forced the surrender of privately-held gold. A pleb wonders aloud if a 21st-century version could come for corporate Bitcoin treasuries. Stackhausen replies with a screenshot of his Bitcoin price chart.', '"Number go up technology."']
      ];
      const [idx, m] = pickVariant('stackhausen', variants);
      modal({
        cat: '◇ Cameo // Stackhausen',
        cameo: true,
        title: m[0],
        body: charIntro('stackhausen') + `<p>${m[1]}</p><div class="modal-quote">${m[2]}<br>- Stackhausen, 4:17am</div><p>The replies are mostly fire emojis. A few accountants and historians point out structural concerns. They are not getting the engagement.</p>`,
        actions: [
          { means: 'Treasury buying spreads, and the faithful stay aligned.', text: 'Acknowledge the prophet (stack tirelessly)', cost: 0, effect: () => {   // B41: consequence line
            state.adoption = Math.min(100, state.adoption + 1);
            state.focus = Math.min(100, state.focus + 2);
            state.conviction += 8;
            log('cameo', 'Stackhausen rants', `${m[2]} Plebs aligned. Treasuries notified.`);
          }},
          { means: 'Warns against concentration. Self-custody gets louder.', text: 'Boost the 6102/concentration concern', cost: 3, effect: () => {   // B41: consequence line
            state.conviction -= 3;
            state.adoption = Math.min(100, state.adoption + 0.5);
            state.focus = Math.min(100, state.focus + 4);
            state.flags.add('concentration-warned');
            log('good', '6102 risk discussed', 'Plebs spread the concentration warning. Self-custody narrative reinforced.');
          }}
        ]
      });
    }
  },
  {
    id: 're-bullion-bob-recurring',
    when: s => s.month >= 66, // B38: was s.month > 60; his debut is now Dec 2013 (month 59)
    weight: 1,
    minGap: 10,
    fire: () => {
      // B33: the count and the years follow the game date: about one call every six months
      // since 2012 (was a random 20 to 49 from the very first fire).
      const yrs = Math.max(1, 2009 + Math.floor(state.month / 12) - 2012);
      const n = Math.max(2, Math.round((state.month - 36) / 6)) + Math.floor(Math.random() * 2);
      const framings = [
        [`Bullion Bob predicts collapse #${n}`,
         `It's been six months. Time again.`,
         `This is the top. Bitcoin is going to zero. Buy gold. Buy gold. Did I mention gold?`],
        [`Bullion Bob predicts collapse #${n}, now with a chart`,
         `He has brought a chart this time. The chart is hand-drawn. The line only goes down, which is impressive given it is meant to represent Bitcoin's price history.`,
         `The chart doesn't lie. I drew it myself, so I would know.`],
        [`Bullion Bob predicts collapse #${n} on a podcast nobody has heard of`,
         `The podcast has eleven subscribers. Six of them are bots. The host agrees with everything he says, enthusiastically, on a four-second delay.`,
         `This is the top. It has been the top for ${yrs} years. That's not a contradiction. That's dedication.`],
        [`Bullion Bob predicts collapse #${n}, cites a new reason this time`,
         `The reason is different this time, he insists: interest rates, or possibly sunspots. The audio cuts out briefly.`,
         `Every previous top was a false top. This one has a certain energy to it. Buy gold.`],
        [`Bullion Bob predicts collapse #${n} at a gold conference, to gold people`,
         `The room is friendly. Everyone already agrees with him. He gets a standing ovation for a prediction that has, previously, been wrong ${n - 1} times running.`,
         `They laughed at me in the beginning. They're still laughing, technically, but differently now.`]
      ];
      const [gmIdx, gm] = pickVariant('bullion-bob-recurring', framings);
      modal({
        cat: '◇ Cameo // Bullion Bob',
        cameo: true,
        title: gm[0],
        body: `<p>${gm[1]}</p><div class="modal-quote">"${gm[2]}"<br>- Bullion Bob, top-calling since 2012</div><p>The plebs add the clip to the archive. The reverse indicator strengthens.</p>`,
        actions: [
          { text: 'Treat as bullish signal', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.adoption = Math.min(100, state.adoption + 1);
            state.conviction += 6;
            state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.2);
            state.vibesTimer = 3;
            log('cameo', `Bullion Bob calls collapse #${n}`, 'Plebs interpret as buy signal. Track record continues.');
          }}
        ]
      });
    }
  },
  // === QUANTUM FUD : perennial headline cycle, recurring from ~2020 ===
  {
    id: 're-quantum-fud',
    when: s => s.month > 132,
    weight: 1,
    minGap: 30,
    fire: () => {
      const land = () => quantumFudMenuEffect(); // B32: Quantum readiness 1 unlocked early. B41 audit B1: lands only once a variant is picked
      if (focusBand() !== 'mid') return twoSidedFire('re-quantum-fud', null, land);   // B41
      const variants = [
        ['Lab announces "quantum supremacy"; headlines announce Bitcoin\'s death',
         'The machine solved a problem nobody had, faster than anyone needed. The press release does not mention error correction. The headlines do not mention anything at all, really, except the word BROKEN in capitals.',
         'Plebs explain, again, the difference between physical and logical qubits. The price wobbles 3%. The price recovers. The journalists do not.'],
        // B33: not before Apr 2022 (AI-fund rebrands)
        variantFrom(159, ['A "quantum hedge fund" raises $2bn to short Bitcoin',
         'The pitch deck claims their quantum machine will crack SHA-256 "within 18 months". The machine, on inspection, is a rendering. The rendering is very blue.',
         'Eighteen months later the fund quietly rebrands as an AI fund. The shorts were closed at a loss. The rendering remains blue.']),
        ['Quantum startup claims it cracked a wallet (it was its own test wallet)',
         'BREAKING: a startup announces it has "quantum-extracted" a private key. The wallet contained $40. The wallet was created by the startup. The key was stored in the demo script.',
         'A cryptographer reads the demo script live on stream. The stream is two hours of laughing. The startup\'s next funding round is "postponed".'],
        ['Government report: "quantum threat to Bitcoin by [year that keeps moving]"',
         'The year in the report title has been revised upward four times. The report recommends "urgent migration to quantum-safe systems", primarily the consultancy\'s own.',
         'Plebs note that the same migration logic applies to every bank, every government, and every military on Earth, and that Bitcoin can soft-fork faster than all of them. The report does not have a section on that.'],   // B45: comma for the two new variants
        variantFrom(215, ['An AI announces it has cracked Bitcoin, then asks for a hint',   // B45
         'A chatbot posts that it has "found the key to every coin". Asked to prove it, it requests the first four words of anyone\'s seed phrase, "for verification".',   // B45
         'The plebs refuse in their thousands. The price dips anyway, then recovers when the chatbot is caught trying the same trick on a bank.']),   // B45
        variantFrom(215, ['A panic seller escapes quantum risk by leaving his dollars on an exchange',   // B45
         'He sells everything, at the bottom, on an exchange, and keeps the proceeds in the same account the warning was about.',   // B45
         'His coins are bought by a pleb who moves them straight to a hardware wallet and sends him a thank-you note. It is not well received.'])   // B45
      ];
      const [qIdx, q] = pickVariant('quantum-fud', variants);
      land();   // B41 audit B1
      modal({
        cat: '⚠ Quantum FUD',
        title: q[0],
        body: `<p>${q[1]}</p><p>${q[2]}</p>`,
        actions: [
          { means: 'Patient explanation calms the quantum scare.', text: 'Run the explainer threads (again)', cost: 4, effect: () => {   // B41: consequence line
            state.conviction -= 4;
            state.fud = Math.max(0, state.fud - 4);
            state.focus = Math.min(100, state.focus + 2);
            log('good', 'Quantum FUD countered', 'Logical qubits explained for the nth time. The price shrugs.');
          }},
          { means: 'The rumour goes unanswered and newcomers sell.', text: 'Retweet a shrug emoji and move on', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.fud = Math.min(100, state.fud + 6);
            state.adoption = Math.max(0, state.adoption - 1);
            log('bad', 'Quantum FUD lands', 'Some normies sell. The headline gets no correction. It never does.');
          }}
        ]
      });
    }
  },

  // === THE WEIRD FUTURE : high-frequency absurdist pool, post-present only ===
  // The texture of the post-2026 world. Fires often. Gets no less strange.
  {
    id: 're-future-weird',
    when: s => s.month >= PRESENT_MONTH,
    weight: 3,
    minGap: 6,
    fire: () => {
      const tier = futureTier(state.month) || 'cracks';
      const [wIdx, w] = pickWildVariant('future-weird-', FUTURE_POOLS.weird, tier);   // B41 (D6): falls back to another tier's unused variant
      modal({
        cat: '◇ The weird future',   // B40 audit finding 23: sentence case
        cameo: true,
        title: w[0],
        body: `<p>${w[1]}</p><p>${w[2]}</p>` + weirdEffectLine(WEIRD_EFFECTS[w[0]]),   // B42: the effect, said at the end of the body
        // B41 (D6): each variant now has its own effect (WEIRD_EFFECTS); about half hurt. Was Focus +1 and adoption +0.5 for all.
        actions: [
          { text: 'The future is like this now', cost: 0, effect: () => {   // B41; B42: no consequence line (lone button)
            applyWildEffect(WEIRD_EFFECTS[w[0]] || { focus: 1, adoption: 0.5, log: ['cameo', 'The future stays weird', 'Nobody is steering. It is mostly fine.'] });   // B41
          }}
        ]
      });
    }
  },

  // === THE SOUND FUTURE : utopian vignettes, strong-trajectory runs only ===
  {
    id: 're-future-sound',
    when: s => s.month >= PRESENT_MONTH && s.focus > 65 && s.adoption > 50,
    weight: 2,
    minGap: 8,
    fire: () => {
      const tier = futureTier(state.month) || 'cracks';
      const [uIdx, u2] = pickVariant('future-sound-' + tier, FUTURE_POOLS.sound[tier]);
      modal({
        cat: '◇ The sound future',   // B40 audit finding 23: sentence case
        cameo: true,
        title: u2[0],
        body: `<p>${u2[1]}</p><p>${u2[2]}</p>`,
        actions: [
          { text: 'This is what winning quietly looks like', cost: 0, effect: () => {   // B42: lone button, no consequence line (B41 line removed)
            state.focus = Math.min(100, state.focus + 2);
            state.adoption = Math.min(100, state.adoption + 1);
            state.conviction += 6;
            log('good', 'The sound future compounds', 'Low time preference, visible in the wild. The thesis is becoming furniture.');
          }}
        ]
      });
    }
  },

  // === THE CAPTURED FUTURE : dystopian vignettes, weak-trajectory runs only ===
  {
    id: 're-future-captured',
    when: s => s.month >= PRESENT_MONTH && (s.focus < 35 || (s.capture || 0) >= 50),   // B38: also fires once Capture is 50 or more
    weight: 2,
    minGap: 8,
    fire: () => {
      const tier = futureTier(state.month) || 'cracks';
      const [cIdx, c] = pickVariant('future-captured-' + tier, FUTURE_POOLS.captured[tier]);
      modal({
        cat: '⚠ The captured future',   // B40 audit finding 23: sentence case
        title: c[0],
        body: `<p>${c[1]}</p><p>${c[2]}</p>`,
        actions: [
          { means: 'Self-custody survives, person by person.', text: 'Keep your keys. Teach one person.', cost: 5, effect: () => {   // B41: consequence line
            state.conviction -= 5;
            state.focus = Math.min(100, state.focus + 4);
            log('good', 'One more self-custodian', 'The knowledge survives one node at a time. It always did.');
          }},
          { means: 'Convenience wins again. Self-custody keeps fading.', text: 'The app is very smooth', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 3);
            log('bad', 'Convenience wins again', 'Another year of custody by default. The spanner glows on.');
          }}
        ]
      });
    }
  },

  // B39: THE FUTURE GOES MENTAL : absurd crises with a real choice, post-present only (FUTURE_CHAOS above)
  {   // B39
    id: 're-future-chaos',   // B39
    when: s => s.month >= PRESENT_MONTH,   // B39
    weight: 3,   // B39
    minGap: 4,   // B39
    fire: () => {   // B39
      const tier = futureTier(state.month) || 'cracks';   // B39
      const [xIdx, x] = pickWildVariant('future-chaos-', FUTURE_CHAOS, tier);   // B39; B41 (D6): falls back to another tier's unused variant
      if (CHAOS_HITS[x[0]]) applyWildEffect(Object.assign({}, CHAOS_HITS[x[0]], { log: ['bad', 'The fallout', CHAOS_HITS[x[0]].line] }));   // B41 (D6): the hit lands on arrival, whatever is chosen
      modal({   // B39
        cat: '⚠ The future goes mental',   // B39
        title: x[0],   // B39
        body: `<p>${x[1]}</p><p>${x[2]}</p>` + (CHAOS_HITS[x[0]] ? `<p class="wild-hit">${CHAOS_HITS[x[0]].line}</p>` : ''),   // B39; B41 (D6): a harmful arrival is said in words
        illustration: { historyCat: 'Future' },   // B39: the generic future illustration (images/events/history-future.png); the pool has no image of its own
        actions: [chaosAction(x[3]), chaosAction(x[4])]   // B39
      });   // B39
    }   // B39
  },   // B39

  // === B13 -- BARON GIGASTACK: sincere, deadpan, unverifiable holdings flexes ===
  // === BASTIAN TRUEHODL (B31): usually right, unbearable about it ===
  // The comedy is the temperature and the social mechanics, never the position, which is right.
  {
    id: 're-truehodl',
    when: s => s.month > 130 && !s.satoshiActive,
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Bastian Truehodl praises two nodes, then condemns two nodes',
         'Monday: a pleb posts a photo of two nodes. "Redundancy. This is objectively what responsibility looks like." Thursday: a different pleb posts a photo of two nodes. "Two nodes is unequivocally attention-seeking. One is sufficient. The data is clear."',
         'Asked what changed between Monday and Thursday, he says nothing changed. He is right that nothing changed. That is rather the point. Both plebs keep running two nodes, which is, objectively, fine.'],
        // B33: not before Jan 2023 (six years of agreeing on the filters)
        variantFrom(168, ['Bastian Truehodl unfollows his closest ally over a comma',
         'They have agreed on everything for six years: the cap, the custody, the fees, the filters. Then his ally writes "Bitcoin, not crypto" with a comma where Bastian would have used a full stop.',
         'A forty-post thread follows on punctuation as a leading indicator of capture. Buried in it are three genuinely excellent points about custody risk, so deep that only nine people find them. Those nine people go and buy hardware wallets.']),
        // B33: not before Jan 2022 ("in 2021")
        variantFrom(156, ['Bastian Truehodl demands a speaker be banned from every conference on Earth',
         'The speaker\'s crime: saying "number go up" on stage. Bastian said "number go up" on stage in 2021, and the clip is still pinned to his profile. "The context is objectively different," he explains. "Mine was ironic. His was sincere. Sincerity is the danger."',
         'The organisers, who have never heard of either man, ask for a shorter email. He sends a longer one. It is correct about everything except the tone, which is a kettle that has been left on since Tuesday.']),
        ['Bastian Truehodl is right about the exchange, three months early',
         'He posts, flatly: "This exchange is unequivocally insolvent. Withdraw today." He has evidence. He has charts. He also calls everyone who replies "a willing participant in fraud", including the people replying "thanks, withdrawing now".',
         'Three months later the exchange freezes withdrawals. He was right. He posts "I was right" eleven times, then blocks the people who listened to him for taking too long.']
      ];
      // Only once Rugger Pullman has been on the timeline (either way).
      if (state.flags.has('bayleaf-called-out') || state.flags.has('bayleaf-unchecked')) variants.push(
        ['Bastian Truehodl takes on Rugger Pullman, correctly',
         'For once the target deserves every word. His thread on the Exit Liquidity Expo\'s undisclosed token deals is airtight: wallets, dates, sources. It is the best investigative work of the year.',
         'He ends it by condemning everyone who ever attended, spoke at or "was aware of" the Expo, which includes himself in 2019. He notices. He posts a calm apology to himself, accepts it, and then tries to block himself. The platform will not allow it. He files a complaint.']);
      const [thIdx, th] = pickVariant('truehodl', variants);
      modal({
        cat: '◉ Bastian Truehodl',
        title: th[0],
        body: charIntro('truehodl') + `<p>${th[1]}</p><p>${th[2]}</p>`,
        actions: [
          { means: 'The right point travels without the heat.', text: 'Share the point, skip the pile-on', cost: 3, effect: () => {   // B41: consequence line
            state.conviction -= 3;
            state.focus = Math.min(100, state.focus + 4);
            log('good', 'Truehodl, filtered', 'The correct part travels. The temperature stays at home. Focus +.');
          }},
          { means: 'Plebs squabble. Outsiders get a reason to doubt.', text: 'Let the infighting run', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 2);
            state.fud = Math.min(100, state.fud + 4);
            log('bad', 'Plebs argue about the argument', 'A week of Bitcoin Twitter arguing with itself. Outsiders conclude the plebs are unwell. FUD +.');
          }}
        ]
      });
    }
  },
  {
    id: 're-gigastack',
    when: s => s.month >= 96 && !s.satoshiActive, // B38: was s.month > 50; holdings-flexing is a 2017 bull-run thing
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Baron Gigastack announces a new, larger number',
         'No context. No chart. No explanation. Just a number, larger than the one before it, and the same three words underneath: "anyway, moving on."',
         'A financial journalist asks, politely, how this is mathematically possible given the current circulating supply. Baron Gigastack thanks her for the question and does not answer it.'],
        ['Baron Gigastack claims a transaction settled before Bitcoin existed',
         'The timestamp, when pressed, is "approximate." The block height, when pressed further, is "symbolic." Baron Gigastack seems mildly disappointed that anyone needed either detail explained.',
         'A cryptographer live-posts a technical rebuttal, nine parts, very thorough. Baron Gigastack likes the thread. Does not reply to it. Posts a new number an hour later.'],
        ['Baron Gigastack\'s holdings figure now exceeds the planet\'s entire known gold supply, converted',
         'The conversion rate used is, according to a forensic pleb, "aspirational." Baron Gigastack has not specified which exchange, custodian, or universe the holdings are held in.',
         'Asked for proof of reserves, Baron Gigastack replies with a single word: "anyway." The word is doing a great deal of work.'],
        ['A reporter finally gets Baron Gigastack on a call',
         'The call is scheduled for fifteen minutes. It runs eleven. Nine of those minutes are Baron Gigastack calmly restating the number, slightly larger than last time, in a slightly different currency.',
         'The reporter asks the follow-up question three separate ways. Baron Gigastack answers a question nobody asked, about an entirely different, equally large number, with total warmth.'],
        // B33: not before Jan 2017 (years of growth since his older claims); B38: now Jan 2019, since he first appears in 2017
        variantFrom(120, ['Baron Gigastack\'s number briefly matches a real, plausible figure', // B38: was variantFrom(96
         'For one afternoon, due to nothing but Bitcoin\'s own growth and the sheer passage of time, one of his older claims drifts into the realm of the theoretically possible. Plebs point this out, delighted.',
         'Baron Gigastack does not mention it, claim vindication, or acknowledge the coincidence in any way. The next day\'s number is larger again, and just as unverifiable as ever.']),
        // B33: not before Jan 2018 (digital-asset hearings)
        variantFrom(108, ['Baron Gigastack is asked to appear before a panel on digital asset holdings',
         'He accepts warmly. He arrives on time. He is sworn in. He states his holdings figure, under oath, with exactly the same flat sincerity as always.',
         'The panel has no further questions. Nobody is quite sure whether that\'s because they believe him or because nobody can think what the follow-up would even be.'])
      ];
      const [gsIdx, gs] = pickVariant('gigastack', variants);
      modal({
        cat: '◉ Baron Gigastack',
        title: gs[0],
        body: charIntro('gigastack') + `<p>${gs[1]}</p><p>${gs[2]}</p>`,
        actions: [
          { means: 'Verify, don\'t trust. The principle holds.', text: 'Fact-check him publicly (cost 4)', cost: 4, effect: () => {   // B41: consequence line
            state.conviction -= 4;
            state.focus = Math.min(100, state.focus + 3);
            log('good', 'Gigastack fact-checked', 'The maths still doesn\'t work. He posts a new number anyway.');
          }},
          { means: 'Unchecked claims spread and critics gain ammunition.', text: 'Let the number ride, it\'s funny', cost: 0, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.focus = Math.max(0, state.focus - 2);
            state.fud = Math.min(100, state.fud + 3);
            log('neutral', 'Gigastack unchecked', 'The number spreads uncritically. Somewhere, a newcomer believes it.');
          }}
        ]
      });
    }
  },

  // === B13 -- THE VANTAGE TWINS: always a unit, always a talking point ===
  {
    id: 're-vantage-twins',
    when: s => s.month > 81 && !s.satoshiActive,   // B47: was s.month > 90; opens Oct 2015 (when their exchange opened) to fill the 2015 quiet stretch the removed pools used to break (pace target)
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        // B33: not before Jan 2022 (crypto PACs)
        variantFrom(156, ['The Vantage twins announce Sound Money Now PAC\'s newest donation',
         'Both twins appear on screen, identically dressed, identically lit. Asked which candidate they\'re backing, they answer, in perfect unison: "we\'re backing financial freedom for the next generation."',
         'It is later revealed the PAC funded both candidates in the same race. A spokesperson (one of the twins, or possibly both, it is unclear) calls this "supporting democracy at every level."']),
        ['A journalist asks the Vantage twins a direct regulatory question',
         'The question is specific, technical, and about Ledgerline\'s own licensing status. Both twins nod, warmly, and answer with a talking point about financial freedom for the next generation.',
         'The journalist tries rephrasing the question four times. Four times, financial freedom. The next generation is thanked once more on the way out.'],
        ['The Vantage twins launch a Ledgerline ad campaign built entirely around trust',
         'The ad features them walking in slow motion, in matching suits, toward the camera. The voiceover uses the word "trust" six times in thirty seconds.',
         'A pleb reads Ledgerline\'s actual terms of service. Section 14, in dense grey text, quietly reserves the right to freeze withdrawals "at the company\'s sole discretion." The ad campaign does not mention Section 14.'],
        ['The Vantage twins are interviewed together about their origin story',
         'They tell it in perfect alternating sync, each twin finishing the other\'s sentence, about a college social-scrapbook app idea, a lawsuit, a settlement, and "believing early." It is polished to a shine.',
         'A pleb in the replies asks which twin actually had the idea. Neither answers. Both smile. The interview moves on to financial freedom for the next generation.'],
        // B33: not before Jan 2022 (crypto PACs)
        variantFrom(156, ['Sound Money Now PAC funds a candidate who has never mentioned Bitcoin',
         'Asked why, the Vantage twins explain, in unison, that the candidate "aligns with our values around financial freedom for the next generation." The candidate\'s actual platform is about municipal zoning.',
         'The candidate wins. Nobody at Ledgerline is quite sure what, if anything, was actually accomplished. The press release calls it "a landmark moment for the movement."']),
        ['The Vantage twins are asked to introduce themselves individually for a legal filing',
         'Both attempt it. Both produce, word for word, the identical answer: a summary of the origin story, a mention of financial freedom for the next generation, and no biographical detail that would tell them apart.',
         'The lawyer explains this does not, technically, satisfy an individual-disclosure requirement. The Vantage twins, in unison, thank her for the feedback and change nothing.']
      ];
      const [vtIdx, vt] = pickVariant('vantage-twins', variants);
      modal({
        cat: '◉ The Vantage Twins',
        title: vt[0],
        body: charIntro('vantage-twins') + `<p>${vt[1]}</p><p>${vt[2]}</p>`,
        actions: [
          { means: 'Names the spin. Substance over polish.', text: 'Call out the talking-point deflection (cost 5)', cost: 5, effect: () => {   // B41: consequence line
            state.conviction -= 5;
            state.focus = Math.min(100, state.focus + 4);
            log('good', 'Vantage twins pressed', 'The deflection is named publicly. They smile through it. Focus +.');
          }},
          { means: 'Polish beats substance. Principles slip, doubt grows.', text: 'Nod along, it plays well on stage', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 4);
            state.fud = Math.min(100, state.fud + 3);
            log('bad', 'Talking points win the room', 'Polish substitutes for substance again. Focus -.');
          }}
        ]
      });
    }
  },

  // === B13 -- DR. RUTHERFORD SPRAWL: the grudge, the sprawl, the clone ===
  {
    id: 're-sprawl',
    when: s => s.month > 110 && !s.satoshiActive,
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Dr Rutherford Sprawl is asked a simple technical question',
         'The question is about block times. The answer begins with block times and ends, eleven minutes later, at the founding group chat, the fox, the wolf, and "what was actually said that night."',
         'The interviewer tries to move on. Dr. Sprawl has one more thing to add about the group chat. He always has one more thing to add about the group chat.'],
        // B33: not before Jan 2023 (AI clones)
        variantFrom(168, ['Dr Rutherford Sprawl announces his AI clone will handle his email',
         'The clone is trained on a decade of his own writing. Early reviews note it is "more concise" and "answers the actual question asked," which several colleagues find pointed.',
         'Dr. Sprawl calls this "a huge step for scalable thought leadership." The clone, asked for comment, declines, citing a scheduling conflict.']),
        ['Dr Rutherford Sprawl announces a new venture with nothing to do with blockchain',
         'The venture is a self-driving lawnmower company. He frames it as "the natural next step" in a vision nobody present can quite reconstruct the previous steps of.',   // B38: lawnmower, not submarine (Fleecington owns the submarine)
         'Asked how it relates to his blockchain platform, he pivots, within one sentence, back to the founding group chat. The lawnmower is not mentioned again.'],   // B38
        // B33: not before Jan 2023 (AI clones)
        variantFrom(168, ['Dr Rutherford Sprawl\'s AI clone gives a keynote in his place',
         'The clone is, by every account, better received. It is warmer, funnier, and notably does not bring up the founding group chat once.',
         'Dr. Sprawl watches the recording afterward. He is visibly proud. He is also, very slightly, visibly not thrilled. He mentions the group chat twice in the car home.']),
        // B33: not before May 2021 (digital-ID pilot with a small country)
        variantFrom(148, ['Dr Rutherford Sprawl lists his current ventures in one breath at a conference',
         'The list now includes the rival platform, the self-driving lawnmower company, a Stoic-philosophy-and-blockchain-governance podcast, a digital-ID pilot with a small country nobody in the audience can name, and, new this year, an advisory role on Mars terraforming.',   // B38: lawnmower, not submarine
         'He delivers all five without pausing for breath or applause. The audience is not entirely sure any two of them are related. Neither, privately, is he.']),
        // B33: not before Jan 2023 (AI clones)
        variantFrom(168, ['Dr Rutherford Sprawl\'s AI clone is asked about the founding group chat in an interview',
         'The clone answers with genuine grace: it was a long time ago, everyone was young, tempers ran high over a mascot, and it\'s time to let it go.',
         'Dr. Sprawl watches the clip later. He does not let it go. He brings it up at the very next opportunity, slightly annoyed that the clone handled it better than he ever has.'])
      ];
      const [spIdx, sp] = pickVariant('sprawl', variants);
      modal({
        cat: '◉ Dr Rutherford Sprawl',
        title: sp[0],
        body: charIntro('sprawl') + `<p>${sp[1]}</p><p>${sp[2]}</p>`,
        actions: [
          { means: 'Brings the talk back to what matters.', text: 'Point out the tangent, gently (cost 4)', cost: 4, effect: () => {   // B41: consequence line
            state.conviction -= 4;
            state.focus = Math.min(100, state.focus + 4);
            log('good', 'Sprawl redirected', 'The conversation returns to the actual topic. Briefly. Focus +.');
          }},
          { means: 'Nobody learns anything. Doubt fills the gap.', text: 'Let him finish the group chat story', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 3);
            state.fud = Math.min(100, state.fud + 2);
            log('neutral', 'Sprawl derails again', 'The tangent runs its course. Nobody learned anything about block times.');
          }}
        ]
      });
    }
  },

  // === B13 -- CASSIUS DOWNTURN: smug, warm, permanently vindicated ===
  {
    id: 're-downturn',
    when: s => s.month >= 120 && !s.satoshiActive, // B38: was s.month > 40; the Bitcoin-plus-crash course author is a 2019 to 2021 archetype
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Cassius Downturn responds to a minor market dip with a familiar phrase',
         '"I did say," he says, warmly, unhurried, before referencing the Great Renormalisation of 2011, a prediction nobody present remembers him making, because he did not, in fact, make it.',   // B40 audit finding 11: UK spelling
         'A pleb checks. There is no record of a Great Renormalisation of 2011. Cassius Downturn is not troubled by this. He was not wrong. He was early.'],   // B40 audit finding 11: UK spelling
        ['A young pleb sincerely asks Cassius Downturn which of his predictions came true',
         'He answers warmly, at length, for several minutes, with great charm and total confidence, touching on at least four decades and zero specific outcomes.',
         'The pleb, thoroughly charmed, forgets to follow up. Cassius Downturn considers this a successful exchange, which, by his own standards, it was.'],
        ['Cassius Downturn publishes book number twenty-two',
         'The title is "Sound Money, Soft Apocalypse." The cover features a sunset over what is either a city skyline or a smouldering ruin, deliberately unclear.',
         'The book contains, once again, forty years of the same core thesis, restated with new charts. Sales are, once again, extremely healthy. He seems delighted rather than surprised.'],
        ['Cassius Downturn is invited onto a financial news panel about interest rates',
         'He listens patiently to the other panellists. When his turn comes, he smiles, says "I did say," and gently steers the entire segment toward the Y2K Debt Reckoning, which also did not happen.',
         'The host tries to reclaim the segment. Cassius Downturn is unfailingly polite about not letting her.'],
        ['A genuine downturn arrives and Cassius Downturn is, for once, almost right',
         'The numbers move in a direction that, loosely, gestures at something he has been saying for years. He is warm, gracious, and quietly, thoroughly delighted.',
         'Within the same breath he pivots to an entirely new, unrelated prediction about the coming decade. The old one, briefly and almost correct, is already yesterday\'s news to him.'],
        // B33: not before Nov 2017 (Quitman after the fork)
        variantFrom(state.introducedChars.has('quitman') ? 106 : Infinity, ['Cassius Downturn and Rage Quitman appear on the same panel', // B38: and only once Quitman has been introduced
         'Quitman is screaming, in caps lock, metaphorically, about market manipulation. Cassius Downturn nods along warmly, agrees with none of the specifics, and somehow ends up looking like the reasonable one.',
         'Neither man is right about the thing he thinks he\'s right about. Only one of them is enjoying it.'])
      ];
      const [cdIdx, cd] = pickVariant('downturn', variants);
      modal({
        cat: '◉ Cassius Downturn',
        title: cd[0],
        body: charIntro('downturn') + `<p>${cd[1]}</p><p>${cd[2]}</p>`,
        actions: [
          { means: 'Checks the record. Evidence beats vibes.', text: 'Politely point out the forty-year track record (cost 4)', cost: 4, effect: () => {   // B41: consequence line
            state.conviction -= 4;
            state.focus = Math.min(100, state.focus + 3);
            log('good', 'Downturn\'s record checked', 'The track record, examined closely, is mostly vibes. He remains serene. Focus +.');
          }},
          { means: 'Harmless. The community ends up slightly steadier.', text: 'Let him have his moment', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.min(100, state.focus + 1);
            log('neutral', 'Downturn enjoys himself', 'Harmless smugness. Nobody\'s worse off. Mildly, somehow, better.');
          }}
        ]
      });
    }
  },

  // === B13 -- HALVAR SUNDER: purely positive, warm homage, no satirical edge ===
  {
    id: 're-sunder',
    when: s => s.month > 107 && !s.satoshiActive && s.focus > 55, // B33: was s.month > 60 && !s.satoshiActive && s.focus > 55; Bitcoin philosopher-podcaster archetype from 2018
    weight: 1,
    minGap: 22,
    fire: () => {
      const variants = [
        ['Halvar Sunder answers a panicked pleb\'s question with a single, calm sentence',
         'The pleb is mid-spiral about a red candle. Halvar Sunder listens fully, then says, quietly: "the chain doesn\'t know what day it is. Only you do."',
         'The pleb doesn\'t reply immediately. Something about it lands anyway. The thread goes quiet, in a good way.'],
        ['Halvar Sunder\'s band plays an unannounced set at a conference afterparty',
         'Nobody expected it. Someone hands him a guitar as a joke. The joke stops being a joke after the first verse. By the second song, the whole room has stopped talking.',
         'It is, by any honest account, genuinely great. Phones come out, not to mock, but to record. Somebody\'s night is made.'],
        // B33: after Prattsworth's flip his place goes to a meetup teacher (was always Prattsworth)
        // B38: and also while Prattsworth has not been introduced yet (the next line's condition)
        [`Halvar Sunder co-hosts a self-custody workshop with ${(state.flags.has('slop-flipped') || !state.introducedChars.has('prattsworth-hero')) ? 'a quiet teacher from the local meetup' : 'Merlin Prattsworth'}`, // B38
         'Two genuinely good teachers, in one room, patiently walking a dozen newcomers through their first seed phrase. Nobody rushes. Nobody condescends.',
         'A newcomer, backing up her keys for the first time, says it\'s the first time anyone\'s explained any of this like it mattered that she understood it, not just that she did it.'],
        // B33: not before Jan 2019 (21-themed philosophy books)
        variantFrom(120, ['Halvar Sunder publishes his latest book, "Twenty-One Meditations"',
         'Twenty-one short chapters, each built around a single idea. No chart, no price prediction, no urgency. Readers report finishing it slower than they expected, on purpose.',
         'A pleb writes in to say chapter fourteen changed how she thinks about saving. He replies, personally, briefly, and warmly. He always does.']),
        ['Halvar Sunder\'s podcast, The Halving Point, releases its quietest episode yet',
         'No guest. Just him, for twenty minutes, on patience. It becomes, unexpectedly, the most shared episode of the year.',
         'Somewhere, a listener stops checking the price for the first time in months. He\'ll never know it happened. That\'s rather the point of what he said.'],
        // B33: not before Jan 2021 (a decade of running a node)
        variantFrom(144, ['Halvar Sunder reflects, late in a strong run, on how far things have come',
         'He doesn\'t take credit. He never does. He just says it was worth doing properly, and that the plebs who did the quiet, unglamorous work deserve the credit history will eventually get around to giving them.',
         'Somewhere, a pleb who ran a node for a decade without ever posting about it reads this and, for the first time, feels seen.'])
      ];
      const [hsIdx, hsv] = pickVariant('sunder', variants);
      modal({
        cat: '◉ Halvar Sunder',
        title: hsv[0],
        body: charIntro('sunder') + `<p>${hsv[1]}</p><p>${hsv[2]}</p>`,
        actions: [
          { means: 'Low time preference sinks in deeper.', text: 'Sit with what he said for a while (cost 3)', cost: 3, effect: () => {   // B41: consequence line
            state.conviction -= 3;
            state.focus = Math.min(100, state.focus + 5);
            log('good', 'A quiet moment lands', 'Halvar Sunder, doing what he does. Focus +.');
          }},
          { means: 'A small warmth. Patience gains a little ground.', text: 'Smile, and move on', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.min(100, state.focus + 2);
            log('good', 'A small warmth', 'Nothing dramatic. Just a good moment in an often-loud world.');
          }}
        ]
      });
    }
  },

  // === B13 -- REX GRANDVIEW: everything is the whole story ===
  {
    id: 're-grandview',
    when: s => s.month > 107 && !s.satoshiActive, // B33: was s.month > 70 && !s.satoshiActive; macro podcaster-and-fund archetype from 2018
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Rex Grandview frames a single pleb\'s meme as the whole story',
         'The meme has fourteen likes. On The Grandview Report, it is described as "the moment historians will point to." He says this with complete sincerity.',
         'The pleb who made the meme is bewildered, then delighted, then slightly worried about the responsibility now apparently resting on fourteen likes.'],
        // B33: not before Aug 2020 (Stackhausen exists)
        variantFrom(state.flags.has('stackhausen-debut') ? 139 : Infinity, ['Rex Grandview interviews Maximilian Stackhausen on The Grandview Report', // B38: and only after his debut
         'Stackhausen mentions the 4:17am timestamp. Rex Grandview calls this "a masterclass in conviction" and pivots, within one sentence, to how it fits the grand arc of monetary history.',
         'Stackhausen, for once, doesn\'t get a word in about castle walls. He seems mildly delighted regardless. "That\'s the whole story," Rex Grandview concludes, of an interview that was mostly him talking.']), // B38: distance fix (emperors became castle walls)
        ['Manifest Capital makes an investment that briefly looks prescient',
         'For six weeks, it looks like genius. Rex Grandview writes three newsletter editions about the vision behind it.',
         'By month seven it quietly stops mattering. The newsletter frames the outcome, whatever it turned out to be, as further proof of the thesis. "That\'s the whole story," he says, unbothered by which story it actually turned out to be.'],
        ['Rex Grandview declares a minor regional adoption tick the start of the endgame',
         'A single country\'s central bank adds a footnote about Bitcoin to an obscure quarterly report. On The Grandview Report, this is "the beginning of the end of the old system."',
         'It was, in fact, a footnote. He is unbothered by this distinction. He was, he explains, always talking about the arc, not the footnote.'],
        ['Rex Grandview\'s newsletter, The Long Arc, predicts the next decade in one paragraph',
         'The paragraph is extremely confident and only very lightly falsifiable. Subscribers report feeling reassured without being entirely sure why.',
         'A pleb points out the prediction is broad enough to be true of almost any outcome. Rex Grandview thanks him for engaging deeply with the material.'],
        ['Rex Grandview is asked what happens if he\'s simply wrong',
         'He pauses, genuinely, for the first time in the interview. Then he smiles and says that being early isn\'t the same as being wrong, and that\'s the whole story, actually.',
         'The interviewer does not get a real answer. Neither, really, does he. Both seem completely satisfied with this outcome.']
      ];
      const [rgIdx, rg] = pickVariant('grandview', variants);
      modal({
        cat: '◉ Rex Grandview',
        title: rg[0],
        body: charIntro('grandview') + `<p>${rg[1]}</p><p>${rg[2]}</p>`,
        actions: [
          { means: 'The story stays honest and grounded.', text: 'Push back on the framing (cost 3)', cost: 3, effect: () => {   // B41: consequence line   // B42: stock phrase rewritten
            state.conviction -= 3;
            state.focus = Math.min(100, state.focus + 3);
            log('good', 'Grandview questioned', 'The footnote is put back in its place. For now. Focus +.');
          }},
          { means: 'Spirits rise, but the hype drifts from evidence.', text: 'Let the grand arc stand, it\'s good for morale', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 2);
            state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.2);
            state.vibesTimer = 3;
            log('neutral', 'The arc continues', 'Confidence, untethered from evidence, still spreads. Vibes +.');
          }}
        ]
      });
    }
  },

  // === B13 -- MAXIMO FLEECINGTON: high sensitivity -- see Character Bible B13 entry ===
  // Every substitution in this pool (product name, flex-purchase item, legal-trouble beat,
  // no net worth/philanthropy/residence detail) follows the Bible's exhaustive
  // Distance-from-reality notes exactly. Do not add real-world specifics here.
  {
    id: 're-fleecington',
    when: s => s.month > 130 && !s.satoshiActive,
    weight: 1,
    minGap: 24,
    fire: () => {
      const variants = [
        ['Maximo Fleecington launches Vaultspring, promising absurd yields',
         'The pitch is simple: deposit your Bitcoin, fire your banker, and earn a yield that no traditional institution could ever sustainably offer. Maximo Fleecington says the word "sustainably" with total confidence.',
         'Deposits pour in. The marketing budget is enormous. Somewhere, a due-diligence pleb asks how the yield is actually generated. The answer is several paragraphs long and explains nothing.'],
        ['Maximo Fleecington raises Vaultspring\'s promised yield again',
         'It is now, by any honest accounting, mathematically difficult to sustain. He announces the new number at a conference, to applause, wearing a jacket that costs more than most attendees\' first Bitcoin purchase.',
         '"Fire your banker," he says, again, to more applause. Nobody in the room asks where the yield actually comes from. It is, increasingly, not a question anyone wants the answer to.'],
        ['Maximo Fleecington unveils his latest flex: a decommissioned submarine, moored as a guest room',
         'It is, undeniably, an enormous submarine. Guests are invited to stay the night in what was once a torpedo room. Maximo Fleecington calls it "a statement about what\'s possible when you bet on yourself."',
         'A journalist asks, gently, how a yield platform generates enough revenue to buy a submarine. Maximo Fleecington\'s answer involves the word "ecosystem" four times and the word "submarine" zero.'],
        ['Maximo Fleecington dismisses a skeptical research report',
         'The report raises specific, technical questions about where Vaultspring\'s yield actually originates. Maximo Fleecington calls the authors "enemies of ordinary people trying to fire their bankers."',
         'The report\'s questions are not answered. The applause, this time, is slightly thinner than before.'],
        ['Vaultspring collapses overnight',
         'The promised yields, it turns out, were being paid out of new depositors\' own money the entire time. Withdrawals freeze without warning. The submarine is, briefly, the least of anyone\'s concerns.',
         'A generic financial regulator opens an investigation. Maximo Fleecington is not immediately available for comment. "Fire your banker" trends, bitterly, for entirely different reasons than intended.'],
        ['Maximo Fleecington is eventually located and brought before a court',
         'The jurisdiction is not specified. The charges are not detailed. The game, quite deliberately, does not dramatize any of it. What matters is simpler: the promises finally caught up with him.',
         'Depositors are left holding a fraction of what they put in. The submarine, unrelated to any of it now, sits in a marina somewhere, slowly becoming somebody else\'s problem.']
      ];
      const [mfIdx, mf] = pickVariant('fleecington', inSequence(variants)); // B33: drawn in order (launch before collapse)
      modal({
        cat: '⚠ Maximo Fleecington',
        title: mf[0],
        body: charIntro('fleecington') + `<p>${mf[1]}</p><p>${mf[2]}</p>`,
        actions: [
          { means: 'Exposes the yield scheme. Some depositors escape.', text: 'Publish the numbers that don\'t add up (cost 6)', cost: 6, effect: () => {   // B41: consequence line
            state.conviction -= 6;
            state.focus = Math.min(100, state.focus + 5);
            log('good', 'Fleecington questioned', 'The yield maths gets real scrutiny. Some depositors pull out early, wiser for it.');   // B45 review: UK English
          }},
          { means: 'More coins pour into the trap. Doubt follows.', text: 'Let the yield keep climbing', cost: 0, effect: () => {   // B41: consequence line
            state.focus = Math.max(0, state.focus - 5);
            state.fud = Math.min(100, state.fud + 3);
            log('bad', 'Vaultspring unchecked', 'More deposits flow in. The submarine gets a fresh coat of paint.');
          }}
        ]
      });
    }
  },
  // === TEST ECHOES (B24): consequences of resolved Tests, 12+ months later ===
  {
    id: 're-test-echoes',
    when: s => s.month >= PRESENT_MONTH && eligibleTestEchoes(s).length > 0,
    weight: 2,
    minGap: 10,
    fire: () => fireTestEcho()
  },
];

// ============================================================
// THE MENU (B32, 2026-11-17): one purchasable list, UPGRADES. Every track level
// and every fork side is one entry, tagged with tab ('spread' | 'principles' |
// 'defences'), track (a TRACKS id) and level (1 to 3). Level n requires level
// n-1. Fork sides are linked by the one exclusivity mechanism, `excludes`.
// Kept upgrade ids keep their cost, gate and effects; new levels read their
// numbers from B32_TUNING.LEVELS. Every fire() adds its own id to
// state.unlocks, which is how ownership is read everywhere.
// REGIONAL_ACTIONS was removed in B32: the map now plays itself.
// ============================================================

// A month gate for a menu level: buyable once Satoshi has stepped away and the
// month has reached `from`, plus an optional extra condition. The gate carries
// its month and condition so the menu can show the real unlock year, and so an
// event can unlock a level early (ignoring the month, never the condition).
function monthGate(from, cond) {
  const g = s => !s.satoshiActive && s.month >= from && (!cond || cond(s));
  g.fromMonth = from;
  g.cond = cond || null;
  return g;
}
// Lightning exists only if SegWit won the blocksize wars (HISTORY 'lightning').
const needsLightning = s => s.flags.has('lightning');

// The shared fire() for a new level: applies its B32_TUNING.LEVELS numbers once.
function levelFire(id, logTitle, logBody) {
  return () => {
    const L = B32_TUNING.LEVELS[id];
    if (L.adoption) state.adoption = Math.min(100, state.adoption + L.adoption);
    if (L.focus) state.focus = Math.min(100, state.focus + L.focus);
    if (L.regions) state.regions.forEach(r => {
      if (L.regions.types.includes(r.type)) r.adoption = Math.min(100, r.adoption + L.regions.amount);
    });
    if (L.resist) Object.keys(L.resist).forEach(k => { state[k] = (state[k] || 0) + L.resist[k]; });
    state.unlocks.add(id);
    log('good', logTitle, logBody);
  };
}
const LV = B32_TUNING.LEVELS;

const UPGRADES = [
  // ==================== SPREAD ====================
  // --- Word of mouth ---
  {
    id: 'forum-culture',
    tab: 'spread', track: 'word-of-mouth', level: 1,
    name: 'Build the forum culture',
    era: 'Community // 2011',
    cost: 6,
    risk: 'low',
    desc: 'BitcoinTalk fills with cypherpunks, traders, and bewildered newcomers asking "how do I send Bitcoin to Mars".',
    impact: '+ Adoption, + Focus',
    when: monthGate(24),
    requires: [],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 2);
      state.focus = Math.min(100, state.focus + 4);
      state.unlocks.add('forum-culture');
      log('historic', 'Forum culture takes root', 'The plebs start finding each other online. The first memes are forged.');
    }
  },
  {
    id: 'wom-meetups',
    tab: 'spread', track: 'word-of-mouth', level: 2,
    name: 'Local meetups',
    cost: LV['wom-meetups'].cost,
    desc: 'You\'ve sent the forum link. You\'ve sent the whitepaper link they won\'t read. Now you just talk, above a pub, slowly, repeatedly, forever.', // B38: was "sent the chart" (opens Sep 2011, before price charts were news)
    impact: '+ Adoption, a little every month. + Focus',
    when: monthGate(LV['wom-meetups'].from),
    requires: ['forum-culture'],
    fire: levelFire('wom-meetups', 'Meetups everywhere', 'Grassroots gatherings in a thousand back rooms. Slow compound. Some plebs return convinced.')
  },
  {
    id: 'wom-media',
    tab: 'spread', track: 'word-of-mouth', level: 3,
    name: 'Books and podcasts',
    cost: LV['wom-media'].cost,
    desc: 'Three-hour podcasts about the nature of money. A book with an orange cover on every shelf. Somebody\'s dad has read it twice and would like a word.',
    impact: '+ Adoption, a little every month. + Focus',
    when: monthGate(LV['wom-media'].from),
    requires: ['wom-meetups'],
    fire: levelFire('wom-media', 'The long-form era', 'Books, podcasts and very long threads. Number go up, but now with footnotes.')
  },
  // --- On-ramps ---
  {
    id: 'exchanges-emerge',
    tab: 'spread', track: 'on-ramps', level: 1,
    name: 'Let exchanges emerge',
    era: 'Liquidity // 2011-2013',
    cost: 10,
    risk: 'medium',
    desc: 'Trading desks pop up so normies can actually buy Bitcoin. Some will be glorious. Some will explode.',
    impact: '+ Adoption, + Conviction. Risk: exchange hacks',
    when: monthGate(22), // B33: was 30; exchanges were open before Satoshi could step away
    requires: [],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 5);
      state.conviction += 3;
      // (B32 tuning: the dead 'exchanges-emerged' flag was removed; owning this level is
      // what makes exchange hacks more likely, through eventWeight() in game.js.)
      state.unlocks.add('exchanges-emerge');
      log('historic', 'Exchanges live', 'Plebs can finally buy without meeting strangers in alleys. The exchange-hack era begins.');
    }
  },
  {
    id: 'onramp-p2p',
    tab: 'spread', track: 'on-ramps', level: 2,
    name: 'Peer-to-peer markets',
    cost: LV['onramp-p2p'].cost,
    desc: 'Trade with a stranger from the internet, escrowed by maths. Your counterparty has a five-star rating and a cat for an avatar.',
    impact: '+ Adoption, strongest in developed and emerging regions',
    when: monthGate(LV['onramp-p2p'].from),
    requires: ['exchanges-emerge'],
    fire: levelFire('onramp-p2p', 'Peer-to-peer markets open', 'OTC desks and peer-to-peer trading spread. No exchange to hack, just a lot of very polite strangers.')
  },
  {
    id: 'onramp-cash',
    tab: 'spread', track: 'on-ramps', level: 3,
    name: 'Cash-for-sats networks',
    cost: LV['onramp-cash'].cost,
    desc: 'Cash in an envelope, sats on a phone, a handshake in a car park. Plebs route around the ban.',
    impact: '+ Adoption. Regions under crackdown keep growing',
    when: monthGate(LV['onramp-cash'].from),
    requires: ['onramp-p2p'],
    fire: levelFire('onramp-cash', 'Cash-for-sats everywhere', 'Grey-market lifelines in every town. Crackdowns slow the paperwork, not the plebs.')
  },
  // --- Mobile wallets ---
  {
    id: 'mobile-revolution',
    tab: 'spread', track: 'mobile', level: 1,
    name: 'Mobile wallet revolution',
    era: 'Emerging Markets // 2018+',
    cost: 18,
    risk: 'medium',
    desc: 'Bitcoin in every pocket. Emerging markets leapfrog the banking system.',
    impact: '+ Adoption, strongest in emerging and pioneer regions. + Focus',
    when: monthGate(54), // B33: was 108; mobile wallets were common by 2013
    requires: [],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 9);
      state.focus = Math.min(100, state.focus + 2);
      state.regions.forEach(r => {
        if (r.type === 'emerging' || r.type === 'pioneer') {
          r.adoption = Math.min(100, r.adoption + 8);
        }
      });
      state.unlocks.add('mobile-revolution');
      log('historic', 'Mobile wallets dominant', 'Emerging markets adopt Bitcoin via phones. Banking, leapfrogged.');
    }
  },
  {
    id: 'mobile-offline',
    tab: 'spread', track: 'mobile', level: 2,
    name: 'Offline and SMS payments',
    cost: LV['mobile-offline'].cost,
    desc: 'Send sats by text message from a phone that also has a torch. No data plan required. The orange-pill is now in pockets.',
    impact: '+ Adoption, strongest in emerging and pioneer regions',
    when: monthGate(LV['mobile-offline'].from),
    requires: ['mobile-revolution'],
    fire: levelFire('mobile-offline', 'Sats by text message', 'Payments work without signal, data or a bank. Villages leapfrog the leapfrog.')
  },
  // --- Merchant payments ---
  {
    id: 'lightning-channels',
    tab: 'spread', track: 'merchants', level: 1, needsLightning: true,
    name: 'Open Lightning channels',
    era: 'Scaling // 2018+',
    cost: 20,
    risk: 'medium',
    desc: 'Instant Bitcoin payments at near-zero fees. The MoE thesis lives.',
    impact: '+ Adoption, + Focus. Opens the Lightning UX fork. Risk: rough early UX',
    when: monthGate(110, needsLightning),
    requires: [],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 7);
      state.focus = Math.min(100, state.focus + 4);
      // Risk: small chance of force-close drama, a little later in game time
      // (B32: was a real-time setTimeout of 3 s; now B32_TUNING.DELAY_LN_FORCE_CLOSE_MONTHS)
      if (Math.random() < 0.3) {
        scheduleDelayedEffect('ln-force-close', B32_TUNING.DELAY_LN_FORCE_CLOSE_MONTHS);
      }
      state.unlocks.add('lightning-channels');
      log('historic', 'Lightning channels open', 'Payments become instant. The MoE problem starts dissolving.');
    }
  },
  {
    id: 'merchant-tooling',
    tab: 'spread', track: 'merchants', level: 2, needsLightning: true,
    name: 'Push merchant tooling',
    era: 'Adoption // 2019+',
    cost: 22, // was 10 (B31 ladder: level 2 above level 1's 20; lowering level 1 to 8 instead pushed skilled Tests won to 92.4%, guard 85 to 92); 16 before the B32 follow-up
    risk: 'low',
    desc: 'Self-hosted Bitcoin payment processors. No middleman, no KYC.',
    impact: '+ Adoption, + Focus',
    when: monthGate(120, needsLightning),
    requires: ['lightning-channels'],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 5);
      state.focus = Math.min(100, state.focus + 6);
      state.unlocks.add('merchant-tooling');
      log('historic', 'Merchant tooling deployed', 'Self-hosted payment processors. Merchants accept Bitcoin without giving up custody.');
    }
  },
  {
    id: 'merchant-sats',
    tab: 'spread', track: 'merchants', level: 3, needsLightning: true,
    name: 'Pay in sats',
    cost: LV['merchant-sats'].cost,
    desc: 'Cafes, barbers and one very determined plumber price everything in sats. The till does the maths. The customer does the smug face.',
    impact: '+ Adoption, strongest in pioneer and developed regions. + Focus',
    when: monthGate(LV['merchant-sats'].from, needsLightning),
    requires: ['merchant-tooling'],
    fire: levelFire('merchant-sats', 'Priced in sats', 'Shops quote prices in sats. Merchants accept Bitcoin as money, not as a novelty.')
  },
  // --- Remittance corridors ---
  {
    id: 'remit-corridors',
    tab: 'spread', track: 'remittance', level: 1,
    name: 'Send-home corridors',
    cost: LV['remit-corridors'].cost,
    desc: 'A nurse abroad sends her wages home in ten minutes instead of ten days, and keeps the twelve percent the wire service used to take.',
    impact: '+ Adoption, strongest in emerging and pioneer regions',
    when: monthGate(LV['remit-corridors'].from),
    requires: [],
    fire: levelFire('remit-corridors', 'Send-home corridors open', 'Wages cross borders in minutes. The wire services issue a statement about "innovation".')
  },
  {
    id: 'remit-family',
    tab: 'spread', track: 'remittance', level: 2,
    name: 'Family-to-family networks',
    cost: LV['remit-family'].cost,
    desc: 'Cousins become on-ramps. Aunties become exchanges. Grandad still prefers cash, but has started asking about the fees.',
    impact: '+ Adoption, strongest in emerging and pioneer regions',
    when: monthGate(LV['remit-family'].from),
    requires: ['remit-corridors'],
    fire: levelFire('remit-family', 'Family networks spread', 'Families route money to each other directly. The orange-pill travels with the birthday money.')
  },
  // --- Home mining ---
  {
    id: 'mining-hobby',
    tab: 'spread', track: 'home-mining', level: 1,
    name: 'Hobby rigs',
    cost: LV['mining-hobby'].cost,
    desc: 'A small miner in the garage heats the house and secures the network. The cat sleeps on it. The cat is now a stakeholder.',
    impact: '+ Focus, + Adoption, strongest in petrostate and authoritarian regions',
    when: monthGate(LV['mining-hobby'].from),
    requires: [],
    fire: levelFire('mining-hobby', 'Hobby rigs hum', 'Home hashrate grows. Local stacks grow with it.')
  },
  {
    id: 'mining-stranded',
    tab: 'spread', track: 'home-mining', level: 2,
    name: 'Mining on stranded energy',
    cost: LV['mining-stranded'].cost,
    desc: 'Flared gas, curtailed wind, a forgotten dam. Miners turn wasted energy into blocks and the energy FUD into an awkward silence.',
    impact: '+ Focus, + Adoption, strongest in petrostate and authoritarian regions',
    when: monthGate(LV['mining-stranded'].from),
    requires: ['mining-hobby'],
    fire: levelFire('mining-stranded', 'Stranded energy mined', 'Wasted energy becomes hashrate. Hashrate decentralisation +.')
  },
  {
    id: 'mining-mobile',
    tab: 'spread', track: 'home-mining', level: 3,
    name: 'Mining moves with the energy',
    cost: LV['mining-mobile'].cost,
    desc: 'Shipping containers full of miners follow the cheap power from valley to valley. A crackdown just means a lorry, and the lorry keeps paying the locals.',
    impact: '+ Focus, + Adoption. Petrostate and authoritarian regions keep growing under crackdown',
    when: monthGate(LV['mining-mobile'].from),
    requires: ['mining-stranded'],
    fire: levelFire('mining-mobile', 'Hashrate on wheels', 'Miners chase the cheapest energy on the planet. Bans become a change of address.')
  },

  // --- Forks (either-or cards) ---
  {
    id: 'custodial-ln',
    tab: 'spread', track: 'lightning-ux', level: 1, fork: true, needsLightning: true,
    name: 'Bet on custodial Lightning UX',
    era: 'Trade-off // 2019+ // FORK',
    cost: 12,
    risk: 'high',
    desc: 'Big custodial Lightning apps. Onboarding becomes trivial. Custody becomes a vibe, not a fact.',
    impact: '+ Adoption. Compromise: Focus drains while active', // B38: renamed from CAPTURE
    when: monthGate(120, needsLightning),
    requires: ['lightning-channels'],
    excludes: ['sovereign-ln'],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 12);
      state.focus = Math.max(0, state.focus - 8);
      state.flags.add('custodial-ln-bet');
      state.unlocks.add('custodial-ln');
      log('neutral', 'Custodial LN onboarding live', 'Onboarding becomes painless. "Your keys" is now a slogan, not a fact.');
    }
  },
  {
    id: 'sovereign-ln',
    tab: 'spread', track: 'lightning-ux', level: 1, fork: true, needsLightning: true,
    name: 'Bet on sovereign Lightning UX',
    era: 'Trade-off // 2019+ // FORK',
    cost: 16,
    risk: 'medium',
    desc: 'Self-custodial Lightning wallets, automated channel management, plebs hold their own keys. Onboarding is harder. The keys are real.',
    impact: '+ Adoption, + Focus. Custody resistance grows',
    when: monthGate(120, needsLightning),
    requires: ['lightning-channels'],
    excludes: ['custodial-ln'],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 5);
      state.focus = Math.min(100, state.focus + 7);
      state.custodyResist = (state.custodyResist || 0) + 0.2;
      state.flags.add('sovereign-ln-bet');
      state.unlocks.add('sovereign-ln');
      log('historic', 'Sovereign Lightning wins the UX race', 'Self-custodial wallets get good enough for normies. The keys stay where they belong.');
    }
  },
  {
    id: 'nation-state-game',
    tab: 'spread', track: 'endgame', level: 1, fork: true,
    name: 'Play the nation state game',
    era: 'Geopolitics // 2025+ // FORK',
    cost: 26,
    risk: 'high',
    desc: 'Push governments to hold Bitcoin reserves. Strategic Reserves become a thing.',
    impact: '+ Adoption, + Reserve nations. Compromise: Focus drains while active', // B38: renamed from CAPTURE
    when: monthGate(190),
    requires: [],
    excludes: ['circular-economies'],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 14);
      state.focus = Math.max(0, state.focus - 6); // tuned with the simulator on 2026-11-17 (was no Focus cost)
      state.nations += 4;
      state.flags.add('nation-state-bet');
      state.unlocks.add('nation-state-game');
      log('historic', 'Nation states stack', 'Strategic reserves form. Bitcoin becomes geopolitical infrastructure. The genie leaves the bottle.');
    }
  },
  {
    id: 'circular-economies',
    tab: 'spread', track: 'endgame', level: 1, fork: true,
    name: 'Build circular economies',
    era: 'Grassroots // 2025+ // FORK',
    cost: 26,
    risk: 'medium',
    desc: 'Beach towns, townships, a hundred local economies where sats circulate as money instead of sitting in treasuries. Bottom-up instead of top-down.',   // B45 sweep: real name or brand replaced
    impact: '+ Adoption, strongest in pioneer and emerging regions. + Focus',
    when: monthGate(190),
    requires: [],
    excludes: ['nation-state-game'],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 8);
      state.focus = Math.min(100, state.focus + 8);
      state.regions.forEach(r => {
        if (r.type === 'pioneer' || r.type === 'emerging') r.adoption = Math.min(100, r.adoption + 10);
      });
      state.nations += 1;
      state.flags.add('circular-bet');
      state.unlocks.add('circular-economies');
      log('historic', 'Circular economies bloom', 'Sats circulate as actual money in a hundred local economies. No press conference. No gold pen. Just commerce.');
    }
  },

  // ==================== PRINCIPLES ====================
  // --- Run a node ---
  {
    id: 'spin-up-nodes',
    tab: 'principles', track: 'nodes', level: 1,
    name: 'Spin up the first pleb nodes',
    era: 'Network // 2011',
    cost: 8,
    risk: 'low',
    desc: 'Plebs run their own nodes from spare laptops. The network gets more peers.',
    impact: '+ Focus. Capture resistance grows',
    when: monthGate(24),
    requires: [],
    fire: () => {
      state.focus = Math.min(100, state.focus + 5);
      state.captureResist = (state.captureResist || 0) + 0.1;
      state.unlocks.add('spin-up-nodes');
      log('historic', 'First pleb nodes online', 'Plebs run nodes from spare laptops. The network grows beyond a handful of dev machines.');
    }
  },
  {
    id: 'nodes-box',
    tab: 'principles', track: 'nodes', level: 2,
    name: 'Node in a box',
    cost: LV['nodes-box'].cost,
    desc: 'Buy a tiny computer. Argue with it for forty minutes. Achieve sovereignty, or at least a very loud fan.',
    impact: '+ Focus. Capture resistance grows',
    when: monthGate(LV['nodes-box'].from),
    requires: ['spin-up-nodes'],
    fire: levelFire('nodes-box', 'Plebs spin up nodes', 'Node count climbs. Censorship resistance hardens. No corporate capture here.')
  },
  {
    id: 'nodes-street',
    tab: 'principles', track: 'nodes', level: 3,
    name: 'A node in every street',
    cost: LV['nodes-street'].cost,
    desc: 'A node hums behind every recycling bin. Neighbours compare block heights over the fence. Somebody names theirs Kevin.',
    impact: '+ Focus, a little every month. Capture resistance grows',
    when: monthGate(LV['nodes-street'].from),
    requires: ['nodes-box'],
    fire: levelFire('nodes-street', 'A node in every street', 'Nobody can count the nodes any more, which is rather the point.')
  },
  // --- Self-custody ---
  {
    id: 'make-custody-simple',
    tab: 'principles', track: 'self-custody', level: 1,
    name: 'Make self-custody simple',
    era: 'Custody // 2012-2013',
    cost: 12,
    risk: 'low',
    desc: 'Plebs get 12 words to back up their wealth. Banking from a notepad.',
    impact: '+ Adoption, + Focus. Capture resistance grows',
    when: monthGate(36),
    requires: [],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 4);
      state.focus = Math.min(100, state.focus + 5);
      state.captureResist = (state.captureResist || 0) + 0.15;
      state.unlocks.add('make-custody-simple');
      log('historic', 'Self-custody made simple', 'Twelve words. Plebs memorise their savings. Banks have no comment.');
    }
  },
  {
    id: 'hardware-wallets',
    tab: 'principles', track: 'self-custody', level: 2,
    name: 'Hardware wallet revolution',
    era: 'Custody // 2014+',
    cost: 16,
    risk: 'low',
    desc: 'Cold storage in a USB stick. Whales can self-custody without lawyers.',
    impact: '+ Adoption, + Focus. Custody resistance grows',
    when: monthGate(64), // B33: was 60; the first hardware wallets shipped in 2014
    requires: ['make-custody-simple'],
    fire: () => {
      state.adoption = Math.min(100, state.adoption + 5);
      state.focus = Math.min(100, state.focus + 8);
      state.custodyResist = (state.custodyResist || 0) + 0.3;
      state.unlocks.add('hardware-wallets');
      log('historic', 'Hardware wallets ship', 'Cold storage gets simple. Self-custody no longer requires a security clearance.');
    }
  },
  {
    id: 'multisig-everywhere',
    tab: 'principles', track: 'self-custody', level: 3,
    name: 'Multisig becomes normal',
    era: 'Custody // 2015+',
    cost: 18,
    risk: 'low',
    desc: 'Inheritance plans, business custody, 2-of-3 setups. The serious money learns to share keys.',
    impact: '+ Focus, + Adoption. Custody resistance grows',
    when: monthGate(108), // B33: was 72; multisig as a norm with inheritance plans, 2018
    requires: ['hardware-wallets'],
    fire: () => {
      state.focus = Math.min(100, state.focus + 7);
      state.adoption = Math.min(100, state.adoption + 3);
      state.custodyResist = (state.custodyResist || 0) + 0.2;
      state.unlocks.add('multisig-everywhere');
      log('historic', 'Multisig adoption climbs', 'Inheritance, business treasuries, brain-wallet recovery. Custody matures.');
    }
  },
  // --- Education ---
  {
    id: 'edu-whitepaper',
    tab: 'principles', track: 'education', level: 1,
    name: 'Read the whitepaper',
    cost: LV['edu-whitepaper'].cost,
    desc: 'Nine pages. Most people stop at the abstract. The ones who reach page nine never quite stop talking about it.',
    impact: '+ Focus, a little every month. Less harmful drift',
    when: monthGate(LV['edu-whitepaper'].from),
    requires: [],
    fire: levelFire('edu-whitepaper', 'Plebs read the whitepaper', 'All nine pages. Some of them twice. Future plebs being made.')
  },
  {
    id: 'edu-courses',
    tab: 'principles', track: 'education', level: 2,
    name: 'Free courses',
    cost: LV['edu-courses'].cost,
    desc: 'Long-tail education, slow but durable. Free evening classes on keys, fees and why the number is twenty-one million.',
    impact: '+ Focus, a little every month. Less harmful drift',
    when: monthGate(LV['edu-courses'].from),
    requires: ['edu-whitepaper'],
    fire: levelFire('edu-courses', 'Free courses everywhere', 'Bitcoin education programmes in a hundred languages. The questions get better.')
  },
  {
    id: 'edu-schools',
    tab: 'principles', track: 'education', level: 3,
    name: 'Taught in schools',
    cost: LV['edu-schools'].cost,
    desc: 'A maths teacher adds a lesson on money. The class learns about inflation by watching the price of the tuck shop.',
    impact: '+ Focus, a little every month. Less harmful drift',
    when: monthGate(LV['edu-schools'].from),
    requires: ['edu-courses'],
    fire: levelFire('edu-schools', 'Taught in schools', 'A generation learns what money is before it learns to spend it.')
  },
  // --- Privacy ---
  {
    id: 'privacy-tools',
    tab: 'principles', track: 'privacy', level: 1,
    name: 'Push privacy tools',
    era: 'Resistance // 2018+',
    cost: 22,
    risk: 'medium',
    desc: 'Privacy-preserving wallets and coin mixing. Plebs reclaim financial privacy.',
    impact: '+ Focus, a little every month. Opens authoritarian regions',
    when: monthGate(84), // B33: was 110; mixing tools from 2015
    requires: [],
    fire: () => {
      state.focus = Math.min(100, state.focus + 10);
      state.unlocks.add('privacy-tools');
      // B32: was a real-time setTimeout of 4 s; now B32_TUNING.DELAY_PRIVACY_PUSHBACK_MONTHS of game time
      if (Math.random() < 0.4) {
        scheduleDelayedEffect('privacy-pushback', B32_TUNING.DELAY_PRIVACY_PUSHBACK_MONTHS);
      }
      log('historic', 'Privacy tools widespread', 'Plebs reclaim financial privacy. The chain analysts grumble.');
    }
  },
  {
    id: 'privacy-default',
    tab: 'principles', track: 'privacy', level: 2,
    name: 'Private by default',
    cost: LV['privacy-default'].cost,
    desc: 'Wallets stop leaking your life story by default. The chain analysts downsize to a smaller office, then a cupboard.',
    impact: '+ Focus, a little every month',
    when: monthGate(LV['privacy-default'].from),
    requires: ['privacy-tools'],
    fire: levelFire('privacy-default', 'Private by default', 'Privacy stops being a setting and becomes the default. Surveillance gets expensive.')
  },

  // ==================== DEFENCES ====================
  // --- Cap culture ---
  {
    id: 'cap-know',
    tab: 'defences', track: 'cap-culture', level: 1,
    name: 'Know the number',
    cost: LV['cap-know'].cost,
    desc: 'Every pleb can recite it, slowly, on request, at weddings. Twenty-one million. Not one more.',
    impact: '+ Focus. Helps against: the four 21M cap Tests',
    when: monthGate(LV['cap-know'].from),
    requires: [],
    fire: levelFire('cap-know', 'Everyone knows the number', 'Twenty-one million becomes common knowledge, like the alphabet, but scarcer.')
  },
  {
    id: 'cap-festivals',
    tab: 'defences', track: 'cap-culture', level: 2,
    name: 'Cap festivals',
    cost: LV['cap-festivals'].cost,
    desc: 'Towns hold a yearly festival for a number that never changes. The highlight is a float. The float is also the number.',
    impact: '+ Focus. Helps against: the four 21M cap Tests',
    when: monthGate(LV['cap-festivals'].from),
    requires: ['cap-know'],
    fire: levelFire('cap-festivals', 'Cap festivals', 'The 21 million parade fills the streets. Nothing changes. That is the point.')
  },
  {
    id: 'cap-not-one-more',
    tab: 'defences', track: 'cap-culture', level: 3,
    name: 'Not one more',
    cost: LV['cap-not-one-more'].cost,
    desc: 'Three words, printed on mugs, shouted at hearings and hand-stitched onto the working group\'s welcome mat.',
    impact: '+ Focus. Helps against: the four 21M cap Tests',
    when: monthGate(LV['cap-not-one-more'].from),
    requires: ['cap-festivals'],
    fire: levelFire('cap-not-one-more', 'Not one more', 'The cap stops being a debate and becomes a reflex.')
  },
  // --- Filter discipline ---
  {
    id: 'filter-backing',
    tab: 'defences', track: 'filter-discipline', level: 1,
    name: 'Back the filtering nodes',
    cost: LV['filter-backing'].cost,
    desc: 'Send sats to whoever maintains the filtering implementations this week, which is usually two people and a dog. Cheap insurance against everyone agreeing for the wrong reasons.',
    impact: '+ Focus. Spam resistance grows. Helps against: the clean-block Test',
    when: monthGate(LV['filter-backing'].from),
    requires: [],
    fire: () => {
      levelFire('filter-backing', 'Filtering nodes backed', 'Implementation diversity grows. Plinth and Strainchain no longer set the agenda.')();   // B45 sweep: real name or brand replaced
      // B32: grants the long-dormant 'filtering-relay' unlock, so the 2023 Ordinals event rewards it.
      state.unlocks.add('filtering-relay');
    }
  },
  {
    id: 'spam-pushback',
    tab: 'defences', track: 'filter-discipline', level: 2,
    name: 'Push back on block spam',
    era: 'Resistance // 2024+',
    cost: 20,
    risk: 'medium',
    desc: 'Reject JPEGs and inscriptions at the relay level. Blocks stay for money.',
    impact: '+ Focus. Spam resistance grows. Helps against: the clean-block Test',
    when: monthGate(172),
    requires: ['filter-backing'],
    fire: () => {
      state.focus = Math.min(100, state.focus + 12);
      state.spamResist = (state.spamResist || 0) + 0.5;
      state.flags.add('spam-pushback');
      state.unlocks.add('spam-pushback');
      log('historic', 'Spam pushback deployed', 'Plebs reject the spam. Blocks stay for money, not monkey JPEGs.');
    }
  },
  // --- Key ownership ---
  {
    id: 'keys-not-yours',
    tab: 'defences', track: 'key-ownership', level: 1,
    name: 'Not your keys',
    cost: LV['keys-not-yours'].cost,
    desc: 'Four words on a sticker on every laptop at every meetup. The custodians would like a word. Nobody gives them one.',
    impact: '+ Focus. Helps against: the custodian chain choice and the CBDC bridge',
    when: monthGate(LV['keys-not-yours'].from),
    requires: [],
    fire: levelFire('keys-not-yours', 'Not your keys, not your coins', 'The slogan sticks. Withdrawals tick up. Custodians update their terms, nervously.')
  },
  {
    id: 'keys-withdrawal',
    tab: 'defences', track: 'key-ownership', level: 2,
    name: 'Withdrawal days',
    cost: LV['keys-withdrawal'].cost,
    desc: 'Once a year, everyone withdraws to their own keys at once, just to check the coins are really there. Some years, they are not.',
    impact: '+ Focus. Helps against: the custodian chain choice and the CBDC bridge',
    when: monthGate(LV['keys-withdrawal'].from),
    requires: ['keys-not-yours'],
    fire: levelFire('keys-withdrawal', 'Withdrawal day', 'A worldwide withdrawal drill. The custodians that pass are trusted a little more. The others are found out.')
  },
  // --- Decentralised mining ---
  {
    id: 'mining-pool-hopping',
    tab: 'defences', track: 'decentralised-mining', level: 1,
    name: 'Pool hopping',
    cost: LV['mining-pool-hopping'].cost,
    desc: 'Miners switch pools the moment one gets too big or too chummy with a regulator. Loyalty lasts exactly one difficulty adjustment.',
    impact: '+ Focus. Helps against: licensed nodes and the AI soft fork',
    when: monthGate(LV['mining-pool-hopping'].from),
    requires: [],
    fire: levelFire('mining-pool-hopping', 'Miners hop pools', 'No pool stays big for long. Hashrate keeps moving.')
  },
  {
    id: 'mining-pool-revolt',
    tab: 'defences', track: 'decentralised-mining', level: 2,
    name: 'Mining pool revolt',
    era: 'Decentralisation // 2022+',
    cost: 18, // was 28 (B32 follow-up: bought in under 2% of skilled runs)
    risk: 'high',
    desc: 'Miners take back transaction selection from corporate pools.',
    impact: '+ Focus, a little every month. Capture resistance grows. Helps against: licensed nodes and the AI soft fork',
    when: monthGate(166), // B33: was 158; pool-revolt tooling from 2022 onwards
    requires: ['mining-pool-hopping'],
    fire: () => {
      state.focus = Math.min(100, state.focus + 12);
      state.miningResist = (state.miningResist || 0) + 0.4;
      state.captureResist = (state.captureResist || 0) + 0.2;
      state.unlocks.add('mining-pool-revolt');
      log('historic', 'Mining pool revolt succeeds', 'Miners pick their own blocks. Pool capture broken.');
    }
  },
  // --- Quantum readiness ---
  {
    id: 'quantum-paths',
    tab: 'defences', track: 'quantum-readiness', level: 1,
    name: 'Upgrade paths',
    cost: LV['quantum-paths'].cost,
    desc: 'An optional, boring, well-reviewed upgrade path to new signatures. Nobody has to freeze anybody\'s coins. It is very dull. It is perfect.',
    impact: '+ Focus. Helps against: the quantum freeze and Satoshi\'s coins moving',
    when: monthGate(LV['quantum-paths'].from),
    requires: [],
    fire: levelFire('quantum-paths', 'Quantum upgrade paths ready', 'A calm, optional migration path ships. The doom headlines lose their hook.')
  },
  {
    id: 'quantum-move-own',
    tab: 'defences', track: 'quantum-readiness', level: 2,
    name: 'Move your own coins',
    cost: LV['quantum-move-own'].cost,
    desc: 'Plebs migrate their own coins to new keys, one cup of tea at a time. Nobody needed permission. Nobody needed a committee.',
    impact: '+ Focus. Helps against: the quantum freeze and Satoshi\'s coins moving',
    when: monthGate(LV['quantum-move-own'].from),
    requires: ['quantum-paths'],
    fire: levelFire('quantum-move-own', 'Plebs move their own coins', 'Voluntary migration, no freeze. Property rights survive the scare.')
  },
  // --- Local defence ---
  {
    id: 'local-lobby',
    tab: 'defences', track: 'local-defence', level: 1,
    name: 'Lobby locally',
    cost: LV['local-lobby'].cost,
    desc: 'A pleb explains Bitcoin to a local official using a biscuit, a padlock and a napkin. The napkin is entered into the record.',
    impact: '+ Focus. Regions under crackdown keep growing. Helps against: licensed nodes',
    when: monthGate(LV['local-lobby'].from),
    requires: [],
    fire: levelFire('local-lobby', 'Local officials engaged', 'Plebs turn up to every council meeting. Crackdowns lose their bite.')
  },
  {
    id: 'local-legal',
    tab: 'defences', track: 'local-defence', level: 2,
    name: 'Legal defence funds',
    cost: LV['local-legal'].cost,
    desc: 'A war chest of sats for the next court case, the one after that, and the one after that. The lawyers have started accepting payment in it.',
    impact: '+ Focus. Helps against: licensed nodes',
    when: monthGate(LV['local-legal'].from),
    requires: ['local-lobby'],
    fire: levelFire('local-legal', 'Legal defence funded', 'Every bad law now meets a well-funded challenge. Regulators read the small print first.')
  }
];

// Per-track facts for the menu, the threat board and the map. Never purchasable.
//   helps: Test ids this track helps against (B32_TUNING.DEFENCE_BONUS_PER_LEVEL each owned level)
//   affinity: region type -> reconcile target bonus per owned level (B32_TUNING.AFFINITY)
//   fork: true for an either-or card (its sides are UPGRADES linked by excludes)
const CAP_TESTS = ['cap-security-budget', 'cap-tail-emission', 'cap-monetary-committee', 'cap-heritage-limit'];
const TRACKS = [
  { id: 'word-of-mouth', tab: 'spread', name: 'Word of mouth', helps: [], affinity: B32_TUNING.AFFINITY['word-of-mouth'] },
  { id: 'on-ramps', tab: 'spread', name: 'On-ramps', helps: [], affinity: B32_TUNING.AFFINITY['on-ramps'] },
  { id: 'mobile', tab: 'spread', name: 'Mobile wallets', helps: [], affinity: B32_TUNING.AFFINITY['mobile'] },
  { id: 'merchants', tab: 'spread', name: 'Merchant payments', helps: [], affinity: B32_TUNING.AFFINITY['merchants'] },
  { id: 'remittance', tab: 'spread', name: 'Remittance corridors', helps: [], affinity: B32_TUNING.AFFINITY['remittance'] },
  { id: 'home-mining', tab: 'spread', name: 'Home mining', helps: [], affinity: B32_TUNING.AFFINITY['home-mining'] },
  { id: 'lightning-ux', tab: 'spread', name: 'Lightning UX', fork: true, helps: [], affinity: {} },
  { id: 'endgame', tab: 'spread', name: 'Endgame strategy', fork: true, helps: [], affinity: {} },
  { id: 'nodes', tab: 'principles', name: 'Run a node', helps: [], affinity: {} },
  { id: 'self-custody', tab: 'principles', name: 'Self-custody', helps: [], affinity: {} },
  { id: 'education', tab: 'principles', name: 'Education', helps: [], affinity: {} },
  { id: 'privacy', tab: 'principles', name: 'Privacy', helps: [], affinity: B32_TUNING.AFFINITY['privacy'] },
  { id: 'cap-culture', tab: 'defences', name: 'Cap culture', helps: CAP_TESTS, affinity: {} },
  { id: 'filter-discipline', tab: 'defences', name: 'Filter discipline', helps: ['clean-block-second-attempt'], affinity: {} },
  { id: 'key-ownership', tab: 'defences', name: 'Key ownership', helps: ['custodian-chain-choice', 'cbdc-bridge'], affinity: {} },
  { id: 'decentralised-mining', tab: 'defences', name: 'Decentralised mining', helps: ['licensed-nodes', 'ai-soft-fork'], affinity: {} },
  { id: 'quantum-readiness', tab: 'defences', name: 'Quantum readiness', helps: ['quantum-freeze', 'satoshi-coins-move'], affinity: {} },
  { id: 'local-defence', tab: 'defences', name: 'Local defence', helps: ['licensed-nodes'], affinity: {} }
];

// Game-time delayed effects (B32: replaced two real-time setTimeout calls).
// Queued by scheduleDelayedEffect() in game.js, run by tick() when due.
const DELAYED_EFFECTS = {
  'ln-force-close': () => {
    log('bad', 'Force-close drama', 'Early Lightning users lose funds in routing accidents. Plebs grumble.');
    state.focus = Math.max(0, state.focus - 2);
  },
  'privacy-pushback': () => {
    log('bad', 'Surveillance vendors push back', 'Some exchanges blacklist mixed coins. Plebs get angry. Focus sharpens.');
    state.focus = Math.min(100, state.focus + 3);
  }
};

// ============================================================
// NETWORK DRIFT (B32): traits the network adopts that nobody chose. Copy as
// approved; mechanics in game.js (maybeFireDrift and friends). Numbers in B32_TUNING.
//   kind: 'harmful' | 'helpful'
//   effect: the plain line shown under the dispatch body
//   now: one-off change when it arrives; perMonth: ongoing while active (harmful)
//   capture: a COMPROMISE_SOURCES entry while active; spamWeight: spam events weighted up;
//   incomeCut: Conviction income cut while active;
//   freeTrack: free next level of that track (helpful); discount: ids at half price (helpful)
// ============================================================
const SPAM_EVENT_IDS = ['re-wormbeard', 're-poindexter', 're-retodd'];
const DRIFT_TRAITS = [
  // ---- harmful
  { id: 'drift-custodial-app', kind: 'harmful',
    title: 'A custodial app goes viral',
    minMonth: 108,   // B41 audit B3: not before Jan 2018 (custodial Bitcoin apps for everyone)
    body: 'Everyone\'s nan has it. It is very easy. Nobody using it has ever seen a private key, and the app would prefer to keep it that way.',
    effect: 'Adoption +' + B32_TUNING.DRIFT_CUSTODIAL_APP_ADOPTION + '. Compromise: Focus drains while it lasts.', // B38: renamed from CAPTURE
    now: { adoption: B32_TUNING.DRIFT_CUSTODIAL_APP_ADOPTION }, capture: true },
  { id: 'drift-spam-fad', minMonth: 168, kind: 'harmful', // B33: minMonth 168; inscriptions from Jan 2023
    title: 'Inscribing your lunch is the new craze',
    body: 'Blocks fill with photographs of sandwiches, permanently, on thousands of machines bought to protect people\'s savings. The sandwiches are, admittedly, quite good.',
    effect: 'Focus -' + B32_TUNING.DRIFT_SPAM_FAD_FOCUS + '. Spam events twice as likely while it lasts.',
    now: { focus: -B32_TUNING.DRIFT_SPAM_FAD_FOCUS }, spamWeight: B32_TUNING.DRIFT_SPAM_FAD_WEIGHT },
  { id: 'drift-price-only', minMonth: 96, kind: 'harmful', // B38: minMonth 96; price-watching meetups are 2017 retail mania
    title: 'The only thing anyone talks about is the chart',
    body: 'Meetups become price-watching parties. Somebody brings a projector. Nobody brings a node.',
    effect: 'Focus drains a little every month while it lasts.',
    perMonth: { focus: -B32_TUNING.DRIFT_PRICE_ONLY_FOCUS_PER_MONTH } },
  { id: 'drift-meme-cult', kind: 'harmful',
    title: 'A meme becomes a religion',
    body: 'It began as a joke about a picture of a cartoon bull. It now has robes, a chant and a disputed line of succession.',
    effect: 'Adoption +' + B32_TUNING.DRIFT_MEME_CULT_ADOPTION + '. Focus drains a little every month while it lasts.',
    now: { adoption: B32_TUNING.DRIFT_MEME_CULT_ADOPTION }, perMonth: { focus: -B32_TUNING.DRIFT_MEME_CULT_FOCUS_PER_MONTH } },
  { id: 'drift-influencer-wallets', minMonth: 132, kind: 'harmful', // B33: minMonth 132; influencer-branded wallets are a 2020s thing
    title: 'Every influencer launches their own wallet',
    body: 'Each one is \'the people\'s wallet\'. Each one has a referral code. Each one is quietly the same custodian with a different logo.',
    effect: 'Adoption +' + B32_TUNING.DRIFT_INFLUENCER_ADOPTION + '. Compromise: Focus drains while it lasts.', // B38: renamed from CAPTURE
    now: { adoption: B32_TUNING.DRIFT_INFLUENCER_ADOPTION }, capture: true },
  { id: 'drift-fees-scam', kind: 'harmful',
    title: 'Fees are a scam, says the internet',
    body: 'A viral thread explains that paying fees to secure the network is a scam. The thread is sponsored by a chain that has no fees and, on inspection, no network.',
    effect: 'Focus -' + B32_TUNING.DRIFT_FEES_SCAM_FOCUS + '. Conviction income -' + Math.round(B32_TUNING.DRIFT_FEES_SCAM_INCOME_CUT * 100) + '% while it lasts.',
    now: { focus: -B32_TUNING.DRIFT_FEES_SCAM_FOCUS }, incomeCut: B32_TUNING.DRIFT_FEES_SCAM_INCOME_CUT },
  // ---- helpful
  { id: 'drift-hardware-craze', minMonth: 60, kind: 'helpful', // B33: minMonth 60; hardware wallets from 2014
    title: 'A hardware wallet becomes the must-have gift',
    body: 'It is the toy of the season. Grandparents queue overnight. A nine-year-old explains seed phrases on the evening news, better than the presenter.',
    effect: 'The next Self-custody level, free.',
    freeTrack: 'self-custody' },
  { id: 'drift-node-craze', kind: 'helpful',
    title: 'Running a node becomes a hobby',
    body: 'Weekend node clubs spring up in garden sheds across the world. Somebody runs one on a canal boat. It syncs, eventually, somewhere near Birmingham.',
    effect: 'The next Run a node level, free.',
    freeTrack: 'nodes' },
  { id: 'drift-privacy-push', kind: 'helpful',
    title: 'Privacy is cool again',
    body: 'Teenagers decide that being watched is cringe. Their parents, briefly, agree with them about something.',
    effect: 'Privacy levels half price for ' + B32_TUNING.DRIFT_HELPFUL_DISCOUNT_MONTHS + ' months.',
    discount: ['privacy-tools', 'privacy-default'] },
  { id: 'drift-cap-chant', kind: 'helpful',
    title: 'Twenty-one million becomes a football chant',
    body: 'It starts in one stand and spreads across the league. Referees learn to ignore it. A goalkeeper has it tattooed on his knuckles, slightly wrong.',
    effect: 'The next Cap culture level, free.',
    freeTrack: 'cap-culture' },
  { id: 'drift-corner-shops', minMonth: 120, kind: 'helpful', // B33: minMonth 120; shops pricing in sats from 2019
    title: 'Corner shops start pricing in sats',
    body: 'Handwritten signs in sats appear in shop windows. The prices go down every year. Customers are confused, then delighted, then smug.',
    effect: 'Merchant tooling and Pay in sats half price for ' + B32_TUNING.DRIFT_HELPFUL_DISCOUNT_MONTHS + ' months.',
    discount: ['merchant-tooling', 'merchant-sats'] },
  { id: 'drift-teach-in', kind: 'helpful',
    title: 'A teacher\'s lesson on money goes viral',
    body: 'Forty minutes, a whiteboard and a jar of buttons. Eleven million views. The buttons become a meme of their own.',
    effect: 'The next Education level, free.',
    freeTrack: 'education' }
];

// ============================================================
const SATOSHI_ACTIONS = [
  {
    id: 'sat-post',
    name: 'Post on BitcoinTalk',
    desc: 'Big Conviction boost. + Exposure.',   // B38
    cost: 0,
    cooldown: 2,
    fire: () => {
      state.conviction += 12;
      addExposure(B32_TUNING.EXPOSURE_POST);   // B38: was doxxRisk += 8
      log('good', 'Forum post deployed', 'Plebs hang on every word. Three-letter agencies take notes.');
    }
  },
  {
    id: 'sat-code',
    name: 'Ship a code update',   // B38: was Code review
    desc: 'Boosts Focus. + Exposure.',   // B38
    cost: 0,
    cooldown: 3,
    fire: () => {
      state.focus = Math.min(100, state.focus + 5);
      addExposure(B32_TUNING.EXPOSURE_CODE);   // B38: was centralCritique += 10
      log('good', 'Code shipped', 'Protocol hardens. Critics whisper about "central control".');
    }
  },
  {
    id: 'sat-vanish',
    name: 'Step away forever',
    desc: 'End Satoshi era. Big focus + conviction boost. Cannot be undone.',
    cost: 0,
    cooldown: 0,
    fire: () => {
      state.satoshiActive = false;
      state.focus = Math.min(100, state.focus + 15);
      state.conviction += B32_TUNING.STEP_AWAY_CONVICTION_ACTION;   // B34: was a literal 25
      state.flags.add('voluntary-step-away');
      log('historic', 'Satoshi vanishes', 'The pseudonym goes dark. Bitcoin is properly leaderless. The cypherpunk dream lives.');
    }
  }
];
