// Optional smoke test; uses the configured provider and may incur one API request.
import {sampleBrief} from '../src/data.js';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
const videoTest=process.argv.includes('--video');
const data=new FormData();data.set('brief',JSON.stringify(videoTest?{...sampleBrief,name:'A Quiet Frame',language:'Hindi',synopsis:'A one-second abstract film showing a white square on a dark green field. Use only what is visible. There are no characters or dialogue.',credits:''}:sampleBrief));
if(videoTest)data.set('video',new File([readFileSync('work/test-output/sample.mp4')],'sample.mp4',{type:'video/mp4'}));
const response=await fetch('http://localhost:4318/api/generate',{method:'POST',body:data,signal:AbortSignal.timeout(115000)});const result=await response.json();
if(!response.ok){console.log(JSON.stringify({passed:false,status:response.status,error:result.error}));process.exitCode=1;}else{mkdirSync('work/test-output',{recursive:true});writeFileSync(`work/test-output/live-ai${videoTest?'-video-hindi':''}.json`,JSON.stringify(result,null,2));if(videoTest && !/[\u0900-\u097f]/.test(result.description))throw new Error('Expected Hindi output.');console.log(JSON.stringify({passed:true,titles:result.titles.length,hashtags:result.hashtags.length,model:result.provenance.model,videoAnalyzed:result.provenance.videoAnalyzed,language:videoTest?'Hindi':'English'}));}
