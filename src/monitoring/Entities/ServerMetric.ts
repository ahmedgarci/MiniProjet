// monitoring/entities/server-metric.ts
import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn, Index, type Relation,
} from 'typeorm';
import { Server } from '../../servers/entities/server.js'; // adapte le chemin

@Entity('server_metrics')
@Index(['server', 'createdAt'])
export class ServerMetric {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Server, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'server_id' })
  server: Relation<Server>;

  @Column('float')
  cpu: number; // %

  @Column('float')
  ram: number; // %

  @CreateDateColumn()
  createdAt: Date;
}