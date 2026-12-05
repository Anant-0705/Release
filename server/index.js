import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import { generateText, Output, jsonSchema } from 'ai';
import { OAuth2Client } from 'google-auth-library';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Brief, kitSchema, parseKit, preserveReleaseName, titleSimilarity, validatePublish } from './domain.js';
import {sessionMiddleware} from './session.js';
import {storageEnabled,uploadPrefix,issueUpload,readVideo,removeVideo} from './storage.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = express();
const port = Number(process.env.PORT || 4318);
const local = {geminiKey:process.env.GEMINI_API_KEY || '',youtubeKey:process.env.YOUTUBE_API_KEY || ''};
const useVertex = process.env.USE_VERTEX_AI === 'true' && Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS && (process.env.GOOGLE_VERTEX_PROJECT || process.env.GOOGLE_CLOUD_PROJECT));
const useGateway=process.env.USE_AI_GATEWAY==='true' && Boolean(process.env.VERCEL || process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
const gatewayModel=process.env.AI_GATEWAY_MODEL || 'google/gemini-2.5-flash';
const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const scopes = ['https://www.googleapis.com/auth/youtube.upload','https://www.googleapis.com/auth/youtube.readonly'];
const oauthReady = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const baseUrl=process.env.APP_BASE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL?`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`:`http://localhost:${port}`);
const redirect = process.env.GOOGLE_REDIRECT_URI || `${baseUrl}/api/youtube/callback`;
const oauth = () => new OAuth2Client(process.env.GOOGLE_CLIENT_ID,process.env.GOOGLE_CLIENT_SECRET,redirect);
const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:100*1024*1024,fieldSize:4*1024*1024},fileFilter:(_req,file,cb)=>cb(null,['video/mp4','video/webm','video/quicktime','video/x-m4v','video/mpeg'].includes(file.mimetype))});
app.disable('x-powered-by');
app.use((_req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');next();});
app.use('/api',(req,res,next)=>{
  res.setHeader('Cache-Control','no-store');
  // Only this app's origin may change connections or initiate provider requests.
  const origin=req.get('origin');
  const allowed=[`http://localhost:${port}`,`http://127.0.0.1:${port}`,'http://localhost:5173','http://127.0.0.1:5173',baseUrl];
  if(process.env.VERCEL)allowed.push(`https://${req.get('host')}`);
  if(origin && !allowed.includes(origin)) return res.status(403).json({error:'Open this Release website to continue.'});
  next();
});
app.use('/api',sessionMiddleware);
app.use(express.json({limit:'3mb'}));
const wrap = fn => (req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const keys=req=>({geminiKey:req.session.geminiKey || local.geminiKey,youtubeKey:req.session.youtubeKey || local.youtubeKey});
const configuration=req=>({aiConfigured:Boolean(keys(req).geminiKey || useVertex || useGateway),aiProvider:keys(req).geminiKey?'Gemini':useVertex?'Vertex AI':useGateway?'Vercel AI Gateway':null,model:useGateway&&!keys(req).geminiKey?gatewayModel:model,youtubeResearchConfigured:Boolean(keys(req).youtubeKey),youtubeOAuthConfigured:oauthReady,videoAnalysisLimitMB:20,videoUploadLimitMB:100,cloudUploads:storageEnabled(),uploadPrefix:uploadPrefix(req.session),hosted:Boolean(process.env.VERCEL)});
app.get('/api/config',(req,res)=>res.json(configuration(req)));
app.post('/api/settings',(req,res)=>{
  for(const [field,target] of [['geminiKey','geminiKey'],['youtubeKey','youtubeKey']]){
    if(req.body[field]!==undefined){if(typeof req.body[field]!=='string' || req.body[field].length>512) return res.status(400).json({error:'Invalid API key.'}); req.session[target]=req.body[field].trim();}
  }
  res.json(configuration(req));
});
