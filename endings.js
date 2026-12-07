// endings.js -- ENDING_IMAGES map, checkEndings(), endingChoiceRecap(), endGame().
// Split from SATOSHI_v0.12_NO_IMAGES.html on 2026-08-01.
// ENDING_IMAGES paths updated to point at app/images/endings/ (see Build Log B2).

const ENDING_IMAGES = {
  "hyperbitcoinisation": "images/endings/hyperbitcoinisation.png",
  "bitcoin-standard": "images/endings/bitcoin-standard.png",
  "pyrrhic": "images/endings/pyrrhic.png",
  "bitthereum": "images/endings/bitthereum.png",
  "failure-to-launch": "images/endings/failure-to-launch.png",
  "fud-victory": "images/endings/fud-victory.png",
  "casino-capture": "images/endings/casino-capture.png",
  "stalemate": "images/endings/stalemate.png",
  // Ninth ending (v0.13 slot): shown only once the file exists and is listed in
  // ILLUSTRATIONS_PRESENT (app/game.js); until then the end screen has no image.
  "protocol-death": "images/endings/protocol-death.png",
  // B17: the secret ending (its name is only ever decoded at runtime, see SECRET_ENDING below)
  "number-go-up": "images/endings/number-go-up.png"
};

// B17: the secret ending's text is stored lightly encoded (base64 of the UTF-8 text) and
// decoded at runtime, so a plain-text search of the repository does not spoil it. This is
// deliberate and is NOT security: anyone with the browser's developer tools can read it.
const SECRET_ENDING = {
  key: 'number-go-up',
  headline: 'TlVNQkVSIEdPIFVQ',
  body: 'PHA+WW91IG5ldmVyIHNwZW50IGl0LiBOb3Qgb24gbm9kZXMsIG5vdCBvbiBzY2hvb2xzLCBub3Qgb24gYSBzaW5nbGUgbWVldHVwLiBZb3UganVzdCBoZWxkLCBhbmQgaGVsZCwgYW5kIHRoZSBwaWxlIGdyZXcgdW50aWwgaXQgYmVudCB0aGUgZWNvbm9teSBhcm91bmQgaXQgdGhlIHdheSBhIHBsYW5ldCBiZW5kcyBsaWdodC48L3A+PHA+VGhlIHByaWNlIGRvdWJsZXMuIFRoZW4gZG91YmxlcyBhZ2Fpbi4gQnkgVHVlc2RheSBvbmUgc2F0IGJ1eXMgYSBob3VzZS4gQnkgRnJpZGF5IGl0IGJ1eXMgdGhlIE1vb24sIGFuZCB0aGUgTW9vbidzIG93bmVycyBhY2NlcHQsIGJlY2F1c2UgdGhleSB3b3VsZCBxdWl0ZSBsaWtlIHNvbWUgc2F0cy48L3A+PHA+RWNvbm9taXN0cyBjb252ZW5lIGFuIGVtZXJnZW5jeSBzdW1taXQgYW5kIGFncmVlLCB1bmFuaW1vdXNseSwgdGhhdCB0aGlzIGNhbm5vdCBoYXBwZW4uIEl0IGhhcHBlbnMgZHVyaW5nIHRoZSBzdW1taXQuIFNvbWV3aGVyZSBhIGNlbnRyYWwgYmFua2VyIHRyaWVzIHRvIHByaW50IGVub3VnaCBtb25leSB0byBidXkgYSBzaW5nbGUgc2F0LCBhbmQgcnVucyBvdXQgb2YgemVyb2VzIGJlZm9yZSBoZSBydW5zIG91dCBvZiBwYXBlci48L3A+PHA+VGhlIG51bWJlciBrZWVwcyBnb2luZy4gSXQgZ29lcyBwYXN0IHRoZSBwb2ludCB3aGVyZSBudW1iZXJzIG1lYW4gYW55dGhpbmcsIHBhc3QgdGhlIHBvaW50IHdoZXJlIHRoZSBnYW1lIHlvdSBhcmUgcGxheWluZyBjYW4gY291bnQgaXQuIFlvdSBzYXcgaXQgaGFwcGVuLiBUaGUgaW50ZXJmYWNlIHRyaWVkIGl0cyBiZXN0LjwvcD48cD5FdmVyeSBCaXRjb2luZXIgeW91IGV2ZXIgYXJndWVkIHdpdGggaXMgbm93IHJpZ2h0LiBUaGV5IGFyZSBhbGwgcmlnaHQgYXQgdGhlIHNhbWUgdGltZSwgYWJvdXQgZXZlcnl0aGluZywgZm9yZXZlci4gSXQgaXMgdW5iZWFyYWJsZS48L3A+PHA+TnVtYmVyIGdvIHVwLiBOdW1iZXIgZ28gdXAuIE51bWJlciBnbzwvcD4=',
  achName: 'TnVtYmVyIGdvIHVw',
  achDesc: 'WW91IG5ldmVyIHNwZW50IGl0LiBMb29rIHdoYXQgeW91IGRpZC4='
};
// Plain JavaScript decoder (the simulator's vm context has no atob or TextDecoder).
function decodeSecret(b64) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const bytes = [];
  let buf = 0, bits = 0;
  for (const ch of b64) {
    const v = A.indexOf(ch);
    if (v < 0) continue;   // padding
    buf = ((buf << 6) | v) & 0xffffff; bits += 6;
    if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 255); }
  }
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    const c = bytes[i];
    if (c < 128) out += String.fromCharCode(c);
    else if (c < 224) out += String.fromCharCode(((c & 31) << 6) | (bytes[++i] & 63));
    else if (c < 240) out += String.fromCharCode(((c & 15) << 12) | ((bytes[++i] & 63) << 6) | (bytes[++i] & 63));
    else { const cp = ((c & 7) << 18) | ((bytes[++i] & 63) << 12) | ((bytes[++i] & 63) << 6) | (bytes[++i] & 63); out += String.fromCodePoint(cp); }
  }
  return out;
}
const _secretCache = {};
function secretText(field) {
  if (!(field in _secretCache)) _secretCache[field] = decodeSecret(SECRET_ENDING[field]);
  return _secretCache[field];
}

