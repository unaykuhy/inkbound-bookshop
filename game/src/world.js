// Serializable adventure state. The world has no browser, clock, or rendering dependency.
export function createWorld() {
  return {
    mode: 'title', ending: null, flags: {},
    inventory: ['Silver Bookmark', 'Empty Ink Bottle'],
    fireflies: [], spells: [], brew: [], visited: [], elapsed: 0,
    dialogue: { speaker: 'Morgana Inkwell', text: "That book bites. Don't open it without the true ink." },
    panel: null, selected: null, view: null, revision: 0, effect: null, nameAttempt: '',
  };
}

export function startGame(state) {
  state.mode = 'play';
  state.ending = null;
  state.panel = null;
  state.view = null;
  say(state, 'Morgana Inkwell', "That book bites. Don't open it without the true ink.");
}

// The held shop time drives both the painted dial and its readable HUD label.
export function shopTime(state) {
  const hour = 11, minute = state.flags?.clock ? 59 : 47;
  return { hour, minute, label: `${hour}:${String(minute).padStart(2, '0')}` };
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
  state.revision += 1;
}

export function addItem(state, name) {
  if (!state.inventory.includes(name)) state.inventory.push(name);
}

export function removeItem(state, name) {
  const index = state.inventory.indexOf(name);
  if (index !== -1) state.inventory.splice(index, 1);
}

export function replaceItem(state, before, after) {
  const index = state.inventory.indexOf(before);
  if (index === -1) addItem(state, after);
  else state.inventory[index] = after;
}

export function showPanel(state, title, text, choices, view = null) {
  state.panel = { title, text, choices, view };
  state.view = view;
}

export function collectSpell(state, name) {
  if (state.spells.includes(name)) return false;
  state.spells.push(name);
  addItem(state, `Lost Spell: ${name}`);
  return true;
}

export function goals(state) {
  return [
    { label: 'Open the grimoire before midnight', done: !!state.flags.opened },
    { label: 'Free Balthazar from the portrait', done: !!state.flags.freed },
    { label: `Collect lost spells · ${state.spells.length}/3`, done: state.spells.length === 3 },
    { label: "Restore Morgana's memory", done: !!state.flags.memory },
  ];
}

export function finishGame(state, kind) {
  const complete = state.flags.opened && state.flags.freed && state.flags.memory && state.spells.length === 3;
  state.ending = kind === 'BAD' || !state.flags.opened ? 'BAD' : complete ? 'TRUE' : 'GOOD';
  state.mode = 'end';
  state.panel = null;
  state.view = null;
  const endings = {
    BAD: ['The bookshop', 'Midnight takes a name. The bookmark is blank. Somewhere, a bell forgets why it rang.'],
    GOOD: ['Emrys Thornwhisper', 'My name is still mine. The first page remembers me, and the shop lets out a breath.'],
    TRUE: ['Morgana Inkwell', 'Emrys. Balthazar. Morgana. Every name is home again. Shall we open the shop?'],
  };
  say(state, ...endings[state.ending]);
}
