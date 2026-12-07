// ticker.js -- the wire: the slow headline ticker along the top of the screen, under the Capture bar (B29; B38 moved it to the top).
// Display only. Nothing here reads or writes game state except to choose which
// headlines to show; it never calls Math.random (its own rotation counters pick
// the lines), so it cannot disturb the game's random number sequence.
// Loaded after endings.js and before game.js. Top level holds only data and
// function definitions; game.js starts the wire from its boot code, guarded so
// the headless simulator (tools/sim), which does not load this file, is unaffected.

// Timing (audit 2026-11-18, section 6): a line that names a real thing is written
// { text, from, to } with the first (and, rarely, last) month it may show, so the
// wire cannot mention something before it existed. Plain strings show at any month.
// Month m = Jan 2009 + m months; the present is month 215.   // B45: was 214

// Ticker-only one-liners, chosen by Focus band (focusBand() in game.js).
const WIRE_BY_BAND = {
  high: [
    // Timing: neutral early line so the band has something to say from Jan 2009.
    { text: 'Hobbyist leaves the client running overnight. Wakes to fifty coins and a warm lap.', to: 45 }, // B38: the reward was 50 only until Nov 2012
    { text: 'Local man explains Bitcoin at a wedding. Bride now runs a node.', from: 24 }, // timing: from Jan 2011, once there is something to explain
    { text: 'Pleb discovers seed phrase in old jacket. Weeps. Jacket framed.', from: 60 }, // timing: seed phrases from about 2014
    { text: 'Node count overtakes pub count in rural Yorkshire. Landlords demand a fork.', from: 36 }, // timing: from 2012
    { text: 'Grandmother refuses custodial app, stamps her private key into a biscuit tin.', from: 60 }, // timing: custodial apps from about 2014
    { text: 'Primary school replaces gold stars with sats. Gold star lobby furious.', from: 120 }, // timing: "sats" in schools about 2019+
    { text: 'Self-custody workshop oversubscribed. Organisers run a second one in the car park.', from: 96 }, // timing: "self-custody" as a movement from 2017
    { text: 'Village fete raffle settled on Lightning. Tombola operator promoted to node runner.', from: 110, noFlag: 'big-blocks-won' }, // timing: Lightning mainnet Mar 2018; not in big-block runs
    'Teenager asked to describe money in one word writes "scarce". Teachers concerned, then convinced.',
    { text: 'Hardware wallet sales overtake toasters. Toast consumption unaffected.', from: 67 }, // timing: first hardware wallet Aug 2014
    'Man reads entire whitepaper on the bus. Misses his stop. Regrets nothing.',
    { text: 'Parish council votes to run a node. Minutes recorded on the blockchain and in biro.', from: 36 } // timing: from 2012
  ],
  mid: [
    // Timing: neutral early lines so the band has something to say from Jan 2009.
    { text: 'Price reaches a fraction of a cent. Forum debates whether that is too much.', from: 9, to: 17 }, // timing: price under a cent until mid-2010; B38: no price before Oct 2009
    { text: 'Mailing list member asks if anyone else is running the client. Two replies, both from him.', to: 23 }, // B38: a 2009 joke, so 2009 and 2010 only
    { text: 'Fee market reaches the price of a sandwich. Sandwich market unaffected.', from: 96 }, // timing: fees felt from 2017
    { text: m => 'Analyst who called the top for ' + wireCountWord(2009 + Math.floor(m / 12) - 2011) + ' years running calls the top again.', from: 132 }, // timing: tops since the 2011 bubble; B38: the count is computed, so it stays true
    { text: 'Central bank announces it is "monitoring the situation". The situation is monitoring it back.', from: 48 }, // timing: central banks noticed from 2013
    { text: 'Half of new users hold their own keys. The other half are "getting round to it".', from: 48 }, // timing: custodial exchanges common from 2013
    { text: 'Conference sells out. Attendees split evenly between plebs and people selling things to plebs.', from: 52 }, // timing: big conferences from May 2013
    // Timing: year count computed from the month (first asked Christmas 2011), so it is always true.
    // B38: counted in Christmases (Dec 2011 is month 35), from Dec 2012, the first "second year running".
    { text: m => 'Uncle asks about Bitcoin at Christmas for the ' + wireOrdinal(Math.floor((m - 35) / 12) + 1) + ' year running. Still has not bought any.', from: 47 },
    { text: 'Podcast reaches episode 2,000. Hosts finally agree on the definition of money, then the spelling.', from: 120 }, // timing: episode 2,000 implies about 2019+
    { text: 'Exchange launches "Bitcoin, but with loyalty points". Plebs unsure whether to laugh or complain.', from: 60 }, // timing: from 2014
    { text: 'Mining pool rebrands for the fourth time this year. Hashrate does not notice.', from: 24 }, // timing: pools from late 2010
    { text: 'Survey finds most owners believe their Bitcoin lives "in the app". The app agrees.', from: 72 }, // timing: phone apps common from 2015
    { text: 'Newspaper declares Bitcoin dead for the 400th time. Obituary reused, date changed.', from: 144 } // timing: obituary count passed 400 about 2021
  ],
  low: [
    // Timing: neutral early lines so the band has something to say from Jan 2009.
    { text: 'Forum user deletes his wallet file to free up disk space. Space freed.', to: 35 }, // B38: a 2009 to 2011 joke
    'Somebody calls it a Ponzi scheme. Somebody else asks what a Ponzi scheme is.',
    { text: 'Custodian reassures customers their bitcoin is "basically" theirs.', from: 24 }, // timing: custodial exchanges from 2010-11
    { text: 'New token promises to be "Bitcoin, but fun". Raises nine figures. Is not fun.', from: 96 }, // timing: token-sale boom 2017
    { text: 'Chart influencer buys a third yacht. Names it after a support level that did not hold.', from: 96 }, // timing: chart influencers from 2017
    { text: 'Withdrawal queue now longer than the queue to join the withdrawal queue.', from: 54 }, // timing: exchange withdrawal queues mid-2013
    { text: 'Regulator approves Bitcoin-flavoured savings product. Contains no Bitcoin. Tastes of fees.', from: 60 }, // timing: from 2014
    { text: 'Self-custody now described as "a lifestyle choice" by people who have never tried it.', from: 96 }, // timing: "self-custody" as a term from 2017
    { text: 'Exchange halts withdrawals out of "an abundance of caution". Caution abundant. Bitcoin less so.', from: 50 }, // timing: from 2013
    { text: 'Node runner spotted in the wild. Crowd gathers. Someone asks if it is a cult.', from: 60 }, // timing: from 2014
    { text: 'Memecoin of a memecoin of a dog overtakes the dog. Dog unavailable for comment.', from: 150 }, // timing: dog-coin copies 2021
    { text: 'Bank publishes proof of reserves. Proof is a photograph of a vault, drawn from memory.', from: 62 }, // timing: proof of reserves talk after the 2014 exchange collapse
    { text: 'Whitepaper reprinted with a foreword from a custodian. Foreword longer than the whitepaper.', from: 48 } // timing: from 2013
  ]
};

