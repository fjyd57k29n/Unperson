'use strict';

const app = document.querySelector('#app');
const menuButton = document.querySelector('#menu');
const legacySaveKey = 'unperson-prototype-v1';
const slots = [1,2,3];
const volatileSlots = new Map();
let activeSlot = null;
let consoleReturn = 'title';
let recordMode = 'load';
let replacementSlot = null;
let storageUnavailable = false;
const keyMoves = {arrowup:[0,-1], w:[0,-1], arrowdown:[0,1], s:[0,1],
  arrowleft:[-1,0], a:[-1,0], arrowright:[1,0], d:[1,0]};
const heldKeys = new Set();
let state = null;
let screen = 'title';
let frame = 0;
let focusAfterRender = false;
let paperDrag = null;

const fresh = () => ({
  version:3, day:0, step:0, phase:'story', response:null, freedom:60, freedomMax:60,
  happiness:68, happinessFloor:0, tokens:0, suspicion:0, cracks:0, retained:[],
  memories:[], jules:false, purged:[], suppressed:null, fortified:[], search:false,
  dream:null, outcome:null, assist:false, paperLayout:null,
  trust:0, closeness:false, betrayed:false, bond:null, confronted:false, delayedRaid:false,
  rebellion:0, inBed:false, earnedTonight:false, julesTrust:false,
  seed:Math.floor(Math.random() * 0xffffffff),
  strain:{}, afterStrain:null, strainKind:null, room:null, feedback:[]
});
const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
const escapeText = value => String(value).replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button = (label, action, secondary = false) =>
  '<button class="btn' + (secondary ? ' secondary' : '') + '" data-action="' + action + '">' + escapeText(label) + '</button>';
const actions = (...buttons) => '<div class="actions">' + buttons.join('') + '</div>';

function slotKey(slot) {
  return legacySaveKey + '-slot-' + slot;
}

function readSave(slot) {
  if (!slots.includes(slot)) return null;
  try {
    let raw = volatileSlots.get(slot);
    if (raw === undefined) {
      try {
        raw = localStorage.getItem(slotKey(slot));
        if (raw === null && slot === 1) raw = localStorage.getItem(legacySaveKey);
      } catch {
        storageUnavailable = true;
        return null;
      }
    }
    const record = JSON.parse(raw);
    if (![1,2,3].includes(record?.version) || !story[record.day]) return null;
    const defaults = {...fresh(),seed:191984,trust:record.julesTrust ? 2 : record.jules ? 1 : 0};
    const loaded = {...defaults,...record,version:3,inBed:record.inBed ?? (record.phase === 'night')};
    if (record.version === 1 && record.pendingPaper?.id === 'correct' && record.pendingPaper.stage === 1) {
      loaded.paperLayout = {assignments:{'Revised report':'tube'},selected:'Original report'};
    }
    if (record.version < 3 && record.phase === 'end' && [3,5].includes(record.day)) {
      Object.assign(loaded,{day:record.day+1,step:0,phase:'story',response:null,dream:null,inBed:false,rebellion:0});
    }
    if (loaded.room?.step === 'ground') { loaded.room.step = 'verdict'; loaded.room.waited = 0; }
    return loaded;
  } catch {
    return null;
  }
}

function save() {
  if (!state || !slots.includes(activeSlot)) return;
  const data = JSON.stringify(state);
  try {
    localStorage.setItem(slotKey(activeSlot),data);
    volatileSlots.delete(activeSlot);
  } catch {
    volatileSlots.set(activeSlot,data);
    storageUnavailable = true;
  }
}

function navigate(destination) {
  screen = destination;
  focusAfterRender = true;
  render();
}

function commit() {
  save();
  focusAfterRender = true;
  render();
}

function stats() {
  const nightTokens = state.inBed && ['night','dream','dreamDone'].includes(state.phase)
    ? '<span>◆ ' + state.tokens + ' ' + (state.tokens === 1 ? 'memory token' : 'memory tokens') + '</span>'
    : '';
  const dayLabel = 'DAY ' + String(state.day).padStart(2,'0') + (state.day === 0 ? ' · TUTORIAL' : '');
  return '<div class="stats"><strong>' + dayLabel + '</strong>' + nightTokens + '</div>';
}

function sceneHeading(part, situation) {
  return '<h2 tabindex="-1">' + escapeText(part) + '</h2><p class="scene-subtitle">' +
    escapeText(situation) + '</p>';
}

function sceneHeader(part, situation, image) {
  const dreaming = ['dream','dreamDone'].includes(state.phase);
  const darken = dreaming ? 0 :
    Math.min(.46,Math.max(0,state.day - 2) * .046 + (state.day >= 3 ? state.freedom / 620 : 0));
  return '<section class="stage scene" data-motion="' + image + '" style="--story-darkness:' + darken.toFixed(2) +
    '"><div class="art" style="background-image:url(' + sceneArt[image] +
    ')"></div><div class="shade"></div><div class="scene-head">' + sceneHeading(part,situation) + '</div></section>';
}

function inventory() {
  const items = [...state.retained,...state.memories];
  return '<details class="personal-file"><summary>Personal file</summary>' +
    (items.length ? '<ul>' + items.map(item => '<li>' + escapeText(item) + '</li>').join('') + '</ul>' :
      '<p>No retained items or memories.</p>') + '</details>';
}

function dreamStatus(note,progress) {
  return '<div class="dream-status"><span class="control-note">' + escapeText(progress) +
    '</span><p class="dream-note" role="status">' + escapeText(note) + '</p><p class="control-note">A wrong puzzle answer ends tonight’s dream.</p></div>';
}

function surveillanceCue(image) {
  if (state.day === 0 || state.suspicion <= tuning.watchedAbove || !['story','consequence','night'].includes(state.phase)) return '';
  const details = {
    hate:'The telescreen lingers on your row after the broadcast ends.',
    pledge:'You catch the same uniformed figure watching from the back of the room.',
    office2:'The supervisor’s chair is empty again. A fresh chair has been placed behind yours.',
    stairs:'Footsteps stop on the floor above you whenever you stop.',
    street:'The same coat appears in two different shop windows behind you.',
    night:'A thin strip of light under the door goes dark. Someone is standing on the other side.',
    contact:'The shop window holds the reflection of someone who never comes inside.',
    press:'Above the press, the floorboards creak. Everyone stops working at once.',
    canteen:'The person by the door hasn’t touched their tea. They watch who leaves.',
    courtyard:'Someone has stepped on the fresh chalk mark by the gate.'
  };
  return '<p class="surveillance"><span aria-hidden="true">◈</span> ' +
    escapeText(details[image] ?? details.street) + '</p>';
}

