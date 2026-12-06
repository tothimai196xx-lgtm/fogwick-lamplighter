// dialogue.js — every word spoken in Fogwick: Tobin's memory, Bram's trades,
// and the narrator's lines for looking, failing, and finishing.
// One clear job: decide what is said, and in what order.

export function narratorLine(state, text) {
  state.dialogue = { speaker: '', lines: [{ who: '', text }], i: 0, choices: null };
}

export function startDialogue(state, speaker, lines, choices) {
  state.dialogue = { speaker, lines, i: 0, choices: choices || null };
}

// Tobin remembers everything: his lines change with what Wren has done.
export function tobinDialogue(state) {
  const f = state.flags;
  const lit = f.lampsLit.length;
  if (!f.tobinMet) {
    f.tobinMet = true;
    return startDialogue(state, 'Old Tobin', [
      { who: 'Tobin', text: 'So. The apprentice finally shows up — on the one night the harbour lamp matters.' },
      { who: 'Wren', text: 'I came as fast as I could, master. The fog is thick as wool out there.' },
      { who: 'Tobin', text: 'Then listen well. Three quay lamps, then the great one. The rhyme on the board tells the order — Gull first, then Bell, Salt last.' },
      { who: 'Tobin', text: 'My storm lantern is yours when you prove you are my apprentice. The drawer holds the proof. It has been stuck since the flood of ’49.' },
    ], [
      { label: 'Ask about the rhyme', run: () => tobinRhyme(state) },
      { label: 'Ask about the great lamp', run: () => tobinLamp(state) },
      { label: 'Say goodbye', run: () => { state.dialogue = null; } },
    ]);
  }
  if (!f.hasLantern) {
    return startDialogue(state, 'Old Tobin', [
      { who: 'Tobin', text: 'The drawer, Wren. Oil it, open it, and bring me what is inside. A lamplighter’s apprentice carries the Brass Key.' },
    ]);
  }
  if (lit === 0) {
    return startDialogue(state, 'Old Tobin', [
      { who: 'Tobin', text: 'Good — the lantern suits you. Now the quay. Gull first, then Bell, Salt last. Light them with the lantern, not with bare matches; the wind eats matches.' },
      { who: 'Wren', text: 'And if I light them wrong?' },
      { who: 'Tobin', text: 'Then the chain breaks and the lamps sulk dark again. The rhyme is the law, child.' },
    ], [
      { label: 'Ask about the rhyme', run: () => tobinRhyme(state) },
      { label: 'Say goodbye', run: () => { state.dialogue = null; } },
    ]);
  }
  if (lit < 3) {
    return startDialogue(state, 'Old Tobin', [
      { who: 'Tobin', text: `${lit} lamp${lit > 1 ? 's' : ''} lit, ${3 - lit} to go. The chain holds so far — keep the rhyme in your head: ${state.lampOrder.map((l) => l[0].toUpperCase() + l.slice(1)).join(', ')}.` },
    ]);
  }
  return startDialogue(state, 'Old Tobin', [
    { who: 'Tobin', text: 'All three quay lamps burn! You did it, Wren. Now the great Harbour Lamp — unlock its door with the Brass Key and light it before dawn.' },
    { who: 'Wren', text: 'I won’t let the ships down, master.' },
  ]);
}

export function tobinRhyme(state) {
  startDialogue(state, 'Old Tobin', [
    { who: 'Tobin', text: '“Gull first, then Bell, Salt last — so the ships find their way.” Gull, Bell, Salt. The gulls cry first at dusk, the bell answers, and the salt air finishes it.' },
    { who: 'Wren', text: 'Gull, Bell, Salt. I’ve got it.' },
  ]);
}

export function tobinLamp(state) {
  startDialogue(state, 'Old Tobin', [
    { who: 'Tobin', text: 'The Harbour Lamp has stood since 1847 and never gone dark on a night a ship was due. Tonight a ship IS due. So light it, child — and if you find a silver wick anywhere, fit it. It burns twice as bright.' },
  ]);
}

