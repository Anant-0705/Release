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
