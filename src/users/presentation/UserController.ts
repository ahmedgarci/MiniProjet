// users/controllers/users.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { UsersManagService } from '../services/UsersService.js';
import { UpdateUserRoleDto } from '../requests/update-user-role-Request.js';
import { Roles } from '../../authentication/decorators/RolesDecorator.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersManagService) {}

  // GET /users
  @Roles("ADMIN")
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Roles("ADMIN")
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }

  @Roles("ADMIN")
  @Patch(':id/role')
  updateRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserRoleDto,
  ) {
    return this.usersService.updateRole(id, dto.roleId);
  }

  @Roles("ADMIN")
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }
}