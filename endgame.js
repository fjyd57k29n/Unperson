// Night activities for Days 6–9 and the interactive Room 101 sequence.
function dreamChoice(action,label,id,disabled=false) {
  return '<button class="card memory-card" data-action="' + action + '" data-id="' + id + '"' +
    (disabled ? ' disabled' : '') + '><strong>' + escapeText(label) + '</strong></button>';
}

function campaignPuzzle(info,d) {
  let line = info.intro;
  let controls = '';
  if (d.mode === 'pair') {
    line += ' This time you’re holding ' + info.pairs[d.found.length][0].toLowerCase() + '.';
    controls = '<div class="cards">' + d.sequence.map(i => dreamChoice('campaign-dream',info.pairs[i][1],i)).join('') + '</div>';
  } else if (d.mode === 'spell') {
    const letters = d.found.map(i => info.letters[i]).join(' ');
    controls = '<p class="echo-sequence" aria-label="Letters placed">' + escapeText(letters || '· · · ·') + '</p>' +
      '<div class="cards">' + info.letters.map((letter,i) => dreamChoice('campaign-dream',letter,i,d.found.includes(i))).join('') +
      '</div>' + actions(button('Start the word again','dream-reset',true));
  } else if (d.mode === 'arrange') {
    controls = tableControls(info,d);
  } else {
    const current = d.found.at(-1) ?? 0;
    controls = '<div class="dream-route">' + info.map.map((_,i) => dreamChoice('campaign-dream',
      i === current ? 'You are here' : i === 0 ? 'First light' : i === 5 ? 'Far light' : 'Stone ' + i,
      i,!info.map[current].includes(i) || i === 0 || d.found.includes(i))).join('') + '</div>' +
      actions(button('Return to the first light','dream-reset',true));
  }
  const count = d.mode === 'spell' ? info.word.length : 3;
  const progress = d.mode === 'route' ? 'TRACE THE WAY TO THE FAR LIGHT' : 'MEMORIES ' + d.found.length + ' / ' + count;
  app.innerHTML = stats() + sceneHeader('Sleep',info.title,info.image) +
    '<section class="panel dream-puzzle"><p class="line">' + escapeText(line) + '</p>' +
    dreamStatus(d.note,progress) + controls + '</section>';
}

function solveCampaignDream(action,id) {
  if (state.phase !== 'dream') return;
  const d = state.dream;
  const info = dreams[d.kind];
  if (!['pair','spell','route'].includes(d.mode)) return;
  if (action === 'dream-reset' && ['spell','route'].includes(d.mode)) {
    d.found = [];
    d.note = 'Begin again.';
    commit();
    return;
  }
  const selected = Number(id);
  if (!Number.isInteger(selected)) return;
  let complete = false;
  if (d.mode === 'pair') {
    if (selected === d.found.length) {
      d.found.push(selected);
      d.note = 'That memory belongs here.';
    } else {failDream('The object no longer belongs to a memory.');return;}
    complete = d.found.length === info.pairs.length;
  } else if (d.mode === 'spell') {
    if (d.found.includes(selected)) return;
    if (info.letters[selected] === info.word[d.found.length]) {
      d.found.push(selected);
      d.note = 'The letter stays where you put it.';
    } else {failDream('The word breaks apart before you can read it.');return;}
    complete = d.found.length === info.word.length;
  } else {
    const current = d.found.at(-1) ?? 0;
    if (!info.map[current].includes(selected) || selected === 0 || d.found.includes(selected)) return;
    d.found.push(selected);
    d.note = info.map[selected].some(next => next !== 0 && !d.found.includes(next))
      ? 'The next stone is just visible.' : 'The path runs out. You can go back to the first light.';
    complete = selected === 5;
    if (!complete && !info.map[selected].some(next=>next!==0&&!d.found.includes(next))) {failDream('The last light goes out at the end of the path.');return;}
  }
  if (complete) finishDream();
  else commit();
}

function roomEntry() {
  state.phase = 'room';
  state.room = {step:'arrival',waited:0,refusals:0,anchor:null,response:null,ground:0,outcome:null};
}

function roomChoices() {
  const hasMemory = state.memories.length > 0;
  const relationship = ['friend','lover'].includes(state.bond) && !julesIsFoe();
  const proof = state.printedNames || state.leftRecord || state.retained.includes('Original Report');
  if (state.room.step === 'arrival') {
    return [
      ['ask','Ask where you are','Make him name the place. He will know you still expect answers.'],
      ['hold','Listen for the street','Keep one ordinary sound in mind. You’ll lose the chance to ask where you are.'],
      ...(relationship ? [['jules','Remember what Jules said','Hold on to someone who knows how you speak when no one else is listening. It gives him a name to ask about.']] : [])
    ];
  }
  if (state.room.step === 'record') {
    return [
      ['repeat','Repeat the Ministry’s version','Give him the answer he can write down. You know whose version will survive the interview.'],
      ...(proof ? [['proof','Tell him what the record left out','Put the missing names in the room with you. You’ll also give him a reason to ask who helped.']] : []),
      ...(hasMemory || relationship ? [['memory','Tell him you remember it differently','Say only what belongs to you. He may decide the person or place you remember belongs in his questions too.']] : [])
    ];
  }
  return [];
}