function scene(part, situation, image, line, controls) {
  return stats() + sceneHeader(part,situation,image) + '<section class="panel"><p class="line">' +
    escapeText(line) + '</p>' + surveillanceCue(image) + controls + '</section>';
}

function title() {
  const hasRecord = slots.some(slot => readSave(slot));
  return '<section class="stage title" data-motion="title"><div class="art" style="background-image:url(' + sceneArt.title +
    ')"></div><div class="shade"></div><div class="eyebrow">Oceania · Rehabilitation division</div>' +
    '<h1 tabindex="-1">UNPERSON</h1><p class="intro">Ministry of Truth administrator console. Outer Party readmission screening.</p>' +
    actions(button('Begin a new record','start'),hasRecord ? button('Continue a record','records',true) : '') + '</section>';
}

function openConsole(destination) {
  if (!['intake','records','replace'].includes(screen)) {
    consoleReturn = screen;
    if (screen === 'game' || screen === 'menu') save();
  }
  replacementSlot = null;
  recordMode = destination === 'intake' ? 'new' : 'load';
  navigate(destination);
}

function renderIntake() {
  app.innerHTML = '<section class="panel console"><div class="eyebrow">Form R-101 · Administrator copy</div>' +
    '<h2 tabindex="-1">Readmission screening</h2>' +
    '<div class="content-notice"><strong>Before you play</strong><p>Unperson is a fictional dystopian game about surveillance, detention, coercive interrogation, and the suppression of dissent. The Ministry’s instructions below are part of the fiction.</p></div>' +
    '<div class="ministry-order"><div class="eyebrow">Ministry directive · Internal use only</div>' +
    '<p>The following training simulation is for the suppression of dissent among Outer Party members. Administer it to detainees under review for readmission to society.</p>' +
    '<p>Observe whether the subject adopts Newspeak, accepts corrections to their own account, and follows orders without further instruction. Recommend readmission only when the subject can be relied on to obey without supervision.</p>' +
    '<p class="directive-stamp">Subject to review by the rehabilitation officer</p></div>' +
    actions(button('Choose a save slot','new-slots'),button('Back','console-return',true)) + '</section>';
}

function slotSummary(record) {
  if (!record) return 'Empty';
  if (['end','credits'].includes(record.phase)) return 'Screening complete · Day ' + String(record.day).padStart(2,'0');
  if (record.phase === 'room') return 'Day 10 · Final interview';
  if (record.day === 0) return 'Day 00 · Training';
  const phases = {story:'Day in progress',consequence:'Walking home',night:record.inBed ? 'In bed' : 'Home',dream:'Dream in progress',
    dreamDone:'Memory recovered',dreamLost:'Memory lost',strain:'Screening in progress',confrontation:'Interview in progress'};
  return 'Day ' + String(record.day).padStart(2,'0') + ' · ' + (phases[record.phase] ?? 'In progress');
}

function recordButton(label,action,slot) {
  return '<button class="btn" data-action="' + action + '" data-id="' + slot + '">' + escapeText(label) + '</button>';
}

function storageNotice() {
  return storageUnavailable
    ? '<p class="storage-note" role="status">This browser can’t keep records on disk. Your progress lasts while this tab stays open.</p>'
    : '<p class="storage-note">Records are saved on this browser.</p>';
}

function renderRecords() {
  const isNew = recordMode === 'new';
  const rows = slots.map(slot => {
    const record = readSave(slot);
    const slotName = 'Record ' + String(slot).padStart(2,'0');
    const verb = isNew ? (record ? 'Replace' : 'Start') : 'Continue';
    const control = isNew || record
      ? recordButton(verb + ' ' + slotName,isNew ? 'new-slot' : 'load-slot',slot)
      : '<span class="record-empty">Available</span>';
    return '<li class="record-row"><div><strong>' + slotName + '</strong><p>' +
      escapeText(slotSummary(record)) + '</p></div>' + control + '</li>';
  }).join('');
  app.innerHTML = '<section class="panel console"><div class="eyebrow">Ministry of Truth · Records desk</div>' +
    '<h2 tabindex="-1">' + (isNew ? 'File a new record' : 'Open a record') + '</h2>' +
    '<ol class="record-list">' + rows + '</ol>' + storageNotice() +
    actions(isNew ? '' : button('Begin a new record','start'),
      button('Back',isNew ? 'intake-back' : 'console-return',true)) + '</section>';
}

function renderReplacement() {
  const slot = replacementSlot;
  app.innerHTML = '<section class="panel console"><div class="eyebrow">Records desk · Replacement authorization</div>' +
    '<h2 tabindex="-1">Replace Record ' + String(slot).padStart(2,'0') + '?</h2>' +
    '<p class="line">This will erase the screening in this slot. ' + escapeText(slotSummary(readSave(slot))) +
    '.</p><div class="actions">' + recordButton('Replace this record','confirm-slot',slot) +
    button('Keep this record','cancel-slot',true) + '</div></section>';
}

function selectSlot(slot) {
  if (screen !== 'records' || recordMode !== 'new' || !slots.includes(slot)) return;
  if (readSave(slot)) {
    replacementSlot = slot;
    navigate('replace');
  } else start(slot);
}

function loadSlot(slot) {
  if (screen !== 'records' || recordMode !== 'load') return;
  const record = readSave(slot);
  if (!record) return;
  activeSlot = slot;
  state = record;
  if(state.phase==='end'&&state.creditsViewed){state.creditsViewed=false;state.endingReadMs=0;}
  navigate('game');
}

function render() {
  cancelAnimationFrame(frame);
  heldKeys.clear();
  paperDrag = null;
  menuButton.hidden = !['game','menu'].includes(screen);
  if (screen === 'title') app.innerHTML = title();
  else if (screen === 'menu') renderMenu();
  else if (screen === 'intake') renderIntake();
  else if (screen === 'records') renderRecords();
  else if (screen === 'replace') renderReplacement();
  else if (state.phase === 'dream') {
    if (state.dream.mode) renderDreamPuzzle();
    else renderDream();
  }
  else if (['story','confrontation','strain'].includes(state.phase)) renderStory();
  else if (state.phase === 'room') renderRoom();
  else if (state.phase === 'credits') renderCredits();
  else if (state.phase === 'consequence') renderConsequence();
  else if (state.phase === 'night') renderNight();
  else if (state.phase === 'dreamDone') renderDreamDone();
  else if (state.phase === 'dreamLost') renderDreamLost();
  else renderEnd();
  SceneMotion.sync();
  GameAudio.sync({screen,state,slot:activeSlot,beat:state && ['story','strain','confrontation'].includes(state.phase)?storyBeat():null,foe:state?julesIsFoe():false});
  if (focusAfterRender) {
    app.querySelector('h1,h2')?.focus({preventScroll:true});
    focusAfterRender = false;
  }
}