// Bram the ferryman: the fishhook trade, and what he knows about the night.
export function bramDialogue(state) {
  const f = state.flags;
  if (!f.hookGiven) {
    if (f.hasHook) {
      return startDialogue(state, 'Bram the ferryman', [
        { who: 'Bram', text: 'That’s my hook! My grandfather’s hook — lost it gutting mackerel off the quay last week. You’ve a good eye, lamplighter.' },
        { who: 'Bram', text: 'Take this for it: a Silver Wick, spun with real silver thread. The great lamp will burn like a little sun with that in it.' },
        { who: 'Wren', text: 'Thank you, Bram. The ships will see us tonight.' },
      ]);
    }
    return startDialogue(state, 'Bram the ferryman', [
      { who: 'Bram', text: 'Evening, lamplighter. No crossings tonight — fog’s too thick, and my ferry needs a ferryman with a hook, not a ferryman without one.' },
      { who: 'Wren', text: 'You lost your fishhook?' },
      { who: 'Bram', text: 'Aye, somewhere on this quay. An old crate, maybe. Find it and I’ll owe you more than a thank-you.' },
    ], [
      { label: 'Ask about the fog', run: () => startDialogue(state, 'Bram the ferryman', [
        { who: 'Bram', text: 'Worst fog in ten years. That’s why the lamps matter — without them, the night ship will run straight onto the rocks.' },
      ]) },
      { label: 'Say goodbye', run: () => { state.dialogue = null; } },
    ]);
  }
  if (state.flags.lampsLit.length < 3) {
    return startDialogue(state, 'Bram the ferryman', [
      { who: 'Bram', text: 'The Silver Wick’s in your pocket — don’t forget it when you face the great lamp. And mind the rhyme: Gull, Bell, Salt.' },
    ]);
  }
  return startDialogue(state, 'Bram the ferryman', [
    { who: 'Bram', text: 'Three lamps burning! I can see the quay from my boat for the first time tonight. Go on, Wren — light the great one.' },
  ]);
}

// Lines for looking at things (bare click, no item).
export const LOOK_LINES = {
  workbench: 'Tobin’s bench: oil rags, spare wicks, and a row of glass chimneys, each polished like a jewel.',
  walllamp: 'A wall lamp, burning steady. Tobin trims every wick in this house himself.',
  window: 'Fog presses against the glass. Somewhere out there, a ship is feeling its way home.',
  rhymeboard: 'The lamplighters’ rhyme, painted in Tobin’s own hand: “Gull first, then Bell, Salt last.”',
  boat: 'Bram’s ferry, rocking gently. Its lantern is dark — no crossings in this fog.',
  tidebell: 'The tide bell. It rings when the night ship is sighted. Tonight it has not rung once.',
  plaque: '“Harbour Lamp — lit 1847. Never dark on a night a ship is due.” The brass is warm from the day’s sun.',
  crateOpen: 'The crate is empty now, except for straw and the smell of old fish.',
};

// Failure feedback: specific, never generic. Every wrong use explains why.
export function wrongUseLine(itemId, hotspotId) {
  const table = {
    'oil:drawer': null, // handled by the puzzle itself
    'oil:workbench': 'The bench is already slick with oil. It needs nothing more.',
    'oil:tobin': 'Tobin waves the can away. “Oil the drawer, child, not the master.”',
    'key:drawer': 'The drawer is already open. The key did its work elsewhere — the Harbour Lamp’s door, for one.',
    'key:tobin': 'Tobin takes the key, turns it over, and nods slowly. “So you are my apprentice after all.”',
    'matches:lamp-gull': 'A bare match gutters out in the sea wind before it touches the wick. The rhyme needs a lantern, not a match.',
    'matches:lamp-bell': 'A bare match gutters out in the sea wind before it touches the wick. The rhyme needs a lantern, not a match.',
    'matches:lamp-salt': 'A bare match gutters out in the sea wind before it touches the wick. The rhyme needs a lantern, not a match.',
    'lantern:lamp-gull': null,
    'lantern:lamp-bell': null,
    'lantern:lamp-salt': null,
    'hook:tobin': 'Tobin squints at the hook. “That’s Bram’s, not mine. The ferryman lost it gutting mackerel.”',
    'hook:bram': null,
    'wick:greatlamp': null,
    'wick:wick': null,
    'lantern:greatlamp': null,
    'lantern:wick': 'The wick housing is cold and damp. A lantern alone won’t dry it — it needs a fresh wick first.',
    'key:greatlamp': 'The Brass Key fits the Harbour Lamp’s door — but the door is the lock, not the lamp. Unlock it first, then light.',
    'chart:tobin': 'Tobin glances at the chart. “You can read the rhyme yourself, child. Gull, Bell, Salt.”',
  };
  const hit = table[`${itemId}:${hotspotId}`];
  if (hit !== undefined) return hit;
  if (hotspotId.startsWith('lamp-')) return 'That won’t light a quay lamp. The rhyme wants the Storm Lantern, carried lit.';
  if (hotspotId === 'greatlamp') return 'The great lamp needs its door unlocked, a dry wick, and a lit lantern — in that order.';
  return 'That doesn’t work here. Fogwick rewards patience, not guessing.';
}
