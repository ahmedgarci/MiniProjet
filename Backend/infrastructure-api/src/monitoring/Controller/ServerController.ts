// monitoring/controllers/metrics.controller.ts
import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, ParseUUIDPipe, Query } from '@nestjs/common';
import { MetricsService } from '../Services/MetricsService.js';

@Controller('servers')
export class MetricsController {
  constructor(private readonly metricsService:MetricsService) {}

  // GET /servers/:id/metrics?minutes=30
  @Get(':id/metrics')
  history(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('minutes', new DefaultValuePipe(30), ParseIntPipe) minutes: number,
  ) {
    return this.metricsService.history(id, Math.min(Math.max(minutes, 1), 1440));
  }
}