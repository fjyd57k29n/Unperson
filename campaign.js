// Campaign additions and the consequences that do not fit into a normal day.
for (const [key,file] of Object.entries({
  practice:'practice-desk',lowMood:'low-mood',contact:'contact-workshop',press:'printing-cellar',
  canteen:'empty-canteen',courtyard:'courtyard-wall',van:'van-street',room:'room-101',
  obrien:'interrogator',bridge:'dream-bridge'
})) sceneArt[key] = 'assets/' + file + '.webp';

const partsByLocation = {practice:'Training',contact:'Repair shop',press:'Printing cellar',
  canteen:'Canteen',courtyard:'Courtyard',van:'On the street',stairs:'Walk home'};
const beat = (title,image,line,cards,part=partsByLocation[image] ?? 'Work') => ({title,image,line,cards,part});
const gate = (choice,requires) => ({...choice,requires});
const paper = (name,destination,choice) => withPaper(choice,{name,destination});

story[0] = [
  beat('Practice desk','practice','The clerk slides a sample form toward you. “This is a practice record. Put it in a tray and submit when you’re satisfied. No one keeps what you do here.”',[
    paper('Practice form','tube',card('testTube','Try the dispatch tube','Practice filing a form for someone else to read.','The tube carries the practice form to the next desk.')),
    paper('Practice form','bin',card('testBin','Try the trash','Practice destroying a form.','The clerk empties the practice bin.')),
    paper('Practice form','pocket',card('testFolder','Try the private folder','Practice setting a form aside for yourself.','The clerk hands you the form back. You can move a paper again until you submit.'))
  ],'Training'),
  beat('One thing to remember','practice','“People will tell you what a choice costs,” the clerk says. “They don’t always know what it will cost you.”',[
    card('askTraining','“What should I look for?”','Ask how the game shows a consequence after you act.','“Watch what changes in the room and how you feel after you act. That’s all the information anyone gets.”'),
    card('leaveTraining','“I’m ready.”','Move on to the vocabulary exercise.','The clerk slides the last practice sheet across the desk.')
  ],'Training'),
  beat('An approved word','practice','The final exercise is a Newspeak correction. The sample reads, “The worker was afraid.” In the margin, the clerk has written, “Replace the description with an approved judgment: ungood.”',[
    card('practiceApproved','Write “ungood”','Use the word the exercise approves. The form will no longer say what the worker felt.','The clerk stamps the sample. “The report is shorter now. It says what we need it to say.”'),
    card('practicePlain','Leave “afraid”','Keep the difference between feeling fear and doing something wrong. This is a sample, and neither answer goes on your record.','The clerk sets the sample down. “In a real file someone would ask why you needed that particular word.”')
  ],'Training')
];

