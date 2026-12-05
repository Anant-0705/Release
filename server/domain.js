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
