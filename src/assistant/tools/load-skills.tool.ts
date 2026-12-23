import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { SkillRegistryService } from '../../skill-registry/skill-registry.service';

export const loadSkill = (skillRegistryService: SkillRegistryService) => tool(
    async ({ query }) => {
        const matches = skillRegistryService.search(query);

        if (matches.length === 0) {
            return JSON.stringify({
                found: false,
                message: 'No matching skill found.',
            });
        }

        const [first, second] = matches;

        if (second && first.score === second.score) {
            return JSON.stringify({
                found: false,
                candidates: matches,
                message: 'Choose a more specific skill name.',
            });
        }

        const skill = await skillRegistryService.load(first.name);

        return JSON.stringify({
            found: true,
            ...skill,
        });
    },

    {
        name: 'load_skill',

        description:
            'Find and load CRM task instructions. Search using a specific task name or keywords.',

        schema: z.object({
            query: z.string().min(1).max(200),
        }),
    },
);