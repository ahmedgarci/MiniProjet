import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
type  Relation,
} from 'typeorm';
import { User } from './user.js';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @OneToMany(() => User, (user) => user.role)
  users: Relation<User[]>;
}