function expandBeat(day,index,copy,additional=[]) {
  const scene = story[day][index];
  scene.cards = scene.cards.map(choice => copy[choice.id] ? {...choice,detail:copy[choice.id]} : choice);
  scene.cards.push(...additional);
}
expandBeat(1,0,{
  chantForced:'The row is already standing. Say the words and disappear into the chorus. You know what it costs to hear your own voice saying them.'
},[
  card('bareChant','Mouth the words','From the telescreen you’ll look like everybody else. The person beside you might notice that they can’t hear you.','You let everyone else supply your voice. Afterward, the woman beside you waits for you to leave first.',{freedom:-6,happiness:-5,suspicion:5},true)
]);
expandBeat(1,1,{
  correct:'The revision still goes to dispatch. Keep proof of yesterday’s number, and give any officer who searches you something they can hold.',
  destroyOriginal:'Remove the danger of carrying a second copy. Once the original is gone, you’ll have only your memory if someone asks what changed.'
});
expandBeat(1,2,{
  enjoy:'Give the attendant a reason to look at the next name. You’ll have to describe a pleasure you didn’t feel.'
},[
  card('askCenter','Ask about the music','Talk about one thing you actually liked. The attendant asked a yes-or-no question, and answering your own question may draw attention.','You ask who played the piano. The attendant almost smiles before glancing down at the list.',{freedom:-5,happiness:3,suspicion:6},true)
]);
expandBeat(1,3,{
  discardProgram:'If your bag is checked, this drawing can’t be held against you. You may never see another copy.',
  pocketProgram:'Keep a drawing nobody asked for. If someone finds it, you’ll have to explain why it mattered.'
});
expandBeat(1,4,{
  wait:'Keep your place in the line and let the loudspeaker decide when you can leave. The person behind you has been shivering for minutes.',
  step:'Step far enough to see if the road is clear. You give everyone an excuse to move, and a telescreen an excuse to remember you.'
},[
  card('offerScarf','Offer the stranger your scarf','Help someone without leaving the line. You’ll make a small human connection and walk home cold.','You hold out the scarf. They take it with both hands. The light changes before either of you can speak.',{freedom:-1,happiness:6})
]);
expandBeat(2,1,{
  chant:'Match the voices around you and get to your desk unnoticed. Another line you disagree with will sound as though it came from you.',
  skip:'Keep the line out of your mouth. People nearby might hear the gap, even if the telescreen doesn’t.'
},[
  card('echoNeighbor','Follow the quieter voice','Let someone else set your pace. You’ll feel less alone, but it will be clear to anyone watching whose lead you took.','Someone two places over breathes in at the wrong moment. This time you breathe with them.',{happiness:4,suspicion:5})
]);
expandBeat(2,2,{
  work:'Keep your hands busy until your supervisor returns. You’ll have less to explain and no private record of what happened.',
  diary:'Write a version you can trust later. A diary also gives a search something concrete to turn up.'
},[
  card('takeLunch','Take the full lunch break','Leave your terminal long enough to taste your food. Your supervisor can mark how long the desk was empty.','The soup is thin. You sit long enough to find one piece of potato and eat it slowly.',{freedom:2,happiness:7,suspicion:4})
]);
expandBeat(2,3,{
  away:'Give Jules no reason to repeat your words. You also give them no reason to trust you.',
  glance:'Confirm the number changed without putting the proof in anyone else’s hands. Jules may believe you, or may need more.',
  showOriginal:'Give Jules something you couldn’t prove with words. If they are being watched, both of you can be made to account for the paper.',
  accuseJules:'End the conversation on your terms. Jules will know you’re willing to use the Party to keep your own hands clean.'
});
expandBeat(2,4,{
  discardNote:'Erase the handwriting before someone traces it. You’ll lose whatever connection the note represents.',
  keepNote:'Keep the only copy of a person’s words. The same handwriting could identify them if the paper is found.'
});
expandBeat(2,5,{
  deny:'Give the telescreen a clean answer. If someone saw you, your denial is now another thing they can check.',
  delay:'Hold on to what happened a little longer. The pause itself will go into the record.'
},[
  card('halfTruth','Say you saw someone on the stairs','Offer a fact without a name. It may satisfy the screen, or it may give it a reason to ask again.','The screen says, “A witness may be called.” It never tells you who.',{freedom:1,happiness:-1,suspicion:3})
]);
expandBeat(3,1,{
  chant:'Leave the smallest possible gap between your voice and the room. The routine costs you a little more every time.',
  skip:'Leave one space where your own words might go. A missing line can be heard as clearly as a spoken one.',
  praise:'Get ahead of anyone who doubts you by giving them more praise than they asked for. Someone in the room will think you mean it.',
  slogan:'Use words that require no personal claim. You get through the ritual, but say nothing you’d be willing to repeat alone.',
  refuse:'Make your refusal visible. Anyone who was afraid to stop clapping will have seen someone do it, including the person taking names.'
});
expandBeat(3,2,{
  double:'Keep both versions in your head and give the Ministry the version it wants. Getting through the shift means carrying the contradiction home.',
  keep:'Leave a small hole in the approved record. A blank can outlast an altered sentence, but the tray keeps track of whose work was incomplete.'
},[
  card('copyPrivate','Copy one line from memory','Leave an approved record and keep a private one. Two versions are harder to explain than one unfinished page.','You leave both versions in the tray for one breath, then take yours.',{freedom:3,happiness:3,suspicion:9,retain:'Private Copy'},true)
]);
expandBeat(3,3,{
  away:'Keep this encounter short. If Jules covered for you, they will have to decide what your silence means.',
  connect:'Tell Jules what you remember in your own words. You can’t take the admission back after someone else has heard it.',
  coverJules:'Agree on a story that protects both of you. It asks you to repeat another lie, this time for someone you care about.',
  turnOnJules:'Give the questioning officer a better target. Jules will understand who supplied the name.',
  leaveJulesAlone:'Offer a small assurance. Jules has to take your word for it, and you cannot insist that they do.'
});
expandBeat(3,4,{
  discardClipping:'Lower the risk of a search finding proof. The clipping is also evidence of something that will get harder to say aloud.',
  keepClipping:'Keep a date that contradicts the broadcast. If a search turns it up, your own drawer will testify against you.'
});
expandBeat(3,5,{
  open:'Keep the person on the other side from asking a second time. Opening quickly means you don’t get to know who is there first.',
  hold:'Make them give you a name through the door. You gain a moment to think and leave them one more thing to remember about you.'
},[
  card('quietDoor','Leave the latch on and answer','Let the visitor hear your voice without letting them in. You can still decide what to do after they answer.', 'A breath on the other side. Then the footsteps begin again.',{freedom:1,happiness:-2,suspicion:3})
]);

