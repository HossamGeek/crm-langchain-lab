import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { ChatOpenAI } from '@langchain/openai';
import { ConfigService } from '@nestjs/config';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { summarizeArabicTicketPrompt } from './prompts/summarize-ticket.prompt';
import { draftInArabicReplyPrompt } from './prompts/draft-reply.prompt';
import { TicketAnalysis, ticketAnalysisSchema } from './schemas/ticket-analysis.schema';
import { ticketAnalysisPrompt } from './prompts/ticket-analysis.prompt';
import { TicketDataService } from './services/ticket-data.service';
import { TicketPrompt } from './prompts/ticket.prompt';
import { Ticket, TicketWithComments, ticketWithCommentsSchema } from './schemas/ticket-get.schema';
import { createAgent, summarizationMiddleware } from 'langchain';
import { ticketTools } from './tools/get-ticket.tool';
import { AgentMemoryService } from './memory/agent-memory.service';
import { agentLoggingMiddleware, modelTimingMiddleware, toolLoggingMiddleware } from './middleware/logging.middleware';
import { agentContextSchema } from './schemas/agent-context.schema';
import { loadSkill } from './tools/load-skills.tool';
import { SkillRegistryService } from '../skill-registry/skill-registry.service';

@Injectable()
export class AssistantService {
    private readonly model: ChatOpenAI;
    private readonly logger = new Logger(
        AssistantService.name,
    );

    constructor(private readonly config: ConfigService, private ticketDataService: TicketDataService,
        private memory: AgentMemoryService, private skillRegistryService: SkillRegistryService) {
        this.model = new ChatOpenAI({
            apiKey: this.config.getOrThrow<string>('API_KEY'),
            model: this.config.get<string>('MODEL') ?? 'gpt-4.1-mini',
            configuration: {
                baseURL: this.config.get<string>('BASE_URL') ?? 'https://api.sandbase.ai/v1',
            },

            temperature: 0,
            timeout: 30000,
            maxRetries: 1,
        });
    }
    async chat(message: string): Promise<{ answer: string }> {
        const messages = [
            new SystemMessage(`
                    # Role:
                        You are a CRM support assistant.
                    # Rules:
                    - Answer in Arabic.
                    - Be concise.
                    - Never invent customer or ticket data.
                    - Ask for missing information.                
                `),
            new HumanMessage(message)

        ]
        const response = (await this.model.invoke(messages));
        return {
            answer: response.content as string
        }
    }

    async summarize(message: string): Promise<{ answer: string }> {
        const summarizeArabicTicket = (await summarizeArabicTicketPrompt).pipe(this.model);

        const response = await summarizeArabicTicket.invoke({ ticket: message });

        return {
            answer: response.content as string
        }

    }

    async draftReplyInArabic({
        customerName,
        issue,
        tone
    }: {
        customerName: string,
        issue: string,
        tone: string
    }): Promise<{ answer: string }> {
        const draftInArabicReply = (await draftInArabicReplyPrompt).pipe(this.model);

        const response = await draftInArabicReply.invoke({
            customerName,
            issue,
            tone
        });

        return {
            answer: response.content as string
        }

    }


    async analyzeTicket(message: string): Promise<TicketAnalysis> {
        const ticketAnalysisStructuredModel = this.model.withStructuredOutput(ticketAnalysisSchema, {
            name: 'ticket_analysis',
            method: 'jsonSchema',
            strict: true,
        });
        const ticketAnalysisChain = (ticketAnalysisPrompt).pipe(ticketAnalysisStructuredModel);
        try {
            const response = await ticketAnalysisChain.invoke({ message });

            const result = ticketAnalysisSchema.safeParse(response);

            if (!result.success) {
                const validationErrors = JSON.stringify(result.error.issues);
                throw new Error(`Validation failed: ${validationErrors}`);
            }
            return result.data as TicketAnalysis;
        } catch (error) {
            this.logger.error('Ticket analysis failed', error);

            throw new BadGatewayException(
                'Unable to analyze ticket at this time',
            );
        }
    }


    async getTicketWithTools(
        message: string,
        threadId: string,
        userId: string
    ): Promise<TicketWithComments> {
        const preferences =
            await this.memory.getPreferences(userId);
        const language =
            preferences?.language === 'English'
                ? 'English'
                : 'Arabic';

        const tone =
            preferences?.tone === 'Friendly'
                ? 'Friendly'
                : 'Professional';
        const tools = [...ticketTools(this.ticketDataService), loadSkill(this.skillRegistryService)];
        const messages = await TicketPrompt.formatMessages({ message, language, tone })
        const systemPrompt = messages[0];
        const humanMessage = messages[1];
        const context = agentContextSchema.parse({
            userId,
            tenantId: 'test-tenant',
            language,
        });

        if (!(systemPrompt instanceof SystemMessage)) {
            throw new Error('Invalid system prompt');
        }

        const agent = createAgent({
            model: this.model,
            tools,
            systemPrompt,
            responseFormat: (ticketWithCommentsSchema),
            checkpointer: this.memory.checkpointer,
            contextSchema: agentContextSchema,

            middleware: [
                summarizationMiddleware({
                    model: this.model,
                    trigger: { tokens: 4000 },
                    keep: { messages: 10 },
                }),
                agentLoggingMiddleware,
                modelTimingMiddleware,
                toolLoggingMiddleware,
            ],
        });

        try {
            const response = await agent.invoke(
                {
                    messages: [humanMessage],
                },

                {
                    context,
                    configurable: {
                        thread_id: `${userId}:${threadId}`,

                    },
                },

            );

            const result = ticketWithCommentsSchema.safeParse(response.structuredResponse);

            if (!result.success) {
                const validationErrors = JSON.stringify(result.error.issues);
                throw new Error(`Validation failed: ${validationErrors}`);
            }

            //log the agent calls to debug
            // const stream = await agent.stream(
            //     { messages: [humanMessage] },
            //     {

            //         configurable: {
            //             thread_id: `${userId}:${threadId}`,
            //         },
            //         recursionLimit: 12,
            //         streamMode: 'updates', //'messages'
            //     },
            // );

            // for await (const update of stream) {
            //     console.dir(update, { depth: 4 });
            // }
            // return response.messages[response.messages.length - 1]; // >> content >> text

            return result.data as Ticket;
        } catch (error) {
            this.logger.error('Ticket analysis failed', error);

            throw new BadGatewayException(
                'Unable to analyze ticket at this time',
            );
        }
    }


}
