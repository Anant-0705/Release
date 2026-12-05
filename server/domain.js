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