for (let day=1;day<=5;day++) {
  const scenes = [
    beat('A sweet enough thing','stairs','On your landing, you unwrap a small piece of sugar you’ve been saving. A neighbor is leaning against the railing.',[
      card('shareSugar','Break it in two','Take a smaller share and give the other half to someone who hasn’t asked. They’ll remember where you stopped if anyone asks.','You hear them unwrap their half as you turn toward your door.',{freedom:1,happiness:8,suspicion:2}),
      card('keepSugar','Save it for when you get inside','Take the whole comfort with you. The neighbor doesn’t have to know what you were about to offer.','You fold the wrapper shut again. For once there’s something waiting for you when you get in.',{freedom:-1,happiness:6})
    ],'Walk home'),
    beat('An extra cup','stairs','A neighbor on the landing has brought a kettle out while the pipes warm up. There’s enough for one extra cup.',[
      card('takeTea','Drink it here','Give yourself an extra minute. The neighbor keeping the kettle won’t get the last cup.','The tea warms your hands before you taste it.',{freedom:-1,happiness:7}),
      card('offerTea','Leave it for the neighbor','Give someone a small kindness without asking for a name. You will go home without a cup.','The neighbor raises the cup toward you after they think you’ve stopped looking.',{freedom:2,happiness:4,suspicion:2})
    ],'Walk home'),
    beat('A small tune','stairs','A tune comes into your head as you wait in the stairwell. You can’t remember when you learned it.',[
      card('humTune','Hum it once','Give the tune a life outside your head. Anyone close enough to hear it may wonder where it came from.','You lose the last note, then find it on the second try.',{freedom:2,happiness:7,suspicion:4},true),
      card('saveTune','Remember it silently','Keep the comfort private. You’ll have to trust yourself to remember the last note tomorrow.','You hold the tune without moving your lips.',{freedom:-1,happiness:4})
    ],'Walk home'),
    beat('Bread for later','stairs','Someone has left two fresh rolls in the shared basket by the stairs for tomorrow. For once the landing smells like bread.',[
      card('takeRoll','Take one roll','Eat something while it is still warm. Whoever counts the rolls in the morning may notice the gap.','You eat half on the stairs and put the rest away for morning.',{freedom:1,happiness:8,suspicion:5},true),
      card('leaveRoll','Leave both rolls','Keep tomorrow’s ration intact. Stay for a moment with the smell, then go home hungry.','You stand by the basket a little longer than you need to.',{freedom:-2,happiness:3})
    ],'Walk home'),
    beat('A clean page','stairs','One clean page remains on the shelf by the entry hall lamp. You could do something with it that nobody has told you to do.',[
      card('drawWindow','Draw a window you remember','Spend the page on a memory you can hold. The drawing may be hard to explain if someone goes through your things.','The window comes out crooked. You recognize it anyway.',{freedom:2,happiness:7,suspicion:4,retain:'Window Sketch'},true),
      card('savePage','Save it for someone else','Leave yourself an ordinary comfort to come back to. Nothing on the page will outlast you tonight.','You smooth the corner and put it back.',{freedom:-1,happiness:4})
    ],'Walk home')
  ];
  story[day].push(scenes[day-1]);
}
Object.assign(rebellionByCard,{bareChant:1,askCenter:1,echoNeighbor:1,copyPrivate:2,humTune:1,drawWindow:1});

