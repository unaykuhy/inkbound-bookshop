import { createWorld, startGame, say } from './world.js';
import { inspectHotspot } from './hotspots.js';
import { chooseAction } from './puzzles.js';
import { createRenderer } from './render.js';
import { bindInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const parameters = new URLSearchParams(location.search);
const seed = Number.parseInt(parameters.get('seed') || '1',10) || 1;
const shot = parameters.get('shot');
const state = createWorld();
const audio = createAudio();
const renderer = createRenderer(document.getElementById('scene'),document.getElementById('interface'),seed);
const options = { reveal:false, muted:false };
const announcement = document.getElementById('announcement');
let lastAnnouncement = '';
let frameTime = 0;
let lastTime = performance.now();
let lastTick = 0;

function reset() {
  Object.assign(state,createWorld());
  startGame(state);
  renderer.invalidate();
}
function dispatch(kind,id,value) {
  audio.unlock();
  let sound = 'page';
  if(kind==='action' && id==='start') { if(state.mode==='title') startGame(state); }
  else if(kind==='action' && id==='restart') reset();
  else if(kind==='hotspot' && state.mode==='play') sound=inspectHotspot(state,id);
  else if(kind==='item' && state.mode==='play') {
    state.selected = state.selected === id ? null : id;
    say(state,'Emrys Thornwhisper',`I have ${id.toLowerCase()}. Its place in this story will become clear when I investigate the right object.`);
  } else if(kind==='action') sound=chooseAction(state,id,value);
  audio.play(state.mode==='end'?'end':sound);
}
function command(id) {
  audio.unlock();
  if(id==='mute') options.muted=audio.toggle();
  if(id==='hints') options.reveal=!options.reveal;
  if(id==='close') { state.panel=null; state.view=null; }
  if(id==='journal' && state.mode==='play') {
    state.view=null;
    state.panel={title:'The apprentice’s notes',text:'Moonlight first. Oak gall next. Silver last. A map keeps its stars still; the last star falls at 11:59. Side mysteries can be solved in any order.',choices:[{id:'close',label:'Keep investigating'}]};
  }
  state.revision++;
}
bindInput(document.getElementById('interface'),dispatch,command);
function resize() {
  const fit = Math.min(innerWidth/1280,innerHeight/720);
  document.getElementById('bookshop').style.transform=`translate(-50%,-50%) scale(${fit})`;
}
addEventListener('resize',resize);
resize();

function paint(time) {
  renderer.draw(state,time,options);
  const message=state.dialogue?.text || '';
  if(message!==lastAnnouncement) { announcement.textContent=message; lastAnnouncement=message; }
}
function loop(now) {
  const delta=Math.min((now-lastTime)/1000,0.05);
  lastTime=now;
  if(!document.hidden) frameTime+=delta;
  if(state.mode==='play' && !document.hidden) {
    state.elapsed+=delta;
    if(Math.floor(frameTime/4)>lastTick) { lastTick=Math.floor(frameTime/4); audio.play('tick'); }
  }
  paint(frameTime);
  requestAnimationFrame(loop);
}
if(shot) {
  stageShot(shot,state);
  requestAnimationFrame(()=>{ paint(7.25); requestAnimationFrame(()=>{ paint(7.25); window.__shotReady=true; }); });
} else requestAnimationFrame(loop);

// Read-only state access supports repeatable browser playtests without alternate game rules.
window.inkbound = { state, dispatch, command, seed };
