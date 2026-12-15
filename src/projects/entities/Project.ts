import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
    type Relation,
} from 'typeorm';
import { Server } from '../../servers/entities/server.js';
import { Environment } from '../../environments/entities/environment.js';
import { Team } from '../../teams/entities/team.js';
import { Application } from '../../applications/entities/application.js';

@Entity('projects')
export class Project {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  description: string;

  
  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Server, (server) => server.project)
  servers:Relation<Server[]>;

  @OneToMany(() => Environment, (environment) => environment.project)
  environments: Relation<Environment[]>;

  @OneToMany(() => Team, (team) => team.project)
  teams: Relation<Team[]>;

  @OneToMany(() => Application, (application) => application.project)
  applications: Relation<Application[]>;
}