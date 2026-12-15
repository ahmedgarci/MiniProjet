// authentication/services/roles.service.ts
import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../authentication/entities/role.js';

export const DEFAULT_ROLE = 'VIEWER';
export const SEEDED_ROLES = ['ADMIN', 'DEVOPS', 'VIEWER'];

@Injectable()
export class RolesService implements OnModuleInit {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async onModuleInit() {
    for (const name of SEEDED_ROLES) {
      const existing = await this.roleRepository.findOneBy({ name });
      if (!existing) {
        await this.roleRepository.save(this.roleRepository.create({ name }));
      }
    }
  }

  // GET /roles
  findAll() {
    return this.roleRepository.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const role = await this.roleRepository.findOneBy({ id });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  findByName(name: string) {
    return this.roleRepository.findOneBy({ name });
  }

  async getDefault() {
    const role = await this.findByName(DEFAULT_ROLE);
    if (!role) throw new NotFoundException(`Default ${DEFAULT_ROLE} role not found`);
    return role;
  }
}