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
import { EnvironmentsService } from '../service/EnvironmentService.js';
import { CreateEnvironmentDto } from '../requests/create-environment.js';
import { UpdateEnvironmentDto } from '../requests/update-environment.js';


@Controller('environments')
    export class EnvironmentsController {
  constructor(
    private readonly environmentsService: EnvironmentsService,
  ) {}

  // POST /environments
  @Post()
  create(@Body() dto: CreateEnvironmentDto) {
    return this.environmentsService.create(dto);
  }

  // GET /environments
  @Get()
  findAll() {
    return this.environmentsService.findAll();
  }

  // GET /environments/project/:projectId
  @Get('project/:projectId')
  findByProject(
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ) {
    return this.environmentsService.findByProject(projectId);
  }

  // GET /environments/:id
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.environmentsService.findOne(id);
  }

  // PATCH /environments/:id
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEnvironmentDto,
  ) {
    return this.environmentsService.update(id, dto);
  }

  // DELETE /environments/:id
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.environmentsService.remove(id);
  }
}