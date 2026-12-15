// dashboard/dashboard.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';



import { Server } from '../servers/entities/server.js';
import { Team } from '../teams/entities/team.js';
import { User } from '../authentication/entities/user.js';
import { Project } from '../projects/entities/Project.js';
import { DashboardController } from './controller/DashController.js';
import { DashboardService } from './services/DashboardService.js';

@Module({
  imports: [TypeOrmModule.forFeature([Server, Project, Team, User])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}