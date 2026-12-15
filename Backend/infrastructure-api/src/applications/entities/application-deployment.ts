import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  type Relation,
} from 'typeorm';

import { Server } from '../../servers/entities/server.js';
import { Environment } from '../../environments/entities/environment.js';
import { DeploymentStatus } from '../enums/app-deployment-status.js';
import { Application } from './application.js';


@Entity('application_deployments')
export class ApplicationDeployment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  version: string;

  @Column({
    type: 'enum',
    enum: DeploymentStatus,
    default: DeploymentStatus.STOPPED,
  })
  status: DeploymentStatus;

  @ManyToOne(() => Application, (application) => application.deployments, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'application_id' })
  application: Relation<Application>;

  @ManyToOne(() => Server, (server) => server.deployments, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'server_id' })
  server: Relation<Server>;

  @ManyToOne(() => Environment, (environment) => environment.deployments, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'environment_id' })
  environment: Relation<Environment>;

  @CreateDateColumn()
  deployedAt: Date;
}