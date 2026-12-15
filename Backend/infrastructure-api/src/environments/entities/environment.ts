
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
type  Relation,
OneToMany,
} from 'typeorm';
import { EnvironmentType } from '../enums/environment-type.enum.js';
import { Project } from '../../projects/entities/Project.js';
import { ApplicationDeployment } from '../../applications/entities/application-deployment.js';



@Entity('environments')
export class Environment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: EnvironmentType,
  })
  type: EnvironmentType;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Project, (project) => project.environments, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: Relation<Project>;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => ApplicationDeployment, (deployment) => deployment.environment)
  deployments: Relation<ApplicationDeployment[]>;
}
