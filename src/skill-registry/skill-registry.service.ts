import {
    Injectable,
    OnModuleInit,
} from '@nestjs/common';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import matter = require('gray-matter');
import { SkillEntry, skillMetadataSchema } from './schema/skill.schema';
import { SearchResult } from './interfaces/search-result.interface';

@Injectable()
export class SkillRegistryService implements OnModuleInit {
    private readonly skills = new Map<string, SkillEntry>();

    private readonly skillsDirectory = join(
        __dirname,
        '../../',
        'skills',
    );

    async onModuleInit() {
        const directories = await readdir(
            this.skillsDirectory,
            { withFileTypes: true },
        );

        for (const directory of directories) {
            if (!directory.isDirectory()) {
                continue;
            }

            const filePath = join(
                this.skillsDirectory,
                directory.name,
                'SKILL.md',
            );

            const raw = await readFile(filePath, 'utf8');

            const { data } = matter(raw);

            const metadata = skillMetadataSchema.parse(data);

            if (metadata.name !== directory.name) {
                throw new Error(
                    `Skill name must match directory: ${directory.name}`,
                );
            }

            if (this.skills.has(metadata.name)) {
                throw new Error(`Duplicate skill: ${metadata.name}`);
            }

            this.skills.set(metadata.name, {
                ...metadata,
                filePath,
            });
        }

        console.log(`Loaded ${this.skills.size} skill definitions`);
    }

    private normalize(value: string): string {
        return value
            .toLowerCase()
            .normalize('NFKC')
            .replace(/[\u064B-\u065F\u0670]/g, '')
            .replace(/[أإآ]/g, 'ا')
            .replace(/ى/g, 'ي')
            .replace(/[^\p{L}\p{N}\s]/gu, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    search(query: string, limit = 3): SearchResult[] {
        const normalizedQuery = this.normalize(query);

        if (!normalizedQuery) {
            return [];
        }

        return [...this.skills.values()]
            .map((skill) => {
                let score = 0;

                const name = this.normalize(skill.name);

                if (normalizedQuery === name) {
                    score += 100;
                }

                for (const keyword of skill.keywords) {
                    const term = this.normalize(keyword);

                    if (
                        term &&
                        (` ${normalizedQuery} `).includes(` ${term} `)
                    ) {
                        score += 10;
                    }
                }

                return { skill, score };
            })
            .filter((item) => item.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit)
            .map(({ skill, score }) => ({
                name: skill.name,
                description: skill.description,
                score,
            }));
    }

    async load(name: string): Promise<{ name: string; instructions: string }> {
        const skill = this.skills.get(name);

        if (!skill) {
            throw new Error('Skill not found');
        }

        const raw = await readFile(skill.filePath, 'utf8');

        const { content } = matter(raw);

        if (content.length > 16000) {
            throw new Error('Skill content exceeds configured limit');
        }

        return {
            name: skill.name,
            instructions: content.trim(),
        };
    }
}