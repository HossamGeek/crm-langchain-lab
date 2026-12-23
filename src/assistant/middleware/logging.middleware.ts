import { createMiddleware } from 'langchain';
import { agentContextSchema } from '../schemas/agent-context.schema';

export const agentLoggingMiddleware = createMiddleware({
    name: 'AgentLoggingMiddleware',

    beforeAgent: () => {
        console.log('[Agent] Started');
    },

    beforeModel: (state) => {
        console.log(
            '[Model] Messages count',
            state.messages.length,
        );
    },

    afterModel: () => {
        console.log('[Model] Response received');
    },

    afterAgent: () => {
        console.log('[Agent] Finished');
    },
});



export const modelTimingMiddleware = createMiddleware({
    name: 'ModelTimingMiddleware',
    contextSchema: agentContextSchema,

    wrapModelCall: async (request, handler) => {
        const start = Date.now();

        const language =
            request.runtime.context?.language ?? 'Arabic';
        console.log('language', language);
        try {
            console.log(
                request.messages.map((msg) => ({
                    type: msg.getType(),
                    content: msg.content,
                })),
            );

            return await handler(request);

            // return handler({
            //     ...request,

            //     systemMessage: request.systemMessage.concat(
            //         `\nRespond in ${language}.`,
            //     ),
            // });

        } finally {
            const duration = Date.now() - start;

            console.log('[Model] Duration', duration, 'ms');
        }
    },
});

export const toolLoggingMiddleware = createMiddleware({
    name: 'ToolLoggingMiddleware',

    wrapToolCall: async (request, handler) => {
        const toolName = request.toolCall.name;
        const start = Date.now();

        console.log('[Tool] Started', toolName);

        try {
            const result = await handler(request);

            console.log(
                '[Tool] Completed',
                toolName,
            );

            return result;
        } catch (error) {
            console.error(
                '[Tool] Failed',
                toolName,
            );

            // return new ToolMessage({
            //     content: JSON.stringify({
            //         error: 'TOOL_EXECUTION_FAILED',
            //     }),

            //     tool_call_id: request.toolCall.id!,
            // });


            throw error;
        } finally {
            console.log(
                '[Tool] Duration',
                Date.now() - start,
                'ms',
            );
        }
    },
});