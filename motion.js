// Background-only motion; characters and camera remain still.
const SceneMotion=(()=>{
 const key='unperson-motion-v1';let reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 try{const stored=localStorage.getItem(key);if(stored!==null)reduced=JSON.parse(stored).reduced===true;}catch{}
 let stage=null,canvas=null,g=null,handle=0,last=null,time=0;
 const random=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453123;return n-Math.floor(n)};
 const outdoors=new Set(['street','courtyard','van']);const dreams=new Set(['dream','bridge']);
 function draw(){
  if(!g)return;const W=836,H=470;g.clearRect(0,0,W,H);if(reduced)return;
  const kind=stage.dataset.motion??'title';
  if(outdoors.has(kind)||kind==='stairs'||kind==='night'){
   g.save();if(kind==='stairs'){g.beginPath();g.moveTo(W*.08,H*.4);g.lineTo(W*.29,H*.12);g.lineTo(W*.459,H*.12);g.lineTo(W*.459,H*.4);g.closePath();g.clip();}
   if(kind==='night'){g.beginPath();g.rect(W*.51,H*.05,W*.35,H*.39);g.clip();}
   for(let i=0;i<120;i++){const speed=70+random(i+8)*90,y=(random(i+30)*H+time*speed)%(H+22)-12,x=((random(i+100)*W-time*12)%(W+20)+W+20)%(W+20)-10;g.strokeStyle='#bbcbd2';g.globalAlpha=kind==='stairs'?.12:.105;g.lineWidth=1;g.beginPath();g.moveTo(Math.round(x),Math.round(y));g.lineTo(Math.round(x-2),Math.round(y+4+random(i)*5));g.stroke();}g.restore();
   if(outdoors.has(kind)){for(let i=0;i<7;i++){const p=(time*.65+random(i+900))%1;g.strokeStyle='#bac7c5';g.globalAlpha=(1-p)*.10;g.beginPath();g.ellipse((.08+random(i+800)*.84)*W,(.83+random(i+810)*.14)*H,1+p*7,.6+p*1.1,0,0,Math.PI*2);g.stroke();}}
  }
  g.save();g.fillStyle=dreams.has(kind)?'#e7d7aa':'#d8c49c';const spare=['room','obrien'].includes(kind);
  for(let i=0;i<(spare?8:25);i++){const x=(.15+random(i+300)*.7)*W+Math.sin(time*.3+i)*6,y=((random(i+420)+time*(dreams.has(kind)?.026:.013))%1)*H*.8;g.globalAlpha=(spare?.035:dreams.has(kind)?.25:.15)+.04*Math.sin(time*.4+i)**2;g.fillRect(Math.round(x),Math.round(y),1,i%4===0?2:1);}g.restore();
if (kind === 'office1') {   g.save();g.beginPath();g.rect(W*.387,H*.365,W*.12,H*.135);g.clip();g.fillStyle='#b4c78e';g.globalAlpha=.12;g.fillRect(W*.387,H*(.365+(time*.035)%.135),W*.12,3);g.restore();
  }
  if(kind==='lowMood'||kind==='canteen'){
   g.save();g.strokeStyle='#e0d7c1';g.globalAlpha=.13;g.lineWidth=1;
   for(let i=0;i<3;i++){const phase=(time*.16+i*.33)%1;g.globalAlpha=.15*Math.sin(phase*Math.PI);g.beginPath();const x=W*(kind==='lowMood'?.51:.50)+Math.sin(time+i)*3;g.moveTo(x,H*.60-phase*22);g.quadraticCurveTo(x+5,H*.56-phase*22,x,H*.53-phase*22);g.stroke();}g.restore();
  }
  g.globalAlpha=1;
 }
 function tick(now){handle=0;if(!canvas?.isConnected||reduced||document.visibilityState==='hidden'){last=null;return;}if(last!==null&&now-last<1000/24){handle=requestAnimationFrame(tick);return;}if(last!==null)time+=Math.min(.08,(now-last)/1000);last=now;draw();handle=requestAnimationFrame(tick);}
 function sync(){
  const next=document.querySelector('[data-motion]');if(next!==stage){if(handle)cancelAnimationFrame(handle);handle=0;stage=next;canvas=null;g=null;if(stage){canvas=document.createElement('canvas');canvas.width=836;canvas.height=470;canvas.className='scene-motion';canvas.setAttribute('aria-hidden','true');g=canvas.getContext('2d');stage.appendChild(canvas);}}
  draw();if(!handle&&!reduced&&stage&&document.visibilityState!=='hidden'){last=null;handle=requestAnimationFrame(tick);}
 }
 function setReduced(value){reduced=value;try{localStorage.setItem(key,JSON.stringify({reduced}));}catch{}if(handle)cancelAnimationFrame(handle);handle=0;sync();}
 function controls(){return '<label class="check"><input type="checkbox" id="reduce-scene-motion"'+(reduced?' checked':'')+'> Reduce background motion</label>';}
 document.addEventListener('change',e=>{if(e.target.id==='reduce-scene-motion')setReduced(e.target.checked)});
 document.addEventListener('visibilitychange',()=>{if(handle)cancelAnimationFrame(handle);handle=0;sync();});
 return{sync,controls,setReduced};
})();