story[3].push(
  beat('A word to strike out','stairs','The terminal in the building’s lobby holds one last report for your shift. It uses the same phrase as the practice sheet: “The worker was afraid.” This time the form has a name on it. A Newspeak circular asks you to replace “afraid” with “ungood.”',[
    card('fileNewspeak','Enter “ungood”','File the approved judgment. Anyone reading it later can see a fault, but won’t know whether the worker was afraid, ill, or angry.','The machine accepts the correction. You try to remember who had been afraid.',{freedom:-3,happiness:-2,suspicion:-4,languageRecord:'approved'}),
    card('keepPlainWord','Keep “afraid” in the report','Leave a specific feeling in the public record. Your operator number will remain attached to the uncorrected line.','The type stays where it was. You read the line once more before sending it on.',{freedom:3,happiness:2,suspicion:8,languageRecord:'plain'},true),
    card('leaveWordBlank','Strike out the word and leave a gap','Avoid writing a judgment about the worker. You also leave the next reader with no way to know what the worker felt.','The sentence passes through the machine with a gap large enough to notice.',{freedom:1,happiness:-3,suspicion:3,languageRecord:'blank'})
  ],'Walk home')
);
Object.assign(rebellionByCard,{keepPlainWord:2,leaveWordBlank:1});

story[6] = [
  beat('The repair shop','contact','A notice promises repairs while you wait. The door is unlocked and the workbench light is on. A woman behind it asks if you know who printed yesterday’s leaflet.',[
    card('askContact','Ask who she works with','Find out whether the leaflet is part of a group. Saying more may put your face in a record you won’t see.','“No one works for me,” she says. “A few people have agreed to work with me.”',{freedom:3,happiness:2,suspicion:5}),
    card('testContact','Ask her to name one thing they’ve done','Find out what these people actually do. Your skepticism may keep you alive, but they have reasons to be skeptical of you too.','“We kept one door from being knocked on,” she says. “I don’t have a better answer than that.”',{freedom:2,happiness:-2,suspicion:2})
  ],'Morning'),
  beat('An invitation','contact','“We need somebody who can carry a sheet out of the Ministry,” she says. “You can say no. If you say yes, someone else will start depending on you.”',[
    card('joinNetwork','“Tell me where to take it.”','Join the group and accept work that helps someone you may never meet. From today, the people who rely on you can be hurt by your mistakes.','She draws a gate on the back of a receipt. “Burn this after you learn the way.”',{freedom:7,happiness:5,suspicion:12,network:'member'},true),
    card('helpOnce','“I can do one thing. I can’t promise more.”','Help without joining. You’ll have less protection from the group and fewer people exposed if you’re caught.','She tears the receipt in half. “One thing is still something.”',{freedom:4,happiness:2,suspicion:6,network:'contact'},true),
    card('declineNetwork','“Leave me out of it.”','Keep the group out of your life. The next person they ask will have to make this choice alone.','“I will,” she says. She waits until you leave to switch off the workbench light.',{freedom:-3,happiness:-3,suspicion:-7,network:'refused'})
  ]),
  beat('An address on a receipt','contact','The woman has left the receipt beside an ordinary repair order. An address is tucked into the fold.',[
    paper('Marked receipt','pocket',card('keepReceipt','Keep the address','Leave yourself a way back to the shop. A search could put everyone at the address at risk.','You tuck the address inside a page no one has asked for yet.',{freedom:4,happiness:2,suspicion:9,retain:'Contact Address'})),
    paper('Marked receipt','bin',card('burnReceipt','Destroy the address','Protect the people behind the door. If you forget the way, you may have no way to ask for help.','You rub the ash out until it looks like the dust under the workbench.',{freedom:1,happiness:-2,suspicion:-4}))
  ])
];

