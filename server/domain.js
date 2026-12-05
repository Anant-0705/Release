import { z } from 'zod';

export const Brief = z.object({
  name: z.string().trim().max(100).default(''),
  artist: z.string().trim().max(120).default(''),
  synopsis: z.string().trim().min(12, 'Tell us a little more about the release.').max(6000),
  kind: z.enum(['Short film', 'Song', 'Video']),
  language: z.enum(['English', 'Hindi', 'Hinglish', 'Spanish', 'French', 'Tamil', 'Bengali']),
  mood: z.string().max(100),
  voice: z.string().max(1000).default(''),
  credits: z.string().max(2000).default('')
});
export const Kit = z.object({
  summary: z.string().min(10).max(1200),
  researchQuery: z.string().max(180).optional(),
  titles: z.array(z.object({ text: z.string().min(1).max(100), approach: z.string().max(60), reason: z.string().max(500) })).min(3).max(6),
  description: z.string().min(10).max(4700),
  hashtags: z.array(z.object({ tag: z.string().trim().transform(tag=>tag.startsWith('#')?tag:`#${tag}`).pipe(z.string().regex(/^#[\p{L}\p{M}\p{N}_]+$/u)), reason: z.string().max(400) })).min(3).max(8),
  thumbnailText: z.string().max(55),
  thumbnailReason: z.string().max(600)
});
export const kitSchema = {
  type: 'object', required: ['summary','titles','description','hashtags','thumbnailText','thumbnailReason'],
  properties: {
    summary: {type:'string',maxLength:1200}, researchQuery: {type:'string',maxLength:180},
    titles: {type:'array', minItems:3, maxItems:6, items:{type:'object',required:['text','approach','reason'],properties:{text:{type:'string',maxLength:100},approach:{type:'string',maxLength:60},reason:{type:'string',maxLength:500}}}},
    description:{type:'string',maxLength:4700},
    hashtags:{type:'array',minItems:3,maxItems:8,items:{type:'object',required:['tag','reason'],properties:{tag:{type:'string',description:'One hashtag starting with #, followed by letters, numbers or underscores only. Example: #ShortFilm. No spaces or hyphens.'},reason:{type:'string',maxLength:400}}}},
    thumbnailText:{type:'string',maxLength:55}, thumbnailReason:{type:'string',maxLength:600}
  }
};
export function parseKit(raw) {
  // Some providers treat JSON-schema string limits as advisory. Keep an
  // overlong editorial note from discarding an otherwise usable release kit.
  const note=(value,limit)=>{
    if(typeof value!=='string' || value.length<=limit)return value;
    const head=value.slice(0,limit-1),sentence=head.lastIndexOf('. '),word=head.lastIndexOf(' ');
    return sentence>limit/2?head.slice(0,sentence+1):`${head.slice(0,word>limit/2?word:head.length).trimEnd()}…`;
  };
  const prepared=raw && typeof raw==='object'?{...raw,
    thumbnailReason:note(raw.thumbnailReason,600),
    titles:Array.isArray(raw.titles)?raw.titles.map(t=>({...t,reason:note(t.reason,500)})):raw.titles,
    hashtags:Array.isArray(raw.hashtags)?raw.hashtags.map(t=>({...t,reason:note(t.reason,400)})):raw.hashtags
  }:raw;
  const result = Kit.parse(prepared);
  const seen = new Set();
  result.hashtags = result.hashtags.filter(h => { const key=h.tag.toLocaleLowerCase(); if(seen.has(key)) return false; seen.add(key); return true; });
  return result;
}
export function titleSimilarity(a,b) {
  const words = s => new Set(s.toLocaleLowerCase().normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean));
  const x=words(a),y=words(b); return x.size && y.size ? [...x].filter(w=>y.has(w)).length/new Set([...x,...y]).size : 0;
}
export function preserveReleaseName(kit,name){
  if(!name.trim())return kit;
  return {...kit,titles:kit.titles.map(t=>({...t,text:t.text.toLocaleLowerCase().includes(name.toLocaleLowerCase())?t.text:`${name} | ${t.text}`.slice(0,100).trim()}))};
}
export function validatePublish(body) {
  const data = z.object({title:z.string().trim().min(1).max(100).refine(s=>!/[<>]/.test(s),'Remove angle brackets from the title.'),description:z.string().max(5000),privacy:z.enum(['private','unlisted','public']),publishAt:z.string().optional(),madeForKids:z.boolean(),approved:z.literal(true),category:z.enum(['1','10','22']).default('1')}).parse(body);
  if(data.publishAt && (!Number.isFinite(Date.parse(data.publishAt)) || Date.parse(data.publishAt)<Date.now()+5*60*1000)) throw new Error('Choose a release time at least five minutes in the future.');
  if(data.publishAt && data.privacy !== 'private') throw new Error('Scheduled uploads must start private.');
  return data;
}
