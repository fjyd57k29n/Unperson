// Additional scenes, relationship choices, and dreams for the five-day demo.
story[4] = [
  {part:'Morning', title:'The coat on the peg', image:'office2',
   line:'The clerk who used to bring you tea is absent. Her coat is still on the peg. At nine, someone carries away the peg and leaves the coat folded on the floor.',
   cards:[
     card('sayName','Ask for her by name','Make the room hear the question.','Your supervisor tells you there has never been anyone by that name on this floor. You put the coat on her chair anyway.',{freedom:4,happiness:-3,suspicion:10},true),
     card('takeCoat','Leave the coat on her chair','Make a small place for someone the Ministry has erased.','By lunch the chair is gone too.',{freedom:2,happiness:-2,suspicion:4},true),
     card('keepWorking','Keep your eyes on the figures','Let the moment pass.','You can still see the coat in the reflection of the screen.',{happiness:-5,suspicion:-3})
   ]},
  {part:'Work', title:'A missing household', image:'office1',
   line:'A removal list comes across your desk. One entry is marked “household of the missing clerk.” You know which door the officers will knock on tonight.',
   cards:[
     withPaper(card('saveList','Keep the removal list','Carry the names out with you.','You fold the list so the names are on the inside.',{freedom:6,happiness:-2,suspicion:12,retain:'Removal List'}),{name:'Removal list',destination:'pocket'}),
     withPaper(card('destroyList','Destroy the removal list','Delay the removal and lose the proof.','Someone will eventually print it again. For tonight, the names are gone from this desk.',{freedom:4,happiness:2,suspicion:8,delayedRaid:true}),{name:'Removal list',destination:'bin'}),
     withPaper(card('sendList','File the list','Send it to dispatch for processing.','You hear the tube hiss. For the first time you think about where it ends.',{freedom:-5,happiness:-7,suspicion:-8}),{name:'Removal list',destination:'tube'})
   ]},
  {part:'Walk home', title:'What Jules remembers', image:'stairs',
   line:'Jules: “My brother used to save the crusts from his lunch. We fed them to the birds on this landing. After they took him I kept bringing bread for a week. I didn’t know what else to do.”',
   hostileLine:'Jules: “An officer came by last night. He asked whether I was frightened. I told him I was, and that I knew exactly who I was frightened of.”',
   cards:[
     {...card('listenJules','“Tell me about him.”','Stay and let Jules talk.','You: “Tell me what he was like before he worked here.”\nJules: “He was terrible at keeping secrets. Every birthday, he’d tell me where he hid my present. Then he’d pretend to be surprised when I found it.”\nYou wait until Jules is ready to go on.',{freedom:3,happiness:5,trustDelta:2},true),requires:'noFoe'},
     {...card('sitJules','“Can I stay a little longer?”','Say plainly that you want to be close.','You: “I came to see you. I don’t have another reason.”\nJules: “I was hoping you’d say that. Stay until the hall light goes out.”',{freedom:3,happiness:6,suspicion:4,trustDelta:1,close:true},true),requires:'trusted'},
     card('giveSpace','“I should leave you alone.”','End the conversation before it goes further.','You: “I should go.”\nJules: “I know. I’ve said that to myself all week.”',{happiness:-3,trustDelta:-1}),
     {...card('ownHarm','“You have a right to be angry.”','Acknowledge what you did.','You: “I put you in danger. I can’t take it back.”\nJules: “No. But you can stop asking me to pretend it didn’t happen.”',{freedom:1,happiness:-3}),requires:'foe'}
   ]},
  {part:'Walk home', title:'What we owe', image:'stairs',
   line:'Jules: “Do you ever think about the people we walk past? Sometimes I want to go back and ask them to tell me their names. Then I get home and I can’t even knock on my own neighbor’s door.”',
   hostileLine:'Jules has stopped on the next landing. “Don’t follow me. If I find out you’ve been speaking for me again, I’ll tell them everything I know about you.”',
   cards:[
     {...card('offerHelp','“I can knock with you.”','Offer to share the risk.','You: “I’ll go with you, if you ask.”\nJules: “All right. But if I change my mind halfway down the stairs, we turn around.”\nYou agree before asking which door.',{freedom:3,happiness:3,suspicion:4,trustDelta:1}),requires:'noFoe'},
     {...card('privateTruth','“I’m scared too. I’d still like you to stay.”','Let Jules see what the day cost you.','You: “I don’t know if either of us can make this safer. I know the room feels less empty when you’re in it.”\nJules: “I can stay a little while.”',{freedom:2,happiness:4,trustDelta:1,close:true}),requires:'trusted'},
     {...card('needTime','“I don’t know what I can offer you.”','Be honest about your limits.','Jules: “Then tell me that. I’ve had enough people promise things they know they won’t do.”',{happiness:-1}),requires:'noFoe'},
     {...card('respectDistance','“I’ll leave you alone.”','Honor the distance Jules has asked for.','You wait where you are until their footsteps are gone.',{freedom:1,happiness:-2}),requires:'foe'},
     {...card('answerThreat','“I know things about you too.”','Return the threat.','Jules: “Then I guess we’re both waiting to see who gets there first.”',{freedom:-2,happiness:-5,suspicion:5}),requires:'foe'}
   ]},
  {part:'Walk home', title:'A door left open', image:'street',
   line:'Downstairs, a child waits beside a flat with its door propped open. She has two cups of water. One is for whoever is coming back.',
   cards:[
     card('waitWithChild','Wait beside her','Let the child have company.','You take one cup when she offers it. Neither of you says who the other is for.',{freedom:2,happiness:-3,suspicion:4},true),
     card('sayTomorrow','Tell her to go home','Leave her with an answer you can’t promise.','You say, “Try again tomorrow.” She leaves both cups by the door.',{freedom:-2,happiness:-5,suspicion:-3})
   ]}
];

