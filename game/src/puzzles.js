// puzzles.js — what happens when Wren touches the world: the drawer, the chain
// of lamps, the trades, the great lamp, and the two endings.
// One clear job: rules. Every click lands here and gets an answer.

import { addItem, hasItem, removeItem, OBJECTIVES } from './state.js';
import { narratorLine, tobinDialogue, bramDialogue, LOOK_LINES, wrongUseLine } from './dialogue.js';
import { sfx } from './audio.js';

export function lampName(id) {
  return id === 'gull' ? 'Gull Lamp' : id === 'bell' ? 'Bell Lamp' : 'Salt Lamp';
}

// --- Bare clicks (no item selected) -----------------------------------------

export function clickHotspot(state, id) {
  const f = state.flags;
  switch (id) {
    case 'drawer': {
      if (f.drawerOpen) {
        if (!f.hasKey) {
          f.hasKey = true; f.hasChart = true; f.hasMatches = true;
          addItem(state, 'key'); addItem(state, 'chart'); addItem(state, 'matches');
          state.objective = OBJECTIVES.lantern;
          sfx('pickup');
          return narratorLine(state, 'Inside: a Brass Key, a Torn Chart with a rhyme inked on it — “Gull first, then Bell, Salt last” — and a box of storm matches.');
        }
        return narratorLine(state, 'The drawer is empty now. Tobin hid the proof of apprenticeship in it for years.');
      }
      if (!f.drawerOiled) {
        return narratorLine(state, 'The drawer is stuck fast — swollen shut since the flood of ’49. It needs oil, not force.');
      }
      f.drawerOpen = true;
      sfx('drawer');
      state.objective = OBJECTIVES.drawer;
      return narratorLine(state, 'The drawer slides open with a sigh. Something glints inside.');
    }
    case 'workbench': return narratorLine(state, LOOK_LINES.workbench);
    case 'walllamp': return narratorLine(state, LOOK_LINES.walllamp);
    case 'window': return narratorLine(state, LOOK_LINES.window);
    case 'rhymeboard': return narratorLine(state, LOOK_LINES.rhymeboard);
    case 'tobin': return tobinDialogue(state);
    case 'door': {
      changeScene(state, 'quay');
      state.player.x = 120; state.player.tx = 120;
      state.objective = f.lampsLit.length >= 3 ? OBJECTIVES.harbour : OBJECTIVES.chain;
      sfx('door');
      return;
    }
    case 'gate': {
      if (f.lampsLit.length < 3) {
        return narratorLine(state, `The harbour gate is chained shut. A small sign reads: “No entry until the three quay lamps burn — ${f.lampsLit.length} of 3 lit.”`);
      }
      changeScene(state, 'harbour');
      state.player.x = 130; state.player.tx = 130;
      state.objective = OBJECTIVES.harbour;
      sfx('door');
      return;
    }
    case 'backdoor': {
      changeScene(state, 'quay');
      state.player.x = 120; state.player.tx = 120;
      sfx('door');
      return;
    }
    case 'crate': {
      if (!f.crateOpen) {
        f.crateOpen = true;
        sfx('drawer');
        return narratorLine(state, 'The crate creaks open. Straw, a coil of rope — and a big brass fishhook, bent but strong.');
      }
      if (!f.hasHook) {
        f.hasHook = true;
        addItem(state, 'hook');
        state.objective = OBJECTIVES.hook;
        sfx('pickup');
        return narratorLine(state, 'You take the fishhook. Bram the ferryman lost this gutting mackerel — he’ll want it back.');
      }
      return narratorLine(state, LOOK_LINES.crateOpen);
    }
    case 'bram': return bramDialogue(state);
    case 'boat': return narratorLine(state, LOOK_LINES.boat);
    case 'tidebell': {
      f.bellRung = true;
      sfx('bell');
      return narratorLine(state, 'You ring the tide bell. Its note rolls out over the fog — and somewhere far off, a ship’s horn answers.');
    }
    case 'plaque': return narratorLine(state, LOOK_LINES.plaque);
    case 'wick': {
      if (f.harbourLit) return narratorLine(state, 'The wick housing is warm now. The great lamp is burning bright above.');
      if (!f.harbourUnlocked) return narratorLine(state, 'The wick housing is behind the lamp’s locked door. The Brass Key opens it.');
      if (f.wickFitted) return narratorLine(state, 'The Silver Wick sits in the housing, dry and ready. Light the lamp.');
      return narratorLine(state, 'The wick inside is black and drowned. It will never catch — it needs replacing, not coaxing.');
    }
    case 'greatlamp': {
      if (f.harbourLit) return narratorLine(state, 'The great lamp burns above Fogwick, and the fog itself seems to step aside for it.');
      if (!f.harbourUnlocked) {
        return narratorLine(state, 'The Harbour Lamp’s door is locked. The Brass Key Tobin gave you should fit it.');
      }
      return narratorLine(state, 'The lamp is open and waiting. Its wick is drowned — fit a dry wick, then light it with the lantern.');
    }
    default: {
      if (id.startsWith('lamp-')) return lightLamp(state, id.slice(5), null);
      return narratorLine(state, 'Nothing happens. The fog keeps its own counsel.');
    }
  }
}

