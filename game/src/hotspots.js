import { addItem, collectSpell, say, showPanel } from './world.js';
import { FIRST_LINE, LORE, nextHint, RIDDLE } from './dialogue.js';
import { cauldronPanel, catchFirefly } from './puzzles.js';

// Anchors follow the painted props. Dimensions are usable targets, not decoration.
export const HOTSPOTS = [
  { id: 'grimoire', name: 'Locked Grimoire', x: 665, y: 395, w: 133, h: 95 },
  { id: 'cauldron', name: 'Ink Cauldron', x: 826, y: 422, w: 125, h: 97 },
  { id: 'portrait', name: 'Talking Cat Portrait', x: 1170, y: 220, w: 126, h: 147 },
  { id: 'shelf', name: 'Whispering Shelf', x: 80, y: 220, w: 135, h: 212 },
  { id: 'clock', name: 'Midnight Clock', x: 1070, y: 360, w: 86, h: 116 },
  { id: 'window', name: 'Moon Window', x: 1000, y: 205, w: 180, h: 200 },
  { id: 'morgana', name: 'Morgana at the Counter', x: 530, y: 295, w: 118, h: 163 },
  { id: 'candles', name: 'Floating Candles', x: 660, y: 180, w: 130, h: 93 },
  { id: 'orb', name: 'Crystal Orb', x: 455, y: 389, w: 67, h: 68 },
  { id: 'drawer', name: 'Locked Counter Drawer', x: 511, y: 476, w: 115, h: 55 },
  { id: 'teapot', name: 'Enchanted Teapot', x: 405, y: 438, w: 69, h: 65 },
  { id: 'jar', name: 'Jar of Fireflies', x: 908, y: 421, w: 53, h: 78 },
  { id: 'chart', name: 'Star Chart', x: 290, y: 145, w: 131, h: 127 },
  { id: 'keys', name: 'Key Rack', x: 345, y: 357, w: 56, h: 68 },
  { id: 'books', name: 'Levitating Books Stack', x: 207, y: 389, w: 105, h: 113 },
  { id: 'music', name: 'Music Box', x: 725, y: 455, w: 70, h: 54 },
  { id: 'saucer', name: "Cat's Milk Saucer", x: 1161, y: 504, w: 104, h: 35 },
  { id: 'notice', name: 'Notice Board', x: 294, y: 292, w: 89, h: 90 },
  { id: 'door', name: 'Forbidden Staircase Door', x: 49, y: 390, w: 82, h: 156 },
  { id: 'bottles', name: 'Ink Bottles Shelf', x: 1207, y: 396, w: 119, h: 112 },
];

export const FIREFLIES = [
  { id: 'shelf-firefly', name: 'A glimmer on the shelf', x: 135, y: 180, w: 22, h: 22 },
  { id: 'curtain-firefly', name: 'A glimmer behind the curtain', x: 932, y: 270, w: 22, h: 22 },
  { id: 'window-firefly', name: 'A glimmer near the window', x: 1045, y: 185, w: 22, h: 22 },
];

const c = (id, label) => ({ id, label });

