import { z } from 'zod';

export const ticketAnalysisSchema = z.object({

    category: z.enum([
        'PAYMENT',
        'ACCOUNT',
        'TECHNICAL',
        'DELIVERY',
        'OTHER',
    ]).describe('The main category of the customer issue'),
    priority: z.enum([
        'LOW',
        'MEDIUM',
        'HIGH',
        'URGENT',
    ]).describe('The suggested priority of the ticket'),

    summary: z.string()
        .describe('A concise Arabic summary of the issue'),

    requiresAction: z.boolean()
        .describe('Whether a support action is needed'),

    missingInformation: z.array(z.string())
        .describe('Information needed to resolve the issue'),

});

export type TicketAnalysis = z.infer<typeof ticketAnalysisSchema>; // {category : ENUM, priority: ENUM, summary: string, requiresAction: boolean, missingInformation: string[]}