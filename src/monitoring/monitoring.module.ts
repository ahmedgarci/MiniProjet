// monitoring/monitoring.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { Server } from '../servers/entities/server.js';
import { MetricsController } from './Controller/ServerController.js';
import { MetricsService } from './Services/MetricsService.js';
import { ServerMetric } from './Entities/ServerMetric.js';


@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Server, ServerMetric]),
  ],
  controllers: [MetricsController],
  providers: [MetricsService],
})
export class MonitoringModule {}