export function inspectHotspot(state, id) {
  state.effect = null;
  if (FIREFLIES.some((fly) => fly.id === id)) {
    catchFirefly(state, id);
    return 'spark';
  }
  const spot = HOTSPOTS.find((entry) => entry.id === id);
  if (!spot) { say(state, 'Emrys Thornwhisper', 'A quieter corner. The useful objects answer when I point at them.'); return 'whisper'; }
  if (!state.visited.includes(id)) state.visited.push(id);
  state.panel = null; state.view = null; state.selected = id;
  const f = state.flags;
  switch (id) {
    case 'morgana': {
      const first = !f.spoke;
      f.spoke = true;
      say(state, 'Morgana Inkwell', first ? FIRST_LINE : f.memory ? 'I remember your first day, Emrys. You were afraid to crease a page. You have become rather braver.' : f.trueInk ? 'Your name is Emrys Thornwhisper. Write it.' : 'Every midnight the shop forgets one name. Yours is hidden on the grimoire’s first page.');
      showPanel(state, 'Morgana Inkwell', 'The shopkeeper keeps one hand on the counter, as though holding the whole room together.', [c('ask-name', 'Ask about my name'), c('give-memories', 'Give memory tea & firefly light'), c('give-tea', 'Give the memory tea'), c('give-lantern', 'Give the firefly lantern')]);
      break;
    }
    case 'grimoire':
      say(state, 'Emrys Thornwhisper', f.opened ? 'The first page says Emrys Thornwhisper. My name, in my own hand.' : f.trueInk ? 'The clasp softens at the scent of True Ink. The Silver Bookmark waits for my full name.' : 'A green-gold light leaks through the clasp. The book bares a little row of paper teeth.');
      showPanel(state, f.opened ? 'The Remembering Grimoire' : 'The Locked Grimoire', f.opened ? 'The first page remembers your name. You may finish the night, or return to help the others.' : 'Write your true name on the Silver Bookmark. True Ink makes a promise the shop cannot forget.', f.opened ? [c('finish-night', 'Read the first page · finish the night'), c('close', 'Help the others first')] : [c('write-name', 'Write Emrys Thornwhisper'), c('write-wrong', 'Try a borrowed name')], 'grimoire');
      break;
    case 'cauldron':
      cauldronPanel(state);
      say(state, 'Emrys Thornwhisper', f.trueInk ? 'True Ink glows like a name remembered just in time.' : 'Three ingredients, one order. Moonlight, oak-gall, then a silver stirring feather.');
      break;
    case 'portrait':
      say(state, 'Balthazar Purrlock', nextHint(state));
      showPanel(state, f.freed ? 'The Keeper Beside the Frame' : 'The Keeper in the Portrait', f.riddle ? '“Milk, music, and my true name. Three kindnesses will open this painted prison.”' : RIDDLE, [c('ask-hint', 'Ask for the next hint'), ...(!f.riddle ? [c('answer-map', 'A map'), c('answer-book', 'A book'), c('answer-dream', 'A dream')] : []), c('say-cat-name', 'Say Balthazar Purrlock'), c('say-wrong-name', 'Try “Sir Whiskers”')]);
      break;
    case 'shelf':
      say(state, 'Whispering Shelf', f.quill ? 'We remember every reader. Moonlight before ink; silver after both.' : 'Between two sighing atlases: a silver quill. “Take the feather,” the books whisper. “No iron in true ink.”');
      showPanel(state, 'The Whispering Shelf', 'A bright silver feather rests between burgundy spines.', [c('take-quill', f.quill ? 'Listen to the silver quill' : 'Take the Silver Quill')]);
      break;
    case 'clock':
      say(state, 'Midnight Clock', f.clock ? 'The hands hold at 11:59. One last star, refusing to fall.' : 'The shop ticks toward midnight. Its hands can hold a star if you know the minute.');
      showPanel(state, 'The Midnight Clock', 'Set the hands using the Star Chart. Waiting until midnight is a deliberate choice.', [c('clock-1158', 'Set 11:58'), c('clock-1159', 'Set 11:59'), c('clock-1200', 'Set 12:00'), c('wait-midnight', 'Wait until midnight…')], 'clock');
      break;
    case 'window':
      say(state, 'Emrys Thornwhisper', LORE.window);
      showPanel(state, 'The Moon Window', 'The bottle’s empty glass catches a silver reflection. Outside is only the street; your mystery is here.', [c('fill-moon', f.moonlit ? 'Listen to the bottled moonlight' : 'Fill Empty Ink Bottle with moonlight')]);
      break;
    case 'candles': say(state, 'Emrys Thornwhisper', LORE.candles); break;
    case 'orb':
      f.catName = true;
      say(state, 'Crystal Orb', 'The previous keeper’s true name: Balthazar Purrlock. He loved milk, closing-time waltzes, and rain on the windows.');
      showPanel(state, 'A Name in the Glass', 'BALTHAZAR PURRLOCK · The keeper before Morgana. A name forgotten by the shop, preserved by crystal.', [c('close', 'Remember his name')]);
      break;
    case 'drawer':
      say(state, 'Emrys Thornwhisper', f.drawer ? 'Milk and memory tea leaves. Morgana keeps small kindnesses under lock and key.' : 'The drawer is locked. The little brass key on the key rack looks promising.');
      showPanel(state, 'The Counter Drawer', 'A brass lock shaped like a sleepy moth. No teeth, for a change.', [c('open-drawer', f.drawer ? 'Check the drawer again' : 'Unlock with the brass key')]);
      break;
    case 'teapot':
      say(state, 'Enchanted Teapot', 'Tea is a door into yesterday. Tea leaves, hot water, patience. I supply the last two.');
      showPanel(state, 'The Enchanted Teapot', 'Memory tea brings warmth. Firefly light will show Morgana what the warmth belongs to.', [c('brew-tea', f.tea ? 'Brew another warm cup' : 'Brew memory tea')]);
      break;
    case 'jar':
      say(state, 'Emrys Thornwhisper', f.jarLit ? 'The jar hums with three small summers.' : 'The jar needs three fireflies: a shelf, a curtain, and the moonlit window each hide a tiny light.');
      showPanel(state, 'The Jar of Fireflies', `${state.fireflies.length}/3 tiny lights caught. Look for gold glimmers on the left shelf, behind the curtain, and near the moon.`, [c('light-jar', 'Light the jar with three fireflies')]);
      break;
    case 'chart':
      f.chart = true;
      say(state, 'Emrys Thornwhisper', '“The last star falls at one minute to midnight.” THORNWHISPER runs across the map. Cities, rivers, stars… a map!');
      showPanel(state, 'The Star Chart', 'THE LAST STAR FALLS AT ONE MINUTE TO MIDNIGHT. Across the map, in silver: THORNWHISPER. Its cities, rivers, and fixed stars answer the portrait’s riddle.', [c('close', 'Remember: a map · 11:59 · Thornwhisper')]);
      break;
    case 'keys': {
      f.drawerKey = true; addItem(state, 'Brass Drawer Key');
      const found = collectSpell(state, 'A Door for Rain');
      say(state, 'Emrys Thornwhisper', found ? LORE.keys : 'The brass key is mine. The paper key’s spell, A Door for Rain, is safely in my pocket.');
      break;
    }
    case 'books': {
      const found = collectSpell(state, 'Mending the Unsaid');
      say(state, 'Emrys Thornwhisper', found ? LORE.books : 'The books have settled into a gentle orbit. Mending the Unsaid is safely collected.');
      break;
    }
    case 'music':
      say(state, 'Emrys Thornwhisper', 'A tiny brass dancer turns above a cylinder of silver teeth. The portrait cat pricks up his ears.');
      showPanel(state, 'The Music Box', 'Its closing-time waltz once guided the old keeper home.', [c('play-music', 'Play the closing-time waltz')]);
      break;
    case 'saucer':
      say(state, 'Balthazar Purrlock', f.milk ? 'A saucer of milk. The finest still life in the shop.' : 'I have been painted for thirty winters. Would a little milk be too much to ask?');
      showPanel(state, "The Cat’s Milk Saucer", 'The counter drawer keeps a small bottle of milk.', [c('pour-milk', f.milk ? 'Offer a little more milk' : 'Pour milk into the saucer')]);
      break;
    case 'notice': {
      const found = collectSpell(state, 'Hush');
      say(state, 'Emrys Thornwhisper', found ? LORE.notice : 'Hush is safely collected. The notice now says: “FOUND. Please use indoors.”');
      break;
    }
    case 'door': say(state, 'Emrys Thornwhisper', LORE.door); break;
    case 'bottles':
      say(state, 'Emrys Thornwhisper', 'Red: vanishing ink. Violet: flattering ink. Oak-gall: ink for promises and true names.');
      showPanel(state, 'The Ink Bottles Shelf', 'Only an ink that binds a promise can carry a true name.', [c('ink-red', 'Try red vanishing ink'), c('ink-violet', 'Try violet flattering ink'), c('ink-oak', 'Take oak-gall ink')]);
      break;
  }
  return id === 'clock' ? 'tick' : 'whisper';
}
