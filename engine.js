// The game is replayed from a list of legal actions on every request. The UI and
// optional narrator cannot invent inventory, unlock a door, or skip the puzzle.
export const actions={
  lantern:'Take the lantern', study:'Enter the study', boat:'Inspect the boat',
  journal:'Read the logbook', drawer:'Search the desk', lock:'Inspect the lock',
  badcode:'Try another combination', open:'Enter 314', wrong:'Enter 341', wrong2:'Enter 143',
  climb:'Climb the stairs', fuel:'Fill the lamp', focus:'Align the lens',
  flash:'Flash a warning', beam:'Light the beacon', look:'Look around', hint:'Ask for a hint'
};
const locations=['The old pier','Keeper’s study','Lantern room','Dawn at sea'];
const openings=[
  'A ship sounds its horn beyond the reef. The lighthouse has gone dark. On the pier, a single lantern swings from a post. A path climbs to the keeper’s study.',
  'A logbook lies open on a salt-stained desk. Beneath it, a drawer sits slightly ajar. A brass lock with three numbered wheels bars the stairs.',
  'Wind tugs at the window frames. The beacon’s lamp is empty, and the great glass lens points inland. A second horn sounds, much closer now.',
  'The ship slips past the reef into open water.'
];
const stages=['Find a way inside','Open the stairway','Restore the light','Ship rescued'];
const initial=()=>({room:0,lantern:false,oil:false,clue:false,lock:false,unlocked:false,
  filled:false,aligned:false,ending:null,boat:false,turns:0,message:openings[0]});

function choices(s){
  if(s.ending)return [];
  if(s.room===0)return [...(!s.lantern?['lantern']:[]),'study',...(!s.boat?['boat']:[])];
  if(s.room===1){
    if(s.unlocked)return s.oil?['climb','journal','drawer']:['drawer','climb','journal'];
    if(s.lock && s.clue)return ['wrong','open','wrong2'];
    return [...(!s.clue?['journal']:[]),...(!s.oil?['drawer']:[]),'lock',...(s.clue?['journal']:[])];
  }
  if(s.filled&&s.aligned)return ['beam','flash'];
  return [...(!s.filled?['fuel']:[]),...(!s.aligned?['focus']:[]),'look'];
}
function hint(s){
  if(s.room===0)return s.lantern?'Follow the path and enter the study.':'Take the lantern. The path is too dark without it.';
  if(s.room===1){
    if(s.unlocked)return s.oil?'Take the stairs to the lantern room.':'Search the desk for fuel before climbing.';
    if(!s.clue)return 'Read the logbook. The bell counts give you the combination.';
    if(!s.lock)return 'Inspect the lock on the stairs. The journal gives you three numbers.';
    return 'The bells rang three times, then once, then four times. Enter 314.';
  }
  if(!s.filled)return 'Pour the lamp oil into the empty reservoir.';
  if(!s.aligned)return 'Turn the lens toward the sea.';
  return 'Choose a steady light or a warning flash. Both can save the ship.';
}
function describe(s){
  if(s.room===0)return s.lantern?'Lantern in hand, you can see the path to the study. A rowboat knocks against the pier.':openings[0];
  if(s.room===1)return 'On the desk lie the keeper’s notes. '+(s.oil?'The drawer is empty. ':'A drawer is open a crack. ')+(s.unlocked?'The stairs are open.':'A three-digit lock seals the stairway.');
  return 'The lamp is '+(s.filled?'full':'empty')+'. The lens points '+(s.aligned?'out to sea.':'toward the cliffs.')+' The ship is almost at the reef.';
}

