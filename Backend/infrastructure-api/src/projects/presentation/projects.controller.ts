
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  ParseUUIDPipe,
} from '@nestjs/common';

import { ProjectsService } from '../services/projects.service.js';
import { CreateProjectDto } from '../requests/createProjectDto.js';
import { UpdateProjectDto } from '../requests/updateProjectDto.js';
import { Roles } from '../../authentication/decorators/RolesDecorator.js';

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
  ) {}

  // POST /projects
  @Roles("DEVOPS")
  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.projectsService.create(dto);
  }

  // GET /projects
  @Roles("VIEWER")
  @Get() 
  findAll() {
    return this.projectsService.findAll();
  }

  // GET /projects/:id
  @Roles("VIEWER")
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.projectsService.findOne(id);
  }

  // PATCH /projects/:id
  @Roles("DEVOPS")
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.projectsService.update(id, dto);
  }

  // DELETE /projects/:id
  @Roles("DEVOPS")
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.projectsService.remove(id);
  }
  
}