// Before the present day: by era (month 0 = Jan 2009, present = month 214).
const WIRE_BY_ERA = {
  genesis: [ // 2009 to 2012
    'Mailing list debates whether magic internet money needs a logo. Logo still under review.',
    { text: 'Hobbyist mines fifty coins on a laptop. Laptop now a space heater with opinions.', to: 45 }, // B38: the reward halved in Nov 2012
    { text: 'Forum thread titled "Is this a scam?" reaches page 300. Consensus: undecided, still mining.', from: 24 }, // timing: forum opened late 2009
    { text: 'Man buys pizza with internet money. Pizza considered fairly priced at the time.', from: 16 }, // timing: pizza purchase May 2010
    'Cypherpunk explains digital scarcity at a dinner party. Dinner party ends early.',
    { text: 'Exchange opens in a spare bedroom. Spare bedroom now handles most of the world\'s volume.', from: 18 } // timing: first exchanges 2010; B38: the dominant one from Jul 2010
  ],
  wild: [ // 2013 to 2016
    'Exchange loses customer funds. Promises a full update in a second blog post. Second blog post lost.',
    { text: 'Price passes a thousand dollars. Cousin asks if it is too late. It is 2013.', from: 59, to: 59 }, // timing: $1,000 in Nov 2013; the line says 2013; B38: from Dec 2013 only (the new price curve is under $500 in Nov 2013)
    { text: 'Developers argue about block size for six hours. Block size unchanged. Developers aged ten years.', from: 72 }, // timing: block size debate 2015
    'Newspaper explains Bitcoin with a diagram of a pirate. Pirates complain about accuracy.',
    'Coffee shop accepts Bitcoin. Sells two coffees in a year, both to the owner.',
    { text: 'Altcoin launches with a dog on it. Everybody laughs. The dog has the last laugh.', from: 59 } // timing: dog coin Dec 2013
  ],
  casino: [ // 2017 to 2020
    { text: 'Iced tea company adds "blockchain" to its name. Share price triples. Still sells iced tea.', from: 107 }, // timing: Dec 2017
    'Coin offering raises forty million for a white paper with no white in it.',
    { text: 'Hash war breaks out over a fork nobody can pronounce. Everyone loses, loudly.', from: 118 }, // timing: hash war Nov 2018
    'Taxi driver gives investment advice. Passenger buys the top. Tips generously.',
    { text: 'Halving arrives on schedule. Central banks print on schedule too. Different schedules.', from: 136 }, // timing: May 2020 halving amid money printing
    { text: 'Lightning payment buys a pint in under a second. Barman still waiting for the card machine.', from: 110, noFlag: 'big-blocks-won' } // timing: Lightning mainnet Mar 2018; not in big-block runs
  ],
  institutional: [ // 2021 to the present
    'Fund manager who called Bitcoin worthless launches a Bitcoin fund. Fees described as "worthwhile".',
    'Company adds Bitcoin to its balance sheet. Rivals add the word "Bitcoin" to theirs.',
    { text: 'Monkey JPEG sells for the price of a house. House not consulted.', from: 150 }, // timing: ape picture boom mid to late 2021
    { text: 'Exchange founder describes risk management as "vibes". Vibes later subpoenaed.', from: 166 }, // timing: exchange collapse Nov 2022
    { text: 'Small country adopts Bitcoin as legal tender. International lenders hold a strongly worded meeting.', from: 152 }, // timing: Sep 2021
    { text: 'Spot funds approved. Plebs debate whether this is a win. The custodians do not debate anything.', from: 180 } // timing: spot funds Jan 2024
  ]
};

