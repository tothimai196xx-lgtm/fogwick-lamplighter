// shots.js — screenshot staging: ?shot=start|play|end|night presets a real,
// reachable game state so the screenshots show the game at its best.
// One clear job: the four photographs' poses. Nothing here cheats the game:
// every staged state is one a player can reach by playing.

export function applyShot(state, shot) {
  const f = state.flags;
  if (shot === 'start') {
    // Cover: the workshop, Tobin mid-sentence, two objects in the pockets,
    // every hotspot labelled.
    state.scene = 'workshop';
    state.player.x = 620; state.player.tx = 620; state.player.facing = -1;
    f.drawerOpen = true; f.drawerOiled = true; f.hasKey = true; f.hasChart = true;
    f.hasMatches = true; f.tobinMet = true;
    state.inventory = ['oil', 'key'];
    state.objective = 'Show Tobin the Brass Key to earn the Storm Lantern.';
    state.labelsOn = true;
    state.dialogue = { speaker: 'Old Tobin', lines: [
      { who: 'Tobin', text: 'The Brass Key. So you ARE my apprentice. Take my Storm Lantern — it has never gone out in rain, and it won’t go out for you.' },
      { who: 'Tobin', text: 'Light the lantern with your matches first. Then the quay: Gull, Bell, Salt. The rhyme is the law.' },
    ], i: 0, choices: null };
    return;
  }
  if (shot === 'play') {
    // Mid-game: the quay at dusk, one lamp lit, Bram talking, pockets full.
    state.scene = 'quay';
    state.player.x = 520; state.player.tx = 520; state.player.facing = 1;
    f.drawerOpen = true; f.drawerOiled = true; f.hasKey = true; f.hasChart = true;
    f.hasMatches = true; f.hasLantern = true; f.lanternLit = true; f.tobinMet = true;
    f.crateOpen = true; f.hasHook = true; f.hookGiven = true; f.hasSilverWick = true;
    f.lampsLit = ['gull'];
    state.inventory = ['oil', 'key', 'chart', 'matches', 'lantern', 'wick'];
    state.objective = 'Light the quay lamps in the rhyme’s order: Gull, Bell, Salt.';
    state.labelsOn = true;
    state.dialogue = { speaker: 'Bram the ferryman', lines: [
      { who: 'Bram', text: 'The Silver Wick’s in your pocket — don’t forget it when you face the great lamp. And mind the rhyme: Gull, Bell, Salt.' },
    ], i: 0, choices: null };
    return;
  }
  if (shot === 'end') {
    // Finale: the Harbour Lamp blazing silver, the ending line on screen.
    state.scene = 'harbour';
    state.player.x = 480; state.player.tx = 480; state.player.facing = 1;
    f.drawerOpen = true; f.drawerOiled = true; f.hasKey = true; f.hasChart = true;
    f.hasMatches = true; f.hasLantern = true; f.lanternLit = true; f.tobinMet = true;
    f.crateOpen = true; f.hasHook = true; f.hookGiven = true; f.hasSilverWick = true;
    f.lampsLit = ['gull', 'bell', 'salt'];
    f.harbourUnlocked = true; f.wickFitted = true; f.harbourLit = true; f.ending = 'silver';
    state.inventory = ['oil', 'key', 'chart', 'matches', 'lantern'];
    state.objective = 'Fogwick is lit. The ships can come home.';
    state.labelsOn = false;
    state.dialogue = { speaker: '', lines: [
      { who: '', text: 'ENDING — THE SILVER LIGHT: the Harbour Lamp blazes silver-white, twice as bright as any lamp before it. The night ship’s horn sounds — once, twice — and its lights answer from the dark.' },
    ], i: 0, choices: null };
    return;
  }
  if (shot === 'night') {
    // The chain complete: all three quay lamps burning in a row.
    state.scene = 'quay';
    state.player.x = 640; state.player.tx = 640; state.player.facing = 1;
    f.drawerOpen = true; f.drawerOiled = true; f.hasKey = true; f.hasChart = true;
    f.hasMatches = true; f.hasLantern = true; f.lanternLit = true; f.tobinMet = true;
    f.crateOpen = true; f.hasHook = true; f.hookGiven = true; f.hasSilverWick = true;
    f.lampsLit = ['gull', 'bell', 'salt'];
    state.inventory = ['oil', 'key', 'chart', 'matches', 'lantern', 'wick'];
    state.objective = 'Unlock the Harbour Lamp and light it before dawn.';
    state.labelsOn = true;
    state.dialogue = null;
  }
}
