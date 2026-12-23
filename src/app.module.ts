import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AssistantModule } from './assistant/assistant.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { SkillRegistryModule } from './skill-registry/skill-registry.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        type: 'postgres',

        url: config.getOrThrow<string>('DATABASE_URL'),

        autoLoadEntities: true,

        synchronize: true,
      }),
    }),
    AssistantModule,
    UsersModule,
    SkillRegistryModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