// After the present day: by future tier (futureTier() in game.js).
// B38: lines marked success: true are triumphant and show only while the Focus band is high
// (and Capture is under 50). Lines marked captured: true (WIRE_CAPTURED, added to every tier)
// show only while the band is low or Capture is 50 or more. Unmarked lines show in any state.
const WIRE_CAPTURED = [ // B38
  'Bank launches Bitcoin account. Withdrawals \'coming soon\', since 2027.',
  'Custodian reports record Bitcoin holdings. Customers report record waiting times.',
  'Regulator approves self-custody licence. Applicants must attach their seed phrase.',
  'Node operator fined for running unlicensed arithmetic.',
  '21 million cap moved to the \'heritage\' section of the website.',
  'Pension fund holds Bitcoin. Pensioners hold a PDF saying so.',
  'Influencer sells a course on owning Bitcoin you are not allowed to touch.',
  'Exchange renames its withdrawal button \'Request a conversation\'.'
].map(text => ({ text, captured: true })); // B38
const WIRE_BY_TIER = {
  cracks: [
    { text: 'Pension fund doubles its Bitcoin allocation. Board member asks where it is kept. Silence.', success: true }, // B38: success line
    'Government proposes temporary surveillance of every wallet. Temporary until further notice.',
    'Robot vacuum discovered mining in the background. Floors noticeably less clean.',
    'Custodial app adds a "withdraw" button. It is decorative.',
    'Quantum computer to break Bitcoin next year, as it has been every year for a decade.',
    'Influencer runs a node live on stream for eight hours. Peak viewers: one, the node.',   // B45: comma for the three new lines
    { text: 'Encryption scare: experts say nothing is broken; markets sell everything anyway', from: 215, to: 221 }, // B45: timing: the December 2026 scare, for six months
    { text: 'Bitcoin at a two-year low; hardware wallet orders at a two-year high', from: 215, to: 221 }, // B45: timing: the December 2026 scare, for six months
    { text: 'Quantum-safe addresses: developers say years, markets say yesterday', from: 215, to: 236 } // B45: timing: from the December 2026 scare to the 2028 rushed bug
  ].concat(WIRE_CAPTURED), // B38
  carnage: [
    'Central bank digital currency expires your groceries if unspent by Friday.',
    'Committee meets to discuss the 21 million cap. Minutes printed on fiat. Minutes inflated.',
    'Mining operation now powered entirely by volcanoes and spite.',
    { text: 'Airline accepts sats, refuses cash, loses luggage in both.', success: true }, // B38: success line
    { text: 'Last bank branch in town becomes a node museum. Gift shop takes Lightning only.', noFlag: 'big-blocks-won', success: true }, // timing: no Lightning in big-block runs; B38: success line
    'Trading bot develops conviction. Refuses to sell. Developers alarmed.'
  ].concat(WIRE_CAPTURED), // B38
  endgame: [
    { text: 'Mars colony denominates rent in sats. Landlord still a nightmare.', success: true }, // B38: success line
    'Moon node offline for an hour. Three nations declare a state of emergency.',
    { text: 'Museum opens "Fiat: a retrospective". Children press their noses to the printing press.', success: true }, // B38: success line
    { text: 'Final central banker retires. Leaving card signed by a single node.', success: true }, // B38: success line
    'Historians debate whether the 2020s were a casino or a cult. Both sides hold their own keys.',
    { text: 'Galactic council asks Earth to explain "inflation". Earth changes the subject.', success: true } // B38: success line
  ].concat(WIRE_CAPTURED) // B38
};