// B27: every standard ending's key (ENDING_IMAGES, records, the gallery) and headline, in
// gallery order. The secret ending comes last; its headline is decoded on first use.
const STANDARD_ENDINGS = [
  ['hyperbitcoinisation', 'HYPERBITCOINISATION'],
  ['bitcoin-standard', 'BITCOIN STANDARD'],
  ['pyrrhic', 'PYRRHIC VICTORY'],
  ['stalemate', 'PERPETUAL STALEMATE'],
  ['casino-capture', 'CASINO CAPTURE'],
  ['fud-victory', 'FUD VICTORY'],
  ['bitthereum', 'BITTHEREUM'],
  ['failure-to-launch', 'FAILURE TO LAUNCH'],
  ['protocol-death', 'PROTOCOL DEATH']
];
function endingKeyFor(headline) {
  const hit = STANDARD_ENDINGS.find(e => e[1] === headline);
  if (hit) return hit[0];
  return headline === secretText('headline') ? SECRET_ENDING.key : null;
}
function endingHeadlineFor(key) {
  const hit = STANDARD_ENDINGS.find(e => e[0] === key);
  if (hit) return hit[1];
  return key === SECRET_ENDING.key ? secretText('headline') : key;
}

// ============================================================
// ENDINGS
// ============================================================
// Ending texts used by more than one gate (B32 tuning: the fallback month reuses them).
const BITCOIN_STANDARD_TEXT =
      '<p>Bitcoin is the world\'s reserve asset. The thesis held. But the road here was not clean, and the world that results carries the marks of the compromises you made along the way.</p>' +
      '<p>The money is sound. Inflation as a permanent feature of life is over, and that alone reshapes everything downstream. Nations hold Bitcoin reserves. The endless deficit-financed wars become harder to fund, and fewer of them happen. A generation grows up never expecting their savings to evaporate. That part is real, and it is good.</p>' +
      '<p>But the on-ramps are gated. For most people, Bitcoin is something held through an institution, accessed through an app, owned in the way one owns shares in a fund: legally, contingently, on someone else\'s ledger. Self-custody remains the practice of a dedicated minority who understood early what they were protecting. The casino did not die. It was professionalised, regulated, and given a respectable suit.</p>' +
      '<p>So the world is freer than the one that came before, but not as free as it could have been. The boot is lighter. It has not been removed. Humanity climbs out of the inflationary trap and into a sounder, calmer century, and most people never quite realise how much closer they came to holding the keys themselves.</p>' +
      '<p>It is a win. Just not the clean one. The plebs who remember the early fight know exactly which compromises cost what.</p>';
const PYRRHIC_TEXT =
      '<p>Bitcoin won. Adoption is near-total. And in winning, it became the thing it was built to escape.</p>' +
      '<p>Almost nobody holds their own keys. The coins sit with a handful of regulated custodians, the same institutions that ran the old system, now running the new one with better branding. To move your Bitcoin, you ask permission. Usually permission is granted. The fact that it can be withheld is the whole point, and everyone has quietly learned not to test it.</p>' +
      '<p>The 21 million cap survived. That was supposed to be the part that mattered. But scarcity without sovereignty turns out to be a cage with a fixed number of bars. The supply cannot be inflated, so instead access is rationed, addresses are screened, and transactions are reversed when the right authority decides they should be. The money is hard. The people holding it are soft targets.</p>' +
      '<p>Programmable controls that the central banks could only dream of building into a CBDC were built, instead, on top of Bitcoin, by the private custodians who now hold the world\'s savings. Your spending is legible. Your wallet can be frozen between heartbeats. The surveillance state did not need to defeat Bitcoin. It simply waited for everyone to hand their coins to intermediaries, and then it asked the intermediaries nicely.</p>' +
      '<p>The plebs who warned about exactly this are still here. They still hold their own keys. There are fewer of them every year, and the noose tightens around the practice itself. They won the war and lost the why. Somewhere, a node still runs, refusing. For now.</p>';

