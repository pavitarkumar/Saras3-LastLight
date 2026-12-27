import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const temp=mkdtempSync(join(tmpdir(),'act-demo-'));
let server,base,cookie;
before(async()=>{
  server=spawn(process.execPath,['server.js'],{
    cwd:new URL('../',import.meta.url),stdio:['ignore','pipe','inherit'],
    env:{...process.env,DATA_DIR:temp,HOST:'127.0.0.1',PORT:'0',ENABLE_AI:'0',ENABLE_AWS:'0'}
  });
  const [data]=await once(server.stdout,'data',{signal:AbortSignal.timeout(10000)});
  base=data.toString().trim().split(' ').at(-1);
});
after(async()=>{
  if(server && server.exitCode===null){const exit=once(server,'exit');server.kill();await exit;}
  rmSync(temp,{force:true,recursive:true});
});
async function post(endpoint,body,status=200){
  const r=await fetch(base+'/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json',cookie:cookie||''},body:JSON.stringify(body)});
  if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];
  const data=await r.json();
  assert.equal(r.status,status,JSON.stringify(data).slice(0,120));
  return data;
}

test('HTML, scripts, fonts, styles and health are served',async()=>{
  for(const path of ['/','/health','/ui.js','/app.js','/style.css','/base.css','/fonts/DM400.woff','/logo.svg']){
    const r=await fetch(base+path);
    assert.equal(r.status,200,path);
    assert.ok((await r.arrayBuffer()).byteLength>0);
  }
  assert.equal((await fetch(base+'/server.js')).status,404);
  assert.equal((await fetch(base+'/.env')).status,404);
});
test('invalid JSON and unexpected operations are rejected',async()=>{
  await post('missing',{},404);
  const r=await fetch(base+'/api/post',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
  assert.equal(r.status,400);
});

import {narrate} from '../narrator.js';
import {interpret,replay,view} from '../engine.js';

test('both endings are reachable by typed commands and journal replay',async()=>{
  for(const ending of ['flash','beam']){
    let data=await post('play',{});
    for(const input of ['take lantern','enter study','read logbook','search desk','inspect lock','314','climb','oil','align lens',ending]){
      data=await post('play',{history:data.history,input});
      assert.equal(data.warning,'');
    }
    assert.equal(data.scene.ending,ending==='flash'?'A signal returned':'The new keeper');
    assert.equal(data.scene.turns,10);
    assert.deepEqual(data.scene.choices,[]);
    assert.deepEqual((await post('play',{history:data.history})).scene,data.scene);
    assert.equal(data.entries.length,10);
    await post('play',{history:data.history,action:'climb'},400);
  }
});
test('locked path, wrong combination and missing fuel are recoverable',async()=>{
  let history=[];
  for(const input of ['study','lantern','study','lock','journal','000','314','climb']){
    const data=await post('play',{history,input});
    history=data.history;
  }
  const {scene}=await post('play',{history});
  assert.equal(scene.room,1);
  assert.match(scene.text,/oil/);
  const data=await post('play',{history,action:'drawer'});
  assert.equal((await post('play',{history:data.history,action:'climb'})).scene.room,2);
});
test('hints, numbering, unknown actions and impossible moves',async()=>{
  const {scene}=await post('play',{input:'help'});
  assert.match(scene.text,/lantern/);
  assert.equal(scene.turns,0);
  assert.equal(interpret(replay([]).state,'1'),'lantern');
  const unknown=await post('play',{input:'fly to mars'});
  assert.ok(unknown.warning);
  assert.equal(unknown.history.length,0);
  await post('play',{action:'beam'},400);
  await post('play',{history:['open','climb']},400);
  await post('play',{history:['constructor']},400);
  await post('play',{history:Array(151).fill('look')},400);
});
test('scene assets are available',async()=>{
  for(let i=0;i<4;i++)assert.equal((await fetch(base+'/scenes/'+i+'.jpg')).status,200);
});
test('optional narration reads text, rejects failures and never replaces state (mock)',async()=>{
  const scene=view(replay([]).state);
  const copy=structuredClone(scene);
  const mocked=async(url,options)=>{
    assert.equal(JSON.parse(options.body).store,false);
    return {ok:true,json:async()=>({output:[{content:[{type:'output_text',text:'Salt stings your lips.'}]}]})};
  };
  assert.equal(await narrate(scene,'look',mocked),'Salt stings your lips.');
  await assert.rejects(narrate(scene,'look',async()=>({ok:false})));
  assert.deepEqual(scene,copy);
});
