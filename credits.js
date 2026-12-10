// Edit names and acknowledgments here. Add music/asset credits when those are used.
const gameCredits = [
  {role:'Concept & creative direction',name:'Jack Jones'},
  {role:'Narrative & game design',name:'Jack Jones'},
  {role:'Lead Programmer',name:'Jack Jones'},
  {role:'Programming assistance',name:'ChatGPT · OpenAI'},
  {role:'Scene artwork',name:'Drafted by Jack Jones · Artwork detailed by OpenAI tools'},
  {role:'Literary inspiration',name:'Nineteen Eighty-Four · George Orwell'},
  {role:'Playtesting',name:'Michael Bolorkhuu'},
  {role:'Playtesting',name:'Wyatt Jones'},
  {role:'Music & sound prototypes',name:'Inspired off of The Caretaker - Everywhere At The End Of Time. Isolated and redeveloped with synthesized audio developed with ChatGPT'},
  {role:'The Caretaker - Everywhere At The End Of Time - Stages 1-6 (Complete)',name:'https://www.youtube.com/watch?v=wJWksPWDKOc'},
  {role:'Scream recording supplied for this project',name:'universfield-man-pain-scream-02-567205.mp3'},
  {role:'Built with',name:'HTML · CSS · JavaScript · Electron'},
  {role:'UNPERSON',name:'An independent work of fiction'}
];
const creditsLengthMs = 48000;
function beginCredits() {
  if (!state || !['end','credits'].includes(state.phase) && !(state.phase === 'room' && state.room?.step === 'blackout')) return;
  state.phase = 'credits';
  state.creditsElapsed = 0;
  commit();
}
function finishCredits() {
  if (state?.phase !== 'credits') return;
  state.creditsViewed = true;
  state.phase = 'end';
  save();
  navigate('title');
}
function renderCredits() {
  const ending = endingInfo();
  app.innerHTML = '<section class="credits-screen" aria-label="End credits">' +
    '<div class="credits-window"><div class="credits-roll" id="credits-roll">' +
    '<div class="credits-opening"><p class="eyebrow">' + escapeText(ending.title) + '</p>' +
    '<p>' + escapeText(ending.disposition) + '</p>' +
    (state.ending === 'silence' ? '<p>The prisoner does not survive the interview.<br>The file closes without a final answer.</p>' : '') + '</div>' +
    '<h1>UNPERSON</h1>' + gameCredits.map(c => '<div class="credit-entry"><p>' + escapeText(c.role) + '</p><h2>' + escapeText(c.name) + '</h2></div>').join('') +
    '<div class="credit-entry final-credit"><p>Thank you for playing.</p><p>End of transmission.</p></div></div></div>' +
    '<div class="credits-controls">' + button('Skip credits','credits-skip',true) + '</div></section>';
  runCredits();
}
function runCredits() {
  let last = null;
  let hidden = false;
  let savedSecond = Math.floor((state.creditsElapsed ?? 0)/1000);
  function tick(now) {
    if (screen !== 'game' || state.phase !== 'credits') return;
    const visible = document.visibilityState !== 'hidden';
    if (last !== null && visible && !hidden) state.creditsElapsed = Math.min(creditsLengthMs,(state.creditsElapsed ?? 0)+Math.max(0,now-last));
    last = now; hidden = !visible;
    const roll = app.querySelector('#credits-roll');
    const viewport = app.querySelector('.credits-window');
    if (roll && viewport) {
      const progress = Math.min(1,(state.creditsElapsed ?? 0)/creditsLengthMs);
      roll.style.transform = 'translateY(' + (viewport.clientHeight - progress*(viewport.clientHeight+roll.scrollHeight)) + 'px)';
    }
    const second = Math.floor((state.creditsElapsed ?? 0)/1000);
    if (second !== savedSecond) {save(); savedSecond=second;}
    if (state.creditsElapsed >= creditsLengthMs) {finishCredits(); return;}
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function runEndingCard() {
  let last = null;
  let hidden = false;
  let lastSaved = Math.floor((state.endingReadMs??0)/1000);
  function tick(now) {
    if (screen !== 'game' || state.phase !== 'end' || state.creditsViewed) return;
    const visible = document.visibilityState !== 'hidden';
    if (last !== null && visible && !hidden) state.endingReadMs = (state.endingReadMs ?? 0)+Math.max(0,now-last);
    last = now; hidden = !visible;
    const second=Math.floor((state.endingReadMs??0)/1000);
    if(second!==lastSaved){save();lastSaved=second;}
    updateEndingCaption();
    if (state.endingReadMs >= (['routine','submission'].includes(state.ending??state.room?.outcome)?28000:16000)) {beginCredits(); return;}
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