function renderMenu() {
  app.innerHTML = '<section class="panel compact"><div class="eyebrow">Citizen terminal</div><h2 tabindex="-1">Paused</h2>' +
    '<p class="line">Active screening · Record ' + String(activeSlot).padStart(2,'0') + '</p>' +
    storageNotice() +
    '<label class="check"><input type="checkbox" id="assist"' + (state.assist ? ' checked' : '') +
    '> Dream assist</label>' + GameAudio.controls() + SceneMotion.controls() + inventory() +
    actions(button('Resume screening','unpause'),button('Begin a new record','start',true),
      button('Switch records','records',true),button('Title screen','title',true)) + '</section>';
}

function storyBeat() {
  if (state.phase === 'strain') return strainScenes[state.strainKind];
  if (state.phase === 'confrontation') return confrontations.first;
  return story[state.day][state.step];
}

function julesIsFoe() {
  return state.betrayed || state.trust <= -2;
}

function availableCards() {
  const eligible = {
    trusted: !julesIsFoe() && state.trust >= 2,
    romance: !julesIsFoe() && state.trust >= 4 && state.closeness,
    noFoe: !julesIsFoe(),
    foe: julesIsFoe(),
    namedJules: state.jules || state.betrayed,
    organized: ['member','contact'].includes(state.network)
  };
  return (storyBeat()?.cards ?? []).filter(choice => !state.purged.includes(choice.id) &&
    state.suppressed !== choice.id && (choice.id !== 'connect' || (state.jules && !julesIsFoe())) &&
    (!choice.needsOriginal || state.retained.includes('Original Report')) &&
    (!choice.needsTrust || (state.julesTrust && !julesIsFoe())) &&
    (!choice.requires || eligible[choice.requires]));
}

function hashKey(key) {
  let hash = 2166136261;
  for (const char of String(state.seed) + ':' + key) {
    hash = Math.imul(hash ^ char.charCodeAt(0),16777619);
  }
  return (hash ^ (hash >>> 16)) >>> 0;
}

function actionFeedback() {
  if (!state.feedback.length || state.day === 0) return '';
  return '<p class="action-feedback" role="status"><span aria-hidden="true">◆</span> ' +
    escapeText(state.feedback.join(' ')) + '</p>';
}

function applyHiddenEffects(e) {
  const before = {freedom:state.freedom,happiness:state.happiness};
  state.freedom = clamp(state.freedom + (e.freedom ?? 0),0,state.freedomMax);
  state.happiness = clamp(state.happiness + (e.happiness ?? 0),state.happinessFloor,100);
  state.suspicion = clamp(state.suspicion + (e.suspicion ?? 0),0,100);
  state.feedback = [];
  if (state.freedom > before.freedom) state.feedback.push('You feel more able to make the next choice yourself.');
  else if (state.freedom < before.freedom) state.feedback.push('It feels harder to imagine choosing for yourself next time.');
  if (state.happiness > before.happiness) state.feedback.push('Some of the weight lifts.');
  else if (state.happiness < before.happiness) state.feedback.push('The moment leaves you a little heavier.');
  if (!state.feedback.length) state.feedback.push('What changed isn’t clear yet.');
  for (const key of ['freedom','happiness']) {
    if (state[key] >= tuning.strainBelow) state.strain[key] = false;
  }
}

function paperContext() {
  const choices = availableCards();
  if (!choices.length || !choices.every(choice => choice.papers)) return null;
  const names = choices[0].papers.map(paper => paper.name);
  const layout = state.paperLayout ?? {assignments:{},selected:null};
  const active = layout.selected ?? names.find(name => !layout.assignments[name]) ?? null;
  const match = choices.find(choice => choice.papers.every(paper => layout.assignments[paper.name] === paper.destination));
  return {choices,names,layout,active,match};
}

function paperControls(context) {
  const {choices,names,layout,active,match} = context;
  const paper = name => '<button class="paper-item" data-action="pick-paper" data-name="' +
    escapeText(name) + '" aria-pressed="' + (name === active) + '"><span aria-hidden="true">▤</span>' +
    escapeText(name) + '</button>';
  const desk = names.filter(name => !layout.assignments[name]).map(paper).join('');
  const bins = Object.entries(paperTargets).map(([id,label]) => {
    const preview = active && choices.find(choice =>
      choice.papers.some(doc => doc.name === active && doc.destination === id));
    const contents = names.filter(name => layout.assignments[name] === id).map(paper).join('');
    return '<div class="paper-destination" data-destination="' + id + '">' +
      '<button class="paper-target" data-action="drop-paper" data-id="' + id + '"' +
      (!preview ? ' disabled' : '') + '><svg class="paper-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + paperIcons[id] +
      '"/></svg><strong>' + label + '</strong>' + (preview && choices.length > 1 &&
      choices.filter(choice => choice.papers.some(doc => doc.name === active && doc.destination === id)).length === 1
        ? '<span class="paper-detail">' + escapeText(preview.detail) + '</span>' : '') + '</button>' + contents + '</div>';
  }).join('');
  return '<div class="paper-task"><p class="task-instruction">Drag each paper to a destination, or tap the paper and then its destination. Submit when you’re ready.</p>' +
    '<div class="paper-desk">' + (desk || '<span class="control-note">Desk clear</span>') + '</div>' +
    '<div class="paper-targets">' + bins + '</div><p class="paper-message" role="status">' +
    escapeText(layout.note ?? '') + '</p>' +
    (match ? '<div class="paper-summary"><strong>' + escapeText(match.label) + '</strong><p>' +
      escapeText(match.detail) + '</p></div>' : '') +
    '<div class="actions"><button class="btn" data-action="submit-paper"' + (!match ? ' disabled' : '') +
    '>Submit</button></div></div>';
}

