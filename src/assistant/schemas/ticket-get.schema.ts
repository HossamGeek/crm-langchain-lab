import { z } from 'zod';

export const ticketSchema = z.object({
    id: z.number().describe('The ID of the ticket'),
    status: z.enum(['OPEN', 'CLOSED', 'NOT_FOUND']).describe('The status of the ticket'),
    category: z.enum([
        'PAYMENT',
        'ACCOUNT',
        'TECHNICAL',
        'DELIVERY',
        'OTHER',
        'NOT_FOUND'
    ]).describe('The main category of the customer issue'),
    description: z.string().describe('The description of the ticket'),
});

export const ticketWithCommentsSchema = ticketSchema.extend({
    comments: z.array(z.string()).describe('List of comments').optional(),
});

export type Ticket = z.infer<typeof ticketSchema>; // {category : ENUM, priority: ENUM, summary: string, requiresAction: boolean, missingInformation: string[]}
export type TicketWithComments = z.infer<typeof ticketWithCommentsSchema>;
