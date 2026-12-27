import {$,$$,api,save,load,toast,icon} from './ui.js';
const key='last-light-v1';
const art=['A moonlit pier below the lighthouse','Keeper’s desk beside a window','Brass gears and a massive glass lens','A lighthouse guiding a ship at dawn'];
let history=load(key,[]), entries=[], busy=false, scene;
const modal=$('#modal');
function element(tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
}
function render(s,line,enabled){
  scene=s;
  $('#art').src='/scenes/'+s.room+'.jpg';
  $('#art').alt=art[s.room];
  $('#location').textContent=s.location;
  $('#chapter').textContent=s.ending?'Epilogue':'Chapter 0'+(s.room+1);
  $('#goal').textContent=s.goal;
  $$('.steps span').forEach((el,i)=>el.classList.toggle('on',i<=s.room));
  $('#turn').textContent='Turn '+String(s.turns).padStart(2,'0');
  $('#total').textContent=entries.length;
  $('#engine').textContent=enabled?'AI narration enabled':'Story guide';
  $('#bag').replaceChildren(...(s.inventory.length?s.inventory.map(v=>element('b',v)):['Empty']));
  $('#text').textContent=s.text;
  $('#ending').hidden=$('#again').hidden=!s.ending;
  $('#ending').textContent=s.ending||'';
  $('#play').hidden=$('#hint').hidden=!!s.ending;
  $('#line').hidden=!line;
  $('#line').textContent=line;
  $('#choices').replaceChildren(...s.choices.map(({id,label},i)=>{
    const b=element('button','');
    b.className='choice';
    b.append(element('span',i+1),label);
    b.insertAdjacentHTML('beforeend',icon('arrow'));
    b.onclick=()=>play({action:id});
    return b;
  }));
}
async function play(command={}){
  if(busy)return;
  busy=true;
  const status=$('#saved');
  status.textContent='Reading the tide…';
  $$('button').forEach(b=>b.disabled=true);
  try{
    const data=await api('play',{history,...command});
    history=data.history;
    entries=data.entries;
    save(key,history);
    render(data.scene,data.line,data.enabled);
    if(data.warning)toast(data.warning);
    $('#input').value='';
    status.textContent='Progress saves in this browser';
  }catch(e){
    status.textContent='Could not load turn. Retry or restart.';
    toast(e.message);
  }finally{
    $$('button').forEach(b=>b.disabled=false);
    busy=false;
  }
}
$('#command').onsubmit=e=>{
  e.preventDefault();
  const input=$('#input').value.trim();
  if(input)play({input});
};
$('#hint').onclick=()=>play({action:'hint'});
document.addEventListener('keydown',e=>{
  if(busy||modal.open||e.target.tagName==='INPUT'||e.ctrlKey||e.altKey||e.metaKey)return;
  if(/^[123]$/.test(e.key))$('#choices').children[Number(e.key)-1]?.click();
});
function show(title,items){
  $('#heading').textContent=title;
  $('#content').replaceChildren(...items);
  modal.showModal();
  modal.scrollTop=0;
}
$('#journal').onclick=()=>{
  const lines=[...entries].reverse().flatMap((item,i)=>[element('h3',(entries.length-i)+'. '+item.action),element('p',item.text)]);
  show('Your journal',lines.length?lines:[element('p','Your choices and clues will appear here.')]);
};
function start(){history=[];play();}
$('#again').onclick=start;
$('#restart').onclick=()=>{
  if(!entries.length)return start();
  const button=element('button','Restart from the pier');
  button.className='primary';
  button.onclick=()=>{modal.close();start();};
  show('Start over?',[element('p','This will replace your saved progress and clear this journal.'),button]);
};
$('#how').onclick=()=>show('How to play',[
  element('p','Bring the lighthouse back to life before a ship hits the reef. Choose a button, press 1–3, or type an action such as “inspect boat” or “take lantern”.'),
  element('p','Use Hint if you get stuck. The journal keeps your clues and latest actions. There are two endings and no timer.'),
  element('p','The local guide recognises key words and applies story rules. When enabled, AI adds a line of narration. Your choices are saved on this browser.')
]);
play();