function roomCard([id,label,detail]) {
  return '<button class="card" data-action="room-answer" data-id="' + id + '"><strong>' +
    escapeText(label) + '</strong><span>' + escapeText(detail) + '</span></button>';
}

// Three conclusions: routine, reprogramming, and the hidden final silence.
const finalWaitMs = 30000;
function routineEndingEligible() {
  return state.suspicion <= 45 && state.network !== 'member' && !state.leftRecord;
}
function finishEnding(outcome) {
  state.ending = outcome;
  if (state.room) state.room.outcome = outcome;
  state.phase = 'end';
  state.endingReadMs=0;state.creditsViewed=false;
  commit();
}
function renderRoom() {
  const r = state.room;
  if (r.step === 'signal' || r.step === 'blackout') { renderFinalSignal(); return; }
  if (r.step === 'verdict') {
    const canRefuse = r.waited >= finalWaitMs;
    const choices = [
      ['submit','Love Big Brother','Give the examiner the approved answer. Your file can close, but the version of you who entered this room will not leave with it.'],
      ...(canRefuse ? [['silence','Stop breathing','You will not survive this choice. The interview will end without the answer he demands.']] : [])
    ];
    app.innerHTML = '<div class="final-clock"><span>EXAMINER RESPONSE WINDOW</span><strong id="room-countdown" role="timer" aria-label="Seconds remaining">' +
      Math.max(0,Math.ceil((finalWaitMs-r.waited)/1000)) + '</strong></div>' +
      scene('Room 101','The final question','obrien',
      'O’Brien turns the last page. “When there is nothing left to contradict us, who do you love?” He places the pencil beside your name. The clock above him begins to count down.',
      '<div class="cards">' + choices.map(roomCard).join('') + '</div><p class="room-note" id="room-wait-note" role="status">' +
      (canRefuse ? 'The clock has stopped. He is still waiting.' : 'He waits for your answer.') + '</p>');
    if (!canRefuse) runRoomClock();
    return;
  }
  const arrival = r.step === 'arrival';
  const line = r.response ?? (arrival
    ? 'You wake with your feet on a tiled floor. The man on the other side of the desk has already opened your file. “My name is O’Brien. We can begin anywhere you like.”'
    : state.languageRecord === 'plain'
      ? 'O’Brien opens your file at the report you left uncorrected. “Afraid,” he says, reading the word. “What do you need that word to mean that an approved word can’t?”'
      : 'O’Brien opens a blank page in your file. “I’m going to ask you for a version of what happened that we can both use. Which version do you think that should be?”');
  app.innerHTML = scene('Room 101',arrival ? 'The room without a window' : 'The record narrows',arrival ? 'room' : 'obrien',line,
    r.response ? actions(button('Continue','room-next')) : '<div class="cards">' + roomChoices().map(roomCard).join('') + '</div>');
}
function runRoomClock() {
  let last = null;
  let hidden = false;
  let savedSecond = Math.floor(state.room.waited / 1000);
  function tick(now) {
    if (state.phase !== 'room' || state.room.step !== 'verdict' || screen !== 'game') return;
    const visible = document.visibilityState !== 'hidden';
    if (last !== null && visible && !hidden) state.room.waited = Math.min(finalWaitMs,state.room.waited + Math.max(0,now-last));
    last = now;
    hidden = !visible;
    const second = Math.floor(state.room.waited / 1000);
    if (second !== savedSecond) { save(); savedSecond = second; }
    const clock = app.querySelector('#room-countdown');
    if (clock) clock.textContent = String(Math.max(0,Math.ceil((finalWaitMs-state.room.waited)/1000)));
    if (state.room.waited >= finalWaitMs) { save(); render(); }
    else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function answerRoom(id) {
  if (state.phase !== 'room') return;
  const r = state.room;
  if (r.step === 'verdict') {
    if (id === 'submit') { GameAudio.effect('decision',0,.6); finishEnding('submission'); return; }
    if (id !== 'silence' || r.waited < finalWaitMs) return;
    r.step = 'signal';
    // An abstract memory sequence; no physical breathing inputs or instructions.
    const keys = ['A','S','D','F'];
    let seed = (state.seed ^ 0x101101) >>> 0;
    r.keys = Array.from({length:6}, () => {seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return keys[seed % 4];});
    r.keyIndex = 0;
    r.fadeElapsed = 0;
    r.response = null;
    commit();
    return;
  }
  if (r.response || !roomChoices().some(choice => choice[0] === id)) return;
  const replies = {
    ask:'“This is Room 101,” he says. “The rest of the building can wait.”',
    hold:'You can’t hear the street. A pipe knocks once inside the wall.',
    jules:'You remember the pause Jules took before they answered you. O’Brien opens his file a little wider.',
    repeat:'You give him the approved version. When you stop, he tells you to say it again as if it were something you remembered.',
    proof:'You give him the names first. He turns the sheet over without writing any of them down.',
    memory:'You say there is a thing you remember that did not happen on paper. He asks whether you’d be willing to hear that it never happened at all.'
  };
  if (['hold','jules','proof','memory'].includes(id)) r.anchor = id;
  r.response = replies[id];
  GameAudio.effect('decision',0,.6);
  commit();
}
function advanceRoom() {
  const r = state.room;
  if (state.phase !== 'room' || !r.response || !['arrival','record'].includes(r.step)) return;
  r.step = r.step === 'arrival' ? 'record' : 'verdict';
  r.response = null;
  if (r.step === 'verdict') r.waited = 0;
  commit();
}
function renderFinalSignal() {
  const r = state.room;
  const blackout = r.step === 'blackout';
  const opacity = blackout ? .8 + .2 * Math.min(1,r.fadeElapsed/6000) : .8 * Math.min(1,r.fadeElapsed/12000);
  const memories = ['A name','A window','A hand','A voice','The street','The last page'];
  app.innerHTML = scene('Room 101','The final silence','room',
    'The room loses its edges. Fragments of the life before it cross the dark.', '') +
    '<div class="ending-veil" aria-hidden="true" style="opacity:' + opacity + '"></div>' +
    (blackout ? '' : '<section class="signal-panel"><p class="eyebrow">' + escapeText(memories[r.keyIndex]) + '</p>' +
      '<p>Press or click the matching letter.</p><strong class="signal-target" aria-label="Target key">' + r.keys[r.keyIndex] + '</strong>' +
      '<div class="signal-keys">' + ['A','S','D','F'].map(key => dreamChoice('room-key',key,key)).join('') + '</div>' +
      '<p role="status">' + escapeText(r.response ?? 'The letters represent fragments of memory.') + '</p>' +
      '<p class="signal-progress">' + r.keyIndex + ' / 6</p></section>');
  runFinalFade();
}
function finalKey(key) {
  if (screen !== 'game' || state?.phase !== 'room' || state.room.step !== 'signal') return;
  const r = state.room;
  if (key !== r.keys[r.keyIndex]) {
    r.response = 'That is not the letter. The fragment stays a little longer.';
  } else {
    r.keyIndex += 1;
    r.response = 'The fragment passes out of view.';
    if (r.keyIndex === r.keys.length) { r.step = 'blackout'; r.fadeElapsed = 0; }
  }
  commit();
}
function runFinalFade() {
  let last = null;
  let hidden = false;
  let savedSecond = Math.floor(state.room.fadeElapsed/1000);
  function tick(now) {
    if (screen !== 'game' || state.phase !== 'room' || !['signal','blackout'].includes(state.room.step)) return;
    const r = state.room;
    const visible = document.visibilityState !== 'hidden';
    if (last !== null && visible && !hidden) r.fadeElapsed += Math.max(0,now-last);
    last = now; hidden = !visible;
    const blackout = r.step === 'blackout';
    const veil = app.querySelector('.ending-veil');
    if (veil) veil.style.opacity = String(blackout ? .8 + .2*Math.min(1,r.fadeElapsed/6000) : .8*Math.min(1,r.fadeElapsed/12000));
    const second = Math.floor(r.fadeElapsed/1000);
    if (second !== savedSecond) {save(); savedSecond = second;}
    if (blackout && r.fadeElapsed >= 6000) {
      finishEnding('silence');
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function endingInfo() {
  const outcome = state.ending ?? state.room?.outcome ?? 'routine';
  if (outcome === 'submission') return {
    title:'Ending 2 · Rewritten',image:'office2',disposition:'Reprogramming complete · Readmission approved',
    lines:['Room. Room. One. Zero. One.',
      'The numbers return without a place to belong. A light. A pencil. Your own name, written in someone else’s hand.',
      'At nine, you return to work. The corrected figures are waiting.',
      'The Ministry marks you fit to rejoin society. You cannot remember what you needed to tell them.']
  };
  if (['silence','refusal'].includes(outcome)) return {
    title:'Secret ending · No final answer',image:'room',disposition:'Interview terminated · No final answer recorded',
    lines:['The interview ended without an answer.',
      'The Ministry recorded a death.',
      'It did not record what you remembered.']
  };
  const jules = julesIsFoe() ? 'Jules passes you in the corridor without looking up.' :
    ['friend','lover'].includes(state.bond) ? 'Sometimes you think you hear Jules on the stairs. By the time you reach the door, the landing is empty.' :
      'The chair across from yours is filled by someone whose name you never learn.';
  return {title:'Ending 1 · Tomorrow, again',image:'office1',disposition:'Screening inconclusive · Repeat indefinitely',
    lines:['The van passes without stopping. You never enter Room 101.',
      jules,'And so the days repeated. Days became weeks. Weeks became months. Months became years.',
      'One morning, your chair was empty. By noon, someone else was correcting the record.']};
}