function act(s,key){
  if(s.ending)return;
  if(key==='hint'){s.message=hint(s);return;}
  if(key==='look'){s.message=describe(s);return;}
  if(!(key==='badcode'&&choices(s).includes('open')) && !choices(s).includes(key))throw new Error('Action unavailable in this scene.');
  s.turns++;
  switch(key){
    case 'boat':
      s.boat=true;
      s.message='An old chart is wedged beneath the oar. The keeper has circled the reef in red. In the margin, a note reads “When the light fails, count the bells.”';
      break;
    case 'lantern':
      s.lantern=true;
      s.message='The lantern is warm. Someone was here only minutes ago. Its light picks out a narrow path up to the keeper’s study.';
      break;
    case 'study':
      if(!s.lantern){s.message='The first step crumbles under your boot. You need a light to find the safe path up.';break;}
      s.room=1;s.message=openings[1];break;
    case 'journal':
      s.clue=true;
      s.message='The last entry is in a hurried hand. “Three bells at dusk, one at midnight, four at dawn. The stair lock remembers the order.”';
      break;
    case 'drawer':
      s.message=s.oil?'The drawer is empty. The oil is already in your bag.':'A small tin of lamp oil rolls out. You slip it into your bag. A dark trail of footprints leads to the stairs.';
      s.oil=true;break;
    case 'lock':
      s.lock=true;
      s.message=s.clue?'Three brass wheels turn under your fingers. Enter the numbers from the logbook in order.':'There are three wheels. A bell is engraved above each one. The open logbook might explain why.';
      break;
    case 'badcode':case 'wrong':case 'wrong2':
      s.message='The lock refuses to turn. Think of the bells in order, from dusk until dawn.';break;
    case 'open':
      s.unlocked=true;
      s.message='The last wheel clicks. A gust of sea air rushes down the spiral staircase. '+(s.oil?'You have the fuel. It’s time to climb.':'A sign reads “Bring oil up from the desk.”');break;
    case 'climb':
      if(!s.oil){s.message='You spot an empty fuel gauge above. You need the oil from the desk before you go up.';break;}
      s.room=2;s.message=openings[2];break;
    case 'fuel':
      s.filled=true;
      s.message='The last drop of oil runs into the reservoir. '+(s.aligned?'The beacon is ready. Choose a signal.':'The lens still faces inland. Turn it out to sea.');break;
    case 'focus':
      s.aligned=true;
      s.message='You turn the brass wheel until the reef sits in the centre of the lens. '+(s.filled?'The beacon is ready. Choose a signal.':'The lamp needs fuel.');break;
    case 'beam':case 'flash':
      s.room=3;s.ending=key==='beam'?'The new keeper':'A signal returned';
      s.message=key==='beam'?'A steady beam sweeps the water. The ship clears the reef just as dawn breaks. You turn the logbook to a clean page and write your name beneath the keeper’s.':'You flash three sharp bursts. Three lights blink back from the bridge. The ship turns to safety, and a small boat heads for the pier to take you home.';
  }
}
export function replay(history) {
  const state=initial();
  const entries=[];
  for(const key of history){
    if(state.ending || typeof key!=='string' || !Object.hasOwn(actions,key))throw new Error('Invalid journal.');
    act(state,key);
    entries.push({action:actions[key],text:state.message});
  }
  return {state,entries};
}
export function view(s){
  const inventory=[];
  if(s.lantern)inventory.push('Lantern');
  if(s.clue)inventory.push('Bell notes');
  if(s.oil&&!s.filled)inventory.push('Lamp oil');
  return {room:s.room,location:locations[s.room],goal:stages[s.room],ending:s.ending,
    inventory,turns:s.turns,text:s.message,choices:choices(s).map(id=>({id,label:actions[id]}))};
}

// Resolve only actions allowed here. A player can also type a button number.
export function interpret(s,input){
  const text=input.toLowerCase().trim().replace(/[.!?]+$/,'');
  const available=choices(s);
  if(/^[123]$/.test(text))return available[Number(text)-1];
  if(/\b(hint|help|stuck|clue)\b/.test(text))return 'hint';
  const matches={
    lantern:/\b(lantern|torch|pick up|grab|take light)\b/,
    study:/\b(study|inside|enter|path|house|lighthouse|cottage|walk|go in)\b/,
    boat:/\b(boat|chart|rowboat)\b/,
    journal:/\b(read|journal|diary|log|logbook|book|notes)\b/,
    drawer:/\b(desk|drawer|oil|fuel|search)\b/,
    lock:/\b(lock|unlock|stairs|wheels|door|combination)\b/,
    climb:/\b(stairs|up|ascend|climb|tower|upstairs)\b/,
    fuel:/\b(fill|fuel|oil|pour|refill)\b/,
    focus:/\b(turn|lens|align|focus|aim|rotate|wheel)\b/,
    beam:/\b(steady|beam|light|ignite|beacon)\b/,
    flash:/\b(burst|flash|warning|signal|pulses)\b/
  };
  const digits=text.replace(/\D/g,'');
  if(available.includes('open') && digits.length===3)return digits==='314'?'open':digits==='143'?'wrong2':digits==='341'?'wrong':'badcode';
  if(available.includes('flash')&&matches.flash.test(text))return 'flash';
  for(const id of available)if(text===actions[id].toLowerCase()||matches[id]?.test(text))return id;
  if(/\b(look|inspect|explore|around|inventory|where)\b/.test(text))return 'look';
  return null;
}