story[7] = [
  beat('The wrong edition','press','Before dawn, you come across a proof that names three people the Ministry erased. The print is still wet. There is enough time to decide what it should say before anyone makes a copy.',[
    gate(card('printNames','“Print the names as they were.”','Give each person back a name. The words will travel farther than you can control, and the people who print them are exposed.','A hand pulls the press down. The names come out sharper than you expected.',{freedom:6,happiness:3,suspicion:11,printedNames:true},true),'organized'),
    card('holdEdition','“Wait. Ask the families first.”','Let the people left behind choose what to share. Delay also gives the Ministry a day to destroy the proof.','The proof stays in the drawer. Somebody brings a chair over so you can wait together.',{freedom:2,happiness:4,suspicion:3},true),
    card('leaveEdition','Leave the proof under its cover','Keep the page intact without taking responsibility for it. The Ministry’s version will reach the streets first.','You put a weight on the cover. By afternoon, you wish you’d read the third name again.',{freedom:-2,happiness:-5,suspicion:-5})
  ],'Morning'),
  beat('The paper trail','press','A separate proof shows where the copies came from. Even if the edition never runs, this sheet still points to a door.',[
    paper('Printer’s proof','bin',card('eraseTrail','Destroy the proof','Protect the printer by giving up a document that could show how the names were recovered.','The last thing you can read through the tear is the printer’s address.',{freedom:2,happiness:3,suspicion:-5})),
    paper('Printer’s proof','pocket',card('keepTrail','Keep the proof','Save the evidence. If someone searches your things, the printer’s door is as vulnerable as your own.','The ink rubs onto your thumb. It stays there through the next three washes.',{freedom:5,happiness:-3,suspicion:10,retain:'Printer’s Proof'}))
  ]),
  beat('The last good copy','press','Someone has put a clean sheet aside. There is a line of daylight at the top of the cellar stairs.',[
    card('shareCopy','Read it aloud to one person','Give the words a witness without making another copy. The person who hears them has to decide what to do with them too.','Halfway through, you realize they know the last name before you say it.',{freedom:3,happiness:6,suspicion:5},true),
    card('leaveCopy','Leave it where it can be found','Make the words available without identifying a reader. You won’t know whether it reaches someone who needs it.','You leave the clean copy under a bent nail, low enough for a child to see.',{freedom:2,happiness:-2,suspicion:1})
  ])
];

story[8] = [
  beat('One bowl too many','canteen','The canteen has shut. Beside the window is the bowl the missing clerk always used. No one has taken the spoon out of it.',[
    card('keepBowl','Sit with the bowl for a minute','Let yourself grieve in a place where someone might see you. You won’t be able to claim you never knew her.','You turn the spoon over. Someone has scratched a tiny flower into the handle.',{freedom:3,happiness:-2,suspicion:6},true),
    card('clearBowl','Wash the bowl and put it away','Make it harder for an officer to ask why the place was kept. Tomorrow you may wish you’d left one thing as she left it.','You wash it twice. There wasn’t anything on it the first time.',{freedom:-3,happiness:-5,suspicion:-6})
  ],'Morning'),
  beat('The person at the door','canteen','Someone is waiting for news of the missing clerk. They’ve brought her coat. They ask whether they should keep waiting.',[
    card('tellGrief','“I don’t think she’s coming back.”','Offer the most honest answer you have. You don’t have enough proof to make it certain.','They fold the coat again. “Thank you for saying what you think.”',{freedom:4,happiness:-4,suspicion:5},true),
    card('waitGrief','“I’ll wait here with you.”','Give them company instead of an answer. Being seen together leaves both of you with a question to explain.','You move a chair with your foot. They sit down without taking their coat off.',{freedom:2,happiness:7,suspicion:7},true),
    card('leaveGrief','“I haven’t heard anything.”','Leave the person free to hope and yourself free to go. It will be easier to get home before curfew.','They nod politely, as though you’ve returned something that wasn’t yours.',{freedom:-2,happiness:-6,suspicion:-5})
  ]),
  beat('What can be carried','courtyard','At the gate, there is space for one small parcel. If the group gets through, they can take it to someone who can use it.',[
    gate(card('sendParcel','Leave a parcel for the group','Give the people beyond the gate something useful. An officer could follow the parcel back to the person who left it.','You listen until the gate opens and closes again.',{freedom:5,happiness:3,suspicion:10,parcel:true},true),'organized'),
    card('foodParcel','Leave food instead','Help whoever comes through next without asking them to carry evidence. The people waiting for a record will have to wait longer.','You leave the bread wrapped so it won’t take on the rain.',{freedom:2,happiness:5,suspicion:3},true),
    card('keepParcel','Carry it home','Keep the evidence in your control and your name away from the gate. No one on the other side gets to decide what it’s worth.','It isn’t much heavier than before. You feel the difference anyway.',{freedom:-2,happiness:-3,suspicion:-4})
  ])
];

