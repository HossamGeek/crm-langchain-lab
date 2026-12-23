import { z } from 'zod';

export const agentContextSchema = z.object({
    userId: z.string().min(1),

    tenantId: z.string().min(1),

    language: z.enum([
        'Arabic',
        'English',
    ]),
});

export type AgentContext =
    z.infer<typeof agentContextSchema>;