import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  type Relation,
  OneToMany,
} from 'typeorm';
import { Project } from '../../projects/entities/Project.js';
import { AlertRule } from '../../rules/entities/alertRule.entity.js';
import { ApplicationDeployment } from '../../applications/entities/application-deployment.js';

@Entity('servers')
export class Server {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  provider: string;

  @Column()
  region: string;

  @Column()
  cpu: number;

  @Column()
  ram: number;

  @Column()
  storage: number;

  @Column({ name: 'ip_address' })
  ipAddress: string;

  @Column({ default: 'STOPPED' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Project, (project) => project.servers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: Relation<Project>;

  @OneToMany(() => AlertRule, (rule) => rule.server)
  alertRules: Relation<AlertRule[]>;
  
  @OneToMany(() => ApplicationDeployment, (deployment) => deployment.server)
deployments: Relation<ApplicationDeployment[]>;
}