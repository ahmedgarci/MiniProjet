import { Module } from '@nestjs/common';
import { ProjectsController } from './presentation/projects.controller.js';
import { ProjectsService } from './services/projects.service.js';
import { Project } from './entities/Project.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Project])],
  controllers: [ProjectsController],
  providers: [ProjectsService]
})
export class ProjectsModule {}