function wireEraFor(month) {
  if (month < 48) return 'genesis';
  if (month < 96) return 'wild';
  if (month < 144) return 'casino';
  return 'institutional';
}

// Timing: ordinal words for the computed "year running" count.
function wireOrdinal(n) {
  const w = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
    'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
  if (n >= 1 && n <= w.length) return w[n - 1];
  const s = (n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  return n + s;
}

// B38: a number as a word, for computed counts ("nine years running").
function wireCountWord(n) {
  const w = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  return (n >= 1 && n <= w.length) ? w[n - 1] : String(n);
}

// Timing: the lines of a pool that may show at this month, as plain strings.
// Falls back to the pool's undated lines so a pool is never empty.
// B38: mood (optional) is { band, capture }: success lines need the high band and Capture under 50;
// captured lines need the low band or Capture at 50 or more.
function wireAvailable(list, month, flags, mood) {
  const band = mood && mood.band, cap = (mood && mood.capture) || 0; // B38
  const grim = band === 'low' || cap >= 50; // B38
  const m = Math.floor(month || 0);
  const out = [];
  for (const e of list || []) {
    if (typeof e === 'string') { out.push(e); continue; }
    if (e.from != null && m < e.from) continue;
    if (e.to != null && m > e.to) continue;
    if (e.noFlag && flags && flags.has && flags.has(e.noFlag)) continue;
    if (e.success && (band !== 'high' || cap >= 50)) continue; // B38
    if (e.captured && !grim) continue; // B38
    out.push(typeof e.text === 'function' ? e.text(m) : e.text);
  }
  if (!out.length && list) return list.filter(e => typeof e === 'string');
  return out;
}

// Rotation counters: each pool hands out its lines in turn, wrapping round.
const _wireCursor = {};
function wireTake(key, list, n) {
  const out = [];
  if (!list || !list.length) return out;
  let c = _wireCursor[key] || 0;
  for (let i = 0; i < Math.min(n, list.length); i++) {
    out.push(list[c % list.length]);
    c++;
  }
  _wireCursor[key] = c;
  return out;
}

// B38: the game month of a log entry, from its "Mon YYYY" time; null if it cannot be read.
const WIRE_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function wireLogMonth(e) {
  if (e && typeof e.month === 'number') return e.month;
  const m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(String((e && e.time) || ''));
  if (!m || WIRE_MONTHS.indexOf(m[1]) < 0) return null;
  return (Number(m[2]) - 2009) * 12 + WIRE_MONTHS.indexOf(m[1]);
}

// Build the list of headlines for the wire right now: the last few log titles,
// interleaved with pool lines for the current Focus band and era or future tier.
function wireHeadlines(st, band, tier) {
  // B38: only log titles from the last 12 game months, so a quiet stretch does not replay old news.
  const now = Math.floor(st.month || 0);
  const logTitles = (st.eventLog || []).filter(e => { const lm = wireLogMonth(e); return lm == null || now - lm <= 12; })
    .slice(0, 4).map(e => e.title).filter(Boolean); // B38
  const mood = { band, capture: st.capture || 0 }; // B38
  _wireFillKey = wireSetKey(st, band, tier); _wireFillMonth = now; // B38: remember what this fill was chosen for
  // Timing: band and era pools are filtered to the lines that exist by this month.
  const bandLines = wireTake('band-' + band, wireAvailable(WIRE_BY_BAND[band], st.month, st.flags), 3);
  const timeLines = tier
    ? wireTake('tier-' + tier, wireAvailable(WIRE_BY_TIER[tier], st.month, st.flags, mood), 2) // B38: mood gates success and captured lines
    : wireTake('era-' + wireEraFor(st.month), wireAvailable(WIRE_BY_ERA[wireEraFor(st.month)], st.month, st.flags), 2);
  const pool = [];
  const a = bandLines.slice(), b = timeLines.slice();
  while (a.length || b.length) {
    if (a.length) pool.push(a.shift());
    if (b.length) pool.push(b.shift());
  }
  const items = [];
  const n = Math.max(logTitles.length, pool.length);
  for (let i = 0; i < n; i++) {
    if (i < logTitles.length) items.push({ text: logTitles[i], kind: 'log' });
    if (i < pool.length) items.push({ text: pool[i], kind: 'pool' });
  }
  return items;
}

// B38: the wire used to refill only when a pass ended, so lines chosen at an earlier month (or band,
// tier, Capture) stayed on screen after the state moved on. wireNeedsRefill() tells game.js (render)
// when the eligible set has changed: era or tier, Focus band, Capture crossing 50, a month jump of more
// than 12, or any pool line on the track no longer eligible now.
let _wireFillKey = null, _wireFillMonth = 0; // B38
function wireSetKey(st, band, tier) { // B38
  return (tier ? 'tier-' + tier : 'era-' + wireEraFor(st.month)) + '|' + band + '|' + ((st.capture || 0) >= 50 ? 'cap50+' : 'cap<50');
}
function wireEligibleNow(st, band, tier) { // B38: every pool line that may show at this state
  const mood = { band, capture: st.capture || 0 };
  const time = tier ? wireAvailable(WIRE_BY_TIER[tier], st.month, st.flags, mood)
    : wireAvailable(WIRE_BY_ERA[wireEraFor(st.month)], st.month, st.flags);
  return wireAvailable(WIRE_BY_BAND[band], st.month, st.flags).concat(time);
}
function wireNeedsRefill(st, band, tier, items) { // B38
  if (_wireFillKey == null) return false;
  if (wireSetKey(st, band, tier) !== _wireFillKey) return true;
  if (Math.abs(Math.floor(st.month || 0) - _wireFillMonth) > 12) return true;
  const ok = wireEligibleNow(st, band, tier);
  return (items || []).some(i => i.kind === 'pool' && ok.indexOf(i.text) < 0);
}
