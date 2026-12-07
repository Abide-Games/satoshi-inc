// characters.js -- character dossiers and the per-character event cap.
// Split from SATOSHI_v0.12_NO_IMAGES.html on 2026-08-01.

// B36: character dossiers, shown at the top of a character's first dispatch, once per run.
// Each entry: display name, role line, intro paragraph, then three labelled lines.
// Keys match the portrait file names in images/characters/ (B36: 'spacecat' is now 'nightowl').
const CHAR_INTROS = {
  'pullman': {
    name: `Rugger Pullman`, role: `Expo impresario`,   // B39: was `Conference impresario`
    intro: `Rugger Pullman runs the Exit Liquidity Expo, a trade show for every coin ever invented, which rents the word 'Bitcoin' for the banner because it tests well. He owns four yachts, all named something like 'Fiduciary Duty'.`,   // B39: an everything-crypto expo (was a ticket seller for one Bitcoin event)
    known: `The Exit Liquidity Expo: four hundred coins, one hall, no exits.`,   // B39
    never: `A grin that arrives a full second before the pitch.`,   // B38
    warning: `He has started calling you 'family'.` },   // B38
  'baghead': {
    name: `Beanie Baghead`, role: `Pullman's online defender`,
    intro: `Beanie Baghead defends Rugger Pullman online, full time, unpaid, in capital letters. He wears a beanie and a nappy over his face, which he insists is a balaclava. He has never lost an argument, because he has never noticed one ending.`,   // B38: B38B copy
    known: `Threatening lawsuits from an account with eleven followers.`,   // B38
    never: `The nappy. He calls it tactical.`,   // B38
    warning: `Twelve businessmen in Dubai are watching his livestream and laughing. He thinks it is support.` },   // B38
  'quitman': {
    name: `Rage Quitman`, role: `Eternal big-block partisan`,
    intro: `Rage Quitman was early to Bitcoin and would like it on his headstone. When the network refused to call his fork 'the real Bitcoin', he left, loudly, and he has been leaving loudly every day since.`,   // B38: B38B copy
    known: `Typing in capitals, then in bigger capitals.`,   // B38
    never: `A vein in his forehead that has its own podcast.`,   // B38
    warning: `He has started a sentence with 'Actually, the whitepaper says'.` },   // B38
  'butternubkin': {
    name: `Gangly Butternubkin`, role: `Founder of the second-biggest casino chain`,
    intro: `Gangly Butternubkin founded the second-biggest casino in crypto and believes every word of its fourteen-thousand-word roadmap. He is brilliant, polite, vegan and very slightly unconvincing as a human being, as if assembled from a description of one.`,   // B38: B38B copy
    known: `Explaining finance to bankers, with a giggle in the wrong place.`,   // B38
    never: `A headband with cat ears, worn with total sincerity.`,   // B38
    warning: `He has stopped mid-sentence and appears to be buffering.` },   // B38
  'griftbeard': {   // B42: reworked (no longer a wizard; paid by The Foundation)
    name: `Griftbeard`, role: `Paid opportunist, available`,   // B42
    intro: `Griftbeard believes whatever his funding believes this quarter, and says so on any podcast that will have him. This quarter it is pictures on the blockchain, and the 'UsE cAsEs'. His beard is trimmed to look like a thought leader's. His money comes from The Foundation, which has one web page and eleven donors, all called Anonymous.`,   // B42
    known: `A pitch deck open at all times, including funerals.`,   // B42
    never: `A lanyard from an event that has not happened yet.`,   // B42
    warning: `He has asked who funds your research.` },   // B42
  'prattsworth-hero': {
    name: `Merlin Prattsworth`, role: `Educator and node evangelist`,
    intro: `Merlin Prattsworth teaches self-custody to anyone who will sit still, and to several people who won't. He funds developers quietly and never mentions it, so we will: he is one of the genuinely good ones. Remember him like this.`,   // B38: B38B copy
    known: `Three-hour workshops with free biscuits and no slides.`,   // B38
    never: `A spare hardware wallet for whoever forgot theirs.`,
    warning: `None. Yet.` },
  'bungworth': {
    name: `Dr Reginald Bungworth`, role: `Developer of impeccable manners`,
    intro: `Dr Reginald Bungworth writes 84-page proposals in flawless prose and has never raised his voice. The damage is always in a footnote on page 71. His funding comes from two foundations he describes as 'irrelevant', at length, very kindly.`,   // B38: B38B copy
    known: `Footnotes that do the actual work.`,   // B38
    never: `A cardigan and a perfectly reasonable explanation.`,   // B38
    warning: `He has called your objection 'a valuable perspective'.` },   // B38
  'sellsworth': {
    name: `Bodger Sellsworth`, role: `Builder of SpamPipe`,
    intro: `Bodger Sellsworth built SpamPipe, the tool that routes junk around everyone else's filters. Asked whether that is a good thing, he says it is a tool. Asked whether tools can be bad, he says it is a tool.`,   // B38: B38B copy
    known: `Neutrality, sold by the gigabyte.`,   // B38
    never: `A shrug, maintained nightly.`,   // B38
    warning: `The words 'I just build tools'.` },   // B38
  'nightowl': {
    name: `Night Owl`, role: `Pseudonymous investigator`,
    intro: `Night Owl is an investigator with an owl for a face and a source for everything. Nobody knows who is behind the avatar. Night Owl's threads end careers politely, with footnotes, and are always finished before ten o'clock, because Night Owl, despite the name, has an early start.`,   // B38: B38B copy
    known: `A thread that begins 'A few observations' and ends a company.`,   // B38
    never: `A cup of tea, gone cold mid-thread.`,   // B38
    warning: `A magnifying glass has appeared in your replies.` },
  'stackhausen': {
    name: `Maximilian Stackhausen`, role: `Bitcoin's largest corporate holder`,
    intro: `Maximilian Stackhausen turned his software company into a pile of Bitcoin, then borrowed money to make the pile bigger. He tweets at 4:17am. He has never sold. Recent reports suggest he no longer remembers what selling is.`,   // B38: B38B copy
    known: `Selling bonds to buy coins, then selling more bonds to buy more coins.`,   // B38
    never: `An alarm set for 4:16am.`,   // B38
    warning: `He is quoting a castle builder who never existed.` }, // B38: distance fix (warning line replaced)
  'snark': {
    name: `Tony Snark`, role: `CEO of Volterra and Apex Orbital`,
    intro: `Tony Snark builds electric cars and rockets, then tweets at 3am about a dog coin. In a single quarter he has bought Bitcoin, sold Bitcoin, stamped his feet about Bitcoin and forgotten Bitcoin existed.`,   // B38: B38B copy
    known: `Moving markets with one emoji.`,   // B38
    never: `A phone, and nobody brave enough to take it off him.`,   // B38
    warning: `It is 3am.` },
  'gigastack': {
    name: `Baron Gigastack`, role: `Announcer of impossible holdings`,
    intro: `Baron Gigastack announces how much Bitcoin he owns every few months. The number is always bigger, and lately bigger than the total supply. He doesn't explain. He says 'anyway', and leaves.`,   // B38: B38B copy
    known: `Holding 34 million Bitcoin, out of 21 million.`,   // B38
    never: `The word 'anyway', used as a full stop.`,   // B38
    warning: `Someone has asked for proof. He has said 'anyway'.` },   // B38
  'vantage-twins': {
    name: `The Vantage Twins`, role: `Exchange founders, in unison`,
    intro: `The Vantage Twins are identical, inseparable and permanently on television. They won a lawsuit, bought Bitcoin with the money and now run an exchange. Ask either one a question and both answer, in the same sentence, about financial freedom.`,   // B38: B38B copy
    known: `Answering a question about fees with a speech about the next generation.`,   // B38
    never: `Each other. Nobody has seen one twin alone, and nobody wants to.`,   // B38
    warning: `One of them has started a sentence without the other.` },   // B38
  'sprawl': {
    name: `Dr Rutherford Sprawl`, role: `Rival-platform founder`,
    intro: `Dr Rutherford Sprawl founded a rival blockchain and has been furious ever since about a group chat that voted on a mascot. He also runs a self-driving lawnmower company, a philosophy podcast and a digital ID scheme in a country he won't name, and livestreams about all of them.`,   // B38: B38B copy
    known: `Livestreams titled 'quick update' that run for three hours.`,   // B38
    never: `A ring light and a grievance, both always on.`,   // B38
    warning: `'Let me be very clear.'` },   // B38
  'downturn': {
    name: `Cassius Downturn`, role: `Personal-finance author`,
    intro: `Cassius Downturn has predicted the same collapse every year for forty years. When it doesn't come, he was early. When it does, he was right. He sells a course on telling the difference, now in its 31st edition.`,   // B38: B38B copy
    known: `Crash warnings with a discount code.`,   // B38
    never: `A warm, smug smile and the words 'I did say'.`,   // B38
    warning: `He is bullish. Run.` },   // B38
  'sunder': {
    name: `Halvar Sunder`, role: `Philosopher, author, podcast host`,
    intro: `Halvar Sunder makes the case for Bitcoin calmly, kindly and without ever raising his voice. One of the genuinely good ones. He also plays a ferocious guitar, which nobody expected and everybody now requests.`,   // B38: B38B copy
    known: `Long, quiet answers that make panicking people feel gently silly.`,   // B38
    never: `Tea, a notebook and a better question than yours.`,   // B38
    warning: `None. Enjoy it.` },
  'grandview': {
    name: `Rex Grandview`, role: `Podcaster, newsletter writer, fund manager`,
    intro: `Rex Grandview has a podcast, a newsletter and a fund, and every headline is the next chapter of an inevitable story. Every chapter is also, somehow, the whole story. He is equally thrilled about a war and a meme.`,   // B38: B38B copy
    known: `'That's the whole story.'`,   // B38
    never: `A microphone two inches from his face and a map of history behind it.`,   // B38
    warning: `'This changes everything', for the fourth time this week.` },   // B38
  'fleecington': {
    name: `Maximo Fleecington`, role: `Founder of Vaultspring`,
    intro: `Maximo Fleecington founded Vaultspring, the vault that pays a yield nobody can explain, least of all Maximo. He fires his banker live on stage at every event, and keeps a decommissioned submarine as a guest room.`,   // B38: B38B copy
    known: `'Fire your banker.'`,   // B38
    never: `A yield figure that has gone up since you last looked.`,   // B38
    warning: `Withdrawals 'temporarily paused for your protection'.` },   // B38
  'truehodl': {
    name: `Bastian Truehodl`, role: `Usually right`,
    intro: `Bastian Truehodl is usually right. That isn't the problem. The problem is the temperature: a forty-post thread for every disagreement, and a habit of praising something on Monday and demanding a lifetime ban for it by Thursday.`,   // B38: B38B copy
    known: `'Objectively.' 'Unequivocally.' 'The data is clear.'`,   // B38
    never: `A forty-post thread in drafts, just in case.`,   // B38
    warning: `You agreed with him yesterday.` },   // B39: comma added for the entry below
  'bullionbob': {   // B39
    name: `Bullion Bob`, role: `Gold bug, television regular`,   // B39
    intro: `Bullion Bob has predicted Bitcoin's collapse on television every six months since 2013, and he is still waiting. He keeps his savings in gold bars, his gold bars in a vault, and the vault key on a lanyard he wears to bed.`,   // B39
    known: `Calling the top, the bottom and the end, all on the same chart.`,   // B39
    never: `A gold tie pin and a hand-drawn chart that only goes down.`,   // B39
    warning: `He has started a sentence with 'Mark my words'.` },   // B39; B40: comma added for the entries below
  // B40 audit finding 8: four recurring characters had no dossier. Invented detail only (the distance rule); no portrait yet.
  'wigmore': {   // B40
    name: `Wigmore`, role: `Presidential candidate, later president`,   // B40
    intro: `Wigmore discovered Bitcoin the same week he discovered it had voters. He announces policies faster than his staff can write them down, and his staff have learned to write very fast.`,   // B40
    known: `Policies with a name and a logo, and a page to follow later.`,   // B40
    never: `A podium, a crowd, and a script he has decided not to read.`,   // B40
    warning: `He has promised a reserve of something.` },   // B40
  'rackblock': {   // B40
    name: `Leopold Rackblock`, role: `Asset manager, recent convert`,   // B40
    intro: `Leopold Rackblock runs Bellweather Global, which looks after more money than most countries print. He changes his mind about once a decade, usually the week after his clients have changed theirs.`,   // B40
    known: `Calling something dangerous, then launching a fund that holds it.`,   // B40
    never: `A prospectus folded into his breast pocket.`,   // B40
    warning: `He has used the phrase 'on our terms'.` },   // B40
  'zucchino': {   // B40
    name: `Frankenstein Zucchino`, role: `The casino's self-appointed grown-up`,   // B40
    intro: `Frankenstein Zucchino runs an exchange, a trading desk and a charity, and swears there is a wall between them. Nobody has seen the wall. He gives talks on responsibility to rooms full of people he owes money to.`,   // B40
    known: `Explaining risk to regulators, warmly and at length.`,   // B40
    never: `A spreadsheet with a tab marked 'other'.`,   // B40
    warning: `His balance sheet has been described as 'basically fine'.` },   // B40
  'greybeard': {   // B40
    name: `Cypher Greybeard`, role: `Cypherpunk elder`,   // B40
    intro: `Cypher Greybeard designed the Ledgerstone protocol before most of the industry could type. He posts about once every three years, and each post is studied like scripture by people who never read the last one.`,   // B40
    known: `Being cited by everyone and seen by nobody.`,   // B40
    never: `A signed message at the foot of a two-line post.`,   // B40
    warning: `He has logged in.` }   // B40
};