story[5] = [
  {part:'Morning', title:'The corrected names', image:'pledge',
   line:'The broadcast says no one was removed last night. A woman in the front row begins to say a name, then presses her lips together.',
   delayedLine:'The broadcast says no one was removed last night. Through the window, you see the missing clerk’s family slip into the early crowd. The paperwork bought them one night.',
   cards:[
     card('answerName','Say the name for her','Let one other person hear it.','You say it softly enough that it could be a mistake. The woman turns. For a moment her face changes.',{freedom:5,happiness:2,suspicion:9},true),
     card('answerPledge','Repeat the correction','Get through the briefing.','The woman looks straight ahead until the room empties.',{freedom:-3,happiness:-4,suspicion:-5})
   ]},
  {part:'Work', title:'A statement in your hand', image:'office2',
   line:'On your desk is a witness statement. Someone has already typed Jules’s name. Your signature line is blank. You can keep it as evidence, destroy it, or send it unsigned.',
   cards:[
     withPaper(card('keepStatement','Keep the statement','Take the Ministry’s accusation with you.','You slide the statement between two ordinary pages. It’s proof, if anyone is left to read it.',{freedom:6,happiness:-3,suspicion:12,retain:'Witness Statement'}),{name:'Witness statement',destination:'pocket'}),
     withPaper(card('destroyStatement','Destroy the statement','Take Jules’s name out of this report.','You tear off the typed name before the paper falls. You know they can type it again.',{freedom:5,happiness:2,suspicion:8,trustDelta:1}),{name:'Witness statement',destination:'bin'}),
     withPaper(card('sendStatement','Send it unsigned','Pass along a document that names Jules.','The tube accepts it without your signature. You had hoped that would make a difference.',{freedom:-6,happiness:-7,suspicion:-12,betray:true,sentStatement:true}),{name:'Witness statement',destination:'tube'})
   ]},
  {part:'Walk home', title:'The last landing', image:'stairs',
   line:'Jules: “There’s a space under the stairs where the telescreen can’t hear us. I’ve been standing there for ten minutes trying to decide what to say. What do you want me to know?”',
   hostileLine:'Jules: “I keep thinking about what I can say with you here. Tell me what you want me to hear, and then I’m leaving.”',
   statementLine:'Jules: “My name was on a statement this morning. The officer wouldn’t tell me who sent it. I didn’t need him to. Tell me what you want me to hear, and then I’m leaving.”',
   cards:[
     {...card('stayFriends','“You have a friend here.”','Offer a place to come back to.','You: “If you knock, I’ll open. Even if all you need is somewhere to sit.”\nJules: “Will you let me say his name there?”\nYou: “As often as you like.”',{freedom:4,happiness:6,suspicion:4,bond:'friend'}),requires:'trusted'},
     {...card('sayLove','“I think I’m in love with you.”','Give Jules a chance to answer for themself.','You: “I think I’m in love with you. You don’t owe me an answer.”\nJules: “I wanted to say it first. I’m afraid I’ll stop saying things I mean if I keep waiting until I’m safe.”\nJules reaches for your hand and waits. You take it.',{freedom:6,happiness:9,suspicion:6,bond:'lover'}),requires:'romance'},
     {...card('sayGoodbye','“I don’t want to make you a promise I can’t keep.”','Part without promising more than you can give.','Jules: “I wish you had. But I’d have known.”\nYou wait until Jules has reached the street before you let go of the railing.',{happiness:-5,bond:'distant'}),requires:'noFoe'},
     {...card('apologizeJules','“I was afraid. I hurt you anyway.”','Take responsibility for the damage.','You: “I’m sorry.”\nJules: “I believe you. I still can’t let you know where I live after tonight.”',{freedom:2,happiness:-5,bond:'foe'}),requires:'foe'},
     {...card('blameJules','“You’d have done the same.”','Leave Jules with the blame.','Jules: “That’s what you need to believe. I won’t help you believe it.”',{freedom:-3,happiness:-6,bond:'foe'}),requires:'foe'}
   ]},
  {part:'Walk home', title:'One light left', image:'street', farewell:true,
   line:'One lamp in the entry hall is still lit. Curfew is a minute away.',
   cards:[
     card('leaveLight','Leave your light on','Make the entrance visible from the street.', 'You leave it on. For a little longer, someone coming in from the street won’t have to feel for the door.',{freedom:4,happiness:2,suspicion:6},true),
     card('darkenRoom','Put the light out','Let the entrance go dark.','You turn out the lamp. The last stair disappears.',{happiness:-4,suspicion:-4})
   ]}
];

