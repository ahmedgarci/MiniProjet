import {
  Column,
  Entity,
  OneToMany,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';

import { Project } from '../../projects/entities/Project.js';
import { ApplicationDeployment } from './application-deployment.js';

@Entity('applications')
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  description: string;

  @ManyToOne(() => Project, (project) => project.applications, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: Relation<Project>;

  @OneToMany(
    () => ApplicationDeployment,
    (deployment) => deployment.application,
  )
  deployments: Relation<ApplicationDeployment[]>;
}