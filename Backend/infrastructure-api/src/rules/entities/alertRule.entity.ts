import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  type Relation,
} from 'typeorm';

import { Server } from '../../servers/entities/server.js';

import { MetricType } from '../enums/metric-type.enum.js';
import { Operator } from '../enums/operator.enum.js';
import { Severity } from '../enums/metric-severity.enum.js';
import { Alert } from './alert.js';

@Entity('alert_rules')
export class AlertRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: MetricType,
  })
  metricType: MetricType;

  @Column({
    type: 'double precision',
  })
  threshold: number;

  @Column({
    type: 'enum',
    enum: Operator,
    default: Operator.GREATER_THAN,
  })
  operator: Operator;

  @Column({
    type: 'enum',
    enum: Severity,
  })
  severity: Severity;

  @ManyToOne(() => Server, (server) => server.alertRules, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'server_id' })
  server: Relation<Server>;

  @OneToMany(() => Alert, (alert) => alert.rule)
  alerts: Relation<Alert[]>;

  @CreateDateColumn()
  createdAt: Date;
}