// B38: the body for a run captured mid-game ({year} is the year the bar fills).
const CAPTURE_FILLED_TEXT = "<p>In {year} it stopped being a fight. The custodians held the coins, the exchanges held the custodians, and the regulators held the exchanges. Nobody had to ban Bitcoin. It was absorbed, one convenient account at a time.</p><p>The price still goes up, mostly. The chart is still orange. You can buy it in your banking app, between the premium bonds and the share-of-a-racehorse fund, and you cannot withdraw it, because withdrawals are 'a regulated activity' and you are not regulated. The 21 million cap is in the terms and conditions, page 71, under 'subject to change'.</p><p>The plebs who ran nodes still run them. Their blocks are perfectly valid and nobody is looking at them. The network won the adoption race and lost the only race that mattered, because every shortcut it took was a door someone else could lock.</p>";   // B38
function checkEndings() {
  if (state.gameEnded) return;

  // B17: the secret ending. Holding B32_TUNING.HOARD_THRESHOLD Conviction at one time, once
  // Satoshi has stepped away. Checked first, so it takes precedence over every other ending.
  // B39D: and only while Capture is below B32_TUNING.HOARD_CAPTURE_BELOW (50%): a hoard held inside a captured system is not a win.
  // B40: and only before B32_TUNING.HOARD_BEFORE_MONTH: the deliberate hoarder gets there about a year and a half before a
  // B40: patient never-spend player, so the window keeps the secret ending for hoarders and leaves FUD VICTORY to the patient.
  if (!state.satoshiActive && state.conviction >= B32_TUNING.HOARD_THRESHOLD && (state.capture || 0) < B32_TUNING.HOARD_CAPTURE_BELOW && state.month < (B32_TUNING.HOARD_BEFORE_MONTH || 1e9)) {   // B39D; B40: the time window
    return endGame('good', secretText('headline'), secretText('body') + endingChoiceRecap());
  }

  // B38: a full Capture bar ends the run as CASINO CAPTURE, whatever adoption is (after the secret ending,
  // before the adoption endings). The 2044 CASINO CAPTURE below is unchanged.
  if (state.captureOn && state.capture >= 100) {
    const yr = yearOfMonth(state.captureFilledMonth !== null ? state.captureFilledMonth : state.month);   // B38
    return endGame('bad', 'CASINO CAPTURE', CAPTURE_FILLED_TEXT.replace('{year}', yr) + endingChoiceRecap());   // B38
  }

  // Win conditions are gated on month and supporting flags: Bitcoin cannot have hyperbitcoinised
  // in 2017. The game keeps running well past present day so endings can stack with future events.
  // Earliest possible Hyperbitcoinisation: month 200 (~mid-2025).
  // Earliest possible Bitcoin Standard: month 192 (~early 2025).

  const flagPoints = (
    ((state.flags.has('etfs-resisted') || state.flags.has('etf-resisted')) ? 1 : 0) +
    (state.flags.has('spam-pushback') ? 1 : 0) +
    (state.flags.has('concentration-warned') ? 1 : 0) +
    (state.flags.has('custody-narrative-reinforced') ? 1 : 0) +
    (state.flags.has('greybeard-spoken') ? 1 : 0) +
    (state.flags.has('wiztards-humiliated') ? 1 : 0) +
    (state.flags.has('wiztards-exposed') ? 1 : 0) +
    (state.flags.has('6102-warning') ? 1 : 0) +
    (state.unlocks.has('mining-pool-revolt') ? 1 : 0) +
    (state.unlocks.has('privacy-tools') ? 1 : 0) +
    (state.unlocks.has('multisig-everywhere') ? 1 : 0)
  );

  // HYPERBITCOINISATION: the cleanest win. Requires real time to play out + supporting flags.
  // Focus 97+ (was 75; tuned with the simulator on 2026-11-17). Nations and flags unchanged.
  if (state.month >= B32_TUNING.HYPER_FROM_MONTH && state.adoption >= 80 && state.focus >= 97 && state.nations >= B32_TUNING.HYPER_NATIONS && flagPoints >= 4) {
    return endGame('good', 'HYPERBITCOINISATION',
      '<p>You did it. Adoption is high, the focus never wavered, dozens of nations hold reserves, and the battles that mattered were won. What follows is not a prediction. It is the world your choices made plausible.</p>' +
      '<p>The transition is not a single day. It is a slow dawn. Over years, then decades, the unit of account quietly changes underneath everything. Prices stop being quoted in a currency that loses a third of its value each generation. People save without thinking about it, because saving no longer requires a strategy. A loaf of bread costs fewer sats every year, and nobody finds this strange anymore.</p>' +
      '<p>The largest line item in every national budget for a century was the management, servicing, and inflating-away of debt. That machinery winds down. Governments that cannot print cannot fund permanent war on credit, so they stop fighting wars they cannot afford. Conflict does not vanish, because humans remain human. But the wars of empire, financed by the silent tax on every saver, become unaffordable. The plebs were right about that part.</p>' +
      '<p>Abundance, it turns out, was always downstream of sound money. When the savings of billions can no longer be quietly confiscated, capital flows toward things that last. Energy gets cheaper because mining underwrote the buildout of every stranded and renewable source on Earth. The grid is stable. The lights stay on. The surplus is real, and it compounds.</p>' +
      '<p>And then, with the foundation finally sound, humanity does what it does best when it is not busy surviving. It explores. Outward, to a Moon settled and a Mars no longer dependent on Earth, both running on the same money the plebs ran. And inward, because a species no longer optimising for the next quarter has time, at last, to ask what any of it was for.</p>' +
      '<p>Humans thrive in abundance, through scarcity. They explore space, together, both inner and outer. Forever, in peace. As Uncle Bill would say.</p>' +
      endingChoiceRecap());
  }

  // BITCOIN STANDARD: adoption is global but with compromises along the way
  // B32 tuning: the Focus line shared by BITCOIN STANDARD and the hollow (PYRRHIC) win (was a literal 50).
  const hollow = state.focus < B32_TUNING.ENDING_HOLLOW_FOCUS;
  if (state.month >= B32_TUNING.STANDARD_FROM_MONTH && state.adoption >= 80 && !hollow && state.nations >= B32_TUNING.STANDARD_NATIONS) {   // B35: month was 192   // was 6 (B32 follow-up)
    return endGame('mixed', 'BITCOIN STANDARD', BITCOIN_STANDARD_TEXT + endingChoiceRecap());
  }

  // B32 tuning (ruling 2026-11-17): adoption alone no longer ends a healthy run. At 80%
  // adoption with Focus at or above B32_TUNING.ENDING_HOLLOW_FOCUS the run waits for the
  // nations (BITCOIN STANDARD or HYPERBITCOINISATION above), and a run that has waited ends
  // at B32_TUNING.ENDING_FALLBACK_MONTH as BITCOIN STANDARD or PYRRHIC VICTORY by Focus.
  if (state.month >= B32_TUNING.STANDARD_FROM_MONTH && state.adoption >= 80 && !hollow) {   // B35: month was 192
    if (!state.flags.has('waiting-for-nations') && !modalOpenNow()) {
      state.flags.add('waiting-for-nations');
      log('neutral', 'Waiting for the nations', `Adoption has reached 80%. BITCOIN STANDARD needs ${B32_TUNING.STANDARD_NATIONS} reserve nations; there are ${Math.floor(state.nations)}.`);
      modal({
        cat: 'Milestone',
        icon: pixelIcons.globe,
        title: 'The world uses it. Now the nations have to hold it.',
        body: `<p>Adoption is at 80%. The run goes on until enough nations hold Bitcoin in reserve: ${B32_TUNING.STANDARD_NATIONS} for BITCOIN STANDARD, ${B32_TUNING.HYPER_NATIONS} (with Focus 97 or more) for HYPERBITCOINISATION. There are ${Math.floor(state.nations)} so far. Let Focus fall below ${B32_TUNING.ENDING_HOLLOW_FOCUS} and it becomes a hollow win.</p>`,
        actions: [{ text: 'Keep going', cost: 0, effect: () => {} }]   // B42: lone button, no line (the body explains the wait)
      });
    }
  }
  if (state.flags.has('waiting-for-nations') && state.month >= B32_TUNING.ENDING_FALLBACK_MONTH) {
    if (!hollow) {
      return endGame('mixed', 'BITCOIN STANDARD', BITCOIN_STANDARD_TEXT + endingChoiceRecap());
    }
    return endGame('bad', 'PYRRHIC VICTORY', PYRRHIC_TEXT + endingChoiceRecap());
  }

  // PYRRHIC VICTORY: high adoption but hollow (B32 tuning: only when Focus is below the line)
  if (state.month >= B32_TUNING.PYRRHIC_FROM_MONTH && state.adoption >= 80 && hollow) {   // B35: month was 192
    return endGame('bad', 'PYRRHIC VICTORY', PYRRHIC_TEXT + endingChoiceRecap());
  }

  // Focus collapse: bitthereum
  if (state.focus <= 0) {
    return endGame('bad', 'BITTHEREUM',
      '<p>The focus is gone. It did not vanish in a dramatic collapse. It drained away through a thousand small distractions and concessions, each one reasonable on its own, that added up to losing sight of the entire point.</p>' +
      '<p>The block space that was meant to settle the savings of humanity is now a congested general-purpose database. Inscriptions, tokens, registries, and the speculative detritus of a dozen failed "use cases" compete for room with actual money. Fees are unpredictable. The mempool is a junkyard. Using Bitcoin to send value feels like posting a letter through a slot also being used to mail bricks.</p>' +
      '<p>The captured developers got their changes through, one careful soft fork at a time. The relay defaults were weakened. The filtering nodes were shamed into submission. The tools to route around the network\'s consensus were built, shrugged about, and shipped, by people who insisted they held no opinion on what they were enabling. They held no opinion. That was the problem.</p>' +
      '<p>The 21 million cap remains, technically. It is the last sound thing about the system, and it now sits at the centre of a machine that has forgotten why scarcity ever mattered. Bitcoin became a slow, expensive, congested version of the very platforms it was meant to render obsolete. The maximalists were right about those platforms. They just watched their own become one.</p>' +
      '<p>Somewhere there is a fork, a small one, run by plebs who kept the original rules. They call it Bitcoin. So does the chain that won. Only one of them still means it.</p>' +
      endingChoiceRecap());
  }

  // Adoption collapse: failure to launch
  // Adoption at or below 2.5% for a year, after month 72 (was 0.5% after month 36;
  // tuned with the simulator on 2026-11-17).
  if (state.adoption <= failLine() && state.month > 72 && !state.satoshiActive) {   // B35: was a flat 2.5 (see B32_TUNING.FAIL_RATIO)
    state._adoptionDeadSince = state._adoptionDeadSince || state.month;
    if (state.month - state._adoptionDeadSince > 12) {
      return endGame('bad', 'FAILURE TO LAUNCH',
        '<p>It never took hold. Not with a bang, not with a ban, just with a long slow loss of interest that no single moment could be blamed for.</p>' +
        '<p>The network kept producing blocks for an audience that thinned out year after year. The true believers posted into an emptying room. The price, no longer supported by anyone needing the thing the price was for, drifted down toward the cost of the electricity required to secure it, and then below it. Miners switched off. Hashrate fell. The difficulty adjustments could not save a network nobody was using.</p>' +
        '<p>The world carried on with the money it already had. The inflation continued, quietly taxing every saver as it always had. The wars continued, financed the way they had always been financed. The surveillance tightened, because the one tool that might have offered an exit had been left, by its own stewards, to wither.</p>' +
        '<p>In the histories, Bitcoin gets a paragraph. The right idea, the elegant solution to a problem everyone agreed was real, executed by a community that could not hold the line long enough for the world to notice. A cypherpunk footnote. A what-if. The whitepaper still circulates among the curious, the way old manifestos do, describing a future that did not arrive.</p>' +
        '<p>It was all there. The plebs just could not keep the fire lit.</p>' +
        endingChoiceRecap());
    }
  } else if (state.adoption > Math.min(0.5, failLine())) {   // B35: was > 0.5
    state._adoptionDeadSince = null;
  }

  // GAME NEVER ENDS AT PRESENT DAY. The future is open and ridiculous.
  // Only end at month 420 (~year 2044) if nothing decisive has happened, and only then by exhaustion.
  if (state.month >= 420) {
    // FUD VICTORY: adoption under 56% in 2044, so most people never held a sat (was under 20,
    // which almost no run reached; tuned with the simulator on 2026-11-17 to 50; B32 tuning
    // pass p7 raised it from 50 to 56 because FUD VICTORY had fallen to 0.3% of games).
    if (state.adoption < B32_TUNING.FUD_LINE) {   // B35: was a literal 56
      return endGame('bad', 'FUD VICTORY',
        '<p>Thirty-five years on, Bitcoin remains what its critics always insisted it was: a niche. A curiosity. A thing some people are into.</p>' +
        '<p>The narrative war was lost slowly and completely. Every cycle, the same headlines: it is dead, it is for criminals, it boils the oceans, it is about to be banned. None of it was ever quite true, and none of it ever needed to be. Repetition did the work that accuracy could not. The majority of the world\'s people, four decades in, have never held a single sat, and could not tell you what one is.</p>' +
        '<p>The old system won by simply refusing to be curious. The inflation continued. The savers were taxed in silence. The wars were funded. The surveillance deepened, and when the programmable money finally did arrive, it arrived wearing a government badge, and the population accepted it because the one alternative had been successfully painted as a scam for the better part of half a century.</p>' +
        '<p>The plebs who held are old now. They were right. Being right was not enough. The thesis sits unfinished, and almost nobody knows there was a thesis at all.</p>' +
        endingChoiceRecap());
    }
    if (state.focus < 30) {
      return endGame('bad', 'CASINO CAPTURE',
        '<p>Thirty-five years on, Bitcoin is everywhere and means nothing. It won adoption and lost its identity in the same motion.</p>' +
        '<p>In the public mind there is no longer any line between Bitcoin and "crypto". It is all one undifferentiated casino: the memecoins, the tokenised everything, the AI-agent gambling tokens, the JPEGs, and somewhere in the mix, indistinguishable from the noise, the thing that was once meant to be sound money. People speculate on it. People get rich and ruined on it. Almost nobody saves in it, because saving requires meaning, and the meaning was sold for engagement.</p>' +
        '<p>The hard cap is still there. It is a trivia answer now. The protocol that was supposed to separate money from state instead became another arena for the oldest game there is, the one where the house takes its cut and the participants tell themselves this time is different. The casino did not need to defeat Bitcoin. It only needed to make Bitcoin indistinguishable from itself.</p>' +
        '<p>The plebs who remember what it was for are quiet. There is not much left to say. They keep their keys, and they keep their counsel, and the noise rolls on without them.</p>' +
        endingChoiceRecap());
    }
    return endGame('mixed', 'PERPETUAL STALEMATE',
      '<p>Thirty-five years on, Bitcoin survives. It has not won. It has not lost. It simply persists, the way a river persists, neither defeating the bank nor being defeated by it, just continuing.</p>' +
      '<p>It is a meaningful slice of the world\'s savings now, held by a meaningful slice of the world\'s people. The money is sounder than it was. Some nations hold it. Some wars went unfunded because of it. The inflation tax is lighter than it would have been. These are real victories, and they were enough to matter, and not enough to finish.</p>' +
      '<p>The casino still spins beside it. The custodians still gather coins. The captured developers still propose their reasonable little changes, and the plebs still beat most of them back. Neither side can land the final blow. The fight that began in a whitepaper has become a permanent feature of the landscape, passed from one generation of plebs to the next like a watch handed down, still ticking, never quite done.</p>' +
      '<p>Maybe that is what victory actually looks like, for money. Not a triumphant end, but a line held, indefinitely, by people who refuse to stop holding it. The fight continues. It will always continue. The plebs remain.</p>' +
      endingChoiceRecap());
  }
}

