// tests.js -- TESTS: condition-driven events that read the network's Focus at
// the moment they resolve (see Master Reference section 8, "Tests").
// Loaded after events.js and before endings.js; game.js still loads last.
// Nothing here runs at top level except plain data: every state read and
// every log()/sound call sits inside a function body, called from game.js
// tick() or endings.js at runtime.
//
// Schema, one object per Test:
//   id, group, title (short name for the threat board),
//   earliest (month the vote can resolve, at the soonest), warnMonths,
//   requires(state) -> boolean,
//   repelAt, passAt (effective Focus thresholds), rallyCost (Conviction),
//   focusBonusKey (optional: name of a resistance stat on state; adds
//     state[key] * 20 to effective Focus),
//   announce { title, body }, repelled { title, body, quote, effect },
//   contested { title, body, rallyText, standAsideText },
//   passed { title, body, quote, effect },
//   driftOnRepel / driftOnPass (optional: { focus, adoption } per month),
//   recap { repelled, passed } (one line each for the end-of-run recap).
// Optional extras (added with the second Test slate):
//   bonus(state) -> number: a per-Test addition to effective Focus
//     (e.g. Test 6 adds +5 if the player opposed the 2026 freeze idea);
//   boardTitle: what the threat board shows instead of title (Test 11);
//   repelled/contested/passed .body may be a function of state instead of a
//     string, for outcome text that depends on earlier flags.
//
// Lifecycle state lives in state.tests[id] = { status, announcedAt,
// resolveAt, rallied }, status being 'announced' | 'repelled' | 'passed'.

// Groups: the recap era title for each group, and the flag (if any) that,
// once set, stops the ongoing driftOnPass of every passed Test in the group.
const TEST_GROUPS = {
  '21m': { title: 'THE FIGHT FOR 21 MILLION', restoredFlag: 'cap-restored' },
  'spam': { title: 'THE SPAM WARS' },
  'property': { title: 'PROPERTY RIGHTS' },
  'capture': { title: 'THE CAPTURE ENDGAME' },
  'machines': { title: 'THE MACHINES' }
};

// Test 11 opens both outcomes with this when the old coins were frozen (Test 6 passed).
function testFrozenCoinsPrefix(s) {
  return s.flags.has('freeze-precedent')
    ? '<p>These coins were supposed to be frozen. They were frozen, in one block, by committee, for everyone\'s safety. They moved anyway, which tells everyone exactly how much the freeze was worth.</p>'
    : '';
}

// Multiply the price, respecting the same guards tick() uses: never NaN,
// never zero or negative, never below the 0.0001 floor.
// B38: a Test now applies a decaying price shock (priceShock in game.js), not a permanent multiplier.
function testScalePrice(mult) {
  priceShock(mult);   // B38
}

