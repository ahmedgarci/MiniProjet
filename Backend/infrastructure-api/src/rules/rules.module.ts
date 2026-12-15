import { Module } from '@nestjs/common';
import { AlertRulesService } from './services/alertRuleService.js';
import { Server } from '../servers/entities/server.js';
import { Alert } from './entities/alert.js';
import { AlertRule } from './entities/alertRule.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertsController } from './presentation/AlertPresentation.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AlertRule,
      Alert,
      Server,
    ]),
  ],
  providers: [AlertRulesService],
  controllers: [AlertsController],
  exports: [AlertRulesService],
})export class RulesModule {}
