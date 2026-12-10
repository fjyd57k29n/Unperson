// Edit this file to change dialogue, cards, art, and starting balance.
const art = name => 'assets/' + name + '.png';
const sceneArt = {
  title: art('00-title'), hate: art('01-two-minutes-hate'), office1: art('02-ministry-day-1'),
  community: art('03-community-center'), street: art('04-walk-home'), night: art('05-apartment-at-night'),
  dream: art('06-golden-country'), pledge: art('07-day-2-morning-pledge'), office2: art('08-ministry-day-2'),
  stairs: art('09-jules-stairwell')
};

const card = (id, label, detail, result, effects = {}, risk = false) =>
  ({id, label, detail, result, effects, risk});

const withPaper = (choice, ...papers) => ({...choice, papers:papers.map(paper =>
  typeof paper === 'string' ? {name:'Paper',destination:paper} : paper)});

const story = {
  1: [
    {part:'Two Minutes Hate', title:'The opening chant', image:'hate', line:'The telescreen comes on. The room stands before you hear the order.',
     cards:[card('chantForced','Join the chant','Stand with the others.','You hear your own voice a moment after you start shouting.',{freedom:-10,happiness:-10})]},
    {part:'Work', title:'The correction', image:'office1', line:'Your supervisor wants the revised figure sent down the tube. The original is still on your desk. If you keep it, you will have proof of what changed. If you destroy it, no one can find it on you.',
     cards:[
       withPaper(card('correct','Keep the original','Preserve the figure you were told to erase.','The tube takes the new figure. You keep the original. For the rest of the shift, every footstep sounds as if it might stop at your desk.',{freedom:-12,happiness:-13,suspicion:6,retain:'Original Report'}),
         {name:'Revised report',destination:'tube'},{name:'Original report',destination:'pocket'}),
       withPaper(card('destroyOriginal','Destroy the original','Erase the only copy of yesterday’s figure.','The tube takes the new figure. You see the edge of the original curl in the waste bin and realize you couldn’t write the number from memory.',{freedom:-16,happiness:-16}),
         {name:'Revised report',destination:'tube'},{name:'Original report',destination:'bin'})
     ]},
    {part:'Community Center', title:'Attendance is mandatory', image:'community', line:'At the door, an attendant checks your name off a list. Someone asks if you enjoyed the evening.',
     cards:[card('enjoy','Say you enjoyed it','Answer the attendant.','They mark something beside your name.',{freedom:-10,happiness:-15})]}
  ],
  2: [
    {part:'Morning', title:'The broadcast', image:'pledge', line:'The morning broadcast says the fields beyond the city have always been closed to citizens.',
     memoryLine:'You can still feel grass against your ankles.',
     wakingLine:'You wonder how anyone could know whether that was true.'},
    {part:'Public pledge', title:'The missing line', image:'pledge', line:'The room recites the morning pledge. You know exactly where the next line begins.',
     cards:[card('chant','Chant Along','Follow the room.','Your voice disappears into the others.',{happiness:-1}),card('skip','Skip a Line','Let one line pass in silence.','You come back in a beat late. The person next to you keeps looking forward.',{suspicion:4},true)]},
    {part:'Work', title:'A blank page', image:'office2', line:'You finish correcting the report. There’s a blank page under it, and your supervisor has stepped away.',
     cards:[card('work','Nervously Work','Keep checking the report.','You check the same figure again.',{suspicion:-2,happiness:-3}),card('diary','Write in the Diary','Write down something you remember.','You write down what you know before you can talk yourself out of it.',{suspicion:8,freedom:3,retain:'The Diary'},true)]},
    {part:'Walk home', title:'Jules', image:'stairs',
     line:'Jules: “They sent the morning total back to your desk. Was it wrong?”',
     cards:[
       card('away','“I don’t know.”','Keep the exchange brief.','You: “I don’t know.”\nJules: “Right. I shouldn’t have asked.”',{suspicion:-2}),
       card('glance','“It was different yesterday.”','Give Jules part of the truth.','You: “It was different yesterday.”\nJules: “My brother kept the totals before they transferred him. When I asked where he’d gone, they told me I’d never had a brother. I wanted to know if somebody else remembered anything changing.”',{freedom:2,suspicion:6,jules:true,trustDelta:1},true),
       {...card('showOriginal','“I kept the original.”','Trust Jules with the evidence.','You: “I kept the original. Look at the two figures.”\nJules: “That’s my brother’s handwriting in the margin. I knew he’d worked there. Put it away now. The man across the landing has been there since I got home.”',{freedom:4,happiness:3,suspicion:10,jules:true,trust:true,trustDelta:2},true), needsOriginal:true},
       card('accuseJules','“Why are you asking me that?”','Warn Jules that you might report the conversation.','You: “If you ask me again, I’ll have to report it.”\nJules: “Understood. I’ll tell them I misunderstood you.”',{freedom:-2,happiness:-4,suspicion:-4,trustDelta:-2})
     ]}
  ],
  3: [
    {part:'Morning', title:'The revised vocabulary', image:'pledge', line:'There is a space in the pledge where a line used to be. Nobody waits for it.'},
    {part:'Two Minutes Hate', title:'The end of the speech', image:'hate', line:'The telescreen goes quiet. A second later everyone starts to applaud.',
     cards:[card('chant','Chant Along','Follow the room.','The approved words come out easily.',{happiness:-1}),card('skip','Skip a Line','Let the silence stand.','Someone near you stops clapping.',{suspicion:4},true),card('praise','Praise the Party','Fill the pause with a line of praise.','A few heads turn, then face front again.',{happiness:-4,suspicion:-4}),card('slogan','Recite the Slogan','Use the words that are always permitted.','You say it before anyone can ask.',{happiness:-2}),card('refuse','Refuse to Applaud','Keep your hands still.','You hear the person beside you clap a little louder.',{suspicion:18},true)]},
    {part:'Work', title:'The approved account', image:'office2', line:'A correction arrives. Citizens have never walked freely in those fields. Your job is to approve the record.',
     cards:[card('double','Doublethink','Approve the record and keep your private memory.','Both things are true, you tell yourself. The sentence sticks in your throat.',{happiness:-3,cracks:1}),card('keep','Leave a Blank','Leave that sentence unwritten.','The page waits in the tray, unfinished.',{suspicion:8},true)]},
    {part:'Walk home', title:'A second conversation', image:'stairs',
     line:'Jules: “Someone asked me what you said yesterday. I told them I couldn’t hear you over the telescreen.”',
     trustedLine:'Jules: “Someone asked about the paper you showed me. I told them we were talking about the broken light. Will you say the same?”',
     hostileLine:'Jules: “I haven’t told anyone what you said. I’d appreciate it if you’d do the same for me.”',
     cards:[
       card('away','Keep Walking','Leave the moment alone.','You count the steps to your door.',{suspicion:-2}),
       card('connect','“I remember it too.”','Tell Jules you stand by what you saw.','You: “I remember it too. That’s all I know.”\nJules: “It’s enough. I wanted to hear someone else say it.”',{freedom:4,happiness:3,suspicion:6,connect:true,trustDelta:1},true),
       {...card('coverJules','“We talked about the light.”','Give Jules a story you can both tell.','You: “If they ask, we talked about the light.”\nJules: “It’s been out three weeks. At least that part’s true.”',{freedom:2,happiness:2,suspicion:-5,connect:true,trustDelta:2}),needsTrust:true},
       {...card('turnOnJules','“I told them it was you.”','Let Jules carry the blame.','You: “I gave them your name.”\nJules: “I covered for you. I hope that buys you whatever you thought it would.”',{freedom:-5,happiness:-8,suspicion:-12,betray:true}),requires:'noFoe'},
       {...card('leaveJulesAlone','“I haven’t said anything.”','Answer and let Jules go.','You: “I haven’t said anything.”\nJules: “I hope you mean that.”',{happiness:-2}),requires:'foe'}
     ]}
  ]
};