// Builds a personalised recap of the player's actual run: the defining choices,
// pulled from flags, unlocks and stats, grouped by era. This is the player's story.
function endingChoiceRecap() {
  const f = state.flags;
  const u = state.unlocks;
  const era = (title, lines) => lines.length
    ? `<div class="recap-era"><div class="recap-era-title">${title}</div>` +
      lines.map(c => `<span class="recap-line">${c}</span>`).join('') + '</div>'
    : '';

  // The Satoshi era
  const sat = [];
  if (f.has('voluntary-step-away') || f.has('stepped-away')) sat.push('Satoshi stepped away cleanly. The pseudonym went dark. The network stood on its own.');
  if (f.has('stayed-on')) sat.push('Satoshi stayed on too long. The forum loved you. The exit got worse every month.');   // B38
  if (f.has('doxxed')) sat.push('Satoshi was doxxed. The OPSEC failed. The network survived its creator\'s unmasking.');
  if (f.has('overflow-resolved')) sat.push('You soft-forked the 184 billion BTC bug out of history in an afternoon. The 21M cap held because you held it.');

  // The wars
  const wars = [];
  if (f.has('segwit')) wars.push('You won the blocksize wars. Small blocks, Layer 2, the cypherpunks\' chain.');
  if (f.has('big-blocks-won')) wars.push('You sided with big blocks. Node count collapsed. The wrong timeline.');
  if (f.has('gox-ignored')) wars.push('You let the Gox lesson land cold. A generation of plebs lost their savings and most never came back.');
  if (f.has('ico-let-stand')) wars.push('You let ICO mania run. Some plebs left for "diversified crypto portfolios". The brand mush began here.');

  // The casino years
  const casino = [];
  if (f.has('volterra-reversed')) casino.push('Tony Snark pumped, reversed and stamped his feet. The energy FUD lingered either way.');
  if (f.has('slop-flipped')) casino.push('Merlin Prattsworth was visited by the Shitcoin Aliens and turned heel. You watched a good man put on the wizard hat.');
  if (f.has('wiztards-humiliated')) casino.push('You were there when the Wiztard Council danced, fell and disgraced itself on the Expo stage. The video remains undefeated.'); // B38: was "the Pullman stage" (Pullman may never have appeared)   // B42: Griftbeard rework (Part 4)
  if (f.has('wiztards-exposed')) casino.push('Night Owl traced the Wiztard money offshore and published the lot. The corruption is on the record because you amplified it.');
  if (f.has('bayleaf-called-out') && f.has('bayleaf-unchecked')) casino.push('You called out Rugger Pullman\'s grift once and let it slide another time. He still has the yachts.');   // B42 audit S4: both can be true
  else if (f.has('bayleaf-called-out')) casino.push('You called out Rugger Pullman\'s grift with receipts. Some sponsors backed away. He still has the yachts.');   // B42: Part 4 and audit S4
  else if (f.has('bayleaf-unchecked')) casino.push('You let Pullman\'s grift slide. The Overton window drifted. The yachts multiplied.');   // B42 audit S4: only when not called out too

  // The capture front
  const capture = [];
  if (f.has('corporate-capture-warned')) capture.push('When Leopold Rackblock pivoted to "a very sensible allocation", you named the capture play out loud, early.');   // B45 sweep: real name or brand replaced
  else if (f.has('funk-flipped')) capture.push('Leopold Rackblock pivoted from "criminals" to "a very sensible allocation" and you welcomed the validation. On his terms.');   // B45 sweep: real name or brand replaced
  if (u.has('embrace-etfs') || f.has('etfs-embraced') || f.has('etf-embraced')) capture.push('You embraced the ETFs. Adoption surged. The custodians gathered the coins.');
  if (u.has('resist-etfs') || f.has('etfs-resisted') || f.has('etf-resisted')) capture.push('You resisted the ETF vortex. "Not your keys" rang out. Plebs kept their coins.');
  if (f.has('ordinals-filtered')) capture.push('You filtered the Ordinals spam at the node level. Blocks stayed for money.');
  else if (f.has('ordinals-stand')) capture.push('You let the inscriptions stand. The mempool filled with monkey JPEGs and the casino moved in.');
  if (f.has('spam-pushback') || u.has('spam-pushback')) capture.push('You pushed back on block spam. The filtering nodes tightened the screws.');
  if (f.has('dev-capture-creeping')) capture.push('Dr. Bungworth\'s polite little BIPs kept advancing. The capture crept, one page-71 footnote at a time.');
  if (u.has('custodial-ln') || f.has('custodial-ln-bet')) capture.push('You bet on custodial Lightning. Onboarding got easy. "Your keys" became a marketing line.');
  if (u.has('sovereign-ln') || f.has('sovereign-ln-bet')) capture.push('You bet on sovereign Lightning. Onboarding was harder. The keys were real.');
  if (f.has('concentration-warned')) capture.push('You raised the Stackhausen concentration risk while everyone else posted fire emojis.');
  if (u.has('nation-state-game') || f.has('nation-state-bet')) capture.push('You played the nation state game. Strategic reserves formed. The genie left the bottle, escorted by officials.');
  if (u.has('circular-economies') || f.has('circular-bet')) capture.push('You built circular economies instead of courting treasuries. Sats circulated as actual money in a hundred local towns.');
  if (f.has('6102-warning')) capture.push('When the 6102 whispers surfaced, you amplified the warning. Self-custody migration accelerated.');
  if (f.has('stackhausen-confiscated')) capture.push(f.has('6102-warning') ? 'The 6102 order came on a Friday and took Stackhausen\'s coins, and very little else. The plebs had already gone home with theirs.' : 'The 6102 order came on a Friday and took Stackhausen\'s coins, then every custodial vault large enough to notice.');
  if (u.has('mining-pool-revolt')) capture.push('You broke the mining pool cartel. Miners pick their own blocks again.');
  if (u.has('privacy-tools')) capture.push('You pushed privacy tools. The chain analysts had a bad decade.');

  // The politics
  const politics = [];
  if (f.has('fart-exposed')) politics.push('You exposed President Wigmore\'s "Strategic Reserve" as rebranded seized coins. The theatre was named as theatre.');
  else if (f.has('fart-delivered-empty')) politics.push('President Wigmore signed his empty reserve order with a gold pen and you let the headlines stand.');
  if (f.has('fart-coin-rugged')) politics.push('WIG-COIN rugged the president\'s own supporters. Bitcoin\'s contrast sharpened. You pointed. You laughed. You stacked.');

  // The future
  const future = [];
  if (f.has('pq-fixed')) future.push('You rushed the quantum-safe addresses, then paid to do them properly.');   // B45
  else if (f.has('pq-rushed') && state.historicalFired.has('pq-rushed-bug')) future.push('You rushed the quantum-safe addresses in, and a student found the hole.');   // B45: rushed without the proper rewrite, once the hole has been found
  else if (f.has('pq-careful')) future.push('You shipped quantum-safe addresses slowly, and nobody\'s coins had to move.');   // B45
  else if (f.has('pq-waited')) future.push('You waited for the quantum computer. The freeze camp did not.');   // B45
  if (f.has('imf-caught-stacking')) future.push('The Global Stability Fund was caught stacking the asset it condemned. You made sure everyone saw.');   // B45 sweep: real name or brand replaced
  if (f.has('pension-domino')) future.push('The pension funds arrived with a one-slide thesis. The boring money never left.');
  if (f.has('vatican-mines')) future.push('The monks revealed their blessed hashrate. The orphanages did well.');   // B45 sweep: real name or brand replaced
  if (f.has('gen-z-stacking')) future.push('A generation flipped its savings from dollars to sats, one pay packet at a time.');   // B45 review: UK English
  if (f.has('cbdc-failed')) future.push('The surveillance money was offered to the public. The public declined. Quietly. Completely.');
  if (f.has('dollar-wobble')) future.push('A Treasury auction failed to clear and the dollar became, visibly, contingent.');
  if (f.has('mars-stacks')) future.push('Mars denominated its economy in sats, exactly as the whitepaper implied, with extra steps.');
  if (f.has('fiat-museum')) future.push('The last fiat currency went behind museum glass, fed liquidity on Sundays by volunteers.');
  if (f.has('maintenance-accepted')) future.push('The custodian\'s "scheduled maintenance" entered its third year and almost nobody minded. That was the tell.');
  if (f.has('maintenance-exodus')) future.push('When the custodian froze, you led a small exodus back to real keys. Small. Real.');
  if (f.has('moon-node-2')) future.push('The plebs put a node back on the Moon and defeated the shitcoin aliens with a polite sign.');
  if (f.has('hashgrrl-nobel')) future.push('A mining pool won the world\'s top prize for literature. You lived to see it.');   // B45 sweep: real name or brand replaced
  if (f.has('quitman-rechained')) future.push('Quitman resurfaced from years of silence and announced BCH 2: THE RECHAINING in a car park. Some things are eternal.');

  const nationsLine = state.nations >= 1
    ? `<span class="recap-nations">Nation-state reserves at the end: <b class="num">${Math.floor(state.nations)}</b>. It started with one volcano-powered country and an emoji.</span>`
    : '';

  // Tests (app/tests.js): one era block per Test group, after the existing eras,
  // with the recap line of every resolved Test. Built from TESTS, so new Tests
  // and new groups appear here automatically.
  let testBlocks = '';
  if (typeof TESTS !== 'undefined' && state.tests) {
    const groupOrder = [];
    const groupLines = {};
    TESTS.forEach(t => {
      const entry = state.tests[t.id];
      if (!entry || (entry.status !== 'repelled' && entry.status !== 'passed')) return;
      const g = t.group || 'other';
      if (!groupLines[g]) { groupLines[g] = []; groupOrder.push(g); }
      groupLines[g].push(entry.status === 'repelled'
        ? t.recap.repelled + (entry.rallied ? ' Narrowly.' : '')
        : t.recap.passed);
    });
    groupOrder.forEach(g => {
      const title = (typeof TEST_GROUPS !== 'undefined' && TEST_GROUPS[g]) ? TEST_GROUPS[g].title : 'The Tests';
      testBlocks += era(title, groupLines[g]);
    });
  }

  // B38: every ending records the Capture race.
  capture.push(`Capture peaked at ${Math.round(state.capturePeak || 0)}%.`);   // B38
  if (state.captureFilledMonth !== null && state.captureFilledMonth !== undefined) capture.push(`Capture filled in ${yearOfMonth(state.captureFilledMonth)}.`);   // B38
  const blocks = era('THE SATOSHI ERA', sat) + era('THE WARS', wars) + era('THE CASINO YEARS', casino) +
                 era('THE CAPTURE FRONT', capture) + era('THE POLITICS', politics) + era('THE FUTURE', future) +
                 testBlocks;
  if (!blocks && !nationsLine) return '';
  return '<h3 class="recap-title">Your run: the choices that made this world</h3>' + blocks + nationsLine;
}

