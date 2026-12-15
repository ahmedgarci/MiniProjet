import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  type Relation,
} from 'typeorm';
import { Severity } from '../enums/metric-severity.enum.js';
import { AlertStatus } from '../enums/alert-status.js';
import { AlertRule } from './alertRule.entity.js';



@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  message: string;

  @Column({
    type: 'enum',
    enum: Severity,
  })
  severity: Severity;

  @Column({
    type: 'enum',
    enum: AlertStatus,
    default: AlertStatus.ACTIVE,
  })
  status: AlertStatus;

  @Column({ type: 'double precision' })
  triggeredValue: number;

  @ManyToOne(() => AlertRule, (rule) => rule.alerts, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  
  @JoinColumn({ name: 'alert_rule_id' })
  rule: Relation<AlertRule>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  resolvedAt: Date | null;
}