import 'dotenv/config';
import {spawn} from 'node:child_process';
const url=`http://localhost:${Number(process.env.PORT || 4318)}`;
const open=()=>{const command=process.platform==='win32'?['cmd',['/c','start','',url]]:process.platform==='darwin'?['open',[url]]:['xdg-open',[url]];spawn(command[0],command[1],{windowsHide:true,stdio:'ignore'}).unref();};
let running=false;try{const r=await fetch(`${url}/api/config`,{signal:AbortSignal.timeout(1200)});running=r.ok;}catch{}
if(running){console.log(`Release is already running at ${url}`);open();}else{
 const server=spawn(process.execPath,['server/index.js'],{stdio:'inherit',windowsHide:true});
 let ready=false;for(let i=0;i<60;i++){try{const r=await fetch(`${url}/api/config`,{signal:AbortSignal.timeout(1000)});if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}
 if(ready)open();else console.error(`The server is taking longer than expected. Open ${url} when it is ready.`);
 server.on('exit',code=>process.exitCode=code || 0);
}