story[1].push(
  {part:'Community Center', title:'Something in the margin', image:'community',
   line:'A program sticks to your sleeve. Someone has drawn a small flower in the margin.',
   cards:[withPaper(card('discardProgram','Discard the program','Leave the drawing behind.','The paper catches on the bin’s edge, then falls.',{freedom:-1}),'bin'),
     withPaper(card('pocketProgram','Keep the program','Fold the drawing into your pocket.','You can still feel the fold through your coat.',{freedom:2,suspicion:4,retain:'Marked Program'},true),'pocket')]},
  {part:'Walk home', title:'The crossing', image:'street',
   line:'At the crossing, the loudspeaker orders everyone to wait. The road is empty.',
   cards:[card('wait','Wait for the signal','Stand on the painted line.','You watch the empty road until the light changes.',{happiness:-2}),
     card('step','Take one step','Put a foot beyond the painted line.','The people around you make room without looking.',{freedom:2,suspicion:5},true)]}
);

story[2].push(
  {part:'Walk home', title:'A slip of paper', image:'stairs',
   line:'There’s a slip under the stair rail. In pencil: “I remember it too.”',
   cards:[withPaper(card('discardNote','Destroy the note','Drop the note into the waste bin.','The pencil marks disappear beneath the rubbish.',{freedom:-3,suspicion:-4}),'bin'),
     withPaper(card('keepNote','Pocket the note','Keep the handwriting.','The folded slip makes a small square against your coat.',{freedom:4,suspicion:10,retain:'Unsigned Note'},true),'pocket')]},
  {part:'Walk home', title:'The attendance check', image:'stairs',
   line:'The telescreen at the entrance to your building asks whether anyone approached you on the way home.',
   cards:[card('deny','Say you saw no one','Give the answer they expect.','The screen clicks and goes quiet.',{happiness:-3,suspicion:-3}),
     card('delay','Let the question hang','Wait for the screen to ask again.','It repeats the question in exactly the same voice.',{freedom:3,suspicion:9},true)]}
);