// B36: the dossier card (portrait, name, role, intro, three labelled lines) for a character,
// exactly once per run. A missing portrait drops out and the text takes the full width.
// B39: a character with no portrait file yet can name a stand-in image in CHAR_PORTRAIT_FALLBACK, shown as a square
// B39: centre crop (the portrait box is square with object-fit: cover); if that fails too the portrait drops out.
// B39D: the files in images/characters/ are listed in PORTRAITS_PRESENT (as ILLUSTRATIONS_PRESENT lists the event
// B39D: illustrations), so no missing file is ever requested and the console shows no 404. When Bullion Bob's portrait
// B39D: is drawn, save it as images/characters/bullionbob.png and add 'bullionbob' to this list: that one line is the switch.
// B42: Rackblock, Zucchino and Greybeard's portraits are in (1024 px copies of art_source/characters/), and Griftbeard's
// B42: hatless portrait replaced his wizard one. A new portrait is a 1024 px copy in images/characters/<key>.png plus its key
// B42: in this list (that one line is the switch). Wigmore stays text-only by decision.
const PORTRAITS_PRESENT = new Set([   // B39D
  'pullman', 'baghead', 'quitman', 'butternubkin', 'griftbeard', 'prattsworth-hero', 'bungworth', 'sellsworth',   // B39D
  'nightowl', 'stackhausen', 'snark', 'gigastack', 'vantage-twins', 'sprawl', 'downturn', 'sunder',   // B39D   // B47: the removed litigant's key dropped
  'grandview', 'fleecington', 'truehodl', 'bullionbob',   // B39D; B40: Bullion Bob's portrait is in (signed off 2026-11-20); B42: comma added
  'rackblock', 'zucchino', 'greybeard'   // B42
]);   // B39D
const CHAR_PORTRAIT_FALLBACK = {   // B39
  'bullionbob': 'images/events/re-bullion-bob-recurring.png'   // B39: his event illustration until he is in PORTRAITS_PRESENT; B40: kept as the stand-in pattern, unused while his portrait is listed
};   // B39
function charIntro(charKey) {
  if (state.introducedChars.has(charKey)) return '';
  state.introducedChars.add(charKey);
  const d = CHAR_INTROS[charKey];
  if (!d) return '';
  const fallback = CHAR_PORTRAIT_FALLBACK[charKey];   // B39
  const dropOut = `if (this.parentElement) this.parentElement.classList.add('no-portrait'); this.remove();`;   // B39: the old onerror, unchanged
  // B39D: a listed portrait as before; otherwise the stand-in crop straight away; otherwise no portrait at all.
  const portrait = PORTRAITS_PRESENT.has(charKey)   // B39D
    ? `<img src="images/characters/${charKey}.png" class="char-intro-portrait dossier-portrait" alt="" onerror="${dropOut}">`   // B39D
    : fallback   // B39D
      ? `<img src="${fallback}" class="char-intro-portrait dossier-portrait portrait-fallback" alt="" style="object-fit: cover; object-position: center;" onerror="${dropOut}">`   // B39D
      : '';   // B39D
  return `<div class="char-intro-card char-dossier${portrait ? '' : ' no-portrait'}">${portrait}` +   // B39D: no-portrait when nothing is listed
    `<div class="dossier-head"><div class="dossier-name">${d.name}</div><div class="dossier-role">${d.role}</div></div>` +
    `<div class="dossier-body"><p class="dossier-intro">${d.intro}</p>` +
    `<dl class="dossier-facts"><div><dt>Known for</dt><dd>${d.known}</dd></div>` +
    `<div><dt>Never seen without</dt><dd>${d.never}</dd></div>` +
    `<div><dt>Warning sign</dt><dd>${d.warning}</dd></div></dl></div></div>`;
}

