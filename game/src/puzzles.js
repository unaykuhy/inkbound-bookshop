import { addItem, removeItem, replaceItem, showPanel, say, finishGame, startGame, createWorld } from './world.js';
import { nextHint, RIDDLE } from './dialogue.js';

const choice = (id, label) => ({ id, label });

export function cauldronPanel(state) {
  const stage = ['An empty cauldron waits.', 'Moonlight shimmers at the bottom.', 'Oak-gall coils through the moonlight.', 'True Ink is ready.'][state.brew.length];
  showPanel(state, 'The Ink Cauldron', `${stage} The recipe is moonlight → oak-gall → silver quill.`, [
    choice('brew-moon', '1 · Pour moonlit bottle'),
    choice('brew-ink', '2 · Add oak-gall ink'),
    choice('brew-quill', '3 · Stir with silver quill'),
    choice('brew-reset', 'Empty & try again'),
  ], 'cauldron');
}

export function catchFirefly(state, id) {
  if (!['shelf-firefly', 'curtain-firefly', 'window-firefly'].includes(id)) {
    say(state, 'Emrys Thornwhisper', 'That is candlelight. Real fireflies glimmer on the shelf, behind the curtain, and near the moon.');
    return;
  }
  if (state.fireflies.includes(id)) {
    say(state, 'Emrys Thornwhisper', 'That little light is already safe in my bottle.');
    return;
  }
  state.fireflies.push(id);
  state.inventory = state.inventory.filter((item) => !item.startsWith('Fireflies ('));
  addItem(state, `Fireflies (${state.fireflies.length}/3)`);
  say(state, 'Emrys Thornwhisper', `${state.fireflies.length}/3 fireflies caught. ${state.fireflies.length === 3 ? 'Enough summer light for the jar.' : 'A soft gold heartbeat settles in the glass.'}`);
  state.panel = null;
  state.view = null;
}

function failBrew(state, text) {
  state.brew = [];
  state.effect = 'purple-smoke';
  state.flags.smoke = true;
  cauldronPanel(state);
  say(state, 'Morgana Inkwell', `${text} Nothing is lost. Moonlight first, oak-gall second, quill last.`);
}

function restoreMemory(state) {
  if (state.flags.teaGiven && state.flags.lanternGiven) {
    state.flags.memory = true;
    say(state, 'Morgana Inkwell', 'Summer rain. Balthazar at the door. You, Emrys, on your first day. I remember all of it.');
  }
}