const confrontations = {
  first:{
    part:'Walk home',title:'A question in the corridor',image:'stairs',
    line:'An officer holds the stairwell door open with his shoe. “You’ve been getting home later. Someone told us you like to keep things. Would you like to tell me what they meant?”',
    cards:[
      card('complyOfficer','“I can account for my time.”','Let the officer direct the conversation.','You name the streets in the order he wants. He writes down one of them twice.',{freedom:-5,happiness:-4,suspicion:-12}),
      card('challengeOfficer','“Am I accused of something?”','Make him say why he stopped you.','“It would be easier for you,” he says, “if you didn’t wait to be accused.” He takes his shoe away.',{freedom:4,happiness:-2,suspicion:6},true),
      {...card('nameJules','“Ask Jules.”','Give the officer another name.','He makes a single mark. You understand from the way he closes the notebook that he’s finished with you for now.',{freedom:-6,happiness:-8,suspicion:-18,betray:true}),requires:'namedJules'}
    ]
  }
};

Object.assign(rebellionByCard,{
  sayName:2,takeCoat:1,saveList:2,destroyList:2,listenJules:1,sitJules:1,offerHelp:1,privateTruth:1,waitWithChild:1,
  answerName:2,keepStatement:2,destroyStatement:2,stayFriends:1,sayLove:2,leaveLight:1,challengeOfficer:2
});

Object.assign(dreams,{
  door:{mode:'path',title:'The house with three doors',name:'The House With Three Doors',image:'night',
    ending:'The house is gone when you wake. For a moment, you remember what it was like to be expected somewhere.'},
  echo:{mode:'echo',title:'A light across the road',name:'A Light Across the Road',image:'street',
    ending:'You wait in the dark. Across the road, a light comes on in reply.'}
});
const dreamByDay = [null,'golden','voice','order','door','echo'];
const dreamButtons = {golden:'Follow the memory',voice:'Follow the voice',order:'Piece together the morning',door:'Find the way home',echo:'Answer the light'};
const doorSteps = [
  {clue:'You remember the back door. The paint was blue where your hand touched it.',answers:['The brass door','The blue door','The white door'],correct:1},
  {clue:'You could always tell who was home by the kettle singing down the hall.',answers:['Follow the water pipes','Follow the footsteps','Follow the whistle'],correct:2},
  {clue:'They used to leave the kitchen light on for you when you were late.',answers:['Walk toward the light','Go back outside','Stay in the dark'],correct:0}
];
const lightSignals = ['Left window','Middle window','Right window'];