function farewellLine() {
  if (julesIsFoe() || state.bond === 'foe') return 'You hear Jules give an officer their new address. You recognize the care they take to speak quietly. It used to be how they spoke to you.';
  if (state.bond === 'lover') return 'Jules leaves first. For a little while you can still feel where their hand was. You look across at their window for a sign they got home.';
  if (state.bond === 'friend') return 'A cup of tea waits on the step. When you pick it up, Jules opens the door just far enough for you to see them smile.';
  return 'One window on the block is still lit. Curfew is a minute away. You catch yourself waiting for someone to cross the street.';
}

function renderStory() {
  const beat = storyBeat();
  const choices = availableCards();
  let controls = actions(button('Continue','advance'));
  if (state.response === null && choices.length) {
    const paper = paperContext();
    controls = paper ? paperControls(paper) : '<div class="cards">' + choices.map(choice =>
      '<button class="card" data-action="choose" data-id="' + choice.id + '">' +
      '<strong>' + escapeText(choice.label) + '</strong><span>' + escapeText(choice.detail) + '</span></button>').join('') + '</div>';
  }
  let line = state.response ?? beat.line;
  if (state.response === null) {
    if (beat.memoryLine) line += ' ' + (state.memories.includes(dreams.golden.name) ? beat.memoryLine : beat.wakingLine);
    if (beat.trustedLine && state.julesTrust && !julesIsFoe()) line = beat.trustedLine;
    if (beat.delayedLine && state.delayedRaid) line = beat.delayedLine;
    if (beat.hostileLine && julesIsFoe()) line = beat.hostileLine;
    if (beat.statementLine && state.sentStatement) line = beat.statementLine;
    if (beat.farewell) line = farewellLine();
    if (state.phase === 'story' && state.day === 6 && state.step === 2 && state.network === 'refused') {
      line = 'The receipt from before the conversation is still on the workbench. You can destroy it or leave yourself a way back, even after saying no.';
    }
    if (state.phase === 'story' && state.day === 7 && state.step === 0) {
      line += state.network === 'member' ? ' The woman from the repair shop leaves the decision with you.' :
        state.network === 'contact' ? ' The woman who asked for one favor says she’ll hear you out.' :
        ' You came to ask a question. No one here is willing to put you in charge of the press.';
    }
    if (state.phase === 'story' && state.day === 8 && state.step === 1 && state.printedNames) {
      line += ' They show you one of the printed sheets. The missing clerk’s name is circled.';
    }
    if (state.phase === 'story' && state.day === 9 && state.step === 0 && state.parcel) {
      line += ' They say the parcel you left got through. It made this crossing possible.';
    }
    if (state.day === 2 && beat.title === 'A slip of paper' && state.julesTrust && !julesIsFoe()) {
      line = 'There’s a slip under the stair rail, in the same pencil Jules used to point at the figures. “Keep the original somewhere dry.”';
    }
    if (state.phase === 'story' && state.day === 3 && state.step === 0) {
      if (state.purged.includes('chant')) line = 'The new Newspeak instructions have struck out “Chant Along.” Now they tell you to recite the slogan. The broadcast calls this a clarification.';
      else if (state.purged.includes('skip')) line = 'The new Newspeak instructions give you no place to skip a line. A pause is recorded as a failure to complete the pledge.';
      else line += ' The circular calls the change a Newspeak correction.';
    }
    if (state.phase === 'story' && state.day === 7 && state.step === 0 && state.languageRecord === 'plain') {
      line += ' The proof uses the word “afraid.” You recognize it from the report you refused to correct.';
    }
    if (state.day === 3 && state.step === 3 && !state.jules && !julesIsFoe()) {
      line = 'Someone passes you on the landing. You recognize Jules only after they’ve gone.';
    }
  }
  app.innerHTML = scene(beat.part,beat.title,beat.image,line,(state.response === null ? '' : actionFeedback()) + controls);
}

function choose(id, paperCompleted = false) {
  if (!['story','confrontation','strain'].includes(state.phase) || state.response !== null) return;
  const choice = availableCards().find(item => item.id === id);
  if (!choice || (choice.papers && !paperCompleted)) return;
  state.paperLayout = null;
  const e = choice.effects;
  if (state.day > 0) {
    applyHiddenEffects(e);
    state.rebellion += rebellionByCard[id] ?? 0;
  }
  state.cracks += e.cracks ?? 0;
  state.trust = clamp(state.trust + (e.trustDelta ?? 0),-4,8);
  if (e.retain && !state.retained.includes(e.retain)) state.retained.push(e.retain);
  if (e.jules) state.jules = true;
  if (e.trust) state.julesTrust = true;
  if (e.close) state.closeness = true;
  if (e.delayedRaid) state.delayedRaid = true;
  if (e.sentStatement) state.sentStatement = true;
  if (e.network) state.network = e.network;
  if (e.languageRecord) state.languageRecord = e.languageRecord;
  for (const flag of ['printedNames','parcel','savedCourier','leftRecord','heldJules']) {
    if (e[flag]) state[flag] = true;
  }
  if (e.bond) state.bond = e.bond;
  if (e.connect && !state.retained.includes('Jules')) state.retained.push('Jules');
  if (e.betray) {
    state.betrayed = true;
    state.bond = 'foe';
    state.trust = -4;
    state.retained = state.retained.filter(item => item !== 'Jules');
  }
  state.response = choice.result;
  GameAudio.effect('decision');
  if (choice.papers?.some(paper=>paper.destination==='tube')) GameAudio.effect('tube',.15,.6);
  commit();
}

function pickPaper(name) {
  if (state.phase !== 'story' || state.response !== null) return;
  const context = paperContext();
  if (!context?.names.includes(name)) return;
  state.paperLayout = {...context.layout,selected:name,note:'Selected ' + name.toLowerCase() + '. Choose a destination.'};
  commit();
  Array.from(app.querySelectorAll('.paper-item')).find(item => item.dataset.name === name)?.focus({preventScroll:true});
}

function dropPaper(target, draggedName) {
  if (state.phase !== 'story' || state.response !== null) return;
  const context = paperContext();
  if (!context) return;
  const name = draggedName ?? context.active;
  if (!name) return;
  const allowed = context.choices.some(choice => choice.papers.some(paper =>
    paper.name === name && paper.destination === target));
  if (allowed) {
    if (context.layout.assignments[name] !== target) GameAudio.effect('paper');
    state.paperLayout = {
      assignments:{...context.layout.assignments,[name]:target},
      selected:null,
      note:name + ' moved to ' + paperTargets[target].toLowerCase() + '.'
    };
  } else state.paperLayout = {...context.layout,note:'That paper can’t go there.'};
  commit();
  if (!draggedName) app.querySelector('[data-id="' + target + '"]:not(:disabled)')?.focus({preventScroll:true});
}