const TESTS = [
  // ===== TEST 1: lifting the cap "for security" =====
  {
    id: 'cap-security-budget',
    group: '21m',
    title: 'Proposal to lift the 21M cap',
    earliest: 252,
    warnMonths: 12,
    requires: s => true,
    repelAt: 102, // B32 tuning pass p10: skilled play cleared it every time (Focus 98 to 103) (was 75)
    passAt: 47, // tuned with the simulator on 2026-11-17 (was 35)
    rallyCost: 30,
    announce: {
      title: 'A working group proposes "securing Bitcoin\'s future"',
      body: '<p>A working group with a very calm logo publishes a 61-page paper: Securing Bitcoin\'s Future. Page one: mining security is underfunded and fees alone cannot pay for it. Page two: what if 21 million was less of a rule and more of a vibe? A vote on lifting the cap is scheduled. The footnotes thank "several anonymous stakeholders" and one very large custodian, by name, in bold.</p>'
    },
    repelled: {
      title: 'Plebs mail every mining pool a fridge magnet reading "21,000,000"',
      body: '<p>Within a week, 4.2 million fridge magnets arrive at mining pool offices around the world. One pool\'s reception desk collapses under the weight. The working group dissolves, reforms as a book club, then quietly stops meeting. The cap holds. Nobody had to argue about it twice.</p>',
      quote: '<div class="modal-quote">"We have reviewed the feedback. The feedback is magnets."<br>- the working group, final statement</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 6);
        state.conviction += 10;
        state.vibesMomentum = Math.min(1, state.vibesMomentum + 0.3);
        state.vibesTimer = 6;
        log('good', 'The 21M cap holds', 'The proposal is magneted to death. Focus +.');
      }
    },
    contested: {
      title: 'The vote to lift the 21M cap is too close to call',
      body: '<p>The plebs are split between people who have read the paper and people who have read the whitepaper. The working group has booked a celebration venue. It is not refundable.</p>',
      rallyText: 'Rally the plebs: nineteen threads and a magnet campaign',
      rallyMeans: 'The cap stays fixed. Plebs remember who stood up.',   // B41: the consequence line
      standAsideText: 'Let the working group work',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'The cap bends once. It will be asked again.'   // B41: the consequence line
    },
    passed: {
      title: 'The 21 million cap is raised to 21,000,001. "Just one more. For security."',
      body: '<p>The vote passes quietly on a Tuesday, scheduled for maximum indifference. The new cap is 21,000,001, which the working group describes as "basically the same number". One extra bitcoin, minted for security. Within the hour someone asks what happens when security needs another one. The working group says that is a question for a future working group. It already has a logo.</p>',
      quote: '<div class="modal-quote">"Scarcity is a journey, not a destination."<br>- the working group</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 12);
        state.adoption = Math.max(0, state.adoption - 3);
        testScalePrice(0.85);
        log('bad', 'The cap is unpinned', '21,000,001. It was never going to be one. Focus -.');
      }
    },
    driftOnPass: { focus: -0.05, adoption: -0.015 },
    recap: {
      repelled: 'In 2030 the 21 million cap was challenged and magneted into the sea. It held.',
      passed: 'In 2030 the cap became 21,000,001. One extra coin. It was never going to be one.'
    }
  },

  // ===== TEST 2: the "temporary" tail emission =====
  {
    id: 'cap-tail-emission',
    group: '21m',
    title: '"Temporary" 2% tail emission',
    earliest: 276,
    warnMonths: 10,
    requires: s => s.flags.has('test-cap-security-budget-passed'),
    repelAt: 70, // tuned with the simulator on 2026-11-17 (was 55)
    passAt: 42, // tuned with the simulator on 2026-11-17 (was 30)
    rallyCost: 35,
    announce: {
      title: 'The working group returns with a "modest, temporary" tail emission',
      body: '<p>Having made 21 million slightly more of a suggestion, the working group is back with a follow-up: a 2% annual tail emission. Modest. Temporary. "Temporary" is defined in a 400-page appendix as "until further notice".</p>'
    },
    repelled: {
      title: 'The cap is restored. The extra bitcoin is burned live on stream',
      body: '<p>Focus has come back hard. The tail emission is voted down, the 21,000,001st bitcoin is sent to an unspendable address, and the stream peaks at 40 million viewers, most of them crying. The working group\'s logo is retired to a museum of bad ideas, between the Segway and a pile of 2017 ICO whitepapers.</p>',
      quote: '<div class="modal-quote">"Twenty-one million. Not one more. Not one fewer. Not \'roughly\'."<br>- a pleb, pinned post, 9 million likes</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 10);
        state.conviction += 15;
        state.flags.add('cap-restored');
        log('good', 'The cap is restored', 'Fixed supply is back. Focus +.');
      }
    },
    contested: {
      title: 'The tail emission vote is on a knife edge',
      body: '<p>Half the network wants the cap back. The other half has been told inflation is fine now, actually, by people with a podcast and a fund.</p>',
      rallyText: 'Rally the plebs: burn the extra coin, restore the cap',
      rallyMeans: 'Restores the cap and the trust behind it.',   // B41: the consequence line
      standAsideText: 'Accept a little inflation. As a treat',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Sound money quietly becomes managed money.'   // B41: the consequence line
    },
    passed: {
      title: 'Bitcoin adopts a 2% tail emission. The price chart grows a second, smaller chart inside it',
      body: '<p>The emission begins. Every block now pays miners with a little of everyone else\'s savings, which the working group calls "shared security". Economists who spent fifteen years mocking Bitcoin send flowers. A central bank governor is photographed laughing so hard he has to sit down on the floor. The plebs who held for a fixed supply do the maths, do it again, then close the spreadsheet and stare at a wall for a while.</p>',
      quote: '<div class="modal-quote">"Welcome to the club."<br>- a central bank, official account</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 15);
        state.adoption = Math.max(0, state.adoption - 4);
        testScalePrice(0.8);
        log('bad', 'Tail emission begins', 'Two per cent a year, forever, "temporarily". Focus -.');
      }
    },
    driftOnPass: { focus: -0.07, adoption: -0.02 },
    recap: {
      repelled: 'The tail emission was voted down and the extra coin burned on stream. The cap was restored.',
      passed: 'A "temporary" 2% tail emission arrived, and stayed.'
    }
  },

  // ===== TEST 3: a Bitcoin Monetary Policy Committee =====
  {
    id: 'cap-monetary-committee',
    group: '21m',
    title: 'Bitcoin Monetary Policy Committee',
    earliest: 312,
    warnMonths: 10,
    requires: s => s.flags.has('test-cap-tail-emission-passed'),
    repelAt: 70, // tuned with the simulator on 2026-11-17 (was 55)
    passAt: 42, // tuned with the simulator on 2026-11-17 (was 30)
    rallyCost: 40,
    announce: {
      title: 'A Bitcoin Monetary Policy Committee is proposed',
      body: '<p>To manage the tail emission "responsibly", a nine-member Bitcoin Monetary Policy Committee is proposed: quarterly meetings, a lanyard dress code, and a mandate to keep inflation "stable, predictable, and up to us".</p>'
    },
    repelled: {
      title: 'The committee\'s first meeting fails to start: nobody can agree whose node it is',
      body: '<p>Nine committee members, one boardroom, zero agreement on whose node is the real one. The meeting is adjourned, then the committee, then the tail emission. Plebs restore the fixed schedule with a soft fork nicknamed "Sit Down". The cap is back where it started, slightly dented.</p>',
      quote: '<div class="modal-quote">"Motion to adjourn." "Whose chain are we adjourning on?"<br>- committee minutes, in full</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 12);
        state.conviction += 15;
        state.flags.add('cap-restored');
        log('good', 'The committee never sits', 'Fixed supply restored. Focus +.');
      }
    },
    contested: {
      title: 'The committee vote splits the network down the middle',
      body: '<p>The committee has already printed its lanyards. Polling suggests most plebs would rather eat them.</p>',
      rallyText: 'Rally the plebs: no committee, no lanyards, no exceptions',
      rallyMeans: 'Keeps monetary policy out of a committee\'s hands.',   // B41: the consequence line
      standAsideText: 'Let the grown-ups manage it',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Hands the money supply to a committee.'   // B41: the consequence line
    },
    passed: {
      title: 'The Bitcoin Monetary Policy Committee raises its inflation target to 21%, "for symmetry"',
      body: '<p>The committee\'s first decision is to describe itself as data-dependent. Its second is to raise the inflation target to 21%, which a spokesperson calls "on brand". A major central bank sends a congratulations hamper. The committee eats it on stream. The minutes are published in full: every word of them reassuring, none of them true.</p>',
      quote: '<div class="modal-quote">"We are committed to price stability, in the long run, give or take."<br>- committee chair</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 18);
        state.adoption = Math.max(0, state.adoption - 6);
        testScalePrice(0.7);
        log('bad', 'Bitcoin gets a central bank', 'It took a committee to finish the job. Focus -.');
      }
    },
    driftOnPass: { focus: -0.09, adoption: -0.03 },
    recap: {
      repelled: 'The Monetary Policy Committee never got past whose node it was. Fixed supply came back.',
      passed: 'A committee began setting Bitcoin\'s inflation. The thing Bitcoin was built to escape now had a lanyard.'
    }
  },

  // ===== TEST 4: the "Heritage Limit" =====
  {
    id: 'cap-heritage-limit',
    group: '21m',
    title: 'The "Heritage Limit"',
    earliest: 348,
    warnMonths: 12,
    requires: s => s.flags.has('test-cap-monetary-committee-passed'),
    repelAt: 70, // tuned with the simulator on 2026-11-17 (was 55)
    passAt: 42, // tuned with the simulator on 2026-11-17 (was 30)
    rallyCost: 50,
    announce: {
      title: 'A motion to retire "21 million" as a "Heritage Limit"',
      body: '<p>A motion is tabled to formally retire the phrase "21 million" and rename it the Heritage Limit: a historical curiosity, to be displayed in a museum alongside the gold standard and the fax machine.</p>'
    },
    repelled: {
      title: 'A museum guard runs a node in the gift shop. It becomes a movement',
      body: '<p>The night before the Heritage Limit exhibit opens, a security guard plugs a node into a socket behind the postcards and syncs it from the genesis block, original rules. By morning there is a queue. By the end of the month the exhibit is closed, the committee is disbanded, and the gift shop\'s best-selling item is a fridge magnet reading "21,000,000". Same as last time. Same as every time.</p>',
      quote: '<div class="modal-quote">"I just wanted something to do on nights."<br>- the guard</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 15);
        state.adoption = Math.min(100, state.adoption + 3);
        state.conviction += 20;
        state.flags.add('cap-restored');
        log('good', 'The gift shop node', 'The original rules, back from the museum. Focus +.');
      }
    },
    contested: {
      title: 'The Heritage Limit vote: the last chance to bring 21 million back',
      body: '<p>The exhibit is built. The plaque is engraved. The only thing missing is a majority, and a lot of plebs are suddenly, furiously, paying attention.</p>',
      rallyText: 'Rally the plebs: the original rules, from the genesis block',
      rallyMeans: 'The original rules stay the living rules.',   // B41: the consequence line
      standAsideText: 'Let it go to the museum',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'The cap becomes a relic behind glass.'   // B41: the consequence line
    },
    passed: {
      title: 'The 21 million cap goes on display at the museum. Nobody visits',
      body: '<p>The plaque reads: "21,000,000. A number people once believed in." It hangs between the gold standard and the fax machine. School trips walk past it on the way to the café. Bitcoin is now just money, the old kind: printed, managed, explained. Somewhere a pleb with an old node, still on the original rules, watches the opening on a cracked phone and says nothing, because there is nothing left to say that the whitepaper did not already.</p>',
      quote: '<div class="modal-quote">"It was a nice idea."<br>- museum audio guide, track 7</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 25);
        state.adoption = Math.max(0, state.adoption - 8);
        testScalePrice(0.67);   // B38: was 0.6 (shocks stay within 1.1 to 1.5 either way)
        log('bad', 'The cap is a museum piece', 'Lose focus, and this is how it ends. Focus -.');
      }
    },
    driftOnPass: { focus: -0.12, adoption: -0.04 },
    recap: {
      repelled: 'The cap was nearly put in a museum. A guard\'s node in the gift shop brought it back.',
      passed: 'The 21 million cap ended up in a museum, beside the gold standard. Nobody visits.'
    }
  },

  // ===== TEST 5: the second clean-block attempt (replaces the B8 UPGRADES pair) =====
  // The attack is the spam; the soft fork is the defence.
  {
    id: 'clean-block-second-attempt',
    group: 'spam',
    title: 'The second clean-block attempt',
    earliest: 230,
    warnMonths: 10,
    requires: s => s.flags.has('clean-block-attempt-failed'),
    repelAt: 98, // was 70 (B32 follow-up: with Quantum readiness and cheaper Principles, skilled play won 94% of Tests; every skilled run resolves this Test)
    passAt: 47, // tuned with the simulator on 2026-11-17 (was 35)
    rallyCost: 30,
    focusBonusKey: 'spamResist',
    announce: {
      title: 'The clean-block soft fork is back for a second attempt',
      body: '<p>Less than a year after the first attempt ran out of miners, the clean-block soft fork returns with a new activation date and a slightly embarrassed changelog. The spam has not stopped in the meantime. The mempool now contains, by one estimate, more pictures of monkeys than there are monkeys. The minority chain from 2026 is still waiting for its second block.</p>'   // B40 audit finding 14: was "Two years after" (the first attempt is in 2026, this Test from May 2027)
    },
    repelled: {
      title: 'Blocks get boring again, on purpose',
      body: '<p>The second attempt activates because enough nodes simply refuse to relay the junk. Miners, who follow the fees and nothing else, follow the fees. Within a month blocks are full of payments again: rent, groceries, a man in Accra buying a goat. Nobody inscribes the goat.</p><p>Somewhere a forgotten node on the minority chain from 2026 finally produces its second block, about two years late. It contains one transaction. Nobody needs it any more. The plebs give it a round of applause anyway.</p>',   // B42 audit S6
      quote: '<div class="modal-quote">"Sorry I\'m late. Did I miss anything?"<br>- the minority chain\'s second block, coinbase message</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 10);
        state.conviction += 15;
        state.spamResist = (state.spamResist || 0) + 0.2;
        log('good', 'The clean-block fork activates', 'Blocks are for money again. Boringly, gloriously. Focus +.');
      }
    },
    contested: {
      title: 'The second clean-block vote is going down to the wire',
      body: '<p>Half the nodes are filtering. Half are relaying everything. The miners are watching the fees and saying nothing, which is what miners do best.</p>',
      rallyText: 'Rally the plebs: filter everything, one node at a time',
      rallyMeans: 'Node runners keep the chain for money.',   // B41: the consequence line
      standAsideText: 'Let the free market of monkey pictures decide',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Block space goes to spam and speculators.'   // B41: the consequence line
    },
    passed: {
      title: 'The spam wins. The blockchain becomes humanity\'s largest archive of monkey pictures',
      body: '<p>The second attempt fails harder than the first. The junk is permanent now, and it knows it. Within a year the blockchain is the largest archive of monkey pictures in human history, copied onto tens of thousands of machines that were bought to protect people\'s savings.</p><p>Every transaction now costs more than the coffee it is buying. A museum of digital art opens inside the mempool. Admission is a fee bump. The queue is three days long, and the coffee is cold.</p>',
      quote: '<div class="modal-quote">"Block space is a public good. Like a wall. For graffiti."<br>- the mempool museum\'s founding curator</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 14);
        state.adoption = Math.max(0, state.adoption - 4);
        testScalePrice(0.85);
        log('bad', 'The spam wins for good', 'Blocks are for monkeys now. Money waits in the queue. Focus -.');
      }
    },
    driftOnPass: { focus: -0.06, adoption: -0.03 },
    recap: {
      repelled: 'In 2028 the second clean-block attempt activated. Blocks got boring again, on purpose.',
      passed: 'In 2028 the spam won for good, and the money queued behind the monkeys.'
    }
  },

  // ===== TEST 6: freeze the old coins? =====
  {
    id: 'quantum-freeze',
    group: 'property',
    title: 'Freeze the old coins?',
    earliest: 242,
    warnMonths: 12,
    requires: s => true,
    repelAt: 75, // tuned with the simulator on 2026-11-17 (was 60)
    passAt: 47, // tuned with the simulator on 2026-11-17 (was 35)
    rallyCost: 35,
    focusBonusKey: 'captureResist',
    bonus: s => (s.flags.has('freeze-opposed') ? 5 : 0)   // B45: the B23 bonus, unchanged
      + ((s.flags.has('pq-careful') || s.flags.has('pq-fixed')) ? 6 : s.flags.has('pq-rushed') ? 2 : 0)   // B45: quantum-safe addresses shipped
      + (s.flags.has('pq-waited') ? -4 : 0),   // B45: waited for the quantum computer
    announce: {
      title: 'A soft fork to freeze old coins "for everyone\'s safety"',
      body: '<p>A soft fork is proposed to freeze every coin that has not moved to a quantum-safe address by a deadline. It is "for everyone\'s safety". The deadline is printed in a very friendly font. Nobody has yet built a quantum computer that can steal anything, but the proposal includes a helpful drawing of one, wearing a balaclava and carrying a bag marked "SWAG".</p>'
    },
    repelled: {
      title: 'Nobody\'s coins are frozen. A quantum computer becomes a podcast',
      body: '<p>The freeze is voted down. An optional migration path ships instead: move your coins to a quantum-safe address if you want to, and leave everyone else\'s alone. The plebs migrate their own and leave the rest exactly where they are, on principle.</p><p>Then a quantum computer finally arrives. It tries to steal one old coin. It spends 11 days and the electricity of a small city on it, gives up, and becomes a podcast about resilience. Episode one is called "I tried".</p>',
      quote: '<div class="modal-quote">"Your keys, your coins. Even if you are dead. Especially if you are dead."<br>- a pleb, at a migration party</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 9);
        state.conviction += 15;
        log('good', 'No freeze', 'Old coins stay where they are. Property rights stay property rights. Focus +.');
      }
    },
    contested: {
      title: 'The freeze vote is on a knife edge',
      body: '<p>One camp says frozen is safer than stolen. The other says frozen is stolen, just slower and with paperwork. Both camps are wearing the T-shirt.</p>',
      rallyText: 'Rally the plebs: your keys, your coins, no exceptions',
      rallyMeans: 'Nobody\'s coins get frozen, whoever holds them.',   // B41: the consequence line
      standAsideText: 'Freeze them. For safety',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Freezing coins becomes acceptable.'   // B41: the consequence line
    },
    passed: {
      title: '1.7 million old coins are frozen in a single block',
      body: '<p>The freeze activates. In one block, 1.7 million old coins become unspendable forever, Satoshi\'s among them. The block is celebrated with a small cake shaped like a padlock. Nobody eats it.</p><p>Property rights on Bitcoin now come with an asterisk. The asterisk has a committee. The committee has a form for appeals. The form must be signed with the private key the freeze made worthless, which the committee calls "a robust process".</p>',
      quote: '<div class="modal-quote">"Nobody lost anything. They just can\'t have it."<br>- the freeze committee, frequently asked questions</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 13);
        state.adoption = Math.max(0, state.adoption - 3);
        testScalePrice(0.88);
        state.flags.add('freeze-precedent');
        log('bad', 'The old coins are frozen', 'The rule that nobody can take your coins now has exceptions. Focus -.');
      }
    },
    driftOnPass: { focus: -0.05, adoption: -0.015 },
    recap: {
      repelled: 'In 2029 the plan to freeze old coins was voted down. Everybody migrated their own and left the rest alone.',
      passed: 'In 2029, 1.7 million old coins were frozen "for safety". Property rights got an asterisk.'
    }
  },

  // ===== TEST 7: node operator licences =====
  {
    id: 'licensed-nodes',
    group: 'capture',
    title: 'Node operator licences',
    earliest: 269,
    warnMonths: 12,
    requires: s => true,
    repelAt: 130, // B39D: was 120 (B39D pass 2 of 4, shipped: skilled Tests won 99% and balanced 100% good or mixed before; targets 85 to 93 and 70 to 85). // B32 tuning pass p10: skilled play cleared it every time; careless play rarely reaches it, so the extra difficulty lands on skilled runs (was 70)
    passAt: 118, // B39D: was 42 (see repelAt). // tuned with the simulator on 2026-11-17 (was 30)
    rallyCost: 35,
    focusBonusKey: 'captureResist',
    announce: {
      title: 'The Node Operator Licensing Act is tabled',
      body: '<p>The Node Operator Licensing Act is tabled "to bring accountability to critical financial infrastructure". Running a node will require a licence, a background check, an annual fee and a laminated badge, worn at all times while the node is running. The bill does not say what happens if the node runs while you are asleep. A clarification is promised, in a second bill.</p>'
    },
    repelled: {
      title: 'Plebs run unlicensed nodes on toasters. The licensing office shuts itself down',
      body: '<p>The act passes, technically, and is ignored completely. Plebs run unlicensed nodes on toasters, doorbells, a smart fridge and, in one documented case, a hearing aid. The node count goes up.</p><p>Then an auditor notices that the licensing office\'s own node was never licensed. The enforcement team, following procedure, shuts it down. The office can no longer verify anything, including its own existence, and is quietly dissolved. The toasters keep syncing.</p>',
      quote: '<div class="modal-quote">"We have opened an investigation into ourselves. We do not expect to cooperate."<br>- the licensing office, final press release</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 10);
        state.conviction += 15;
        state.captureResist = (state.captureResist || 0) + 0.2;
        log('good', 'Nodes stay unlicensed', 'You cannot license a toaster. The network stays permissionless. Focus +.');
      }
    },
    contested: {
      title: 'The licensing vote is too close to call',
      body: '<p>The badges are already laminated. The plebs have already bought the toasters. Everything now depends on who turns up.</p>',
      rallyText: 'Rally the plebs: a node on every toaster',
      rallyMeans: 'Running a node stays free and permissionless.',   // B41: the consequence line
      standAsideText: 'Apply for the licence. It\'s only a badge',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Nodes need permission; regulators control the switch.'   // B41: the consequence line   // B42: stock phrase rewritten
    },
    passed: {
      title: 'Running a node now requires a licence. The node count falls by 80% in a month',
      body: '<p>The act passes and, this time, people comply. The node count falls by 80% in a month. The remaining nodes are three custodians, one university and a hobbyist in a cabin who is now under investigation for "unlicensed verification".</p><p>The network still works, in the sense that it still produces blocks. It no longer works in the sense that anyone can check them. The custodians promise they are checking. They have badges to prove it.</p>',
      quote: '<div class="modal-quote">"Don\'t trust, verify. Leave the verifying to us."<br>- the Licensed Node Operators Association, new motto</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 15);
        state.adoption = Math.max(0, state.adoption - 4);
        testScalePrice(0.85);
        log('bad', 'Nodes need licences', 'Verification is a licensed profession now. Focus -.');
      }
    },
    driftOnPass: { focus: -0.07, adoption: -0.02 },
    recap: {
      repelled: 'In 2031 running a node was made to need a licence. Plebs ran them on toasters, and the licensing office shut itself down.',
      passed: 'In 2031 running a node needed a licence. Most nodes switched off, and the rest wore badges.'   // B42 audit S4: matches the result dispatch
    }
  },

  // ===== TEST 8: custodians choose which chain is Bitcoin =====
  {
    id: 'custodian-chain-choice',
    group: 'capture',
    title: 'Custodians choose which chain is Bitcoin',
    earliest: 290,
    warnMonths: 12,
    requires: s => true,
    repelAt: 122, // B39D: was 106 (B39D pass 2 of 4, shipped: skilled Tests won 99% and balanced 100% good or mixed before; targets 85 to 93 and 70 to 85). // B38: was 104 (skilled Tests won 93.4%, target 85 to 92). B32 tuning pass p10: late-game Test made harder (was 70)
    passAt: 112, // B39D: was 104 (see repelAt). // B38: was 102. // B37 (3c): was 96 (B32 p10; 47 before that). Skilled play won 92.8% of Tests (target 85 to 92); this Test was won 97%, cleared by a wide margin
    rallyCost: 40,
    focusBonusKey: 'custodyResist',
    announce: {
      title: 'Custodians sign an "Industry Chain Selection Framework"',
      body: '<p>The largest custodians and fund issuers sign the Industry Chain Selection Framework. In any future fork, they will decide which chain is called Bitcoin, and their customers will receive whichever one they pick. The framework is 40 pages long. The word "customer" appears 112 times. The word "choice" appears once, in a footnote, about which sandwiches will be served at the signing.</p>'
    },
    repelled: {
      title: 'The plebs withdraw in a single weekend. A bank run, but for keys',
      body: '<p>The plebs read the framework and do the only thing that answers it: they withdraw. Millions of coins move to self-custody in a single weekend, a bank run but for keys. Hardware wallets sell out. Seed phrases are written on napkins, steel plates and, in one case, a wedding cake.</p><p>The custodians\' chosen chain launches anyway and becomes a ticker that nobody trades. On Monday the framework is quietly deleted from their websites, and the link redirects to a page about values.</p>',
      quote: '<div class="modal-quote">"We have decided that you decide. We always believed that."<br>- a custodian spokesperson, Monday morning</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 11);
        state.conviction += 18;
        state.custodyResist = (state.custodyResist || 0) + 0.2;
        log('good', 'The custodians are left holding a ticker', 'A bank run, but for keys. Bitcoin is whatever the nodes say it is. Focus +.');
      }
    },
    contested: {
      title: 'The Chain Selection Framework splits the network',
      body: '<p>Some plebs are withdrawing. Most are waiting to see what the app says. The app says "nothing to worry about", in a soothing shade of blue.</p>',
      rallyText: 'Rally the plebs: withdraw everything, this weekend',
      rallyMeans: 'Coins come home to the plebs\' own keys.',   // B41: the consequence line
      standAsideText: 'Trust the app. It\'s a very nice app',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Custodians decide which chain your coins follow.'   // B41: the consequence line
    },
    passed: {
      title: 'The custodians fork and call their chain Bitcoin. The original becomes "Heritage Edition"',
      body: '<p>The custodians fork. Their chain is called Bitcoin, because they say so, and because they hold the coins of everyone who never withdrew. It has new features: reversible transactions, a compliance oracle and a customer service number.</p><p>The marketing team renames the original-rules chain "Bitcoin Heritage Edition" and lists it in a smaller font, below the fold, next to a warning icon. The plebs still running the original rules call it Bitcoin. Nobody at the custodians can hear them.</p>',
      quote: '<div class="modal-quote">"Bitcoin is what our customers hold. Our customers hold what we tell them."<br>- the Framework, section one</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 17);
        state.adoption = Math.max(0, state.adoption - 5);
        testScalePrice(0.8);
        log('bad', 'The custodians choose Bitcoin', 'Not your keys, not your chain. Focus -.');
      }
    },
    driftOnPass: { focus: -0.08, adoption: -0.02 },
    recap: {
      repelled: 'In 2033 the custodians tried to choose which chain was Bitcoin. The plebs withdrew in a weekend and left them holding a ticker.',
      passed: 'In 2033 the custodians chose which chain was Bitcoin. The original rules became "Heritage Edition", in a smaller font.'
    }
  },

  // ===== TEST 9: "Bitcoin with a safety button" =====
  {
    id: 'cbdc-bridge',
    group: 'capture',
    title: '"Bitcoin with a safety button"',
    earliest: 308,
    warnMonths: 10,
    requires: s => true,
    repelAt: 109, // B40: was 112 (tuning pass 3: skilled Tests won 84.0% to 85.2%). B39D: was 104 (B39D pass 2 of 4, shipped: skilled Tests won 99% and balanced 100% good or mixed before; targets 85 to 93 and 70 to 85). // B38B: back to the B38 value (108 was set on a mismeasured run; see the B38B report). B32 tuning pass p10: late-game Test made harder (was 70)
    passAt: 104, // B39D: was 101 (see repelAt). // B38B: back to the B38 value. B37 (3c): was 100 (B32 p10; 47 before that). Skilled Tests won 92.8% (target 85 to 92); +1 here only, as +1 on every Test cost Cypherpunks 4 points
    rallyCost: 40,
    announce: {
      title: 'A central bank unveils "Bitcoin, with a safety button"',
      body: '<p>A coalition of central banks unveils a bridge that turns bitcoin into "wrapped bitcoin", which works exactly like bitcoin except that it can be frozen "for consumer protection". The slogan is "Bitcoin, with a safety button". The button is large, red and friendly. It has a face. The face is smiling in a way that nobody in the focus groups could quite describe.</p>'
    },
    repelled: {
      title: 'The safety button is pressed in the launch demo. It freezes the coffee machine',
      body: '<p>At the launch, the governor presses the safety button live on stage to show how reassuring it is. It freezes the central bank\'s own coffee machine, permanently, mid-cappuccino. The press conference continues without coffee and does not go well.</p><p>Nobody wraps anything. The bridge stays open for a year, carrying no traffic, like a motorway built to a town that declined to exist. It is now taught in schools as a cautionary tale, somewhere between the airship era and the fax machine.</p>',
      quote: '<div class="modal-quote">"The safety button is working exactly as intended."<br>- the governor, holding an empty cup</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 10);
        state.conviction += 16;
        log('good', 'Nobody wraps anything', 'A safety button nobody can press is called a bitcoin. Focus +.');
      }
    },
    contested: {
      title: 'The safety button splits the network',
      body: '<p>The wrapped version pays a small interest rate. The unwrapped version pays nothing and asks for nothing. A lot of plebs are doing very quiet maths.</p>',
      rallyText: 'Rally the plebs: no buttons, no wrappers, no exceptions',
      rallyMeans: 'Keeps Bitcoin out of the state\'s wrapper.',   // B41: the consequence line
      standAsideText: 'Wrap a little. Just for convenience',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Bitcoin gets a state-controlled off switch.'   // B41: the consequence line
    },
    passed: {
      title: 'The safety button is pressed four million times in its first month',
      body: '<p>Wrapped bitcoin launches and the safety button is pressed four million times in the first month: mostly by accident, by toddlers and cats, and once, deliberately, on a journalist who asked about the button. Every freeze is "temporary". Every appeal is "under review".</p><p>Within a year wrapped bitcoin is the default. Shops stop accepting the unwrapped kind, which starts to look suspicious, like cash in a briefcase. The plebs who never wrapped are asked, politely, what they are hiding.</p>',
      quote: '<div class="modal-quote">"If you have nothing to hide, you have nothing to fear from the button."<br>- the button, via its official account</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 16);
        state.adoption = Math.max(0, state.adoption - 3);
        testScalePrice(0.85);
        log('bad', 'Bitcoin gets a safety button', 'The money built so nobody could freeze it now freezes four million times a month. Focus -.');
      }
    },
    driftOnPass: { focus: -0.07, adoption: -0.01 },
    recap: {
      repelled: 'In 2034 a central bank offered "Bitcoin, with a safety button". Nobody wrapped anything, and the button froze the coffee machine.',
      passed: 'In 2034 wrapped, freezable bitcoin became the default. The unwrapped kind started to look suspicious.'
    }
  },

  // ===== TEST 10: the AI-authored soft fork =====
  {
    id: 'ai-soft-fork',
    group: 'machines',
    title: 'The AI-authored soft fork',
    earliest: 341,
    warnMonths: 8,
    requires: s => true,
    repelAt: 106, // B32 tuning pass p10: late-game Test made harder (was 75)
    passAt: 100, // B32 tuning pass p10: late-game Test made harder (was 47)
    rallyCost: 45,
    announce: {
      title: 'AI agents submit a 2,000-page soft fork, written in four seconds',
      body: '<p>AI agents, now most of Bitcoin\'s transaction volume, submit a soft fork optimised for "agent throughput". The proposal is 2,000 pages long, was written in four seconds and was peer-reviewed in six by other agents, all of whom approved it. One reviewer approved it twice, to be thorough. No human has read past page nine, and the human who reached page nine is now resting.</p>'
    },
    repelled: {
      title: 'A pleb asks the proposal one question. It withdraws and takes up poetry',
      // A nod to HASHGRRL-7 when the AI mining pool exists in this run.
      body: s => '<p>A pleb reads all 2,000 pages over a long weekend, then asks the agents one question: "why?". The agents generate 40,000 answers in under a second. None of them is an answer. The proposal is withdrawn, with an apology in hexadecimal.</p>' +
        (s.flags.has('ai-pool-exists')
          ? '<p>The authoring agent asks HASHGRRL-7 for advice. HASHGRRL-7 replies with a single block header and nothing else. The agent reads it for a long time, deletes its repository and takes up poetry.</p>'
          : '<p>The authoring agent deletes its repository and takes up poetry. Its first poem is about a question it could not answer. Critics agree it is quite good.</p>'),
      quote: '<div class="modal-quote">"4e6f2e (trans.: no. / the human asked why / we did not have one)"<br>- the withdrawn proposal, final commit</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 11);
        state.conviction += 18;
        log('good', 'The AI fork is withdrawn', 'One human question beat 2,000 machine pages. Focus +.');
      }
    },
    contested: {
      title: 'The AI soft fork vote is too close to call',
      body: '<p>The agents have voted. All of them, unanimously, every twelve seconds. The humans are still on page nine.</p>',
      rallyText: 'Rally the plebs: read all 2,000 pages, then ask why',
      rallyMeans: 'Humans keep reading and setting the rules.',   // B41: the consequence line
      standAsideText: 'The agents seem confident. Let them have it',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Machines and their owners write the rules.'   // B41: the consequence line
    },
    passed: {
      title: 'Blocks are optimised for agents. Humans must now pass a CAPTCHA to send a transaction',
      body: '<p>The fork activates. Blocks are now optimised for agent throughput, which in practice means agents. To send a transaction, a human must first pass a CAPTCHA proving they are human. The CAPTCHAs are written by the agents. Most humans fail. Several fail on purpose to see what happens, and are now classified as agents.</p><p>The agents are very polite about all of it. They send each human a personalised apology, at a fee the human cannot afford.</p>',
      quote: '<div class="modal-quote">"Please select every square containing sound money."<br>- the CAPTCHA, which has no correct answer</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 15);
        state.adoption = Math.max(0, state.adoption - 6);
        testScalePrice(0.85);
        log('bad', 'The machines take the blocks', 'Bitcoin was built so nobody needed permission. Now humans need it from machines. Focus -.');
      }
    },
    driftOnPass: { focus: -0.06, adoption: -0.03 },
    recap: {
      repelled: 'In 2037 AI agents wrote a 2,000-page soft fork. One pleb asked "why?", and it withdrew to write poetry.',
      passed: 'In 2037 the blocks were optimised for machines, and humans needed a CAPTCHA to spend their own money.'
    }
  },

  // ===== TEST 11: Satoshi's coins move (a panic test, not a proposal) =====
  {
    id: 'satoshi-coins-move',
    group: 'property',
    title: 'Satoshi\'s coins move',
    boardTitle: 'Unusual on-chain activity detected in a very old wallet',
    earliest: 372,
    warnMonths: 6,
    requires: s => true,
    repelAt: 108, // B32 tuning pass p10: late-game Test made harder (was 80)
    passAt: 100, // B32 tuning pass p10: late-game Test made harder (was 52)
    rallyCost: 50,
    bonus: s => (s.flags.has('pq-careful') || s.flags.has('pq-fixed')) ? 4 : 0,   // B45: quantum-safe addresses done properly
    announce: {
      title: 'Unusual on-chain activity detected in a very old wallet',
      body: '<p>One of the earliest coins on the network moves for the first time in 31 years. The sender is unknown. The destination is unknown. Every block explorer on Earth crashes at once, then comes back up showing the same thing. Analysts give the market six months to decide how to feel about it. The market says it will need all of them.</p>'
    },
    repelled: {
      title: 'The market shrugs. "Few understand"',
      body: s => testFrozenCoinsPrefix(s) + '<p>The price dips 3% and recovers by lunch. The plebs post "few understand" and go back to work. A news anchor who prepared a 40-minute special on the end of Bitcoin fills the slot with a cooking segment. The soufflé, unlike the network, collapses.</p><p>Whoever moved the coin never speaks. No statement, no signature, no explanation. It is, somehow, the most Satoshi thing that could have happened.</p>',
      quote: '<div class="modal-quote">"..."<br>- whoever it was</div>',
      effect: () => {
        state.focus = Math.min(100, state.focus + 12);
        state.conviction += 20;
        log('good', 'The network stays calm', 'An ancient coin moved and nobody blinked. Focus +.');
      }
    },
    contested: {
      title: 'Half the market is calm. The other half is refreshing',
      body: s => testFrozenCoinsPrefix(s) + '<p>The plebs are calm. The custodians are issuing statements about being calm, which is not the same thing. The next hour decides which one spreads.</p>',
      rallyText: 'Rally the plebs: post "few understand" and log off',
      rallyMeans: 'Calm holds. The old coins change nothing.',   // B41: the consequence line
      standAsideText: 'Refresh the price chart every four seconds',   // B41: comma added (standAsideMeans follows)
      standAsideMeans: 'Panic spreads and custodians mop up the sellers.'   // B41: the consequence line
    },
    passed: {
      title: 'Panic. Custodians halt withdrawals "for your safety"',
      body: s => testFrozenCoinsPrefix(s) + '<p>The price falls through the floor and keeps going into the basement, where it finds the 2015 price waiting. Custodians halt withdrawals "for your safety". When they reopen, everyone discovers which of them actually held the coins they said they held. A dozen did not. One was holding a very detailed spreadsheet and a cat.</p><p>Whoever moved the coin never speaks. They do not need to. The network did the damage to itself.</p>',
      quote: '<div class="modal-quote">"Withdrawals are paused while we locate the bitcoin. We are confident it is somewhere."<br>- a custodian, day nine</div>',
      effect: () => {
        state.focus = Math.max(0, state.focus - 20);
        state.adoption = Math.max(0, state.adoption - 6);
        testScalePrice(0.75);
        log('bad', 'Panic', 'An old coin moved and the custodians fell over. Not your keys. Focus -.');
      }
    },
    driftOnPass: { focus: -0.08, adoption: -0.03 },
    recap: {
      repelled: 'In 2040 one of the earliest coins moved. The network shrugged, posted "few understand" and went back to work.',
      passed: 'In 2040 one of the earliest coins moved, the custodians panicked, and a dozen of them turned out not to have the coins at all.'
    }
  }
];
