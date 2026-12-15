import {
  Controller,
  Get,
  Param,
  Patch,
  ParseUUIDPipe,
} from '@nestjs/common';

import { AlertRulesService } from '../services/alertRuleService.js';

@Controller('alerts')
export class AlertsController {
  constructor(
    private readonly alertsService: AlertRulesService,
  ) {}

  // GET /alerts
  @Get()
  findAll() {
    return this.alertsService.findAllAlerts();
  }

  // GET /alerts/:id
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.alertsService.findOneAlert(id);
  }

  // GET /alerts/server/:serverId
  @Get('server/:serverId')
  findByServer(
    @Param('serverId', ParseUUIDPipe) serverId: string,
  ) {
    return this.alertsService.findAlertsByServer(serverId);
  }

  // PATCH /alerts/:id/resolve
  @Patch(':id/resolve')
  resolve(@Param('id', ParseUUIDPipe) id: string) {
    return this.alertsService.resolveAlertManually(id);
  }
}