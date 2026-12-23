import { z } from 'zod';

export const skillMetadataSchema = z.object({
    name: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    description: z.string().min(1).max(300),
    keywords: z.array(z.string().min(1)).min(1),
});

export type SkillMetadata = z.infer<typeof skillMetadataSchema>;

export type SkillEntry = SkillMetadata & {
    filePath: string;
};