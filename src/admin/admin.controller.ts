import { Controller, Delete, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UsersService } from 'src/users/users.service';

@ApiTags('Admin')
@ApiBearerAuth()
@Roles('admin')
@Controller('admin')
export class AdminController {
    constructor(private userService: UsersService) { }

    @Get()
    @ApiOperation({ summary: "List all users - admin only" })
    async findAll() {
        return await this.userService.findAll();
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a user - admin only' })
    async delete(@Param('id') id: string) {
        await this.userService.delete(id);
    }
}