function endGame(type, headline, body) {
  state.gameEnded = true;
  state.running = false;
  if (type === 'good') sound.good();
  else sound.bad();
  document.getElementById('endHeadline').textContent = headline;
  document.getElementById('endHeadline').className = 'end-headline ' + type;
  // Map headline → ending image key (B27: one table, STANDARD_ENDINGS above, plus the secret ending)
  const imgKey = endingKeyFor(headline);
  // The ending image sits at the top of the card, in the pixel-art frame. A slot
  // whose file does not exist yet (protocol-death) shows no image at all.
  const imgPath = !imgKey ? null
    : (typeof illustrationFor === 'function') ? illustrationFor({ ending: imgKey })
    : (typeof ENDING_IMAGES !== 'undefined' ? ENDING_IMAGES[imgKey] : null);
  document.getElementById('endArt').innerHTML = imgPath
    ? `<div class="ending-banner"><img src="${imgPath}" alt="${headline}" /></div>`
    : '';
  document.getElementById('endBody').innerHTML = body;
  document.getElementById('endAdoption').textContent = state.adoption.toFixed(1) + '%';
  document.getElementById('endFocus').textContent = Math.floor(state.focus);
  document.getElementById('endYears').textContent = (state.month / 12).toFixed(1);
  const show = () => document.getElementById('endOverlay').classList.add('active');
  // B17: the secret ending breaks the interface first (app/game.js), then shows the card.
  if (imgKey === SECRET_ENDING.key && typeof runBreakdown === 'function') runBreakdown(show);
  else show();
  // B19/B27/B28: score, records, achievements, initials entry and the run card (app/game.js).
  // After the breakdown has started, so its achievement toasts wait for the end card.
  if (typeof onRunEnded === 'function') onRunEnded(type, headline, imgKey);
}
