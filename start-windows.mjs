import {spawn} from 'node:child_process';
import './server.js';

const url='http://127.0.0.1:'+process.env.PORT;
const response=await fetch(url+'/health');
if(response.ok && process.platform==='win32'){
  spawn('cmd.exe',['/d','/c','start','',url],{stdio:'ignore',windowsHide:true});
}
console.log('Keep this terminal open. Press Ctrl+C to stop.');
