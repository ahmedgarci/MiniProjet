import { Module } from '@nestjs/common';
import { TeamsService } from './services/teams.service.js';
import { TeamsController } from './presentation/teams.controller.js';
import { Team } from './entities/team.js';
import {TeamMember} from './entities/teamMembers.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../authentication/entities/user.js';
import { Project } from '../projects/entities/Project.js';


@Module({
  imports: [
    TypeOrmModule.forFeature([Team,TeamMember,Project,User])],  
  providers: [TeamsService],
  controllers: [TeamsController]
})
export class TeamsModule {}