export function chooseAction(state, id, value) {
  const f = state.flags;
  state.effect = null;
  const fireflyAliases = {
    'firefly-shelf': 'shelf-firefly', 'firefly-curtain': 'curtain-firefly', 'firefly-window': 'window-firefly',
    'firefly-shelf-firefly': 'shelf-firefly', 'firefly-curtain-firefly': 'curtain-firefly', 'firefly-window-firefly': 'window-firefly',
  };
  if (fireflyAliases[id]) {
    catchFirefly(state, fireflyAliases[id]);
    return 'spark';
  }
  if (id.startsWith('catch:')) {
    catchFirefly(state, id.slice(6));
    return 'spark';
  }
  if (id === 'close') {
    state.panel = null;
    state.view = null;
    state.revision += 1;
    return 'page';
  }
  if (id === 'return-shop' || id === 'continue') {
    state.mode = 'play'; state.ending = null; state.panel = null; state.view = null;
    say(state, 'Balthazar Purrlock', nextHint(state));
    return 'page';
  }
  if (id === 'restart') {
    Object.assign(state, createWorld());
    startGame(state);
    return 'page';
  }
  if (id === 'ask-hint') {
    say(state, 'Balthazar Purrlock', nextHint(state));
    return 'whisper';
  }
  if (id === 'ask-name') {
    f.spoke = true;
    say(state, 'Morgana Inkwell', f.trueInk ? 'Your name is Emrys Thornwhisper. Write it.' : 'Every midnight this shop forgets one name. I hid yours in the grimoire. Bottle moonlight; ask the shelves for a silver quill.');
    return 'whisper';
  }
  if (id === 'fill-moon') {
    if (f.trueInk) say(state, 'Emrys Thornwhisper', 'The moonlight is already bound inside the True Ink.');
    else {
      f.moonlit = true;
      replaceItem(state, 'Empty Ink Bottle', 'Moonlit Ink Bottle');
      say(state, 'Emrys Thornwhisper', 'Moonlight pours into the bottle like cold honey. First ingredient: found.');
    }
    return 'spark';
  }
  if (id === 'take-quill') {
    f.quill = true; addItem(state, 'Silver Quill');
    say(state, 'Whispering Shelf', 'Silver stirs what iron spoils. Moonlight before ink, feather after both.');
    return 'page';
  }
  if (id === 'ink-oak') {
    f.ink = true; addItem(state, 'Oak-gall Ink');
    say(state, 'Emrys Thornwhisper', 'Oak-gall ink: dark as a remembered promise. The label says it binds true names.');
    return 'plop';
  }
  if (id === 'ink-red' || id === 'ink-violet') {
    say(state, 'Morgana Inkwell', id === 'ink-red' ? 'Red ink makes the writing vanish. Excellent for bills. Try oak-gall.' : 'Violet ink signs your name as “Your Majesty the Turnip.” Try oak-gall.');
    return 'puff';
  }
  if (id.startsWith('answer-')) {
    if (id === 'answer-map') {
      f.riddle = true;
      say(state, 'Balthazar Purrlock', 'A map. Quite right. The chart’s last star falls one minute before midnight. Hold it with the clock.');
      showPanel(state, 'A keeper’s reward', 'The last star must stand still before True Ink can be brewed.', [choice('ask-hint', 'Ask for the next hint'), choice('close', 'Return to the shop')]);
    } else say(state, 'Balthazar Purrlock', 'A charming guess, but no. Look at the Star Chart: a map has cities, rivers, and fixed stars. Try again.');
    return 'whisper';
  }
  if (id.startsWith('clock-')) {
    if (id === 'clock-1159') {
      if (!f.chart || !f.riddle) say(state, 'Morgana Inkwell', 'A clock needs a reason, apprentice. Read the Star Chart and solve the portrait’s map riddle.');
      else {
        f.clock = true;
        say(state, 'Midnight Clock', '11:59. The last star holds its breath. The cauldron can bind moonlight now.');
      }
    } else say(state, 'Morgana Inkwell', 'The clock chimes indignantly. Almost midnight means 11:59, dear. Arithmetic survives enchantment.');
    return 'bell';
  }
  if (id === 'wait-midnight') {
    showPanel(state, 'Wait until midnight?', 'The shop will take your name if the grimoire stays locked. This ends the night.', [choice('confirm-wait', 'Wait until midnight'), choice('close', 'Keep investigating')], 'clock');
    say(state, 'Emrys Thornwhisper', 'I can choose to wait. Or I can keep looking for my name.');
    return 'tick';
  }
  if (id === 'confirm-wait') {
    if (f.opened) finishGame(state, 'GOOD');
    else finishGame(state, 'BAD');
    return 'bell';
  }
  if (id === 'brew-reset') {
    if (f.trueInk) say(state, 'Morgana Inkwell', 'The True Ink is safely bottled. No need to make soup of it.');
    else { state.brew = []; cauldronPanel(state); say(state, 'Emrys Thornwhisper', 'The cauldron clears. Moonlight goes first.'); }
    return 'plop';
  }
  if (['brew-moon', 'brew-ink', 'brew-quill'].includes(id)) {
    if (f.trueInk) { say(state, 'Morgana Inkwell', 'Your name is Emrys Thornwhisper. Write it. The ink is ready.'); return 'whisper'; }
    if (!f.clock) { say(state, 'Morgana Inkwell', 'Set the clock to the chart’s last star, 11:59. Otherwise the moonlight will not hold.'); return 'puff'; }
    if (id === 'brew-moon' && state.brew.length === 0 && f.moonlit) {
      state.brew.push('moon'); f.smoke = false;
      cauldronPanel(state); say(state, 'Emrys Thornwhisper', 'Moonlight first. A silver circle opens in the bowl.');
    } else if (id === 'brew-ink' && state.brew.length === 1 && f.ink) {
      state.brew.push('ink');
      cauldronPanel(state); say(state, 'Emrys Thornwhisper', 'Oak-gall second. The silver deepens into green-gold.');
    } else if (id === 'brew-quill' && state.brew.length === 2 && f.quill) {
      state.brew.push('quill'); f.trueInk = true; f.nameKnown = true; f.smoke = false;
      replaceItem(state, 'Moonlit Ink Bottle', 'True Ink'); removeItem(state, 'Oak-gall Ink');
      cauldronPanel(state); say(state, 'Morgana Inkwell', 'Your name is Emrys Thornwhisper. Write it.');
    } else {
      const missing = id === 'brew-moon' && !f.moonlit ? 'Your bottle is still empty. Visit the Moon Window.' : id === 'brew-ink' && !f.ink ? 'This calls for oak-gall ink from the bottles shelf.' : id === 'brew-quill' && !f.quill ? 'The Whispering Shelf keeps the silver quill.' : 'Purple smoke spells “NICE SOUP.” The cauldron has opinions about the order.';
      failBrew(state, missing);
    }
    return f.trueInk ? 'bell' : 'plop';
  }
  if (id === 'write-name' || id.startsWith('name:') || id === 'write-wrong') {
    const entered = id.startsWith('name:') ? id.slice(5) : typeof value === 'string' ? value : 'Emrys Thornwhisper';
    state.nameAttempt = entered;
    if (!f.trueInk) say(state, 'Locked Grimoire', 'The clasp snaps at your fingers. Brew True Ink before you write on the Silver Bookmark.');
    else if (id === 'write-wrong' || entered.trim().toLowerCase().replace(/\s+/g, ' ') !== 'emrys thornwhisper') {
      say(state, 'Morgana Inkwell', 'The bookmark refuses the borrowed name. Yours is Emrys Thornwhisper. Try again; the ink is patient.');
    } else {
      f.opened = true; f.writing = true;
      replaceItem(state, 'Silver Bookmark', 'Named Silver Bookmark');
      say(state, 'Emrys Thornwhisper', 'Emrys Thornwhisper. My name, in my own hand. The clasp opens, and the first page remembers me.');
      showPanel(state, 'A name, remembered', 'The Silver Bookmark carries your true name. The grimoire opens to its first page: EMRYS THORNWHISPER. Your name is safe. The others may still need you.', [
        choice('finish-night', 'Step into the new night'),
        choice('close', 'Help the others first'),
      ], 'grimoire');
    }
    return 'page';
  }
  if (id === 'open-drawer') {
    if (!f.drawerKey) say(state, 'Morgana Inkwell', 'The drawer prefers its brass key. Check the key rack by the staircase.');
    else {
      f.drawer = true; f.teaLeaves = true; f.milkBottle = true;
      addItem(state, 'Milk Bottle'); addItem(state, 'Tea Leaves');
      say(state, 'Emrys Thornwhisper', 'Milk, tea leaves, and a note: “For whoever remembers to be kind.”');
    }
    return 'page';
  }
  if (id === 'pour-milk') {
    if (!f.milkBottle) say(state, 'Balthazar Purrlock', 'An empty saucer is an insult in porcelain. The locked counter drawer keeps my milk.');
    else {
      f.milk = true; removeItem(state, 'Milk Bottle');
      say(state, 'Balthazar Purrlock', 'Real milk. I had almost forgotten the smell. Play the Music Box; it knows the way out.');
    }
    return 'plop';
  }
  if (id === 'play-music') {
    if (!f.milk) say(state, 'Music Box', 'A thin waltz circles the painted frame. The cat sniffs sadly: the saucer needs milk first.');
    else { f.music = true; say(state, 'Balthazar Purrlock', 'Our old closing waltz. Milk to wake the senses, music to open the path, a true name to cross it.'); }
    return 'music';
  }
  if (id === 'say-cat-name' || id === 'say-wrong-name') {
    if (!f.milk || !f.music) say(state, 'Balthazar Purrlock', 'First milk in my saucer, then the Music Box. Even a true name needs a path.');
    else if (!f.catName || id === 'say-wrong-name') say(state, 'Balthazar Purrlock', 'That is not the name the frame remembers. Look into the Crystal Orb.');
    else {
      f.freed = true;
      say(state, 'Balthazar Purrlock', 'Balthazar Purrlock. Yes. My paws touch the floor, and the world is enormous again.');
      state.panel = null; state.view = null;
    }
    return 'spark';
  }
  if (id === 'brew-tea') {
    if (!f.teaLeaves) say(state, 'Enchanted Teapot', 'I can warm a memory, but not an empty thought. Tea leaves wait in the locked counter drawer.');
    else { f.tea = true; addItem(state, 'Memory Tea'); say(state, 'Enchanted Teapot', 'A cup of summer rain, steeped until yesterday. Give it to Morgana with a little firefly light.'); }
    return 'plop';
  }
  if (id === 'light-jar') {
    if (state.fireflies.length < 3) say(state, 'Emrys Thornwhisper', `The jar needs three fireflies; I have ${state.fireflies.length}. Look on a shelf, behind the curtain, and near the window.`);
    else {
      f.jarLit = true;
      state.inventory = state.inventory.filter((item) => !item.startsWith('Fireflies ('));
      addItem(state, 'Firefly Lantern');
      say(state, 'Emrys Thornwhisper', 'Three fireflies kindle a small summer inside the jar. Morgana needs this light.');
    }
    return 'spark';
  }
  if (id === 'give-tea' || id === 'give-lantern' || id === 'give-memories') {
    if (id === 'give-memories' && (!f.tea || !f.jarLit)) say(state, 'Morgana Inkwell', 'Warm memory tea and a jar lit by three fireflies. I think I need both.');
    else if ((id === 'give-tea' && !f.tea) || (id === 'give-lantern' && !f.jarLit)) say(state, 'Morgana Inkwell', 'Not quite ready yet. The teapot brings warmth; three fireflies bring light.');
    else {
      if (id !== 'give-lantern') { f.teaGiven = true; removeItem(state, 'Memory Tea'); }
      if (id !== 'give-tea') { f.lanternGiven = true; removeItem(state, 'Firefly Lantern'); }
      say(state, 'Morgana Inkwell', 'Something is coming back. Warmth and light, together…');
      restoreMemory(state);
    }
    return 'spark';
  }
  if (id === 'read-riddle') { say(state, 'Balthazar Purrlock', RIDDLE); return 'whisper'; }
  if (id === 'finish-night') { finishGame(state, 'GOOD'); return 'bell'; }
  say(state, 'Emrys Thornwhisper', 'That thought needs a different place. Balthazar can point me toward the next clue.');
  return 'whisper';
}
