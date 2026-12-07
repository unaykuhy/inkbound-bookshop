// Clues follow the player's actual progress, including after the portrait is empty.
export const FIRST_LINE = "That book bites. Don't open it without the true ink.";

export function nextHint(state) {
  const f = state.flags;
  if (!f.spoke) return 'Ask Morgana about the biting book. She knows why your bookmark is blank.';
  if (!f.moonlit) return 'Your empty bottle can hold more than ink. Take it to the Moon Window.';
  if (!f.quill) return 'The Whispering Shelf keeps a silver feather between its oldest books.';
  if (!f.ink) return 'Choose oak-gall ink from the bottles. Red forgets; violet tells lies.';
  if (!f.riddle) return 'Cities without houses, rivers without water, fixed stars: read the Star Chart and answer my riddle.';
  if (!f.chart) return 'The Star Chart names the last star and the family it belongs to.';
  if (!f.clock) return 'Set the Midnight Clock to one minute before twelve: 11:59. That holds the last star still.';
  if (!f.trueInk) return 'At the cauldron: moonlight first, oak-gall second, then stir with the silver quill.';
  if (!f.opened) return 'Write Emrys Thornwhisper on the Silver Bookmark with True Ink. The grimoire will recognize you.';
  if (!f.freed) {
    if (!f.drawer) return 'The key rack opens the counter drawer. My painted whiskers still remember milk.';
    if (!f.milk) return 'Pour the drawer’s milk into my saucer. A painted cat should not have to ask twice.';
    if (!f.music) return 'Milk is a beginning. Play the Music Box so I can find the way out.';
    if (!f.catName) return 'The Crystal Orb keeps the name that the portrait forgot.';
    return 'Say Balthazar Purrlock to the portrait. A true name opens more than books.';
  }
  if (state.spells.length !== 3) return 'Three lost spells hide in the floating books, the notice board, and the key rack.';
  if (!f.memory) {
    if (!f.drawer) return 'The brass key on the key rack opens the drawer. Milk and memory tea leaves wait inside.';
    if (!f.tea) return 'Brew memory tea in the Enchanted Teapot. Tea leaves wait in the counter drawer.';
    if (state.fireflies.length < 3) return 'Find three small lights: on the left shelf, behind the window curtain, and beside the moon.';
    if (!f.jarLit) return 'Let your three fireflies light the jar. They remember summer even in December.';
    return 'Give Morgana the memory tea and the firefly lantern. Warmth and light bring her back.';
  }
  return 'Every lost spell is gathered and all the names are safe. Return to the open grimoire to close this night together.';
}

export const RIDDLE = 'I have cities without houses, rivers without water, and stars that never move. What am I?';

export const LORE = {
  candles: 'The candles float like patient little suns. One bows when you pass. Wax drips upward.',
  door: 'The staircase leads to books that have not been written yet. The brass plate says: “Tomorrow. Kindly knock yesterday.”',
  window: 'Beyond the glass: cobblestones, warm windows, and a quill sign swaying in the fog. Moonlight pools on the sill.',
  books: 'The books orbit a missing sentence. A loose spell flutters into your hand: Mending the Unsaid.',
  notice: '“LOST: one small spell, answers to Hush.” Below it: “No refunds on prophecies already fulfilled.”',
  keys: 'A brass drawer key hangs beside a paper key. The paper unfolds into the spell A Door for Rain.',
};