// B38: how a dispatch names each roster character, for the modal() safety net that prepends the
// dossier of a character named before being introduced. Case-sensitive, whole words; the
// default is the last word of the dossier name (Rage Quitman -> Quitman).
const CHAR_NAME_PATTERNS = {   // B38
  'prattsworth-hero': /\bPrattsworth\b/,   // B38
  'nightowl': /\bNight Owl\b/,   // B38
  'vantage-twins': /\bVantage [Tt]wins\b/,   // B38
  'downturn': /\bCassius Downturn\b|\bDownturn\b(?= says| is| has| publishes| responds)/,   // B38: "Downturn" alone is also an ordinary word
  'sprawl': /\bRutherford Sprawl\b|\bDr Sprawl\b|\bSprawl\b(?! of)/,   // B38; B39: comma added
  'bullionbob': /\bBullion Bob\b/   // B39: the full name only (a bare "Bob" is not him)
};   // B38
function charNameRegex(charKey) {   // B38
  if (CHAR_NAME_PATTERNS[charKey]) return CHAR_NAME_PATTERNS[charKey];   // B38
  const d = CHAR_INTROS[charKey];   // B38
  const last = d ? d.name.split(' ').pop() : charKey;   // B38
  return new RegExp('\\b' + last + '\\b');   // B38
}   // B38

