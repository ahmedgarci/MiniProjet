
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  type Relation,
} from 'typeorm';

import { Project } from '../../projects/entities/Project.js';
import { TeamMember } from './teamMembers.js';
@Entity('teams')
export class Team {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @ManyToOne(() => Project, (project) => project.teams, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: Relation<Project>;

  @OneToMany(() => TeamMember, (member) => member.team)
  members: Relation<TeamMember[]>;

  @CreateDateColumn()
  createdAt: Date;
}
