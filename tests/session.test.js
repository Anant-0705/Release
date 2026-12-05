import test from 'node:test';
import assert from 'node:assert/strict';
import {sealSession,openSession} from '../server/session.js';
import {validUploadPath} from '../server/storage.js';
const secret='only-a-test-secret',session={id:'a'.repeat(32),geminiKey:'test-key-not-a-real-key'};
test('connection cookies are encrypted, authenticated, and expire',()=>{
 const token=sealSession(session,secret,1000);
 assert.ok(!token.includes(session.geminiKey));
 assert.deepEqual(openSession(token,secret,2000),session);
 assert.equal(openSession(token,'a-different-key',2000),null);
 assert.equal(openSession(token,secret,1000+24*60*60*1000+1),null);
 assert.equal(openSession('malformed',secret),null);
 const parts=token.split('.');parts[2]=parts[2].slice(0,-2)+'xx';assert.equal(openSession(parts.join('.'),secret,2000),null);
});
test('private videos can only be read within the originating session prefix',()=>{
 const own=`uploads/${session.id}/ffab3412-1234.mp4`;
 assert.equal(validUploadPath(own,session),true);
 assert.equal(validUploadPath(own,{id:'b'.repeat(32)}),false);
 assert.equal(validUploadPath(`uploads/${session.id}/../other.mp4`,session),false);
 assert.equal(validUploadPath('https://example.com/video.mp4',session),false);
});
test('API key changes stay in the current session across independent requests',async()=>{
 process.env.RELEASE_NO_LISTEN='true';process.env.RELEASE_SESSION_SECRET=secret;process.env.USE_VERTEX_AI='false';process.env.USE_AI_GATEWAY='false';
 const {default:app}=await import('../server/index.js');
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const initial=await fetch(`${base}/api/config`);const cookie=initial.headers.get('set-cookie').split(';')[0];
  const changed=await fetch(`${base}/api/settings`,{method:'POST',headers:{cookie,'Content-Type':'application/json'},body:JSON.stringify({geminiKey:session.geminiKey})});
  assert.equal(changed.status,200);assert.equal((await changed.json()).aiConfigured,true);
  const saved=changed.headers.get('set-cookie').split(';')[0];
  assert.equal((await (await fetch(`${base}/api/config`,{headers:{cookie:saved}})).json()).aiConfigured,true);
  assert.equal((await (await fetch(`${base}/api/config`)).json()).aiConfigured,false);
  const bad=await fetch(`${base}/api/settings`,{method:'POST',headers:{Origin:'https://another-site.example','Content-Type':'application/json'},body:'{}'});assert.equal(bad.status,403);
 }finally{await new Promise(r=>server.close(r));}
});
