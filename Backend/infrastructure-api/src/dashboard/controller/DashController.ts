// dashboard/controllers/dashboard.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from '../services/DashboardService.js';
import { DashboardQueryDto } from '../requests/dashboard-query.request.dto.js';


@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // GET /dashboard/summary?projectId=&provider=&status=
  @Get('summary')
  summary(@Query() query: DashboardQueryDto) {
    // TODO: once you have auth, pass (req.user.role === 'ADMIN')
    return this.dashboardService.summary(query, true);
  }
}