// --- Using an inventory item on a hotspot ------------------------------------

export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  state.selectedItem = null;

  // The Wick-and-Flame chain: lantern on a quay lamp.
  if (itemId === 'lantern' && hotspotId.startsWith('lamp-')) {
    return lightLamp(state, hotspotId.slice(5), 'lantern');
  }
  if (itemId === 'matches' && hotspotId.startsWith('lamp-')) {
    sfx('fail');
    return narratorLine(state, wrongUseLine('matches', hotspotId));
  }

  switch (`${itemId}:${hotspotId}`) {
    case 'oil:drawer': {
      if (f.drawerOpen) return narratorLine(state, 'The drawer is already open. The oil did its work.');
      f.drawerOiled = true;
      sfx('oil');
      state.objective = OBJECTIVES.drawer;
      return narratorLine(state, 'You work oil into the drawer’s seams. The wood drinks it — and the drawer gives a little, like a held breath let out.');
    }
    case 'key:tobin': {
      if (f.hasLantern) return narratorLine(state, 'Tobin already gave you the lantern. The key’s next work is the Harbour Lamp’s door.');
      f.hasLantern = true;
      addItem(state, 'lantern');
      state.objective = OBJECTIVES.quay;
      sfx('pickup');
      return startTobinLantern(state);
    }
    case 'hook:bram': {
      if (f.hookGiven) return narratorLine(state, 'Bram already thanked you for the hook. He has nothing more to trade.');
      f.hookGiven = true;
      f.hasSilverWick = true;
      removeItem(state, 'hook');
      addItem(state, 'wick');
      sfx('pickup');
      return narratorLine(state, 'Bram turns the hook over in his hands like a lost friend. “Take this Silver Wick — spun with real silver thread. The great lamp will burn like a little sun.”');
    }
    case 'key:greatlamp': {
      if (f.harbourUnlocked) return narratorLine(state, 'The door is already unlocked.');
      f.harbourUnlocked = true;
      sfx('unlock');
      state.objective = OBJECTIVES.harbour;
      return narratorLine(state, 'The Brass Key turns with a deep, satisfying clunk. The Harbour Lamp’s door swings open — and the smell of cold sea air rolls out.');
    }
    case 'wick:wick':
    case 'wick:greatlamp': {
      if (f.harbourLit) return narratorLine(state, 'The lamp is already burning. The Silver Wick has done its work.');
      if (!f.harbourUnlocked) {
        sfx('fail');
        return narratorLine(state, 'The wick housing is behind the lamp’s locked door. Unlock it with the Brass Key first.');
      }
      if (f.wickFitted) return narratorLine(state, 'The Silver Wick is already fitted, dry and ready.');
      f.wickFitted = true;
      removeItem(state, 'wick');
      sfx('pickup');
      return narratorLine(state, 'You fit the Silver Wick into the housing. It sits dry and bright, threaded with silver — ready to burn twice as bright.');
    }
    case 'lantern:greatlamp': {
      if (f.harbourLit) return narratorLine(state, 'The great lamp is already burning.');
      if (!f.harbourUnlocked) {
        sfx('fail');
        return narratorLine(state, 'The lamp’s door is locked. The Brass Key opens it.');
      }
      if (!f.wickFitted) {
        sfx('fail');
        return narratorLine(state, 'The old wick is drowned and black. It will never catch — fit a dry wick first. (Bram the ferryman may know where one is.)');
      }
      return lightHarbourLamp(state);
    }
    case 'lantern:wick': {
      if (!f.harbourUnlocked) {
        sfx('fail');
        return narratorLine(state, 'The wick housing is behind the lamp’s locked door. Unlock it with the Brass Key first.');
      }
      if (!f.wickFitted) {
        sfx('fail');
        return narratorLine(state, 'The wick inside is drowned. A lantern won’t dry it — it needs a fresh wick first.');
      }
      return lightHarbourLamp(state);
    }
    case 'matches:wick':
    case 'matches:greatlamp': {
      sfx('fail');
      return narratorLine(state, 'A match gutters out in the sea wind. The great lamp wants the Storm Lantern, not a match.');
    }
    default: {
      const line = wrongUseLine(itemId, hotspotId);
      if (line === null) return narratorLine(state, 'That doesn’t work here.');
      sfx('fail');
      return narratorLine(state, line);
    }
  }
}

