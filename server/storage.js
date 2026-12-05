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
