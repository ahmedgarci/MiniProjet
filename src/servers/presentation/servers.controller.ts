
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { ServersService } from '../services/servers.service.js';
import { CreateServerDto } from '../requests/createServerDto.js';
import { UpdateServerDto } from '../requests/updateServerDto.js';
import { Roles } from '../../authentication/decorators/RolesDecorator.js';
import { Public } from '../../authentication/decorators/PublicDecorator.js';

@Controller('servers')
export class ServersController {
  constructor(
    private readonly serversService: ServersService,
  ) {}

  @Roles("DEVOPS")
  @Post()
  create(@Body() dto: CreateServerDto) {
    return this.serversService.create(dto);
  }
  
  @Roles("VIEWER")
  @Get()
  findAll() {
    return this.serversService.findAll();
  }
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.serversService.findOne(id);
  }
  @Roles("DEVOPS")
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateServerDto,
  ) {
    return this.serversService.update(id, dto);
  }
  
  @Roles("DEVOPS")
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.serversService.remove(id);
  }
}