function finalizeConsequences() {
  state.phase = 'consequence';
  if (state.day === 2) state.purged.push(state.suspicion > tuning.watchedAbove ? 'skip' : 'chant');
  if (![3,5,7,9].includes(state.day)) return;

  const evidence = ['The Diary','Original Report','Unsigned Note','Old Clipping','Marked Program','Witness Statement','Removal List','Private Copy','Window Sketch','Contact Address','Printer’s Proof','Address List']
    .find(item => state.retained.includes(item));
  if (evidence === 'The Diary') {
    state.suspicion = clamp(state.suspicion + (state.fortified.includes(evidence) ? 1 : 2),0,100);
  }
  state.search = state.suspicion > tuning.watchedAbove;
  state.outcome = null;
  if (state.search && evidence) {
    state.retained = state.retained.filter(item => item !== evidence);
    state.suspicion = clamp(state.suspicion + 15,0,100);
    state.outcome = evidence === 'The Diary' ? 'diary' : evidence;
  } else if (state.search) state.outcome = 'search';
}

function enterStrainIfNeeded() {
  if (state.day === 0 || !['story','consequence','confrontation','room'].includes(state.phase)) return;
  const kind = ['happiness','freedom'].find(key => state[key] < tuning.strainBelow && !state.strain[key]);
  if (!kind) return;
  state.strain[kind] = true;
  state.strainKind = kind;
  state.afterStrain = state.phase;
  state.phase = 'strain';
}

function advance() {
  if (state.phase === 'story') {
    if (availableCards().length && state.response === null) return;
    state.response = null;
    state.paperLayout = null;
    state.step += 1;
    if (state.day === 10 && state.step === 2 && routineEndingEligible()) {
      finishEnding('routine');
      return;
    }
    if (state.step === story[state.day].length) {
      if (state.day === 0) {
        nextDay();
        return;
      }
      if (state.day === 10) {
        roomEntry();
        enterStrainIfNeeded();
        commit();
        return;
      }
      if (state.suspicion > tuning.watchedAbove && !state.confronted) {
        state.phase = 'confrontation';
        state.confronted = true;
      } else finalizeConsequences();
    }
    enterStrainIfNeeded();
  } else if (state.phase === 'confrontation') {
    if (state.response === null) return;
    state.response = null;
    finalizeConsequences();
    enterStrainIfNeeded();
  } else if (state.phase === 'strain') {
    if (state.response === null) return;
    state.response = null;
    state.phase = state.afterStrain;
    state.strainKind = null;
    state.afterStrain = null;
    enterStrainIfNeeded();
  } else if (state.phase === 'consequence') {
    GameAudio.effect('door');
    state.phase = 'night';
    state.inBed = false;
  }
  commit();
}

function renderConsequence() {
  let line = 'You stop at your door. For a moment you try to remember what you wanted to do when you woke up.';
  let image = 'stairs';
  if (state.day === 2) {
    line = state.suspicion > tuning.watchedAbove
      ? 'The man who stood behind you at the Ministry is waiting by the stairs. He doesn’t look up when you pass.'
      : 'The light above your door is out again.';
    line += state.purged.includes('skip')
      ? ' The evening broadcast has dropped the phrase you left unsaid.'
      : ' The evening broadcast announces that “Chant Along” will be retired from tomorrow’s instructions.';
  }
  const closingLines = {
    3:'You take the last flight of stairs. From behind another door, someone recites the corrected pledge.',
    4:state.delayedRaid
      ? 'From the landing, you see two figures waiting with a suitcase. The smallest one keeps looking back at the house.'
      : 'At your door, you think about the coat at the Ministry. There’s no one left there to ask about it.',
    5:'You make it to your door just before curfew. The light you left behind is out of sight from here.',
    6:state.network === 'member' ? 'By the time you reach your door, you know that going back to the shop would mean keeping a promise.' :
      state.network === 'contact' ? 'On the walk home you try to remember exactly how you worded your one promise.' :
      'You pass the shop without looking in. At your door, you wonder who will open the shop next.',
    7:'You reach your door before you can hear anyone read what came off the press. You’re still listening as you take out your key.',
    8:'You count the lit windows on the way home. By the time you reach your door, only yours is still dark.',
    9:state.savedCourier ? 'As you walk home, you think of the person on the other side of the gate. You won’t know where they sleep tonight.' :
      'At your door you look back, though the wall is too far away to see. You wonder what it looks like from the other side.'
  };
  line = closingLines[state.day] ?? line;
  if (state.day >= 6) image = 'street';
  app.innerHTML = scene('Walk home','At your door',image,line,actions(button('Go inside','advance')));
}

function homecoming() {
  const searchedToday = [3,5,7,9].includes(state.day) && state.search;
  if (!searchedToday) {
    return ['Your apartment','You step inside and close the door. The telescreen is still on. Your bed is where you left it.'];
  }
  if (state.outcome === 'diary') return ['An open drawer','You step inside. Your drawer is open. The clothes have been folded again. The diary is gone.'];
  if (state.outcome && state.outcome !== 'search') {
    return ['An open drawer','You step inside and find your drawer open. One thing is missing: ' + state.outcome.toLowerCase() + '.'];
  }
  return ['Signs of a search','You step inside. The chair has moved and a cupboard door is ajar. Someone has been through your flat.'];
}

function goToBed() {
  if (state.phase !== 'night' || state.inBed) return;
  state.inBed = true;
  state.earnedTonight = state.rebellion >= tuning.rebellionForToken;
  if (state.earnedTonight) state.tokens += 1;
  commit();
}

