// Shapes are drawn as individual objects so every pictured clue is countable.
const radioMotifs = {
  stones:{label:'stones beside a stream',object:'Stone',shape:'<path fill="#4b5350" d="M0 9h4V5h6V2h14v3h7v4h5v9h-5v4H5v-4H0Z"/><path fill="#a8b0a1" d="M5 9h6V5h14v3h5v5H5Z"/><path fill="#76847c" d="M4 13h27v5H4Z"/>'},
  keys:{label:'keys on a workbench',object:'Key',shape:'<path fill="#b69055" d="M2 4h15v3h4v5h13v6h-5v4h-5v-4h-7v3H2v-4H0V8h2Z"/><path fill="#524537" d="M6 9h8v7H6Z"/><path fill="#e2bd76" d="M4 5h13v3H4Zm17 7h12v3H21Z"/>'},
  cups:{label:'cups on a shelf',object:'Cup',shape:'<path fill="#ac8a6a" d="M2 5h25v3h7v12h-7v3H4v-4H2Z"/><path fill="#493a2f" d="M27 11h4v6h-4Z"/><path fill="#e8d1a1" d="M2 5h25v4H2Zm4 6h4v9H6Z"/>'},
  candles:{label:'candles in a dark room',object:'Candle',shape:'<path fill="#bb743a" d="M15 0h5v3h3v7h-3v2h-6V9h-2V5h3Z"/><path fill="#f0c566" d="M17 3h3v7h-3Z"/><path fill="#c7b593" d="M11 12h14v13H11Z"/><path fill="#eddbb6" d="M11 12h4v13h-4Z"/>'},
  windows:{label:'lit windows on a brick wall',object:'Lit window',shape:'<path fill="#302c31" d="M2 1h32v24H2Z"/><path fill="#dca75b" d="M6 5h24v16H6Z"/><path fill="#564233" d="M16 5h4v16h-4ZM6 12h24v3H6Z"/><path fill="#f4cc7a" d="M6 5h10v7H6Z"/>'},
  buttons:{label:'sewing buttons laid out on a cloth',object:'Button',shape:'<path fill="#8e775c" d="M9 2h18v3h5v5h4v9h-4v4h-5v3H9v-3H4v-4H0v-9h4V5h5Z"/><path fill="#c2a67f" d="M9 5h18v4H9Z"/><path fill="#382f2a" d="M12 11h4v4h-4Zm8 0h4v4h-4Zm-8 7h4v4h-4Zm8 0h4v4h-4Z"/>'}
};
const cluePositions = [[28,32],[100,26],[181,36],[243,22],[49,93],[122,87],[202,98],[263,84]];
const stonePositions = [[21,79],[60,57],[103,88],[151,42],[199,78],[237,49],[276,83]];

function radioPicture(signal) {
  const motif = radioMotifs[signal.motif];
  const positions = signal.motif === 'stones' ? stonePositions : cluePositions;
  const objects = positions.slice(0,signal.station).map(([x,y],index) => {
    const scale = [.9,1,1.08][index % 3];
    return '<g class="clue-object" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
      motif.shape + '</g>';
  }).join('');
  const backdrop = signal.motif === 'stones'
    ? '<path fill="#303f39" d="M0 0h320v144H0Z"/><path fill="#47564c" d="M0 77h48V55h76V39h79V20h117v83h-62v13H145v17H0Z"/><path fill="#364b50" d="M0 0h320v13h-81v16h-96v16H0Z"/><path stroke="#667876" stroke-width="2" d="M5 22h70m112-9h48m-92 16h34"/>' :
      '<path fill="#382f29" d="M0 0h320v144H0Z"/><path fill="#514236" d="M0 14h320v48H0Zm0 61h320v48H0Z"/><path fill="#6b5541" d="M0 64h320v5H0Zm0 63h320v5H0Z"/>';
  return '<figure class="radio-picture"><svg class="clue-image" viewBox="0 0 320 144" role="img" aria-label="' +
    escapeText(motif.label) + '" shape-rendering="crispEdges">' + backdrop + objects + '</svg>' +
    '<figcaption><details class="clue-inspect"><summary>Inspect the objects as text</summary><div class="clue-objects">' +
    positions.slice(0,signal.station).map(() => '<span tabindex="0">' + escapeText(motif.object) + '</span>').join('') +
    '</div></details></figcaption></figure>';
}

