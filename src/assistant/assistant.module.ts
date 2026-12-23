import { Module } from '@nestjs/common';
import { AssistantService } from './assistant.service';
import { AssistantController } from './assistant.controller';
import { TicketDataService } from './services/ticket-data.service';
import { AgentMemoryService } from './memory/agent-memory.service';
import { SkillRegistryModule } from '../skill-registry/skill-registry.module';

@Module({
  imports: [SkillRegistryModule],
  providers: [AssistantService, TicketDataService, AgentMemoryService],
  controllers: [AssistantController],
  exports: [AgentMemoryService],
})
export class AssistantModule { }
