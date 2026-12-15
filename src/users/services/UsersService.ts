// users.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../authentication/entities/user.js';
import { Role } from '../../authentication/entities/role.js';


@Injectable()
export class UsersManagService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
  ) {}

  findAll() {
    return this.userRepository.find({
      relations: { role: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
  const user = await this.userRepository.findOne({
    where: { id },
    relations: { role: true },
  });
  if (!user) throw new NotFoundException('User not found');
  return user;
}

  async updateRole(id: string, roleId: string) {
    const user = await this.userRepository.findOne({ where: { id }, relations: { role: true } });
    if (!user) throw new NotFoundException('User not found');

    const role = await this.roleRepository.findOneBy({ id: roleId });
    if (!role) throw new NotFoundException('Role not found');

    // Safeguard: never remove the last ADMIN
    if (user.role.name === 'ADMIN' && role.name !== 'ADMIN') {
      const admins = await this.userRepository.count({ where: { role: { name: 'ADMIN' } } });
      if (admins <= 1) throw new BadRequestException('You cannot demote the last admin.');
    }

    user.role = role;
    await this.userRepository.save(user);
    return { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role };
  }

  async remove(id: string) {
    const user = await this.userRepository.findOne({ where: { id }, relations: { role: true } });
    if (!user) throw new NotFoundException('User not found');

    if (user.role.name === 'ADMIN') {
      const admins = await this.userRepository.count({ where: { role: { name: 'ADMIN' } } });
      if (admins <= 1) throw new BadRequestException('You cannot delete the last admin.');
    }

    await this.userRepository.remove(user);
  }
}