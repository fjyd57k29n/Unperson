// Approved score across Days 0–10. Special cinematic ending sounds are deferred.
const GameAudio = (() => {
  const settingsKey = 'unperson-audio-v1';
  let settings = {music:.55,effects:.65,muted:false};
  try {const saved=JSON.parse(localStorage.getItem(settingsKey));if(saved){for(const key of ['music','effects'])if(Number.isFinite(saved[key]))settings[key]=Math.max(0,Math.min(1,saved[key]));settings.muted=saved.muted===true;}}catch{}
  let ctx, musicBus, effectsBus, master, current=null, environment=null, serial=0, background=false;
  const cache=new Map(),nodes=new Set(),oneshots=new Set();
  const seenFollowing=new Set();
  let lastEffect={};
  const eligible = () => environment?.state?.day >= 0 && environment.state.day <= 10 && ['game','menu'].includes(environment.screen);
  const visible = () => !background && document.visibilityState !== 'hidden';
  function applyMix() {
    if(!ctx)return;
    const now=ctx.currentTime;
    master.gain.setTargetAtTime(settings.muted||!visible()?0:1,now,.08);
    musicBus.gain.setTargetAtTime(settings.music*.65*(environment?.screen==='menu' ? 0.15 : 1),now,.12);
    effectsBus.gain.setTargetAtTime(settings.effects*.5,now,.03);
  }
  async function unlock() {
    try{
      if(!ctx){const AudioClass=window.AudioContext||window.webkitAudioContext;if(!AudioClass)return;
        ctx=new AudioClass();master=ctx.createGain();musicBus=ctx.createGain();effectsBus=ctx.createGain();
        musicBus.connect(master);effectsBus.connect(master);master.connect(ctx.destination);applyMix();
      }
      if(ctx.state!=='running')await ctx.resume();
      refresh();syncCinema(environment);
    }catch{/* Playing without audio remains supported. */}
  }
  function decode(file) {
    if(cache.has(file)){const item=cache.get(file);cache.delete(file);cache.set(file,item);return item;}
    if(!cache.has(file)){
      const data=Uint8Array.from(atob(gameAudioData[file] ?? endingAudioData[file]),c=>c.charCodeAt(0));
      cache.set(file,ctx.decodeAudioData(data.buffer).catch(error=>{cache.delete(file);throw error;}));
      while(cache.size>8)cache.delete(cache.keys().next().value);
    }
    return cache.get(file);
  }
  function fade(node,seconds) {
    const now=ctx.currentTime,p=node.gain.gain;
    if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);else{const value=p.value;p.cancelScheduledValues(now);p.setValueAtTime(value,now);}
    p.linearRampToValueAtTime(0,now+seconds);try{node.source.stop(now+seconds+.03);}catch{}
  }
  function silence() {
    ++serial;
    if(ctx)for(const node of nodes)fade(node,4);
    current=null;
    for(const source of oneshots){try{source.stop()}catch{}}
  }
  function cueFor(info) {
    const s=info?.state;
    if(info?.screen==='title'||['intake','records','replace'].includes(info?.screen))return 'a_day_00.ogg';
    if(!s||s.day<0||s.day>10||!['game','menu'].includes(info.screen))return null;
    const day=String(s.day).padStart(2,'0');
    if(s.phase==='room')return ['signal','blackout'].includes(s.room?.step)?null:s.room?.step==='verdict'?'room_101_tone.ogg':'b_day_10.ogg';
    if(s.phase==='end')return null;
    if(s.phase==='credits')return ['silence','refusal'].includes(s.ending??s.room?.outcome)?null:'c_day_10.ogg';
    if(['dream','dreamDone'].includes(s.phase))return 'd_day_'+day+'.ogg';
    let theme='c';
    if(['confrontation','strain'].includes(s.phase))theme='b';
    else if(['night','dreamLost'].includes(s.phase))theme=s.search?'b':'c';
    else if(s.phase==='consequence')theme=s.suspicion>45?'b':'c';
    else if(s.phase==='story'){
      const beat=info.beat;
      if(!beat)return null;
      const personalJules=beat.image==='stairs' && /Jules|conversation/i.test(beat.line+' '+beat.title);
      if(personalJules && !info.foe && (s.trust>=1||s.julesTrust||['friend','lover'].includes(s.bond)))return 'jules_safe.ogg';
      if(personalJules)theme=info.foe?'b':'c';
      else if(['practice','hate','pledge','office1','office2','community'].includes(beat.image))theme='a';
      else if(['van','room','obrien'].includes(beat.image))theme='b';
      else if(['contact','press','courtyard','canteen'].includes(beat.image))theme=s.suspicion>45?'b':'c';
      else if(beat.image==='street')theme=s.suspicion>45?'b':'c';
      else if(beat.image==='night' && /telescreen|search|interview/i.test(beat.title+' '+beat.line))theme='b';
    }
    return theme+'_day_'+day+'.ogg';
  }
  async function refresh() {
    if(!ctx||ctx.state!=='running')return;
    applyMix();
    const file=cueFor(environment);
    if(!file){if(current||nodes.size)silence();return;}
    if(current?.file===file)return;
    const token=++serial;
    // Reserve immediately, so repeated renders do not queue competing decodes.
    const old=current;
    current={file,pending:true};
    try{
      const buffer=await decode(file);
      if(token!==serial||cueFor(environment)!==file)return;
      const now=ctx.currentTime,length=Math.min(32,buffer.duration),seconds=4;
      const offset=old?.startedAt!==undefined?(now-old.startedAt)%length:0;
      for(const node of nodes)fade(node,seconds);
      const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=length;
      gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+seconds);
      source.connect(gain);gain.connect(musicBus);const node={source,gain};nodes.add(node);
      source.onended=()=>{nodes.delete(node);source.disconnect();gain.disconnect();};
      source.start(now,offset);current={file,startedAt:now-offset};
    }catch{if(token===serial)current=null;}
  }
  function sync(info) {
    environment=info;
    syncCinema(info);
    if(info.state?.phase!=='consequence')for(const source of oneshots)if(source._kind==='footsteps'){try{source.stop()}catch{}}
    if(!cueFor(info)){if(current||nodes.size)silence();applyMix();return;}
    refresh();
    const s=info.state;
    if(info.screen==='game' && s.phase==='consequence' && s.suspicion>45){
      const key=String(info.slot)+'-'+s.seed+'-'+s.day;
      if(!seenFollowing.has(key)){seenFollowing.add(key);effect('footsteps',.6,.7);}
    }
  }
  async function effect(name,delay=0,level=1) {
    if(!eligible()||environment.screen!=='game'||!visible()||settings.muted||settings.effects===0)return;
    const now=Date.now();if(now-(lastEffect[name]??0)<100)return;lastEffect[name]=now;
    const startState=environment.state,day=startState.day,signature=startState.seed;
    try{
      await unlock();if(!ctx)return;
      const buffer=await decode(gameAudioEffects[name]);
      if(!eligible()||environment.screen!=='game'||!visible()||settings.muted||environment.state.day!==day||environment.state.seed!==signature)return;
      if(name==='footsteps'&&environment.state.phase!=='consequence')return;
      const source=ctx.createBufferSource(),gain=ctx.createGain();source._kind=name;source.buffer=buffer;gain.gain.value=level;source.connect(gain);gain.connect(effectsBus);
      oneshots.add(source);source.onended=()=>{oneshots.delete(source);source.disconnect();gain.disconnect();};source.start(ctx.currentTime+delay);
    }catch{}
  }
  function controls() {
    return '<fieldset class="audio-settings"><legend>Sound</legend><label>Music <input id="audio-music" type="range" min="0" max="1" step="0.05" value="'+settings.music+'"></label><label>Effects <input id="audio-effects" type="range" min="0" max="1" step="0.05" value="'+settings.effects+'"></label><label class="check"><input id="audio-muted" type="checkbox"'+(settings.muted?' checked':'')+'> Mute all sound</label><p>Music follows the day and setting. Scene changes crossfade gently.</p></fieldset>';
  }
  function change(id,value) {
    const key={'audio-music':'music','audio-effects':'effects','audio-muted':'muted'}[id];if(!key)return;
    settings[key]=key==='muted'?Boolean(value):Math.max(0,Math.min(1,Number(value)));
    try{localStorage.setItem(settingsKey,JSON.stringify(settings));}catch{}
    applyMix();if(settings.muted)for(const source of oneshots){try{source.stop()}catch{}}
  }
  function visibility() {background=document.visibilityState==='hidden';applyMix();syncCinema(environment);if(background)for(const source of oneshots){try{source.stop()}catch{}}}
  let cinemaKey=null,cinemaSerial=0,cinemaNodes=[],pulse=null;
  function stopCinema() {
    ++cinemaSerial;cinemaKey=null;pulse=null;
    for(const node of cinemaNodes){try{node.gain.gain.setTargetAtTime(0,ctx.currentTime,.015);node.source.stop(ctx.currentTime+.06);}catch{}}
    cinemaNodes=[];
  }
  function syncCinema(info) {
    const s=info?.state;
    if(!ctx||ctx.state!=='running'||!s||info.screen!=='game'||!visible()){if(cinemaKey)stopCinema();return;}
    const outcome=s.ending??s.room?.outcome;
    let kind=null,offset=0;
    if(s.phase==='end'&&!s.creditsViewed&&['routine','submission'].includes(outcome)){kind=outcome;offset=(s.endingReadMs??0)/1000;}
    else if(s.phase==='room'&&s.room?.step==='signal')kind='pulse';
    else if(s.phase==='room'&&s.room?.step==='blackout'){kind='release';offset=s.room.fadeElapsed/1000;}
    if(!kind){if(cinemaKey)stopCinema();return;}
    const key=s.seed+':'+kind;
    if(cinemaKey===key){if(pulse)pulse.gain.gain.setTargetAtTime(Math.max(.30,1-(s.room.keyIndex??0)*.13),ctx.currentTime,.35);return;}
    stopCinema();cinemaKey=key;const token=cinemaSerial;
    const add=async(file,bus,loop=false,start=0,delay=0,level=1)=>{
      try{const buffer=await decode(file);if(token!==cinemaSerial||!visible()||environment?.screen!=='game')return;
        if(kind==='routine'||kind==='submission')start=(environment.state.endingReadMs??0)/1000;
        if(kind==='release'){const elapsed=environment.state.room.fadeElapsed/1000;if(file==='heartbeat_release')start=elapsed;else{start=Math.max(0,elapsed-4.3);delay=Math.max(0,4.3-elapsed);}}
        if(start>=buffer.duration)return;
        const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=loop;gain.gain.value=level;
        source.connect(gain);gain.connect(bus);const node={source,gain};cinemaNodes.push(node);
        source.onended=()=>{source.disconnect();gain.disconnect();};source.start(ctx.currentTime+delay,start);
        if(loop)pulse=node;
      }catch{}
    };
    if(kind==='routine'||kind==='submission'){
      add(kind+'_music',musicBus,false,offset);add(kind+'_fx',effectsBus,false,offset);
    }else if(kind==='pulse'){
      add('heartbeat_loop',effectsBus,true,0,0,Math.max(.30,1-(s.room.keyIndex??0)*.13));
    }else if(kind==='release'){
      add('heartbeat_release',effectsBus,false,offset);
      if(offset<4.3)add('body_impact',effectsBus,false,0,4.3-offset,.72);
      else add('body_impact',effectsBus,false,offset-4.3,0,.72);
    }
  }
  return {unlock,sync,effect,controls,change,visibility,cueFor};
})();
document.addEventListener('pointerdown',GameAudio.unlock,{capture:true});
document.addEventListener('keydown',GameAudio.unlock,{capture:true});
document.addEventListener('visibilitychange',GameAudio.visibility);