function radioControls(signal,d) {
  const keypad = ['1','2','3','4','5','6','7','8','9','0','back','clear'];
  const keys = keypad.map(key => '<button class="radio-key" type="button" data-action="radio-key" data-id="' + key +
    '">' + (key === 'back' ? 'Backspace' : key === 'clear' ? 'Clear' : key) + '</button>').join('');
  return '<div class="radio-console">' + radioPicture(signal) +
    '<form id="radio-form" class="radio-entry"><label for="frequency">Channel</label>' +
    '<input id="frequency" name="channel" type="text" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="—" value="' +
    escapeText(d.tune ?? '') + '"><div class="radio-keypad">' + keys + '</div>' +
    '<button class="btn" type="submit">Tune radio</button></form></div>';
}

function setRadioChannel(value) {
  if (state?.phase !== 'dream' || state.dream.mode !== 'radio') return;
  state.dream.tune = String(value).replace(/\D/g,'').slice(0,2);
  const input = app.querySelector('#frequency');
  if (input && input.value !== state.dream.tune) input.value = state.dream.tune;
  save();
}

function radioKey(key) {
  if (state?.phase !== 'dream' || state.dream.mode !== 'radio') return;
  const value = String(state.dream.tune ?? '');
  if (key === 'clear') setRadioChannel('');
  else if (key === 'back') setRadioChannel(value.slice(0,-1));
  else if (/^\d$/.test(key)) setRadioChannel(value + key);
}

const tableSlots = [{label:'Left place',piece:1},{label:'Center place',piece:2},{label:'Right place',piece:0}];
const tableShapes = [
  '<path d="M11 7h16v18H11zM27 11h5v8h-5M9 27h21"/>',
  '<path d="M7 19c0-9 24-12 25-2v9H7zm8-3 3-2m4 2 3-2"/>',
  '<path d="M5 13h30c-2 9-6 14-15 14S7 22 5 13Zm6 15h18"/>'
];

function tableIcon(piece) {
  return '<svg viewBox="0 0 40 34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">' +
    tableShapes[piece] + '</svg>';
}

function tableControls(info,d) {
  const places = tableSlots.map(({label,piece},index) => {
    const placed = d.found.includes(piece);
    return '<button class="table-place' + (placed ? ' placed' : '') + '" data-action="place-table" data-id="' + index + '"' +
      (placed ? ' disabled' : '') + ' aria-label="' + label + ' · ' + info.pieces[piece] + ' outline">' +
      tableIcon(piece) + '<span>' + (placed ? info.pieces[piece] : label) + '</span></button>';
  }).join('');
  const pieces = info.pieces.map((piece,index) => d.found.includes(index) ? '' :
    '<button class="table-piece" data-action="select-table" data-id="' + index + '" aria-pressed="' +
    (d.tablePiece === index) + '">' + tableIcon(index) + '<span>' + escapeText(piece) + '</span></button>').join('');
  return '<div class="dream-table">' + places + '</div><div class="table-pieces">' + pieces + '</div>';
}

function placeTablePiece(action,id) {
  if (state?.phase !== 'dream' || state.dream.mode !== 'arrange') return;
  const d = state.dream;
  const info = dreams[d.kind];
  const selected = Number(id);
  if (action === 'select-table') {
    if (!info.pieces[selected] || d.found.includes(selected)) return;
    d.tablePiece = selected;
    d.note = 'Choose a place on the table for the ' + info.pieces[selected].toLowerCase() + '.';
  } else {
    const place = tableSlots[selected];
    if (!place || d.found.includes(place.piece)) return;
    if (d.tablePiece === undefined || d.tablePiece === null) d.note = 'Pick something up first.';
    else if (d.tablePiece !== place.piece) {failDream('The place at the table disappears.');return;}
    else {
      d.found.push(place.piece);
      d.tablePiece = null;
      d.note = 'You set it down. The empty place begins to feel like someone’s.';
    }
  }
  if (d.found.length === info.pieces.length) finishDream();
  else commit();
}
