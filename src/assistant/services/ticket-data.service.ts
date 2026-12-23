import { Injectable } from '@nestjs/common';
import { Ticket } from '../schemas/ticket-get.schema';

@Injectable()
export class TicketDataService {
    private readonly tickets: Ticket[] = [
        {
            id: 15,
            status: 'OPEN',
            category: 'PAYMENT',
            description: 'Customer was charged twice.',
        },
        {
            id: 20,
            status: 'CLOSED',
            category: 'ACCOUNT',
            description: 'Password reset completed.',
        },
        {
            id: 25,
            status: 'OPEN',
            category: 'DELIVERY',
            description: 'Order has not arrived.',
        },
    ];

    async findById(ticketId: number): Promise<Ticket> {
        // find by id and get ticket else throw error
        const ticket = this.tickets.find(
            (ticket) => ticket.id === ticketId,
        );
        if (!ticket) {
            return {
                id: ticketId,
                status: 'NOT_FOUND',
                category: 'NOT_FOUND',
                description: 'Ticket not found.',
            };
        }
        return ticket;
    }

    async findCommentsByTicketId(
        ticketId: number,
    ): Promise<string[]> {
        const comments: Record<number, string[]> = {
            15: [
                'Customer confirmed the duplicate charge.',
                'Finance team is investigating.',
            ],
            20: ['Password reset link sent.'],
        };

        return comments[ticketId] ?? [];
    }
}