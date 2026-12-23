import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { AssistantService } from './assistant.service';
import { AskDto } from './dto/ask.dto';
import { DraftReplyDto } from './dto/draft-reply.dto';
import { TicketAnalysis } from './schemas/ticket-analysis.schema';
import { Ticket } from './schemas/ticket-get.schema';
import type { Request, Response } from 'express';
import { once } from 'node:events';

@Controller('assistant')
export class AssistantController {
    constructor(
        private readonly assistantService: AssistantService,
    ) { }

    @Post('ask')
    async chat(@Body() body: AskDto): Promise<{ answer: string }> {
        return this.assistantService.chat(body.message);
    }

    @Post('summarize')
    async summarize(@Body() body: AskDto): Promise<{ answer: string }> {
        return this.assistantService.summarize(body.message);
    }

    @Post('draft-reply')
    async draftReplyInArabic(@Body() body: DraftReplyDto): Promise<{ answer: string }> {
        return this.assistantService.draftReplyInArabic(body);
    }

    @Post('analyze-ticket')
    async analyzeTicket(@Body() body: AskDto): Promise<TicketAnalysis> {
        return this.assistantService.analyzeTicket(body.message);
    }

    @Post('get-ticket-with-tools')
    async getTicketWithTools(@Body() body: AskDto): Promise<Ticket> {
        return this.assistantService.getTicketWithTools(body.message, body.threadId, body.userId || '');
    }


    @Post('stream')
    async stream(
        @Body() body: AskDto,
        @Req() req: Request,
        @Res() res: Response,
    ) {
        //Set headers for server sent events    
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders();


        // moniter close connnection

        const abort = new AbortController();
        const onClose = () => abort.abort();
        res.on('close', onClose);


        let timedOut = false;
        const timer = setTimeout(() => {
            timedOut = true;
            abort.abort();
        }, 60000);

        const streamText = (msg: string, context: {}, signal: AbortSignal) => {
            return '';
        }


        // send response to client
        const send = (event: string, data: unknown) =>
            res.write(
                `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
            );

        try {
            for await (const text of streamText('', {}, abort.signal)) {
                if (abort.signal.aborted || res.destroyed) break;

                if (!send('token', { text })) {
                    await once(res, 'drain', { signal: abort.signal });
                }
            }

            if (!abort.signal.aborted && !res.destroyed) {
                send('done', {});
            } else if (timedOut && !res.destroyed) {
                //after subscription if timedOut or connection drop  send error 
                send('agent_error', { code: 'TIMEOUT' });
            }
        } catch {
            if (!res.destroyed) {
                //after subscription if any error 
                send('agent_error', {
                    code: timedOut ? 'TIMEOUT' : 'AGENT_FAILED',
                });
            }
        } finally {
            // clear timeout and remove close event listener and end the response
            clearTimeout(timer);
            res.off('close', onClose);

            if (!res.destroyed) res.end();
        }
    }
}