function renderNight() {
  if (!state.inBed) {
    const [situation,line] = homecoming();
    app.innerHTML = scene('Home',situation,'night',line,actions(button('Go to bed','bed')));
    return;
  }

  let line = state.earnedTonight
    ? 'You get into bed. Something you did today has stayed with you. You earned a Memory Token.'
    : 'You get into bed and listen to the room settle. You earned no new Memory Token tonight.';
  if (state.day === 1 && state.earnedTonight && state.retained.includes('Original Report')) {
    line = 'The original report is tucked inside your coat. You get into bed and turn away from the telescreen. Then you remember the warmth of sunlight on your face. You earned a Memory Token.';
  }
  const kind = dreamByDay[state.day];
  const buttons = [];
  if (state.tokens > 0 && state.dreamLostDay !== state.day && !state.memories.includes(dreams[kind].name)) {
    buttons.push(button(dreamButtons[kind] + ' · 1 token',kind));
  }
  if (state.day === 2 && state.tokens > 0 && state.retained.includes('The Diary')) {
    buttons.push(button('Fortify the Diary · 1 token','fortify',true));
  }
  buttons.push(button('Sleep without dreaming','sleep',buttons.length > 0));
  app.innerHTML = scene('Sleep','The first quiet','night',line,
    '<p class="dream-risk">A wrong answer in a dream will wake you before that memory returns. The token is spent; memories already recovered remain yours.</p>' + actions(...buttons));
}

function nextDay() {
  state.dream = null;
  state.inBed = false;
  state.earnedTonight = false;
  state.rebellion = 0;
  state.day += 1;
  state.step = 0;
  state.phase = 'story';
  state.response = null;
  state.feedback = [];
  commit();
}

function enterDream(kind) {
  if (state.phase !== 'night' || !state.inBed || state.tokens < 1 || kind !== dreamByDay[state.day] || state.dreamLostDay === state.day ||
      state.memories.includes(dreams[kind].name)) return;
  state.tokens -= 1;
  state.dream = {kind,x:50,y:59,found:[],note:'Follow the light. Find three fragments.'};
  if (kind === 'voice') {
    const first = signals.findIndex(signal => signal.motif === 'stones');
    const others = signals.map((_,i) => i).filter(i => i !== first)
      .sort((a,b) => hashKey('radio:' + a) - hashKey('radio:' + b));
    Object.assign(state.dream,{mode:'radio',slots:[first,...others.slice(0,2)],tune:'',note:'The voice is behind the static.'});
  } else if (kind === 'order') {
    const offset = 1 + hashKey('order') % 2;
    const sequence = [offset,(offset+1)%3,(offset+2)%3];
    Object.assign(state.dream,{mode:'sequence',sequence,group:state.retained.includes('Jules') ? 'jules' : 'ordinary',
      note:'Touch the memories in the order they happened.'});
  } else if (kind === 'door') {
    Object.assign(state.dream,{mode:'path',note:'The door has been left unlocked for you.'});
  } else if (kind === 'echo') {
    const sequence = [0,1,2].sort((a,b) => hashKey('light:' + a) - hashKey('light:' + b));
    Object.assign(state.dream,{mode:'echo',sequence,revealed:true,note:'You can look as long as you need.'});
  } else if (['pair','spell','arrange','route'].includes(dreams[kind].mode)) {
    Object.assign(state.dream,{mode:dreams[kind].mode,note:'Take your time.',
      sequence:[0,1,2].sort((a,b) => hashKey('bridge:' + a) - hashKey('bridge:' + b))});
  }
  state.phase = 'dream';
  commit();
}

function renderDreamPuzzle() {
  const d = state.dream;
  const info = dreams[d.kind];
  if (['pair','spell','arrange','route'].includes(d.mode)) {
    campaignPuzzle(info,d);
    return;
  }
  let controls;
  let line;
  if (d.mode === 'radio') {
    const signal = signals[d.slots[d.found.length]];
    line = 'Count the objects in the picture. Enter that number on the radio to find the voice.' +
      (state.assist ? ' You can inspect each object as text beneath the picture.' : '');
    controls = radioControls(signal,d);
  } else if (d.mode === 'sequence') {
    line = 'Start inside the room. Then go out the door. The last memory happens at the corner.';
    const phrases = morningMemories[d.group];
    controls = '<div class="cards">' + d.sequence.map(i => d.found.includes(i) ? '' :
      '<button class="card memory-card" data-action="memory-piece" data-id="' + i + '"><strong>' +
      escapeText(phrases[i]) + (state.assist ? ' · ' + (i + 1) : '') + '</strong></button>').join('') + '</div>';
  } else if (d.mode === 'path') {
    const step = doorSteps[d.found.length];
    line = step.clue;
    controls = puzzleButtons(step.answers,'door-choice',state.assist ? step.correct : -1);
  } else {
    line = d.revealed ? 'Three windows light up in this order. Remember the pattern before you answer.' :
      'Send back the same signal, one window at a time.';
    controls = d.revealed
      ? '<p class="echo-sequence">' + d.sequence.map(i => lightSignals[i]).join(' → ') + '</p>' +
        actions(button('Answer the signal','hide-signal'))
      : puzzleButtons(lightSignals,'echo-choice',state.assist ? d.sequence[d.found.length] : -1) +
        actions(button('See the pattern again','show-signal',true));
  }
  app.innerHTML = stats() + sceneHeader('Sleep',info.title,info.image ?? (d.mode === 'radio' ? 'night' : 'street')) +
    '<section class="panel dream-puzzle"><p class="line">' + escapeText(line) + '</p>' +
    dreamStatus(d.note,'MEMORIES ' + d.found.length + ' / 3') + controls + '</section>';
}

function puzzleButtons(labels,action,hint) {
  return '<div class="cards">' + labels.map((label,i) =>
    '<button class="card memory-card" data-action="' + action + '" data-id="' + i + '"><strong>' +
    escapeText(label) + (i === hint ? ' · Try this' : '') + '</strong></button>').join('') + '</div>';
}

function solveDreamPiece(action,id) {
  if (state.phase !== 'dream') return;
  const d = state.dream;
  const index = d.found.length;
  if (action === 'listen' && d.mode === 'radio') {
    const signal = signals[d.slots[index]];
    const entry = String(d.tune ?? '');
    if (!entry) d.note = 'Enter a channel before you tune.';
    else if (Number(entry) === signal.station) {
      d.found.push(index);
      d.tune = '';
      d.note = 'Through the static: “' + signal.message + '”';
    } else {failDream('The voice disappears into the static.');return;}
  } else if (action === 'memory-piece' && d.mode === 'sequence' && !d.found.includes(Number(id))) {
    if (Number(id) === index) {
      d.found.push(index);
      d.note = 'That part of the morning comes back to you.';
    } else {failDream('The morning falls out of order.');return;}
  } else if (action === 'door-choice' && d.mode === 'path') {
    if (Number(id) === doorSteps[index].correct) {
      d.found.push(index);
      d.note = 'You remember what comes next.';
    } else {failDream('The hallway turns back on itself.');return;}
  } else if (d.mode === 'echo' && ['hide-signal','show-signal','echo-choice'].includes(action)) {
    if (action === 'hide-signal') d.revealed = false;
    else if (action === 'show-signal') {
      d.revealed = true;
      d.found = [];
    } else if (!d.revealed && Number(id) === d.sequence[index]) {
      d.found.push(index);
      d.note = 'The window answers.';
    } else if (!d.revealed) {
      failDream('The windows go dark.');return;
    }
  } else return;
  if (d.found.length === 3) finishDream();
  else commit();
}