story[9] = [
  beat('The gate in the wall','courtyard','The person with the key can get one other person through the service gate before curfew. They ask who should go.',[
    gate(card('guideEscape','Give the place to the courier','Let someone else get out with what they know. Your own route home will be the one they already watch.','You watch the courier through the gap until the brick takes them out of sight.',{freedom:6,happiness:2,suspicion:12,savedCourier:true},true),'organized'),
    card('offerGate','Give the place to a stranger','Use the opening to help a person whose name you don’t know. You won’t be able to tell if they reached the next street.','They turn once to check that you meant them.',{freedom:4,happiness:3,suspicion:8,savedCourier:true},true),
    card('closeGate','Close the gate quietly','Keep your name out of the crossing and preserve the gate for another night. Tonight someone will have to turn back.','You listen to the bolt settle and know why it is so well oiled.',{freedom:-4,happiness:-5,suspicion:-6})
  ],'Morning'),
  beat('A place for the record','courtyard','There’s an empty brick cavity under the gate. A list of addresses could fit inside. The rain is working its way down the wall.',[
    paper('Address list','pocket',card('saveAddresses','Keep the list','Keep a way to find the people still in town. If you are stopped, the list can lead someone else to them.','You tuck the list away before the ink can run.',{freedom:5,happiness:-2,suspicion:10,retain:'Address List'})),
    paper('Address list','bin',card('loseAddresses','Destroy the list','Make the addresses harder to trace. Some of the people on it may be impossible to find again.','You rub the last number against the wet brick until there is no way to read it.',{freedom:2,happiness:-4,suspicion:-5}))
  ]),
  beat('A light for someone else','courtyard','One lamp is still lit in the courtyard. A dark window across the way was meant to answer it.',[
    card('holdSignal','Keep the lamp burning','Give someone time to answer. A lamp at this hour can also tell an officer exactly where to look.','You set the lamp down instead of holding it. The warmth goes out of your hands first.',{freedom:3,happiness:5,suspicion:6},true),
    card('endSignal','Put the lamp out','Protect whoever might answer by giving them no signal to follow. You will never know whether they were waiting.','After you blow it out, you find that the room has another window you never noticed.',{freedom:-2,happiness:-4,suspicion:-5})
  ])
];

