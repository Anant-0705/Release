import {get,del} from '@vercel/blob';
import {handleUpload} from '@vercel/blob/client';

export const videoTypes=['video/mp4','video/webm','video/quicktime','video/x-m4v','video/mpeg'];
export const storageEnabled=()=>Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const uploadPrefix=session=>`uploads/${session.id}/`;
export function validUploadPath(pathname,session){return typeof pathname==='string' && pathname.startsWith(uploadPrefix(session)) && /^uploads\/[a-f0-9]{32}\/[a-f0-9-]+\.(mp4|webm|mov|mpeg|m4v)$/.test(pathname);}
export async function issueUpload(req,res){
 if(!storageEnabled())return res.status(503).json({error:'Video storage is not connected.'});
 const result=await handleUpload({request:req,body:req.body,onBeforeGenerateToken:async pathname=>{
  if(!validUploadPath(pathname,req.session))throw new Error('Invalid upload path. Refresh Release and try again.');
  return {allowedContentTypes:videoTypes,maximumSizeInBytes:100*1024*1024,addRandomSuffix:false,allowOverwrite:false,validUntil:Date.now()+15*60*1000,ttlDays:1};
 }});res.json(result);
}
export async function readVideo(pathname,session,limitMB){
 if(!storageEnabled() || !validUploadPath(pathname,session)){const e=new Error('This video does not belong to the current session. Upload it again.');e.status=403;throw e;}
 const result=await get(pathname,{access:'private',useCache:false});
 if(!result || result.statusCode!==200)throw new Error('The uploaded video has expired. Choose it again.');
 if(result.blob.size>limitMB*1024*1024){await result.stream.cancel();const e=new Error(`Choose a video under ${limitMB} MB.`);e.status=413;throw e;}
 if(!videoTypes.includes(result.blob.contentType)){await result.stream.cancel();throw new Error('Unsupported video type.');}
 const buffer=Buffer.from(await new Response(result.stream).arrayBuffer());
 return {buffer,size:buffer.length,mimetype:result.blob.contentType,originalname:pathname.split('/').pop(),pathname};
}
export async function removeVideo(pathname){try{if(pathname)await del(pathname);}catch{/* Blob TTL removes any leftover upload after a day. */}}
