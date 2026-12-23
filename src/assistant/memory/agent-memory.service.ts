import {
    Injectable,
    OnModuleInit,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import { PostgresSaver } from
    '@langchain/langgraph-checkpoint-postgres';

import { PostgresStore } from
    '@langchain/langgraph-checkpoint-postgres/store';

@Injectable()
export class AgentMemoryService implements OnModuleInit {
    readonly checkpointer: PostgresSaver;

    readonly store: PostgresStore;

    constructor(private readonly config: ConfigService) {
        const databaseUrl =
            this.config.getOrThrow<string>('DATABASE_URL');

        this.checkpointer =
            PostgresSaver.fromConnString(databaseUrl);

        this.store =
            PostgresStore.fromConnString(databaseUrl);
    }

    async onModuleInit() {
        await this.checkpointer.setup();

        await this.store.setup();
    }

    async savePreferences(
        userId: string,
        preferences: {
            language: 'Arabic' | 'English';
            tone: 'Professional' | 'Friendly';
        },
    ) {
        await this.store.put(
            ['users', userId, 'preferences'],
            'profile',
            preferences,
        );
    }

    async getPreferences(userId: string) {
        const item = await this.store.get(
            ['users', userId, 'preferences'],
            'profile',
        );

        return item?.value ?? null;
    }
}