story[10] = [
  beat('The last ordinary morning','canteen','You are early enough to hear someone setting bowls out. For a minute it sounds like every other morning. Then they take one of the bowls away.',[
    card('speakLast','Speak the missing name','Give the room a name it will be asked to forget. You have no way to know who will repeat it later.','Someone across the room puts the bowl back.',{freedom:5,happiness:2,suspicion:8},true),
    card('holdLast','Keep the name to yourself','Keep one person’s memory private. You’ll leave the others to decide whether the empty place was always empty.','You say the name silently until the sound of the bowls stops.',{freedom:-2,happiness:-3,suspicion:-4})
  ],'Morning'),
  beat('An envelope without a stamp','courtyard','You have time to leave one envelope behind. It can tell someone what you remember, or stay empty so that no one can find proof in it.',[
    card('leaveRecord','Leave your account','Give whoever finds it a version that belongs to you. It will put a burden on them as soon as they read it.','You leave the flap open. You don’t want whoever finds it to have to tear anything.',{freedom:6,happiness:2,suspicion:8,leftRecord:true},true),
    card('leaveEmpty','Leave the envelope empty','Give an officer nothing useful and give a reader nothing to hold on to. Silence may protect them, if they understand it.','You set it where an open letter would have gone.',{freedom:-4,happiness:-3,suspicion:-6})
  ]),
  beat('The street goes quiet','van','A van pulls in beside you. Two men step out. You have time to decide where to put your attention before they take you off the street.',[
    card('lookBack','Look back at the windows','Let the people watching know that you saw them. You won’t be able to recognize the men by their faces later.','You remember one person stepping back from the glass. The van door closes before you see who.',{freedom:4,happiness:-4},true),
    card('lookAtOfficer','Look at the man who takes your arm','Try to remember who he is. You’ll miss the last thing the street might have shown you.','He looks like someone who could have been waiting for a bus. That is the last ordinary thing you think.',{freedom:1,happiness:-6}),
    card('rememberJules','Think of the last thing Jules said','Hold a voice in mind while you can still hear the street. You’ll give the men no words to answer.','You repeat the voice silently until it is louder than the engine.',{freedom:2,happiness:1,heldJules:true})
  ],'On the street')
];

Object.assign(rebellionByCard,{
  joinNetwork:2,helpOnce:2,keepReceipt:1,printNames:2,holdEdition:1,keepTrail:2,shareCopy:2,
  keepBowl:1,tellGrief:2,waitGrief:2,sendParcel:2,foodParcel:1,guideEscape:2,offerGate:2,
  saveAddresses:2,holdSignal:1
});

const strainScenes = {
  happiness:beat('The room has gone cold','lowMood','You stop with a cup you haven’t touched. You can still hear the voices from the briefing. You can’t carry on at the same pace.',[
    card('strainRest','Sit down and drink something warm','Take enough time to recover. Someone will notice how late you are to the next checkpoint.','The cup is warm enough to hold with both hands. When you stand, you are late.',{happiness:12,suspicion:6}),
    card('strainPush','Keep moving','Stay on time at the cost of what little energy you have left. Getting through the next room may mean doing whatever is asked.','You get there on time. You let the first instruction decide what you do next.',{happiness:-2,freedom:-7})
  ],'Rest'),
  freedom:beat('The form you cannot leave blank','obrien','A supervisor has noticed you no longer speak until someone tells you to. They hand you a form and ask you to confirm that the extra supervision is helping.',[
    card('strainSign','Sign for the supervision','Get out of the room quickly. The signature gives the supervisor something to point to the next time they ask.', 'Your name is smaller than you meant it to be.',{freedom:-3,happiness:-5,suspicion:-5}),
    card('strainRefuse','Leave your name off the form','Recover a small piece of control. The supervisor keeps both the form and the memory of your refusal.','You slide the form back without signing. You hear them staple it to something else.',{freedom:11,happiness:-2,suspicion:8})
  ],'Work')
};

const campaignDreams = {
  6:{id:'bridgeDream',title:'Three things to carry',image:'bridge',mode:'pair',intro:'Find the memory that belongs with each object.',
     pairs:[['A pencil','A number you were told to erase'],['A cup','Warmth between both hands'],['A key','A door someone opened for you']],
     ending:'You reach the other side with your hands closed around nothing. You can still feel the things you carried.'},
  7:{id:'pressDream',title:'The missing letters',image:'press',mode:'spell',intro:'Put the loose letters back in the word the press left unfinished.',
     word:'HOME',letters:['E','H','O','M'],ending:'The letters are backward in the press. You can read them anyway.'},
  8:{id:'bowlDream',title:'A place at the table',image:'canteen',mode:'arrange',intro:'Set a place for someone who is no longer here. Pick up each object, then set it down where its shape fits. A wrong placement will wake you before the memory returns.',
     pieces:['Water','Bread','Bowl'],ending:'The chair is still empty. For the length of the dream, there was a place for them.'},
  9:{id:'gateDream',title:'The map without streets',image:'courtyard',mode:'route',intro:'Draw a path between the two lights. A route can touch each stepping stone only once.',
     map:[[1,3],[0,2,4],[1,5],[0,4],[1,3,5],[2,4]],ending:'You can’t see the street on the other side. You can see enough of the way to start.'}
};
for (const [day,data] of Object.entries(campaignDreams)) {
  dreams[data.id] = {...data,name:data.title};
  dreamByDay[day] = data.id;
  dreamButtons[data.id] = 'Dream: ' + data.title;
}

