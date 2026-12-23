import {
    Controller,
    Post,
    Get,
    Body,
    Param,
    ParseUUIDPipe,
    Put,
    NotFoundException,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { AgentMemoryService } from '../assistant/memory/agent-memory.service';

@Controller('users')
export class UsersController {
    constructor(
        private readonly memory: AgentMemoryService,

        private readonly usersService: UsersService,
    ) { }

    @Post()
    create(@Body() dto: CreateUserDto) {
        return this.usersService.create(dto);
    }

    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Get(':id')
    findById(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.usersService.findById(id);
    }

    @Put(':id/preferences')
    async save(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdatePreferencesDto,
    ) {
        await this.usersService.findById(id);

        await this.memory.savePreferences(id, dto);

        return dto;
    }

    @Get(':id/preferences')
    async get(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        await this.usersService.findById(id);

        const preferences =
            await this.memory.getPreferences(id);

        if (!preferences) {
            throw new NotFoundException('Preferences not found');
        }

        return preferences;
    }

}