story[3].push(
  {part:'Walk home', title:'An old clipping', image:'stairs',
   line:'Behind a loose corner of your building’s noticeboard is a clipping that contradicts today’s broadcast. A step creaks overhead.',
   cards:[withPaper(card('discardClipping','Dispose of the clipping','Drop it into the waste bin.','The clipping settles face down.',{freedom:-5,suspicion:-7}),'bin'),
     withPaper(card('keepClipping','Hide the clipping','Fold the evidence into your pocket.','You fold it along the date so you won’t forget.',{freedom:5,suspicion:9,retain:'Old Clipping'},true),'pocket')]},
  {part:'Walk home', title:'The knock', image:'stairs',
   line:'Three knocks on the building’s outer door. You’re the closest person to the latch. Someone asks you to let them in.',
   cards:[card('open','Open immediately','Answer before they ask again.','The handle feels colder than it should.',{happiness:-4,suspicion:-5}),
     card('hold','Ask who’s there','Make them give you a name.','For a moment there is no answer.',{freedom:4,suspicion:8},true)]}
);

const paperTargets = {tube:'Dispatch tube',bin:'Trash',pocket:'Private folder'};
const paperIcons = {
  tube:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  bin:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  pocket:'M3 19V5h7l2 3h9v11Z'
};

const dreams = {
  golden:{title:'The Golden Country',name:'The Golden Country',points:[[25,30],[76,25],[51,82]],
    lines:['Grass brushing against your ankles.','Someone laughing just out of sight.','Sunlight warm enough to make you stop walking.'],
    ending:'You remember how it felt to stand somewhere without being told where to look.'},
  voice:{mode:'radio',title:'A voice in the field',name:'A Voice in the Field',points:[[22,60],[72,66],[48,22]],
    lines:['A sleeve brushing past yours.','A voice saying your name.','A pause before you answered.'],
    ending:'Someone once said your name without asking you for anything.'},
  order:{mode:'sequence',title:'The morning before',name:'The Morning Before',
    ending:'For a moment you remember an ordinary morning, from beginning to end.'}
};

const signals = [
  {station:2,motif:'keys',message:'Wait for me by the gate.'},
  {station:3,motif:'cups',message:'I remember the lane.'},
  {station:4,motif:'candles',message:'I left it where we used to sit.'},
  {station:6,motif:'windows',message:'You used to hum when you were thinking.'},
  {station:7,motif:'stones',message:'There was a field beyond the wall.'},
  {station:8,motif:'buttons',message:'I remember you were there.'}
];

const morningMemories = {
  ordinary:['A kettle whistles before anyone speaks.','You step outside and let the door close.','Someone waves as you turn the corner.'],
  jules:['A kettle whistles before anyone speaks.','Jules waits by the gate while you put your coat on.','You both turn the corner without looking back.']
};

const rebellionByCard = {
  correct:2, pocketProgram:2, step:1, skip:1, diary:2, glance:1, showOriginal:2,
  keepNote:2, delay:1, refuse:2, keep:2, connect:2, coverJules:2, keepClipping:2, hold:1
};
const tuning = {watchedAbove:45,strainBelow:15,rebellionForToken:2,
  dreamFreedom:10,dreamHappiness:10,dreamFloor:5};