// Map recurring event ids → character key. Each mapped character is capped at
// CHAR_EVENT_CAP events per run, so the roster rotates instead of one loudmouth
// dominating. Events not in this map (generic flavour, the Yellow Puppet, Bullion Bob)   // B39: Bob has a dossier now (bullion-bob-debut, or the modal() safety net), still uncapped
// are uncapped by design. Prattsworth, a two-phase character, gets a
// separate cap per phase so both arcs are seen.
// B47: Night Owl has one phase now (the journalist), keyed 'nightowl-journalist' as before.
const CHAR_EVENT_CAP = 2;
const CHAR_OF = {
  're-bayleaf-grift': 'pullman',
  're-shabooboo': 'baghead',
  're-verminsky': 'quitman',
  're-butternubkin': 'butternubkin',
  're-wormbeard': 'griftbeard',
  're-slop': 'prattsworth-wiztard',
  're-slop-positive': 'prattsworth-hero',
  're-snark-tantrum': 'snark',
  're-poindexter': 'bungworth',
  're-retodd': 'sellsworth',
  // B47: the removed litigant's pool and Night Owl's defender pool were taken out, with their two entries here
  're-spacecat-journalist': 'nightowl-journalist', // B36: was 'spacecat-journalist'
  're-stackhausen-rant': 'stackhausen',
  're-gigastack': 'gigastack',
  're-vantage-twins': 'vantage-twins',
  're-sprawl': 'sprawl',
  're-downturn': 'downturn',
  're-sunder': 'sunder',
  're-grandview': 'grandview',
  're-fleecington': 'fleecington',
  're-truehodl': 'truehodl'
};