expandBeat(4,0,{
  sayName:'Make the room acknowledge who is absent. The Ministry will know which name you chose to say out loud.',
  takeCoat:'Leave something of hers where people can see it. If the chair is removed, you will have helped mark which one was hers.',
  keepWorking:'Keep your work ordinary for another day. Her coat will still be there whenever you look at the screen.'
});
expandBeat(4,1,{
  saveList:'Preserve evidence the household could use. A search could turn their names up before you can warn them.',
  destroyList:'Delay the removal for one night. You’ll destroy the proof of who gave the order at the same time.',
  sendList:'Pass the list on and keep it out of your hands. Someone down the tube will use it to decide which door to knock on.'
});
expandBeat(4,2,{
  listenJules:'Let Jules talk about their brother in their own time. You’ll be on the landing long enough for the neighbors to notice.',
  sitJules:'Make it clear that you came to see Jules. You can’t return to the distance you had before by pretending it meant nothing.',
  giveSpace:'Leave before you say more than you’re ready to. Jules will be left to decide whether you meant to protect them or yourself.',
  ownHarm:'Name what you did without asking to be forgiven. Jules may hear you and still never trust you with their address again.'
});
expandBeat(4,3,{
  offerHelp:'Offer to go with Jules if they ask. You take on some of the risk and agree to turn back if they change their mind.',
  privateTruth:'Say what the day cost you. You’ll give Jules something personal they can hold on to, or repeat.',
  needTime:'Keep yourself from making a promise you can’t carry. Jules may stop asking if you’ll ever be ready.',
  respectDistance:'Honor the distance Jules asked for. This might be the last time you can tell them why you came.',
  answerThreat:'Show Jules you can use what you know. They will have more reason to act before you do.'
});
expandBeat(4,4,{
  waitWithChild:'Give her some company without offering false hope. Curfew will draw closer while you sit.',
  sayTomorrow:'Get her off the landing tonight. You don’t know whether there will be anyone for her to find tomorrow.'
});
expandBeat(5,0,{
  answerName:'Give someone permission to remember. Their reaction may make both of you easier to pick out.',
  answerPledge:'Get through the briefing without giving anyone a reason to speak. The woman beside you will hear what you chose.'
});
expandBeat(5,1,{
  keepStatement:'Preserve the accusation as evidence. If it turns up in a search, it still has Jules’s name on it.',
  destroyStatement:'Remove Jules’s name from this copy. If another one appears, you will have nothing to show who wrote the first.',
  sendStatement:'Give dispatch a statement without your signature. The name they can act on is still there.'
});
expandBeat(5,2,{
  stayFriends:'Offer Jules a place to come back to. You’ll be responsible for keeping that offer even when opening the door feels dangerous.',
  sayLove:'Give Jules a chance to answer honestly. Whatever they say, you will both have heard what you mean.',
  sayGoodbye:'Leave without a promise you can’t keep. Jules may have been waiting for you to give them a reason to stay.',
  apologizeJules:'Accept that Jules can believe your apology and still keep you out of their life.',
  blameJules:'Leave with the explanation that asks the least of you. Jules will have to carry what you refuse to own.'
});
expandBeat(5,3,{
  leaveLight:'Tell someone there is a door they can knock on. An officer can use the same light to find it.',
  darkenRoom:'Make it harder for anyone to see you’re home. Someone looking for you will have to decide whether to knock anyway.'
});
