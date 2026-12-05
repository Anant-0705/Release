import {get,del} from '@vercel/blob';
import {handleUpload} from '@vercel/blob/client';

export const videoTypes=['video/mp4','video/webm','video/quicktime','video/x-m4v','video/mpeg'];
export const storageEnabled=()=>Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const uploadPrefix=session=>`uploads/${session.id}/`;
export function validUploadPath(pathname,session){return typeof pathname==='string' && pathname.startsWith(uploadPrefix(session)) && /^uploads\/[a-f0-9]{32}\/[a-f0-9-]+\.(mp4|webm|mov|mpeg|m4v)$/.test(pathname);}
