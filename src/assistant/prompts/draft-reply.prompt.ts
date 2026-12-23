import {
    ChatPromptTemplate,
    MessagesPlaceholder
} from '@langchain/core/prompts';

export const draftReplyPrompt = ChatPromptTemplate.fromMessages([
    [
        'system',
        `You are a CRM support agent.

        Write a customer-facing reply in {language}.

        Rules
        - Use the requested tone.
        - Address the customer's issue.
        - Do not promise refunds or actions that haven't been approved.
        - Return only the draft reply.`
    ],
    new MessagesPlaceholder({
        variableName: 'history',
        optional: true,
    }),
    [
        'human',
        `customerName: {customerName}
        issue: {issue}
        tone: {tone}`,
    ],
])
export const draftInArabicReplyPrompt = draftReplyPrompt.partial({
    language: 'Arabic'
})