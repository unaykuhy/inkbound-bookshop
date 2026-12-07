import { paintScene, paintDetail } from './paint.js';
import { HOTSPOTS, FIREFLIES } from './hotspots.js';
import { goals, shopTime } from './world.js';

const symbols = { 'Silver Bookmark':'♜', 'Empty Ink Bottle':'♧', 'Moonlit Ink Bottle':'☾', 'Silver Quill':'⌁', 'True Ink':'✦', 'Milk':'♧', 'Tea':'♨', 'Fireflies':'✧' };
const endings = {
  GOOD: ['A name, kept safe', 'The first page opens. Emrys Thornwhisper. Your name holds fast in the new ink. Somewhere in the shop, other names are still waiting to be remembered.'],
  TRUE: ['No name left behind', 'Emrys Thornwhisper. Balthazar Purrlock. Morgana Inkwell. Three names spoken into the light. Outside, the street remembers the bookshop; inside, the bookshop finally remembers itself.'],
  BAD: ['The unwritten apprentice', 'Midnight arrives. The clasp closes like a mouth. Morgana looks at you with the terrible kindness reserved for a stranger. Tomorrow, the shelves may whisper a way back.'],
};
function escapeText(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function button(id, label, cls = '') {
  return `<button class="choice ${cls}" data-action="${escapeText(id)}">${escapeText(label)}</button>`;
}

export function createRenderer(canvas, ui, seed) {
  const context = canvas.getContext('2d', { alpha: false });
  let previous = '';
  function hud(state, options) {
    const quest = goals(state);
    const clock = shopTime(state);
    const line = state.dialogue || { speaker:'Morgana Inkwell',text:"That book bites. Don't open it without the true ink." };
    const items = state.inventory.filter((name)=>!name.startsWith('Lost Spell:'));
    if(state.spells.length) items.push(`Lost Spells (${state.spells.length}/3)`);
    const inventory = items.map((name) => `<button class="item${state.selected === name ? ' selected' : ''}" data-item="${escapeText(name)}" aria-label="Examine ${escapeText(name)}"><span class="item-icon">${symbols[name] || (name.includes('Spell') ? '✧' : '◈')}</span><span>${escapeText(name)}</span></button>`).join('');
    return `<header class="topbar"><div class="brand">The Inkbound Bookshop</div><div class="edition">A MYSTERY OF FORGOTTEN NAMES</div><div class="top-spacer"></div><span class="time">◷ ${clock.label} · MIDNIGHT WAITS</span><button class="tool" data-command="journal">JOURNAL [J]</button><button class="tool" data-command="hints">HOTSPOTS [H]</button><button class="tool" data-command="mute">${options.muted ? 'SOUND OFF' : 'SOUND ON'} [M]</button></header>
    <section class="quest" aria-label="Quest Log"><h2>QUEST LOG</h2>${quest.map((q,i)=>`<p class="${i===0?'main-goal ':''}${q.done?'done':''}"><span class="goal-mark">${q.done?'✓':'◇'}</span>${escapeText(q.label)}</p>`).join('')}</section>
    <section class="dialogue" aria-label="Dialogue"><div class="speaker">${escapeText(line.speaker)}</div><p class="line${line.text.length>110?' long':''}">${escapeText(line.text)}</p><p class="subline">${state.view ? 'DETAIL VIEW · ESC TO RETURN TO THE SHOP' : 'CLICK TO INVESTIGATE · BALTHAZAR ALWAYS HAS A HINT'}</p></section>
    <section class="inventory" aria-label="Inventory"><span class="inventory-title">INVENTORY</span>${inventory}<span class="inventory-note">${state.inventory.length <= 5 ? 'Objects remember their purpose.' : ''}</span></section>`;
  }
  function hotspots(state, reveal) {
    if (state.view || state.mode !== 'play') return '';
    const landmarks = ['grimoire','portrait','cauldron','shelf','window'];
    return `<div class="${reveal ? 'reveal' : ''}">${HOTSPOTS.map((h)=>`<button class="hotspot${landmarks.includes(h.id) ? ' landmark' : ''}" data-hotspot="${h.id}" aria-label="${escapeText(h.name)}" style="left:${h.x-h.w/2}px;top:${h.y-h.h/2}px;width:${h.w}px;height:${h.h}px"><span class="hotspot-label">${escapeText(h.name)}</span></button>`).join('')}${FIREFLIES.filter((f)=>!state.fireflies.includes(f.id)).map((f)=>`<button class="firefly-hit" data-hotspot="${f.id}" aria-label="Catch firefly ${f.id}" style="left:${f.x-13}px;top:${f.y-13}px"><span>Catch firefly</span></button>`).join('')}</div><div class="footer-help">20 OBJECTS · 3 LOST SPELLS · ONE LAST MINUTE</div>`;
  }
  function panel(state) {
    if (!state.panel) return '';
    const p = state.panel;
    return `<section class="panel" aria-label="${escapeText(p.title)}"><button class="close" data-command="close" aria-label="Close detail">×</button><div class="eyebrow">${state.view ? 'A CLOSER LOOK' : 'INVESTIGATE'}</div><h2>${escapeText(p.title)}</h2><p>${escapeText(p.text || '')}</p>${p.input ? '<input class="name-input" id="true-name" aria-label="Your true name" placeholder="Write your full name" autocomplete="off" maxlength="60">' : ''}<div class="choices">${(p.choices || []).map((c,i)=>button(c.id,c.label,i===0?'primary':'')).join('')}</div></section>`;
  }
  function title() {
    return `<section class="title-screen"><div class="kicker">A POINT & CLICK TALE · ONE ROOM, MANY SECRETS</div><h1>The Inkbound<br>Bookshop</h1><p class="intro">Every midnight, this shop forgets one name.<br>Tonight, it will be yours.</p>${button('start','CROSS THE THRESHOLD','primary')}<p class="controls">Click objects. Follow the whispers. Keep a name.<br>Keyboard: Tab / Enter · H hotspots · J journal · M sound<br>No countdown. Midnight arrives only when you choose.</p></section>`;
  }
  function ending(state) {
    const [heading,body]=endings[state.ending] || endings.GOOD;
    return `<section class="ending-card"><div class="kicker">${state.ending === 'TRUE' ? 'THE TRUE ENDING' : state.ending === 'GOOD' ? 'THE GOOD ENDING' : 'THE MIDNIGHT ENDING'}</div><h1>${heading}</h1><p>${body}</p><div class="seal">${state.ending === 'TRUE' ? '✧ THE KEEPER · THE MEMORY · THE THREE SPELLS' : state.ending === 'GOOD' ? '✧ EMRYS THORNWHISPER IS WRITTEN IN TRUE INK' : '◷ SOME STORIES ASK TO BE TRIED AGAIN'}</div>${state.ending==='GOOD'?button('continue','Return to the shop · help the others'):''}${button('restart','Begin a new night')}</section>`;
  }
  function draw(state, time, options) {
    context.setTransform(1,0,0,1,0,0);
    if (state.view && state.mode !== 'title') paintDetail(context,state,state.view,time,seed);
    else paintScene(context,state,time,seed);
    const signature = JSON.stringify([state.revision,state.mode,state.ending,state.panel,state.view,state.dialogue,state.inventory,state.flags,state.fireflies,state.spells,state.selected,options]);
    if(signature === previous) return;
    previous = signature;
    ui.innerHTML = state.mode === 'title' ? title() : hud(state,options) + hotspots(state,options.reveal) + (state.mode === 'end' ? ending(state) : panel(state)) + (state.view && state.mode==='play' ? `<span class="detail-tag">${escapeText(state.view)} · detail</span><button class="tool detail-back" data-command="close">← RETURN TO SHOP [ESC]</button>` : '');
  }
  return { draw, invalidate() { previous=''; } };
}
