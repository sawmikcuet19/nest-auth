import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { User } from 'src/db/schema';
import { CreateTaskDto } from './dto/create-task.dto';

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @Get()
    @ApiOperation({ summary: 'Get all tasks for the authenticated user' })
    async findAll(@CurrentUser() user: User) {
        return await this.tasksService.findAllForUser(user.id as string);
    }

    @Post()
    @ApiOperation({ summary: 'Create a new task' })
    async create(@CurrentUser() user: User, @Body() dto: CreateTaskDto) {
        return this.tasksService.create(user.id as string, dto);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update an existing task' })
    async update(@Param('id') id: string, @CurrentUser() user: User, @Body() dto: Partial<CreateTaskDto>) {
        return this.tasksService.update(id, user.id as string, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a task' })
    async delete(@Param('id') id: string, @CurrentUser() user: User) {
        await this.tasksService.delete(id, user.id as string);
    }
}
