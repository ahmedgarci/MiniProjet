import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Environment } from './entities/environment.js';
import { Project } from '../projects/entities/Project.js';
import { EnvironmentsController } from './Presentation/environmentController.js';
import { EnvironmentsService } from './service/EnvironmentService.js';



@Module({
  imports: [
    TypeOrmModule.forFeature([Environment, Project]),
  ],
  controllers: [EnvironmentsController],
  providers: [EnvironmentsService],
  exports: [EnvironmentsService],
})
export class EnvironmentsModule {}