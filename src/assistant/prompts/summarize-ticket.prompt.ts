import {
    PromptTemplate
} from '@langchain/core/prompts';

export const summarizeTicketPrompt = PromptTemplate.fromTemplate(`
        Summarize the following CRM ticket in a single sentence, without adding any additional information.

        Language
        {language}

        Ticket
        {ticket}    
    `)
export const summarizeArabicTicketPrompt = summarizeTicketPrompt.partial({
    language: 'Arabic'
})