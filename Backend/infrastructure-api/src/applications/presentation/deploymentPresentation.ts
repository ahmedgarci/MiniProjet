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

import { CreateDeploymentDto } from '../requests/create-deployment.dto.js';
import { UpdateDeploymentDto } from '../requests/update-deployment.dto.js';
import { DeploymentsService } from '../services/deployment-service.js';

@Controller('deployments')
export class DeploymentsController {
  constructor(
    private readonly deploymentsService: DeploymentsService,
  ) {}

  // POST /deployments
  @Post()
  create(@Body() dto: CreateDeploymentDto) {
    return this.deploymentsService.create(dto);
  }
  
  // GET /deployments
  @Get()
  findAll() {
    return this.deploymentsService.findAll();
  }

  // GET /deployments/application/:applicationId
  // Keep this route before :id.
  @Get('application/:applicationId')
  findByApplication(
    @Param('applicationId', ParseUUIDPipe) applicationId: string,
  ) {
    return this.deploymentsService.findByApplication(applicationId);
  }

  // GET /deployments/:id
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.deploymentsService.findOne(id);
  }

  // PATCH /deployments/:id
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDeploymentDto,
  ) {
    return this.deploymentsService.update(id, dto);
  }

  // DELETE /deployments/:id
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.deploymentsService.remove(id);
  }
}