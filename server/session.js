import {createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto';

const duration=24*60*60*1000;
const localSecret=randomBytes(32).toString('hex');
function key(secret){return createHash('sha256').update(secret).digest();}
export function sealSession(data,secret,now=Date.now()){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(secret),iv);
 const encrypted=Buffer.concat([cipher.update(JSON.stringify({expires:now+duration,data}),'utf8'),cipher.final()]);
 const token=[iv,cipher.getAuthTag(),encrypted].map(b=>b.toString('base64url')).join('.');
 if(token.length>3800)throw new Error('The connection is too large to save. Use project environment variables for these credentials.');
 return token;
}
export function openSession(token,secret,now=Date.now()){
 try{const [iv,tag,body]=String(token).split('.').map(s=>Buffer.from(s,'base64url'));if(!iv || iv.length!==12 || !tag || tag.length!==16 || !body)return null;
 const decipher=createDecipheriv('aes-256-gcm',key(secret),iv);decipher.setAuthTag(tag);const payload=JSON.parse(Buffer.concat([decipher.update(body),decipher.final()]).toString('utf8'));
 if(payload.expires<now || !/^[a-f0-9]{32}$/.test(payload.data?.id))return null;return payload.data;
 }catch{return null;}
}
