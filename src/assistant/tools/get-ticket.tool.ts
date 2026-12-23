import { tool, ToolRuntime } from 'langchain';
import { z } from 'zod';

import {
    TicketDataService,
} from '../services/ticket-data.service';
import { agentContextSchema } from '../schemas/agent-context.schema';

export const getTicketSchema = z.object({
    ticketId: z.number().int().positive()
        .describe('The numeric ID of the CRM ticket'),
});

export const TicketScriptableTools = {
    getTicket: (service: TicketDataService) => tool(
        async ({ ticketId }, runtime: ToolRuntime<
            unknown,
            typeof agentContextSchema
        >) => {
            const tenantId =
                runtime.context?.tenantId;
            console.log('tenantId from get ticket tool', tenantId);
            const ticket =
                await service.findById(ticketId);

            if (!ticket) {
                return JSON.stringify({
                    found: false,
                    ticketId,
                });
            }

            return JSON.stringify({
                found: true,
                ticket,
            });
        },
        {
            name: 'get_ticket',
            description:
                'Retrieve a CRM ticket by its numeric ID. ' +
                'Use this when the user asks for ticket details.',
            schema: getTicketSchema,
        },
    ),
    getTicketComments: (
        service: TicketDataService,
    ) =>
        tool(
            async ({ ticketId }) => {
                const comments =
                    await service.findCommentsByTicketId(ticketId);

                return JSON.stringify(comments);
            },
            {
                name: 'get_ticket_comments',
                description: 'Get all comments for a ticket by ID.',
                schema: getTicketSchema
            },
        )
}

export const ticketTools = (service: TicketDataService) => [TicketScriptableTools.getTicket(service), TicketScriptableTools.getTicketComments(service)];   