function startTobinLantern(state) {
  // Tobin hands over the lantern with a line of his own.
  state.dialogue = { speaker: 'Old Tobin', lines: [
    { who: 'Tobin', text: 'The Brass Key. So you ARE my apprentice. Take my Storm Lantern — it has never gone out in rain, and it won’t go out for you.' },
    { who: 'Tobin', text: 'Light the lantern with your matches first. Then the quay: Gull, Bell, Salt. The rhyme is the law.' },
  ], i: 0, choices: null };
}

// Light one quay lamp with the lantern, honouring the rhyme's order.
function lightLamp(state, lampId, via) {
  const f = state.flags;
  if (!hasItem(state, 'lantern')) {
    sfx('fail');
    return narratorLine(state, 'The lamp is cold and high. You need the Storm Lantern to light it — Tobin keeps it in the workshop.');
  }
  if (!f.lanternLit) {
    if (hasItem(state, 'matches')) {
      f.lanternLit = true;
      sfx('light');
      narratorLine(state, 'You strike a match and light the Storm Lantern. Its flame steadies — small, warm, and stubborn against the wind.');
      // Fall through and light the lamp too: one click, one answer.
    } else {
      sfx('fail');
      return narratorLine(state, 'The lantern is unlit, and you have no matches. The drawer in the workshop held a box of storm matches.');
    }
  }
  if (f.lampsLit.includes(lampId)) {
    return narratorLine(state, `The ${lampName(lampId)} is already burning, warm and steady.`);
  }
  const expected = state.lampOrder[f.lampsLit.length];
  if (lampId !== expected) {
    f.chainBroken += 1;
    f.lampsLit = [];
    sfx('break');
    state.objective = OBJECTIVES.chain;
    return narratorLine(state, `Wrong lamp! The flame gutters and dies — the rhyme says ${lampName(expected)} next, and the chain breaks. All three lamps sulk dark again. (${state.lampOrder.map((l) => l[0].toUpperCase() + l.slice(1)).join(', ')})`);
  }
  f.lampsLit.push(lampId);
  sfx('light');
  if (f.lampsLit.length === 3) {
    state.objective = OBJECTIVES.harbour;
    return narratorLine(state, 'The Salt Lamp catches — and all three quay lamps burn in a row, gold against the fog. The harbour gate’s chain rattles loose. The great lamp is waiting.');
  }
  return narratorLine(state, `The ${lampName(lampId)} catches and burns. ${3 - f.lampsLit.length} to go — the rhyme says ${lampName(state.lampOrder[f.lampsLit.length])} next.`);
}

function lightHarbourLamp(state) {
  const f = state.flags;
  f.harbourLit = true;
  f.ending = f.wickFitted ? 'silver' : 'bright';
  state.objective = OBJECTIVES.done;
  sfx('fanfare');
  const silver = f.ending === 'silver';
  state.dialogue = { speaker: '', lines: [
    { who: '', text: silver
      ? 'The Silver Wick catches — and the Harbour Lamp blazes silver-white, twice as bright as any lamp before it. The fog peels back like a curtain.'
      : 'The Harbour Lamp catches and burns, gold and steady, over Fogwick.' },
    { who: '', text: 'Far out in the fog, the night ship’s horn sounds — once, twice — and its lights answer from the dark. The ships can come home.' },
    { who: '', text: silver
      ? 'ENDING — THE SILVER LIGHT: Tobin will tell this night for years: the night his apprentice lit the lamp with silver. Fogwick remembers.'
      : 'ENDING — THE LAMPLIGHTER: Fogwick is lit, and the ships can come home. Tobin nods from his doorway: his apprentice kept the light.' },
  ], i: 0, choices: [{ label: 'Play again', run: () => window.location.reload() }] };
}

export function changeScene(state, scene) {
  state.scene = scene;
  state.dialogue = null;
  state.selectedItem = null;
  state.pendingAction = null;
  state.player.walking = false;
}