function renderDream() {
  const d = state.dream;
  const info = dreams[d.kind];
  const pieces = info.points.map(([x,y],i) => d.found.includes(i) ? '' :
    '<button class="fragment" data-action="target" data-id="' + i + '" aria-label="Memory fragment ' + (i+1) +
    '" style="left:' + x + '%;top:' + y + '%">◆</button>').join('');
  app.innerHTML = stats() + '<section class="panel dream-intro">' + sceneHeading('Sleep',info.title) +
    dreamStatus(d.note,'FRAGMENTS ' + d.found.length + ' / 3 · ARROWS / WASD OR SELECT A MARKER') + '</section>' +
    '<div class="dream" data-motion="dream" style="background-image:url(' + sceneArt.dream + ')">' +
    '<div class="avatar" aria-hidden="true"></div>' + pieces +
    (d.found.length === 3 ? '<button class="clearing" data-action="target" data-id="center" aria-label="Return to the clearing" style="left:50%;top:48%">○</button>' : '') +
    '<div class="shadow" aria-hidden="true" hidden></div></div>';
  runDream();
}

function runDream() {
  const d = state.dream;
  const avatar = app.querySelector('.avatar');
  const shadow = app.querySelector('.shadow');
  const points = dreams[d.kind].points;
  const hasShadow = d.kind === 'voice' && !state.assist;
  let previous = null;
  let elapsed = 0;
  shadow.hidden = !hasShadow;
  const near = (x,y) => Math.hypot(d.x - x,d.y - y) < 5;
  function tick(now) {
    const dt = previous === null ? 0 : Math.min(.05,(now - previous)/1000);
    previous = now;
    elapsed += dt;
    let dx = 0;
    let dy = 0;
    for (const key of heldKeys) {
      dx += keyMoves[key][0];
      dy += keyMoves[key][1];
    }
    if (dx || dy) delete d.target;
    if (d.target) {
      dx = d.target[0] - d.x;
      dy = d.target[1] - d.y;
    }
    const distance = Math.hypot(dx,dy);
    if (distance) {
      const movement = d.target ? Math.min(distance,dt*33) : dt*33;
      d.x = clamp(d.x + dx/distance*movement,7,93);
      d.y = clamp(d.y + dy/distance*movement,8,91);
    }
    avatar.style.left = d.x + '%';
    avatar.style.top = d.y + '%';
    if (hasShadow) {
      const shadowX = 8 + (elapsed * 10 % 84);
      shadow.style.left = shadowX + '%';
      if (d.found.length && Math.abs(d.x - shadowX) < 3 && Math.abs(d.y - 51) < 9) {
        failDream('The light breaks apart.');
        return;
      }
    }
    const hit = points.findIndex(([x,y],i) => !d.found.includes(i) && near(x,y));
    if (hit >= 0) {
      d.found.push(hit);
      d.note = dreams[d.kind].lines[hit] + (d.found.length === 3 ? ' Return to the clearing.' : '');
      if (d.target && d.target[0] === points[hit][0] && d.target[1] === points[hit][1]) delete d.target;
      save();
      render();
      return;
    }
    if (d.found.length === 3 && near(50,48)) {
      finishDream();
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

function failDream(reason) {
  if (state.phase !== 'dream') return;
  state.dream.failed = true;
  state.dream.note = reason;
  state.dream.found = [];
  state.dreamLostDay = state.day;
  state.phase = 'dreamLost';
  commit();
}
function renderDreamLost() {
  const info = dreams[state.dream.kind];
  app.innerHTML = scene('Sleep','The memory slips away',info.image ?? 'dream',
    state.dream.note + ' You wake before the memory returns. Tonight’s token is gone. What you remembered on earlier nights remains with you.',
    actions(button('Wake up','sleep')));
}

function finishDream() {
  if (state.phase !== 'dream') return;
  const d = state.dream;
  const info = dreams[d.kind];
  const complete = d.mode === 'route' ? d.found.at(-1) === 5 :
    d.found.length === (d.mode === 'spell' ? info.word.length : 3);
  if (!complete) return;
  GameAudio.effect('memory');
  const name = info.name;
  if (!state.memories.includes(name)) {
    state.memories.push(name);
    state.freedomMax = clamp(state.freedomMax + tuning.dreamFreedom,0,100);
    applyHiddenEffects({freedom:tuning.dreamFreedom,happiness:tuning.dreamHappiness});
    state.happinessFloor = clamp(state.happinessFloor + tuning.dreamFloor,0,100);
  }
  state.phase = 'dreamDone';
  commit();
}

function renderDreamDone() {
  const d = dreams[state.dream.kind];
  app.innerHTML = scene('Sleep',d.name + ' · Memory recovered',d.image ?? 'dream',d.ending,
    actionFeedback() + actions(button('Wake up','sleep')));
}

function updateEndingCaption() {
  const outcome=state.ending??state.room?.outcome;
  const t=(state.endingReadMs??0)/1000;
  const lines=outcome==='routine'?[[0,'The van passes without stopping. You never enter Room 101.'],[5,'And so the days repeated.'],[9,'Days became weeks. Weeks became months. Months became years.'],[14,'One morning, your chair was empty.'],[18,'By noon, someone else was correcting the record.'],[23,'The Ministry closes your file.']]:
    outcome==='submission'?[[0,'There is only one approved answer.'],[4,''],[8,'Room. Room. One. Zero. One.'],[12,'At nine, you return to work. The corrected figures are waiting.'],[18,'The Ministry marks you fit to rejoin society.'],[23,'You cannot remember what you needed to tell them.']]:null;
  if(!lines)return;
  const art=app.querySelector('.art');
  if(art&&outcome==='submission')art.style.backgroundImage='url('+sceneArt[t<12?'obrien':'office2']+')';
  const line=app.querySelector('#ending-caption');if(line){let text='';for(const [at,value] of lines)if(t>=at)text=value;line.textContent=text;}
}
function renderEnd() {
  const ending=endingInfo();
  app.innerHTML=scene('End of the record',ending.title,ending.image,'',
    '<p class="line" id="ending-caption" role="status">'+escapeText(ending.lines.join('\n\n'))+'</p><p class="disposition">'+escapeText(ending.disposition)+'</p>');
  updateEndingCaption();
  if(!state.creditsViewed)runEndingCard();
  else navigate('title');
}

function start(slot) {
  if (!slots.includes(slot)) return;
  activeSlot = slot;
  replacementSlot = null;
  state = fresh();
  screen = 'game';
  commit();
}

app.addEventListener('click', event => {
  const control = event.target.closest('button[data-action]');
  if (!control || control.disabled) return;
  const {action,id} = control.dataset;
  if (event.detail > 1 && !['start','radio-key'].includes(action)) return;
  if (!['choose','submit-paper','drop-paper','room-answer','room-key'].includes(action)) GameAudio.effect('click',0,.55);
  switch (action) {
    case 'start': openConsole('intake'); break;
    case 'records': openConsole('records'); break;
    case 'new-slots': recordMode = 'new'; navigate('records'); break;
    case 'intake-back': navigate('intake'); break;
    case 'console-return': navigate(consoleReturn); break;
    case 'new-slot': selectSlot(Number(id)); break;
    case 'load-slot': loadSlot(Number(id)); break;
    case 'cancel-slot': replacementSlot = null; navigate('records'); break;
    case 'confirm-slot':
      if (screen === 'replace' && replacementSlot === Number(id)) start(replacementSlot);
      break;
    case 'unpause': navigate('game'); break;
    case 'title': save(); navigate('title'); break;
    case 'choose': choose(id); break;
    case 'advance': advance(); break;
    case 'golden': case 'voice': case 'order': case 'door': case 'echo':
    case 'bridgeDream': case 'pressDream': case 'bowlDream': case 'gateDream': enterDream(action); break;
    case 'campaign-dream': case 'dream-reset': solveCampaignDream(action,id); break;
    case 'radio-key': radioKey(id); break;
    case 'select-table': case 'place-table': placeTablePiece(action,id); break;
    case 'room-answer': answerRoom(id); break;
    case 'room-next': advanceRoom(); break;
    case 'room-key': finalKey(id); break;
    case 'credits': beginCredits(); break;
    case 'credits-skip': finishCredits(); break;
    case 'memory-piece': case 'door-choice':
    case 'hide-signal': case 'show-signal': case 'echo-choice': solveDreamPiece(action,id); break;
    case 'pick-paper': pickPaper(control.dataset.name); break;
    case 'drop-paper': dropPaper(id); break;
    case 'submit-paper': {
      const selected = state.phase === 'story' && paperContext()?.match;
      if (selected) choose(selected.id,true);
      break;
    }

    case 'target':
      if (state.phase === 'dream') {
        state.dream.target = id === 'center' ? [50,48] : dreams[state.dream.kind].points[Number(id)];
      }
      break;
    case 'bed': goToBed(); break;
    case 'sleep':
      if (['dreamDone','dreamLost'].includes(state.phase) || (state.phase === 'night' && state.inBed)) nextDay();
      break;
    case 'fortify':
      if (state.day === 2 && state.phase === 'night' && state.inBed && state.tokens > 0 &&
          state.retained.includes('The Diary') && !state.fortified.includes('The Diary')) {
        state.tokens -= 1;
        state.fortified.push('The Diary');
        state.suppressed = 'praise';
        nextDay();
      }
      break;
  }
});

app.addEventListener('input', event => {
  if (['audio-music','audio-effects'].includes(event.target.id)) GameAudio.change(event.target.id,event.target.value);
  if (event.target.id === 'frequency') setRadioChannel(event.target.value);
});

app.addEventListener('submit', event => {
  if (event.target.id !== 'radio-form') return;
  event.preventDefault();
  solveDreamPiece('listen');
});

app.addEventListener('pointerdown', event => {
  const item = event.target.closest('.paper-item');
  if (!item || state?.phase !== 'story' || event.button !== 0) return;
  paperDrag = {item,id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  item.setPointerCapture(event.pointerId);
});

app.addEventListener('pointermove', event => {
  if (paperDrag?.id !== event.pointerId) return;
  const dx = event.clientX - paperDrag.x;
  const dy = event.clientY - paperDrag.y;
  if (Math.hypot(dx,dy) < 7 && !paperDrag.moved) return;
  paperDrag.moved = true;
  paperDrag.item.classList.add('dragging');
  paperDrag.item.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
});

function releasePaper(event, cancelled) {
  if (paperDrag?.id !== event.pointerId) return;
  const drag = paperDrag;
  paperDrag = null;
  drag.item.style.transform = '';
  drag.item.classList.remove('dragging');
  if (drag.moved && !cancelled) {
    const target = document.elementFromPoint(event.clientX,event.clientY)?.closest('.paper-destination');
    if (target) dropPaper(target.dataset.destination,drag.item.dataset.name);
  }
}

app.addEventListener('pointerup', event => releasePaper(event,false));
app.addEventListener('pointercancel', event => releasePaper(event,true));

app.addEventListener('change', event => {
  if (event.target.id === 'audio-muted') GameAudio.change(event.target.id,event.target.checked);
  if (event.target.id === 'assist' && state) {
    state.assist = event.target.checked;
    save();
  }
});

menuButton.addEventListener('click', () => {
  if (!state || !['game','menu'].includes(screen)) return;
  if (screen === 'game') save();
  navigate(screen === 'menu' ? 'game' : 'menu');
});

window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (!event.repeat && screen === 'game' && state?.phase === 'room' && state.room?.step === 'signal' && ['a','s','d','f'].includes(key)) {
    event.preventDefault();
    finalKey(key.toUpperCase());
    return;
  }
  if (key === 'escape') {
    if (['game','menu'].includes(screen)) menuButton.click();
    else if (screen === 'replace') { replacementSlot = null; navigate('records'); }
    else if (screen === 'records' && recordMode === 'new') navigate('intake');
    else if (['intake','records'].includes(screen)) navigate(consoleReturn);
  }
  if (screen === 'game' && state?.phase === 'dream' && !state.dream.mode && keyMoves[key]) {
    event.preventDefault();
    heldKeys.add(key);
  }
});
window.addEventListener('keyup', event => heldKeys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => heldKeys.clear());
render();
