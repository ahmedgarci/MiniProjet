import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';

import { CreateApplicationDto } from '../requests/create-application.dto.js';
import { UpdateApplicationDto } from '../requests/update-application.dto.js';
import { ApplicationsService } from '../services/application.service.js';
import { Roles } from '../../authentication/decorators/RolesDecorator.js';
import { Public } from '../../authentication/decorators/PublicDecorator.js';

@Controller('applications')
export class ApplicationsController {
  constructor(
    private readonly applicationsService: ApplicationsService,
  ) {}

  @Roles("DEVOPS")
  @Post()
  create(@Body() dto: CreateApplicationDto) {
    return this.applicationsService.create(dto);
  }
  
  // GET /applications
  @Roles("VIEWER")
  @Get()
  findAll() {
    return this.applicationsService.findAll();
  }

  // GET /applications/:id
  @Roles("VIEWER")
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.applicationsService.findOne(id);
  }

  // PATCH /applications/:id
  @Roles("DEVOPS")
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateApplicationDto,
  ) {
    return this.applicationsService.update(id, dto);
  }

  // DELETE /applications/:id
  @Roles("DEVOPS")
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.applicationsService.remove(id);
  }
}