import {serve,requireInput} from './http.js';
import {replay,view,interpret,actions} from './engine.js';
import {narrate} from './narrator.js';

const enabled=process.env.ENABLE_AI==='1' && !!process.env.OPENAI_API_KEY && !!process.env.OPENAI_MODEL;
const calls=[];
function game(history){
  try{return replay(history);}
  catch{requireInput(false,'Invalid save. Restart the story.');}
}
serve(async({path,method,body})=>{
  if(path!=='/api/play'||method!=='POST')return;
  const {history=[],input='',action=''}=body;
  requireInput(Array.isArray(history)&&history.length<=150 && typeof input==='string' && input.length<=180 && typeof action==='string','Invalid command.');
  let {state,entries}=game(history);
  let warning='',line='';
  if(input||action){
    requireInput(!state.ending && history.length<150,'This journey has ended. Start again.');
    const next=action||interpret(state,input);
    if(!next)warning='Try a listed action, a choice number or “hint”.';
    else {
      requireInput((next==='badcode' && view(state).choices.some(c=>c.id==='open')) || ['look','hint',...view(state).choices.map(c=>c.id)].includes(next),'That action is not available here.');
      history.push(next);
      ({state,entries}=game(history));
      if(enabled && !['hint','look'].includes(next)){
        while(calls.length && calls[0]<Date.now()-60000)calls.shift();
        if(calls.length>=15)warning='Narrator limit reached. Continuing locally.';
        else{
          calls.push(Date.now());
          try{line=await narrate(view(state),actions[next]);}
          catch{warning='AI narration unavailable. Continuing locally.';}
        }
      }
    }
  }
  return {scene:view(state),history,entries,warning,line,enabled};
},3104);
