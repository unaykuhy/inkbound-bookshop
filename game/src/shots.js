import { startGame, say } from './world.js';
import { inspectHotspot } from './hotspots.js';
import { chooseAction } from './puzzles.js';

// These scenes are reached through the same actions the live interface uses.
export function stageShot(name,state) {
  startGame(state);
  if(name==='hero') return;
  const look=(id)=>inspectHotspot(state,id);
  const act=(id)=>chooseAction(state,id);
  look('morgana');
  look('window'); act('fill-moon');
  look('shelf'); act('take-quill');
  look('bottles'); act('ink-oak');
  look('chart'); look('portrait'); act('answer-map');
  look('clock'); act('clock-1159');
  look('cauldron'); act('brew-moon'); act('brew-ink');
  if(name==='cauldron') {
    say(state,'Emrys Thornwhisper','Moonlight first. Oak-gall second. Now the silver quill will bind them into True Ink.');
    return;
  }
  act('brew-quill');
  if(name==='ending') {
    look('keys'); look('drawer'); act('open-drawer');
    look('saucer'); act('pour-milk'); look('music'); act('play-music');
    look('orb'); look('portrait'); act('say-cat-name');
    look('books'); look('notice');
    look('teapot'); act('brew-tea');
    look('shelf-firefly'); look('curtain-firefly'); look('window-firefly');
    look('jar'); act('light-jar'); look('morgana'); act('give-memories');
  }
  look('grimoire'); act('write-name');
  if(name==='ending') act('finish-night');
  state.revision++;
}
