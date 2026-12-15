import { Controller, Get } from '@nestjs/common';
import { RolesService } from '../Services/RolesService.js';
import { Roles } from '../../authentication/decorators/RolesDecorator.js';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Roles("ADMIN")
  @Get()
  findAll() {
    return this.rolesService.findAll();
  }
}