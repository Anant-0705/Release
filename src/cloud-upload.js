export async function attachVideo(form,file,config){
 if(!config?.cloudUploads){form.append('video',file);return;}
 const extensions={'video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov','video/x-m4v':'m4v','video/mpeg':'mpeg'};
 const extension=extensions[file.type];if(!extension)throw new Error('Choose an MP4, WebM, MOV or MPEG video.');
 const {upload}=await import('@vercel/blob/client');
 const pathname=`${config.uploadPrefix}${crypto.randomUUID()}.${extension}`;
 const blob=await upload(pathname,file,{access:'private',handleUploadUrl:'/api/blob/upload',contentType:file.type,multipart:file.size>5*1024*1024});
 form.append('videoPath',blob.pathname);
}
