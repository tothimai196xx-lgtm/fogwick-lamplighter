// state.js — the whole game state: flags, inventory, objectives, endings.
// One clear job: hold what is true about Fogwick right now, and nothing else.

export const SCENES = ['workshop', 'quay', 'harbour'];

export function freshState() {
  return {
    scene: 'workshop',
    // Wren, the player character. x is on the floor line of the current scene.
    player: { x: 640, y: 600, tx: 640, walking: false, facing: 1, bob: 0 },
    pendingAction: null, // { kind, hotspotId, itemId } run when Wren arrives
    inventory: ['oil'], // item ids, in pickup order
    selectedItem: null, // item id the cursor is carrying, or null
    flags: {
      drawerOiled: false,
      drawerOpen: false,
      hasKey: false,
      hasChart: false,
      hasMatches: false,
      hasLantern: false,
      lanternLit: false,
      tobinMet: false,
      tobinToldRhyme: false,
      crateOpen: false,
      hasHook: false,
      hookGiven: false,
      hasSilverWick: false,
      lampsLit: [], // ordered list of lamp ids lit in the Wick-and-Flame chain
      chainBroken: 0, // times the chain was lit out of order
      harbourUnlocked: false,
      wickFitted: false,
      harbourLit: false,
      ending: null, // 'bright' | 'silver' | null
      bellRung: false,
      hintsUsed: 0,
    },
    // The Wick-and-Flame chain: the rhyme's true order, from the Torn Chart.
    lampOrder: ['gull', 'bell', 'salt'],
    objective: 'Oil the stuck drawer in the workshop.',
    dialogue: null, // { speaker, lines: [{who, text}], i, choices } or null
    toast: null, // { text, until } short feedback line
    muted: false,
    labelsOn: false, // draw hotspot labels (used by the cover screenshot)
    time: 0,
    lampFlicker: 0,
  };
}

// Item catalogue: id -> { name, blurb, draw(ctx,x,y,s) } — draw lives in paint.js,
// the catalogue here only carries words, so text stays in one place.
export const ITEMS = {
  oil: { name: 'Oil Can', blurb: 'A dented can of lamp oil. Still half full.' },
  key: { name: 'Brass Key', blurb: 'Heavy, warm brass. Stamped with a tiny lamp.' },
  chart: { name: 'Torn Chart', blurb: 'A harbour chart, torn at the fold. A rhyme is inked on it.' },
  matches: { name: 'Matches', blurb: 'A box of long storm matches. They smell of sulphur.' },
  lantern: { name: 'Storm Lantern', blurb: "Tobin's own storm lantern. It has never gone out in rain." },
  hook: { name: 'Fishhook', blurb: 'A big brass fishhook, bent but strong.' },
  wick: { name: 'Silver Wick', blurb: 'A wick spun with silver thread. It burns twice as bright.' },
};

export const OBJECTIVES = {
  start: 'Oil the stuck drawer in the workshop.',
  drawer: 'Open the drawer and see what Tobin hid.',
  lantern: 'Show Tobin the Brass Key to earn the Storm Lantern.',
  quay: 'Go out to the quay. The lamps are waiting.',
  hook: 'Bram the ferryman lost his fishhook. Find it for him.',
  chain: 'Light the quay lamps in the rhyme’s order: Gull, Bell, Salt.',
  harbour: 'Unlock the Harbour Lamp and light it before dawn.',
  done: 'Fogwick is lit. The ships can come home.',
};

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
}
